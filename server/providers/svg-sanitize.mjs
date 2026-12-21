// SVG出力からスクリプトや危険要素を除去して安全な data URI に変換
import { svgToDataUri } from '../../shared/svg-art.mjs';

export function sanitizeSvg(raw = '') {
  const match = String(raw).match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  let svg = match[0];
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*(?:javascript:|https?:|\/\/)[^"]*"|'\s*(?:javascript:|https?:|\/\/)[^']*')/gi, '');
  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg;
}

export function extractSvgDataUri(text = '') {
  const safe = sanitizeSvg(text);
  return safe ? svgToDataUri(safe) : null;
}

export function parseDataImage(uri) {
  const m = /^data:(image\/(png|jpeg|webp|svg\+xml));base64,([\s\S]+)$/.exec(String(uri || ''));
  if (!m) return null;
  return { mimeType: m[1], ext: m[2] === 'svg+xml' ? 'svg' : m[2], base64: m[3].replace(/\s+/g, '') };
}
