// Vertex AI 画像生成（gemini-nano-banana-2.1, global 固定, 1K / 16:9）
// house-planner worker/vertex-render.mjs 準拠。

import { getAccessToken } from './google-auth.mjs';
import { IMAGE_MAX_OUTPUT_TOKENS } from './ai-price.mjs';

export const IMAGE_LOCATION = 'global';
export const DEFAULT_IMAGE_MODEL = 'gemini-nano-banana-2.1';

const BLOCKED_FINISH = new Set([
  'SAFETY', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII', 'MODEL_ARMOR', 'RECITATION',
  'IMAGE_SAFETY', 'IMAGE_PROHIBITED_CONTENT', 'IMAGE_RECITATION',
]);
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function vertexImageConfig(env = {}) {
  let credentials = null;
  const raw = env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (raw) {
    try {
      credentials = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      credentials = null;
    }
  }
  const on = String(env.AI_VERTEX_IMAGE_ENABLED || '').trim().toLowerCase() === 'on';
  const configured = Boolean(credentials?.client_email && credentials?.private_key && credentials?.project_id);
  return {
    configured,
    usable: configured && on,
    credentials,
    project: String(env.VERTEX_PROJECT || credentials?.project_id || '').trim(),
    model: String(env.VERTEX_IMAGE_MODEL || DEFAULT_IMAGE_MODEL).trim(),
  };
}

function imageEndpoint(project, model) {
  return `https://aiplatform.googleapis.com/v1/projects/${encodeURIComponent(project)}/locations/${IMAGE_LOCATION}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
}

export async function generateVertexImage({
  config,
  prompt,
  aspectRatio = '16:9',
  imageSize = '1K',
  maxOutputTokens = IMAGE_MAX_OUTPUT_TOKENS,
  fetchImpl = fetch,
}) {
  if (!config?.usable) {
    return { ok: false, unbilled: true, status: 503, message: '画像生成がまだ有効化されていません。' };
  }

  const auth = await getAccessToken(config.credentials, { fetchImpl });
  if (!auth.ok) {
    return { ok: false, unbilled: true, authFailed: true, network: Boolean(auth.network), status: auth.status, message: auth.message };
  }

  const body = JSON.stringify({
    contents: [{ role: 'user', parts: [{ text: String(prompt || '') }] }],
    generationConfig: {
      responseModalities: ['IMAGE'],
      maxOutputTokens,
      imageConfig: { aspectRatio, imageSize },
    },
  });

  let response;
  let raw = '';
  try {
    response = await fetchImpl(imageEndpoint(config.project, config.model), {
      method: 'POST',
      headers: {
        authorization: `Bearer ${auth.token}`,
        'content-type': 'application/json',
      },
      body,
    });
    raw = await response.text();
  } catch {
    return { ok: false, network: true, status: 502, message: 'Vertex AI 画像生成窓口へ接続できませんでした。' };
  }

  if (!response.ok) {
    return { ok: false, unbilled: true, status: response.status, message: `Vertex AI 画像生成エラー (HTTP ${response.status})` };
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, status: 502, message: 'Vertex AI の応答を解析できませんでした。' };
  }

  const u = data?.usageMetadata || null;
  const usage = u ? {
    inputTokens: Number(u.promptTokenCount) || 0,
    outputTokens: Number(u.candidatesTokenCount) || 0,
    thoughtTokens: Number(u.thoughtsTokenCount) || 0,
  } : null;

  const blocked = data?.promptFeedback?.blockReason;
  const candidate = Array.isArray(data?.candidates) ? data.candidates[0] : null;
  const finish = candidate?.finishReason || '';
  if (blocked || !candidate || BLOCKED_FINISH.has(finish)) {
    return { ok: false, refused: true, status: 422, usage, message: '安全上の理由でこの画像は生成できませんでした。' };
  }

  const imgPart = (candidate?.content?.parts || []).find(
    (p) => p?.inlineData?.data && ALLOWED_MIME.has(p.inlineData.mimeType),
  );
  if (!imgPart) {
    return { ok: false, status: 502, usage, maxTokens: finish === 'MAX_TOKENS', message: '画像データが含まれていませんでした。' };
  }

  const { mimeType, data: b64 } = imgPart.inlineData;
  return {
    ok: true,
    image: `data:${mimeType};base64,${b64}`,
    usage,
    model: data?.modelVersion || config.model,
  };
}
