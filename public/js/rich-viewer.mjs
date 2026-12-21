// 重要AI出力（因果設計・仕掛け結束 / プロット S1〜S4 / 審査・診断 / 完成本文）のリッチ拡大ビュー
// innerHTML は使わず el() と renderMarkdownSimple() のみで安全に描画する

import { el, renderMarkdownSimple } from './api.mjs';
import { iconSvg } from './icons.mjs';
import { openModal, closeModal } from './dialogs.mjs';
import { parseDiagnosisVerdicts } from '/shared/story-patterns.mjs';

function splitMarkdownSections(text = '') {
  const lines = String(text).split('\n');
  const intro = [];
  const sections = [];
  let current = null;

  for (const line of lines) {
    if (/^###\s+/.test(line)) {
      if (current) sections.push(current);
      current = { heading: line.replace(/^###\s+/, '').trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      intro.push(line);
    }
  }
  if (current) sections.push(current);
  return {
    intro: intro.join('\n').trim(),
    sections: sections.map((s) => ({ heading: s.heading, body: s.lines.join('\n').trim() })),
  };
}

function buildSynergyFlow(bodyText) {
  const lines = bodyText
    .split('\n')
    .map((l) => l.replace(/^[-*]\s*/, '').replace(/\*{1,2}/g, '').trim())
    .filter(Boolean);
  if (!lines.length) return null;

  const flow = el('div', { class: 'rv-synergy-flow' });
  lines.forEach((line, idx) => {
    const parts = line.split(/\s*[:：→]\s*/);
    const label = parts.length >= 2 ? parts[0].trim() : `要素 ${idx + 1}`;
    const value = parts.length >= 2 ? parts.slice(1).join(' → ').trim() : line;
    const isCore = /核|モチーフ/.test(label);
    flow.append(
      el('div', { class: `rv-synergy-step${isCore ? ' is-core' : ''}` }, [
        el('small', { text: label }),
        el('p', { text: value }),
      ]),
    );
  });
  return flow;
}

function buildSpineView(node) {
  const { intro, sections } = splitMarkdownSections(node.output || '');
  const root = el('div', { class: 'rv-root' });

  root.append(
    el('div', { class: 'rv-banner is-spine' }, [
      el('div', {}, [
        el('small', { text: '✦ AI自動出力 · 読み取り専用' }),
        el('strong', { text: 'プロットを書く前に確定する「設計の土台（因果＋仕掛け結束）」' }),
        el('p', { text: '時系列・既知/未知・物理検算・引き算・全仕掛けの結束マップを1画面で俯瞰できます。' }),
      ]),
    ]),
  );

  if (intro) {
    root.append(el('div', { class: 'rv-intro' }, [renderMarkdownSimple(intro)]));
  }

  // ⑤ 仕掛け結束マップを最上段にフル幅ハイライト
  const synergySec = sections.find((s) => /仕掛け結束|結束マップ/.test(s.heading));
  if (synergySec) {
    root.append(
      el('section', { class: 'rv-card is-synergy' }, [
        el('h3', { text: synergySec.heading }),
        buildSynergyFlow(synergySec.body) || renderMarkdownSimple(synergySec.body),
      ]),
    );
  }

  const grid = el('div', { class: 'rv-grid' });
  for (const sec of sections) {
    if (sec === synergySec) continue;
    const isWide = /既知|未知|時系列|テーブル/.test(sec.heading) || sec.body.includes('|');
    grid.append(
      el('section', { class: `rv-card${isWide ? ' is-span-2' : ''}` }, [
        el('h3', { text: sec.heading }),
        el('div', { class: 'rv-card-body' }, [renderMarkdownSimple(sec.body)]),
      ]),
    );
  }
  if (grid.childNodes.length) root.append(grid);
  return root;
}

function buildBlueprintView(node) {
  const { intro, sections } = splitMarkdownSections(node.output || '');
  const root = el('div', { class: 'rv-root' });

  root.append(
    el('div', { class: 'rv-banner is-blueprint' }, [
      el('div', {}, [
        el('small', { text: '✦ AI自動出力 · 読み取り専用' }),
        el('strong', { text: 'プロット（場面構成ボード）' }),
        el('p', { text: '読者が追う場面ごとの展開・事前共感・手掛かり・反転の流れをカードで並べています。' }),
      ]),
    ]),
  );

  if (intro) {
    root.append(el('div', { class: 'rv-intro' }, [renderMarkdownSimple(intro)]));
  }

  const sceneGrid = el('div', { class: 'rv-scene-grid' });
  sections.forEach((sec, idx) => {
    const match = /^(S\d+)\s*(.*)$/.exec(sec.heading);
    const badge = match ? match[1] : `0${idx + 1}`;
    const title = match ? match[2].trim() || sec.heading : sec.heading;
    const isClimax = /S3|S4|転|結|反転|解放|発見/.test(sec.heading);
    sceneGrid.append(
      el('article', { class: `rv-scene-card${isClimax ? ' is-accent' : ''}` }, [
        el('div', { class: 'rv-scene-head' }, [
          el('span', { class: 'rv-scene-badge', text: badge }),
          el('h3', { text: title }),
        ]),
        el('div', { class: 'rv-card-body' }, [renderMarkdownSimple(sec.body)]),
      ]),
    );
  });
  root.append(sceneGrid);
  return root;
}

function buildCriticView(node, actions) {
  const diag = parseDiagnosisVerdicts(node.type, node.output || '');
  const root = el('div', { class: 'rv-root' });

  root.append(
    el('div', { class: 'rv-banner is-critic' }, [
      el('div', {}, [
        el('small', { text: '✦ AI自動出力 · 3段階切り分け診断' }),
        el('strong', { text: '直す場所を「因果結束 / プロット / 本文表現」で特定' }),
        el('p', { text: diag.nextAction || '各段階の判定を確認し、必要なら1クリックで該当ノードから作り直せます。' }),
      ]),
    ]),
  );

  if (diag.pills.length) {
    const cards = el('div', { class: 'rv-verdict-grid' });
    const kindMap = { spine: 'spine', plot: 'blueprint', prose: 'draft' };
    const btnLabel = {
      spine: '因果設計・結束から作り直す',
      plot: 'プロットから見直す',
      prose: '本文の表現だけ磨く',
    };
    for (const p of diag.pills) {
      const targetKind = kindMap[p.key] || 'draft';
      cards.append(
        el('div', { class: `rv-verdict-card is-${p.status}` }, [
          el('small', { text: p.fullLabel }),
          el('strong', { text: p.status === 'ok' ? '合格' : '要修正' }),
          p.summary ? el('p', { text: p.summary }) : null,
          actions?.applyRevision
            ? el('button', {
                type: 'button',
                class: `btn btn-sm ${p.status === 'warn' ? 'btn-orange' : ''}`,
                style: 'justify-self:start;margin-top:4px;',
                onClick: () => {
                  closeModal();
                  actions.applyRevision(node.id, targetKind);
                },
              }, [iconSvg('refresh', 13), btnLabel[p.key] || '改修する'])
            : null,
        ]),
      );
    }
    root.append(cards);
  }

  root.append(
    el('section', { class: 'rv-card' }, [
      el('h3', { text: '診断レポート全文' }),
      el('div', { class: 'rv-card-body' }, [renderMarkdownSimple(node.output || '')]),
    ]),
  );
  return root;
}

function buildGenericOutputView(node, project, actions) {
  const root = el('div', { class: 'rv-root' });
  const isDraft = node.type === 'scenario-draft';

  root.append(
    el('div', { class: `rv-banner ${isDraft ? 'is-draft' : 'is-generic'}` }, [
      el('div', {}, [
        el('small', { text: '✦ AI自動出力 · 読み取り専用' }),
        el('strong', { text: isDraft ? '完成本文プレビュー' : node.label }),
        el('p', { text: isDraft ? '読者がそのまま読む最終稿です。仕掛けの解説（X-Ray）付きで読むなら作品画面へ移動できます。' : '生成された資料の全文プレビューです。' }),
      ]),
      isDraft && project?.id && actions?.openReader
        ? el('button', {
            type: 'button',
            class: 'btn btn-red btn-sm',
            onClick: () => {
              closeModal();
              actions.openReader(project.id);
            },
          }, ['作品画面で読む', iconSvg('arrowRight', 13)])
        : null,
    ]),
  );

  root.append(
    el('article', { class: 'manuscript-box rv-manuscript' }, [
      renderMarkdownSimple(node.output || '（まだ出力がありません）'),
    ]),
  );
  return root;
}

export function openRichOutputModal(node, project, actions) {
  if (!node) return;
  let body;
  if (node.type === 'story-spine') body = buildSpineView(node);
  else if (node.type === 'story-blueprint') body = buildBlueprintView(node);
  else if (node.type === 'blueprint-critic' || node.type === 'story-critic-feedback') body = buildCriticView(node, actions);
  else body = buildGenericOutputView(node, project, actions);

  openModal(`${node.label}`, body, 'xlarge');
}
