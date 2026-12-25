// ComfyUI型 モダン空間ノードキャンバス
// 3原則（ユーザーストーリー：しくみを見る/編集する 2モード分離 × グルーピング：入力/出力2大枠 × ランキング：フォーカシング配線＆引き算）

import { el, artUrl } from './api.mjs';
import { iconSvg, nodeIconName } from './icons.mjs';
import { NODE_TYPES, BOARDS, PORT_TYPES } from '/shared/node-registry.mjs';
import { parseDiagnosisVerdicts, extractCardSummary } from '/shared/story-patterns.mjs';
import { connectEdge, disconnectEdge, canConnectPorts } from '/shared/graph-engine.mjs';
import { renderInspector } from './inspector.mjs';
import { hapticSelection } from './native-bridge.mjs';
import { MIN_SCALE, MAX_SCALE, applyZoomAt, applyWheelInteraction } from './canvas-input.mjs';

const BOARD_ICON = { scenario: 'book', character: 'user', world: 'globe' };
const RICH_OUTPUT_TYPES = new Set([
  'story-spine',
  'story-blueprint',
  'blueprint-critic',
  'scenario-draft',
  'story-critic-feedback',
]);

/**
 * 「しくみを見る」モード専用のコンパクト自動配置（保存座標は一切変更しない）
 */
function computeViewLayout(boardKind, nodes) {
  const pos = new Map();
  const subLabels = [];
  let groups = [];

  if (boardKind === 'scenario') {
    const baseInputs = nodes.filter((n) => {
      const cat = NODE_TYPES[n.type]?.category;
      return cat === 'input' || cat === 'bridge';
    });
    const patterns = nodes.filter((n) => NODE_TYPES[n.type]?.category === 'pattern');
    const plans = nodes.filter((n) =>
      ['scenario-contest', 'story-spine', 'story-blueprint', 'blueprint-critic'].includes(n.type),
    );
    const finals = nodes.filter((n) =>
      NODE_TYPES[n.type]?.category === 'generate' &&
      !['scenario-contest', 'story-spine', 'story-blueprint', 'blueprint-critic'].includes(n.type),
    );

    baseInputs.forEach((n, i) => pos.set(n.id, { x: 36, y: 80 + i * 134 }));
    patterns.forEach((n, i) => pos.set(n.id, { x: 306, y: 80 + i * 78 }));
    plans.forEach((n, i) => pos.set(n.id, { x: 668, y: 80 + i * 144 }));
    finals.forEach((n, i) => pos.set(n.id, { x: 942, y: 154 + i * 214 }));

    const leftH = Math.max(
      80 + Math.max(1, baseInputs.length) * 134,
      80 + Math.max(1, patterns.length) * 78,
      624,
    ) + 28;
    const rightH = Math.max(
      80 + Math.max(1, plans.length) * 144,
      154 + Math.max(1, finals.length) * 214,
      624,
    ) + 28;
    const h = Math.max(leftH, rightH);

    groups = [
      { x: 16, y: 0, w: 558, h, cls: 'is-input-group', badge: 'あなたが入力', badgeIcon: 'pen', title: 'あなたが決める（入力）', sub: '材料と面白さの仕掛け' },
      { x: 648, y: 0, w: 562, h, cls: 'is-output-group', badge: 'AIで生成', badgeIcon: 'spark', title: 'AIがつくる（出力）', sub: '設計図と最終成果物' },
    ];
    subLabels.push(
      { x: 36, y: 52, text: '基本の材料' },
      { x: 306, y: 52, text: '面白さの仕掛け' },
      { x: 668, y: 52, text: '途中の設計図' },
      { x: 942, y: 52, text: '最終成果物' },
    );
  } else {
    const inputs = nodes.filter((n) => {
      const cat = NODE_TYPES[n.type]?.category;
      return cat === 'input' || cat === 'bridge';
    });
    const patterns = nodes.filter((n) => NODE_TYPES[n.type]?.category === 'pattern');
    const textOuts = nodes.filter((n) => NODE_TYPES[n.type]?.medium === 'text');
    const imgOuts = nodes.filter((n) => NODE_TYPES[n.type]?.medium === 'image');

    inputs.forEach((n, i) => pos.set(n.id, { x: 36, y: 84 + i * 150 }));
    if (patterns.length) {
      patterns.forEach((n, i) => pos.set(n.id, { x: 306, y: 84 + i * 150 }));
      textOuts.forEach((n, i) => pos.set(n.id, { x: 668, y: 84 + i * 150 }));
      imgOuts.forEach((n, i) => pos.set(n.id, { x: 942, y: 84 + i * 204 }));
      const h = Math.max(
        84 + inputs.length * 150,
        84 + patterns.length * 150,
        84 + textOuts.length * 150,
        84 + imgOuts.length * 204,
        540,
      ) + 28;
      groups = [
        { x: 16, y: 0, w: 558, h, cls: 'is-input-group', badge: 'あなたが入力', badgeIcon: 'pen', title: 'あなたが決める（入力）', sub: '原案・照会と造形/画風' },
        { x: 648, y: 0, w: 562, h, cls: 'is-output-group', badge: 'AIで生成', badgeIcon: 'spark', title: 'AIがつくる（出力）', sub: '資料と設定画' },
      ];
      subLabels.push(
        { x: 36, y: 52, text: '原案・照会' },
        { x: 306, y: 52, text: '造形・画風パターン' },
        { x: 668, y: 52, text: '資料テキスト' },
        { x: 942, y: 52, text: '設定画・アート' },
      );
    } else {
      textOuts.forEach((n, i) => pos.set(n.id, { x: 420, y: 84 + i * 150 }));
      imgOuts.forEach((n, i) => pos.set(n.id, { x: 704, y: 84 + i * 204 }));
      const h = Math.max(
        84 + inputs.length * 150,
        84 + textOuts.length * 150,
        84 + imgOuts.length * 204,
        540,
      ) + 28;
      groups = [
        { x: 16, y: 0, w: 308, h, cls: 'is-input-group', badge: 'あなたが入力', badgeIcon: 'pen', title: 'あなたが決める（入力）', sub: '原案・照会' },
        { x: 400, y: 0, w: 572, h, cls: 'is-output-group', badge: 'AIで生成', badgeIcon: 'spark', title: 'AIがつくる（出力）', sub: '資料と設定画' },
      ];
      subLabels.push(
        { x: 420, y: 52, text: '資料テキスト' },
        { x: 704, y: 52, text: '設定画・アート' },
      );
    }
  }

  return { pos, groups, subLabels };
}

/**
 * 編集モード用：保存座標を保ちつつ2大グループ背景のみ計算
 */
function computeEditGroups(boardKind, nodes) {
  const inputNodes = nodes.filter((n) => NODE_TYPES[n.type]?.category !== 'generate');
  const outputNodes = nodes.filter((n) => NODE_TYPES[n.type]?.category === 'generate');
  const minInX = inputNodes.length ? Math.min(...inputNodes.map((n) => n.x)) : 40;
  const maxInX = inputNodes.length ? Math.max(...inputNodes.map((n) => n.x + 248)) : 600;
  const minOutX = outputNodes.length ? Math.min(...outputNodes.map((n) => n.x)) : 680;
  const maxOutX = outputNodes.length ? Math.max(...outputNodes.map((n) => n.x + 248)) : 1260;
  const minY = nodes.length ? Math.min(...nodes.map((n) => n.y)) : 40;
  const topY = Math.min(-24, minY - 64);
  const maxY = nodes.length ? Math.max(...nodes.map((n) => n.y + 240)) : 700;
  const h = Math.max(maxY - topY, (boardKind === 'scenario' ? 1560 : 680) - topY);

  return {
    groups: [
      { x: minInX - 20, y: topY, w: Math.max(308, maxInX - minInX + 40), h, cls: 'is-input-group', badge: 'あなたが入力', badgeIcon: 'pen', title: 'あなたが決める（入力）', sub: '編集・プリセット・取込' },
      { x: minOutX - 20, y: topY, w: Math.max(308, maxOutX - minOutX + 40), h, cls: 'is-output-group', badge: 'AIで生成', badgeIcon: 'spark', title: 'AIがつくる（出力）', sub: '実行で自動生成' },
    ],
  };
}

export function renderStudio(container, state, actions) {
  const project = state.activeProject;
  if (!project) {
    container.replaceChildren(el('p', { text: '作品を選択してください。', style: 'padding:24px;' }));
    return;
  }

  const boardKind = state.activeBoard;
  const board = project.boards[boardKind];
  const isViewMode = state.studioMode !== 'edit';
  const staleCount = board.nodes.filter((n) => n.stale).length;

  container.replaceChildren();

  // ===== ツールバー（左：作品名・3ボード切替 ／ 中央：2モード切替 ／ 右：現在モードの主操作1つ） =====
  const switcher = el('div', { class: 'board-switcher', role: 'group', 'aria-label': '特化ボード切替' });
  for (const b of Object.values(BOARDS)) {
    const bStale = project.boards[b.id].nodes.filter((n) => n.stale).length;
    switcher.append(
      el('button', {
        type: 'button',
        class: 'board-pill',
        'data-board': b.id,
        'aria-pressed': String(boardKind === b.id),
        onClick: () => actions.switchBoard(b.id),
      }, [
        iconSvg(BOARD_ICON[b.id] || 'layers', 14),
        `${b.shortLabel}${bStale ? ` (${bStale})` : ''}`,
      ]),
    );
  }

  const modeSwitch = el('div', { class: 'mode-switch', role: 'group', 'aria-label': '画面モード切替' }, [
    el('button', {
      type: 'button',
      class: 'mode-pill',
      'aria-pressed': String(isViewMode),
      onClick: () => actions.setStudioMode('view'),
    }, [iconSvg('eye', 13), 'しくみを見る']),
    el('button', {
      type: 'button',
      class: 'mode-pill',
      'aria-pressed': String(!isViewMode),
      onClick: () => actions.setStudioMode('edit'),
    }, [iconSvg('pen', 13), '編集する']),
  ]);

  const rightActions = el('div', { class: 'studio-actions' });
  if (isViewMode) {
    rightActions.append(
      el('button', {
        type: 'button',
        class: 'btn btn-sm btn-dark',
        onClick: () => actions.setStudioMode('edit'),
      }, [iconSvg('pen', 13), '編集モードへ']),
    );
  } else {
    const menuPop = el('div', { class: 'sg-menu-pop' }, [
      el('button', {
        type: 'button',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.openAddNode(); },
      }, [iconSvg('plus', 15), 'ノードを追加']),
      el('button', {
        type: 'button',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.saveEdition(boardKind); },
      }, [iconSvg('save', 15), 'この版を保存']),
      el('button', {
        type: 'button',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.exportJson(); },
      }, [iconSvg('download', 15), 'JSON書き出し']),
      el('button', {
        type: 'button',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.openNewProject(); },
      }, [iconSvg('layers', 15), '新しい作品']),
    ]);
    rightActions.append(
      el('button', {
        type: 'button',
        class: `btn btn-sm ${staleCount ? 'btn-orange' : 'btn-red'}`,
        disabled: state.busy,
        onClick: () => actions.runBoard(boardKind, true),
      }, [
        iconSvg(staleCount ? 'refresh' : 'play', 13),
        staleCount ? `変更を反映して再生成 (${staleCount})` : '全体を実行',
      ]),
      el('details', { class: 'sg-menu' }, [
        el('summary', { 'aria-label': 'ボード操作メニュー', text: '⋯' }),
        menuPop,
      ]),
    );
  }

  const toolbar = el('div', { class: 'studio-toolbar' }, [
    el('span', { class: 'studio-project-title', text: project.title }),
    switcher,
    modeSwitch,
    rightActions,
  ]);
  container.append(toolbar);

  // ===== メインボディ（左：2大グループキャンバス ／ 右：モード別インスペクター） =====
  const body = el('div', { class: 'studio-body' });
  const wrap = el('div', { class: `canvas-wrap${isViewMode ? ' is-view-mode' : ' is-edit-mode'}`, id: 'canvas-wrap' });
  const plane = el('div', { class: 'canvas-plane', id: 'canvas-plane' });
  const wiresSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wiresSvg.setAttribute('class', 'canvas-wires');
  const nodesLayer = el('div', { class: 'canvas-nodes' });

  // 選択中ノードに直接つながるエッジ＆ノードだけを強調（フォーカシング配線）
  const selectedId = state.selectedNodeId || board.nodes[0]?.id || null;
  const connectedNodeIds = new Set(selectedId ? [selectedId] : []);
  const focusedEdgeIds = new Set();
  if (selectedId) {
    for (const e of board.edges) {
      if (e.fromNode === selectedId || e.toNode === selectedId) {
        focusedEdgeIds.add(e.id);
        connectedNodeIds.add(e.fromNode);
        connectedNodeIds.add(e.toNode);
      }
    }
  }

  // レイアウト計算（確認モード＝コンパクト読みやすさ重視、編集モード＝保存座標）
  const viewLayout = isViewMode ? computeViewLayout(boardKind, board.nodes) : null;
  const editLayout = !isViewMode ? computeEditGroups(boardKind, board.nodes) : null;
  const groups = viewLayout ? viewLayout.groups : editLayout.groups;

  const getNodeXY = (node) => {
    if (viewLayout && viewLayout.pos.has(node.id)) return viewLayout.pos.get(node.id);
    return { x: node.x, y: node.y };
  };

  for (const g of groups) {
    plane.append(
      el('div', {
        class: `canvas-group-box ${g.cls}`,
        style: `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;`,
      }, [
        el('div', { class: 'canvas-group-head' }, [
          el('span', { class: 'canvas-group-eyecatch' }, [
            iconSvg(g.badgeIcon, 12),
            g.badge,
          ]),
          el('strong', { text: g.title }),
          el('span', { class: 'canvas-group-sub', text: g.sub }),
        ]),
      ]),
    );
  }
  if (viewLayout) {
    for (const s of viewLayout.subLabels) {
      plane.append(el('div', { class: 'canvas-sub-label', style: `left:${s.x}px;top:${s.y}px;`, text: s.text }));
    }
  }

  plane.append(wiresSvg, nodesLayer);
  wrap.append(plane);

  // 確認モード初回のみ1行ガイド（閉じられる）
  if (isViewMode && !state.studioGuideDismissed) {
    wrap.append(
      el('div', { class: 'canvas-guide-pill' }, [
        el('span', { text: '左の材料 → 右のAI成果物。カードを押すと、つながる線だけが光ります。' }),
        el('button', {
          type: 'button',
          'aria-label': 'ガイドを閉じる',
          text: '×',
          onClick: () => actions.dismissStudioGuide(),
        }),
      ]),
    );
  }

  const view = state.canvasView[boardKind] || { x: 24, y: 24, scale: 0.8 };
  const scaleText = el('span', { text: `${Math.round(view.scale * 100)}%`, style: 'min-width:38px;text-align:center;' });
  const applyTransform = () => {
    plane.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    scaleText.textContent = `${Math.round(view.scale * 100)}%`;
  };
  applyTransform();

  const hud = el('div', { class: 'canvas-hud' }, [
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      style: 'border:0;box-shadow:none;padding:0 6px;min-height:26px;',
      'aria-label': '縮小',
      onClick: () => {
        const rect = wrap.getBoundingClientRect();
        applyZoomAt(view, view.scale - 0.14, rect.width / 2, rect.height / 2);
        applyTransform();
      },
    }, [iconSvg('minus', 13)]),
    scaleText,
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      style: 'border:0;box-shadow:none;padding:0 6px;min-height:26px;',
      'aria-label': '拡大',
      onClick: () => {
        const rect = wrap.getBoundingClientRect();
        applyZoomAt(view, view.scale + 0.14, rect.width / 2, rect.height / 2);
        applyTransform();
      },
    }, [iconSvg('plus', 13)]),
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      style: 'border:0;box-shadow:none;padding:0 8px;min-height:26px;',
      text: '全体',
      onClick: () => { fitView(); drawWires(); },
    }),
  ]);
  wrap.append(hud);

  const cardEls = new Map();
  const portEls = new Map();
  let armedPort = null;
  let tempWire = null;

  function fitView() {
    if (!groups.length) return;
    const minX = Math.min(...groups.map((g) => g.x));
    const minY = Math.min(...groups.map((g) => g.y));
    const maxX = Math.max(...groups.map((g) => g.x + g.w));
    const maxY = Math.max(...groups.map((g) => g.y + g.h));
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(rect.width, 640);
    const h = Math.max(rect.height, 460);
    const topPad = isViewMode && !state.studioGuideDismissed ? 66 : 28;
    const s = Math.min(1.0, Math.max(0.38, Math.min((w - 48) / (maxX - minX), (h - topPad - 52) / (maxY - minY))));
    view.scale = s;
    view.x = Math.round((w - (maxX - minX) * s) / 2 - minX * s);
    view.y = Math.round(topPad - minY * s);
    applyTransform();
  }

  function portCenter(nodeId, side, portName) {
    const node = board.nodes.find((n) => n.id === nodeId);
    if (!node) return { x: 0, y: 0 };

    if (!isViewMode) {
      const dot = portEls.get(`${nodeId}:${side}:${portName}`);
      if (dot) {
        const pRect = plane.getBoundingClientRect();
        const dRect = dot.getBoundingClientRect();
        return {
          x: (dRect.left - pRect.left + dRect.width / 2) / view.scale,
          y: (dRect.top - pRect.top + dRect.height / 2) / view.scale,
        };
      }
    }

    // 確認モード（またはドット未取得時）：カード左右中央のクリーンなアンカー
    const xy = getNodeXY(node);
    const cardEl = cardEls.get(nodeId);
    const ch = cardEl ? cardEl.offsetHeight : 78;
    const cw = cardEl ? cardEl.offsetWidth : 248;
    return {
      x: side === 'out' ? xy.x + cw : xy.x,
      y: xy.y + ch / 2,
    };
  }

  function bezier(x1, y1, x2, y2) {
    const dx = Math.max(48, Math.abs(x2 - x1) * 0.45);
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  }

  function drawWires() {
    wiresSvg.replaceChildren();
    // 薄くする線を先に描き、フォーカス中の線を最前面に描画
    const sortedEdges = [...board.edges].sort((a, b) => Number(focusedEdgeIds.has(a.id)) - Number(focusedEdgeIds.has(b.id)));
    for (const e of sortedEdges) {
      const fromNode = board.nodes.find((n) => n.id === e.fromNode);
      const fromDef = fromNode && NODE_TYPES[fromNode.type];
      const portDef = fromDef?.outputs?.find((p) => p.name === e.fromPort);
      const isFocused = !selectedId || focusedEdgeIds.has(e.id);
      const baseColor = e.toNode === selectedId
        ? (PORT_TYPES[portDef?.type]?.color || '#0284C7')
        : e.fromNode === selectedId
          ? '#E11D48'
          : (PORT_TYPES[portDef?.type]?.color || '#64748B');

      const p1 = portCenter(e.fromNode, 'out', e.fromPort);
      const p2 = portCenter(e.toNode, 'in', e.toPort);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', `wire-path${isFocused ? ' is-focus' : ' is-dim'}${isViewMode ? ' is-readonly' : ''}`);
      path.setAttribute('d', bezier(p1.x, p1.y, p2.x, p2.y));
      path.setAttribute('stroke', baseColor);
      if (!isViewMode) {
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = 'クリックして配線を解除';
        path.append(title);
        path.addEventListener('click', (ev) => {
          ev.stopPropagation();
          disconnectEdge(board, e.id);
          actions.toast('配線を解除しました');
          actions.markDirty();
          actions.rerender();
        });
      }
      wiresSvg.append(path);
    }
    if (tempWire) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', 'wire-temp');
      path.setAttribute('d', bezier(tempWire.x1, tempWire.y1, tempWire.x2, tempWire.y2));
      path.setAttribute('stroke', tempWire.color);
      wiresSvg.append(path);
    }
  }

  // ===== ノードカード =====
  for (const node of board.nodes) {
    const def = NODE_TYPES[node.type];
    if (!def) continue;
    const isSelected = selectedId === node.id;
    const isConnected = connectedNodeIds.has(node.id);
    const isDim = Boolean(selectedId) && !isConnected;
    const isRunning = state.runningNodeId === node.id;
    const role = def.category === 'input'
      ? 'input'
      : def.category === 'bridge'
        ? 'bridge'
        : def.category === 'pattern'
          ? 'pattern'
          : 'output';
    const isImageOut = role === 'output' && def.medium === 'image';
    const isFinalOut = node.type === 'scenario-draft' || isImageOut;
    const isSynergyHub = node.type === 'pattern-synergy';
    const isRichOutput = RICH_OUTPUT_TYPES.has(node.type);
    const xy = getNodeXY(node);

    const card = el('article', {
      class: [
        'sg-node',
        isViewMode ? 'is-compact' : '',
        isSelected ? 'is-selected' : '',
        isDim ? 'is-dim' : '',
        isFinalOut ? 'is-hero-node' : '',
        isSynergyHub ? 'is-synergy-hub' : '',
        node.stale ? 'is-stale' : '',
        isRunning ? 'is-running' : '',
      ].filter(Boolean).join(' '),
      style: `left:${xy.x}px;top:${xy.y}px;--node-color:${def.color};`,
      'data-node-id': node.id,
      'data-role': role,
      onClick: (ev) => {
        ev.stopPropagation();
        actions.selectNode(node.id);
      },
    });
    cardEls.set(node.id, card);

    const head = el('div', { class: `sg-node-head${isViewMode ? ' is-static' : ''}` }, [
      el('span', {
        class: 'node-ico-badge',
        style: `background:${def.color}18;color:${def.color};`,
      }, [iconSvg(nodeIconName(node.type), 14)]),
      el('span', { class: 'node-title', text: node.label }),
      isSynergyHub ? el('span', { class: 'node-hub-tag', text: '★ 全体の核' }) : null,
      node.stale ? el('span', { class: 'node-mini-dot is-stale', title: '要更新' }) : null,
    ]);

    if (!isViewMode) {
      head.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        ev.stopPropagation();
        head.setPointerCapture(ev.pointerId);
        const startX = ev.clientX;
        const startY = ev.clientY;
        const origX = node.x;
        const origY = node.y;
        let moved = false;

        const onMove = (me) => {
          const dx = (me.clientX - startX) / view.scale;
          const dy = (me.clientY - startY) / view.scale;
          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
          node.x = Math.round(origX + dx);
          node.y = Math.round(origY + dy);
          card.style.left = `${node.x}px`;
          card.style.top = `${node.y}px`;
          drawWires();
        };
        const onUp = () => {
          head.removeEventListener('pointermove', onMove);
          head.removeEventListener('pointerup', onUp);
          if (moved) actions.markDirty();
          else actions.selectNode(node.id);
        };
        head.addEventListener('pointermove', onMove);
        head.addEventListener('pointerup', onUp);
      });
    }

    const nodeBody = el('div', { class: 'sg-node-body' });

    if (isViewMode) {
      // 確認モード：極限まで引き算（1行サマリー／画像／合格ピルのみ）
      if (isImageOut && node.image) {
        nodeBody.append(el('img', { class: 'sg-node-thumb', src: artUrl(node.image), alt: node.label }));
      } else if (def.allowImageAttachment && node.image) {
        nodeBody.append(el('img', { class: 'sg-node-thumb', src: artUrl(node.image), alt: `${node.label} 参考画像` }));
      } else if (def.medium === 'text' && node.output?.trim()) {
        const diag = parseDiagnosisVerdicts(node.type, node.output);
        if (diag.pills.length) {
          const row = el('div', { class: 'sg-node-state' });
          for (const p of diag.pills) {
            row.append(
              el('span', {
                class: `status-badge ${p.status === 'ok' ? 'status-ready' : 'status-stale'}`,
                text: `${p.label}:${p.status === 'ok' ? '合格' : '要修正'}`,
              }),
            );
          }
          nodeBody.append(row);
        } else {
          nodeBody.append(el('div', { class: 'sg-node-snippet', text: extractCardSummary(node.type, node.output) }));
        }
      } else if (def.medium === 'pattern') {
        const summary = node.params.anchorMotif || node.params.artMovement || node.params.silhouetteKey || node.params.sensoryAnchor || node.params.signatureLinePlan || node.params.deepWhy || node.params.problem || node.params.treasure || node.params.surfaceReading || node.params.dilemmaA || node.params.whyCantJustAsk || node.params.pacingCurve || '';
        if (summary) nodeBody.append(el('div', { class: 'sg-node-snippet is-one-line', text: summary }));
      } else if (def.medium === 'data') {
        const summary = node.params.title || node.params.name || node.params.worldName || '';
        if (summary) nodeBody.append(el('div', { class: 'sg-node-snippet is-one-line', text: summary }));
      } else if (def.medium === 'ref') {
        const ed = project.editions.find((e) => e.id === node.params?.editionId);
        nodeBody.append(el('div', { class: 'sg-node-snippet is-one-line', text: ed ? `v${ed.number} ${ed.title}` : '未接続' }));
      }

      if (isSelected && isRichOutput && node.output?.trim() && actions.openRichOutput) {
        nodeBody.append(
          el('button', {
            type: 'button',
            class: 'sg-node-expand-btn',
            onClick: (ev) => {
              ev.stopPropagation();
              actions.openRichOutput(node);
            },
          }, [iconSvg('eye', 12), '大きく見る ↗']),
        );
      }
    } else {
      // 編集モード：ステータス・サムネイル・配線ポートを表示
      const stateRow = el('div', { class: 'sg-node-state' });
      const roleCls = isImageOut ? 'is-image-output' : `is-${role}`;
      const roleTxt = role === 'input' ? '入力' : role === 'bridge' ? '取込' : role === 'pattern' ? '仕掛け' : isImageOut ? 'AI画像' : 'AI出力';
      stateRow.append(el('span', { class: `role-badge ${roleCls}`, text: roleTxt }));
      if (isRunning) stateRow.append(el('span', { class: 'status-badge status-stale', text: '生成中' }));
      else if (node.stale) stateRow.append(el('span', { class: 'status-badge status-stale', text: '要更新' }));
      else if (def.medium === 'ref') {
        const ed = project.editions.find((e) => e.id === node.params?.editionId);
        stateRow.append(el('span', { class: `status-badge ${ed ? 'status-ready' : 'status-empty'}`, text: ed ? `v${ed.number}` : '未選択' }));
      } else if (role === 'output' && ((def.medium === 'image' && node.image) || (def.medium === 'text' && node.output?.trim()))) {
        stateRow.append(el('span', { class: 'status-badge status-ready', text: '済' }));
      } else if (role === 'output') {
        stateRow.append(el('span', { class: 'status-badge status-empty', text: '未生成' }));
      }
      nodeBody.append(stateRow);

      if (def.medium === 'image' && node.image) {
        nodeBody.append(el('img', { class: 'sg-node-thumb', src: artUrl(node.image), alt: node.label }));
      } else if (def.allowImageAttachment && node.image) {
        nodeBody.append(el('img', { class: 'sg-node-thumb', src: artUrl(node.image), alt: `${node.label} 参考画像` }));
      } else if (def.medium === 'text' && node.output?.trim()) {
        nodeBody.append(el('div', { class: 'sg-node-snippet is-one-line', text: extractCardSummary(node.type, node.output) }));
      }

      const portsRow = el('div', { class: 'sg-node-ports' });
      const inCol = el('div', { class: 'port-col in' });
      const outCol = el('div', { class: 'port-col out' });
      for (const p of def.inputs || []) {
        const pt = PORT_TYPES[p.type] || { shape: '●', color: '#64748B' };
        const dot = el('button', {
          type: 'button',
          class: 'port-dot is-in',
          style: `background:${pt.color};`,
          title: `入力: ${p.label}`,
          'aria-label': `入力ポート ${p.label}`,
          text: pt.shape,
          onClick: (ev) => {
            ev.stopPropagation();
            if (armedPort && armedPort.side === 'out') {
              try {
                connectEdge(board, armedPort.nodeId, armedPort.portName, node.id, p.name);
                actions.markDirty();
                actions.toast('接続しました');
              } catch (err) {
                actions.toast(err.message, true);
              }
              armedPort = null;
              tempWire = null;
              actions.rerender();
            }
          },
        });
        portEls.set(`${node.id}:in:${p.name}`, dot);
        inCol.append(el('div', { class: 'port-row in' }, [dot, el('span', { text: p.label })]));
      }

      for (const p of def.outputs || []) {
        const pt = PORT_TYPES[p.type] || { shape: '●', color: '#64748B' };
        const dot = el('button', {
          type: 'button',
          class: 'port-dot is-out',
          style: `background:${pt.color};`,
          title: `出力: ${p.label}`,
          'aria-label': `出力ポート ${p.label}`,
          text: pt.shape,
          onClick: (ev) => {
            ev.stopPropagation();
            armedPort = { nodeId: node.id, portName: p.name, type: p.type, side: 'out', color: pt.color };
            dot.classList.add('is-armed');
            actions.toast(`接続先の「${p.label}」入力ポートをクリック`);
          },
        });
        dot.addEventListener('pointerdown', (ev) => {
          if (ev.button !== 0) return;
          ev.stopPropagation();
          const start = portCenter(node.id, 'out', p.name);
          tempWire = { x1: start.x, y1: start.y, x2: start.x, y2: start.y, color: pt.color };
          const onMove = (me) => {
            const pRect = plane.getBoundingClientRect();
            tempWire.x2 = (me.clientX - pRect.left) / view.scale;
            tempWire.y2 = (me.clientY - pRect.top) / view.scale;
            drawWires();
          };
          const onUp = (ue) => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            const targetEl = document.elementFromPoint(ue.clientX, ue.clientY);
            const inBtn = targetEl?.closest?.('.port-dot.is-in');
            if (inBtn) {
              const targetEntry = [...portEls.entries()].find(([, v]) => v === inBtn);
              if (targetEntry) {
                const [toNodeId, , toPortName] = targetEntry[0].split(':');
                const check = canConnectPorts(board, node.id, p.name, toNodeId, toPortName);
                if (check.ok) {
                  connectEdge(board, node.id, p.name, toNodeId, toPortName);
                  actions.markDirty();
                  actions.toast('接続しました');
                } else {
                  actions.toast(check.reason, true);
                }
              }
            }
            tempWire = null;
            actions.rerender();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
        portEls.set(`${node.id}:out:${p.name}`, dot);
        outCol.append(el('div', { class: 'port-row out' }, [el('span', { text: p.label }), dot]));
      }
      portsRow.append(inCol, outCol);
      nodeBody.append(portsRow);
    }

    card.append(head, nodeBody);
    nodesLayer.append(card);
  }

  // パン＆2本指ピンチズーム（iPhone/iPad タッチ・マウス両対応）
  const activePointers = new Map();
  let panState = null;
  let pinchState = null;

  const isBackgroundTarget = (t) =>
    t === wrap ||
    t === plane ||
    t === nodesLayer ||
    t === wiresSvg ||
    t.classList?.contains('canvas-group-box');

  const getPinchMetrics = () => {
    const [a, b] = [...activePointers.values()];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return {
      dist: Math.hypot(dx, dy) || 1,
      cx: (a.x + b.x) / 2,
      cy: (a.y + b.y) / 2,
    };
  };

  wrap.addEventListener('pointerdown', (ev) => {
    const isMiddleButton = ev.button === 1;
    const bg = isBackgroundTarget(ev.target);
    if (!isMiddleButton && !bg && ev.pointerType === 'mouse') return;
    if (!isMiddleButton && bg && state.mobileInspectorOpen && actions.setMobileInspectorOpen) {
      actions.setMobileInspectorOpen(false);
    }
    if (!isMiddleButton && !bg) return;
    if (isMiddleButton) ev.preventDefault();

    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    try { wrap.setPointerCapture(ev.pointerId); } catch {}

    if (activePointers.size === 1) {
      wrap.classList.add('is-panning');
      panState = { sx: ev.clientX, sy: ev.clientY, ox: view.x, oy: view.y };
      pinchState = null;
    } else if (activePointers.size === 2) {
      const m = getPinchMetrics();
      const rect = wrap.getBoundingClientRect();
      pinchState = {
        startDist: m.dist,
        startScale: view.scale,
        anchorX: (m.cx - rect.left - view.x) / view.scale,
        anchorY: (m.cy - rect.top - view.y) / view.scale,
      };
      panState = null;
    }
  });

  wrap.addEventListener('pointermove', (ev) => {
    if (!activePointers.has(ev.pointerId)) return;
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

    if (activePointers.size >= 2 && pinchState) {
      const m = getPinchMetrics();
      const rect = wrap.getBoundingClientRect();
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, pinchState.startScale * (m.dist / pinchState.startDist)));
      view.scale = nextScale;
      view.x = (m.cx - rect.left) - pinchState.anchorX * nextScale;
      view.y = (m.cy - rect.top) - pinchState.anchorY * nextScale;
      applyTransform();
    } else if (activePointers.size === 1 && panState) {
      view.x = panState.ox + (ev.clientX - panState.sx);
      view.y = panState.oy + (ev.clientY - panState.sy);
      applyTransform();
    }
  });

  const endPointer = (ev) => {
    activePointers.delete(ev.pointerId);
    if (activePointers.size === 1) {
      const [only] = [...activePointers.values()];
      panState = { sx: only.x, sy: only.y, ox: view.x, oy: view.y };
      pinchState = null;
    } else if (activePointers.size === 0) {
      panState = null;
      pinchState = null;
      wrap.classList.remove('is-panning');
    }
  };
  wrap.addEventListener('pointerup', endPointer);
  wrap.addEventListener('pointercancel', endPointer);

  // macOS Safari トラックパッドのピンチイン・アウト（二重ズーム防止付き）
  let safariGesture = null;
  wrap.addEventListener('gesturestart', (ev) => {
    ev.preventDefault();
    safariGesture = { startScale: view.scale };
  }, { passive: false });
  wrap.addEventListener('gesturechange', (ev) => {
    if (!safariGesture) return;
    ev.preventDefault();
    const rect = wrap.getBoundingClientRect();
    const cx = Number.isFinite(ev.clientX) ? ev.clientX - rect.left : rect.width / 2;
    const cy = Number.isFinite(ev.clientY) ? ev.clientY - rect.top : rect.height / 2;
    applyZoomAt(view, safariGesture.startScale * (Number(ev.scale) || 1), cx, cy);
    applyTransform();
  }, { passive: false });
  const endSafariGesture = () => { safariGesture = null; };
  wrap.addEventListener('gestureend', endSafariGesture);
  wrap.addEventListener('gesturecancel', endSafariGesture);

  // 通常スクロール＝パン / Shift+縦ホイール＝横パン / Ctrl・Cmd+ホイール & トラックパッドピンチ＝カーソル基準ズーム
  wrap.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const mode = applyWheelInteraction(view, ev, wrap.getBoundingClientRect(), {
      safariGestureActive: Boolean(safariGesture),
    });
    if (mode !== 'ignored') applyTransform();
  }, { passive: false });

  const sheetOpen = Boolean(state.mobileInspectorOpen);
  const selectedNodeObj = board.nodes.find((n) => n.id === selectedId);
  const inspector = el('aside', { class: `inspector${sheetOpen ? ' is-sheet-open' : ''}` });
  const sheetBar = el('div', { class: 'mobile-sheet-bar' }, [
    el('strong', { text: selectedNodeObj ? selectedNodeObj.label : 'ノード詳細', style: 'font-size:13px;' }),
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      text: '閉じる',
      onClick: () => {
        hapticSelection();
        actions.setMobileInspectorOpen?.(false);
      },
    }),
  ]);
  const inspContent = el('div', { style: 'display:contents;' });
  renderInspector(inspContent, state, actions);
  inspector.append(sheetBar, inspContent);

  const mobileTrigger = el('button', {
    type: 'button',
    class: 'mobile-sheet-trigger',
    onClick: () => {
      hapticSelection();
      actions.setMobileInspectorOpen?.(true);
    },
  }, [
    el('span', { text: selectedNodeObj ? `選択中: ${selectedNodeObj.label}` : 'ノードをタップして詳細を表示' }),
    el('span', { text: '詳細を開く', style: 'color:var(--sg-blue-text);' }),
  ]);
  const backdrop = sheetOpen
    ? el('div', {
        class: 'mobile-sheet-backdrop',
        onClick: () => actions.setMobileInspectorOpen?.(false),
      })
    : null;

  body.append(...[wrap, mobileTrigger, backdrop, inspector].filter(Boolean));
  container.append(body);

  requestAnimationFrame(() => {
    if (state.autoFitPending) {
      fitView();
      state.autoFitPending = false;
    }
    drawWires();
  });
}
