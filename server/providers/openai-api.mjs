// OpenAI API アダプタ（有償・STORYGRAPH_ENABLE_PAID_API=1 必須）
import { parseDataImage } from './svg-sanitize.mjs';

export async function openaiApiGenerate(compiled, env = process.env, send = fetch) {
  if (env.STORYGRAPH_ENABLE_PAID_API !== '1' || !env.OPENAI_API_KEY) {
    throw new Error('OpenAI 有償APIは無効です（STORYGRAPH_ENABLE_PAID_API=1 と OPENAI_API_KEY が必要）。');
  }
  const root = (env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const headers = { Authorization: `Bearer ${env.OPENAI_API_KEY}` };

  if (compiled.medium === 'text') {
    const content = [{ type: 'text', text: compiled.prompt }];
    for (const ref of compiled.images || []) {
      const p = parseDataImage(ref.image);
      if (!p || p.ext === 'svg') continue;
      content.push({ type: 'image_url', image_url: { url: ref.image } });
    }
    const res = await send(`${root}/chat/completions`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.OPENAI_TEXT_MODEL || 'gpt-4.1-mini', messages: [{ role: 'user', content }] }),
      signal: AbortSignal.timeout(180_000),
    });
    if (!res.ok) throw new Error(`OpenAI API エラー (HTTP ${res.status})`);
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('OpenAI API から空の結果が返りました。');
    return { value: text, origin: 'OpenAI API' };
  }

  const imageModel = env.OPENAI_IMAGE_MODEL || 'gpt-image-1';
  const rasterRefs = (compiled.images || []).map((r) => parseDataImage(r.image)).filter((p) => p && p.ext !== 'svg');
  let res;
  if (rasterRefs.length) {
    const form = new FormData();
    form.set('model', imageModel);
    form.set('prompt', compiled.prompt);
    rasterRefs.forEach((p, i) => {
      form.append('image[]', new Blob([Buffer.from(p.base64, 'base64')], { type: p.mimeType }), `ref-${i}.${p.ext}`);
    });
    res = await send(`${root}/images/edits`, { method: 'POST', headers, body: form, signal: AbortSignal.timeout(240_000) });
  } else {
    res = await send(`${root}/images/generations`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: imageModel, prompt: compiled.prompt, n: 1 }),
      signal: AbortSignal.timeout(240_000),
    });
  }
  if (!res.ok) throw new Error(`OpenAI 画像API エラー (HTTP ${res.status})`);
  const data = await res.json();
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error('OpenAI 画像API から画像が返りませんでした。');
  return { value: data.data?.[0]?.revised_prompt || 'OpenAI API 生成画像', image: `data:image/png;base64,${b64}`, origin: 'OpenAI API' };
}
