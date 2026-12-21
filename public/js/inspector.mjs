// 右インスペクター（視線順最適化：生成ノードは「要更新ボタン→結果→設定→実行」、入力は「プリセット→パラメータ」）
import { el, renderMarkdownSimple } from './api.mjs';
import { iconSvg, nodeIconName, stripLeadingEmoji } from './icons.mjs';
import { NODE_TYPES } from '/shared/node-registry.mjs';
import { parseDiagnosisVerdicts } from '/shared/story-patterns.mjs';
import { compileNodeExecution, markDownstreamStale, disconnectEdge } from '/shared/graph-engine.mjs';
import { openLightbox, openPromptPreviewModal } from './dialogs.mjs';

export function renderInspector(container, state, actions) {
  const project = state.activeProject;
  const board = project.boards[state.activeBoard];
  const node = board.nodes.find((n) => n.id === state.selectedNodeId) || board.nodes[0];
  if (!node) {
    container.replaceChildren(el('div', { class: 'inspector-body' }, [el('p', { text: 'ノードを選択してください。', style: 'color:var(--sg-muted);' })]));
    return;
  }
  const def = NODE_TYPES[node.type];
  if (!def) return;
  const isGenerator = def.medium === 'text' || def.medium === 'image';

  const inspRole = def.category === 'input'
    ? { cls: 'is-input', label: '✎ あなたが入力・編集する欄', sub: 'ここに書いた内容が下流のAI出力に反映されます' }
    : def.category === 'bridge'
      ? { cls: 'is-bridge', label: '⇄ 他ボードから取込', sub: '別ボードで保存した版をここへ接続します' }
      : def.category === 'pattern'
        ? { cls: 'is-pattern', label: '★ 面白さのルールを選ぶ欄', sub: 'プリセット切替や調整で下流の展開が変わります' }
        : def.medium === 'image'
          ? { cls: 'is-image-output', label: '✦ AIが自動生成する画像出力', sub: '読み取り専用（手元の画像をドロップで差替可）' }
          : { cls: 'is-output', label: '✦ AIが自動生成する出力（読み取り専用）', sub: 'あなたが直接書く欄ではありません。「実行」で更新されます' };

  const head = el('div', { class: 'inspector-head' }, [
    el('div', { class: `insp-role-banner ${inspRole.cls}` }, [
      el('strong', { text: inspRole.label }),
      el('span', { text: inspRole.sub }),
    ]),
    el('h2', {}, [
      el('span', { style: `display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:${def.color}18;color:${def.color};` }, [
        iconSvg(nodeIconName(node.type), 14),
      ]),
      el('span', { text: node.label }),
    ]),
    el('p', { text: def.desc }),
  ]);

  const body = el('div', { class: 'inspector-body' });

  const makeRunControls = (prominent = false) => el('section', { class: 'insp-section' }, [
    el('button', {
      type: 'button',
      class: `btn ${node.stale ? 'btn-orange' : prominent ? 'btn-red' : ''}`,
      style: 'inline-size:100%;',
      disabled: state.busy,
      onClick: () => actions.runNode(state.activeBoard, node.id),
    }, [
      iconSvg(node.stale ? 'refresh' : 'play', 14),
      state.runningNodeId === node.id ? '生成中…' : node.stale ? '変更を反映して再生成' : 'このノードを実行',
    ]),
    el('div', { class: 'insp-link-row' }, [
      el('button', {
        type: 'button',
        class: 'text-link',
        style: 'font-size:12px;',
        onClick: () => {
          try {
            const compiled = compileNodeExecution(project, state.activeBoard, node.id);
            openPromptPreviewModal(node.label, compiled.prompt, (manualText) => {
              node.output = manualText;
              node.origin = '手動貼付';
              node.stale = false;
              markDownstreamStale(board, node.id, false);
              actions.markDirty();
              actions.toast('結果をノードに反映しました');
              actions.rerender();
            });
          } catch (err) {
            actions.toast(err.message, true);
          }
        },
      }, [iconSvg('search', 13), 'プロンプトを確認']),
      def.medium === 'image'
        ? el('button', {
            type: 'button',
            class: 'text-link',
            style: 'font-size:12px;',
            onClick: async () => {
              try {
                const compiled = compileNodeExecution(project, state.activeBoard, node.id);
                await navigator.clipboard?.writeText(compiled.prompt);
                actions.toast('画像生成プロンプトをコピーしました');
              } catch (err) {
                actions.toast(err.message || 'コピーできませんでした', true);
              }
            },
          }, [iconSvg('copy', 13), '画像プロンプトをコピー'])
        : null,
    ]),
  ]);

  const applyImageFile = (file) => {
    if (!file || !String(file.type || '').startsWith('image/')) {
      actions.toast('画像ファイルを選択してください', true);
      return;
    }
    const finish = (dataUrl) => {
      node.image = dataUrl;
      node.origin = '画像取込';
      node.stale = false;
      if (!node.output?.trim()) node.output = `取り込んだ画像: ${file.name || 'image'}`;
      markDownstreamStale(board, node.id, false);
      actions.markDirty();
      actions.toast(`「${node.label}」に画像を取り込みました`);
      actions.rerender();
    };
    const reader = new FileReader();
    reader.onerror = () => actions.toast('画像を読み込めませんでした', true);
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml' || file.size < 450 * 1024) {
        finish(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => finish(rawUrl);
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return finish(rawUrl);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        finish(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const makeOutputSection = () => {
    const outSec = el('section', { class: 'insp-section ai-output-sheet' }, [
      el('div', { class: 'ai-output-head' }, [
        el('div', {}, [
          el('h3', { text: 'AI出力（自動生成・編集不要）' }),
          node.origin ? el('small', { text: `生成元：${node.origin}` }) : null,
        ]),
        def.medium === 'text' && node.output?.trim() && actions.openRichOutput
          ? el('button', {
              type: 'button',
              class: 'btn btn-sm btn-dark',
              onClick: () => actions.openRichOutput(node),
            }, [iconSvg('eye', 13), '大きく開いて確認 ↗'])
          : null,
      ]),
    ]);
    if (def.medium === 'image') {
      const fileInput = el('input', {
        type: 'file',
        accept: 'image/*',
        style: 'display:none;',
      });
      fileInput.addEventListener('change', () => {
        const f = fileInput.files?.[0];
        if (f) applyImageFile(f);
        fileInput.value = '';
      });

      const dropZone = el('div', { class: 'image-drop-zone' });
      if (node.image) {
        dropZone.append(
          el('img', {
            class: 'output-image-preview',
            src: node.image,
            alt: node.label,
            onClick: () => openLightbox(node.image, `${project.title}｜${node.label}`, node.output || ''),
          }),
        );
      } else {
        dropZone.append(el('p', { class: 'image-drop-hint', text: 'ここへ画像をドラッグ＆ドロップ' }));
      }
      dropZone.append(
        fileInput,
        el('button', {
          type: 'button',
          class: 'btn btn-sm',
          style: 'inline-size:100%;',
          onClick: () => fileInput.click(),
        }, [iconSvg('upload', 13), '画像を取り込む（ドロップ可）']),
      );
      dropZone.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        dropZone.classList.add('is-dragover');
      });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragover'));
      dropZone.addEventListener('drop', (ev) => {
        ev.preventDefault();
        dropZone.classList.remove('is-dragover');
        const f = ev.dataTransfer?.files?.[0];
        if (f) applyImageFile(f);
      });
      outSec.append(dropZone);
    } else if (node.image) {
      outSec.append(
        el('img', {
          class: 'output-image-preview',
          src: node.image,
          alt: node.label,
          onClick: () => openLightbox(node.image, `${project.title}｜${node.label}`, node.output || ''),
        }),
      );
    }
    if (node.output?.trim()) {
      const diag = parseDiagnosisVerdicts(node.type, node.output);
      if (diag.pills.length) {
        const strip = el('div', { class: 'verdict-strip' });
        for (const p of diag.pills) {
          strip.append(
            el('div', { class: `verdict-pill is-${p.status}` }, [
              el('small', { text: p.fullLabel }),
              el('strong', { text: p.status === 'ok' ? '合格' : '要修正' }),
            ]),
          );
        }
        if (diag.nextAction) {
          strip.append(el('p', { class: 'verdict-note', text: diag.nextAction }));
        }
        const actionRow = el('div', { class: 'verdict-actions' });
        if (node.type === 'blueprint-critic') {
          if (diag.spineNeedsFix) {
            actionRow.append(
              el('button', {
                type: 'button',
                class: 'btn btn-sm btn-orange',
                disabled: state.busy,
                style: 'inline-size:100%;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, [iconSvg('refresh', 13), '因果の背骨から作り直す（根本再構築）']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, ['構成だけ直す', iconSvg('arrowRight', 13)]),
            );
          } else {
            actionRow.append(
              el('button', {
                type: 'button',
                class: diag.plotNeedsFix ? 'btn btn-sm btn-orange' : 'text-link',
                disabled: state.busy,
                style: diag.plotNeedsFix ? 'inline-size:100%;' : 'font-size:12px;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, [iconSvg('refresh', 13), '指摘を構成へ反映して再生成']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, ['因果の背骨から練り直す', iconSvg('arrowRight', 13)]),
            );
          }
        } else if (node.type === 'story-critic-feedback') {
          if (diag.spineNeedsFix) {
            actionRow.append(
              el('button', {
                type: 'button',
                class: 'btn btn-sm btn-orange',
                disabled: state.busy,
                style: 'inline-size:100%;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, [iconSvg('refresh', 13), '因果の背骨から作り直す（根本再構築）']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, ['構成だけ直す', iconSvg('arrowRight', 13)]),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'draft'),
              }, ['表現だけ直す', iconSvg('arrowRight', 13)]),
            );
          } else if (diag.plotNeedsFix) {
            actionRow.append(
              el('button', {
                type: 'button',
                class: 'btn btn-sm btn-orange',
                disabled: state.busy,
                style: 'inline-size:100%;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, [iconSvg('refresh', 13), '構成から改修して再執筆']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, ['因果の背骨から直す', iconSvg('arrowRight', 13)]),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'draft'),
              }, ['表現だけ直す', iconSvg('arrowRight', 13)]),
            );
          } else if (diag.proseNeedsFix) {
            actionRow.append(
              el('button', {
                type: 'button',
                class: 'btn btn-sm btn-orange',
                disabled: state.busy,
                style: 'inline-size:100%;',
                onClick: () => actions.applyRevision(node.id, 'draft'),
              }, [iconSvg('refresh', 13), '言葉の綴り方だけ改修して再執筆']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, ['構成から直す', iconSvg('arrowRight', 13)]),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;justify-self:start;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, ['因果の背骨から直す', iconSvg('arrowRight', 13)]),
            );
          } else {
            actionRow.append(
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;',
                onClick: () => actions.applyRevision(node.id, 'spine'),
              }, ['因果の背骨から練り直す']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;',
                onClick: () => actions.applyRevision(node.id, 'blueprint'),
              }, ['構成メモを足して練り直す']),
              el('button', {
                type: 'button',
                class: 'text-link',
                disabled: state.busy,
                style: 'font-size:12px;',
                onClick: () => actions.applyRevision(node.id, 'draft'),
              }, ['言葉の綴り方をさらに磨く']),
            );
          }
        }
        if (actionRow.childNodes.length) strip.append(actionRow);
        outSec.append(strip);
      }
      const prev = el('div', { class: 'output-preview' });
      prev.append(renderMarkdownSimple(node.output));
      outSec.append(prev);
    } else {
      outSec.append(el('p', { text: 'まだ結果がありません。', style: 'margin:0;font-size:12px;color:var(--sg-subtle);' }));
    }
    return outSec;
  };

  // 入力・仕掛け・取込ノードは「この入力が効く先 →」を表示
  if (!isGenerator) {
    const outEdges = board.edges.filter((e) => e.fromNode === node.id);
    const targets = [...new Map(outEdges.map((e) => [e.toNode, board.nodes.find((n) => n.id === e.toNode)])).values()].filter(Boolean);
    if (targets.length) {
      const chipsWrap = el('div', { class: 'insp-downstream' });
      for (const t of targets) {
        chipsWrap.append(
          el('button', {
            type: 'button',
            class: 'insp-downstream-chip',
            text: `→ ${t.label}`,
            onClick: () => actions.selectNode(t.id),
          }),
        );
      }
      body.append(el('section', { class: 'insp-section' }, [el('h3', { text: 'この入力が効く先' }), chipsWrap]));
    }
  }

  // 生成ノードで要更新のときだけ、最上部に再生成アクションを置く
  if (isGenerator && node.stale) {
    body.append(makeRunControls(true));
  }
  // 生成ノードはまず結果を見せる（入力欄と出力欄を完全に分離）
  if (isGenerator) {
    body.append(makeOutputSection());
  }

  // プリセットチップ
  if (def.presets?.length) {
    const chips = el('div', { class: 'preset-chips' });
    for (const p of def.presets) {
      chips.append(
        el('button', {
          type: 'button',
          class: `preset-chip${node.presetId === p.id ? ' is-active' : ''}`,
          text: stripLeadingEmoji(p.label),
          onClick: () => {
            node.presetId = p.id;
            node.params = { ...node.params, ...structuredClone(p.params) };
            if (node.type === 'scenario-seed') {
              project.title = node.params.title || project.title;
              project.tagline = node.params.logline || project.tagline;
            }
            const cnt = markDownstreamStale(board, node.id, false);
            actions.markDirty();
            actions.toast(`「${stripLeadingEmoji(p.label)}」を適用しました${cnt ? `（要更新 ${cnt}件）` : ''}`);
            actions.rerender();
          },
        }),
      );
    }
    body.append(el('section', { class: 'insp-section' }, [el('h3', { text: 'プリセット' }), chips]));
  }

  // パラメータ設定（AI出力ノードでは任意オプションとして折りたたみ、入力欄との混同を防ぐ）
  const form = isGenerator
    ? el('details', { class: 'insp-details' }, [el('summary', { text: '生成オプション（任意・必要なときだけ調整）' })])
    : el('section', { class: 'insp-section' }, [el('h3', { text: 'あなたの入力パラメータ' })]);
  const formFieldsHost = el('div', { style: 'display:grid;gap:10px;' });
  const touchParam = (key, value) => {
    node.params = node.params || {};
    node.params[key] = value;
    if (node.type === 'scenario-seed' && key === 'title') project.title = value || project.title;
    if (node.type === 'scenario-seed' && key === 'logline') project.tagline = value;
    markDownstreamStale(board, node.id, isGenerator);
    actions.markDirty();
  };

  for (const field of def.fields || []) {
    const val = node.params?.[field.key];
    const group = el('label', { class: 'field-group' }, [el('span', { text: field.label })]);

    if (field.kind === 'text') {
      const inp = el('input', { type: 'text', value: val || '', placeholder: field.placeholder || '' });
      inp.addEventListener('input', () => touchParam(field.key, inp.value));
      group.append(inp);
    } else if (field.kind === 'textarea') {
      const ta = el('textarea', { rows: field.rows || 2, placeholder: field.placeholder || '' });
      ta.value = val || '';
      ta.addEventListener('input', () => touchParam(field.key, ta.value));
      group.append(ta);
    } else if (field.kind === 'select') {
      const sel = el('select');
      let activeDesc = '';
      for (const optItem of field.options || []) {
        const oVal = typeof optItem === 'string' ? optItem : optItem.id;
        const oLabel = typeof optItem === 'string' ? optItem : optItem.label;
        const oDesc = typeof optItem === 'object' ? optItem.desc || '' : '';
        const opt = el('option', { value: oVal, text: oLabel });
        if (val === oVal) {
          opt.selected = true;
          activeDesc = oDesc;
        }
        sel.append(opt);
      }
      sel.addEventListener('change', () => {
        touchParam(field.key, sel.value);
        actions.rerender();
      });
      group.append(sel);
      if (activeDesc) {
        group.append(el('small', { class: 'field-hint', text: activeDesc }));
      }
    } else if (field.kind === 'range') {
      const row = el('div', { style: 'display:flex;align-items:center;gap:10px;' });
      const badge = el('strong', { text: `${val ?? 3} / ${field.max}`, style: 'font-variant-numeric:tabular-nums;' });
      const rng = el('input', { type: 'range', min: field.min, max: field.max, value: val ?? 3, style: 'flex:1;accent-color:var(--sg-red);' });
      rng.addEventListener('input', () => {
        badge.textContent = `${rng.value} / ${field.max}`;
        touchParam(field.key, Number(rng.value));
      });
      row.append(rng, badge);
      group.append(row);
    } else if (field.kind === 'toggle') {
      const wrap = el('span', { style: 'display:inline-flex;align-items:center;gap:8px;font-weight:600;' });
      const cb = el('input', { type: 'checkbox', style: 'accent-color:var(--sg-red);' });
      cb.checked = Boolean(val);
      cb.addEventListener('change', () => {
        touchParam(field.key, cb.checked);
        actions.rerender();
      });
      wrap.append(cb, el('span', { text: cb.checked ? '有効' : '無効' }));
      group.append(wrap);
    } else if (field.kind === 'multi-chip') {
      const list = Array.isArray(val) ? [...val] : [];
      const grid = el('div', { class: 'multi-chip-grid' });
      for (const item of field.options || []) {
        const active = list.includes(item.id);
        grid.append(
          el('button', {
            type: 'button',
            class: 'multi-chip',
            'aria-pressed': String(active),
            title: item.effect || item.how || '',
            text: item.name || item.label,
            onClick: () => {
              const curr = new Set(Array.isArray(node.params?.[field.key]) ? node.params[field.key] : []);
              if (curr.has(item.id)) curr.delete(item.id);
              else curr.add(item.id);
              touchParam(field.key, [...curr]);
              actions.rerender();
            },
          }),
        );
      }
      group.append(grid);
    } else if (field.kind === 'edition-select') {
      const editions = project.editions.filter((e) => e.kind === field.editionKind);
      const sel = el('select');
      sel.append(el('option', { value: '', text: '未選択' }));
      for (const ed of editions) {
        const opt = el('option', { value: ed.id, text: `v${ed.number}：${ed.title}` });
        if (val === ed.id) opt.selected = true;
        sel.append(opt);
      }
      sel.addEventListener('change', () => {
        touchParam(field.key, sel.value);
        markDownstreamStale(board, node.id, false);
        actions.rerender();
      });
      group.append(sel);
    }
    formFieldsHost.append(group);
  }
  form.append(formFieldsHost);
  body.append(form);

  // 通常時の実行ボタン（結果・設定を確認した下段に配置）
  if (isGenerator && !node.stale) {
    body.append(makeRunControls(!node.output?.trim() && !node.image));
  }

  // 配線・削除は折りたたみ
  const inEdges = board.edges.filter((e) => e.toNode === node.id);
  const canDelete = !['scenario-seed', 'char-seed', 'world-seed'].includes(node.type);
  const advanced = el('details', { class: 'insp-details' }, [
    el('summary', { text: `配線と管理 (${inEdges.length})` }),
  ]);
  const advBody = el('div', { style: 'display:grid;gap:8px;' });
  if (inEdges.length) {
    const list = el('div', { class: 'wire-list' });
    for (const e of inEdges) {
      const src = board.nodes.find((n) => n.id === e.fromNode);
      list.append(
        el('div', { class: 'wire-row' }, [
          el('span', { text: `← ${src?.label || e.fromNode}` }),
          el('button', {
            type: 'button',
            class: 'text-link is-danger',
            style: 'font-size:12px;',
            text: '外す',
            onClick: () => {
              disconnectEdge(board, e.id);
              actions.markDirty();
              actions.rerender();
            },
          }),
        ]),
      );
    }
    advBody.append(list);
  } else {
    advBody.append(el('p', { text: '上流からの接続はありません。', style: 'margin:0;font-size:12px;color:var(--sg-subtle);' }));
  }
  if (canDelete) {
    advBody.append(
      el('button', {
        type: 'button',
        class: 'text-link is-danger',
        style: 'justify-self:start;font-size:12.5px;',
        onClick: () => actions.deleteNode(state.activeBoard, node.id),
      }, [iconSvg('trash', 13), 'このノードを削除']),
    );
  }
  advanced.append(advBody);
  body.append(advanced);

  container.replaceChildren(head, body);
}
