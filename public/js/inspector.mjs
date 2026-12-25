// 右側インスペクター：ユーザーストーリーに合わせて「しくみを見る（読み取り専用）」と「編集する（操作）」を完全分離

import { el, renderMarkdownSimple, artUrl } from './api.mjs';
import { iconSvg, nodeIconName, stripLeadingEmoji } from './icons.mjs';
import { NODE_TYPES } from '/shared/node-registry.mjs';
import { parseDiagnosisVerdicts, ART_STYLE_CATEGORIES, ART_STYLES } from '/shared/story-patterns.mjs';
import { compileNodeExecution, markDownstreamStale, disconnectEdge } from '/shared/graph-engine.mjs';
import { openLightbox, openPromptPreviewModal } from './dialogs.mjs';

function formatFieldDisplayValue(field, rawValue, project) {
  if (rawValue === undefined || rawValue === null || rawValue === '') return '';
  if (field.kind === 'toggle') return rawValue ? '有効' : '無効';
  if (field.kind === 'range') return `${rawValue} / ${field.max}`;
  if (field.kind === 'edition-select') {
    const ed = project.editions.find((e) => e.id === rawValue);
    return ed ? `v${ed.number}：${ed.title}` : '';
  }
  if (field.kind === 'multi-chip' && Array.isArray(rawValue)) {
    return rawValue
      .map((id) => field.options?.find((o) => o.id === id)?.name || field.options?.find((o) => o.id === id)?.label || id)
      .join('・');
  }
  if (field.kind === 'select' && Array.isArray(field.options)) {
    const found = field.options.find((o) => typeof o === 'object' && o.id === rawValue);
    if (found) return found.label;
  }
  return String(rawValue);
}

function renderConnectionsSection(board, node, actions) {
  const inNodes = [...new Map(
    board.edges
      .filter((e) => e.toNode === node.id)
      .map((e) => [e.fromNode, board.nodes.find((n) => n.id === e.fromNode)]),
  ).values()].filter(Boolean);
  const outNodes = [...new Map(
    board.edges
      .filter((e) => e.fromNode === node.id)
      .map((e) => [e.toNode, board.nodes.find((n) => n.id === e.toNode)]),
  ).values()].filter(Boolean);

  if (!inNodes.length && !outNodes.length) return null;

  const sec = el('section', { class: 'insp-section' }, [el('h3', { text: 'このノードのつながり' })]);
  if (inNodes.length) {
    sec.append(
      el('div', { class: 'conn-group' }, [
        el('small', { text: `受け取っている入力（${inNodes.length}）` }),
        el('div', { class: 'insp-downstream' }, inNodes.map((n) =>
          el('button', {
            type: 'button',
            class: 'insp-downstream-chip',
            text: `← ${n.label}`,
            onClick: () => actions.selectNode(n.id),
          }),
        )),
      ]),
    );
  }
  if (outNodes.length) {
    sec.append(
      el('div', { class: 'conn-group' }, [
        el('small', { text: `渡している出力先（${outNodes.length}）` }),
        el('div', { class: 'insp-downstream' }, outNodes.map((n) =>
          el('button', {
            type: 'button',
            class: 'insp-downstream-chip is-out',
            text: `${n.label} →`,
            onClick: () => actions.selectNode(n.id),
          }),
        )),
      ]),
    );
  }
  return sec;
}

export function renderInspector(container, state, actions) {
  const project = state.activeProject;
  const board = project.boards[state.activeBoard];
  const node = board.nodes.find((n) => n.id === state.selectedNodeId) || board.nodes[0];
  if (!node) {
    container.replaceChildren(
      el('div', { class: 'inspector-body' }, [
        el('p', { text: 'ノードを選択してください。', style: 'color:var(--sg-muted);' }),
      ]),
    );
    return;
  }

  const def = NODE_TYPES[node.type];
  if (!def) return;
  const isGenerator = def.medium === 'text' || def.medium === 'image';
  const isViewMode = state.studioMode !== 'edit';

  const groupMeta = isGenerator
    ? { cls: def.medium === 'image' ? 'is-image-output' : 'is-output', label: 'AIがつくる（出力）', sub: isViewMode ? '生成された結果を確認できます' : '自動生成されます。必要なら下から再実行できます' }
    : { cls: def.category === 'pattern' ? 'is-pattern' : def.category === 'bridge' ? 'is-bridge' : 'is-input', label: 'あなたが決める（入力）', sub: isViewMode ? 'ここに入れた設定が右側のAI出力へ効いています' : 'この内容を編集すると下流が要更新になります' };

  const head = el('div', { class: 'inspector-head' }, [
    el('span', { class: `insp-group-tag ${groupMeta.cls}`, text: groupMeta.label }),
    el('h2', {}, [
      el('span', { style: `display:grid;place-items:center;width:24px;height:24px;border-radius:7px;background:${def.color}18;color:${def.color};` }, [
        iconSvg(nodeIconName(node.type), 14),
      ]),
      el('span', { text: node.label }),
    ]),
    el('p', { text: groupMeta.sub }),
  ]);

  const body = el('div', { class: 'inspector-body' });

  // ===== 共通：AI出力シート =====
  const makeVerdictStrip = (allowRevision) => {
    const diag = parseDiagnosisVerdicts(node.type, node.output || '');
    if (!diag.pills.length) return null;
    const strip = el('div', { class: 'verdict-strip' });
    for (const p of diag.pills) {
      strip.append(
        el('div', { class: `verdict-pill is-${p.status}` }, [
          el('small', { text: p.fullLabel }),
          el('strong', { text: p.status === 'ok' ? '合格' : '要修正' }),
        ]),
      );
    }
    if (diag.nextAction) strip.append(el('p', { class: 'verdict-note', text: diag.nextAction }));

    if (allowRevision && (node.type === 'blueprint-critic' || node.type === 'story-critic-feedback')) {
      const actionRow = el('div', { class: 'verdict-actions' });
      const items = node.type === 'blueprint-critic'
        ? [
            { kind: 'spine', label: '因果設計から作り直す', primary: diag.spineNeedsFix },
            { kind: 'blueprint', label: 'プロットから見直す', primary: !diag.spineNeedsFix && diag.plotNeedsFix },
          ]
        : [
            { kind: 'spine', label: '因果設計から作り直す', primary: diag.spineNeedsFix },
            { kind: 'blueprint', label: 'プロットから見直す', primary: !diag.spineNeedsFix && diag.plotNeedsFix },
            { kind: 'draft', label: '表現だけ磨く', primary: !diag.spineNeedsFix && !diag.plotNeedsFix && diag.proseNeedsFix },
          ];
      for (const it of items) {
        actionRow.append(
          el('button', {
            type: 'button',
            class: it.primary ? 'btn btn-sm btn-orange' : 'text-link',
            disabled: state.busy,
            style: it.primary ? 'inline-size:100%;' : 'font-size:12px;',
            onClick: () => actions.applyRevision(node.id, it.kind),
          }, [it.primary ? iconSvg('refresh', 13) : null, it.label]),
        );
      }
      strip.append(actionRow);
    }
    return strip;
  };

  // ==========================================================
  // 確認モード（しくみを見る）：入力フォームゼロ、読む＆辿るだけ
  // ==========================================================
  if (isViewMode) {
    if (isGenerator) {
      const sheet = el('section', { class: 'insp-section ai-output-sheet' }, [
        el('div', { class: 'ai-output-head' }, [
          el('h3', { text: 'できあがった内容' }),
          def.medium === 'text' && node.output?.trim() && actions.openRichOutput
            ? el('button', {
                type: 'button',
                class: 'btn btn-sm btn-dark',
                onClick: () => actions.openRichOutput(node),
              }, [iconSvg('eye', 13), '大きく見る ↗'])
            : null,
        ]),
      ]);
      if (node.image) {
        sheet.append(
          el('img', {
            class: 'output-image-preview',
            src: artUrl(node.image),
            alt: node.label,
            onClick: () => openLightbox(artUrl(node.image), `${project.title}｜${node.label}`, node.output || ''),
          }),
        );
      }
      if (node.output?.trim()) {
        const strip = makeVerdictStrip(false);
        if (strip) sheet.append(strip);
        const prev = el('div', { class: 'output-preview' });
        prev.append(renderMarkdownSimple(node.output));
        sheet.append(prev);
      } else {
        sheet.append(el('p', { text: 'まだ生成されていません。', style: 'margin:0;font-size:12.5px;color:var(--sg-subtle);' }));
      }
      body.append(sheet);
    } else {
      // 入力／仕掛け／取込：読み取り専用のキー・バリュー表示（<input>/<textarea>なし！）
      const kvSec = el('section', { class: 'insp-section' }, [el('h3', { text: '設定されている内容' })]);
      const activeStyle = (node.type === 'char-pattern-artdir' || node.type === 'world-pattern-artdir')
        ? ART_STYLES.find((a) => a.id === node.params?.artMovement)
        : null;
      if (activeStyle?.sampleImage) {
        kvSec.append(
          el('figure', { style: 'margin:0 0 10px;display:grid;gap:4px;' }, [
            el('img', {
              class: 'output-image-preview',
              src: artUrl(activeStyle.sampleImage),
              alt: `${activeStyle.label}のサンプル`,
              onClick: () => openLightbox(artUrl(activeStyle.sampleImage), activeStyle.label, activeStyle.desc),
            }),
            el('figcaption', { text: `画風サンプル：${activeStyle.label}${activeStyle.bestFor ? `（合う物語：${activeStyle.bestFor}）` : ''}`, style: 'font-size:11.5px;color:var(--sg-muted);' }),
          ]),
        );
      }
      if (def.allowImageAttachment && node.image) {
        kvSec.append(
          el('figure', { style: 'margin:0 0 10px;display:grid;gap:4px;' }, [
            el('img', {
              class: 'output-image-preview',
              src: artUrl(node.image),
              alt: `${node.label}の参考画像`,
              onClick: () => openLightbox(artUrl(node.image), `${node.label}｜参考画像`, ''),
            }),
            el('figcaption', { text: '添付された参考画像', style: 'font-size:11.5px;color:var(--sg-muted);' }),
          ]),
        );
      }
      const kvList = el('dl', { class: 'kv-preview-list' });
      for (const field of def.fields || []) {
        const display = formatFieldDisplayValue(field, node.params?.[field.key], project);
        if (!display) continue;
        kvList.append(
          el('div', { class: 'kv-row' }, [
            el('dt', { text: field.label }),
            el('dd', { text: display }),
          ]),
        );
      }
      if (kvList.childNodes.length) {
        kvSec.append(kvList);
      } else {
        kvSec.append(el('p', { text: '設定値はまだ空です。', style: 'margin:0;font-size:12.5px;color:var(--sg-subtle);' }));
      }
      body.append(kvSec);
    }

    const connSec = renderConnectionsSection(board, node, actions);
    if (connSec) body.append(connSec);

    body.append(
      el('div', { style: 'padding-top:4px;' }, [
        el('button', {
          type: 'button',
          class: 'text-link',
          style: 'font-size:12.5px;color:var(--sg-blue-text);',
          onClick: () => actions.setStudioMode('edit'),
        }, ['編集モードで中身を変更する', iconSvg('arrowRight', 13)]),
      ]),
    );

    container.replaceChildren(head, body);
    return;
  }

  // ==========================================================
  // 編集モード（編集する）：入力フォームとAI出力を分離して操作
  // ==========================================================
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

  if (isGenerator) {
    if (node.stale) body.append(makeRunControls(true));

    const outSec = el('section', { class: 'insp-section ai-output-sheet' }, [
      el('div', { class: 'ai-output-head' }, [
        el('div', {}, [
          el('h3', { text: 'AI出力（自動生成）' }),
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
      const fileInput = el('input', { type: 'file', accept: 'image/*', style: 'display:none;' });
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
            src: artUrl(node.image),
            alt: node.label,
            onClick: () => openLightbox(artUrl(node.image), `${project.title}｜${node.label}`, node.output || ''),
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
      dropZone.addEventListener('dragover', (ev) => { ev.preventDefault(); dropZone.classList.add('is-dragover'); });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragover'));
      dropZone.addEventListener('drop', (ev) => {
        ev.preventDefault();
        dropZone.classList.remove('is-dragover');
        const f = ev.dataTransfer?.files?.[0];
        if (f) applyImageFile(f);
      });
      outSec.append(dropZone);
    }

    if (node.output?.trim()) {
      const strip = makeVerdictStrip(true);
      if (strip) outSec.append(strip);
      const prev = el('div', { class: 'output-preview' });
      prev.append(renderMarkdownSimple(node.output));
      outSec.append(prev);
    } else if (def.medium !== 'image') {
      outSec.append(el('p', { text: 'まだ結果がありません。', style: 'margin:0;font-size:12px;color:var(--sg-subtle);' }));
    }
    body.append(outSec);

    if (!node.stale) body.append(makeRunControls(!node.output?.trim() && !node.image));
  }

  // プリセットチップ（入力／仕掛けノード）
  if (!isGenerator && def.presets?.length) {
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

  // パラメータフォーム（AI出力ノードでは任意オプションとして折りたたみ）
  const form = isGenerator
    ? el('details', { class: 'insp-details' }, [el('summary', { text: '生成オプション（任意）' })])
    : el('section', { class: 'insp-section' }, [el('h3', { text: 'あなたの入力' })]);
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
      const hasCategories = (field.options || []).some((o) => typeof o === 'object' && o?.category);
      if (hasCategories) {
        for (const cat of ART_STYLE_CATEGORIES) {
          const items = (field.options || []).filter((o) => typeof o === 'object' && o.category === cat.id);
          if (!items.length) continue;
          const og = el('optgroup', { label: cat.label });
          for (const optItem of items) {
            const opt = el('option', { value: optItem.id, text: optItem.label });
            if (val === optItem.id) { opt.selected = true; activeDesc = optItem.desc || ''; }
            og.append(opt);
          }
          sel.append(og);
        }
      } else {
        for (const optItem of field.options || []) {
          const oVal = typeof optItem === 'string' ? optItem : optItem.id;
          const oLabel = typeof optItem === 'string' ? optItem : optItem.label;
          const oDesc = typeof optItem === 'object' ? optItem.desc || '' : '';
          const opt = el('option', { value: oVal, text: oLabel });
          if (val === oVal) { opt.selected = true; activeDesc = oDesc; }
          sel.append(opt);
        }
      }
      sel.addEventListener('change', () => { touchParam(field.key, sel.value); actions.rerender(); });
      group.append(sel);
      if (activeDesc) group.append(el('small', { class: 'field-hint', text: activeDesc }));
    } else if (field.kind === 'range') {
      const row = el('div', { style: 'display:flex;align-items:center;gap:10px;' });
      const badge = el('strong', { text: `${val ?? 3} / ${field.max}`, style: 'font-variant-numeric:tabular-nums;' });
      const rng = el('input', { type: 'range', min: field.min, max: field.max, value: val ?? 3, style: 'flex:1;accent-color:var(--sg-red);' });
      rng.addEventListener('input', () => { badge.textContent = `${rng.value} / ${field.max}`; touchParam(field.key, Number(rng.value)); });
      row.append(rng, badge);
      group.append(row);
    } else if (field.kind === 'toggle') {
      const wrap = el('span', { style: 'display:inline-flex;align-items:center;gap:8px;font-weight:600;' });
      const cb = el('input', { type: 'checkbox', style: 'accent-color:var(--sg-red);' });
      cb.checked = Boolean(val);
      cb.addEventListener('change', () => { touchParam(field.key, cb.checked); actions.rerender(); });
      wrap.append(cb, el('span', { text: cb.checked ? '有効' : '無効' }));
      group.append(wrap);
    } else if (field.kind === 'multi-chip') {
      const list = Array.isArray(val) ? [...val] : [];
      const grid = el('div', { class: 'multi-chip-grid' });
      for (const item of field.options || []) {
        grid.append(
          el('button', {
            type: 'button',
            class: 'multi-chip',
            'aria-pressed': String(list.includes(item.id)),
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

  // 画風サンプルプレビュー（編集モード）
  const editActiveStyle = (!isGenerator && (node.type === 'char-pattern-artdir' || node.type === 'world-pattern-artdir'))
    ? ART_STYLES.find((a) => a.id === node.params?.artMovement)
    : null;
  if (editActiveStyle?.sampleImage) {
    body.append(
      el('section', { class: 'insp-section' }, [
        el('h3', { text: '選択中の画風サンプル' }),
        el('img', {
          class: 'output-image-preview',
          src: artUrl(editActiveStyle.sampleImage),
          alt: `${editActiveStyle.label}のサンプル`,
          onClick: () => openLightbox(artUrl(editActiveStyle.sampleImage), editActiveStyle.label, editActiveStyle.desc),
        }),
        el('small', { text: editActiveStyle.desc, style: 'font-size:11.5px;color:var(--sg-muted);line-height:1.5;' }),
      ]),
    );
  }

  // 参考画像の添付（案1：標準接続時は添付 UI をロックして期待ズレを防ぐ）
  if (!isGenerator && def.allowImageAttachment) {
    const canUseVisionInput = (state.providerStatus?.mode === 'server')
      || Boolean(state.provider && state.provider !== 'storygraph-ai');
    const refSec = el('section', { class: 'insp-section' }, [el('h3', { text: '参考画像の添付（AI 読み取り用）' })]);

    const applyRefImage = (file) => {
      if (!file || !String(file.type || '').startsWith('image/')) {
        actions.toast('画像ファイルを選択してください', true);
        return;
      }
      const finish = (dataUrl) => {
        node.image = dataUrl;
        markDownstreamStale(board, node.id, false);
        actions.markDirty();
        actions.toast(`「${node.label}」に参考画像を添付しました`);
        actions.rerender();
      };
      const reader = new FileReader();
      reader.onerror = () => actions.toast('画像を読み込めませんでした', true);
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        const img = new Image();
        img.onerror = () => finish(rawUrl);
        img.onload = () => {
          const maxDim = 1024;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) return finish(rawUrl);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          finish(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    };

    if (canUseVisionInput) {
      const refInput = el('input', { type: 'file', accept: 'image/*', style: 'display:none;' });
      refInput.addEventListener('change', () => {
        const f = refInput.files?.[0];
        if (f) applyRefImage(f);
        refInput.value = '';
      });
      const dropZone = el('div', { class: 'image-drop-zone' });
      if (node.image) {
        dropZone.append(
          el('img', {
            class: 'output-image-preview',
            src: artUrl(node.image),
            alt: `${node.label}の参考画像`,
            onClick: () => openLightbox(artUrl(node.image), `${node.label}｜参考画像`, ''),
          }),
        );
      } else {
        dropZone.append(el('p', { class: 'image-drop-hint', text: '色調や雰囲気を伝えたい参考画像をドロップ' }));
      }
      dropZone.append(
        refInput,
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;inline-size:100%;' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-sm',
            style: 'flex:1;',
            onClick: () => refInput.click(),
          }, [iconSvg('upload', 13), node.image ? '参考画像を差し替える' : '参考画像を選ぶ']),
          node.image
            ? el('button', {
                type: 'button',
                class: 'btn btn-sm',
                text: '外す',
                onClick: () => {
                  delete node.image;
                  markDownstreamStale(board, node.id, false);
                  actions.markDirty();
                  actions.toast('参考画像を外しました');
                  actions.rerender();
                },
              })
            : null,
        ]),
      );
      dropZone.addEventListener('dragover', (ev) => { ev.preventDefault(); dropZone.classList.add('is-dragover'); });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragover'));
      dropZone.addEventListener('drop', (ev) => {
        ev.preventDefault();
        dropZone.classList.remove('is-dragover');
        const f = ev.dataTransfer?.files?.[0];
        if (f) applyRefImage(f);
      });
      refSec.append(dropZone);
    } else {
      const lockBox = el('div', {
        style: 'background:var(--sg-surface-soft);border:1px dashed var(--sg-line-strong);border-radius:12px;padding:12px;display:grid;gap:8px;',
      }, [
        el('p', {
          style: 'margin:0;font-size:12.5px;color:var(--sg-muted);line-height:1.55;',
          text: '参考画像の AI 読み取りは、ご自身の API キー接続または PC のローカル MCP で利用できます。',
        }),
      ]);
      if (node.image) {
        lockBox.append(
          el('img', {
            class: 'output-image-preview',
            src: artUrl(node.image),
            alt: `${node.label}の参考画像`,
            onClick: () => openLightbox(artUrl(node.image), `${node.label}｜参考画像`, ''),
          }),
          el('p', {
            style: 'margin:0;font-size:11.5px;color:var(--sg-orange-text);font-weight:700;',
            text: '現在の標準接続では、この参考画像は AI へ送信されません。',
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-sm',
            text: '参考画像を外す',
            onClick: () => {
              delete node.image;
              markDownstreamStale(board, node.id, false);
              actions.markDirty();
              actions.toast('参考画像を外しました');
              actions.rerender();
            },
          }),
        );
      }
      lockBox.append(
        el('button', {
          type: 'button',
          class: 'btn btn-sm',
          style: 'inline-size:100%;',
          onClick: () => actions.openAiSettings?.(),
        }, [iconSvg('lock', 13), 'AI 設定を開く']),
      );
      refSec.append(lockBox);
    }
    body.append(refSec);
  }

  const connSec = renderConnectionsSection(board, node, actions);
  if (connSec) body.append(connSec);

  // 配線管理と削除は折りたたみ
  const inEdges = board.edges.filter((e) => e.toNode === node.id);
  const canDelete = !['scenario-seed', 'char-seed', 'world-seed'].includes(node.type);
  const advanced = el('details', { class: 'insp-details' }, [
    el('summary', { text: `配線の解除と削除 (${inEdges.length})` }),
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
            onClick: () => { disconnectEdge(board, e.id); actions.markDirty(); actions.rerender(); },
          }),
        ]),
      );
    }
    advBody.append(list);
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
