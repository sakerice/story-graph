import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStoryGraphServer } from '../server/index.mjs';
import { SHOWCASE_VERSION } from '../shared/presets.mjs';
import { demoGenerate } from '../shared/demo-engine.mjs';

test('HTTPサーバーが多様な9作品・作成・3段階改修・新モジュール静的配信をすべて処理する', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'sg-test-'));
  const server = createStoryGraphServer({ dataDir, handlers: { demo: demoGenerate } });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  try {
    const listRes = await fetch(`${base}/api/projects`);
    assert.equal(listRes.status, 200);
    const list = await listRes.json();
    assert.equal(list.projects.length, 9);
    assert.ok(list.projects.some((p) => p.title === '七十二歳、詐欺師を落語に誘う' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === '竜の税金は、笑い声で払え' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === '完璧な記憶消去クリニックの七人目' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === '午前四時のパン焼き窯' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === '軌道エレベーターの最終点検' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === 'あかい長ぐつと水たまり' && p.xrayCount >= 4));
    assert.ok(list.projects.some((p) => p.title === '五時十分の、片道きっぷ' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === '朱印ひとつの、完全なアリバイ' && p.xrayCount >= 5));
    assert.ok(list.projects.some((p) => p.title === 'ドット港の、配達まちがい大騒動' && p.xrayCount >= 5));

    const createRes = await fetch(`${base}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'starter', presetIndex: 0 }),
    });
    assert.equal(createRes.status, 201);
    const { project } = await createRes.json();

    const runRes = await fetch(`${base}/api/projects/${project.id}/run-board`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ boardKind: 'scenario', provider: 'demo' }),
    });
    assert.equal(runRes.status, 200);
    const runData = await runRes.json();
    assert.ok(runData.executed.length >= 4);

    // 3段階改修API（spine）
    const revSpineRes = await fetch(`${base}/api/projects/${project.id}/apply-revision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sourceNodeId: 's-critic', targetKind: 'spine', autoRun: true, provider: 'demo' }),
    });
    assert.equal(revSpineRes.status, 200);
    const revSpineData = await revSpineRes.json();
    assert.equal(revSpineData.revision.targetKind, 'spine');
    assert.ok(revSpineData.executed.length >= 4);

    // 静的配信（分割モジュール・新作アート）
    for (const path of [
      '/',
      '/css/tokens.css',
      '/shared/story-patterns.mjs',
      '/shared/patterns/catalog.mjs',
      '/shared/patterns/audit.mjs',
      '/shared/nodes/registry.mjs',
      '/shared/showcases/dawn-bakery.mjs',
      '/art/bakery/scene-art.jpg',
      '/art/bakery/turnaround.jpg',
      '/art/rakugo/scene-art.jpg',
      '/art/dragon/scene-art.jpg',
      '/art/clinic/scene-art.jpg',
      '/art/station/scene-art.jpg',
      '/art/proof/scene-art.jpg',
      '/art/harbor/scene-art.jpg',
    ]) {
      const r = await fetch(base + path);
      assert.equal(r.status, 200, `静的配信失敗: ${path}`);
    }
  } finally {
    await new Promise((r) => server.close(r));
    await rm(dataDir, { recursive: true, force: true });
  }
});

test('ProjectStore が古い未編集見本JSONを自動同期し、編集済み見本は上書きしない', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'sg-sync-'));
  await writeFile(
    join(dataDir, 'showcase-dawn-bakery.json'),
    JSON.stringify({ id: 'showcase-dawn-bakery', title: '旧版パン屋', showcase: true, updatedAt: '2026-01-01T00:00:00.000Z' }),
    'utf8',
  );
  await writeFile(
    join(dataDir, 'showcase-snow-tuner.json'),
    JSON.stringify({ id: 'showcase-snow-tuner', title: '退役見本', showcase: true, showcaseVersion: 'old-v3', updatedAt: '2026-01-01T00:00:00.000Z' }),
    'utf8',
  );
  await writeFile(
    join(dataDir, 'showcase-red-boots.json'),
    JSON.stringify({
      id: 'showcase-red-boots',
      title: '編集済み長ぐつ',
      showcase: true,
      userModified: true,
      showcaseVersion: 'old-v1',
      updatedAt: '2026-01-01T00:00:00.000Z',
      boards: { scenario: { nodes: [], edges: [] }, character: { nodes: [], edges: [] }, world: { nodes: [], edges: [] } },
      editions: [],
    }),
    'utf8',
  );
  const server = createStoryGraphServer({ dataDir });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const bakeryRes = await fetch(`${base}/api/projects/showcase-dawn-bakery`);
    const bakeryRaw = await bakeryRes.json();
    const bakery = bakeryRaw.project || bakeryRaw;
    assert.equal(bakery.title, '午前四時のパン焼き窯');
    assert.equal(bakery.showcaseVersion, SHOWCASE_VERSION);
    assert.ok(bakery.boards.scenario.nodes.find((n) => n.id === 's-draft').output.includes('生焼け'));

    const retiredRes = await fetch(`${base}/api/projects/showcase-snow-tuner`);
    assert.equal(retiredRes.status, 404);

    const bootsRes = await fetch(`${base}/api/projects/showcase-red-boots`);
    const bootsRaw = await bootsRes.json();
    const boots = bootsRaw.project || bootsRaw;
    assert.equal(boots.title, '編集済み長ぐつ');
  } finally {
    await new Promise((r) => server.close(r));
    await rm(dataDir, { recursive: true, force: true });
  }
});

test('ローカルサーバーが /guide/ を HTML で配信する', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'sg-guide-'));
  const server = createStoryGraphServer({ dataDir });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const res = await fetch(`${base}/guide/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /^text\/html/);
    const html = await res.text();
    assert.ok(html.includes('構成ガイド'));
  } finally {
    await new Promise((r) => server.close(r));
    await rm(dataDir, { recursive: true, force: true });
  }
});
