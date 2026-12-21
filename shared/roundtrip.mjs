// クロスボード版パック（Edition）と往復ブラッシュアップ連携エンジン
// シナリオ ↔ キャラクター / 世界観 の双方向再ブラッシュアップを不変の版履歴で管理

import { NODE_TYPES, createNodeInstance } from './node-registry.mjs';
import { connectEdge, markDownstreamStale } from './graph-engine.mjs';
import { parseDiagnosisVerdicts } from './story-patterns.mjs';

export function createEdition(project, boardKind, nodeIds = null, title = '') {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);

  const candidates = nodeIds?.length
    ? board.nodes.filter((n) => nodeIds.includes(n.id))
    : board.nodes.filter((n) => {
        const def = NODE_TYPES[n.type];
        return def && (def.medium === 'text' || def.medium === 'image') && (n.output?.trim() || n.image);
      });

  const usable = candidates.filter((n) => {
    const def = NODE_TYPES[n.type];
    if (!def) return false;
    return def.medium === 'image' ? Boolean(n.image) : Boolean(n.output?.trim());
  });
  if (!usable.length) {
    throw new Error('保存できる完成ノード（テキストまたは画像）がありません。先にノードを実行してください。');
  }

  // 上流で参照していた別ボード版を記録して系譜を辿れるようにする
  const sourceEditionIds = new Set();
  for (const n of usable) {
    const visited = new Set([n.id]);
    const queue = [n.id];
    while (queue.length) {
      const curr = queue.shift();
      for (const e of board.edges) {
        if (e.toNode === curr && !visited.has(e.fromNode)) {
          visited.add(e.fromNode);
          const src = board.nodes.find((x) => x.id === e.fromNode);
          if (src && NODE_TYPES[src.type]?.medium === 'ref' && src.params?.editionId) {
            sourceEditionIds.add(src.params.editionId);
          }
          queue.push(e.fromNode);
        }
      }
    }
  }

  const nextNum =
    1 +
    Math.max(
      0,
      ...project.editions.filter((e) => e.kind === boardKind).map((e) => e.number || 0),
    );

  const edition = {
    id: `ed-${boardKind}-${crypto.randomUUID().slice(0, 8)}`,
    kind: boardKind,
    number: nextNum,
    title: (title || project.title || '無題の作品').trim(),
    createdAt: new Date().toISOString(),
    sourceEditionIds: [...sourceEditionIds],
    summary: buildEditionSummary(usable),
    parts: usable.map((n) => {
      const def = NODE_TYPES[n.type];
      return {
        nodeId: n.id,
        nodeType: n.type,
        label: n.label,
        medium: def.medium,
        imageSlot: def.imageSlot || '',
        value: n.output || '',
        image: n.image || '',
        origin: n.origin || '生成',
      };
    }),
  };

  project.editions.push(edition);
  project.updatedAt = edition.createdAt;
  return edition;
}

function buildEditionSummary(nodes) {
  const names = nodes.slice(0, 4).map((n) => n.label);
  const more = nodes.length > 4 ? ` ほか${nodes.length - 4}件` : '';
  return names.join('・') + more;
}

function ensureBridgeNode(board, type, x, y, editionId, labelOverride) {
  let node = board.nodes.find((n) => n.type === type);
  if (!node) {
    node = createNodeInstance(type, `node-${type}-${crypto.randomUUID().slice(0, 6)}`, x, y, {
      label: labelOverride,
      params: { editionId },
    });
    board.nodes.push(node);
  } else {
    node.params = { ...(node.params || {}), editionId };
    if (labelOverride) node.label = labelOverride;
  }
  return node;
}

function safeConnect(board, fromId, fromPort, toId, toPort) {
  try {
    connectEdge(board, fromId, fromPort, toId, toPort);
    return true;
  } catch {
    return false;
  }
}

/**
 * シナリオ版をキャラクター特化版・世界観特化版の両方へ送り、再ブラッシュアップ待ちにする
 */
export function sendScenarioToSpecialists(project, scenarioEditionId, targets = ['character', 'world']) {
  const ed = project.editions.find((e) => e.id === scenarioEditionId && e.kind === 'scenario');
  if (!ed) throw new Error('指定されたシナリオ版が見つかりません。');

  const updated = [];
  for (const boardKind of targets) {
    if (!['character', 'world'].includes(boardKind)) continue;
    const board = project.boards[boardKind];
    if (!board) continue;
    const bridge = ensureBridgeNode(
      board,
      'import-scenario-feedback',
      40,
      360,
      ed.id,
      `シナリオ照会 v${ed.number}`,
    );

    const targetsToWire =
      boardKind === 'character'
        ? ['char-profile', 'char-turnaround', 'char-expressions', 'char-costume']
        : ['world-culture', 'world-language', 'world-story-brief', 'world-region-art', 'world-scene-art'];

    let wiredCount = 0;
    for (const targetType of targetsToWire) {
      const target = board.nodes.find((n) => n.type === targetType);
      if (target && safeConnect(board, bridge.id, 'feedback', target.id, 'feedback')) {
        wiredCount++;
      }
    }
    const staleCount = markDownstreamStale(board, bridge.id, false);
    updated.push({ boardKind, bridgeNodeId: bridge.id, wiredCount, staleCount });
  }

  project.roundtripLog = project.roundtripLog || [];
  project.roundtripLog.push({
    id: `rt-${crypto.randomUUID().slice(0, 6)}`,
    at: new Date().toISOString(),
    direction: 'scenario-to-specialists',
    editionId: ed.id,
    label: `シナリオ v${ed.number} を ${targets.map((t) => (t === 'character' ? 'キャラクター' : '世界観')).join('・')} ボードへ送信`,
  });
  project.updatedAt = new Date().toISOString();
  return updated;
}

/**
 * キャラクター版・世界観版で磨き直した版をシナリオ特化版へ戻し、第2稿改稿待ちにする
 */
export function returnSpecialistToScenario(project, editionId, options = {}) {
  const ed = project.editions.find((e) => e.id === editionId && (e.kind === 'character' || e.kind === 'world'));
  if (!ed) throw new Error('指定された専門版（キャラクター／世界観）が見つかりません。');

  const board = project.boards.scenario;
  const isChar = ed.kind === 'character';
  const bridgeType = isChar ? 'import-character-pack' : 'import-world-pack';
  const y = isChar ? 340 : 560;
  const bridge = ensureBridgeNode(
    board,
    bridgeType,
    40,
    y,
    ed.id,
    `${isChar ? 'キャラ' : '世界観'}版 v${ed.number}`,
  );

  const spine = board.nodes.find((n) => n.type === 'story-spine');
  const blueprint = board.nodes.find((n) => n.type === 'story-blueprint');
  const draft = board.nodes.find((n) => n.type === 'scenario-draft');
  const critic = board.nodes.find((n) => n.type === 'story-critic-feedback');

  const dataPort = isChar ? 'character' : 'world';
  if (spine) safeConnect(board, bridge.id, dataPort, spine.id, dataPort);
  if (blueprint) safeConnect(board, bridge.id, dataPort, blueprint.id, dataPort);
  if (draft) {
    safeConnect(board, bridge.id, dataPort, draft.id, dataPort);
    if (ed.parts.some((p) => p.medium === 'image' && p.image)) {
      safeConnect(board, bridge.id, 'image', draft.id, 'refs');
    }
  }
  if (critic) safeConnect(board, bridge.id, dataPort, critic.id, dataPort);

  // 直前のシナリオ版があれば過去稿として自動接続する（列01の空き位置へ配置）
  if (options.attachPriorScenario !== false && draft) {
    const latestScenario = [...project.editions]
      .filter((e) => e.kind === 'scenario')
      .sort((a, b) => b.number - a.number)[0];
    if (latestScenario) {
      const priorNode = ensureBridgeNode(
        board,
        'import-prior-story',
        40,
        780,
        latestScenario.id,
        `前版シナリオ v${latestScenario.number}`,
      );
      safeConnect(board, priorNode.id, 'story', draft.id, 'prior');
    }
  }

  const staleCount = markDownstreamStale(board, bridge.id, false);
  project.roundtripLog = project.roundtripLog || [];
  project.roundtripLog.push({
    id: `rt-${crypto.randomUUID().slice(0, 6)}`,
    at: new Date().toISOString(),
    direction: 'specialist-to-scenario',
    editionId: ed.id,
    label: `${isChar ? 'キャラクター' : '世界観'} v${ed.number} をシナリオボードへ返却・反映準備完了`,
  });
  project.updatedAt = new Date().toISOString();
  return { bridgeNodeId: bridge.id, staleCount };
}

/**
 * 往復ブラッシュアップの現在ステップと系譜リストを返す
 */
export function getRoundTripStatus(project) {
  const byKind = {
    scenario: project.editions.filter((e) => e.kind === 'scenario').sort((a, b) => a.number - b.number),
    character: project.editions.filter((e) => e.kind === 'character').sort((a, b) => a.number - b.number),
    world: project.editions.filter((e) => e.kind === 'world').sort((a, b) => a.number - b.number),
  };

  const hasScenarioV1 = byKind.scenario.length >= 1;
  const charRef = project.boards.character.nodes.find((n) => n.type === 'import-scenario-feedback' && n.params?.editionId);
  const worldRef = project.boards.world.nodes.find((n) => n.type === 'import-scenario-feedback' && n.params?.editionId);
  const sentToSpecialists = Boolean(charRef || worldRef);

  const charRefined = byKind.character.some((e) => e.sourceEditionIds?.some((id) => byKind.scenario.some((s) => s.id === id)));
  const worldRefined = byKind.world.some((e) => e.sourceEditionIds?.some((id) => byKind.scenario.some((s) => s.id === id)));
  const returnedToScenario = Boolean(
    project.boards.scenario.nodes.find((n) => (n.type === 'import-character-pack' || n.type === 'import-world-pack') && n.params?.editionId),
  );
  const hasScenarioV2 = byKind.scenario.length >= 2;

  const steps = [
    { id: 'draft', label: '① シナリオ初稿を保存', done: hasScenarioV1, count: byKind.scenario.length },
    { id: 'send', label: '② キャラ・世界観へ送信', done: sentToSpecialists },
    { id: 'refine', label: '③ 設定画と文化資料を磨く', done: charRefined || worldRefined, charDone: charRefined, worldDone: worldRefined },
    { id: 'return', label: '④ シナリオへ返却＆第2稿', done: returnedToScenario && hasScenarioV2 },
  ];

  return { editions: byKind, steps, log: project.roundtripLog || [] };
}

/**
 * 構成審査 / 最終診断の指摘を、3段階（因果の背骨 / 構成 / 執筆）の改修指示メモへ自動転記して要更新にする
 * - targetKind === 'spine': 因果の背骨から根本再構築（s-spine と全下流 stale、部分パッチ禁止）
 * - targetKind === 'blueprint': 構成から見直し（s-spine は触らず s-blueprint と下流 stale）
 * - targetKind === 'draft': 構成は触らず言葉の綴り方だけ見直し（s-draft と s-critic のみ stale）
 */
export function applyDiagnosisRevision(project, sourceNodeId, targetKind = 'auto') {
  const board = project.boards?.scenario;
  if (!board) throw new Error('シナリオボードが見つかりません。');
  const sourceNode = board.nodes.find((n) => n.id === sourceNodeId);
  if (!sourceNode || (sourceNode.type !== 'blueprint-critic' && sourceNode.type !== 'story-critic-feedback')) {
    throw new Error('審査・診断ノードを選択してください。');
  }

  const diag = parseDiagnosisVerdicts(sourceNode.type, sourceNode.output || '');
  let resolvedKind = targetKind;
  if (resolvedKind === 'auto') {
    if (diag.spineNeedsFix) resolvedKind = 'spine';
    else if (diag.plotNeedsFix) resolvedKind = 'blueprint';
    else if (diag.proseNeedsFix) resolvedKind = 'draft';
    else resolvedKind = sourceNode.type === 'blueprint-critic' ? 'blueprint' : 'draft';
  }
  if (!['spine', 'blueprint', 'draft'].includes(resolvedKind)) {
    throw new Error(`未対応の改修対象です: ${resolvedKind}`);
  }

  if (resolvedKind === 'spine') {
    const spineNode = board.nodes.find((n) => n.type === 'story-spine');
    if (!spineNode) throw new Error('因果の背骨ノードが見つかりません。');
    const memo = diag.spineFixMemo || '時系列・人物別の既知/未知・物理検算・引き算を根本から再統合する';
    spineNode.params = {
      ...(spineNode.params || {}),
      extraNote: `【根本再構築指示（部分パッチ禁止・因果から作り直し）】${memo}`,
    };
    const staleCount = markDownstreamStale(board, spineNode.id, true);
    project.updatedAt = new Date().toISOString();
    return { targetKind: 'spine', targetNodeId: spineNode.id, memo, staleCount };
  }

  if (resolvedKind === 'blueprint') {
    const bpNode = board.nodes.find((n) => n.type === 'story-blueprint');
    if (!bpNode) throw new Error('場面構成＆仕込み設計ノードが見つかりません。');
    const memo = diag.plotFixMemo || '作品規模に合った構成密度と動機の必然性を補う';
    bpNode.params = { ...(bpNode.params || {}), extraNote: `【構成審査からの改修指示】${memo}` };
    const staleCount = markDownstreamStale(board, bpNode.id, true);
    project.updatedAt = new Date().toISOString();
    return { targetKind: 'blueprint', targetNodeId: bpNode.id, memo, staleCount };
  }

  const draftNode = board.nodes.find((n) => n.type === 'scenario-draft');
  if (!draftNode) throw new Error('シナリオ執筆・改稿ノードが見つかりません。');
  const memo = diag.proseFixMemo || '冒頭の情景・語感・自然な言い回しをさらに磨く';
  draftNode.params = { ...(draftNode.params || {}), extraNote: `【最終診断からの表現改修指示】${memo}` };
  const staleCount = markDownstreamStale(board, draftNode.id, true);
  project.updatedAt = new Date().toISOString();
  return { targetKind: 'draft', targetNodeId: draftNode.id, memo, staleCount };
}
