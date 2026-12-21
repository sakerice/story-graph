import test from 'node:test';
import assert from 'node:assert/strict';
import { createStarterProject, createBlankProject } from '../shared/presets.mjs';
import { canConnectPorts, connectEdge, disconnectEdge, topologicalOrder, markDownstreamStale, compileNodeExecution } from '../shared/graph-engine.mjs';
import { createNodeInstance } from '../shared/node-registry.mjs';

test('型付きポートの互換チェック・循環拒否・接続と切断が機能する', () => {
  const proj = createBlankProject('配線テスト');
  const board = proj.boards.scenario;

  const open = createNodeInstance('pattern-opening', 'open-1', 260, 120);
  board.nodes.push(open);

  const mismatch = canConnectPorts(board, 's-seed', 'premise', 's-draft', 'patterns');
  assert.equal(mismatch.ok, false);
  assert.match(mismatch.reason, /ポート型が一致しません/);

  const e1 = connectEdge(board, 's-seed', 'premise', 'open-1', 'premise');
  const e2 = connectEdge(board, 'open-1', 'pattern', 's-draft', 'patterns');
  assert.ok(e1.id && e2.id);

  const order = topologicalOrder(board, ['s-draft']).map((n) => n.id);
  assert.ok(order.indexOf('s-seed') < order.indexOf('open-1'));
  assert.ok(order.indexOf('open-1') < order.indexOf('s-draft'));
  assert.equal(canConnectPorts(board, 'open-1', 'pattern', 'open-1', 'premise').ok, false);
  assert.equal(disconnectEdge(board, e2.id), true);
  assert.equal(board.edges.some((e) => e.id === e2.id), false);
});

test('SPINEポートが s-contest → s-spine → s-blueprint → s-bp-critic → s-draft → s-critic の順で配線される', () => {
  const proj = createStarterProject(0);
  const board = proj.boards.scenario;
  const order = topologicalOrder(board, ['s-critic']).map((n) => n.id);
  assert.ok(order.indexOf('s-contest') < order.indexOf('s-spine'));
  assert.ok(order.indexOf('s-spine') < order.indexOf('s-blueprint'));
  assert.ok(order.indexOf('s-blueprint') < order.indexOf('s-bp-critic'));
  assert.ok(order.indexOf('s-bp-critic') < order.indexOf('s-draft'));
  assert.ok(order.indexOf('s-draft') < order.indexOf('s-critic'));

  const spineNode = board.nodes.find((n) => n.id === 's-spine');
  spineNode.output = '## 因果の背骨テスト\n時系列→既知未知→検算→引き算';
  const compiled = compileNodeExecution(proj, 'scenario', 's-blueprint');
  assert.match(compiled.prompt, /因果の背骨テスト/);
});

test('上流変更で下流の生成済みノードが stale（要更新）になり、プロンプトにパターンが統合される', () => {
  const proj = createStarterProject(0);
  const board = proj.boards.scenario;
  const spine = board.nodes.find((n) => n.id === 's-spine');
  const bp = board.nodes.find((n) => n.id === 's-blueprint');
  const draft = board.nodes.find((n) => n.id === 's-draft');
  spine.output = '旧因果';
  bp.output = '旧構成';
  draft.output = '旧本文';

  const count = markDownstreamStale(board, 's-open', false);
  assert.ok(count >= 2);
  assert.equal(bp.stale, true);
  assert.equal(draft.stale, true);

  const compiled = compileNodeExecution(proj, 'scenario', 's-draft');
  assert.match(compiled.prompt, /導入フック＆動機点火/);
  assert.match(compiled.prompt, /目的回収＆期待超え/);
  assert.match(compiled.prompt, /ストレス曲線＆落差設計/);
  assert.match(compiled.prompt, /表の読み×真相反転/);
  assert.match(compiled.prompt, /感情カーブ＆起伏制御/);
});

test('世界観版取り込み時に氷山フィルタ（world-story-brief）が最優先で先頭に配置され、裏設定と分離される', () => {
  const proj = createStarterProject(0);
  const worldEd = {
    id: 'ed-world-iceberg',
    kind: 'world',
    number: 1,
    title: '麦の鐘',
    parts: [
      { nodeId: 'w-culture', nodeType: 'world-culture', label: '世俗文化', medium: 'text', value: '裏設定の暮らし詳細' },
      { nodeId: 'w-brief', nodeType: 'world-story-brief', label: '氷山フィルタ', medium: 'text', value: '1行骨格と3地点ミニ地図' },
    ],
  };
  proj.editions.push(worldEd);
  const importNode = proj.boards.scenario.nodes.find((n) => n.type === 'import-world-pack');
  importNode.params.editionId = worldEd.id;
  connectEdge(proj.boards.scenario, importNode.id, 'world', 's-draft', 'world');

  const compiled = compileNodeExecution(proj, 'scenario', 's-draft');
  const briefIdx = compiled.prompt.indexOf('【最重要】本文への露出ガイド（氷山フィルタ・厳守）');
  const backIdx = compiled.prompt.indexOf('【裏設定・参照資料（説明セリフ禁止');
  assert.ok(briefIdx >= 0);
  assert.ok(backIdx > briefIdx);
});

test('企画の長さ・作品レベルがプロンプトに説明付きで展開され、構成審査と最終診断が正常にコンパイルされる', () => {
  const proj = createStarterProject(1);
  const spineNode = proj.boards.scenario.nodes.find((n) => n.id === 's-spine');
  const bpNode = proj.boards.scenario.nodes.find((n) => n.id === 's-blueprint');
  const bpCritic = proj.boards.scenario.nodes.find((n) => n.id === 's-bp-critic');
  const draft = proj.boards.scenario.nodes.find((n) => n.id === 's-draft');
  spineNode.output = '因果骨格テスト';
  bpNode.output = 'S1 事前共感。S2 対立。S3 決断。S4 反転。';
  bpCritic.output = '構成審査レポート：合格';
  draft.output = '完成本文テスト';

  const bpCompiled = compileNodeExecution(proj, 'scenario', 's-bp-critic');
  assert.match(bpCompiled.prompt, /短編小説・ラノベ1話レベル/);
  assert.match(bpCompiled.prompt, /因果骨格テスト/);

  const criticCompiled = compileNodeExecution(proj, 'scenario', 's-critic');
  assert.match(criticCompiled.prompt, /構成審査レポート：合格/);
  assert.match(criticCompiled.prompt, /完成本文テスト/);
  assert.match(criticCompiled.prompt, /3段階の原因切り分け診断/);
});
