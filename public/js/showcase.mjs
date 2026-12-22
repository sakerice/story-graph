// トップ（ギャラリー）と作品鑑賞ビュー：ユーザーストーリーと左上→右下の視線順で設計
import { el, renderMarkdownSimple, artUrl } from './api.mjs';
import { iconSvg, stripLeadingEmoji } from './icons.mjs';
import { XRAY_TAGS, getStoryScaleTier, parseDiagnosisVerdicts } from '/shared/story-patterns.mjs';
import { openLightbox } from './dialogs.mjs';

const XRAY_ICON = {
  spine: 'target',
  opening: 'flag',
  motive: 'bolt',
  conflict: 'scale',
  beyond: 'spark',
  rhetoric: 'spark',
  character: 'user',
  world: 'globe',
};

export function renderPlayground(container, state, actions) {
  container.replaceChildren();
  if (state.readingOpen && state.activeProject) {
    renderReaderView(container, state, actions);
    return;
  }
  renderGalleryView(container, state, actions);
}

// ===== トップページ：初見ユーザーが「まず1作読んで体感する」 =====
function renderGalleryView(container, state, actions) {
  const { summaries } = state;
  const showcases = summaries.filter((s) => s.showcase);
  const myWorks = summaries.filter((s) => !s.showcase);
  const featured = showcases[0] || summaries[0];

  // グループA：導入ヒーロー（P0）
  const hero = el('section', { class: 'hero-banner' }, [
    el('div', {}, [
      el('h1', { text: '完成した物語から、面白さの仕掛けをほどく。' }),
      el('p', { text: 'まずは出来上がった作品を1つ読んでみてください。どんな設計パーツで面白くしたか、そのまま開いて試せます。' }),
      el('div', { class: 'hero-actions' }, [
        featured
          ? el('button', { type: 'button', class: 'btn btn-red', onClick: () => actions.openReader(featured.id) }, [
              `『${featured.title}』を読んでみる`,
            ])
          : null,
        el('button', { type: 'button', class: 'text-link', onClick: actions.openNewProject }, [
          '自分で新しくつくる',
          iconSvg('arrowRight', 14),
        ]),
      ]),
    ]),
    featured
      ? el('button', { type: 'button', class: 'hero-feature', onClick: () => actions.openReader(featured.id) }, [
          featured.coverImage ? el('img', { src: artUrl(featured.coverImage), alt: featured.title }) : null,
          el('div', { class: 'hero-feature-cap' }, [
            el('small', { text: '完成見本' }),
            el('strong', { text: featured.title }),
          ]),
        ])
      : null,
  ]);
  container.append(hero);

  // グループB：完成見本（P1）
  const renderTileGrid = (items) => {
    const grid = el('div', { class: 'showcase-grid' });
    for (const s of items) {
      grid.append(
        el('button', { type: 'button', class: 'work-tile', onClick: () => actions.openReader(s.id) }, [
          el('div', { class: 'work-cover', style: 'border-radius:0;border:0;' }, [
            s.coverImage
              ? el('img', { src: artUrl(s.coverImage), alt: '', loading: 'lazy' })
              : el('div', {
                  text: s.title,
                  style: 'display:grid;place-items:center;height:100%;font-weight:800;font-size:17px;color:var(--sg-muted);padding:16px;',
                }),
          ]),
          el('div', { class: 'work-tile-body' }, [
            el('h3', { text: s.title }),
            el('p', { text: s.tagline || '編集中のプロジェクト' }),
            el('span', {
              class: 'work-tile-meta',
              text: [s.genre, s.medium].filter(Boolean).join(' · '),
            }),
          ]),
        ]),
      );
    }
    return grid;
  };

  if (showcases.length) {
    container.append(
      el('div', { class: 'section-title' }, [
        el('div', { style: 'display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;' }, [
          el('h2', { text: '完成見本' }),
          el('span', { class: 'section-sub', text: '選ぶとすぐ読めます' }),
        ]),
      ]),
    );
    container.append(renderTileGrid(showcases));
  }

  // グループC：つくった作品（1件以上あるときだけ表示）
  if (myWorks.length) {
    container.append(
      el('div', { class: 'section-title' }, [
        el('h2', { text: 'つくった作品' }),
      ]),
    );
    container.append(renderTileGrid(myWorks));
  }
}

// ===== 作品鑑賞ビュー：まず読む → 気になれば仕掛けを見る → 末尾で設計図を開く =====
function renderReaderView(container, state, actions) {
  const { activeProject, xrayOn, compareMode, readerTab, selectedXrayId } = state;
  const seedNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'scenario-seed');
  const scaleTier = getStoryScaleTier(seedNode?.params?.length);
  const draftNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'scenario-draft');
  const scenarioEditions = [...(activeProject.editions || [])].filter((e) => e.kind === 'scenario').sort((a, b) => a.number - b.number);
  const canCompare = scenarioEditions.length >= 2;
  const charImgCount = activeProject.boards.character.nodes.filter((n) => n.image).length;
  const worldImgCount = activeProject.boards.world.nodes.filter((n) => n.image).length;

  // 最上段左：戻るリンク（P2）
  container.append(
    el('div', { class: 'back-row' }, [
      el('button', { type: 'button', class: 'text-link', onClick: actions.closeReader }, [
        iconSvg('arrowLeft', 15),
        '作品一覧へ',
      ]),
    ]),
  );

  const reader = el('section', { class: 'reader-panel', id: 'active-reader' });

  // その他操作は ⋯ メニューへ格納
  const menuPop = el('div', { class: 'sg-menu-pop' });
  if (canCompare) {
    menuPop.append(
      el('button', {
        type: 'button',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.toggleCompare(); },
      }, [iconSvg('compare', 15), compareMode ? '比較を終了' : '初稿と改稿を比べる']),
    );
  }
  menuPop.append(
    el('button', {
      type: 'button',
      onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.remixProject(activeProject.id); },
    }, [iconSvg('sliders', 15), 'リミックスして試す']),
  );
  if (!activeProject.showcase) {
    menuPop.append(
      el('button', {
        type: 'button',
        class: 'is-danger',
        onClick: (e) => { e.target.closest('details')?.removeAttribute('open'); actions.deleteProject(activeProject.id); },
      }, [iconSvg('trash', 15), 'この作品を削除']),
    );
  }

  // タイトル帯：上段は「読むための操作」のみ。編集への赤い主ボタンは読み終わりの末尾に置く。
  reader.append(
    el('div', { class: 'reader-header' }, [
      el('div', {}, [
        el('h2', { text: activeProject.title }),
        el('small', { text: [activeProject.genre, activeProject.medium, scaleTier.workLevel].filter(Boolean).join(' · '), style: 'color:var(--sg-muted);font-weight:500;' }),
      ]),
      el('div', { class: 'reader-controls' }, [
        el('button', {
          type: 'button',
          class: 'xray-toggle',
          'aria-pressed': String(xrayOn),
          onClick: actions.toggleXray,
        }, [iconSvg('spark', 14), xrayOn ? '面白さの仕掛け：表示中' : '面白さの仕掛けを見る']),
        el('button', {
          type: 'button',
          class: 'btn btn-sm',
          onClick: () => actions.shareCurrentStory?.(),
        }, [iconSvg('arrowRight', 13), '共有 / 書き出し']),
        el('details', { class: 'sg-menu' }, [
          el('summary', { 'aria-label': 'その他の操作', text: '⋯' }),
          menuPop,
        ]),
      ]),
    ]),
  );

  // 下線タブ
  const subtabs = el('div', { class: 'underline-tabs', role: 'tablist' });
  const tabs = [
    { id: 'story', label: '物語を読む' },
    { id: 'blueprint', label: '構成と診断' },
    { id: 'character', label: charImgCount ? `登場人物の資料（${charImgCount}枚）` : '登場人物の資料' },
    { id: 'world', label: worldImgCount ? `世界観・舞台（${worldImgCount}枚）` : '世界観・舞台' },
  ];
  for (const t of tabs) {
    subtabs.append(
      el('button', {
        type: 'button',
        role: 'tab',
        class: 'u-tab',
        'aria-selected': String(readerTab === t.id),
        text: t.label,
        onClick: () => actions.setReaderTab(t.id),
      }),
    );
  }
  reader.append(subtabs);

  if (readerTab === 'story') {
    const xrays = activeProject.xray || [];
    if (compareMode && canCompare) {
      const v1 = scenarioEditions[0];
      const v2 = scenarioEditions[scenarioEditions.length - 1];
      reader.append(
        el('div', { class: 'reader-grid is-compare' }, [
          el('div', { class: 'manuscript-box' }, [
            el('span', { class: 'chip', text: `初稿 v${v1.number}（往復前）`, style: 'margin-bottom:10px;' }),
            renderMarkdownSimple(v1.parts?.[0]?.value || ''),
          ]),
          el('div', { class: 'manuscript-box', style: 'border-color:rgba(5,150,105,0.35);background:#F8FFFB;' }, [
            el('span', { class: 'chip', text: `改稿 v${v2.number}（キャラ・世界観反映後）`, style: 'margin-bottom:10px;background:var(--sg-mint-soft);color:var(--sg-mint-text);' }),
            renderMarkdownSimple(v2.parts?.[0]?.value || draftNode?.output || ''),
          ]),
        ]),
      );
    } else {
      const storyText = draftNode?.output || '（まだ本文がありません。下の「設計図を開く」から執筆を実行できます。）';
      const manuscript = el('div', { class: 'manuscript-box' }, [
        renderStoryWithXray(storyText, xrayOn ? xrays : [], selectedXrayId, actions.selectXray),
      ]);
      const gridWrap = el('div', { class: `reader-grid${xrayOn && xrays.length ? ' with-xray' : ''}` }, [manuscript]);

      if (xrayOn && xrays.length) {
        const idx = Math.max(0, xrays.findIndex((x) => x.id === selectedXrayId));
        const xr = xrays[idx] || xrays[0];
        const meta = XRAY_TAGS[xr.tag] || XRAY_TAGS.opening;
        const panel = el('aside', { class: 'xray-panel' }, [
          el('div', { class: 'xray-card is-selected', style: 'cursor:default;' }, [
            el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;' }, [
              el('span', { class: 'chip', style: `background:${meta.bg};color:${meta.color};` }, [
                iconSvg(XRAY_ICON[xr.tag] || 'spark', 11),
                meta.label,
              ]),
              el('small', { text: `${idx + 1} / ${xrays.length}`, style: 'color:var(--sg-subtle);font-weight:700;font-variant-numeric:tabular-nums;' }),
            ]),
            el('h4', { text: xr.title }),
            el('p', { text: xr.explain }),
            el('button', {
              type: 'button',
              class: 'text-link',
              style: 'color:var(--sg-violet-text);',
              onClick: () => actions.openNodeInStudio(activeProject.id, xr.board, xr.nodeId),
            }, ['この仕掛けのノードを見る', iconSvg('arrowRight', 14)]),
          ]),
          el('div', { style: 'display:flex;justify-content:space-between;padding-inline:4px;' }, [
            el('button', {
              type: 'button',
              class: 'text-link',
              onClick: () => actions.selectXray(xrays[(idx - 1 + xrays.length) % xrays.length].id),
            }, [iconSvg('arrowLeft', 14), '前へ']),
            el('button', {
              type: 'button',
              class: 'text-link',
              onClick: () => actions.selectXray(xrays[(idx + 1) % xrays.length].id),
            }, ['次へ', iconSvg('arrowRight', 14)]),
          ]),
          el('p', {
            text: '本文の色付き箇所をクリックして解説を切り替えられます。',
            style: 'margin:0;padding-inline:4px;font-size:11.5px;color:var(--sg-subtle);',
          }),
        ]);
        gridWrap.append(panel);
      }
      reader.append(gridWrap);
    }
  } else if (readerTab === 'blueprint') {
    const spineNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'story-spine');
    const bpNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'story-blueprint');
    const bpCriticNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'blueprint-critic');
    const criticNode = activeProject.boards.scenario.nodes.find((n) => n.type === 'story-critic-feedback');
    const body = el('div', { class: 'reader-grid' });

    const makeCard = (eyebrow, title, contentNode, targetNode) =>
      el('div', { class: 'manuscript-box', style: 'display:grid;gap:10px;' }, [
        el('div', { style: 'display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;' }, [
          el('div', {}, [
            el('small', { text: eyebrow, style: 'display:block;font-size:11px;font-weight:700;color:var(--sg-subtle);letter-spacing:0.04em;' }),
            el('strong', { text: title, style: 'font-size:16px;font-weight:800;color:var(--sg-ink);' }),
          ]),
          targetNode
            ? el('button', {
                type: 'button',
                class: 'text-link',
                onClick: () => actions.openNodeInStudio(activeProject.id, 'scenario', targetNode.id),
              }, ['このノードを開く', iconSvg('arrowRight', 13)])
            : null,
        ]),
        contentNode,
      ]);

    body.append(
      makeCard(
        '作品レベル・必要な構成密度',
        scaleTier.label,
        el('div', { style: 'display:grid;gap:6px;font-size:14px;color:var(--sg-ink);' }, [
          el('p', { text: `対象読者：${scaleTier.targetAudience}`, style: 'margin:0;font-weight:600;' }),
          el('p', { text: scaleTier.desc, style: 'margin:0;color:var(--sg-muted);' }),
        ]),
        seedNode,
      ),
    );

    body.append(
      makeCard(
        'STEP 01 · 因果設計・仕掛け結束',
        '時系列・既知/未知・物理検算・引き算・仕掛け結束マップ',
        spineNode?.output?.trim()
          ? renderMarkdownSimple(spineNode.output)
          : el('p', { text: 'まだ因果設計・仕掛け結束が出力されていません。ノードから生成できます。', style: 'color:var(--sg-muted);margin:0;' }),
        spineNode,
      ),
    );

    const plotBox = el('div', { style: 'display:grid;gap:16px;' });
    plotBox.append(
      el('div', {}, [
        bpNode?.output?.trim()
          ? renderMarkdownSimple(bpNode.output)
          : el('p', { text: 'まだプロット（構成）が出力されていません。ノードから生成できます。', style: 'color:var(--sg-muted);margin:0;' }),
      ]),
    );
    if (bpCriticNode?.output?.trim()) {
      plotBox.append(
        el('div', { style: 'border-top:1px solid var(--sg-line);padding-top:14px;' }, [
          el('span', { class: 'chip', text: '構成審査レポート（執筆前ゲート）', style: 'margin-bottom:8px;background:var(--sg-mint-soft);color:var(--sg-mint-text);' }),
          renderMarkdownSimple(bpCriticNode.output),
        ]),
      );
    }
    body.append(makeCard('STEP 02 · 執筆前チェック', 'プロット（場面構成・S1〜S4）とプロット審査', plotBox, bpCriticNode || bpNode));

    const criticDiag = parseDiagnosisVerdicts('story-critic-feedback', criticNode?.output || '');
    const criticBody = el('div', { style: 'display:grid;gap:12px;' });
    if (criticDiag.pills.length) {
      const strip = el('div', { class: 'verdict-strip is-wide' });
      for (const p of criticDiag.pills) {
        strip.append(
          el('div', { class: `verdict-pill is-${p.status}` }, [
            el('small', { text: p.fullLabel }),
            el('strong', { text: p.status === 'ok' ? '合格' : '要修正' }),
          ]),
        );
      }
      if (criticDiag.nextAction) {
        strip.append(el('p', { class: 'verdict-note', text: criticDiag.nextAction }));
      }
      if (criticNode) {
        strip.append(
          el('div', { class: 'verdict-actions' }, [
            el('button', {
              type: 'button',
              class: 'text-link',
              style: 'font-size:12.5px;',
              onClick: () => actions.openNodeInStudio(activeProject.id, 'scenario', criticNode.id),
            }, ['指摘をもとにスタジオで改修する', iconSvg('arrowRight', 13)]),
          ]),
        );
      }
      criticBody.append(strip);
    }
    criticBody.append(
      criticNode?.output?.trim()
        ? renderMarkdownSimple(criticNode.output)
        : el('p', { text: 'まだ最終診断がありません。ノードから生成できます。', style: 'color:var(--sg-muted);margin:0;' }),
    );
    body.append(
      makeCard(
        'STEP 03 · 汎用5軸の最終診断',
        '完成本文の最終診断（因果結束 vs プロット vs 本文表現）',
        criticBody,
        criticNode,
      ),
    );
    reader.append(body);
  } else {
    const board = activeProject.boards[readerTab];
    const body = el('div', { class: 'reader-grid' });
    const imgNodes = board.nodes.filter((n) => n.image);
    const txtNodes = board.nodes.filter((n) => n.output?.trim() && !n.image);

    if (imgNodes.length) {
      const gallery = el('div', { class: 'art-gallery' });
      for (const n of imgNodes) {
        gallery.append(
          el('figure', { class: 'art-card' }, [
            el('img', {
              src: artUrl(n.image),
              alt: n.label,
              onClick: () => openLightbox(artUrl(n.image), `${activeProject.title}｜${n.label}`, n.output || ''),
            }),
            el('figcaption', {}, [
              el('strong', { text: n.label }),
              el('p', { text: n.output || 'クリックで拡大' }),
            ]),
          ]),
        );
      }
      body.append(gallery);
    }

    for (const n of txtNodes) {
      body.append(
        el('div', { class: 'manuscript-box' }, [
          el('strong', { text: n.label, style: 'display:block;font-size:15.5px;font-weight:800;margin-bottom:8px;' }),
          renderMarkdownSimple(n.output),
        ]),
      );
    }

    if (!imgNodes.length && !txtNodes.length) {
      body.append(el('p', { text: 'まだ資料がありません。下の「設計図を開く」から作成できます。', style: 'color:var(--sg-muted);' }));
    }
    reader.append(body);
  }

  container.append(reader);

  // 本文末尾：この画面で唯一の赤い主ボタン（読み終えたユーザーへの次の一歩）
  container.append(
    el('section', { class: 'reader-next-card' }, [
      el('div', {}, [
        el('strong', { text: 'この作品の設計図を見てみよう' }),
        el('p', { text: 'どんなノードと面白さの仕掛けを組み合わせて作られたか、そのまま触って変更できます。' }),
      ]),
      el('button', {
        type: 'button',
        class: 'btn btn-red',
        onClick: () => actions.openStudio(activeProject.id),
      }, ['設計図（ノード）を開く', iconSvg('arrowRight', 15)]),
    ]),
  );
}

function appendTextWithBold(target, segment) {
  const parts = String(segment).split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**')) {
      target.append(el('strong', { text: part.slice(2, -2) }));
    } else if (part) {
      target.append(document.createTextNode(part));
    }
  }
}

function renderStoryWithXray(text, xrays, selectedId, onSelect) {
  const frag = document.createDocumentFragment();
  if (!xrays.length) return renderMarkdownSimple(text);

  const [storyBody, memoBody] = String(text).split(/\n---+\n/);
  const lines = storyBody.split('\n');
  for (const line of lines) {
    if (/^##\s+/.test(line)) {
      frag.append(el('h3', { text: stripLeadingEmoji(line.replace(/^##\s+/, '')) }));
      continue;
    }
    if (!line.trim()) continue;
    const p = el('p');
    const matches = [];
    for (const xr of xrays) {
      if (!xr.quote) continue;
      const idx = line.indexOf(xr.quote);
      if (idx !== -1) matches.push({ idx, len: xr.quote.length, xr });
    }
    matches.sort((a, b) => a.idx - b.idx);

    let cursor = 0;
    for (const m of matches) {
      if (m.idx < cursor) continue;
      if (m.idx > cursor) appendTextWithBold(p, line.slice(cursor, m.idx));
      const meta = XRAY_TAGS[m.xr.tag] || XRAY_TAGS.opening;
      p.append(
        el('mark', {
          class: `xray-mark${selectedId === m.xr.id ? ' is-selected' : ''}`,
          style: `background:${meta.bg};color:var(--sg-ink);border-color:${selectedId === m.xr.id ? meta.color : 'transparent'};`,
          title: m.xr.title,
          text: line.slice(m.idx, m.idx + m.len),
          onClick: () => onSelect(m.xr.id),
        }),
      );
      cursor = m.idx + m.len;
    }
    if (cursor < line.length) appendTextWithBold(p, line.slice(cursor));
    frag.append(p);
  }
  if (memoBody?.trim()) {
    frag.append(el('hr', { class: 'sg-md-hr' }));
    frag.append(renderMarkdownSimple(memoBody));
  }
  return frag;
}
