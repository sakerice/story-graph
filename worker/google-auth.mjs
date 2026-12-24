// Google Cloud サービスアカウント RS256 JWT 認証（Cloudflare Workers Web Crypto 実装）
// 秘密鍵は署名にのみ使用し、ログ・応答・エラー文面には一切出さない。

const encoder = new TextEncoder();
const tokenCache = new Map();

function base64url(bytes) {
  let binary = '';
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (const b of view) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlText(text) {
  return base64url(encoder.encode(text));
}

function pemToDer(pem) {
  const body = String(pem)
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  const raw = atob(body);
  const der = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) der[i] = raw.charCodeAt(i);
  return der.buffer;
}

async function signJwt(credentials, { scope, now }) {
  const iat = Math.floor(now / 1000);
  const claims = {
    iss: credentials.client_email,
    scope,
    aud: credentials.token_uri || 'https://oauth2.googleapis.com/token',
    iat,
    exp: iat + 3600,
  };
  const signingInput =
    `${base64urlText(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${base64urlText(JSON.stringify(claims))}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToDer(credentials.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, encoder.encode(signingInput));
  return `${signingInput}.${base64url(sig)}`;
}

export async function getAccessToken(credentials, {
  scope = 'https://www.googleapis.com/auth/cloud-platform',
  fetchImpl = fetch,
  now = Date.now(),
  cache = tokenCache,
} = {}) {
  const cacheKey = `${credentials.client_email}|${scope}`;
  const hit = cache.get(cacheKey);
  if (hit && hit.expiresAt - 60000 > now) {
    return { ok: true, token: hit.token, cached: true };
  }

  let assertion;
  try {
    assertion = await signJwt(credentials, { scope, now });
  } catch {
    return { ok: false, status: 500, message: 'サービスアカウント鍵の署名に失敗しました。' };
  }

  let response;
  let raw = '';
  try {
    response = await fetchImpl(credentials.token_uri || 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`,
    });
    raw = await response.text();
  } catch {
    return { ok: false, status: 502, network: true, message: 'Google 認証窓口へ接続できませんでした。' };
  }

  if (!response.ok) {
    return { ok: false, status: response.status, message: 'Google 認証に失敗しました。' };
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return { ok: false, status: 502, message: 'Google 認証応答を解析できませんでした。' };
  }
  if (!body?.access_token) {
    return { ok: false, status: 502, message: 'アクセストークンが返りませんでした。' };
  }
  cache.set(cacheKey, { token: body.access_token, expiresAt: now + (Number(body.expires_in) || 3600) * 1000 });
  return { ok: true, token: body.access_token, cached: false };
}
