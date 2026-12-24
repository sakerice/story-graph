// CORS ヘッダー（capacitor://localhost 等の許可済みオリジンのみ許可・`*` は絶対に返さない）
import { originAllowed } from './ai-budget.mjs';

const ALLOW_METHODS = 'GET, POST';
const ALLOW_HEADERS = 'content-type';
const MAX_AGE = '600';

export function corsOrigin(request, url = new URL(request.url)) {
  const origin = request.headers.get('origin');
  if (origin === null || origin === 'null') return null;
  if (origin === url.origin) return null;
  return originAllowed(request) ? origin : null;
}

export function isPreflight(request) {
  return request.method === 'OPTIONS' && request.headers.get('access-control-request-method') !== null;
}

export function preflightResponse(origin) {
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': ALLOW_METHODS,
      'access-control-allow-headers': ALLOW_HEADERS,
      'access-control-max-age': MAX_AGE,
      vary: 'Origin',
      'cache-control': 'no-store',
    },
  });
}

function applyCors(headers, origin) {
  headers.set('access-control-allow-origin', origin);
  const vary = headers.get('vary');
  if (!vary) headers.set('vary', 'Origin');
  else if (!/(^|,)\s*origin\s*(,|$)/i.test(vary)) headers.set('vary', `${vary}, Origin`);
}

export function withCors(res, origin) {
  if (!origin || !(res instanceof Response) || res.status === 101 || res.webSocket) return res;
  try {
    applyCors(res.headers, origin);
    return res;
  } catch {
    const copy = new Response(res.body, res);
    applyCors(copy.headers, origin);
    return copy;
  }
}
