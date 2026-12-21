// ComfyUI型 モダン空間ノードキャンバス（ボタン最小化：主ボタン1つ ＋ ⋯メニュー）
import { el } from './api.mjs';
import { iconSvg, nodeIconName } from './icons.mjs';
import { NODE_TYPES, BOARDS, PORT_TYPES } from '/shared/node-registry.mjs';
import { parseDiagnosisVerdicts, extractCardSummary } from '/shared/story-patterns.mjs';
import { connectEdge, disconnectEdge, canConnectPorts } from '/shared/graph-engine.mjs';
import { renderInspector } from './inspector.mjs';

const BOARD_ICON = { scenario: 'book', character: 'user', world: 'globe' };

export function renderStudio(container, state, actions) {
  const project = state.activeProject;
  if (!project) {
    container.replaceChildren(el('p', { text: '作品を選択してください。', style: 'padding:24px;' }));
    return;
  }

  const boardKind = state.activeBoard;
  const board = project.boards[boardKind];
  const staleCount = board.nodes.filter((n) => n.stale).length;

  container.replaceChildren();

  // ツールバー（左：3ボード切替 ／ 右：主ボタン1＋⋯メニュー）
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
        `${b.label}${bStale ? ` (${bStale})` : ''}`,
      ]),
    );
  }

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

  const toolbar = el('div', { class: 'studio-toolbar' }, [
    el('span', { class: 'studio-project-title', style: 'padding-inline-start:0;border-inline-start:0;', text: project.title }),
    switcher,
    el('div', { class: 'studio-actions' }, [
      el('button', {
        type: 'button',
        class: `btn btn-sm ${staleCount ? 'btn-orange' : ''}`,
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
    ]),
  ]);
  container.append(toolbar);

  const body = el('div', { class: 'studio-body' });
  const wrap = el('div', { class: 'canvas-wrap', id: 'canvas-wrap' });
  const plane = el('div', { class: 'canvas-plane', id: 'canvas-plane' });
  const wiresSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  wiresSvg.setAttribute('class', 'canvas-wires');
  const nodesLayer = el('div', { class: 'canvas-nodes' });

  // フルハイト色分けスイムレーン背景（左：あなたの入力 → 右：AI自動出力）
  const swimlanes = {
    scenario: [
      { x: 20, w: 288, h: 1620, cls: 'is-input', step: 'STEP 1', text: 'あなたが入力する材料' },
      { x: 330, w: 288, h: 1620, cls: 'is-pattern', step: 'STEP 2', text: '面白さの仕掛け（選ぶ）' },
      { x: 660, w: 288, h: 1620, cls: 'is-ai-plan', step: 'STEP 3', text: 'AIが作る設計図（自動出力）' },
      { x: 990, w: 288, h: 1620, cls: 'is-ai-final', step: 'STEP 4', text: 'AIが仕上げる成果物（自動出力）' },
    ],
    character: [
      { x: 20, w: 288, h: 820, cls: 'is-input', step: 'STEP 1', text: 'あなたが入力・取込' },
      { x: 340, w: 948, h: 820, cls: 'is-ai-plan', step: 'STEP 2', text: 'AIが自動生成（人物資料・設定画）' },
    ],
    world: [
      { x: 20, w: 288, h: 820, cls: 'is-input', step: 'STEP 1', text: 'あなたが入力・取込' },
      { x: 330, w: 948, h: 820, cls: 'is-ai-plan', step: 'STEP 2', text: 'AIが自動生成（文化・氷山フィルタ・環境画）' },
    ],
  };
  for (const lane of swimlanes[boardKind] || []) {
    plane.append(
      el('div', {
        class: `canvas-zone ${lane.cls}`,
        style: `left:${lane.x}px;top:-26px;width:${lane.w}px;height:${lane.h}px;`,
      }, [
        el('div', { class: 'canvas-zone-head' }, [
          el('span', { class: 'canvas-zone-step', text: lane.step }),
          el('strong', { text: lane.text }),
        ]),
      ]),
    );
  }

  plane.append(wiresSvg, nodesLayer);
  wrap.append(plane);

  const view = state.canvasView[boardKind] || { x: 24, y: 24, scale: 0.82 };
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
      onClick: () => { view.scale = Math.max(0.4, view.scale - 0.12); applyTransform(); },
    }, [iconSvg('minus', 13)]),
    scaleText,
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      style: 'border:0;box-shadow:none;padding:0 6px;min-height:26px;',
      'aria-label': '拡大',
      onClick: () => { view.scale = Math.min(1.5, view.scale + 0.12); applyTransform(); },
    }, [iconSvg('plus', 13)]),
    el('button', {
      type: 'button',
      class: 'btn btn-sm',
      style: 'border:0;box-shadow:none;padding:0 8px;min-height:26px;',
      text: '全体',
      onClick: fitView,
    }),
  ]);
  wrap.append(hud);

  const legend = el('div', { class: 'canvas-legend', 'aria-label': 'ノードの役割凡例' }, [
    el('span', { class: 'role-badge is-input', text: '✎ あなたの入力' }),
    el('span', { class: 'legend-sep', text: '→' }),
    el('span', { class: 'role-badge is-pattern', text: '★ 仕掛けの設定' }),
    el('span', { class: 'legend-sep', text: '→' }),
    el('span', { class: 'role-badge is-output', text: '✦ AI自動出力' }),
    el('span', { class: 'role-badge is-image-output', text: '✦ AI画像出力' }),
  ]);
  wrap.append(legend);

  function fitView() {
    if (!board.nodes.length) return;
    const minX = Math.min(...board.nodes.map((n) => n.x));
    const minY = Math.min(...board.nodes.map((n) => n.y));
    const maxX = Math.max(...board.nodes.map((n) => n.x + 250));
    const maxY = Math.max(...board.nodes.map((n) => n.y + 220));
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(rect.width, 600);
    const h = Math.max(rect.height, 420);
    const s = Math.min(1, Math.max(0.42, Math.min((w - 56) / (maxX - minX), (h - 72) / (maxY - minY))));
    view.scale = s;
    view.x = 28 - minX * s;
    view.y = 32 - minY * s;
    applyTransform();
  }

  const portEls = new Map();
  let armedPort = null;
  let tempWire = null;

  function portCenter(nodeId, side, portName) {
    const key = `${nodeId}:${side}:${portName}`;
    const dot = portEls.get(key);
    const node = board.nodes.find((n) => n.id === nodeId);
    if (!node) return { x: 0, y: 0 };
    if (!dot) return { x: node.x + (side === 'out' ? 248 : 0), y: node.y + 110 };
    const pRect = plane.getBoundingClientRect();
    const dRect = dot.getBoundingClientRect();
    return {
      x: (dRect.left - pRect.left + dRect.width / 2) / view.scale,
      y: (dRect.top - pRect.top + dRect.height / 2) / view.scale,
    };
  }

  function bezier(x1, y1, x2, y2) {
    const dx = Math.max(54, Math.abs(x2 - x1) * 0.46);
    return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
  }

  function drawWires() {
    wiresSvg.replaceChildren();
    for (const e of board.edges) {
      const fromNode = board.nodes.find((n) => n.id === e.fromNode);
      const fromDef = fromNode && NODE_TYPES[fromNode.type];
      const portDef = fromDef?.outputs?.find((p) => p.name === e.fromPort);
      const color = PORT_TYPES[portDef?.type]?.color || '#64748B';
      const p1 = portCenter(e.fromNode, 'out', e.fromPort);
      const p2 = portCenter(e.toNode, 'in', e.toPort);
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('class', 'wire-path');
      path.setAttribute('d', bezier(p1.x, p1.y, p2.x, p2.y));
      path.setAttribute('stroke', color);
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

  // ノードカード（プリセット選択はインスペクターへ集約し、カード自体を極限までクリーンに）
  for (const node of board.nodes) {
    const def = NODE_TYPES[node.type];
    if (!def) continue;
    const isSelected = state.selectedNodeId === node.id;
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
    const isRichOutput = ['story-spine', 'story-blueprint', 'blueprint-critic', 'scenario-draft', 'story-critic-feedback'].includes(node.type);
    const roleStripText = role === 'input'
      ? '✎ あなたの入力'
      : role === 'bridge'
        ? '⇄ 他ボードから取込'
        : role === 'pattern'
          ? '★ 仕掛けの設定'
          : isImageOut
            ? '✦ AI画像出力'
            : node.type === 'scenario-draft'
              ? '✦ AI最終出力'
              : '✦ AI自動出力';
    const roleClass = isImageOut ? 'is-image-output' : `is-${role}`;

    const card = el('article', {
      class: `sg-node${isSelected ? ' is-selected' : ''}${node.stale ? ' is-stale' : ''}${isRunning ? ' is-running' : ''}`,
      style: `left:${node.x}px;top:${node.y}px;--node-color:${def.color};`,
      'data-node-id': node.id,
      'data-role': role,
      'data-final': isFinalOut ? 'true' : null,
      onClick: (ev) => {
        ev.stopPropagation();
        actions.selectNode(node.id);
      },
    });

    const rolebar = el('div', { class: `sg-node-rolebar ${roleClass}${isFinalOut && !isImageOut ? ' is-final' : ''}` }, [
      el('span', { text: roleStripText }),
      node.stale
        ? el('span', { class: 'rolebar-state is-stale', text: '要更新' })
        : (role === 'output' && ((def.medium === 'image' && node.image) || (def.medium === 'text' && node.output?.trim())))
          ? el('span', { class: 'rolebar-state is-done', text: '出力済' })
          : null,
    ]);

    const head = el('div', { class: 'sg-node-head' }, [
      el('span', {
        class: 'node-ico-badge',
        style: `background:${def.color}18;color:${def.color};`,
      }, [iconSvg(nodeIconName(node.type), 14)]),
      el('span', { class: 'node-title', text: node.label }),
    ]);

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

    const nodeBody = el('div', { class: 'sg-node-body' });

    const stateRow = el('div', { class: 'sg-node-state' });
    if (isRunning) stateRow.append(el('span', { class: 'status-badge status-stale', text: '生成中' }));
    else if (node.stale) stateRow.append(el('span', { class: 'status-badge status-stale', text: '上流変更あり・要更新' }));
    else if (def.medium === 'pattern' || def.medium === 'data') {
      // 上部の役割帯で明示済み
    } else if (def.medium === 'ref') {
      const ed = project.editions.find((e) => e.id === node.params?.editionId);
      stateRow.append(el('span', { class: `status-badge ${ed ? 'status-ready' : 'status-empty'}`, text: ed ? `v${ed.number} 接続済` : '未選択' }));
    } else if ((def.medium === 'image' && node.image) || (def.medium === 'text' && node.output?.trim())) {
      const diag = parseDiagnosisVerdicts(node.type, node.output);
      if (diag.pills.length) {
        for (const p of diag.pills) {
          stateRow.append(
            el('span', {
              class: `status-badge ${p.status === 'ok' ? 'status-ready' : 'status-stale'}`,
              text: `${p.label}：${p.status === 'ok' ? '合格' : '要修正'}`,
            }),
          );
        }
      }
    } else {
      stateRow.append(el('span', { class: 'status-badge status-empty', text: '未生成' }));
    }
    if (stateRow.childNodes.length) nodeBody.append(stateRow);

    if (def.medium === 'image' && node.image) {
      nodeBody.append(el('img', { class: 'sg-node-thumb', src: node.image, alt: node.label }));
    } else if (def.medium === 'text' && node.output?.trim()) {
      nodeBody.append(el('div', { class: 'sg-node-snippet', text: extractCardSummary(node.type, node.output) }));
    } else if (def.medium === 'pattern') {
      const summary = node.params.problem || node.params.treasure || node.params.surfaceReading || node.params.curveShape || node.params.dilemmaA || node.params.beyondPattern || node.params.whyCantJustAsk || node.params.pacingCurve || '';
      if (summary) nodeBody.append(el('div', { class: 'sg-node-snippet', text: summary }));
    }

    if (isRichOutput && node.output?.trim() && actions.openRichOutput) {
      nodeBody.append(
        el('button', {
          type: 'button',
          class: 'sg-node-expand-btn',
          onClick: (ev) => {
            ev.stopPropagation();
            actions.selectNode(node.id);
            actions.openRichOutput(node);
          },
        }, [iconSvg('eye', 12), '大きく見る ↗']),
      );
    }

    const portsRow = el('div', { class: 'sg-node-ports' });
    const inCol = el('div', { class: 'port-col in' });
    const outCol = el('div', { class: 'port-col out' });
    if (def.inputs?.length) inCol.append(el('span', { class: 'port-col-head', text: 'IN' }));
    if (def.outputs?.length) outCol.append(el('span', { class: 'port-col-head', text: 'OUT' }));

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
    card.append(rolebar, head, nodeBody);
    nodesLayer.append(card);
  }

  wrap.addEventListener('pointerdown', (ev) => {
    if (ev.target !== wrap && ev.target !== plane && ev.target !== nodesLayer && ev.target !== wiresSvg) return;
    wrap.classList.add('is-panning');
    const sx = ev.clientX;
    const sy = ev.clientY;
    const ox = view.x;
    const oy = view.y;
    const onMove = (me) => {
      view.x = ox + (me.clientX - sx);
      view.y = oy + (me.clientY - sy);
      applyTransform();
    };
    const onUp = () => {
      wrap.classList.remove('is-panning');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  wrap.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const delta = ev.deltaY < 0 ? 0.08 : -0.08;
    view.scale = Math.min(1.5, Math.max(0.4, view.scale + delta));
    applyTransform();
  }, { passive: false });

  const inspector = el('aside', { class: 'inspector' });
  renderInspector(inspector, state, actions);

  body.append(wrap, inspector);
  container.append(body);

  requestAnimationFrame(drawWires);
}
