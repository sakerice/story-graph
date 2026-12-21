// ローカル Gemini CLI (`gemini -p`) アダプタ（導入時自動検出）
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { extractSvgDataUri } from './svg-sanitize.mjs';

const exec = promisify(execFile);
const CLI_BIN = process.env.GEMINI_BIN || 'gemini';

function subscriptionEnv() {
  const env = { ...process.env };
  delete env.GEMINI_API_KEY;
  delete env.GOOGLE_API_KEY;
  return env;
}

export async function probeGeminiCli() {
  try {
    const r = await exec(CLI_BIN, ['--version'], { env: subscriptionEnv(), timeout: 5000 });
    return { installed: true, version: (r.stdout || r.stderr).trim().split('\n')[0] };
  } catch {
    return { installed: false, version: '' };
  }
}

export async function geminiCliGenerate(compiled) {
  const isImage = compiled.medium === 'image';
  const prompt = isImage
    ? `${compiled.prompt}\n\nviewBox="0 0 960 540" の安全なSVGコードと日本語解説・ImageGen用英語プロンプトを出力してください。`
    : compiled.prompt;
  const res = await new Promise((resolve, reject) => {
    const child = spawn(CLI_BIN, ['-p', prompt], { cwd: tmpdir(), env: subscriptionEnv(), stdio: ['ignore', 'pipe', 'pipe'], timeout: 180_000 });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', reject);
    child.on('close', (code) => resolve({ stdout, stderr, code }));
  });
  if (res.code !== 0) throw new Error(`Gemini CLI エラー (code=${res.code}): ${res.stderr.slice(0, 200)}`);
  const text = res.stdout.trim();
  if (!text) throw new Error('Gemini CLI から空の応答が返りました。');
  if (isImage) {
    const image = extractSvgDataUri(text);
    const caption = text.replace(/```svg[\s\S]*?```/gi, '').replace(/<svg[\s\S]*?<\/svg>/gi, '').trim();
    return { value: caption || 'Gemini CLI 設定画', image: image || '', origin: 'Gemini CLI' };
  }
  return { value: text, origin: 'Gemini CLI' };
}
