// ネイティブ <dialog closedby="any"> 管理（Safari 用ライトディスミス・フォールバック付き）
import { el } from './api.mjs';
import { dialogOpened, dialogClosed } from './ads.mjs';
import { iconSvg, nodeIconName, providerIconName, stripLeadingEmoji } from './icons.mjs';
import { SEED_PRESETS, nodeTypesForBoard } from '/shared/node-registry.mjs';

const dialog = () => document.getElementById('sg-dialog');
const lightbox = () => document.getElementById('sg-lightbox');

export function initDialogs() {
  document.getElementById('sg-dialog-close').onclick = () => dialog().close();
  document.getElementById('sg-lightbox-close').onclick = () => lightbox().close();

  for (const d of [dialog(), lightbox()]) {
    d?.addEventListener('close', () => dialogClosed());
  }

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    for (const d of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      const outside = (e) => {
        const r = d.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      d.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      d.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) d.close(); });
    }
  }
}

export function openModal(title, contentNode, size = false) {
  const d = dialog();
  d.classList.toggle('is-wide', size === true || size === 'wide');
  d.classList.toggle('is-xlarge', size === 'xlarge');
  document.getElementById('sg-dialog-title').textContent = title;
  document.getElementById('sg-dialog-body').replaceChildren(contentNode);
  if (!d.open) {
    d.showModal();
    dialogOpened();
  }
}

export function closeModal() {
  const d = dialog();
  if (d.open) d.close();
}

export function openLightbox(src, title = '設定画プレビュー', caption = '') {
  const lb = lightbox();
  const img = document.getElementById('sg-lightbox-img');
  img.src = src;
  img.alt = title;
  document.getElementById('sg-lightbox-title').textContent = title;
  document.getElementById('sg-lightbox-caption').textContent = caption;
  if (!lb.open) {
    lb.showModal();
    dialogOpened();
  }
}

export function openAiConsentModal({ onAccept, onDecline } = {}) {
  const wrap = el('div', { style: 'display:grid;gap:14px;' }, [
    el('p', {
      style: 'margin:0;color:var(--sg-ink);font-size:13.5px;line-height:1.65;font-weight:600;',
      text: 'StoryGraph AI で生成を行う前に、外部の AI サービスへのデータ送信について確認してください。',
    }),
    el('div', {
      style: 'background:var(--sg-surface-soft);border:1px solid var(--sg-line);border-radius:12px;padding:12px 14px;display:grid;gap:8px;font-size:12.5px;color:var(--sg-muted);line-height:1.6;',
    }, [
      el('div', {}, [el('strong', { text: '送る内容：', style: 'color:var(--sg-ink);' }), '入力した企画・ノード設定・生成プロンプト（作品データ全体や端末の個人情報は送りません）']),
      el('div', {}, [el('strong', { text: '送信先：', style: 'color:var(--sg-ink);' }), 'Cloudflare, Inc. の中継サーバー（story-graph.srapps.us）を経由し、Anthropic, PBC（Claude）または Google LLC（Gemini API / Vertex AI）へ送信します']),
      el('div', {}, [el('strong', { text: '用途・学習への利用：', style: 'color:var(--sg-ink);' }), '物語・キャラクター・世界観の生成にのみ使用します。各社の有料 API 契約に基づき、送信内容が AI モデルの学習に使われることはありません']),
      el('div', {}, [el('strong', { text: '無料枠の上限：', style: 'color:var(--sg-ink);' }), 'テキストは Claude → Gemini の順で無料枠を自動切替し、画像は1人1日2枚まで。上限を超えた場合は自動で停止します（課金は発生しません）']),
    ]),
    el('div', {
      style: 'display:flex;flex-wrap:wrap;gap:8px 16px;font-size:12px;color:var(--sg-muted);',
    }, [
      el('a', { href: 'https://srapps.us/legal/privacy', target: '_blank', rel: 'noopener noreferrer', class: 'text-link', text: 'プライバシーポリシー' }),
      el('a', { href: 'https://srapps.us/legal/external-transmission', target: '_blank', rel: 'noopener noreferrer', class: 'text-link', text: '外部送信に関する公表' }),
    ]),
    el('div', { style: 'display:flex;justify-content:flex-end;gap:10px;padding-top:4px;' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-sm',
        text: 'キャンセル',
        onClick: () => {
          closeModal();
          if (onDecline) onDecline();
        },
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-red btn-sm',
        text: '同意して生成する',
        onClick: () => {
          closeModal();
          if (onAccept) onAccept();
        },
      }),
    ]),
  ]);
  openModal('AI へのデータ送信の確認', wrap, true);
}

export function openProviderModal(status, currentId, onSelect, byokHandlers = {}) {
  const isStatic = status?.mode === 'static';
  const wrap = el('div', { style: 'display:grid;gap:14px;' });
  wrap.append(
    el('p', {
      style: 'margin:0;color:var(--sg-muted);font-size:13px;line-height:1.6;',
      text: isStatic
        ? '作品データはこのブラウザ（IndexedDB）に保存されます。標準の「StoryGraph AI（無料枠）」は Anthropic（Claude）→ Google（Gemini）の順で無料クレジット枠を自動切替し、上限超過時は自動停止します（画像は1人1日2枚まで）。'
        : 'ローカル開発モードです。利用可能な CLI（普段のサブスク枠）または環境変数で解放された API を利用できます。',
    }),
  );

  const grid = el('div', { class: 'dlg-grid' });
  for (const p of status?.providers || []) {
    const isSelected = p.id === currentId;
    grid.append(
      el(
        'button',
        {
          type: 'button',
          class: `provider-card${isSelected ? ' is-selected' : ''}`,
          disabled: !p.available,
          onClick: () => {
            onSelect(p.id);
            closeModal();
          },
        },
        [
          el('span', { class: 'p-ico' }, [iconSvg(providerIconName(p.id), 18)]),
          el('div', {}, [
            el('strong', { text: `${p.label}${isSelected ? '（選択中）' : ''}` }),
            el('span', { text: p.note }),
          ]),
        ],
      ),
    );
  }
  wrap.append(grid);

  if (isStatic && byokHandlers.onSaveByokKey) {
    const keySection = el('div', {
      style: 'border-top:1px solid var(--sg-line);padding-top:14px;display:grid;gap:10px;',
    }, [
      el('div', {}, [
        el('h3', { text: 'カスタムAI接続（上級者向け・任意）', style: 'margin:0 0 4px;font-size:14px;font-weight:800;' }),
        el('p', {
          text: '無料枠の上限到達時やご自身のモデルで続けたい場合のみ、APIキーをこの端末内（localStorage）に保存して直接呼び出せます。',
          style: 'margin:0;font-size:12px;color:var(--sg-muted);',
        }),
      ]),
    ]);

    const defs = [
      { id: 'gemini', label: 'Gemini API キー', placeholder: 'AIza...' },
      { id: 'openai', label: 'OpenAI API キー', placeholder: 'sk-...' },
      { id: 'anthropic', label: 'Claude API キー', placeholder: 'sk-ant-...' },
    ];
    for (const d of defs) {
      const inp = el('input', {
        type: 'password',
        autocomplete: 'off',
        placeholder: d.placeholder,
        style: 'flex:1;min-width:180px;padding:8px 10px;border:1px solid var(--sg-line-strong);border-radius:10px;font-size:12.5px;',
      });
      const hasSaved = Boolean(status.providers?.find((p) => p.id === d.id)?.hasKey);
      keySection.append(
        el('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;' }, [
          el('span', { text: d.label, style: 'min-width:128px;font-size:12.5px;font-weight:700;' }),
          inp,
          el('button', {
            type: 'button',
            class: 'btn btn-sm',
            text: hasSaved ? '上書き保存' : '保存',
            onClick: async () => {
              if (!inp.value.trim()) return;
              await byokHandlers.onSaveByokKey(d.id, inp.value.trim());
            },
          }),
        ]),
      );
    }

    if (byokHandlers.onClearByokKeys) {
      keySection.append(
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;' }, [
          el('small', {
            text: 'ヒント：無料チャットを使う場合は、各ノードの「プロンプトを確認」からコピーし、回答をそのまま貼り付けられます。',
            style: 'color:var(--sg-muted);font-size:11.5px;',
          }),
          el('button', {
            type: 'button',
            class: 'text-link is-danger',
            style: 'font-size:12px;',
            text: '保存したキーを削除',
            onClick: () => byokHandlers.onClearByokKeys(),
          }),
        ]),
      );
    }
    wrap.append(keySection);
  }

  wrap.append(
    el('div', {
      style: 'border-top:1px solid var(--sg-line);padding-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;font-size:12px;color:var(--sg-muted);',
    }, [
      el('strong', { text: '法的情報・お問い合わせ', style: 'color:var(--sg-ink);font-size:12px;' }),
      el('a', { href: 'https://srapps.us/legal/privacy', target: '_blank', rel: 'noopener noreferrer', class: 'text-link', text: 'プライバシーポリシー' }),
      el('a', { href: 'https://srapps.us/legal/external-transmission', target: '_blank', rel: 'noopener noreferrer', class: 'text-link', text: '外部送信に関する公表' }),
      el('a', { href: 'mailto:contact@srapps.us', class: 'text-link', text: '広告について報告・お問い合わせ' }),
    ]),
  );

  openModal('AIプロバイダ設定', wrap, true);
}

export function openNewProjectModal({ onCreateStarter, onCreateBlank, onImportJson }) {
  const wrap = el('div', { style: 'display:grid;gap:18px;' });
  wrap.append(
    el('div', {}, [
      el('h3', { text: '01 クイックスタート（プリセット済み）', style: 'margin:0 0 6px;font-size:14.5px;font-weight:800;' }),
      el('p', { text: '面白さパターンと設定がすでにつながった状態で始まります。選んですぐ試せます。', style: 'margin:0;font-size:12.5px;color:var(--sg-muted);' }),
    ]),
  );

  const grid = el('div', { class: 'dlg-grid' });
  SEED_PRESETS.scenario.slice(0, 6).forEach((preset, idx) => {
    grid.append(
      el(
        'button',
        {
          type: 'button',
          class: 'preset-pick-card',
          onClick: () => {
            onCreateStarter(idx);
            closeModal();
          },
        },
        [
          el('strong', { text: stripLeadingEmoji(preset.label), style: 'font-size:14.5px;font-weight:800;' }),
          el('span', { text: `${preset.params.genre} · ${preset.params.medium}`, style: 'font-size:11.5px;color:var(--sg-blue-text);font-weight:700;' }),
          el('span', { text: preset.params.logline, style: 'font-size:12px;color:var(--sg-muted);line-height:1.5;' }),
        ],
      ),
    );
  });
  wrap.append(grid);

  const titleInput = el('input', {
    type: 'text',
    placeholder: '例：放課後の約束',
    style: 'padding:9px 12px;border:1px solid var(--sg-line-strong);border-radius:10px;flex:1;',
  });

  wrap.append(
    el('div', { style: 'border-top:1px solid var(--sg-line);padding-top:16px;display:grid;gap:10px;' }, [
      el('h3', { text: '02 まっさらから組む（自由配線）', style: 'margin:0;font-size:14.5px;font-weight:800;' }),
      el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
        titleInput,
        el('button', {
          type: 'button',
          class: 'btn btn-dark',
          text: '新規作成',
          onClick: () => {
            onCreateBlank(titleInput.value);
            closeModal();
          },
        }),
      ]),
    ]),
  );

  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    style: 'display:none;',
    onChange: async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const text = await f.text();
      onImportJson(JSON.parse(text));
      closeModal();
    },
  });

  wrap.append(
    el('div', { style: 'border-top:1px solid var(--sg-line);padding-top:14px;display:flex;gap:8px;align-items:center;' }, [
      fileInput,
      el('button', { type: 'button', class: 'btn btn-sm', onClick: () => fileInput.click() }, [
        iconSvg('folder', 14),
        '作品JSONを読み込む',
      ]),
    ]),
  );

  openModal('新しい作品をつくる', wrap, true);
}

export function openAddNodeModal(boardKind, onAddNode, existingTypes = []) {
  const defs = nodeTypesForBoard(boardKind);
  const existingSet = new Set(existingTypes);
  const groups = boardKind === 'scenario'
    ? [
        { id: 'pattern', label: '面白さの仕掛け（選ぶ）', mark: '★', tone: 'is-pattern', desc: '読者の期待・葛藤・反転を強くするルール部品' },
        { id: 'generate', label: 'AIに作らせる工程（自動出力）', mark: '✦', tone: 'is-output', desc: '上流の材料を受け取って設計図や本文・診断を出力' },
        { id: 'bridge', label: '他ボードから取り込む', mark: '⇄', tone: 'is-bridge', desc: 'キャラ版・世界観版・過去稿の成果物を接続' },
        { id: 'input', label: 'あなたが入力する材料', mark: '✎', tone: 'is-input', desc: '企画・ジャンル・作品規模・共通の核' },
      ]
    : [
        { id: 'pattern', label: '造形・世界観・画風パターン（選ぶ）', mark: '★', tone: 'is-pattern', desc: 'シェイプランゲージ・画風ムーブメント・光設計・環境ストーリーテリング部品' },
        { id: 'input', label: 'あなたが入力する材料', mark: '✎', tone: 'is-input', desc: '原案・ベース設定を入力' },
        { id: 'bridge', label: '他ボードから取り込む', mark: '⇄', tone: 'is-bridge', desc: '完成物語の照会を受け取る往復ノード' },
        { id: 'generate', label: 'AIに作らせる資料・設定画（自動出力）', mark: '✦', tone: 'is-output', desc: 'テキスト資料・多面図・コンセプトアートを出力' },
      ];

  let activeCat = 'all';
  const wrap = el('div', { style: 'display:grid;gap:14px;' });
  const tabsRow = el('div', { class: 'node-picker-tabs', role: 'tablist' });
  const listHost = el('div', { class: 'node-picker-groups' });

  const renderTabs = () => {
    tabsRow.replaceChildren();
    const tabItems = [
      { id: 'all', label: `すべて（${defs.length}）` },
      ...groups
        .map((g) => ({
          id: g.id,
          label: `${g.mark} ${g.label.replace(/（.*）/, '')}（${defs.filter((d) => d.category === g.id).length}）`,
        }))
        .filter((t) => defs.some((d) => d.category === t.id)),
    ];
    for (const t of tabItems) {
      tabsRow.append(
        el('button', {
          type: 'button',
          role: 'tab',
          class: 'node-picker-tab',
          'aria-selected': String(activeCat === t.id),
          text: t.label,
          onClick: () => {
            activeCat = t.id;
            renderTabs();
            renderGroups();
          },
        }),
      );
    }
  };

  const renderGroups = () => {
    listHost.replaceChildren();
    for (const g of groups) {
      if (activeCat !== 'all' && activeCat !== g.id) continue;
      const items = defs.filter((d) => d.category === g.id);
      if (!items.length) continue;

      const sec = el('section', { class: 'node-picker-section' }, [
        el('div', { class: 'node-picker-head' }, [
          el('span', { class: `role-badge ${g.tone}`, text: `${g.mark} ${g.label}` }),
          el('small', { text: g.desc }),
        ]),
      ]);
      const grid = el('div', { class: 'dlg-grid' });
      for (const def of items) {
        const placed = existingSet.has(def.type);
        grid.append(
          el(
            'button',
            {
              type: 'button',
              class: `preset-pick-card node-picker-card${placed ? ' is-placed' : ''}`,
              onClick: () => {
                onAddNode(def.type);
                closeModal();
              },
            },
            [
              el('div', { class: 'node-picker-card-top' }, [
                el('strong', {}, [
                  iconSvg(nodeIconName(def.type), 15),
                  def.label,
                ]),
                placed ? el('span', { class: 'placed-badge', text: '配置済み' }) : null,
              ]),
              def.effectTag
                ? el('span', { class: 'node-effect-tag', text: `効果：${def.effectTag}` })
                : null,
              el('span', { class: 'node-picker-desc', text: def.desc }),
            ],
          ),
        );
      }
      sec.append(grid);
      listHost.append(sec);
    }
  };

  renderTabs();
  renderGroups();
  wrap.append(
    el('p', {
      text: '役割ごとに整理してあります。効果タグを見て選び、出力ポート（右）から入力ポート（左）へドラッグして接続してください。',
      style: 'margin:0;color:var(--sg-muted);font-size:13px;',
    }),
    tabsRow,
    listHost,
  );
  openModal('ノードを追加', wrap, 'wide');
}

export function openPromptPreviewModal(title, promptText, onApplyManual) {
  const manualBox = el('textarea', {
    rows: 5,
    placeholder: '外部チャットで得た結果をここに貼ってノードへ反映できます',
    style: 'width:100%;padding:10px;border:1px solid var(--sg-line-strong);border-radius:10px;',
  });
  const wrap = el('div', { style: 'display:grid;gap:12px;' }, [
    el('p', { text: 'このノードに渡されるコンパイル済みプロンプト：', style: 'margin:0;font-size:12.5px;color:var(--sg-muted);' }),
    el('pre', {
      text: promptText,
      style: 'margin:0;padding:12px;border-radius:10px;background:var(--sg-surface-soft);border:1px solid var(--sg-line);white-space:pre-wrap;max-height:260px;overflow:auto;font-size:12px;',
    }),
    el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-sm',
        onClick: async () => { await navigator.clipboard?.writeText(promptText); },
      }, [iconSvg('copy', 14), 'プロンプトをコピー']),
    ]),
    el('div', { style: 'border-top:1px solid var(--sg-line);padding-top:12px;display:grid;gap:8px;' }, [
      el('strong', { text: '手動チャット結果の取り込み（任意）', style: 'font-size:13px;' }),
      manualBox,
      el('button', {
        type: 'button',
        class: 'btn btn-mint',
        text: 'この結果をノードに反映',
        onClick: () => {
          if (!manualBox.value.trim()) return;
          onApplyManual(manualBox.value.trim());
          closeModal();
        },
      }),
    ]),
  ]);
  openModal(`プロンプト確認：${title}`, wrap, true);
}
