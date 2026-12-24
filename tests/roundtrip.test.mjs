import test from 'node:test';
import assert from 'node:assert/strict';
import { createStarterProject } from '../shared/presets.mjs';
import { executeBoardNodes, executeSingleNode } from '../server/runner.mjs';
import { createEdition, sendScenarioToSpecialists, returnSpecialistToScenario, getRoundTripStatus, applyDiagnosisRevision } from '../shared/roundtrip.mjs';
import { parseDiagnosisVerdicts } from '../shared/story-patterns.mjs';
import { demoGenerate } from '../shared/demo-engine.mjs';

const MOCK_HANDLERS = { demo: demoGenerate };

test('シナリオ初稿 → キャラ・世界観へ送信 → 両ボード再ブラッシュアップ → 第2稿の往復連携が完結する', async () => {
  const proj = createStarterProject(1);

  await executeBoardNodes(proj, 'scenario', { provider: 'demo' }, process.env, MOCK_HANDLERS);
  const scV1 = createEdition(proj, 'scenario', null, '軌道エレベーターの最終点検 v1');
  assert.equal(scV1.number, 1);

  const sent = sendScenarioToSpecialists(proj, scV1.id, ['character', 'world']);
  assert.equal(sent.length, 2);
  assert.ok(proj.boards.world.edges.some((e) => e.toNode === 'w-brief' && e.toPort === 'feedback'));

  await executeBoardNodes(proj, 'character', { provider: 'demo' }, process.env, MOCK_HANDLERS);
  await executeBoardNodes(proj, 'world', { provider: 'demo' }, process.env, MOCK_HANDLERS);
  const chV1 = createEdition(proj, 'character', null, 'ミオ設定');
  const wdV1 = createEdition(proj, 'world', null, '中継ゴンドラ4号');
  assert.ok(chV1.parts.some((p) => p.medium === 'image' && p.image.startsWith('data:image/svg+xml;base64,')));
  assert.ok(wdV1.parts.some((p) => p.medium === 'image' && p.image.startsWith('data:image/svg+xml;base64,')));

  returnSpecialistToScenario(proj, chV1.id);
  returnSpecialistToScenario(proj, wdV1.id);
  assert.equal(proj.boards.scenario.nodes.find((n) => n.id === 's-spine').stale, true);
  assert.equal(proj.boards.scenario.nodes.find((n) => n.id === 's-draft').stale, true);
  // 自動配置の import-prior-story が列01 (x=40) に配置されること
  assert.equal(proj.boards.scenario.nodes.find((n) => n.type === 'import-prior-story').x, 40);

  await executeBoardNodes(proj, 'scenario', { provider: 'demo' }, process.env, MOCK_HANDLERS);
  const scV2 = createEdition(proj, 'scenario', null, '軌道エレベーターの最終点検 v2');
  assert.equal(scV2.number, 2);
  assert.equal(getRoundTripStatus(proj).steps.every((s) => s.done), true);
});

test('3段階クローズドループ改修（因果の背骨 / 構成 / 表現）がそれぞれ適切なスコープで再実行される', async () => {
  // 1. 因果の背骨不足 → spine 改修で s-spine〜s-critic すべて再構築され合格反転
  const proj1 = createStarterProject(0);
  await executeBoardNodes(proj1, 'scenario', { provider: 'demo', onlyStaleOrEmpty: false }, process.env, MOCK_HANDLERS);
  const spine1 = proj1.boards.scenario.nodes.find((n) => n.id === 's-spine');
  const bpCritic1 = proj1.boards.scenario.nodes.find((n) => n.id === 's-bp-critic');
  spine1.output = '## 因果の背骨\n- ただなんとなく進む話。';
  spine1.stale = false;
  await executeSingleNode(proj1, 'scenario', 's-bp-critic', 'demo', process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('blueprint-critic', bpCritic1.output).spineNeedsFix, true);

  const revSpine = applyDiagnosisRevision(proj1, 's-bp-critic', 'spine');
  assert.equal(revSpine.targetKind, 'spine');
  assert.match(spine1.params.extraNote, /根本再構築指示/);
  assert.equal(spine1.stale, true);
  assert.equal(proj1.boards.scenario.nodes.find((n) => n.id === 's-blueprint').stale, true);
  assert.equal(proj1.boards.scenario.nodes.find((n) => n.id === 's-draft').stale, true);

  await executeBoardNodes(proj1, 'scenario', { provider: 'demo', onlyStaleOrEmpty: true }, process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('blueprint-critic', bpCritic1.output).spineNeedsFix, false);

  // 2. 構成不足 → blueprint 改修では s-spine を stale にせず合格反転
  const proj2 = createStarterProject(1);
  await executeBoardNodes(proj2, 'scenario', { provider: 'demo', onlyStaleOrEmpty: false }, process.env, MOCK_HANDLERS);
  const spine2 = proj2.boards.scenario.nodes.find((n) => n.id === 's-spine');
  const bp2 = proj2.boards.scenario.nodes.find((n) => n.id === 's-blueprint');
  const bpCritic2 = proj2.boards.scenario.nodes.find((n) => n.id === 's-bp-critic');
  spine2.stale = false;
  bp2.output = '## 構成\n- S1 塔がある。朝になる。\n- S2 嵐が来て困る。\n- S3 助けて終わる。';
  bp2.stale = false;
  await executeSingleNode(proj2, 'scenario', 's-bp-critic', 'demo', process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('blueprint-critic', bpCritic2.output).plotNeedsFix, true);

  const revBp = applyDiagnosisRevision(proj2, 's-bp-critic', 'blueprint');
  assert.equal(revBp.targetKind, 'blueprint');
  assert.equal(spine2.stale, false, '構成改修で上流の因果の背骨まで stale になっています');
  assert.equal(bp2.stale, true);

  await executeBoardNodes(proj2, 'scenario', { provider: 'demo', onlyStaleOrEmpty: true }, process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('blueprint-critic', bpCritic2.output).plotNeedsFix, false);

  // 3. 表現メタ漏れ → draft 改修では s-spine・s-blueprint を stale にせず合格反転
  const proj3 = createStarterProject(0);
  await executeBoardNodes(proj3, 'scenario', { provider: 'demo', onlyStaleOrEmpty: false }, process.env, MOCK_HANDLERS);
  const spine3 = proj3.boards.scenario.nodes.find((n) => n.id === 's-spine');
  const bp3 = proj3.boards.scenario.nodes.find((n) => n.id === 's-blueprint');
  const draft3 = proj3.boards.scenario.nodes.find((n) => n.id === 's-draft');
  const critic3 = proj3.boards.scenario.nodes.find((n) => n.id === 's-critic');
  spine3.stale = false;
  bp3.stale = false;
  draft3.output = 'これはそういう設定だという説明である。' + 'あ'.repeat(230);
  draft3.stale = false;
  await executeSingleNode(proj3, 'scenario', 's-critic', 'demo', process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('story-critic-feedback', critic3.output).proseNeedsFix, true);

  const revDraft = applyDiagnosisRevision(proj3, 's-critic', 'draft');
  assert.equal(revDraft.targetKind, 'draft');
  assert.equal(spine3.stale, false);
  assert.equal(bp3.stale, false);
  assert.equal(draft3.stale, true);

  await executeBoardNodes(proj3, 'scenario', { provider: 'demo', onlyStaleOrEmpty: true }, process.env, MOCK_HANDLERS);
  assert.equal(parseDiagnosisVerdicts('story-critic-feedback', critic3.output).proseNeedsFix, false);
});
