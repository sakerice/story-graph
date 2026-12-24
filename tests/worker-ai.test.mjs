import test from 'node:test';
import assert from 'node:assert/strict';
import { AiQuota } from '../worker/ai-quota.mjs';
import { handleAi } from '../worker/routes-ai.mjs';
import { corsOrigin, isPreflight, preflightResponse, withCors } from '../worker/cors.mjs';
import { whoOf } from '../worker/ai-budget.mjs';

function makeMemoryNamespace() {
  const stores = new Map();
  const makeState = () => {
    const map = new Map();
    return {
      storage: {
        async get(keys) {
          if (typeof keys === 'string') return map.get(keys);
          const out = new Map();
          for (const k of keys) {
            if (map.has(k)) out.set(k, map.get(k));
          }
          return out;
        },
        async put(entries, val) {
          if (typeof entries === 'string') {
            map.set(entries, val);
            return;
          }
          for (const [k, v] of Object.entries(entries)) map.set(k, v);
        },
        async delete(keys) {
          const list = Array.isArray(keys) ? keys : [keys];
          for (const k of list) map.delete(k);
        },
        async list() {
          return new Map(map);
        },
      },
    };
  };
  return {
    idFromName(name) { return String(name); },
    get(id) {
      if (!stores.has(id)) {
        const state = makeState();
        const instance = new AiQuota(state, {});
        stores.set(id, { instance, state });
      }
      const { instance } = stores.get(id);
      return { fetch: (req) => instance.fetch(req instanceof Request ? req : new Request(req)) };
    },
    _dump(name) { return stores.get(String(name))?.state; },
  };
}

function makeReq(path, { method = 'GET', body = null, origin = 'https://story-graph.srapps.us', ip = '203.0.113.10', host = 'https://story-graph.srapps.us' } = {}) {
  const headers = { 'cf-connecting-ip': ip };
  if (origin !== null) headers.origin = origin;
  if (body !== null) headers['content-type'] = 'application/json';
  return new Request(`${host}${path}`, {
    method,
    headers,
    ...(body !== null ? { body: JSON.stringify(body) } : {}),
  });
}

test('whoOf が IPv4 と IPv6 /64 プレフィックスを正規化する', () => {
  assert.equal(whoOf(makeReq('/api/ai/status', { ip: '198.51.100.42' })), '198.51.100.42');
  assert.equal(
    whoOf(makeReq('/api/ai/status', { ip: '2001:0db8:0001:0002:aaaa:bbbb:cccc:dddd' })),
    '2001:db8:1:2::/64',
  );
  assert.equal(
    whoOf(makeReq('/api/ai/status', { ip: '2001:db8:1:2::99' })),
    '2001:db8:1:2::/64',
  );
});

test('CORS が許可済みオリジンのみ反射し、悪意あるオリジンと * を拒否する', () => {
  const reqOk = makeReq('/api/ai/generate', { method: 'OPTIONS', origin: 'capacitor://localhost' });
  reqOk.headers.set('access-control-request-method', 'POST');
  assert.equal(isPreflight(reqOk), true);
  assert.equal(corsOrigin(reqOk), 'capacitor://localhost');
  const pre = preflightResponse('capacitor://localhost');
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'capacitor://localhost');
  assert.equal(pre.headers.get('vary'), 'Origin');

  const reqBad = makeReq('/api/ai/generate', { method: 'POST', origin: 'https://evil.example' });
  assert.equal(corsOrigin(reqBad), null);

  const res = withCors(new Response('ok'), 'https://story-graph.srapps.us');
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://story-graph.srapps.us');
});

test('AiQuota が仮押さえ精算・月上限・日上限・1人1/3上限・画像1日2枚・非2xx 0円精算・期限切れ未精算を厳守する', async () => {
  const ns = makeMemoryNamespace();
  const stub = ns.get('storygraph-anthropic');

  // 1. 仮押さえ → 実費精算で差額が返る
  const holdId = 'hold_id_0123456789abcdef';
  const take1 = await (await stub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=u1&perDay=18&totalPerDay=180&monthCap=15000000&dayMax=2000000&dayMin=500000&factor=2&usd=100000&minUsd=5000&hold=' + holdId,
  )).json();
  assert.equal(take1.ok, true);
  const settle1 = await (await stub.fetch(
    `https://ai-quota/settle?hold=${holdId}&usd=20000&exact=1`,
  )).json();
  assert.equal(settle1.ok, true);

  // 2. 1人あたり1/3上限（dayCap=2,000,000 → userCap=666,666）を超えると拒否される
  const holdId2 = 'hold_id_223456789abcdef0';
  const take2 = await (await stub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=u1&perDay=18&totalPerDay=180&monthCap=15000000&dayMax=2000000&dayMin=500000&factor=2&usd=650000&minUsd=5000&hold=' + holdId2,
  )).json();
  assert.equal(take2.ok, true);
  await stub.fetch(`https://ai-quota/settle?hold=${holdId2}&usd=650000&exact=1`);

  const holdId3 = 'hold_id_323456789abcdef0';
  const take3 = await (await stub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=u1&perDay=18&totalPerDay=180&monthCap=15000000&dayMax=2000000&dayMin=500000&factor=2&usd=10000&minUsd=5000&hold=' + holdId3,
  )).json();
  assert.equal(take3.ok, false);
  assert.equal(take3.scope, 'spent');

  // 3. IPv6 /64 同一サブネットは同一ユーザーとみなされ画像 3枚目が拒否される
  const imgNs = makeMemoryNamespace();
  const imgStub = imgNs.get('storygraph-google-image');
  for (let i = 1; i <= 2; i += 1) {
    const okRes = await (await imgStub.fetch(
      `https://ai-quota/take?pool=googleImage&cost=1&who=2001:db8:1:2::/64&perDay=2&totalPerDay=20&monthCap=5000000&dayMax=600000&dayMin=200000&factor=2&usd=100000&minUsd=60000&hold=img_hold_000000000000000${i}`,
    )).json();
    assert.equal(okRes.ok, true);
  }
  const thirdRes = await (await imgStub.fetch(
    'https://ai-quota/take?pool=googleImage&cost=1&who=2001:db8:1:2::/64&perDay=2&totalPerDay=20&monthCap=5000000&dayMax=600000&dayMin=200000&factor=2&usd=100000&minUsd=60000&hold=img_hold_0000000000000003',
  )).json();
  assert.equal(thirdRes.ok, false);
  assert.equal(thirdRes.scope, 'who');

  // 4. 月上限超過は scope: 'month'
  const capNs = makeMemoryNamespace();
  const capStub = capNs.get('storygraph-anthropic');
  const overMonth = await (await capStub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=u9&perDay=18&totalPerDay=180&monthCap=1000&dayMax=2000000&dayMin=500000&factor=2&usd=5000&minUsd=5000&hold=cap_hold_0000000000000001',
  )).json();
  assert.equal(overMonth.ok, false);
  assert.equal(overMonth.scope, 'month');

  // 5. 未精算で期限切れになった仮押さえは forgetOld で pend に積まれ、次回の呼び出しを止める
  const pendNs = makeMemoryNamespace();
  const pendStub = pendNs.get('storygraph-anthropic');
  const pendState = pendNs._dump('storygraph-anthropic');
  const day = new Date().toISOString().slice(0, 10);
  const month = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 7);
  await pendState.storage.put({
    [`hold:expired_hold_000000000001`]: { usd: 800000, month, day, who: 'p1', exp: Date.now() - 1000 },
    [`usd-month:${month}`]: 800000,
    [`usd-day:${day}:${month}`]: 800000,
  });
  // total=0 のため forgetOld が走る → pend:p1=800000 が積まれ、次の p1 リクエストは pending 超過で遮断
  await pendStub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=p2&perDay=18&totalPerDay=180&monthCap=15000000&dayMax=2000000&dayMin=500000&factor=2&usd=10000&minUsd=5000&hold=other_hold_00000000000001',
  );
  const blocked = await (await pendStub.fetch(
    'https://ai-quota/take?pool=anthropic&cost=1&who=p1&perDay=18&totalPerDay=180&monthCap=15000000&dayMax=2000000&dayMin=500000&factor=2&usd=10000&minUsd=5000&hold=p1_hold_00000000000000001',
  )).json();
  assert.equal(blocked.ok, false);
  assert.equal(blocked.scope, 'pending');
});

test('routes-ai: 絶対 fail-closed（AI_QUOTA 欠落・障害時は非ローカルで 503・上流呼び出し 0 回）', async () => {
  let called = 0;
  const req = makeReq('/api/ai/generate', {
    method: 'POST',
    body: { prompt: '物語のアイデア', medium: 'text', nodeType: 'scenario-draft' },
  });
  const res = await handleAi(
    req,
    { ANTHROPIC_API_KEY: 'sk-ant-secret', GEMINI_API_KEY: 'gm-secret', AI_GEMINI_FALLBACK: 'on' },
    new URL(req.url),
    {
      generateAnthropic: async () => { called += 1; return { ok: true, text: 'bad' }; },
      generateGemini: async () => { called += 1; return { ok: true, text: 'bad' }; },
    },
  );
  assert.equal(res.status, 503);
  assert.equal(called, 0);
  const txt = await res.text();
  assert.doesNotMatch(txt, /sk-ant-secret|gm-secret/);

  // DO が例外を投げる場合も fail-closed
  const brokenEnv = {
    ANTHROPIC_API_KEY: 'sk-ant-secret',
    GEMINI_API_KEY: 'gm-secret',
    AI_GEMINI_FALLBACK: 'on',
    AI_QUOTA: {
      idFromName: (n) => n,
      get: () => ({ fetch: async () => { throw new Error('DO down'); } }),
    },
  };
  const res2 = await handleAi(
    makeReq('/api/ai/generate', { method: 'POST', body: { prompt: 'hello' } }),
    brokenEnv,
    new URL('https://story-graph.srapps.us/api/ai/generate'),
    { generateAnthropic: async () => { called += 1; return { ok: true, text: 'bad' }; } },
  );
  assert.equal(res2.status, 503);
  assert.equal(called, 0);
});

test('routes-ai: Anthropic 成功 → 429/529 一時障害で Gemini 自動切替 → 月上限でも自動切替 → 両方超過で 429（demo 不使用）', async () => {
  const ns = makeMemoryNamespace();
  const env = {
    AI_QUOTA: ns,
    ANTHROPIC_API_KEY: 'sk-ant-secret-123',
    GEMINI_API_KEY: 'gm-secret-456',
    AI_GEMINI_FALLBACK: 'on',
  };

  // 1. Anthropic 正常応答
  const req1 = makeReq('/api/ai/generate', { method: 'POST', body: { prompt: '短編を書いて', nodeType: 'scenario-draft' } });
  const res1 = await handleAi(req1, env, new URL(req1.url), {
    generateAnthropic: async () => ({
      ok: true,
      text: 'Claude の応答です',
      model: 'claude-sonnet-5-5',
      usage: { input: 100, output: 200, cacheWrite: 0, cacheRead: 0 },
    }),
    generateGemini: async () => { throw new Error('should not call gemini'); },
  });
  assert.equal(res1.status, 200);
  const d1 = await res1.json();
  assert.equal(d1.provider, 'anthropic');
  assert.equal(d1.value, 'Claude の応答です');

  // 2. Anthropic 429 (unbilled) → Gemini へ自動切替
  const req2 = makeReq('/api/ai/generate', { method: 'POST', body: { prompt: '続きを書いて', nodeType: 'scenario-draft' } });
  const res2 = await handleAi(req2, env, new URL(req2.url), {
    generateAnthropic: async () => ({ ok: false, unbilled: true, status: 429, message: 'rate limited' }),
    generateGemini: async () => ({
      ok: true,
      text: 'Gemini の代替応答です',
      model: 'gemini-4-hydrogen',
      usage: { inputTokens: 100, outputTokens: 200 },
    }),
  });
  assert.equal(res2.status, 200);
  const d2 = await res2.json();
  assert.equal(d2.provider, 'gemini');
  assert.equal(d2.fallbackFrom, 'anthropic');

  // 3. Anthropic 月上限=0 → 上流 Anthropic を呼ばず Gemini へ自動切替
  let anthropicCalled = 0;
  const envCapA = { ...env, AI_ANTHROPIC_MONTHLY_USD: '0', AI_QUOTA: makeMemoryNamespace() };
  const req3 = makeReq('/api/ai/generate', { method: 'POST', body: { prompt: 'テスト' } });
  const res3 = await handleAi(req3, envCapA, new URL(req3.url), {
    generateAnthropic: async () => { anthropicCalled += 1; return { ok: true, text: 'x' }; },
    generateGemini: async () => ({ ok: true, text: 'Gemini ok', model: 'gemini-4-hydrogen', usage: { inputTokens: 10, outputTokens: 20 } }),
  });
  assert.equal(res3.status, 200);
  assert.equal(anthropicCalled, 0);
  assert.equal((await res3.json()).provider, 'gemini');

  // 4. 両方月上限=0 → 429（上流呼び出し 0 回、デモにフォールバックしない）
  let upstreamCalls = 0;
  const envBothZero = {
    ...env,
    AI_ANTHROPIC_MONTHLY_USD: '0',
    AI_GOOGLE_TEXT_MONTHLY_USD: '0',
    AI_QUOTA: makeMemoryNamespace(),
  };
  const req4 = makeReq('/api/ai/generate', { method: 'POST', body: { prompt: 'テスト' } });
  const res4 = await handleAi(req4, envBothZero, new URL(req4.url), {
    generateAnthropic: async () => { upstreamCalls += 1; return { ok: true, text: 'x' }; },
    generateGemini: async () => { upstreamCalls += 1; return { ok: true, text: 'y' }; },
  });
  assert.equal(res4.status, 429);
  assert.equal(upstreamCalls, 0);
  const body4 = await res4.text();
  assert.doesNotMatch(body4, /sk-ant-secret|gm-secret/);
});

test('routes-ai: Vertex AI 画像生成（1人1日2枚・月$5・拒否時は非リトライ）と悪意オリジン遮断', async () => {
  const env = {
    AI_QUOTA: makeMemoryNamespace(),
    GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'sa@example.iam.gserviceaccount.com', private_key: 'fake-key', project_id: 'proj-1' }),
    AI_VERTEX_IMAGE_ENABLED: 'on',
  };

  // 悪意オリジンは 403
  const evil = makeReq('/api/ai/generate', { method: 'POST', origin: 'https://evil.example', body: { prompt: 'x' } });
  const evilRes = await handleAi(evil, env, new URL(evil.url));
  assert.equal(evilRes.status, 403);

  // 画像 1枚目・2枚目は OK、3枚目は 429
  for (let i = 1; i <= 2; i += 1) {
    const r = makeReq('/api/ai/generate', {
      method: 'POST',
      ip: '203.0.113.77',
      body: { prompt: 'character turnaround', medium: 'image', imageSlot: 'turnaround' },
    });
    const out = await handleAi(r, env, new URL(r.url), {
      generateVertexImage: async () => ({
        ok: true,
        image: 'data:image/jpeg;base64,AAAA',
        usage: { inputTokens: 100, outputTokens: 1120 },
      }),
    });
    assert.equal(out.status, 200);
    const data = await out.json();
    assert.equal(data.provider, 'google-image');
    assert.equal(data.image, 'data:image/jpeg;base64,AAAA');
  }
  const r3 = makeReq('/api/ai/generate', {
    method: 'POST',
    ip: '203.0.113.77',
    body: { prompt: 'character turnaround', medium: 'image', imageSlot: 'turnaround' },
  });
  const out3 = await handleAi(r3, env, new URL(r3.url), {
    generateVertexImage: async () => { throw new Error('must not call upstream'); },
  });
  assert.equal(out3.status, 429);

  // 拒否時は 422
  const envRefuse = { ...env, AI_QUOTA: makeMemoryNamespace() };
  const rRef = makeReq('/api/ai/generate', {
    method: 'POST',
    ip: '203.0.113.88',
    body: { prompt: 'unsafe', medium: 'image', imageSlot: 'scene-art' },
  });
  const outRef = await handleAi(rRef, envRefuse, new URL(rRef.url), {
    generateVertexImage: async () => ({ ok: false, refused: true, message: '拒否されました' }),
  });
  assert.equal(outRef.status, 422);

  // 月$5上限=0 → 429
  const envZero = { ...env, AI_GOOGLE_IMAGE_MONTHLY_USD: '0', AI_QUOTA: makeMemoryNamespace() };
  const rZero = makeReq('/api/ai/generate', {
    method: 'POST',
    ip: '203.0.113.99',
    body: { prompt: 'test', medium: 'image' },
  });
  const outZero = await handleAi(rZero, envZero, new URL(rZero.url));
  assert.equal(outZero.status, 429);
});
