// ローカル Codex CLI (`codex exec`) アダプタ（ChatGPTログイン利用枠・導入時自動有効）
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { parseDataImage } from './svg-sanitize.mjs';

const exec = promisify(execFile);
const CLI_BIN = process.env.CODEX_BIN || 'codex';

function sessionEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/API_KEY|AUTH_TOKEN|ACCESS_TOKEN|^OPENAI_|^AZURE_OPENAI_/i.test(key)) delete env[key];
  }
  return env;
}

export async function probeCodexCli() {
  try {
    const r = await exec(CLI_BIN, ['login', 'status'], { env: sessionEnv(), timeout: 5000 });
    const text = r.stdout + r.stderr;
    return { installed: true, loggedIn: /logged in using chatgpt/i.test(text) };
  } catch {
    return { installed: false, loggedIn: false };
  }
}

export async function codexCliGenerate(compiled) {
  const probe = await probeCodexCli();
  if (!probe.loggedIn) throw new Error('Codex CLI が未インストールまたは ChatGPT ログインされていません。');
  const dir = await mkdtemp(join(tmpdir(), 'storygraph-codex-'));
  try {
    const out = join(dir, 'answer.md');
    const env = sessionEnv();
    const isImage = compiled.medium === 'image';
    const args = [
      '-a', 'never', 'exec', '--json', '--ignore-user-config', '--ephemeral',
      '--skip-git-repo-check', '--sandbox', 'read-only',
      '--disable', 'shell_tool', '--disable', 'unified_exec', '--disable', 'plugins',
      isImage ? '--enable' : '--disable', 'image_generation',
      '-c', 'web_search="disabled"', '-c', 'forced_login_method="chatgpt"',
      '--output-last-message', out,
    ];
    for (const [i, ref] of (compiled.images || []).entries()) {
      const parsed = parseDataImage(ref.image);
      if (!parsed || parsed.ext === 'svg') continue;
      const p = join(dir, `ref-${i}.${parsed.ext}`);
      await writeFile(p, Buffer.from(parsed.base64, 'base64'));
      args.push('-i', p);
    }
    args.push('-');
    const threadId = await new Promise((resolve, reject) => {
      const child = spawn(CLI_BIN, args, { cwd: dir, env, stdio: ['pipe', 'pipe', 'pipe'], timeout: isImage ? 600_000 : 240_000 });
      let tid = '';
      const rl = createInterface({ input: child.stdout });
      rl.on('line', (line) => {
        try {
          const ev = JSON.parse(line);
          if (ev.type === 'thread.started') tid = ev.thread_id;
        } catch {}
      });
      child.stderr.resume();
      child.on('error', reject);
      child.on('close', (code) => (code === 0 ? resolve(tid) : reject(new Error(`Codex CLI 終了コード: ${code}`))));
      child.stdin.end(compiled.prompt);
    });
    const value = (await readFile(out, 'utf8').catch(() => '')).trim();
    if (isImage) {
      const imgDir = join(env.CODEX_HOME || join(homedir(), '.codex'), 'generated_images', threadId);
      const files = (await readdir(imgDir).catch(() => [])).filter((f) => /\.png$/i.test(f));
      if (files.length !== 1) throw new Error('Codex CLI から画像が返りませんでした。');
      const bytes = await readFile(join(imgDir, files[0]));
      return { value: value || 'Codex CLI 生成画像', image: 'data:image/png;base64,' + bytes.toString('base64'), origin: 'Codex CLI' };
    }
    if (!value) throw new Error('Codex CLI から本文が返りませんでした。');
    return { value, origin: 'Codex CLI' };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
