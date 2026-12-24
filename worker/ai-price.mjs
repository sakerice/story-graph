// StoryGraph AI 単価表・最悪額仮押さえ見積もり・3プール上限設定
// 参照元: house-planner (webcad-planner origin/main worker/ai-price.mjs)
//
// 目的: 運営者の実費を必ず $0（各社無料クレジット枠内）に抑えるため、
//   1. Anthropic テキスト: 月 $15（house-planner $80 と合算 $95 < $100）
//   2. Google Gemini テキスト: 月 $15（Anthropic 超過・一時障害時の自動切替先）
//   3. Google Vertex AI 画像: 月 $5 / 1人1日2枚・全体20枚（別枠ガード）
// すべての単価は 100 万トークンあたりの米ドル。未知モデルは表の最高単価で計算する（安全側）。

export const ANTHROPIC_PRICES = Object.freeze({
  'claude-fable-5-2':  { in: 8, out: 40, cacheWrite: 10, cacheRead: 0.2 },
  'claude-fable-5-1':  { in: 10, out: 50, cacheWrite: 12.5, cacheRead: 0.25 },
  'claude-fable-5':    { in: 10, out: 50, cacheWrite: 12.5, cacheRead: 1 },
  'claude-opus-5-5':   { in: 4, out: 20, cacheWrite: 5, cacheRead: 0.2 },
  'claude-opus-5':     { in: 5, out: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-opus-4-8':   { in: 5, out: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-opus-4-7':   { in: 5, out: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-opus-4-6':   { in: 5, out: 25, cacheWrite: 6.25, cacheRead: 0.5 },
  'claude-sonnet-5-5': { in: 2, out: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  'claude-sonnet-5':   { in: 2, out: 10, cacheWrite: 2.5, cacheRead: 0.2 },
  'claude-sonnet-4-6': { in: 3, out: 15, cacheWrite: 3.75, cacheRead: 0.3 },
  'claude-haiku-5-5':  { in: 0.5, out: 2.5, cacheWrite: 0.625, cacheRead: 0.05 },
  'claude-haiku-4-5':  { in: 1, out: 5, cacheWrite: 1.25, cacheRead: 0.1 },
});

export const GEMINI_PRICES = Object.freeze({
  'gemini-4-hydrogen': { in: 1.5, out: 7.5 },
  'gemini-3.5-flash-lite': { in: 0.3, out: 2.5 },
});

// Vertex AI gemini-nano-banana-2.1（1K画像 1,120 tokens ≒ $0.045）
export const IMAGE_PRICE = Object.freeze({ in: 1.5, imageOut: 30, textOut: 7.5 });
export const IMAGE_MAX_OUTPUT_TOKENS = 4096;

function maxOf(list) {
  const out = { in: 0, out: 0, cacheWrite: 0, cacheRead: 0 };
  for (const p of list) {
    for (const k of Object.keys(out)) out[k] = Math.max(out[k], Number(p[k]) || 0);
  }
  return out;
}

const TOP_ANTHROPIC = maxOf(Object.values(ANTHROPIC_PRICES));
export const UNKNOWN_PRICE = Object.freeze({ ...TOP_ANTHROPIC, cacheRead: TOP_ANTHROPIC.in });

const MAX_INPUT_TOKENS = 200000;
const OVERHEAD_TOKENS = 1200;

export function anthropicPriceOf(model) {
  const k = String(model || '');
  return Object.prototype.hasOwnProperty.call(ANTHROPIC_PRICES, k) ? ANTHROPIC_PRICES[k] : UNKNOWN_PRICE;
}

export function geminiPriceOf(model) {
  const k = String(model || '');
  return Object.prototype.hasOwnProperty.call(GEMINI_PRICES, k) ? GEMINI_PRICES[k] : UNKNOWN_PRICE;
}

// 1バイトより細かくトークン分割されないため、UTF-8 バイト数を安全側の上限見積もりに使う
export function textTokens(text) {
  if (!text) return 0;
  return typeof text === 'number'
    ? Math.ceil(text)
    : new TextEncoder().encode(String(text)).byteLength;
}

export function toMicro(usd) {
  const n = Math.ceil(Number(usd) * 1e6);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function anthropicHoldUsd({ model, inputTokens, maxOutputTokens }) {
  const p = anthropicPriceOf(model);
  const input = Math.min(MAX_INPUT_TOKENS, Math.max(0, Number(inputTokens) || 0) + OVERHEAD_TOKENS);
  const out = Math.max(0, Number(maxOutputTokens) || 0);
  return (input * Math.max(p.in, p.cacheWrite) + out * p.out) / 1e6;
}

export function anthropicUsageUsd({ requested, model, input, cacheWrite, cacheRead, output }) {
  const p = maxOf([anthropicPriceOf(requested), anthropicPriceOf(model || requested)]);
  return (
    (Number(input) || 0) * p.in +
    (Number(cacheWrite) || 0) * p.cacheWrite +
    (Number(cacheRead) || 0) * p.cacheRead +
    (Number(output) || 0) * p.out
  ) / 1e6;
}

export function geminiHoldUsd({ model, inputTokens, maxOutputTokens }) {
  const p = geminiPriceOf(model);
  const input = Math.min(MAX_INPUT_TOKENS, Math.max(0, Number(inputTokens) || 0) + OVERHEAD_TOKENS);
  const out = Math.max(0, Number(maxOutputTokens) || 0);
  return (input * p.in + out * p.out) / 1e6;
}

export function geminiUsageUsd({ model, inputTokens, outputTokens }) {
  const p = geminiPriceOf(model);
  const input = Math.max(0, Number(inputTokens) || 0);
  const out = Math.max(0, Number(outputTokens) || 0);
  return (input * p.in + out * p.out) / 1e6;
}

export function imageHoldUsd({ inputTokens, maxOutputTokens = IMAGE_MAX_OUTPUT_TOKENS }) {
  const input = Math.min(MAX_INPUT_TOKENS, Math.max(0, Number(inputTokens) || 0) + OVERHEAD_TOKENS);
  const out = Math.max(0, Number(maxOutputTokens) || 0);
  // 出力トークンは全量を高い画像単価で仮押さえ（安全側）
  return (input * IMAGE_PRICE.in + out * IMAGE_PRICE.imageOut) / 1e6;
}

export function imageUsageUsd({ inputTokens, outputTokens, thoughtTokens = 0 }) {
  const input = Math.max(0, Number(inputTokens) || 0);
  const out = Math.max(0, Number(outputTokens) || 0);
  const thought = Math.max(0, Number(thoughtTokens) || 0);
  return (input * IMAGE_PRICE.in + out * IMAGE_PRICE.imageOut + thought * IMAGE_PRICE.textOut) / 1e6;
}

function readNum(value, fallback, min = 0) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= min ? n : fallback;
}

export const POOL_DEFAULTS = Object.freeze({
  anthropic: Object.freeze({
    doName: 'storygraph-anthropic',
    monthlyUsd: 15,
    dailyMaxUsd: 2.0,
    dailyMinUsd: 0.5,
    factor: 2,
    perUserDay: 18,
    totalDay: 180,
  }),
  googleText: Object.freeze({
    doName: 'storygraph-google-text',
    monthlyUsd: 15,
    dailyMaxUsd: 2.0,
    dailyMinUsd: 0.5,
    factor: 2,
    perUserDay: 18,
    totalDay: 180,
  }),
  googleImage: Object.freeze({
    doName: 'storygraph-google-image',
    monthlyUsd: 5,
    dailyMaxUsd: 0.6,
    dailyMinUsd: 0.2,
    factor: 2,
    perUserDay: 2,
    totalDay: 20,
  }),
});

export function poolConfig(pool, env = {}) {
  const d = POOL_DEFAULTS[pool];
  if (!d) throw new Error(`未知の予算プールです: ${pool}`);
  if (pool === 'anthropic') {
    return {
      doName: d.doName,
      monthCap: toMicro(readNum(env.AI_ANTHROPIC_MONTHLY_USD, d.monthlyUsd, 0)),
      dayMax: toMicro(readNum(env.AI_ANTHROPIC_DAILY_MAX_USD, d.dailyMaxUsd, 0)),
      dayMin: toMicro(readNum(env.AI_ANTHROPIC_DAILY_MIN_USD, d.dailyMinUsd, 0)),
      factor: d.factor,
      perUserDay: Math.max(1, Math.floor(readNum(env.AI_ANTHROPIC_DAILY_PER_USER, d.perUserDay, 1))),
      totalDay: Math.max(1, Math.floor(readNum(env.AI_ANTHROPIC_DAILY_TOTAL, d.totalDay, 1))),
    };
  }
  if (pool === 'googleText') {
    return {
      doName: d.doName,
      monthCap: toMicro(readNum(env.AI_GOOGLE_TEXT_MONTHLY_USD, d.monthlyUsd, 0)),
      dayMax: toMicro(readNum(env.AI_GOOGLE_TEXT_DAILY_MAX_USD, d.dailyMaxUsd, 0)),
      dayMin: toMicro(readNum(env.AI_GOOGLE_TEXT_DAILY_MIN_USD, d.dailyMinUsd, 0)),
      factor: d.factor,
      perUserDay: Math.max(1, Math.floor(readNum(env.AI_GOOGLE_TEXT_DAILY_PER_USER, d.perUserDay, 1))),
      totalDay: Math.max(1, Math.floor(readNum(env.AI_GOOGLE_TEXT_DAILY_TOTAL, d.totalDay, 1))),
    };
  }
  return {
    doName: d.doName,
    monthCap: toMicro(readNum(env.AI_GOOGLE_IMAGE_MONTHLY_USD, d.monthlyUsd, 0)),
    dayMax: toMicro(readNum(env.AI_GOOGLE_IMAGE_DAILY_MAX_USD, d.dailyMaxUsd, 0)),
    dayMin: toMicro(readNum(env.AI_GOOGLE_IMAGE_DAILY_MIN_USD, d.dailyMinUsd, 0)),
    factor: d.factor,
    perUserDay: Math.max(1, Math.floor(readNum(env.AI_IMAGE_DAILY_PER_USER, d.perUserDay, 1))),
    totalDay: Math.max(1, Math.floor(readNum(env.AI_IMAGE_DAILY_TOTAL, d.totalDay, 1))),
  };
}
