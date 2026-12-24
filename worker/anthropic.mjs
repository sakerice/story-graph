// Anthropic（Claude Messages API）ゼロ依存 fetch アダプタ
// APIキーはログ・応答・エラー文面へ一切出さない。

const ENDPOINT = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2023-06-01';

export const DEFAULT_ANTHROPIC_CREATIVE_MODEL = 'claude-sonnet-5-5';
export const DEFAULT_ANTHROPIC_LIGHT_MODEL = 'claude-haiku-5-5';

const LIGHT_NODE_TYPES = new Set([
  'scenario-contest',
  'blueprint-critic',
  'story-critic-feedback',
  'world-language',
  'world-story-brief',
]);

export function pickAnthropicModel(nodeType, env = {}) {
  if (env.ANTHROPIC_MODEL) {
    return {
      model: String(env.ANTHROPIC_MODEL).trim(),
      maxOutputTokens: LIGHT_NODE_TYPES.has(nodeType) ? 2400 : 4096,
    };
  }
  if (LIGHT_NODE_TYPES.has(nodeType)) {
    return { model: DEFAULT_ANTHROPIC_LIGHT_MODEL, maxOutputTokens: 2400 };
  }
  return { model: DEFAULT_ANTHROPIC_CREATIVE_MODEL, maxOutputTokens: 4096 };
}

export function anthropicConfig(env = {}) {
  const apiKey = String(env.ANTHROPIC_API_KEY || '').trim();
  return {
    configured: Boolean(apiKey),
    apiKey,
  };
}

function safeMessage(raw) {
  try {
    const parsed = JSON.parse(raw);
    return String(parsed?.error?.message || '').slice(0, 240);
  } catch {
    return String(raw || '').slice(0, 240);
  }
}

export async function generateAnthropic({
  apiKey,
  model,
  system,
  prompt,
  maxOutputTokens = 4096,
  fetchImpl = fetch,
}) {
  if (!apiKey) {
    return { ok: false, authFailed: true, unbilled: true, status: 503, message: 'Anthropic APIキーが未設定です。' };
  }
  const body = JSON.stringify({
    model,
    max_tokens: maxOutputTokens,
    system,
    messages: [{ role: 'user', content: prompt }],
  });

  let response;
  let raw = '';
  try {
    response = await fetchImpl(ENDPOINT, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': API_VERSION,
        'content-type': 'application/json',
      },
      body,
    });
    raw = await response.text();
  } catch {
    return { ok: false, network: true, status: 502, message: 'Anthropic API へ接続できませんでした。' };
  }

  if (!response.ok) {
    return { ok: false, unbilled: true, status: response.status, message: safeMessage(raw) };
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, status: 502, message: 'Anthropic の応答を解析できませんでした。' };
  }

  const u = data?.usage || null;
  const usage = u ? {
    input: Number(u.input_tokens) || 0,
    cacheWrite: Number(u.cache_creation_input_tokens) || 0,
    cacheRead: Number(u.cache_read_input_tokens) || 0,
    output: Number(u.output_tokens) || 0,
  } : null;

  if (data?.stop_reason === 'refusal') {
    return { ok: false, refused: true, status: 422, usage, model: data?.model || model, message: '安全上の理由でこの内容は生成できませんでした。' };
  }

  const text = (data?.content || [])
    .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('\n')
    .trim();

  if (!text) {
    return { ok: false, status: 502, usage, model: data?.model || model, message: '空の応答が返りました。' };
  }

  return { ok: true, text, usage, model: data?.model || model, stopReason: data?.stop_reason || '' };
}
