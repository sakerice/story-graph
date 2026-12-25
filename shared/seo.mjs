// StoryGraph SEO / AIO（検索エンジン・AI検索最適化）共通生成モジュール（ゼロ依存 ESM）
import { SYNERGY_MODES, ART_STYLE_CATEGORIES, ART_STYLES, ART_STYLE_ASSET_VERSION } from './patterns/catalog.mjs';

export const SITE_ORIGIN = 'https://story-graph.srapps.us';
export const APP_STORE_ID = '6851334432';
export const SITE_TITLE = 'StoryGraph — ノードで組み立てるストーリー創作スタジオ';
export const SITE_DESCRIPTION =
  '完成した物語から面白さの仕掛けをほどき、因果の背骨・キャラクター・世界観をノードで組み立てて磨くストーリー創作スタジオ。登録不要・無料・オフライン保存対応。';

export const SHOWCASE_SLUGS = {
  'showcase-rakugo-scam': 'rakugo',
  'showcase-dragon-tax': 'dragon',
  'showcase-memory-clinic': 'clinic',
  'showcase-orbital-check': 'elevator',
  'showcase-dawn-bakery': 'bakery',
  'showcase-red-boots': 'boots',
  'showcase-sunset-station': 'station',
  'showcase-vermilion-proof': 'proof',
  'showcase-pixel-harbor': 'harbor',
};

// 検索・AI検索の巡回ボット（API 以外を許可）
export const SEARCH_BOTS = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
];

// AI 学習用クローラー（buzz-shop-map と同一方針で学習巡回は拒否）
export const TRAINING_BOTS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'CCBot',
  'Applebot-Extended',
  'Bytespider',
  'meta-externalagent',
];

export const SEO_FAQS = [
  {
    q: 'StoryGraph とはどんなツールですか？',
    a: '完成作品を触って面白さの「仕掛け」を逆算でほどき、シナリオ・キャラクター・世界観の3ボードをノードでつないで設計できる創作スタジオです。Web版とiOSアプリ（iPhone / iPad）で動作します。',
  },
  {
    q: '無料でアカウント登録なしでも使えますか？',
    a: 'はい。アカウント登録やログインは不要で、9つの公式見本・ノード編集・書き出し・AI 生成まで無料で利用できます（AI 生成には1日あたりの利用上限があります）。',
  },
  {
    q: '作成した物語やノードデータはどこに保存されますか？',
    a: '作成した物語や設定は、すべてお使いの端末内に保存されます。AI 生成を実行したときのみ、入力したプロンプトを提携 AI サービスへ送信します（送信内容が AI の学習に使われることはありません）。',
  },
  {
    q: 'AI API キーがなくても使えますか？',
    a: 'はい。標準の「StoryGraph AI」により、API キーを用意しなくてもすぐにお使いいただけます。お持ちの Gemini / OpenAI / Claude の API キーを設定して利用することも可能です。',
  },
  {
    q: '「因果の背骨」や「2段目のWhy」とは何ですか？',
    a: '出来事の時系列・人物の既知/未知・物理制約・人称ロックを先に固める設計図が「因果の背骨」です。「2段目のWhy」は、なぜその行動や対立が必然なのか・代替案はなぜ棄却されるのかを掘り下げ、読者の納得感を高める仕組みです。',
  },
  {
    q: '公式見本にはどのような作品がありますか？',
    a: '会話コメディ（落語ラジオドラマ）、異世界頭脳戦、ビターSF、SF職業ドラマ（脚本）、家族・職人ドラマ、切り絵の幼児絵本、青春・現代ドラマ（一人称）、ミステリー・心理戦（モノクロ＋1色）、冒険コメディ・箱庭ミステリー（ドット絵）という9作品（5種の展開構造×9種の異種アートメディア）を収録しています。',
  },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
}

function stripMarkdownLight(text) {
  return String(text ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`|\[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getShowcaseSlug(project) {
  return SHOWCASE_SLUGS[project?.id] || String(project?.id || '').replace(/^showcase-/, '') || 'work';
}

export function getShowcaseMeta(project) {
  const slug = getShowcaseSlug(project);
  const synNode = project?.boards?.scenario?.nodes?.find((n) => n.type === 'pattern-synergy');
  const artNode = project?.boards?.world?.nodes?.find((n) => n.type === 'world-pattern-artdir');
  const synergyId = synNode?.params?.synergyMode || '';
  const artId = artNode?.params?.artMovement || '';
  const synergy = SYNERGY_MODES.find((m) => m.id === synergyId) || null;
  const art = ART_STYLES.find((a) => a.id === artId) || null;
  const charProfile = project?.boards?.character?.nodes?.find((n) => n.type === 'char-profile')?.output || '';
  const worldBrief = project?.boards?.world?.nodes?.find((n) => n.type === 'world-story-brief')?.output || '';
  return {
    slug,
    url: `${SITE_ORIGIN}/works/${slug}/`,
    path: `/works/${slug}/`,
    synergyId,
    synergyLabel: synergy?.label || synergyId || '標準構成',
    synergyDesc: synergy?.desc || '',
    artId,
    artLabel: art?.label || artId || 'カスタム画風',
    artDesc: art?.desc || '',
    charProfileSnippet: stripMarkdownLight(charProfile).slice(0, 260),
    worldBriefSnippet: stripMarkdownLight(worldBrief).slice(0, 260),
  };
}

export function buildRobotsTxt() {
  const lines = [
    `# StoryGraph (${SITE_ORIGIN}/)`,
    '# Search and AI-search crawlers: allow public pages and assets except /api/.',
    ...SEARCH_BOTS.map((b) => `User-agent: ${b}`),
    'Allow: /',
    'Disallow: /api/',
    '',
    '# AI training crawlers: disallowed.',
    ...TRAINING_BOTS.map((b) => `User-agent: ${b}`),
    'Disallow: /',
    '',
    '# Default crawlers.',
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    `# llms.txt: ${SITE_ORIGIN}/llms.txt`,
    '',
  ];
  return lines.join('\n');
}

export function buildSitemapXml(showcases, lastmod = '2026-12-24') {
  const urls = [
    { loc: `${SITE_ORIGIN}/`, priority: '1.0' },
    { loc: `${SITE_ORIGIN}/guide/`, priority: '0.9' },
    ...showcases.map((p) => ({
      loc: `${SITE_ORIGIN}/works/${getShowcaseSlug(p)}/`,
      priority: '0.8',
    })),
  ];
  const entries = urls.map(
    (u) => [
      '  <url>',
      `    <loc>${escapeXml(u.loc)}</loc>`,
      `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
      `    <priority>${escapeXml(u.priority)}</priority>`,
      '  </url>',
    ].join('\n'),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildLlmsTxt(showcases) {
  const workLines = showcases.map((p) => {
    const m = getShowcaseMeta(p);
    return `- [${p.title}](${m.url}): ${p.tagline}（${p.genre} / ${m.synergyLabel} / ${m.artLabel}）`;
  });
  return [
    '# StoryGraph',
    '',
    '> 完成した物語から面白さの仕掛けをほどき、シナリオ・キャラクター・世界観の3ボードをノードで組み立てて磨くストーリー創作スタジオ（Web版 / iOSアプリ）。',
    '',
    '## 特徴と仕組み',
    '- 逆算学習: 完成作品を X-Ray 解説付きで読み、該当ノードを開いて構成パラメータを体感できる',
    '- 3ボード往復連携: シナリオ ⇄ キャラクター ⇄ 世界観を双方向に往復させて矛盾のない設計図へ磨き上げる',
    '- 展開構造5モード: 抑圧解放・喜劇・頭脳戦・皮肉反転・素直な喜びの5タイプを切り替え可能',
    '- 構成チェック機能: 因果の背骨・視点と人称・動機の説得力・修辞法・規模別密度を自動確認',
    '- アートディレクション: 画材・線・頭身などの6軸脱AI指定で、9作品の画風を明確に分離',
    '- プライバシー・料金: 無料・ログイン不要・端末内保存（オフライン動作）。API キー不要の「StoryGraph AI」と、お手持ちの API キー（Gemini / OpenAI / Claude）による接続に対応',
    '- ローカル MCP 対応: PC 上の AI アプリ（Claude Desktop / Claude Code / Cursor 等）からローカル画面とリアルタイム連携して執筆・構成チェックが可能（.mcpb / npx）',
    `- iOSアプリ: App Store ID ${APP_STORE_ID}（iOS 17.0+、iPhone / iPad 対応）`,
    '',
    '## 主要ページ',
    `- [トップ（インタラクティブ版）](${SITE_ORIGIN}/): 全6見本の閲覧・X-Ray・ノード編集・往復連携`,
    `- [物語の構成・プロット設計ガイド](${SITE_ORIGIN}/guide/): 5ステップ逆算学習・3ボード・展開構造5モード・2段目のWhy・人称ロックの解説`,
    `- [プライバシーポリシー](https://srapps.us/legal/privacy)`,
    `- [外部送信に関する公表](https://srapps.us/legal/external-transmission)`,
    '',
    `## 公式見本（${showcases.length}作品・全${showcases.length * 5}枚アート）`,
    ...workLines,
    '',
    '## 詳細資料',
    `- [llms-full.txt](${SITE_ORIGIN}/llms-full.txt): 全${showcases.length}作品のX-Ray解説・構造データ・FAQ全文`,
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(showcases) {
  const workSections = showcases.map((p) => {
    const m = getShowcaseMeta(p);
    const xrayLines = (p.xray || []).map(
      (x) => `  - **${x.title}**（引用: 「${x.quote}」）: ${x.explain}`,
    );
    return [
      `### ${p.title}`,
      `- URL: ${m.url}`,
      `- インタラクティブ版: ${SITE_ORIGIN}/?work=${encodeURIComponent(p.id)}&xray=1`,
      `- ジャンル: ${p.genre}`,
      `- 展開構造モード: ${m.synergyLabel}（\`${m.synergyId}\`）`,
      `- アートメディア: ${m.artLabel}（\`${m.artId}\`）`,
      `- あらすじ: ${p.tagline}`,
      ...(m.charProfileSnippet ? [`- 人物設定抜粋: ${m.charProfileSnippet}`] : []),
      ...(m.worldBriefSnippet ? [`- 世界観（氷山フィルタ）抜粋: ${m.worldBriefSnippet}`] : []),
      '- X-Ray 解説:',
      ...(xrayLines.length ? xrayLines : ['  - （なし）']),
      '',
    ].join('\n');
  });

  const faqLines = SEO_FAQS.map((f) => `### Q. ${f.q}\n${f.a}\n`);

  return [
    buildLlmsTxt(showcases).trim(),
    '',
    '---',
    '',
    '## 展開構造 5モード（SYNERGY_MODES）',
    ...SYNERGY_MODES.map((m) => `- **${m.label}**（\`${m.id}\`）: ${m.desc}`),
    '',
    '## 6軸アートスタイル ' + ART_STYLES.length + '種（4カテゴリ × 各3種）',
    ...ART_STYLE_CATEGORIES.flatMap((cat) => [
      `### ${cat.label} — ${cat.tagline}`,
      ...ART_STYLES.filter((a) => a.category === cat.id).map(
        (a) => `- **${a.label}**（\`${a.id}\` / 合う物語: ${a.bestFor}）: ${a.desc}`,
      ),
      '',
    ]),
    '',
    '---',
    '',
    '## 公式見本 詳細（X-Ray・設定）',
    '',
    ...workSections,
    '---',
    '',
    '## よくある質問（FAQ）',
    '',
    ...faqLines,
  ].join('\n');
}

export function buildHomeJsonLd(showcases) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'StoryGraph',
        alternateName: 'StoryGraph - 物語構成スタジオ',
        url: `${SITE_ORIGIN}/`,
        description: SITE_DESCRIPTION,
        applicationCategory: 'DesignApplication',
        operatingSystem: 'Web, iOS 17.0+',
        inLanguage: 'ja',
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'JPY',
        },
        author: {
          '@type': 'Organization',
          name: 'SRApps Lab',
          url: 'https://srapps.us',
        },
        installUrl: `https://apps.apple.com/jp/app/id${APP_STORE_ID}`,
        featureList: [
          '完成作品から逆算して学ぶ X-Ray 解説',
          'シナリオ・キャラクター・世界観の3ボードノード編集',
          '因果の背骨・視点と人称・構成チェック機能',
          '展開構造5モード（抑圧解放・喜劇・頭脳戦・皮肉反転・素直な喜び）',
          'アカウント登録不要・端末内オフライン保存',
          'API キー不要の StoryGraph AI と外部 API キー接続対応',
        ],
      },
      {
        '@type': 'ItemList',
        name: `StoryGraph 公式見本（${showcases.length}作品）`,
        numberOfItems: showcases.length,
        itemListElement: showcases.map((p, idx) => {
          const m = getShowcaseMeta(p);
          return {
            '@type': 'ListItem',
            position: idx + 1,
            url: m.url,
            name: p.title,
            description: p.tagline,
          };
        }),
      },
      {
        '@type': 'FAQPage',
        mainEntity: SEO_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };
}

export function buildHomeCrawlableFallbackHtml(showcases) {
  const cards = showcases
    .map((p) => {
      const m = getShowcaseMeta(p);
      return [
        `<article class="seo-card">`,
        `<a href="${escapeHtml(m.path)}">`,
        `<img src="${escapeHtml(p.coverImage)}" alt="${escapeHtml(p.title)}" width="640" height="360" loading="lazy">`,
        `<h3>${escapeHtml(p.title)}</h3>`,
        `<p>${escapeHtml(p.tagline)}</p>`,
        `<small>${escapeHtml(p.genre)} ・ ${escapeHtml(m.synergyLabel)} ・ ${escapeHtml(m.artLabel)}</small>`,
        `</a>`,
        `</article>`,
      ].join('');
    })
    .join('\n      ');

  const faqHtml = SEO_FAQS.map(
    (f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`,
  ).join('\n      ');

  return [
    `<div class="seo-fallback" style="max-width:1040px;margin:24px auto;padding:0 16px;display:grid;gap:24px;">`,
    `  <section style="background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:24px;">`,
    `    <h1 style="margin:0 0 10px;font-size:28px;line-height:1.3;">${escapeHtml(SITE_TITLE)}</h1>`,
    `    <p style="margin:0 0 14px;color:#4b5563;">${escapeHtml(SITE_DESCRIPTION)}</p>`,
    `    <p style="margin:0;"><a href="/guide/">物語の構成・プロット設計ガイドを読む →</a></p>`,
    `  </section>`,
    `  <section>`,
    `    <h2 style="margin:0 0 12px;font-size:20px;">完成見本（${showcases.length}作品）</h2>`,
    `    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;">`,
    `      ${cards}`,
    `    </div>`,
    `  </section>`,
    `  <section>`,
    `    <h2 style="margin:0 0 12px;font-size:20px;">よくある質問</h2>`,
    `    <div style="display:grid;gap:8px;">`,
    `      ${faqHtml}`,
    `    </div>`,
    `  </section>`,
    `</div>`,
  ].join('\n');
}

function renderStaticShell({ title, description, canonical, ogImage, jsonLd, bodyHtml }) {
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#E60012">
  <meta name="apple-itunes-app" content="app-id=${APP_STORE_ID}">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:site_name" content="StoryGraph">
  <meta property="og:locale" content="ja_JP">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Hiragino Kaku Gothic ProN", sans-serif; background: #f5f6f8; color: #111827; line-height: 1.7; }
    header.sg-doc-head { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(12px + env(safe-area-inset-top, 0px)) calc(24px + env(safe-area-inset-right, 0px)) 12px calc(24px + env(safe-area-inset-left, 0px)); background: rgba(255,255,255,0.92); backdrop-filter: blur(12px); border-bottom: 1px solid #e5e7eb; }
    .sg-doc-brand { display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #111827; font-weight: 800; font-size: 17px; }
    .sg-doc-brand .dot { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: #e60012; color: #fff; font-size: 15px; }
    .sg-doc-cta { display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 999px; background: #e60012; color: #fff; text-decoration: none; font-weight: 700; font-size: 13.5px; }
    .sg-doc-cta.is-sub { background: #fff; color: #111827; border: 1px solid #d1d5db; }
    main.sg-doc-main { max-width: 920px; margin: 0 auto; padding: 28px 20px 60px; display: grid; gap: 22px; }
    .sg-doc-crumb { font-size: 12.5px; color: #6b7280; }
    .sg-doc-crumb a { color: #4b5563; text-decoration: none; }
    .sg-doc-card { background: #fff; border: 1px solid #e5e7eb; border-radius: 18px; padding: 24px; }
    .sg-doc-card h1 { margin: 6px 0 10px; font-size: 28px; line-height: 1.3; letter-spacing: -0.02em; }
    .sg-doc-card h2 { margin: 0 0 12px; font-size: 20px; line-height: 1.35; }
    .sg-doc-card h3 { margin: 0 0 6px; font-size: 16px; }
    .sg-doc-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px; }
    .sg-badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .sg-badge.is-gray { background: #f3f4f6; color: #374151; border-color: #e5e7eb; }
    .sg-hero-img { width: 100%; height: auto; border-radius: 14px; border: 1px solid #e5e7eb; display: block; margin: 14px 0 10px; }
    .sg-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
    .sg-xray-item { padding: 14px 16px; border-radius: 12px; background: #f9fafb; border: 1px solid #e5e7eb; border-left: 4px solid #e60012; }
    .sg-xray-quote { font-size: 13px; color: #374151; margin: 4px 0 6px; font-weight: 600; }
    .sg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
    .sg-style-cat { margin-top: 22px; }
    .sg-style-cat:first-of-type { margin-top: 12px; }
    .sg-style-cat-head { margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid #e5e7eb; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
    .sg-style-cat-head h3 { margin: 0; font-size: 16px; color: #111827; }
    .sg-style-cat-head p { margin: 0; font-size: 12.5px; color: #6b7280; }
    .sg-style-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .sg-style-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 14px; overflow: hidden; display: grid; grid-template-rows: auto 1fr; }
    .sg-style-card img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; display: block; background: #e5e7eb; }
    .sg-style-card .sg-style-body { padding: 12px 14px; }
    .sg-style-fit { display: inline-block; margin-bottom: 6px; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; line-height: 1.4; background: #eff6ff; color: #1d4ed8; }
    .sg-style-card h4 { margin: 0 0 4px; font-size: 14.5px; line-height: 1.35; }
    .sg-style-card p { margin: 0; font-size: 12.5px; color: #4b5563; line-height: 1.55; }
    @media (max-width: 780px) { .sg-style-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 520px) { .sg-style-grid { grid-template-columns: 1fr; } }
    .sg-work-link { display: block; background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; overflow: hidden; text-decoration: none; color: inherit; }
    .sg-work-link img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; display: block; }
    .sg-work-link div { padding: 12px 14px; }
    .sg-work-link strong { display: block; font-size: 14.5px; margin-bottom: 4px; }
    .sg-work-link span { font-size: 12px; color: #6b7280; }
    details { padding: 12px 14px; border: 1px solid #e5e7eb; border-radius: 12px; background: #f9fafb; }
    summary { font-weight: 700; cursor: pointer; }
    details p { margin: 8px 0 0; color: #4b5563; font-size: 14px; }
    footer.sg-doc-foot { border-top: 1px solid #e5e7eb; padding: 18px calc(20px + env(safe-area-inset-right, 0px)) calc(32px + env(safe-area-inset-bottom, 0px)) calc(20px + env(safe-area-inset-left, 0px)); text-align: center; font-size: 12px; color: #6b7280; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 18px; }
    footer.sg-doc-foot a { color: #6b7280; text-decoration: none; }
    footer.sg-doc-foot a:hover { color: #111827; text-decoration: underline; }
    @media (max-width: 640px) {
      header.sg-doc-head { padding: calc(10px + env(safe-area-inset-top, 0px)) calc(14px + env(safe-area-inset-right, 0px)) 10px calc(14px + env(safe-area-inset-left, 0px)); }
      .sg-doc-card { padding: 18px; }
      .sg-doc-card h1 { font-size: 22px; }
    }
  </style>
</head>
<body>
  <header class="sg-doc-head">
    <a class="sg-doc-brand" href="/"><span class="dot" aria-hidden="true">★</span>StoryGraph</a>
    <a class="sg-doc-cta" href="/">スタジオを開く</a>
  </header>
  <main class="sg-doc-main">
${bodyHtml}
  </main>
  <footer class="sg-doc-foot">
    <span>SRApps Lab</span>
    <a href="/">トップ</a>
    <a href="/guide/">構成ガイド</a>
    <a href="https://srapps.us/legal/privacy" target="_blank" rel="noopener noreferrer">プライバシーポリシー</a>
    <a href="https://srapps.us/legal/external-transmission" target="_blank" rel="noopener noreferrer">外部送信に関する公表</a>
    <a href="mailto:contact@srapps.us">お問い合わせ</a>
  </footer>
</body>
</html>
`;
}

export function buildGuideHtml(showcases) {
  const title = '物語の構成・プロット設計ガイド｜StoryGraph';
  const description =
    '完成作品から逆算して物語の面白さを設計する方法。3ボード往復（シナリオ・キャラ・世界観）、展開構造5モード、因果の背骨、2段目のWhy、人称ロックを実践例付きで解説。';
  const canonical = `${SITE_ORIGIN}/guide/`;
  const ogImage = `${SITE_ORIGIN}/art/bakery/scene-art.jpg`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'StoryGraph', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: '構成ガイド', item: canonical },
        ],
      },
      {
        '@type': 'TechArticle',
        headline: '物語の構成・プロット設計ガイド',
        description,
        url: canonical,
        inLanguage: 'ja',
        author: { '@type': 'Organization', name: 'SRApps Lab', url: 'https://srapps.us' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: SEO_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const modesHtml = SYNERGY_MODES.map(
    (m) => `<div class="sg-xray-item"><h3>${escapeHtml(m.label)}</h3><p style="margin:4px 0 0;font-size:14px;color:#374151;">${escapeHtml(m.desc)}</p></div>`,
  ).join('\n      ');

  const artHtml = ART_STYLE_CATEGORIES.map((cat) => {
    const cards = ART_STYLES.filter((a) => a.category === cat.id)
      .map(
        (a) => `<figure class="sg-style-card" style="margin:0;">${a.sampleImage ? `<img src="${escapeHtml(a.sampleImage)}?v=${encodeURIComponent(ART_STYLE_ASSET_VERSION)}" alt="${escapeHtml(a.label)}のサンプル" width="640" height="360" loading="lazy">` : ''}<figcaption class="sg-style-body">${a.bestFor ? `<span class="sg-style-fit">合う物語：${escapeHtml(a.bestFor)}</span>` : ''}<h4>${escapeHtml(a.label)}</h4><p>${escapeHtml(a.desc)}</p></figcaption></figure>`,
      )
      .join('\n        ');
    return `<div class="sg-style-cat">
        <div class="sg-style-cat-head"><h3>${escapeHtml(cat.label)}</h3><p>${escapeHtml(cat.tagline)}</p></div>
        <div class="sg-style-grid">
        ${cards}
        </div>
      </div>`;
  }).join('\n      ');

  const worksHtml = showcases
    .map((p) => {
      const m = getShowcaseMeta(p);
      return `<a class="sg-work-link" href="${escapeHtml(m.path)}"><img src="${escapeHtml(p.coverImage)}" alt="${escapeHtml(p.title)}" loading="lazy"><div><strong>${escapeHtml(p.title)}</strong><span>${escapeHtml(p.genre)} ・ ${escapeHtml(m.synergyLabel)}</span></div></a>`;
    })
    .join('\n      ');

  const faqHtml = SEO_FAQS.map(
    (f) => `<details><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`,
  ).join('\n      ');

  const bodyHtml = `    <nav class="sg-doc-crumb" aria-label="パンくずリスト"><a href="/">StoryGraph</a> / 構成ガイド</nav>
    <article class="sg-doc-card">
      <div class="sg-doc-badges"><span class="sg-badge">StoryGraph ガイド</span><span class="sg-badge is-gray">無料・登録不要</span></div>
      <h1>物語の構成・プロット設計ガイド</h1>
      <p>StoryGraph は「白い紙から悩む」のではなく、<strong>完成作品を触って面白さの仕掛けをほどき、ノードを差し替えながら自分の物語を組み立てる</strong>創作スタジオです。</p>
      <div class="sg-actions">
        <a class="sg-doc-cta" href="/">インタラクティブ版を試す →</a>
        <a class="sg-doc-cta is-sub" href="/?view=studio">ノード編集画面を開く</a>
      </div>
    </article>

    <section class="sg-doc-card">
      <h2>1. 完成作品から逆算する5ステップ</h2>
      <ol style="margin:0;padding-left:20px;display:grid;gap:6px;">
        <li><strong>作品を読む</strong>：まずは${showcases.length}つの公式見本から気になる1本を触る。</li>
        <li><strong>仕掛けをめくる（X-Ray）</strong>：導入フック・動機・葛藤・反転が本文のどこに効いているかを確認する。</li>
        <li><strong>ノードを開く</strong>：ハイライトに対応する入力ノード（あなたが決める枠）と出力ノード（AIがつくる枠）を見る。</li>
        <li><strong>差し替えて試す</strong>：プリセットやパラメータを変更し、因果やプロットへの影響を見る。</li>
        <li><strong>ゼロから組む</strong>：3ボード（シナリオ・キャラ・世界観）を往復して自分のオリジナル企画を仕上げる。</li>
      </ol>
    </section>

    <section class="sg-doc-card">
      <h2>2. 展開構造 5モード（物語の型を偏らせない）</h2>
      <p style="margin-top:0;color:#4b5563;font-size:14px;">すべての物語が「抑圧→解放」に収束しないよう、5つの展開構造パターンを切り替えられます。</p>
      <div style="display:grid;gap:10px;">
      ${modesHtml}
      </div>
    </section>

    <section class="sg-doc-card">
      <h2>3. 納得感を生む3つの設計チェック</h2>
      <ul style="margin:0;padding-left:20px;display:grid;gap:8px;font-size:14.5px;">
        <li><strong>因果の背骨</strong>：時系列・人物の既知/未知・物理制約を執筆前に固定し、ご都合展開を防ぎます。</li>
        <li><strong>2段目の Why（代替案の棄却）</strong>：「なぜその行動を選ぶのか」だけでなく「なぜ他の楽な手段ではダメなのか」まで根拠を通します。</li>
        <li><strong>POV・人称ロック</strong>：一人称・二人称・呼称・口調を一覧表で固定し、本文中の「俺⇔僕」ブレや媒体混在を検出します。</li>
      </ul>
    </section>

    <section class="sg-doc-card">
      <h2>4. 作品ごとに統一されたアートスタイル（${ART_STYLE_CATEGORIES.length}カテゴリ × 各3種 ＝ 計${ART_STYLES.length}種）</h2>
      <p style="margin-top:0;color:#4b5563;font-size:14px;">物語のトーンに合わせて4つの方向性から選べるよう整理しています。いずれのスタイルも6軸ディレクション（画材・主線・頭身・余白と遠景・単一自然光・収束防止）を自動適用し、1作品内の5枚（場面・地域・多面図・表情・小道具）を統一します。</p>
      ${artHtml}
    </section>

    <section class="sg-doc-card">
      <h2>5. 公式見本 ${showcases.length}作品</h2>
      <div class="sg-grid">
      ${worksHtml}
      </div>
    </section>

    <section class="sg-doc-card" id="mcp">
      <h2>6. PC の AI アプリから手元で動かす（MCP 対応）</h2>
      <p style="margin-top:0;color:#4b5563;font-size:14px;">お使いの PC にある AI アプリ（Claude Desktop / Claude Code / Cursor など）から StoryGraph を直接操作できます。AI がノードを組み立て・執筆・構成チェックする様子をローカル画面でリアルタイムに確認でき、作品データはお使いの PC 内にのみ保存されます。</p>
      <div style="display:grid;gap:12px;">
        <div class="sg-xray-item" style="border-left-color:#e60012;">
          <h3>Claude Desktop で使う（かんたん導入）</h3>
          <p style="margin:4px 0 10px;font-size:13.5px;color:#374151;">下のパッケージをダウンロードしてダブルクリックするだけで登録できます。</p>
          <a class="sg-doc-cta" href="https://github.com/sakerice/story-graph/releases/latest/download/story-graph.mcpb">story-graph.mcpb をダウンロード</a>
        </div>
        <div class="sg-xray-item" style="border-left-color:#374151;">
          <h3>Claude Code などコマンドから使う</h3>
          <p style="margin:4px 0 8px;font-size:13.5px;color:#374151;">Node.js 22 以上が入った環境で、次の1行を実行してください。</p>
          <pre style="margin:0;padding:10px 12px;border-radius:10px;background:#111827;color:#f9fafb;font-size:12.5px;overflow-x:auto;"><code>claude mcp add story-graph -- npx -y github:sakerice/story-graph</code></pre>
        </div>
      </div>
    </section>

    <section class="sg-doc-card">
      <h2>よくある質問</h2>
      <div style="display:grid;gap:10px;">
      ${faqHtml}
      </div>
    </section>`;

  return renderStaticShell({ title, description, canonical, ogImage, jsonLd, bodyHtml });
}

export function buildWorkPageHtml(project, allShowcases) {
  const m = getShowcaseMeta(project);
  const title = `${project.title}｜X-Ray解説・ノード設計｜StoryGraph`;
  const description = `${project.tagline}（${project.genre} / ${m.synergyLabel} / ${m.artLabel}）StoryGraphで本文と構成ノードを分解・編集できます。`;
  const canonical = m.url;
  const ogImage = `${SITE_ORIGIN}${project.coverImage}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'StoryGraph', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: '構成ガイド', item: `${SITE_ORIGIN}/guide/` },
          { '@type': 'ListItem', position: 3, name: project.title, item: canonical },
        ],
      },
      {
        '@type': 'CreativeWork',
        name: project.title,
        description: project.tagline,
        genre: project.genre,
        inLanguage: 'ja',
        url: canonical,
        image: ogImage,
        isPartOf: { '@type': 'WebApplication', name: 'StoryGraph', url: `${SITE_ORIGIN}/` },
      },
    ],
  };

  const xrayHtml = (project.xray || [])
    .map(
      (x) => [
        `<div class="sg-xray-item">`,
        `  <h3>${escapeHtml(x.title)}</h3>`,
        `  <p class="sg-xray-quote">「${escapeHtml(x.quote)}」</p>`,
        `  <p style="margin:0;font-size:14px;color:#4b5563;">${escapeHtml(x.explain)}</p>`,
        `</div>`,
      ].join('\n'),
    )
    .join('\n      ');

  const othersHtml = allShowcases
    .filter((o) => o.id !== project.id)
    .map((o) => {
      const om = getShowcaseMeta(o);
      return `<a class="sg-work-link" href="${escapeHtml(om.path)}"><img src="${escapeHtml(o.coverImage)}" alt="${escapeHtml(o.title)}" loading="lazy"><div><strong>${escapeHtml(o.title)}</strong><span>${escapeHtml(o.genre)} ・ ${escapeHtml(om.artLabel)}</span></div></a>`;
    })
    .join('\n      ');

  const bodyHtml = `    <nav class="sg-doc-crumb" aria-label="パンくずリスト"><a href="/">StoryGraph</a> / <a href="/guide/">構成ガイド</a> / ${escapeHtml(project.title)}</nav>
    <article class="sg-doc-card">
      <div class="sg-doc-badges">
        <span class="sg-badge">${escapeHtml(m.synergyLabel)}</span>
        <span class="sg-badge is-gray">${escapeHtml(project.genre)}</span>
        <span class="sg-badge is-gray">${escapeHtml(m.artLabel)}</span>
      </div>
      <h1>${escapeHtml(project.title)}</h1>
      <p style="margin:0;color:#374151;font-size:15.5px;">${escapeHtml(project.tagline)}</p>
      <img class="sg-hero-img" src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.title)} コンセプトアート" width="1280" height="720">
      <div class="sg-actions">
        <a class="sg-doc-cta" href="/?work=${encodeURIComponent(project.id)}&amp;xray=1">StoryGraph でこの作品を開いて触る →</a>
        <a class="sg-doc-cta is-sub" href="/?work=${encodeURIComponent(project.id)}&amp;view=studio">ノード設計図を開く →</a>
      </div>
    </article>

    <section class="sg-doc-card">
      <h2>面白さの仕掛け（X-Ray 解説 ${(project.xray || []).length}件）</h2>
      <div style="display:grid;gap:12px;">
      ${xrayHtml}
      </div>
    </section>

    <section class="sg-doc-card">
      <h2>キャラクター・世界観ハイライト</h2>
      ${m.charProfileSnippet ? `<p style="margin:0 0 10px;"><strong>人物設定：</strong>${escapeHtml(m.charProfileSnippet)}</p>` : ''}
      ${m.worldBriefSnippet ? `<p style="margin:0;"><strong>世界観（氷山フィルタ）：</strong>${escapeHtml(m.worldBriefSnippet)}</p>` : ''}
    </section>

    <section class="sg-doc-card">
      <h2>ほかの公式見本</h2>
      <div class="sg-grid">
      ${othersHtml}
      </div>
    </section>`;

  return renderStaticShell({ title, description, canonical, ogImage, jsonLd, bodyHtml });
}
