// Google Gemini API ゼロ依存 fetch アダプタ（AI_GEMINI_FALLBACK=on 時のみ有効）
// APIキーはヘッダ x-goog-api-key で送信し、URL・ログ・応答には一切出さない。

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/';

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';
const REFUSED_FINISH = new Set(['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION']);

export function geminiConfig(env = {}) {
  const apiKey = String(env.GEMINI_API_KEY || '').trim();
  const on = String(env.AI_GEMINI_FALLBACK || '').trim().toLowerCase() === 'on';
  return {
    configured: Boolean(apiKey),
    usable: Boolean(apiKey) && on,
    apiKey,
    model: String(env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim(),
  };
}

export async function generateGemini({
  apiKey,
  model = DEFAULT_GEMINI_MODEL,
  system,
  prompt,
  maxOutputTokens = 4096,
  thinkingLevel = 'low',
  fetchImpl = fetch,
}) {
  if (!apiKey) {
    return { ok: false, authFailed: true, unbilled: true, status: 503, message: 'Gemini APIキーが未設定です。' };
  }

  const generationConfig = { maxOutputTokens };
  // Gemini 3 以降の思考制御（thinkingLevel）。旧世代指定時はエラーを避けるため条件付与
  if (/^gemini-(3|4)/i.test(model) && thinkingLevel) {
    generationConfig.thinkingConfig = { thinkingLevel };
  }

  const body = JSON.stringify({
    ...(system ? { systemInstruction: { parts: [{ text: String(system) }] } } : {}),
    contents: [{ role: 'user', parts: [{ text: String(prompt || '') }] }],
    generationConfig,
  });

  let response;
  let raw = '';
  try {
    response = await fetchImpl(`${ENDPOINT}${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'content-type': 'application/json',
      },
      body,
    });
    raw = await response.text();
  } catch {
    return { ok: false, network: true, status: 502, message: 'Gemini API へ接続できませんでした。' };
  }

  if (!response.ok) {
    let message = String(raw || '').slice(0, 240);
    try {
      const err = JSON.parse(raw);
      message = String(err?.error?.message || err?.error?.status || message).slice(0, 240);
    } catch {}
    return { ok: false, unbilled: true, status: response.status, message };
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, status: 502, message: 'Gemini の応答を解析できませんでした。' };
  }

  const u = data?.usageMetadata || null;
  const usage = u ? {
    inputTokens: Number(u.promptTokenCount) || 0,
    outputTokens: (Number(u.candidatesTokenCount) || 0) + (Number(u.thoughtsTokenCount) || 0),
    answerTokens: Number(u.candidatesTokenCount) || 0,
    thoughtTokens: Number(u.thoughtsTokenCount) || 0,
  } : null;

  const blocked = data?.promptFeedback?.blockReason;
  const candidate = Array.isArray(data?.candidates) ? data.candidates[0] : null;
  const finish = candidate?.finishReason || '';
  if (blocked || !candidate || REFUSED_FINISH.has(finish)) {
    return {
      ok: false,
      refused: true,
      status: 422,
      usage,
      model: data?.modelVersion || model,
      message: '安全上の理由でこの内容は生成できませんでした。',
    };
  }

  const text = (candidate?.content?.parts || [])
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('\n')
    .trim();

  if (!text) {
    return { ok: false, status: 502, usage, model: data?.modelVersion || model, message: '空の応答が返りました。' };
  }

  return { ok: true, text, usage, model: data?.modelVersion || model, stopReason: finish };
}
