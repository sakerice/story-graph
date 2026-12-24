// AI 予算制御（Durable Object RPC・fail-closed・Origin 検証・IPv4/IPv6 /64 識別）
import { poolConfig, toMicro } from './ai-price.mjs';

export const QUOTA_TIMEOUT_MS = 5000;

const SITE_ORIGINS = new Set([
  'https://story-graph.srapps.us',
  'capacitor://localhost',
]);

export function isLocalHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h.endsWith('.localhost') || h.endsWith('.test');
}

export function originAllowed(request) {
  const origin = request.headers.get('origin');
  if (origin === null) return true;
  if (SITE_ORIGINS.has(origin)) return true;
  let o;
  try { o = new URL(origin); } catch { return false; }
  if (o.origin === 'null') return false;
  if (o.origin === new URL(request.url).origin) return true;
  if (SITE_ORIGINS.has(o.origin)) return true;
  if (/^https:\/\/[a-z0-9-]+\.story-graph\.pages\.dev$/i.test(o.origin)) return true;
  return (o.protocol === 'http:' || o.protocol === 'https:') && isLocalHost(o.hostname);
}

function ipv6Prefix64(ip) {
  const [head, tail] = ip.toLowerCase().split('::');
  const a = head ? head.split(':') : [];
  const b = tail !== undefined && tail ? tail.split(':') : [];
  if (ip.includes('::')) {
    const fill = 8 - a.length - b.length;
    if (fill < 0) return null;
    a.push(...Array(fill).fill('0'), ...b);
  }
  if (a.length < 4) return null;
  const groups = a.slice(0, 4).map((g) => (/^[0-9a-f]{1,4}$/.test(g) ? g.replace(/^0+(?=.)/, '') : null));
  if (groups.includes(null)) return null;
  return `${groups.join(':')}::/64`;
}

export function whoOf(request) {
  const ip = String((request && request.headers.get('cf-connecting-ip')) || 'unknown').trim();
  if (!ip.includes(':')) return ip || 'unknown';
  return ipv6Prefix64(ip) || 'unknown';
}

export function randomHoldId() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function dayLimitMessage(now = Date.now()) {
  const jstHour = new Date(now + 9 * 60 * 60 * 1000).getUTCHours();
  return `本日ぶんの StoryGraph AI 無料枠は受付を終えました。${jstHour < 9 ? '朝9時' : '明日の朝9時'}から再開します。ご自身の API キーを「AI接続」に設定すると引き続き生成できます。`;
}

export const MONTH_LIMIT_MESSAGE = '今月ぶんの StoryGraph AI 無料枠は受付を終えました。来月1日から再開します。ご自身の API キーを「AI接続」に設定すると引き続き生成できます。';
export const IMAGE_DAY_LIMIT_MESSAGE = '本日ぶんの AI 画像生成枠（1人1日2枚・全体20枚）は上限に達しました。朝9時以降に再開します。「画像プロンプトをコピー」で外部生成画像の差し替えも可能です。';
export const IMAGE_MONTH_LIMIT_MESSAGE = '今月ぶんの AI 画像生成枠は上限に達しました。来月1日から再開します。「画像プロンプトをコピー」で外部生成画像の差し替えも可能です。';
export const BUSY_MESSAGE = 'いま AI が混み合っています。少し待ってから、もう一度お試しください。';

export async function askQuota(env, poolName, path, params) {
  if (!env || !env.AI_QUOTA) return null;
  let timer;
  try {
    const stub = env.AI_QUOTA.get(env.AI_QUOTA.idFromName(poolName));
    const res = await Promise.race([
      stub.fetch(`https://ai-quota${path}?${new URLSearchParams(params)}`),
      new Promise((resolve) => { timer = setTimeout(() => resolve(null), QUOTA_TIMEOUT_MS); }),
    ]);
    if (!res || !res.ok) return null;
    const data = await res.json();
    return data && typeof data === 'object' && !Array.isArray(data) && typeof data.ok === 'boolean'
      ? data
      : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function quotaOptional(request, env) {
  if (env && env.AI_QUOTA) return false;
  try {
    return isLocalHost(new URL(request.url).hostname);
  } catch {
    return false;
  }
}

export async function peekPool(request, env, pool, minUsd = 0) {
  const cfg = poolConfig(pool, env);
  if (quotaOptional(request, env)) {
    return { ok: true, counted: false, remaining: cfg.perUserDay, limit: cfg.perUserDay };
  }
  const data = await askQuota(env, cfg.doName, '/take', {
    pool,
    peek: '1',
    who: whoOf(request),
    perDay: String(cfg.perUserDay),
    totalPerDay: String(cfg.totalDay),
    monthCap: String(cfg.monthCap),
    dayMax: String(cfg.dayMax),
    dayMin: String(cfg.dayMin),
    factor: String(cfg.factor),
    minUsd: String(toMicro(minUsd)),
  });
  if (!data) return { ok: false, counted: false, unavailable: true, remaining: null, limit: cfg.perUserDay };
  return {
    ok: data.ok,
    counted: true,
    remaining: Number(data.remaining ?? 0),
    limit: Number(data.limit ?? cfg.perUserDay),
    totalRemaining: Number(data.totalRemaining ?? 0),
    totalLimit: Number(data.totalLimit ?? cfg.totalDay),
    monthAvailable: data.monthAvailable !== false,
    dayAvailable: data.dayAvailable !== false,
  };
}

export async function reservePool(request, env, pool, { cost = 1, usd = 0, minUsd = 0 } = {}) {
  const cfg = poolConfig(pool, env);
  // 絶対 fail-closed: 非ローカルで AI_QUOTA が無ければ絶対に AI を呼ばない
  if (quotaOptional(request, env)) {
    return { ok: true, hold: null, poolName: cfg.doName, remaining: null };
  }
  const hold = randomHoldId();
  const data = await askQuota(env, cfg.doName, '/take', {
    pool,
    cost: String(cost),
    who: whoOf(request),
    perDay: String(cfg.perUserDay),
    totalPerDay: String(cfg.totalDay),
    usd: String(toMicro(usd)),
    hold,
    monthCap: String(cfg.monthCap),
    dayMax: String(cfg.dayMax),
    dayMin: String(cfg.dayMin),
    factor: String(cfg.factor),
    minUsd: String(toMicro(minUsd)),
  });
  if (!data) return { ok: false, kind: 'unavailable', poolName: cfg.doName };
  if (!data.ok) {
    if (data.scope === 'month') return { ok: false, kind: 'month', scope: 'month', poolName: cfg.doName };
    if (data.scope === 'busy' || data.scope === 'pending') return { ok: false, kind: 'busy', scope: data.scope, poolName: cfg.doName };
    if (['total', 'who', 'day', 'spent'].includes(data.scope)) return { ok: false, kind: 'day', scope: data.scope, poolName: cfg.doName };
    return { ok: false, kind: 'unavailable', poolName: cfg.doName };
  }
  return { ok: true, hold, poolName: cfg.doName, remaining: Number(data.remaining ?? 0) };
}

export async function settlePool(env, poolName, hold, usd, exact = true) {
  if (!hold || usd === null || usd === undefined || !Number.isFinite(Number(usd))) return;
  await askQuota(env, poolName, '/settle', {
    hold,
    usd: String(toMicro(usd)),
    exact: exact ? '1' : '0',
  });
}
