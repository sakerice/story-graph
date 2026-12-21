// Google Gemini API アダプタ（有償・STORYGRAPH_ENABLE_PAID_API=1 必須）
import { parseDataImage } from './svg-sanitize.mjs';

export async function geminiApiGenerate(compiled, env = process.env, send = fetch) {
  const apiKey = env.GEMINI_API_KEY || env.GOOGLE_API_KEY;
  if (env.STORYGRAPH_ENABLE_PAID_API !== '1' || !apiKey) {
    throw new Error('Gemini 有償APIは無効です（STORYGRAPH_ENABLE_PAID_API=1 と GEMINI_API_KEY が必要）。');
  }
  const root = (env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '');

  if (compiled.medium === 'image') {
    const imageModel = env.GEMINI_IMAGE_MODEL || 'imagen-3.0-generate-002';
    const res = await send(`${root}/models/${encodeURIComponent(imageModel)}:predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ instances: [{ prompt: compiled.prompt }], parameters: { sampleCount: 1, aspectRatio: '16:9' } }),
      signal: AbortSignal.timeout(180_000),
    });
    if (!res.ok) throw new Error(`Gemini 画像API エラー (HTTP ${res.status})`);
    const data = await res.json();
    const b64 = data.predictions?.[0]?.bytesBase64Encoded;
    if (!b64) throw new Error('Gemini 画像API から画像が返りませんでした。');
    return { value: 'Gemini API（Imagen）生成画像', image: `data:image/png;base64,${b64}`, origin: 'Gemini API' };
  }

  const model = env.GEMINI_TEXT_MODEL || 'gemini-2.5-flash';
  const parts = [{ text: compiled.prompt }];
  for (const ref of compiled.images || []) {
    const p = parseDataImage(ref.image);
    if (!p || p.ext === 'svg') continue;
    parts.push({ inlineData: { mimeType: p.mimeType, data: p.base64 } });
  }
  const res = await send(`${root}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({ contents: [{ parts }] }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) throw new Error(`Gemini API エラー (HTTP ${res.status})`);
  const data = await res.json();
  const text = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
  if (!text) throw new Error('Gemini API から空の結果が返りました。');
  return { value: text, origin: 'Gemini API' };
}
