import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = process.cwd();

function startMcpProcess({ cwd = ROOT, entry = resolve(ROOT, 'mcp/index.mjs'), dataDir, port = '0', noUi = '0' }) {
  const proc = spawn(process.execPath, [entry], {
    cwd,
    env: {
      ...process.env,
      STORYGRAPH_DATA_DIR: dataDir,
      STORYGRAPH_MCP_PORT: String(port),
      STORYGRAPH_MCP_NO_UI: String(noUi),
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdoutBuf = '';
  let stderrText = '';
  const pending = new Map();
  let nextId = 1;
  const nonJsonLines = [];

  proc.stdout.on('data', (chunk) => {
    stdoutBuf += chunk.toString('utf8');
    while (stdoutBuf.includes('\n')) {
      const idx = stdoutBuf.indexOf('\n');
      const line = stdoutBuf.slice(0, idx).trim();
      stdoutBuf = stdoutBuf.slice(idx + 1);
      if (!line) continue;
      let msg;
      try {
        msg = JSON.parse(line);
      } catch {
        nonJsonLines.push(line);
        continue;
      }
      if (msg?.jsonrpc !== '2.0') {
        nonJsonLines.push(line);
        continue;
      }
      if (msg.id !== undefined && pending.has(msg.id)) {
        const { resolve: res, reject: rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`RPC Error ${msg.error.code}: ${msg.error.message}`));
        else res(msg.result);
      }
    }
  });
  proc.stderr.on('data', (chunk) => { stderrText += chunk.toString('utf8'); });

  const request = (method, params = {}) => new Promise((res, rej) => {
    const id = nextId++;
    pending.set(id, { resolve: res, reject: rej });
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  const notify = (method, params = {}) => {
    proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, params }) + '\n');
  };
  const callTool = async (name, args = {}) => {
    const r = await request('tools/call', { name, arguments: args });
    assert.ok(!r.isError, `tool ${name} failed: ${r.content?.[0]?.text}`);
    return JSON.parse(r.content[0].text);
  };
  const close = async () => {
    proc.stdin.end();
    await new Promise((r) => {
      if (proc.exitCode !== null) return r();
      proc.once('exit', r);
      setTimeout(() => { try { proc.kill(); } catch {} r(); }, 2000);
    });
  };

  return { proc, request, notify, callTool, close, nonJsonLines, getStderr: () => stderrText };
}

test('StoryGraph MCP サーバーが stdio JSON-RPC・SSE ライブ同期・監査・往復連携まで一気通貫で動作する', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'sg-mcp-'));
  const mcp = startMcpProcess({ dataDir, port: '0', noUi: '0' });
  const abort = new AbortController();
  const sseEvents = [];

  try {
    const init = await mcp.request('initialize', {
      protocolVersion: '2025-03-26',
      clientInfo: { name: 'test-client', version: '1.0.0' },
      capabilities: {},
    });
    assert.equal(init.protocolVersion, '2025-03-26');
    assert.equal(init.serverInfo.name, 'story-graph');
    assert.ok(init.instructions.length > 20);
    mcp.notify('notifications/initialized');

    assert.deepEqual(await mcp.request('ping'), {});

    const toolsList = await mcp.request('tools/list');
    assert.equal(toolsList.tools.length, 13);

    const resourcesList = await mcp.request('resources/list');
    assert.ok(resourcesList.resources.some((r) => r.uri === 'storygraph://studio-url'));
    const urlRes = await mcp.request('resources/read', { uri: 'storygraph://studio-url' });
    assert.match(urlRes.contents[0].text, /127\.0\.0\.1:\d+/);

    const promptsList = await mcp.request('prompts/list');
    assert.equal(promptsList.prompts.length, 2);
    const promptRes = await mcp.request('prompts/get', {
      name: 'create_story_with_storygraph',
      arguments: { theme: '夜の図書館' },
    });
    assert.match(promptRes.messages[0].content.text, /夜の図書館/);

    // ローカル Web UI URL 取得 & SSE ライブ購読
    const studio = await mcp.callTool('get_studio_url');
    assert.equal(studio.uiEnabled, true);
    assert.match(studio.baseUrl, /^http:\/\/127\.0\.0\.1:\d+$/);

    const sseRes = await fetch(`${studio.baseUrl}/api/events`, { signal: abort.signal });
    assert.equal(sseRes.status, 200);
    assert.match(sseRes.headers.get('content-type') || '', /text\/event-stream/);
    const reader = sseRes.body.getReader();
    const decoder = new TextDecoder();
    const sseLoop = (async () => {
      let buf = '';
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const frames = buf.split('\n\n');
          buf = frames.pop() || '';
          for (const frame of frames) {
            const evMatch = /^event:\s*(\S+)/m.exec(frame);
            const dataMatch = /^data:\s*(.+)$/m.exec(frame);
            if (evMatch?.[1] === 'change' && dataMatch) {
              sseEvents.push(JSON.parse(dataMatch[1]));
            }
          }
        }
      } catch {}
    })();

    // create_project → update_node_params → compile_next_prompt → save_node_output
    const created = await mcp.callTool('create_project', {
      mode: 'starter',
      presetIndex: 0,
      title: 'MCPテスト作品',
    });
    const projectId = created.projectId;
    assert.ok(projectId);

    const board = await mcp.callTool('get_board', { projectId, boardKind: 'scenario' });
    assert.equal(board.title, 'MCPテスト作品');

    await mcp.callTool('update_node_params', {
      projectId,
      boardKind: 'scenario',
      nodeId: 's-seed',
      params: { logline: '深夜のパン屋で父のレシピノートをめぐる親子ドラマ' },
    });

    const nextPrompt = await mcp.callTool('compile_next_prompt', { projectId, boardKind: 'scenario' });
    assert.equal(nextPrompt.done, false);
    assert.ok(nextPrompt.prompt.includes('深夜のパン屋'));

    await mcp.callTool('save_node_output', {
      projectId,
      boardKind: 'scenario',
      nodeId: 's-spine',
      output: '## 因果の背骨\n- 時系列: 午前3時→4時→開店前\n- 既知/未知: 息子は父の記録を知らない\n- 物理検算: 発酵40分、窯温240℃\n- 引き算: 街の政治背景は出さない\n- 視点/人称: 一人称「僕」で固定\n- 相手役の変化: 父が黙って温度計を渡す',
    });

    const audit = await mcp.callTool('audit_board', { projectId, boardKind: 'scenario' });
    assert.ok(audit.stages && audit.stages.spine && audit.stages.blueprint && audit.stages.prose);

    const rev = await mcp.callTool('apply_revision', {
      projectId,
      sourceNodeId: 's-bp-critic',
      targetKind: 'spine',
    });
    assert.equal(rev.revision.targetKind, 'spine');

    const scEd = await mcp.callTool('save_edition', {
      projectId,
      boardKind: 'scenario',
      title: 'シナリオ初稿',
    });
    assert.equal(scEd.edition.number, 1);

    const sent = await mcp.callTool('roundtrip_sync', {
      projectId,
      direction: 'to-specialists',
      editionId: scEd.edition.id,
      targets: ['character', 'world'],
    });
    assert.equal(sent.updated.length, 2);

    await mcp.callTool('save_node_output', {
      projectId,
      boardKind: 'character',
      nodeId: 'c-profile',
      output: '## キャラクター設定\n- 主人公: 僕（23歳）。真面目で不器用だが、父のパンの味を守りたい。',
    });

    const chEd = await mcp.callTool('save_edition', {
      projectId,
      boardKind: 'character',
      title: 'キャラ版',
    });
    const back = await mcp.callTool('roundtrip_sync', {
      projectId,
      direction: 'to-scenario',
      editionId: chEd.edition.id,
    });
    assert.equal(back.ok, true);

    // SSE 受信待機（最大1秒）
    await new Promise((r) => setTimeout(r, 150));
    abort.abort();
    await sseLoop;

    assert.ok(sseEvents.length >= 4, `SSE change イベントが不足: ${sseEvents.length}`);
    assert.ok(sseEvents.some((e) => e.source === 'mcp' && e.projectId === projectId && e.nodeId === 's-spine'));
    assert.equal(mcp.nonJsonLines.length, 0, `stdout に非 JSON-RPC 出力が混入: ${mcp.nonJsonLines.join(' | ')}`);
  } finally {
    abort.abort();
    await mcp.close();
    await rm(dataDir, { recursive: true, force: true });
  }
});

test('dist-mcpb/story-graph.mcpb が単独展開（node_modules なし）で MCP initialize に応答する', async (t) => {
  const mcpbPath = resolve(ROOT, 'dist-mcpb/story-graph.mcpb');
  if (!existsSync(mcpbPath)) {
    t.skip('dist-mcpb/story-graph.mcpb 未ビルド（npm run build:mcpb 後に検証）');
    return;
  }
  const unpackDir = await mkdtemp(join(tmpdir(), 'sg-mcpb-'));
  const dataDir = await mkdtemp(join(tmpdir(), 'sg-mcpb-data-'));
  try {
    execFileSync('unzip', ['-q', mcpbPath, '-d', unpackDir]);
    const mcp = startMcpProcess({
      cwd: unpackDir,
      entry: join(unpackDir, 'mcp/index.mjs'),
      dataDir,
      noUi: '1',
    });
    try {
      const init = await mcp.request('initialize', {
        protocolVersion: '2025-03-26',
        clientInfo: { name: 'mcpb-test', version: '1.0.0' },
      });
      assert.equal(init.serverInfo.name, 'story-graph');
      const tools = await mcp.request('tools/list');
      assert.equal(tools.tools.length, 13);
      assert.equal(mcp.nonJsonLines.length, 0);
    } finally {
      await mcp.close();
    }
  } finally {
    await rm(unpackDir, { recursive: true, force: true });
    await rm(dataDir, { recursive: true, force: true });
  }
});
