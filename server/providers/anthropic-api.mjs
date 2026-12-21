// Anthropic Claude Messages API アダプタ（有償・STORYGRAPH_ENABLE_PAID_API=1 必須）
import { extractSvgDataUri, parseDataImage } from './svg-sanitize.mjs';

export async function anthropicApiGenerate(compiled, env = process.env, send = fetch) {
  if (env.STORYGRAPH_ENABLE_PAID_API !== '1' || !env.ANTHROPIC_API_KEY) {
    throw new Error('Claude 有償APIは無効です（STORYGRAPH_ENABLE_PAID_API=1 と ANTHROPIC_API_KEY が必要）。');
  }
  const model = env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
  const isImage = compiled.medium === 'image';
  const content = [];
  for (const ref of compiled.images || []) {
    const p = parseDataImage(ref.image);
    if (!p || p.ext === 'svg') continue;
    content.push({ type: 'image', source: { type: 'base64', media_type: p.mimeType, data: p.base64 } });
  }
  content.push({
    type: 'text',
    text: isImage
      ? `${compiled.prompt}\n\nviewBox="0 0 960 540" の完成したSVGコードと、日本語解説・英語ImageGenプロンプトを返してください。`
      : compiled.prompt,
  });

  const res = await send('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({ model, max_tokens: 4096, messages: [{ role: 'user', content }] }),
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) throw new Error(`Claude API エラー (HTTP ${res.status})`);
  const data = await res.json();
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  if (!text) throw new Error('Claude API から空の結果が返りました。');
  if (isImage) {
    const image = extractSvgDataUri(text);
    const caption = text.replace(/```svg[\s\S]*?```/gi, '').replace(/<svg[\s\S]*?<\/svg>/gi, '').trim();
    return { value: caption || 'Claude API 生成設定画', image: image || '', origin: 'Claude API' };
  }
  return { value: text, origin: 'Claude API' };
}
