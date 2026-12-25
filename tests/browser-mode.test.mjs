import test from 'node:test';
import assert from 'node:assert/strict';
import { BrowserProjectStore } from '../public/js/browser-store.mjs';
import { createBrowserApi, runBrowserProvider } from '../public/js/browser-runner.mjs';
import { SHOWCASE_VERSION } from '../shared/presets.mjs';
import { demoGenerate } from '../shared/demo-engine.mjs';

test('静的ブラウザモード（IndexedDB代替メモリ）がサーバーなしで作成・実行・3段階改修・往復連携まで完結する', async () => {
  const store = new BrowserProjectStore({ forceMemory: true });
  const browserApi = createBrowserApi(store, {
    getKeys: () => ({ gemini: '', openai: '', anthropic: '' }),
    aiExecutor: async (_id, compiled) => demoGenerate(compiled),
  });

  const status = await browserApi.status();
  assert.equal(status.mode, 'static');
  assert.equal(status.defaultProvider, 'storygraph-ai');

  // demo プロバイダは本番 API から廃止済みでエラーになること
  await assert.rejects(
    () => runBrowserProvider('demo', { medium: 'text', prompt: 'hi' }, fetch, {}),
    /利用できません/,
  );

  const list = await browserApi.listProjects();
  assert.equal(list.projects.length, 9);
  assert.deepEqual(
    list.projects.map((p) => p.title),
    [
      '五時十分の、片道きっぷ',
      '朱印ひとつの、完全なアリバイ',
      'ドット港の、配達まちがい大騒動',
      '七十二歳、詐欺師を落語に誘う',
      '竜の税金は、笑い声で払え',
      '完璧な記憶消去クリニックの七人目',
      '軌道エレベーターの最終点検',
      '午前四時のパン焼き窯',
      'あかい長ぐつと水たまり',
    ],
  );

  // 新規スターター作成 → ボード実行 → 3段階改修（spine）→ 往復連携
  const { project } = await browserApi.createProject({ mode: 'starter', presetIndex: 0 });
  const runRes = await browserApi.runBoard(project, 'scenario', 'storygraph-ai');
  assert.ok(runRes.executed.length >= 4);

  const revRes = await browserApi.applyRevision(runRes.project, 's-critic', 'spine', 'storygraph-ai', true);
  assert.equal(revRes.revision.targetKind, 'spine');
  assert.ok(revRes.executed.length >= 4);

  const edRes = await browserApi.saveEdition(revRes.project, 'scenario', null, 'テスト版');
  assert.equal(edRes.edition.number, 1);

  const sentRes = await browserApi.sendToSpecialists(edRes.project, edRes.edition.id, ['character', 'world']);
  assert.equal(sentRes.updated.length, 2);

  const chRun = await browserApi.runBoard(sentRes.project, 'character', 'storygraph-ai');
  const chEd = await browserApi.saveEdition(chRun.project, 'character', null, 'キャラ版');
  const retRes = await browserApi.returnToScenario(chEd.project, chEd.edition.id);
  assert.ok(retRes.project.boards.scenario.nodes.find((n) => n.id === 's-spine').stale);
});

test('BYOK runBrowserProvider の Gemini / OpenAI / Anthropic 契約と未設定エラー・画像案内が正しい', async () => {
  await assert.rejects(
    () => runBrowserProvider('gemini', { medium: 'text', prompt: 'hi' }, fetch, { gemini: '' }),
    /APIキーが設定されていません/,
  );

  await assert.rejects(
    () => runBrowserProvider('gemini', { medium: 'image', prompt: 'hi' }, fetch, { gemini: 'gm-test' }),
    /画像プロンプトをコピー/,
  );

  const gm = await runBrowserProvider(
    'gemini',
    { medium: 'text', prompt: 'hello' },
    async (url, init) => {
      assert.match(url, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-4-hydrogen:generateContent$/);
      assert.doesNotMatch(url, /key=/);
      assert.equal(init.headers['x-goog-api-key'], 'gm-test');
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'gm-browser-ok' }] } }] }) };
    },
    { gemini: 'gm-test' },
  );
  assert.equal(gm.value, 'gm-browser-ok');

  const oa = await runBrowserProvider(
    'openai',
    { medium: 'text', prompt: 'hello' },
    async (url, init) => {
      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      assert.equal(init.headers.Authorization, 'Bearer sk-test');
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'oa-browser-ok' } }] }) };
    },
    { openai: 'sk-test' },
  );
  assert.equal(oa.value, 'oa-browser-ok');

  const an = await runBrowserProvider(
    'anthropic',
    { medium: 'text', prompt: 'hello' },
    async (url, init) => {
      assert.equal(url, 'https://api.anthropic.com/v1/messages');
      assert.equal(init.headers['anthropic-dangerous-direct-browser-access'], 'true');
      return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'an-browser-ok' }] }) };
    },
    { anthropic: 'an-test' },
  );
  assert.equal(an.value, 'an-browser-ok');

  // Vision 参考画像（最大2枚）: BYOK では送信され、標準接続 storygraph-ai には送信しない
  const sampleImg = 'data:image/jpeg;base64,QUJD';
  const imgs = [
    { label: 'ref1', image: sampleImg },
    { label: 'ref2', image: 'data:image/png;base64,REVG' },
    { label: 'ref3', image: 'data:image/jpeg;base64,R0hJ' },
  ];
  await runBrowserProvider(
    'gemini',
    { medium: 'text', prompt: 'with img', images: imgs },
    async (_url, init) => {
      const payload = JSON.parse(init.body);
      const inlineParts = payload.contents[0].parts.filter((p) => p.inlineData);
      assert.equal(inlineParts.length, 2);
      assert.equal(inlineParts[0].inlineData.mimeType, 'image/jpeg');
      return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'gm-vision-ok' }] } }] }) };
    },
    { gemini: 'gm-test' },
  );
  await runBrowserProvider(
    'openai',
    { medium: 'text', prompt: 'with img', images: imgs },
    async (_url, init) => {
      const payload = JSON.parse(init.body);
      const imgParts = payload.messages[0].content.filter((p) => p.type === 'image_url');
      assert.equal(imgParts.length, 2);
      assert.equal(imgParts[0].image_url.detail, 'low');
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'oa-vision-ok' } }] }) };
    },
    { openai: 'sk-test' },
  );
  await runBrowserProvider(
    'anthropic',
    { medium: 'text', prompt: 'with img', images: imgs },
    async (_url, init) => {
      const payload = JSON.parse(init.body);
      const imgParts = payload.messages[0].content.filter((p) => p.type === 'image');
      assert.equal(imgParts.length, 2);
      assert.equal(imgParts[0].source.media_type, 'image/jpeg');
      return { ok: true, json: async () => ({ content: [{ type: 'text', text: 'an-vision-ok' }] }) };
    },
    { anthropic: 'an-test' },
  );
  await runBrowserProvider(
    'storygraph-ai',
    { medium: 'text', prompt: 'no img', nodeType: 'scenario-draft', images: imgs },
    async (_url, init) => {
      const payload = JSON.parse(init.body);
      assert.equal('images' in payload, false);
      return { ok: true, json: async () => ({ ok: true, value: 'free-text-ok', origin: 'StoryGraph AI' }) };
    },
    {},
    { apiBase: 'https://story-graph.srapps.us' },
  );
});

test('BrowserProjectStore が古い未編集見本を自動同期し、退役見本を自動削除し、編集済み見本とマイ作品は保持する', async () => {
  const store = new BrowserProjectStore({ forceMemory: true });
  store.cache.set('showcase-dawn-bakery', { id: 'showcase-dawn-bakery', title: '旧版パン屋', showcase: true, showcaseVersion: 'old-v1', updatedAt: '2026-01-01T00:00:00.000Z' });
  store.cache.set('showcase-snow-tuner', { id: 'showcase-snow-tuner', title: '退役見本', showcase: true, showcaseVersion: 'old-v3', updatedAt: '2026-01-01T00:00:00.000Z' });
  store.cache.set('showcase-orbital-check', { id: 'showcase-orbital-check', title: '手編集済み見本', showcase: true, userModified: true, showcaseVersion: 'old-v1', updatedAt: '2026-01-02T00:00:00.000Z' });
  store.cache.set('my-work-1', { id: 'my-work-1', title: 'マイ作品', showcase: false, updatedAt: '2026-01-03T00:00:00.000Z' });

  await store.init();

  const bakery = await store.get('showcase-dawn-bakery');
  assert.equal(bakery.title, '午前四時のパン焼き窯');
  assert.equal(bakery.showcaseVersion, SHOWCASE_VERSION);

  assert.equal(await store.get('showcase-snow-tuner'), null);

  const edited = await store.get('showcase-orbital-check');
  assert.equal(edited.title, '手編集済み見本');

  const mine = await store.get('my-work-1');
  assert.equal(mine.title, 'マイ作品');
});
