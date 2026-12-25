// StoryGraph HTTP サーバー（Node.js 22+ ゼロ依存）
// 既定: http://127.0.0.1:4320

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ProjectStore } from './store.mjs';
import { executeSingleNode, executeBoardNodes } from './runner.mjs';
import { getProvidersStatus } from './providers/index.mjs';
import { createStarterProject, createBlankProject } from '../shared/presets.mjs';
import { createEdition, sendScenarioToSpecialists, returnSpecialistToScenario, getRoundTripStatus, applyDiagnosisRevision } from '../shared/roundtrip.mjs';
import { createShowcaseProjects } from '../shared/showcases/index.mjs';
import { buildGuideHtml } from '../shared/seo.mjs';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const PUBLIC_DIR = resolve(ROOT_DIR, 'public');
const SHARED_DIR = resolve(ROOT_DIR, 'shared');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

async function readJsonBody(req, maxBytes = 24 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error('データが大きすぎます。'), { status: 413 });
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  return text ? JSON.parse(text) : {};
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

export function createStoryGraphServer(options = {}) {
  const dataDir = options.dataDir || process.env.STORYGRAPH_DATA_DIR || resolve(ROOT_DIR, '.storygraph-data');
  const env = options.env || process.env;
  const store = options.store || new ProjectStore(dataDir);
  const sseClients = new Set();

  const broadcastEvent = (event) => {
    const payload = `event: change\ndata: ${JSON.stringify(event)}\n\n`;
    for (const res of [...sseClients]) {
      try {
        res.write(payload);
      } catch {
        sseClients.delete(res);
      }
    }
  };

  const unsubscribe = store.subscribe(broadcastEvent);
  const heartbeat = setInterval(() => {
    for (const res of [...sseClients]) {
      try {
        res.write(': ping\n\n');
      } catch {
        sseClients.delete(res);
      }
    }
  }, 25000);
  heartbeat.unref?.();

  const server = http.createServer(async (req, res) => {
    try {
      const origin = new URL('http://' + (req.headers.host || '127.0.0.1:4320'));
      const url = new URL(req.url || '/', origin);
      const path = url.pathname;
      const method = req.method || 'GET';

      // ===== API ルート =====
      if (path === '/api/events' && method === 'GET') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        });
        res.write('event: ready\ndata: {"ok":true}\n\n');
        sseClients.add(res);
        req.on('close', () => { sseClients.delete(res); });
        return;
      }

      if (path === '/api/status' && method === 'GET') {
        const status = await getProvidersStatus(env, options.probes);
        return sendJson(res, 200, { ok: true, ...status });
      }

      if (path === '/api/projects' && method === 'GET') {
        const projects = await store.listSummaries();
        return sendJson(res, 200, { projects });
      }

      if (path === '/api/projects' && method === 'POST') {
        const body = await readJsonBody(req);
        let project;
        if (body.mode === 'blank') {
          project = createBlankProject(body.title);
        } else if (body.mode === 'import' && body.project?.boards) {
          project = structuredClone(body.project);
          project.id = `proj-${crypto.randomUUID().slice(0, 8)}`;
          project.showcase = false;
        } else if (body.mode === 'remix' && body.sourceId) {
          const src = await store.get(body.sourceId);
          if (!src) return sendJson(res, 404, { error: 'リミックス元の作品が見つかりません。' });
          project = structuredClone(src);
          project.id = `proj-${crypto.randomUUID().slice(0, 8)}`;
          project.title = body.title || `${src.title}（リミックス）`;
          project.showcase = false;
          project.badge = 'リミックス';
        } else {
          project = createStarterProject(Number(body.presetIndex || 0));
          if (body.title?.trim()) project.title = body.title.trim();
        }
        const saved = await store.save(project);
        return sendJson(res, 201, { project: saved });
      }

      const projMatch = /^\/api\/projects\/([a-zA-Z0-9_-]+)(?:\/([a-z-]+)(?:\/([a-z-]+))?)?$/.exec(path);
      if (projMatch) {
        const [, projectId, action, sub] = projMatch;

        if (!action && method === 'GET') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          return sendJson(res, 200, { project: p, roundtrip: getRoundTripStatus(p) });
        }

        if (!action && method === 'PUT') {
          const body = await readJsonBody(req);
          if (!body.project?.boards) return sendJson(res, 400, { error: '不正なプロジェクトデータです。' });
          const next = { ...body.project, id: projectId };
          const saved = await store.save(next);
          return sendJson(res, 200, { project: saved, roundtrip: getRoundTripStatus(saved) });
        }

        if (!action && method === 'DELETE') {
          const removed = await store.remove(projectId);
          return sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: '見つかりません。' });
        }

        if (action === 'run-node' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const { boardKind, nodeId, provider = 'claude-cli', draftProject } = body;
          const target = draftProject?.boards ? { ...draftProject, id: projectId } : p;
          const out = await executeSingleNode(target, boardKind, nodeId, provider, env, options.handlers);
          const saved = await store.save(target);
          return sendJson(res, 200, {
            project: saved,
            node: out.node,
            origin: out.result.origin,
            promptPreview: out.compiled.prompt,
          });
        }

        if (action === 'run-board' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const { boardKind, provider = 'claude-cli', onlyStaleOrEmpty = true, targetNodeIds = null, draftProject } = body;
          const target = draftProject?.boards ? { ...draftProject, id: projectId } : p;
          const out = await executeBoardNodes(target, boardKind, { provider, onlyStaleOrEmpty, targetNodeIds }, env, options.handlers);
          const saved = await store.save(out.project);
          return sendJson(res, 200, {
            project: saved,
            executed: out.executed,
            roundtrip: getRoundTripStatus(saved),
          });
        }

        if (action === 'apply-revision' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const { sourceNodeId, targetKind = 'auto', autoRun = true, provider = 'claude-cli', draftProject } = body;
          const target = draftProject?.boards ? { ...draftProject, id: projectId } : p;
          const revision = applyDiagnosisRevision(target, sourceNodeId, targetKind);
          let executed = [];
          if (autoRun) {
            const out = await executeBoardNodes(target, 'scenario', { provider, onlyStaleOrEmpty: true }, env, options.handlers);
            executed = out.executed;
          }
          const saved = await store.save(target);
          return sendJson(res, 200, {
            revision,
            executed,
            project: saved,
            roundtrip: getRoundTripStatus(saved),
          });
        }

        if (action === 'editions' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const target = body.draftProject?.boards ? { ...body.draftProject, id: projectId } : p;
          const ed = createEdition(target, body.boardKind, body.nodeIds, body.title);
          const saved = await store.save(target);
          return sendJson(res, 201, { edition: ed, project: saved, roundtrip: getRoundTripStatus(saved) });
        }

        if (action === 'roundtrip' && sub === 'to-specialists' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const target = body.draftProject?.boards ? { ...body.draftProject, id: projectId } : p;
          const editionId = body.editionId || [...target.editions].filter((e) => e.kind === 'scenario').sort((a, b) => b.number - a.number)[0]?.id;
          if (!editionId) return sendJson(res, 400, { error: '送信できるシナリオ版がまだありません。先にシナリオを保存してください。' });
          const updated = sendScenarioToSpecialists(target, editionId, body.targets || ['character', 'world']);
          const saved = await store.save(target);
          return sendJson(res, 200, { updated, project: saved, roundtrip: getRoundTripStatus(saved) });
        }

        if (action === 'roundtrip' && sub === 'to-scenario' && method === 'POST') {
          const p = await store.get(projectId);
          if (!p) return sendJson(res, 404, { error: '作品が見つかりません。' });
          const body = await readJsonBody(req);
          const target = body.draftProject?.boards ? { ...body.draftProject, id: projectId } : p;
          const out = returnSpecialistToScenario(target, body.editionId, { attachPriorScenario: true });
          const saved = await store.save(target);
          return sendJson(res, 200, { ...out, project: saved, roundtrip: getRoundTripStatus(saved) });
        }
      }

      if (path.startsWith('/api/')) {
        return sendJson(res, 404, { error: 'APIエンドポイントが見つかりません。' });
      }

      // ===== 静的ファイル配信（/shared と /public） =====
      if (method !== 'GET' && method !== 'HEAD') {
        return sendJson(res, 405, { error: '許可されていないメソッドです。' });
      }

      if (path === '/guide' || path === '/guide/' || path === '/guide/index.html') {
        const html = buildGuideHtml(createShowcaseProjects());
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-cache',
        });
        res.end(method === 'HEAD' ? undefined : html);
        return;
      }

      let baseDir = PUBLIC_DIR;
      let relPath = decodeURIComponent(path === '/' ? '/index.html' : path);
      if (relPath.startsWith('/shared/')) {
        baseDir = SHARED_DIR;
        relPath = relPath.slice('/shared'.length);
      }

      const filePath = resolve(baseDir, '.' + relPath);
      if (!filePath.startsWith(baseDir + sep) || !MIME[extname(filePath)]) {
        return sendJson(res, 404, { error: 'ファイルが見つかりません。' });
      }

      const bytes = await readFile(filePath);
      res.writeHead(200, {
        'Content-Type': MIME[extname(filePath)],
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-cache',
      });
      res.end(method === 'HEAD' ? undefined : bytes);
    } catch (err) {
      const status = err.status || (err.code === 'ENOENT' ? 404 : 400);
      sendJson(res, status, { error: err.message || 'エラーが発生しました。' });
    }
  });

  server.broadcastEvent = broadcastEvent;
  server.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
    for (const res of [...sseClients]) {
      try { res.end(); } catch {}
    }
    sseClients.clear();
  });

  return server;
}

// 直接実行時のみサーバー起動
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 4320);
  const host = process.env.HOST || '127.0.0.1';
  const server = createStoryGraphServer();
  server.listen(port, host, () => {
    console.log(`StoryGraph スタジオ起動中: http://${host}:${server.address().port}`);
  });
}
