// 3ボード（シナリオ・キャラクター・世界観）の共通グラフビルダー＆新規作成テンプレート
import { createNodeInstance, SEED_PRESETS } from '../node-registry.mjs';
import { PATTERN_PRESETS } from '../story-patterns.mjs';

export function makeEdge(id, fromNode, fromPort, toNode, toPort) {
  return { id, fromNode, fromPort, toNode, toPort };
}

export function buildScenarioBaseNodes(seedParams, presetIds = {}, overrides = {}) {
  const pick = (cat, id) =>
    PATTERN_PRESETS[cat].find((p) => p.id === id) || PATTERN_PRESETS[cat][0];

  const synP = pick('synergy', presetIds.synergy || 'oppression-to-vista');
  const openP = pick('opening', presetIds.opening || 'mystery-countdown');
  const pbP = pick('promiseBeyond', presetIds.promiseBeyond || 'refrain-flip');
  const confP = pick('conflict', presetIds.conflict || 'past-vs-present');
  const stressP = pick('stressArc', presetIds.stressArc || 'loss-and-release');
  const twistP = pick('twistReversal', presetIds.twistReversal || 'recipient-flip');
  const curveP = pick('emotionCurve', presetIds.emotionCurve || 'man-in-hole-sharp');
  const craftP = pick('craft', presetIds.craft || 'emotional-mystery');
  const subplotP = pick('subplot', presetIds.subplot || 'cant-ask-deadline');

  // 18ノード・4列クリーン配置（パターン列最上段に仕掛け結束ハブ＋修辞＆語彙設計）
  const nodes = [
    // 列01：あなたが入力する材料（x: 40）
    createNodeInstance('scenario-seed', 's-seed', 40, 60, { params: seedParams }),
    createNodeInstance('import-character-pack', 's-char-in', 40, 390, { label: 'キャラ版 取り込み' }),
    createNodeInstance('import-world-pack', 's-world-in', 40, 630, { label: '世界観版 取り込み' }),

    // 列02：面白さの仕掛けを選ぶ（x: 350）— 最上段が全体を束ねる核
    createNodeInstance('pattern-synergy', 's-synergy', 350, 40, { presetId: synP.id, params: { ...synP.params, ...(overrides.synergy || {}) } }),
    createNodeInstance('pattern-opening', 's-open', 350, 260, { presetId: openP.id, params: { ...openP.params, ...(overrides.opening || {}) } }),
    createNodeInstance('pattern-stress-arc', 's-stress', 350, 480, { presetId: stressP.id, params: { ...stressP.params, ...(overrides.stressArc || {}) } }),
    createNodeInstance('pattern-twist-reversal', 's-twist', 350, 700, { presetId: twistP.id, params: { ...twistP.params, ...(overrides.twistReversal || {}) } }),
    createNodeInstance('pattern-emotion-curve', 's-curve', 350, 920, { presetId: curveP.id, params: { ...curveP.params, ...(overrides.emotionCurve || {}) } }),
    createNodeInstance('pattern-conflict', 's-conflict', 350, 1140, { presetId: confP.id, params: { ...confP.params, ...(overrides.conflict || {}) } }),
    createNodeInstance('pattern-promise-beyond', 's-beyond', 350, 1360, { presetId: pbP.id, params: { ...pbP.params, ...(overrides.promiseBeyond || {}) } }),
    createNodeInstance('pattern-subplot', 's-subplot', 350, 1580, { presetId: subplotP.id, params: { ...subplotP.params, ...(overrides.subplot || {}) } }),
    createNodeInstance('pattern-craft', 's-craft', 350, 1800, { presetId: craftP.id, params: { ...craftP.params, ...(overrides.craft || {}) } }),

    // 列03：AIが作る設計図（x: 680）
    createNodeInstance('scenario-contest', 's-contest', 680, 40),
    createNodeInstance('story-spine', 's-spine', 680, 390),
    createNodeInstance('story-blueprint', 's-blueprint', 680, 740),
    createNodeInstance('blueprint-critic', 's-bp-critic', 680, 1090),

    // 列04：AIが仕上げる成果物（x: 1010）
    createNodeInstance('scenario-draft', 's-draft', 1010, 160),
    createNodeInstance('story-critic-feedback', 's-critic', 1010, 620),
  ];

  const edges = [
    // 企画 → 仕掛け群
    makeEdge('se-0', 's-seed', 'premise', 's-synergy', 'premise'),
    makeEdge('se-1', 's-seed', 'premise', 's-open', 'premise'),
    makeEdge('se-2', 's-seed', 'premise', 's-stress', 'premise'),
    makeEdge('se-3', 's-seed', 'premise', 's-twist', 'premise'),
    makeEdge('se-4', 's-seed', 'premise', 's-curve', 'premise'),
    makeEdge('se-5', 's-seed', 'premise', 's-conflict', 'premise'),
    makeEdge('se-6', 's-seed', 'premise', 's-beyond', 'premise'),
    makeEdge('se-7', 's-seed', 'premise', 's-subplot', 'premise'),
    makeEdge('se-7c', 's-seed', 'premise', 's-craft', 'premise'),
    makeEdge('se-8', 's-open', 'pattern', 's-beyond', 'opening'),

    // コンペ＆辛口選考
    makeEdge('se-9', 's-seed', 'premise', 's-contest', 'premise'),
    makeEdge('se-9s', 's-synergy', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-10', 's-open', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-11', 's-stress', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-12', 's-twist', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-13', 's-curve', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-14', 's-conflict', 'pattern', 's-contest', 'patterns'),
    makeEdge('se-15', 's-subplot', 'pattern', 's-contest', 'patterns'),

    // 因果の背骨（時系列・既知/未知・物理検算・引き算・仕掛け結束）
    makeEdge('se-16', 's-seed', 'premise', 's-spine', 'premise'),
    makeEdge('se-16s', 's-synergy', 'pattern', 's-spine', 'patterns'),
    makeEdge('se-17', 's-contest', 'core', 's-spine', 'core'),
    makeEdge('se-18', 's-stress', 'pattern', 's-spine', 'patterns'),
    makeEdge('se-19', 's-twist', 'pattern', 's-spine', 'patterns'),
    makeEdge('se-20', 's-conflict', 'pattern', 's-spine', 'patterns'),
    makeEdge('se-21', 's-subplot', 'pattern', 's-spine', 'patterns'),

    // 場面構成
    makeEdge('se-22', 's-seed', 'premise', 's-blueprint', 'premise'),
    makeEdge('se-22s', 's-synergy', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-23', 's-contest', 'core', 's-blueprint', 'core'),
    makeEdge('se-24', 's-spine', 'spine', 's-blueprint', 'spine'),
    makeEdge('se-25', 's-stress', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-26', 's-twist', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-27', 's-curve', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-28', 's-beyond', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-29', 's-subplot', 'pattern', 's-blueprint', 'patterns'),
    makeEdge('se-29c', 's-craft', 'pattern', 's-blueprint', 'patterns'),

    // 構成審査（執筆前に因果骨格＋構成を評価）
    makeEdge('se-30', 's-seed', 'premise', 's-bp-critic', 'premise'),
    makeEdge('se-30s', 's-synergy', 'pattern', 's-bp-critic', 'patterns'),
    makeEdge('se-31', 's-spine', 'spine', 's-bp-critic', 'spine'),
    makeEdge('se-32', 's-blueprint', 'blueprint', 's-bp-critic', 'blueprint'),
    makeEdge('se-33', 's-stress', 'pattern', 's-bp-critic', 'patterns'),
    makeEdge('se-34', 's-twist', 'pattern', 's-bp-critic', 'patterns'),
    makeEdge('se-35', 's-conflict', 'pattern', 's-bp-critic', 'patterns'),
    makeEdge('se-36', 's-curve', 'pattern', 's-bp-critic', 'patterns'),
    makeEdge('se-37', 's-subplot', 'pattern', 's-bp-critic', 'patterns'),

    // 執筆・改稿
    makeEdge('se-38', 's-seed', 'premise', 's-draft', 'premise'),
    makeEdge('se-38s', 's-synergy', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-39', 's-contest', 'core', 's-draft', 'core'),
    makeEdge('se-40', 's-spine', 'spine', 's-draft', 'spine'),
    makeEdge('se-41', 's-blueprint', 'blueprint', 's-draft', 'blueprint'),
    makeEdge('se-42', 's-open', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-43', 's-stress', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-44', 's-twist', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-45', 's-curve', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-46', 's-beyond', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-47', 's-subplot', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-47c', 's-craft', 'pattern', 's-draft', 'patterns'),
    makeEdge('se-48', 's-bp-critic', 'feedback', 's-draft', 'feedback'),

    // 最終診断（3段階切り分け＋汎用5軸）
    makeEdge('se-49', 's-draft', 'story', 's-critic', 'story'),
    makeEdge('se-49s', 's-synergy', 'pattern', 's-critic', 'patterns'),
    makeEdge('se-50', 's-spine', 'spine', 's-critic', 'spine'),
    makeEdge('se-51', 's-blueprint', 'blueprint', 's-critic', 'blueprint'),
    makeEdge('se-52', 's-bp-critic', 'feedback', 's-critic', 'bpReview'),
    makeEdge('se-53', 's-stress', 'pattern', 's-critic', 'patterns'),
    makeEdge('se-54', 's-twist', 'pattern', 's-critic', 'patterns'),
    makeEdge('se-55', 's-curve', 'pattern', 's-critic', 'patterns'),
    makeEdge('se-56', 's-subplot', 'pattern', 's-critic', 'patterns'),
    makeEdge('se-56c', 's-craft', 'pattern', 's-critic', 'patterns'),
  ];

  return { kind: 'scenario', nodes, edges };
}

export function buildCharacterBaseBoard(charParams, presetIds = {}, overrides = {}) {
  const pick = (cat, id) =>
    PATTERN_PRESETS[cat].find((p) => p.id === id) || PATTERN_PRESETS[cat][0];
  const pPersona = pick('charPersona', presetIds.charPersona || 'armor-crack-square');
  const pArt = pick('charArtDir', presetIds.charArtDir || 'art-watercolor');

  const nodes = [
    createNodeInstance('char-seed', 'c-seed', 40, 80, { params: charParams }),
    createNodeInstance('import-scenario-feedback', 'c-fb-in', 40, 410, { label: 'シナリオ取り込み（往復）' }),
    createNodeInstance('char-pattern-persona', 'c-persona', 340, 60, { presetId: pPersona.id, params: { ...pPersona.params, ...(overrides.charPersona || {}) } }),
    createNodeInstance('char-pattern-artdir', 'c-artdir', 340, 340, { presetId: pArt.id, params: { ...pArt.params, ...(overrides.charArtDir || {}) } }),
    createNodeInstance('char-profile', 'c-profile', 660, 140),
    createNodeInstance('char-turnaround', 'c-turn', 980, 40),
    createNodeInstance('char-expressions', 'c-expr', 1290, 40),
    createNodeInstance('char-costume', 'c-costume', 1290, 410),
  ];
  const edges = [
    makeEdge('ce-1', 'c-seed', 'character', 'c-profile', 'seed'),
    makeEdge('ce-p1', 'c-seed', 'character', 'c-persona', 'seed'),
    makeEdge('ce-p2', 'c-seed', 'character', 'c-artdir', 'seed'),
    makeEdge('ce-p3', 'c-persona', 'pattern', 'c-profile', 'patterns'),
    makeEdge('ce-p4', 'c-artdir', 'pattern', 'c-profile', 'patterns'),
    makeEdge('ce-p5', 'c-persona', 'pattern', 'c-turn', 'patterns'),
    makeEdge('ce-p6', 'c-artdir', 'pattern', 'c-turn', 'patterns'),
    makeEdge('ce-p7', 'c-persona', 'pattern', 'c-expr', 'patterns'),
    makeEdge('ce-p8', 'c-artdir', 'pattern', 'c-expr', 'patterns'),
    makeEdge('ce-p9', 'c-artdir', 'pattern', 'c-costume', 'patterns'),
    makeEdge('ce-2', 'c-profile', 'character', 'c-turn', 'profile'),
    makeEdge('ce-3', 'c-profile', 'character', 'c-expr', 'profile'),
    makeEdge('ce-4', 'c-turn', 'image', 'c-expr', 'turnaround'),
    makeEdge('ce-5', 'c-profile', 'character', 'c-costume', 'profile'),
    makeEdge('ce-6', 'c-turn', 'image', 'c-costume', 'turnaround'),
  ];
  return { kind: 'character', nodes, edges };
}

export function buildWorldBaseBoard(worldParams, presetIds = {}, overrides = {}) {
  const pick = (cat, id) =>
    PATTERN_PRESETS[cat].find((p) => p.id === id) || PATTERN_PRESETS[cat][0];
  const pDesign = pick('worldDesign', presetIds.worldDesign || 'wd-lived-in');
  const pArt = pick('worldArtDir', presetIds.worldArtDir || 'w-art-watercolor');

  const nodes = [
    createNodeInstance('world-seed', 'w-seed', 40, 80, { params: worldParams }),
    createNodeInstance('import-scenario-feedback', 'w-fb-in', 40, 410, { label: 'シナリオ取り込み（往復）' }),
    createNodeInstance('world-pattern-design', 'w-design', 340, 60, { presetId: pDesign.id, params: { ...pDesign.params, ...(overrides.worldDesign || {}) } }),
    createNodeInstance('world-pattern-artdir', 'w-artdir', 340, 340, { presetId: pArt.id, params: { ...pArt.params, ...(overrides.worldArtDir || {}) } }),
    createNodeInstance('world-culture', 'w-culture', 660, 60),
    createNodeInstance('world-language', 'w-lang', 660, 380),
    createNodeInstance('world-story-brief', 'w-brief', 980, 60),
    createNodeInstance('world-region-art', 'w-region', 980, 380),
    createNodeInstance('world-scene-art', 'w-scene', 1290, 200),
  ];
  const edges = [
    makeEdge('we-1', 'w-seed', 'world', 'w-culture', 'seed'),
    makeEdge('we-p1', 'w-seed', 'world', 'w-design', 'seed'),
    makeEdge('we-p2', 'w-seed', 'world', 'w-artdir', 'seed'),
    makeEdge('we-p3', 'w-design', 'pattern', 'w-culture', 'patterns'),
    makeEdge('we-p4', 'w-artdir', 'pattern', 'w-culture', 'patterns'),
    makeEdge('we-p5', 'w-design', 'pattern', 'w-brief', 'patterns'),
    makeEdge('we-p6', 'w-artdir', 'pattern', 'w-brief', 'patterns'),
    makeEdge('we-p7', 'w-design', 'pattern', 'w-region', 'patterns'),
    makeEdge('we-p8', 'w-artdir', 'pattern', 'w-region', 'patterns'),
    makeEdge('we-p9', 'w-artdir', 'pattern', 'w-scene', 'patterns'),
    makeEdge('we-2', 'w-culture', 'world', 'w-lang', 'culture'),
    makeEdge('we-3', 'w-culture', 'world', 'w-brief', 'culture'),
    makeEdge('we-4', 'w-lang', 'world', 'w-brief', 'language'),
    makeEdge('we-5', 'w-culture', 'world', 'w-region', 'culture'),
    makeEdge('we-6', 'w-lang', 'world', 'w-region', 'language'),
    makeEdge('we-7', 'w-culture', 'world', 'w-scene', 'culture'),
    makeEdge('we-8', 'w-region', 'image', 'w-scene', 'region'),
  ];
  return { kind: 'world', nodes, edges };
}

// シナリオ・キャラ・世界観の初期プリセットを同一題材で確実に揃えるマッピング
const MATCHED_STARTER_PAIRS = [
  { scenarioId: 'dawn-bakery-oven', charId: 'sora-bakery', worldId: 'dawn-bakery-street', accent: '#B45309' },
  { scenarioId: 'orbital-elevator-check', charId: 'mio-orbital', worldId: 'orbital-relay-gondola', accent: '#0284C7' },
  { scenarioId: 'red-boots-puddle', charId: 'yuu-boots', worldId: 'rainy-morning-lane', accent: '#E60012' },
];

export function createStarterProject(presetIndex = 0) {
  const idx = Number(presetIndex) || 0;
  const pair = MATCHED_STARTER_PAIRS[idx] || MATCHED_STARTER_PAIRS[0];
  const sPreset = SEED_PRESETS.scenario.find((p) => p.id === pair.scenarioId) || SEED_PRESETS.scenario[0];
  const cPreset = SEED_PRESETS.character.find((p) => p.id === pair.charId) || SEED_PRESETS.character[0];
  const wPreset = SEED_PRESETS.world.find((p) => p.id === pair.worldId) || SEED_PRESETS.world[0];
  const now = new Date().toISOString();

  return {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    title: sPreset.params.title,
    tagline: sPreset.params.logline,
    genre: sPreset.params.genre,
    medium: sPreset.params.medium,
    accent: pair.accent,
    coverImage: '',
    showcase: false,
    createdAt: now,
    updatedAt: now,
    boards: {
      scenario: buildScenarioBaseNodes(structuredClone(sPreset.params)),
      character: buildCharacterBaseBoard(structuredClone(cPreset.params)),
      world: buildWorldBaseBoard(structuredClone(wPreset.params)),
    },
    editions: [],
    roundtripLog: [],
    xray: [],
  };
}

export function createBlankProject(title = '新しい物語プロジェクト') {
  const now = new Date().toISOString();
  return {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    title: title.trim() || '新しい物語プロジェクト',
    tagline: '右上の「⋯ → ノードを追加」から好きな仕掛けをつないで組めます。',
    genre: '自由創作',
    medium: '短編小説',
    accent: '#059669',
    coverImage: '',
    showcase: false,
    createdAt: now,
    updatedAt: now,
    boards: {
      scenario: {
        kind: 'scenario',
        nodes: [
          createNodeInstance('scenario-seed', 's-seed', 60, 180, {
            params: {
              title: title.trim() || '新しい物語',
              genre: '自由創作',
              medium: '短編小説',
              length: 'children-short',
              audienceFeeling: '',
              logline: '',
              settingSummary: '',
              protagonistSummary: '',
            },
          }),
          createNodeInstance('story-spine', 's-spine', 380, 180),
          createNodeInstance('scenario-draft', 's-draft', 720, 180),
        ],
        edges: [
          makeEdge('be-1', 's-seed', 'premise', 's-spine', 'premise'),
          makeEdge('be-2', 's-spine', 'spine', 's-draft', 'spine'),
          makeEdge('be-3', 's-seed', 'premise', 's-draft', 'premise'),
        ],
      },
      character: {
        kind: 'character',
        nodes: [createNodeInstance('char-seed', 'c-seed', 60, 180)],
        edges: [],
      },
      world: {
        kind: 'world',
        nodes: [
          createNodeInstance('world-seed', 'w-seed', 60, 120),
          createNodeInstance('world-story-brief', 'w-brief', 420, 120),
        ],
        edges: [],
      },
    },
    editions: [],
    roundtripLog: [],
    xray: [],
  };
}
