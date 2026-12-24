// StoryGraph Cloudflare Worker エントリポイント
// /api/ai/* は AI ゲート＆Durable Object 予算制御へ振り分け、それ以外は dist/ の静的資産を返す。

import { AiQuota } from './worker/ai-quota.mjs';
import { handlesAi, handleAi } from './worker/routes-ai.mjs';
import { corsOrigin, isPreflight, preflightResponse, withCors } from './worker/cors.mjs';

export { AiQuota };

function withSecurityHeaders(res) {
  if (!(res instanceof Response) || res.status === 101 || res.webSocket) return res;
  try {
    if (!res.headers.has('x-content-type-options')) {
      res.headers.set('x-content-type-options', 'nosniff');
    }
    return res;
  } catch {
    const copy = new Response(res.body, res);
    if (!copy.headers.has('x-content-type-options')) {
      copy.headers.set('x-content-type-options', 'nosniff');
    }
    return copy;
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const allowedOrigin = corsOrigin(request, url);

    if (isPreflight(request) && handlesAi(url.pathname)) {
      return allowedOrigin ? preflightResponse(allowedOrigin) : new Response(null, { status: 403 });
    }

    if (handlesAi(url.pathname)) {
      const res = await handleAi(request, env, url);
      return withSecurityHeaders(withCors(res, allowedOrigin));
    }

    const assetRes = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetRes);
  },
};
