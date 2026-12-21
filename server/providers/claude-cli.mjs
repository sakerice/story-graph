// ローカル Claude CLI (`claude -p`) アダプタ
// ANTHROPIC_API_KEY 等を子プロセスから除外し、普段のサブスクリプション利用枠で稼働する

import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { extractSvgDataUri } from './svg-sanitize.mjs';

const exec = promisify(execFile);
const CLI_BIN = process.env.CLAUDE_BIN || 'claude';

function subscriptionEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^ANTHROPIC_API_KEY$|^ANTHROPIC_AUTH_TOKEN$|^CLAUDE_API_KEY$/i.test(key)) {
      delete env[key];
    }
  }
  return env;
}

export async function probeClaudeCli() {
  try {
    const r = await exec(CLI_BIN, ['--version'], { env: subscriptionEnv(), timeout: 5000 });
    const version = (r.stdout || r.stderr).trim().split('\n')[0];
    let loggedIn = true;
    try {
      const a = await exec(CLI_BIN, ['auth', 'status'], { env: subscriptionEnv(), timeout: 5000 });
      const parsed = JSON.parse((a.stdout || '').trim());
      if (typeof parsed.loggedIn === 'boolean') loggedIn = parsed.loggedIn;
    } catch (err) {
      const raw = String(err?.stdout || '').trim();
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (typeof parsed.loggedIn === 'boolean') loggedIn = parsed.loggedIn;
        } catch {}
      }
    }
    return { installed: true, loggedIn, version };
  } catch {
    return { installed: false, loggedIn: false, version: '' };
  }
}

function runProcess(args, input, timeoutMs) {
  return new Promise((resolve, reject) => {
    const child = spawn(CLI_BIN, args, {
      cwd: tmpdir(),
      env: subscriptionEnv(),
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) child.kill('SIGKILL');
    }, timeoutMs);
    const done = (fn) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fn();
    };
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', (err) => done(() => reject(err)));
    child.on('close', (code) => done(() => resolve({ stdout, stderr, code })));
    child.stdin.on('error', (err) => done(() => reject(err)));
    child.stdin.write(input);
    child.stdin.end();
  });
}

export async function claudeCliGenerate(compiled, options = {}) {
  const isImage = compiled.medium === 'image';
  const systemPrompt = isImage
    ? 'あなたは明るく視認性の高いゲーム・アニメ設定画デザイナーです。出力は必ず (1) viewBox="0 0 960 540" の完成した清潔なSVGコード（script/foreignObject/外部URL禁止）と (2) 画像生成AI用の英語プロンプトと日本語1文の説明のみを含めてください。'
    : 'あなたはプロのストーリーデザイナー・脚本家・設定制作者です。日本語で読みやすく具体的な本文または資料のみを回答してください。';

  const userPrompt = isImage
    ? `${compiled.prompt}\n\n【出力形式】\n1. \`\`\`svg ... \`\`\` ブロック内に viewBox="0 0 960 540" width="960" height="540" の美しい設定画/コンセプトアートSVGを記述する。\n2. 続いて「## 画像解説」として日本語2文で特徴を説明する。\n3. 「## ImageGenプロンプト」として英語プロンプトを添える。`
    : compiled.prompt;

  const args = [
    '-p',
    '--output-format', 'json',
    '--no-session-persistence',
    '--tools', '',
    '--system-prompt', systemPrompt,
  ];
  const model = options.model || process.env.STORYGRAPH_CLAUDE_MODEL || '';
  if (model) args.push('--model', model);

  const timeoutMs = Number(options.timeoutMs || 180_000);
  const res = await runProcess(args, userPrompt, timeoutMs);
  if (res.code !== 0) {
    const raw = (res.stderr || res.stdout).slice(0, 300);
    if (/not logged in|auth|login/i.test(raw)) {
      throw new Error('Claude CLI の認証が切れています。ターミナルで `claude auth login` を実行してください。');
    }
    throw new Error(`Claude CLI がエラーで終了しました (code=${res.code}): ${raw}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(res.stdout);
  } catch {
    throw new Error('Claude CLI のJSON出力を読み取れませんでした。');
  }

  if (parsed.is_error) {
    throw new Error(`Claude CLI エラー: ${String(parsed.result || '').slice(0, 300)}`);
  }
  const text = String(parsed.result || '').trim();
  if (!text) throw new Error('Claude CLI から空の応答が返りました。');

  if (isImage) {
    const image = extractSvgDataUri(text);
    const caption = text.replace(/```svg[\s\S]*?```/gi, '').replace(/<svg[\s\S]*?<\/svg>/gi, '').trim();
    if (!image) {
      return { value: text, image: '', origin: 'Claude CLI' };
    }
    return { value: caption || 'Claude CLI で生成した設定画SVGとプロンプト。', image, origin: 'Claude CLI' };
  }

  return { value: text, origin: 'Claude CLI' };
}
