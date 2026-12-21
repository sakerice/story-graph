import test from 'node:test';
import assert from 'node:assert/strict';
import { getProvidersStatus, runWithProvider } from '../server/providers/index.mjs';
import { extractSvgDataUri } from '../server/providers/svg-sanitize.mjs';
import { openaiApiGenerate } from '../server/providers/openai-api.mjs';
import { geminiApiGenerate } from '../server/providers/gemini-api.mjs';
import { anthropicApiGenerate } from '../server/providers/anthropic-api.mjs';

test('有償APIキーがあっても STORYGRAPH_ENABLE_PAID_API=1 がなければ安全ロックで無効になる', async () => {
  const env = {
    OPENAI_API_KEY: 'sk-dummy',
    GEMINI_API_KEY: 'gm-dummy',
    ANTHROPIC_API_KEY: 'an-dummy',
  };
  const fakeProbes = {
    probeClaudeCli: async () => ({ installed: true, version: '2.1.310' }),
    probeCodexCli: async () => ({ installed: false, loggedIn: false }),
    probeGeminiCli: async () => ({ installed: false, version: '' }),
  };

  const status = await getProvidersStatus(env, fakeProbes);
  assert.equal(status.paidApiEnabled, false);
  for (const id of ['openai', 'gemini', 'anthropic']) {
    assert.equal(status.providers.find((p) => p.id === id).available, false);
    await assert.rejects(
      () => runWithProvider(id, { medium: 'text', prompt: 'hi', images: [] }, env),
      /安全ガードにより無効化/,
    );
  }
});

test('有償APIを有効化したときの OpenAI / Gemini / Anthropic リクエスト契約が正しい', async () => {
  const env = {
    STORYGRAPH_ENABLE_PAID_API: '1',
    OPENAI_API_KEY: 'sk-test',
    GEMINI_API_KEY: 'gm-test',
    ANTHROPIC_API_KEY: 'an-test',
  };

  const oa = await openaiApiGenerate({ medium: 'text', prompt: 'hello', images: [] }, env, async (url) => {
    assert.match(url, /\/chat\/completions$/);
    return { ok: true, json: async () => ({ choices: [{ message: { content: 'oa-ok' } }] }) };
  });
  assert.equal(oa.value, 'oa-ok');

  const gm = await geminiApiGenerate({ medium: 'text', prompt: 'hello', images: [] }, env, async (url) => {
    assert.match(url, /:generateContent$/);
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'gm-ok' }] } }] }) };
  });
  assert.equal(gm.value, 'gm-ok');

  const an = await anthropicApiGenerate({ medium: 'text', prompt: 'hello', images: [] }, env, async (url) => {
    assert.match(url, /api\.anthropic\.com\/v1\/messages$/);
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'an-ok' }] }) };
  });
  assert.equal(an.value, 'an-ok');
});

test('SVGサニタイザが script とイベント属性を除去する', () => {
  const dirty = '```svg\n<svg viewBox="0 0 960 540" onload="alert(1)"><script>evil()</script><rect width="10" height="10" fill="red"/></svg>\n```';
  const uri = extractSvgDataUri(dirty);
  assert.ok(uri && uri.startsWith('data:image/svg+xml;base64,'));
  const decoded = Buffer.from(uri.split(',')[1], 'base64').toString('utf8');
  assert.doesNotMatch(decoded, /<script/i);
  assert.doesNotMatch(decoded, /onload=/i);
  assert.match(decoded, /xmlns=/);
});
