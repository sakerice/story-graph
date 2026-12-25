// ComfyUI型 DAG グラフエンジン
// 接続検証・型互換・循環拒否・トポロジカル順・stale伝播・プロンプト/参照画像コンパイル

import { NODE_TYPES, BOARDS } from './node-registry.mjs';
import { compilePatternDirective, ANTI_AI_ART_UNIVERSAL_RULES } from './story-patterns.mjs';

export function getPortDef(node, side, portName) {
  const def = NODE_TYPES[node.type];
  if (!def) return null;
  const list = side === 'in' ? def.inputs : def.outputs;
  return list.find((p) => p.name === portName) || null;
}

export function canConnectPorts(board, fromNodeId, fromPort, toNodeId, toPort) {
  if (fromNodeId === toNodeId) return { ok: false, reason: '同じノード同士は接続できません。' };
  const fromNode = board.nodes.find((n) => n.id === fromNodeId);
  const toNode = board.nodes.find((n) => n.id === toNodeId);
  if (!fromNode || !toNode) return { ok: false, reason: 'ノードが見つかりません。' };
  const outPort = getPortDef(fromNode, 'out', fromPort);
  const inPort = getPortDef(toNode, 'in', toPort);
  if (!outPort || !inPort) return { ok: false, reason: 'ポートが見つかりません。' };
  if (outPort.type !== inPort.type) {
    return { ok: false, reason: `ポート型が一致しません（${outPort.type} → ${inPort.type}）。` };
  }
  const already = board.edges.some(
    (e) => e.fromNode === fromNodeId && e.fromPort === fromPort && e.toNode === toNodeId && e.toPort === toPort,
  );
  if (already) return { ok: false, reason: 'すでに接続されています。' };
  // 循環チェック（単一入力ポートは後で置き換える想定で検証）
  const hypotheticalEdges = [
    ...board.edges.filter((e) => (inPort.multi ? true : !(e.toNode === toNodeId && e.toPort === toPort))),
    { id: 'tmp', fromNode: fromNodeId, fromPort, toNode: toNodeId, toPort },
  ];
  if (hasCycle(board.nodes, hypotheticalEdges)) {
    return { ok: false, reason: '循環する接続は作れません。過去稿は「版を取り込み」で渡してください。' };
  }
  return { ok: true, replaceSingle: !inPort.multi };
}

export function hasCycle(nodes, edges) {
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (adj.has(e.fromNode) && adj.has(e.toNode)) adj.get(e.fromNode).push(e.toNode);
  }
  const state = new Map();
  function dfs(id) {
    const s = state.get(id);
    if (s === 2) return false;
    if (s === 1) return true;
    state.set(id, 1);
    for (const next of adj.get(id) || []) {
      if (dfs(next)) return true;
    }
    state.set(id, 2);
    return false;
  }
  for (const n of nodes) {
    if (dfs(n.id)) return true;
  }
  return false;
}

export function connectEdge(board, fromNodeId, fromPort, toNodeId, toPort) {
  const check = canConnectPorts(board, fromNodeId, fromPort, toNodeId, toPort);
  if (!check.ok) throw new Error(check.reason);
  if (check.replaceSingle) {
    board.edges = board.edges.filter((e) => !(e.toNode === toNodeId && e.toPort === toPort));
  }
  const edge = {
    id: `e-${crypto.randomUUID().slice(0, 8)}`,
    fromNode: fromNodeId,
    fromPort,
    toNode: toNodeId,
    toPort,
  };
  board.edges.push(edge);
  markDownstreamStale(board, toNodeId, true);
  return edge;
}

export function disconnectEdge(board, edgeId) {
  const idx = board.edges.findIndex((e) => e.id === edgeId);
  if (idx === -1) return false;
  const [removed] = board.edges.splice(idx, 1);
  markDownstreamStale(board, removed.toNode, true);
  return true;
}

export function downstreamIds(board, nodeId, includeSelf = false) {
  const visited = new Set();
  const queue = [nodeId];
  while (queue.length) {
    const curr = queue.shift();
    for (const e of board.edges) {
      if (e.fromNode === curr && !visited.has(e.toNode)) {
        visited.add(e.toNode);
        queue.push(e.toNode);
      }
    }
  }
  if (includeSelf) visited.add(nodeId);
  return [...visited];
}

export function markDownstreamStale(board, nodeId, includeSelf = false) {
  const ids = downstreamIds(board, nodeId, includeSelf);
  let count = 0;
  for (const id of ids) {
    const node = board.nodes.find((n) => n.id === id);
    const def = node && NODE_TYPES[node.type];
    if (node && def && (def.medium === 'text' || def.medium === 'image') && (node.output || node.image)) {
      if (!node.stale) {
        node.stale = true;
        count++;
      }
    }
  }
  return count;
}

export function topologicalOrder(board, targetNodeIds = null) {
  const nodeMap = new Map(board.nodes.map((n) => [n.id, n]));
  const needed = new Set();
  if (targetNodeIds) {
    const stack = [...targetNodeIds];
    while (stack.length) {
      const id = stack.pop();
      if (needed.has(id) || !nodeMap.has(id)) continue;
      needed.add(id);
      for (const e of board.edges) {
        if (e.toNode === id) stack.push(e.fromNode);
      }
    }
  } else {
    for (const n of board.nodes) needed.add(n.id);
  }
  const order = [];
  const state = new Map();
  function visit(id) {
    const s = state.get(id);
    if (s === 2) return;
    if (s === 1) throw new Error('グラフに循環があります。');
    state.set(id, 1);
    for (const e of board.edges) {
      if (e.toNode === id && needed.has(e.fromNode)) visit(e.fromNode);
    }
    state.set(id, 2);
    order.push(id);
  }
  for (const id of needed) visit(id);
  return order.map((id) => nodeMap.get(id));
}

export function isNodeReady(project, node) {
  const def = NODE_TYPES[node.type];
  if (!def) return false;
  if (def.medium === 'data' || def.medium === 'pattern') return true;
  if (def.medium === 'ref') return Boolean(node.params?.editionId && project.editions.some((e) => e.id === node.params.editionId));
  if (def.medium === 'image') return Boolean(node.image) && !node.stale;
  return Boolean(node.output?.trim()) && !node.stale;
}

export function serializeSeedNode(node) {
  const def = NODE_TYPES[node.type];
  const lines = [`【${node.label}】`];
  for (const field of def?.fields || []) {
    const val = node.params?.[field.key];
    if (val !== undefined && val !== '' && (!Array.isArray(val) || val.length)) {
      let display = Array.isArray(val) ? val.join('、') : val;
      if (field.kind === 'select' && Array.isArray(field.options)) {
        const matched = field.options.find((o) => typeof o === 'object' && o.id === val);
        if (matched) display = matched.desc ? `${matched.label}（${matched.desc}）` : matched.label;
      }
      lines.push(`- ${field.label}: ${display}`);
    }
  }
  return lines.join('\n');
}

export function serializeEditionPart(edition, filterMedium = null) {
  const parts = (edition.parts || []).filter((p) => (filterMedium ? p.medium === filterMedium : true));
  const textParts = parts.filter((p) => p.value?.trim());

  let texts;
  if (edition.kind === 'world' && filterMedium !== 'image' && textParts.some((p) => p.nodeType === 'world-story-brief')) {
    const briefs = textParts.filter((p) => p.nodeType === 'world-story-brief');
    const backstages = textParts.filter((p) => p.nodeType !== 'world-story-brief');
    texts = [
      ...briefs.map((p) => `### 【最重要】本文への露出ガイド（氷山フィルタ・厳守）\n${p.value.trim()}`),
      ...(backstages.length
        ? [
            '### 【裏設定・参照資料（説明セリフ禁止・空気感と作画の根拠のみ）】\n' +
              backstages.map((p) => `#### ${p.label}\n${p.value.trim()}`).join('\n\n'),
          ]
        : []),
    ];
  } else {
    texts = textParts.map((p) => `### ${p.label}\n${p.value.trim()}`);
  }

  const images = parts
    .filter((p) => p.image)
    .map((p) => ({ label: p.label, image: p.image, slot: p.imageSlot || '' }));
  return {
    header: `【取り込み版：${BOARDS[edition.kind]?.label || edition.kind}「${edition.title}」v${edition.number}】`,
    text: texts.join('\n\n'),
    images,
  };
}

/**
 * 特定ノードを実行するための構造化コンテキスト・プロンプト・参照画像を組み立てる
 */
export function compileNodeExecution(project, boardKind, nodeId) {
  const board = project.boards[boardKind];
  if (!board) throw new Error(`ボードが見つかりません: ${boardKind}`);
  const node = board.nodes.find((n) => n.id === nodeId);
  if (!node) throw new Error(`ノードが見つかりません: ${nodeId}`);
  const def = NODE_TYPES[node.type];
  if (!def || (def.medium !== 'text' && def.medium !== 'image')) {
    throw new Error('このノードはデータ／入力ノードのため単独実行は不要です。');
  }

  const incomingEdges = board.edges.filter((e) => e.toNode === nodeId);
  const contextSections = [];
  const images = [];
  const patterns = [];
  const seedData = {};
  const importedEditions = [];

  for (const edge of incomingEdges) {
    const src = board.nodes.find((n) => n.id === edge.fromNode);
    if (!src) continue;
    const srcDef = NODE_TYPES[src.type];
    if (!srcDef) continue;

    if (srcDef.medium === 'data') {
      Object.assign(seedData, src.params || {});
      contextSections.push(serializeSeedNode(src));
      if (src.image && !images.some((x) => x.image === src.image)) {
        images.push({ label: src.label, image: src.image, slot: 'reference' });
        contextSections.push(`【添付参考画像：${src.label}】色合い・シルエット・雰囲気の参考として添付。`);
      }
    } else if (srcDef.medium === 'pattern') {
      patterns.push({ category: srcDef.patternCategory, label: src.label, params: src.params || {} });
      const directive = compilePatternDirective(srcDef.patternCategory, src.params || {});
      if (srcDef.patternCategory === 'synergy') {
        // 仕掛け結束の核を他のパターンより最優先で先頭配置
        contextSections.unshift(directive);
      } else {
        contextSections.push(directive);
      }
      if (src.image && !images.some((x) => x.image === src.image)) {
        images.push({ label: src.label, image: src.image, slot: 'reference' });
        contextSections.push(`【添付参考画像：${src.label}】画風・色調・質感の参考として添付。`);
      }
    } else if (srcDef.medium === 'ref') {
      const edition = project.editions.find((e) => e.id === src.params?.editionId);
      if (!edition) continue;
      importedEditions.push(edition);
      const outPort = getPortDef(src, 'out', edge.fromPort);
      if (outPort?.type === 'IMAGE') {
        const ser = serializeEditionPart(edition, 'image');
        for (const img of ser.images) {
          if (!images.some((x) => x.image === img.image)) images.push(img);
        }
        if (ser.images.length) {
          contextSections.push(`${ser.header}\n参照画像（${ser.images.map((i) => i.label).join('、')}）を添付。外見・衣装・環境の整合性を維持すること。`);
        }
      } else {
        const ser = serializeEditionPart(edition);
        if (ser.text) contextSections.push(`${ser.header}\n${ser.text}`);
        // テキスト出力ノードへも画像参照があれば渡す
        if (def.medium === 'image' || src.type === 'import-character-pack' || src.type === 'import-world-pack') {
          for (const img of ser.images) {
            if (!images.some((x) => x.image === img.image)) images.push(img);
          }
        }
      }
    } else if (srcDef.medium === 'image') {
      if (src.image) {
        images.push({ label: src.label, image: src.image, slot: srcDef.imageSlot || '' });
        contextSections.push(`【上流画像：${src.label}】\n${src.output || '参照画像として添付。人物・場所の特徴を揃えること。'}`);
      }
    } else if (srcDef.medium === 'text') {
      if (src.output?.trim()) {
        contextSections.push(`【上流資料：${src.label}】\n${src.output.trim()}`);
      }
    }
  }

  // ノード自身のパラメータ
  const ownLines = [];
  for (const field of def.fields || []) {
    const val = node.params?.[field.key];
    if (val !== undefined && val !== '') ownLines.push(`- ${field.label}: ${val}`);
  }
  if (node.note?.trim()) ownLines.push(`- 今回の個別指示: ${node.note.trim()}`);

  const promptParts = [
    `# 作業: ${BOARDS[boardKind]?.label || boardKind} / ${node.label}`,
    def.instruction || '',
    ownLines.length ? '## ノード設定\n' + ownLines.join('\n') : '',
    contextSections.length ? '## 接続された上流資料・パターン\n' + contextSections.join('\n\n') : '',
  ];
  if (def.medium === 'image') {
    promptParts.push(
      '## 質感・余白・光の共通ディレクション（自動適用）\n' +
        ANTI_AI_ART_UNIVERSAL_RULES.map((r) => `- ${r}`).join('\n'),
    );
  }
  if (node.output?.trim() && def.medium === 'text') {
    promptParts.push('## 前回の出力（改稿・更新時は良い部分を活かしつつ今回の変更を反映）\n' + node.output.trim().slice(0, 2600));
  }

  return {
    boardKind,
    nodeId,
    nodeLabel: node.label,
    nodeType: node.type,
    medium: def.medium,
    imageSlot: def.imageSlot || '',
    prompt: promptParts.filter(Boolean).join('\n\n'),
    images,
    context: {
      projectTitle: project.title || '',
      seedData,
      patterns,
      nodeParams: node.params || {},
      nodeNote: node.note || '',
      importedEditions,
      upstreamTexts: incomingEdges
        .map((e) => board.nodes.find((n) => n.id === e.fromNode))
        .filter((n) => n && n.output?.trim())
        .map((n) => ({ id: n.id, type: n.type, label: n.label, text: n.output })),
    },
  };
}
