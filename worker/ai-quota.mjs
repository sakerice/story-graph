// Durable Object: AI の回数・日額・月額・未精算額を直列管理し、予算超過を確実に遮断する。
// プールごとに別インスタンス（idFromName）を使う:
//   - storygraph-anthropic
//   - storygraph-google-text
//   - storygraph-google-image
//
// 日付の区切り: UTC（日本時間の朝9時リセット）
// 月の区切り: 日本時間の暦月（毎月1日0時リセット）

const MONTH_PREFIX = 'usd-month:';
const DAY_PREFIX = 'usd-day:';
const HOLD_PREFIX = 'hold:';
const PEND_PREFIX = 'pend:';
const SPENT_PREFIX = 'spent:';
const TOTAL_PREFIX = 'total:';
const WHO_PREFIX = 'who:';
const HOLD_ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
const HOLD_TTL_MS = 2 * 60 * 60 * 1000;
const JST_MS = 9 * 60 * 60 * 1000;

export function jstMonth(now) {
  return new Date(now + JST_MS).toISOString().slice(0, 7);
}

export function utcDay(now) {
  return new Date(now).toISOString().slice(0, 10);
}

function daysLeftInMonth(day, month) {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (day.slice(0, 7) !== month) return last;
  return Math.max(1, last - Number(day.slice(8, 10)) + 1);
}

function intParam(p, name) {
  const v = p.get(name);
  if (v === null || v === '') return null;
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function shortScope(left, minUsd, scope) {
  return left < minUsd ? scope : 'busy';
}

export class AiQuota {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.chain = Promise.resolve();
  }

  fetch(request) {
    const run = this.chain.then(() => this.handle(request));
    this.chain = run.catch(() => {});
    return run;
  }

  async handle(request) {
    const url = new URL(request.url);
    const now = Date.now();
    if (url.pathname === '/settle') return this.settle(url);
    if (url.pathname === '/take') return this.take(url, now);
    return this.reply({ ok: false, error: 'not_found' }, 404);
  }

  async take(url, now) {
    const p = url.searchParams;
    const poolName = p.get('pool') || 'default';
    const cost = Math.max(0, Math.min(64, intParam(p, 'cost') ?? 1));
    const who = p.get('who') || 'unknown';
    const perDay = Math.max(1, intParam(p, 'perDay') ?? 1);
    const totalPerDay = Math.max(1, intParam(p, 'totalPerDay') ?? 1);
    const peek = p.get('peek') === '1';

    const monthCap = intParam(p, 'monthCap');
    const dayMax = intParam(p, 'dayMax');
    const dayMin = intParam(p, 'dayMin') ?? 0;
    const factor = Number(p.get('factor')) || 2;
    const usd = intParam(p, 'usd') ?? 0;
    const minUsd = intParam(p, 'minUsd') ?? 0;
    const hold = p.get('hold') || '';

    const hasMoney = monthCap !== null && dayMax !== null;
    if (hasMoney && !peek && usd > 0 && !HOLD_ID_RE.test(hold)) {
      return this.reply({ ok: false, error: 'bad_hold' }, 400);
    }

    const day = utcDay(now);
    const month = jstMonth(now);
    const totalKey = `${TOTAL_PREFIX}${day}`;
    const whoKey = `${WHO_PREFIX}${day}:${who}`;
    const monthKey = `${MONTH_PREFIX}${month}`;
    const dayKey = `${DAY_PREFIX}${day}:${month}`;
    const pendKey = `${PEND_PREFIX}${day}:${who}`;
    const spentKey = `${SPENT_PREFIX}${day}:${who}`;

    const keys = [totalKey, whoKey];
    if (hasMoney) keys.push(monthKey, dayKey, pendKey, spentKey);
    const got = await this.state.storage.get(keys);

    const total = Number(got.get(totalKey) || 0);
    const mine = Number(got.get(whoKey) || 0);
    const leftTotal = Math.max(0, totalPerDay - total);
    const leftMine = Math.max(0, perDay - mine);

    let budget = null;
    if (hasMoney) {
      const monthUsed = Number(got.get(monthKey) || 0);
      const dayUsed = Number(got.get(dayKey) || 0);
      const monthLeft = Math.max(0, monthCap - monthUsed);
      const monthAtDayStart = monthLeft + dayUsed;
      const daysLeft = daysLeftInMonth(day, month);
      const dynamicCap = Math.floor((factor * monthAtDayStart) / daysLeft);
      const dayCap = Math.min(monthAtDayStart, Math.max(dayMin, Math.min(dayMax, dynamicCap)));
      const dayLeft = Math.max(0, dayCap - dayUsed);
      const userCap = Math.max(minUsd, Math.floor(dayCap / 3));
      budget = {
        month,
        day,
        monthKey,
        dayKey,
        monthUsed,
        dayUsed,
        monthLeft,
        dayCap,
        dayLeft,
        pend: Number(got.get(pendKey) || 0),
        spent: Number(got.get(spentKey) || 0),
        userCap,
      };
    }

    if (peek) {
      const ok = leftTotal > 0 && leftMine > 0 && (!budget || (budget.monthLeft >= minUsd && budget.dayLeft >= minUsd && budget.spent <= budget.userCap));
      return this.reply({
        ok,
        scope: 'peek',
        limit: perDay,
        remaining: Math.min(leftMine, leftTotal),
        totalLimit: totalPerDay,
        totalRemaining: leftTotal,
        ...(budget ? { monthAvailable: budget.monthLeft >= minUsd, dayAvailable: budget.dayLeft >= minUsd } : {}),
      });
    }

    if (budget && usd > budget.monthLeft) {
      return this.reply({ ok: false, scope: shortScope(budget.monthLeft, minUsd, 'month'), remaining: 0 });
    }
    if (total + cost > totalPerDay) {
      return this.reply({ ok: false, scope: 'total', limit: totalPerDay, remaining: leftTotal });
    }
    if (mine + cost > perDay) {
      return this.reply({ ok: false, scope: 'who', limit: perDay, remaining: leftMine });
    }
    if (budget) {
      if (budget.pend > budget.userCap) {
        return this.reply({ ok: false, scope: 'pending', remaining: 0 });
      }
      if (budget.spent > budget.userCap) {
        return this.reply({ ok: false, scope: 'spent', remaining: 0 });
      }
      if (usd > budget.dayLeft) {
        return this.reply({ ok: false, scope: shortScope(budget.dayLeft, minUsd, 'day'), remaining: 0 });
      }
    }

    const writes = {
      [totalKey]: total + cost,
      [whoKey]: mine + cost,
    };
    if (budget && usd > 0) {
      writes[budget.monthKey] = budget.monthUsed + usd;
      writes[budget.dayKey] = budget.dayUsed + usd;
      writes[`${HOLD_PREFIX}${hold}`] = {
        usd,
        month: budget.month,
        day: budget.day,
        who,
        exp: now + HOLD_TTL_MS,
      };
    }

    await this.state.storage.put(writes);
    if (!total) await this.forgetOld(now, poolName);

    return this.reply({
      ok: true,
      scope: 'ok',
      limit: perDay,
      remaining: Math.min(perDay - mine - cost, totalPerDay - total - cost),
    });
  }

  async settle(url) {
    const p = url.searchParams;
    const id = p.get('hold') || '';
    const usd = intParam(p, 'usd');
    if (!HOLD_ID_RE.test(id) || usd === null) {
      return this.reply({ ok: false, error: 'bad_settle' }, 400);
    }
    const holdKey = `${HOLD_PREFIX}${id}`;
    const rec = await this.state.storage.get(holdKey);
    if (!rec) return this.reply({ ok: false, reason: 'unknown' });

    const monthKey = `${MONTH_PREFIX}${rec.month}`;
    const dayKey = `${DAY_PREFIX}${rec.day}:${rec.month}`;
    const exact = p.get('exact') !== '0';
    const pendKey = !exact && rec.who ? `${PEND_PREFIX}${rec.day}:${rec.who}` : null;
    const spentKey = rec.who ? `${SPENT_PREFIX}${rec.day}:${rec.who}` : null;
    const keys = [monthKey, dayKey];
    if (pendKey) keys.push(pendKey);
    if (spentKey) keys.push(spentKey);

    const got = await this.state.storage.get(keys);
    const delta = usd - Number(rec.usd || 0);
    const writes = {};
    if (got.has(monthKey)) writes[monthKey] = Math.max(0, Number(got.get(monthKey)) + delta);
    if (got.has(dayKey)) writes[dayKey] = Math.max(0, Number(got.get(dayKey)) + delta);
    if (pendKey && usd > 0) writes[pendKey] = Number(got.get(pendKey) || 0) + usd;
    if (spentKey && usd > 0) writes[spentKey] = Number(got.get(spentKey) || 0) + usd;

    if (Object.keys(writes).length) await this.state.storage.put(writes);
    await this.state.storage.delete(holdKey);
    return this.reply({ ok: true });
  }

  async forgetOld(now, poolName) {
    const today = utcDay(now);
    const yesterday = utcDay(now - 24 * 60 * 60 * 1000);
    const keepDays = new Set([today, yesterday]);
    const month = jstMonth(now);
    const keepMonths = new Set([month, jstMonth(now - 32 * 24 * 60 * 60 * 1000)]);

    const all = await this.state.storage.list();
    const stale = [];
    let yesterdayUsd = 0;
    let monthUsd = 0;
    const pendAdd = {};

    for (const [rawKey, value] of all) {
      const key = String(rawKey);
      if (key.startsWith(HOLD_PREFIX)) {
        if (!value || !(Number(value.exp) > now)) {
          stale.push(rawKey);
          // 未精算で期限切れになった仮押さえ額は戻さず、その人の未精算枠へ積む
          if (value && value.who && keepDays.has(value.day)) {
            const pk = `${PEND_PREFIX}${value.day}:${value.who}`;
            pendAdd[pk] = (pendAdd[pk] || 0) + (Number(value.usd) || 0);
          }
        }
        continue;
      }
      if (key.startsWith(MONTH_PREFIX)) {
        const m = key.slice(MONTH_PREFIX.length);
        if (m === month) monthUsd += Number(value) || 0;
        if (!keepMonths.has(m)) stale.push(rawKey);
        continue;
      }
      if (key.startsWith(DAY_PREFIX)) {
        const d = key.slice(DAY_PREFIX.length).split(':')[0];
        if (d === yesterday) yesterdayUsd += Number(value) || 0;
        if (!keepDays.has(d)) stale.push(rawKey);
        continue;
      }
      const d = key.split(':')[1];
      if (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !keepDays.has(d)) {
        stale.push(rawKey);
      }
    }

    if (Object.keys(pendAdd).length) {
      const existing = await this.state.storage.get(Object.keys(pendAdd));
      const next = {};
      for (const [k, add] of Object.entries(pendAdd)) {
        next[k] = Number(existing.get(k) || 0) + add;
      }
      await this.state.storage.put(next);
    }
    if (stale.length) await this.state.storage.delete(stale);

    console.log(JSON.stringify({
      ai_usage: {
        pool: poolName,
        day: yesterday,
        day_usd: Number((yesterdayUsd / 1e6).toFixed(4)),
        month,
        month_usd: Number((monthUsd / 1e6).toFixed(4)),
      },
    }));
  }

  reply(body, status = 200) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json' },
    });
  }
}
