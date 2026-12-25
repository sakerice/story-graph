import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  PATTERN_PRESETS,
  GENERAL_REVIEW_FRAMEWORK,
  compilePatternDirective,
  CRAFT_TECHNIQUES,
  validateEmotionCurve,
  auditWorldClarity,
  auditSynergyChain,
  STORY_SCALE_TIERS,
  getStoryScaleTier,
  auditStorySpine,
  auditBlueprintStructure,
  auditProseCraft,
  auditProseSemantics,
  auditPortfolioDiversity,
  auditArtDirection,
  parseDiagnosisVerdicts,
  SYNERGY_MODES,
  POV_MODES,
  RHETORIC_DEVICES,
  ART_STYLE_CATEGORIES,
  ART_STYLES,
  ART_CRAFT_PROFILES,
  ANTI_AI_ART_UNIVERSAL_RULES,
  CHAR_ARCHETYPE_PATTERNS,
  SHAPE_LANGUAGES,
  WORLD_DESIGN_PATTERNS,
  LIGHTING_SCRIPTS,
  parseVoiceLedger,
} from '../shared/story-patterns.mjs';
import { createShowcaseProjects, SHOWCASE_VERSION } from '../shared/presets.mjs';
import { compileNodeExecution } from '../shared/graph-engine.mjs';

const PUBLIC_DIR = resolve(process.cwd(), 'public');

test('汎用5軸レビューフレームワークと全9パターンプリセットが有効に機能する', () => {
  assert.deepEqual(
    GENERAL_REVIEW_FRAMEWORK.map((a) => a.id),
    ['consistency', 'motivation', 'synergy', 'balance', 'prose'],
  );
  for (const cat of ['synergy', 'opening', 'promiseBeyond', 'conflict', 'craft', 'stressArc', 'twistReversal', 'emotionCurve', 'subplot']) {
    const presets = PATTERN_PRESETS[cat];
    assert.ok(Array.isArray(presets) && presets.length >= 4, `${cat} のプリセット数が不足`);
    for (const preset of presets) {
      const directive = compilePatternDirective(cat, preset.params);
      assert.ok(directive.length > 40, `${cat}/${preset.id} の指示文が短すぎます`);
    }
  }
  const craftText = compilePatternDirective('craft', {
    pacingCurve: 'jo-ha-kyu',
    techniques: CRAFT_TECHNIQUES.map((t) => t.id),
  });
  assert.match(craftText, /観客だけ先に気づかせる/);
});

test('PATTERN_PRESETS.subplot に旧作固有の語句が混入していない', () => {
  const raw = JSON.stringify(PATTERN_PRESETS);
  for (const legacy of ['転院搬送', 'バスの電圧低下', '姉の手帳', 'コインランドリー', '潮待ち', '七秒ルール']) {
    assert.ok(!raw.includes(legacy), `プリセットに旧作固有語が混入しています: ${legacy}`);
  }
});

test('validateEmotionCurve が3連続同トーン・中間点非反転・強度不足・浅い底を検出する', () => {
  const flat = [
    { id: 'S1', tone: 'hope', intensity: 2 },
    { id: 'S2', tone: 'hope', intensity: 3 },
    { id: 'S3', tone: 'hope', intensity: 4 },
    { id: 'S4', tone: 'hope', intensity: 4 },
  ];
  const errs = validateEmotionCurve(flat, { curveShape: 'man_in_hole', forbidFlatRun: true, midpointFlip: true, climaxIntensity: 5 });
  assert.ok(errs.some((m) => m.includes('3段連続')));
  assert.ok(errs.some((m) => m.includes('反転していません')));
  assert.ok(errs.some((m) => m.includes('最大強度')));
  assert.ok(errs.some((m) => m.includes('最底辺が浅すぎます')));

  const sharpWithFlip = [
    { id: 'S1', tone: 'hope', intensity: 2 },
    { id: 'S2', tone: 'loss', intensity: 5 },
    { id: 'S3', tone: 'hope', intensity: 4 },
    { id: 'S4', tone: 'hope', intensity: 5 },
  ];
  assert.equal(validateEmotionCurve(sharpWithFlip, { curveShape: 'man_in_hole', forbidFlatRun: true, midpointFlip: true, climaxIntensity: 5 }).length, 0);
});

test('auditWorldClarity が冒頭の設定語過密・裏設定漏れを検出し、クリアな冒頭を通過させる', () => {
  const messy = '## テスト\n\n「用語A」「用語B」「用語C」「用語D」「用語E」「用語F」が交差する。';
  assert.ok(auditWorldClarity(messy, { minLength: 20 }).some((w) => w.includes('固有語・特殊語が多すぎます')));

  const leak = '## テスト\n\n朝の道。\n- **W01**: ルール説明。' + 'あ'.repeat(240);
  assert.ok(auditWorldClarity(leak).some((w) => w.includes('W01')));

  const clean = '## テスト\n\n' + '夜明け前の商店街で、小さな石窯パン屋の窓だけがオレンジ色に光っている。約束はひとつだけ。'.repeat(5);
  assert.equal(auditWorldClarity(clean).length, 0);
});

test('STORY_SCALE_TIERS と auditStorySpine が作品規模に応じて検査する', () => {
  assert.equal(STORY_SCALE_TIERS.length, 4);
  assert.equal(getStoryScaleTier('picture-book').needsEmpathySetup, false);
  assert.equal(getStoryScaleTier('light-novel').needsEmpathySetup, true);

  const shortSpine = '## 因果\n- 小さい → 中くらい → 大きい、と進む。';
  assert.equal(auditStorySpine(shortSpine, { length: 'light-novel' }).ok, false);
  assert.equal(auditStorySpine('## 因果\n- 小さい水たまりを跳ぶ → 雲を見る → 大きい水たまりで虹を見つける。引き算して3ビートのみ。', { length: 'picture-book' }).ok, true);

  const fullSpine = [
    '## 因果設計・仕掛け結束',
    '### 時系列・因果チェーン',
    '1. 発端 → 2. 着手 → 3. 決断 → 4. 反転',
    '### 人物別の既知・未知表',
    '主人公は裏の積立を知らない。終盤で知る。',
    '### 時刻・距離・物理の検算',
    '30個×30分×4回＝2時間。06:45完了、07:00締切に15分余裕。',
    '### 引き算の設計',
    '悪役や過剰なサブキャラは出さない。',
    '### 仕掛け結束マップ',
    '共通モチーフの核へ世界観の抑圧・傷と反動・自力の限界・反転による期待達成・期待超えの解放・2段目のWhy（合理的な信念）を連動させる。',
    '### 視点（POV）＆人称・口調ロック表',
    '| 人物 | 一人称 | 二人称・呼称 | 口調・語尾 | 切替条件 |',
    '| --- | --- | --- | --- | --- |',
    '| 主人公 | 僕 | 相手 | 丁寧語 | 固定 |',
    '### 相手役の行動原理と関係変化',
    '相手役にも守りたい信念があり、物語を通じて関係性が変化する。',
  ].join('\n');
  assert.equal(auditStorySpine(fullSpine, { length: 'light-novel' }).ok, true);

  const disjointSpine = fullSpine.split('### 仕掛け結束マップ')[0];
  assert.ok(auditStorySpine(disjointSpine, { length: 'light-novel' }).warnings.some((w) => w.includes('仕掛け結束')));
});

test('auditSynergyChain が結束欠損・サブプロット分断・モチーフ未貫通を検出し、絵本規模は過剰警告しない', () => {
  // 絵本規模は引き算重視で警告ゼロ
  assert.equal(
    auditSynergyChain({ spineText: '短い3ビート', blueprintText: 'ぴょん', draftText: '虹。', length: 'picture-book', hasSubplot: true }).ok,
    true,
  );

  // 欠損した因果骨格（抑圧・限界が不足）
  const partialSpine = '## 因果設計・仕掛け結束\n- 核・共通モチーフ: 青いノート\n- 反転して少し良くなる。';
  const r1 = auditSynergyChain({ spineText: partialSpine, length: 'light-novel' });
  assert.equal(r1.ok, false);
  assert.ok(r1.warnings.some((w) => w.includes('仕掛け結束の欠損') && w.includes('世界観の抑圧')));

  // サブプロット分断＆期待超え欠落プロット
  const disjointBp = '### S1 導入\n日常が始まる。\n### S2 展開\n別の出来事が起きる。\n### S3 決着\n解決する。';
  const r2 = auditSynergyChain({ blueprintText: disjointBp, length: 'light-novel', hasSubplot: true });
  assert.equal(r2.ok, false);
  assert.ok(r2.warnings.some((w) => w.includes('仕掛け結束の分断')));
  assert.ok(r2.warnings.some((w) => w.includes('構成の結束不足')));

  // モチーフ未貫通（前半のみに「青い鍵」、後半は全く登場しない）
  const unlinkedDraft = '## テスト\n\n' + '主人公は青い鍵を嫌いながら朝を過ごしていた。'.repeat(6) + 'やがて嵐が過ぎ去り、町は静かな夕暮れを迎えてみんなで笑った。'.repeat(8);
  const r3 = auditSynergyChain({
    draftText: unlinkedDraft,
    anchorMotif: '青い鍵',
    length: 'light-novel',
  });
  assert.equal(r3.ok, false);
  assert.ok(r3.warnings.some((w) => w.includes('モチーフ未貫通')));

  // 前後半に貫通していれば合格
  const linkedDraft = '## テスト\n\n' + '主人公は青い鍵を嫌いながら朝を過ごしていた。'.repeat(5) + 'やがて嵐のあと、その青い鍵で扉を開いて光を見た。'.repeat(6);
  const r4 = auditSynergyChain({
    draftText: linkedDraft,
    anchorMotif: '青い鍵',
    length: 'light-novel',
  });
  assert.equal(r4.ok, true);
});

test('auditBlueprintStructure が規模別密度と絵本の詰め込み過多を汎用検査する', () => {
  const thinPlot = '## 構成\n- S1 町に塔がある。毎朝光が届く。\n- S2 嵐が来て危ない。\n- S3 助ける。';
  assert.equal(auditBlueprintStructure(thinPlot, { length: 'light-novel', hasConflict: true }).ok, false);
  assert.equal(auditBlueprintStructure(thinPlot, { length: 'picture-book', hasConflict: true }).ok, true);

  const bloatedPictureBook = '## 構成\n' + '設定と過去の対立と裏事情。'.repeat(160);
  assert.ok(auditBlueprintStructure(bloatedPictureBook, { length: 'picture-book' }).warnings.some((w) => w.includes('バランス過多')));

  const solidPlot = '## 構成\n- S1 過去の記憶と日常で守ってきた価値の重みに事前共感。連絡を絶った事情と今限りの期限がある。\n- S2 自分の夢 vs 約束で板挟みになり迷う。\n- S3 決断の直後に裏の線と合流して反転。';
  assert.equal(auditBlueprintStructure(solidPlot, { length: 'light-novel', hasConflict: true }).ok, true);
});

test('auditProseCraft が汎用メタ表現と小説S番号漏れのみを検出し、特定物語の単語に誤反応しない', () => {
  assert.ok(auditProseCraft('この町ではそういう設定だ。').some((w) => w.includes('メタ表現')));
  assert.ok(auditProseCraft('## タイトル\n\n### S1 冒頭\n本文。', { medium: '短編小説' }).some((w) => w.includes('構成コード')));
  // 日常語・任意語（合言葉など）をハードコードで弾かない
  assert.equal(auditProseCraft('子どもたちが秘密基地の合言葉を決めて笑った。', { medium: '短編小説' }).length, 0);
});

test('parseDiagnosisVerdicts が3段階（因果骨格 / 構成 / 表現）の判定ピルと改修フラグを正しく抽出する', () => {
  const bpSpineWarn = parseDiagnosisVerdicts(
    'blueprint-critic',
    '- 因果の背骨段階: **要修正** — 時刻検算が未記入。\n- 構成（プロット）段階: **合格** — 構成自体は整理済み。\n- 判定: **要修正（因果の背骨から作り直し）**',
  );
  assert.equal(bpSpineWarn.spineNeedsFix, true);
  assert.equal(bpSpineWarn.plotNeedsFix, false);
  assert.equal(bpSpineWarn.pills.length, 2);

  const finalSplit = parseDiagnosisVerdicts(
    'story-critic-feedback',
    '### ① 3段階の原因切り分け診断\n- **因果の背骨段階**: **合格** — 整合済み。\n- **構成（プロット）段階**: **合格** — 問題なし。\n- **言葉・表現（執筆）段階**: **要調整** — メタ表現が漏れている。\n- **直し先の判定**: 表現だけ直してください。',
  );
  assert.equal(finalSplit.spineNeedsFix, false);
  assert.equal(finalSplit.plotNeedsFix, false);
  assert.equal(finalSplit.proseNeedsFix, true);
  assert.equal(finalSplit.pills.length, 3);
  assert.match(finalSplit.nextAction, /表現だけ/);
});

test('auditProseSemantics が逆接の対象ズレ・感情の直説明を検出し、明確な対比＆倒置法を通過させる', () => {
  assert.ok(RHETORIC_DEVICES.some((r) => r.id === 'anastrophe'));
  const badContrast = 'なんでこの便の客、いつも僕らのこと見向きもしないんですかね。給料も安いのに。';
  assert.ok(auditProseSemantics(badContrast).some((w) => w.includes('逆接の対象ズレ')));

  const goodContrast = 'この便の客、いつも僕らのこと見向きもしないですよね。薄給の中で、あんたたちのために命張って働いてるってのに。';
  assert.equal(auditProseSemantics(goodContrast).length, 0);

  const flatEmotion = 'その言葉を聞いた瞬間、主人公は悲しかったのだ。';
  assert.ok(auditProseSemantics(flatEmotion).some((w) => w.includes('修辞・表現の余地')));
});

test('SYNERGY_MODES 5種・モード別監査・auditPortfolioDiversity が多様性を正しく検査する', () => {
  assert.deepEqual(
    SYNERGY_MODES.map((m) => m.id),
    ['oppression-release', 'comedy-escalation', 'heist-outwit', 'ironic-twist', 'simple-joy'],
  );
  assert.ok(PATTERN_PRESETS.synergy.length >= 6);

  // 喜劇モードでは「抑圧・解放」を強制せず喜劇構成として合格すること
  const comedyRes = auditSynergyChain({
    synergyMode: 'comedy-escalation',
    spineText: '## 因果\n- 共通モチーフ: 急須の蓋\n- ズレ・企み: 詐欺口上\n- ペース握り・とぼけ: 落語調で誘導\n- 連鎖エスカレーション: ボロが膨らむ\n- 逆転オチ・爆笑: お見通しの罠で爆笑',
    blueprintText: '### S1 ズレ\n### S2 加速\n### S3 逆転オチ\n裏の録音が合流してお見通しの爆笑',
    subplotParams: {
      deepWhy: 'すぐ追い返すと逃げられるため自白と拠点を録音する防犯会長の合理的な作戦',
      rejectedAlternative: '玄関で怒鳴って追い返せば逃げられて別の家を狙うため棄却した',
    },
    length: 'light-novel',
    hasSubplot: true,
  });
  assert.equal(comedyRes.ok, true, comedyRes.warnings.join(' / '));

  // 多様性監査：同一モード偏重を検出する
  const clones = Array.from({ length: 4 }, (_, i) => ({
    title: `同型${i}`,
    genre: '職業ドラマ',
    boards: {
      scenario: {
        nodes: [
          { type: 'scenario-seed', params: { length: 'light-novel' } },
          { type: 'pattern-synergy', params: { synergyMode: 'oppression-release' } },
          { type: 'scenario-draft', output: '亡き師匠が遺した補正式で救われた。' },
        ],
      },
    },
  }));
  const badDiv = auditPortfolioDiversity(clones);
  assert.equal(badDiv.ok, false);
  assert.ok(badDiv.warnings.some((w) => w.includes('展開構造の偏重')));
  assert.ok(badDiv.warnings.some((w) => w.includes('定型モチーフの重複')));

  // 画風バリエーション不足・単一画風偏重を検出する
  const monoArt = Array.from({ length: 4 }, (_, i) => ({
    title: `同一画風${i}`,
    genre: ['喜劇', 'SF', '幻想', 'ドラマ'][i],
    boards: {
      scenario: {
        nodes: [
          { type: 'scenario-seed', params: { length: 'light-novel' } },
          { type: 'pattern-synergy', params: { synergyMode: ['comedy-escalation', 'ironic-twist', 'heist-outwit', 'oppression-release'][i] } },
          { type: 'scenario-draft', output: 'それぞれ全く別の展開。' },
        ],
      },
      character: {
        nodes: [{ type: 'char-pattern-artdir', params: { artMovement: 'analog-watercolor-sketch' } }],
      },
      world: {
        nodes: [{ type: 'world-pattern-artdir', params: { artMovement: 'analog-watercolor-sketch' } }],
      },
    },
  }));
  const badArtDiv = auditPortfolioDiversity(monoArt);
  assert.equal(badArtDiv.ok, false);
  assert.ok(badArtDiv.warnings.some((w) => w.includes('画風バリエーション不足')));
  assert.ok(badArtDiv.warnings.some((w) => w.includes('画風の偏重')));
});

test('POV_MODES・6軸脱AI ART_STYLES・parseVoiceLedger・厳格監査（媒体混在/空洞句/人称ブレ/2段目Why3点）が機能する', () => {
  assert.equal(POV_MODES.length, 4);
  assert.equal(ART_STYLE_CATEGORIES.length, 4);
  assert.equal(ART_STYLES.length, 12);
  for (const cat of ART_STYLE_CATEGORIES) {
    assert.equal(ART_STYLES.filter((s) => s.category === cat.id).length, 3, `${cat.id} は3種である必要があります`);
  }
  const styleCatIds = new Set(ART_STYLE_CATEGORIES.map((c) => c.id));
  assert.equal(ART_CRAFT_PROFILES.length, 5);
  assert.ok(ANTI_AI_ART_UNIVERSAL_RULES.length >= 6);
  const pixelStyle = ART_STYLES.find((s) => s.id === 'retro-pixel-diorama');
  assert.ok(pixelStyle.craftFinish.includes('投影パース') || pixelStyle.craftFinish.includes('正投影'), 'ドット絵の単一投影パース指定が不足');
  const cinemaStyle = ART_STYLES.find((s) => s.id === 'cinema-35mm-matte');
  assert.ok(cinemaStyle.craftFinish.includes('生活感') && cinemaStyle.renderMedium.includes('f/2.0'), '実写35mmの被写界深度・生活感プロップ指定が不足');
  assert.ok(cinemaStyle.lightingAntiGlaze.includes('低コントラスト') && cinemaStyle.lightingAntiGlaze.includes('同レベル'), '実写35mmの露出統合指定が不足');
  const vividStyle = ART_STYLES.find((s) => s.id === 'jp-vivid-game-deform');
  assert.ok(vividStyle.craftFinish.includes('遠景') && vividStyle.craftFinish.includes('色面レイヤー'), 'ポップ調の遠景レイヤー構成指定が不足');
  const craftIds = new Set(ART_CRAFT_PROFILES.map((c) => c.id));
  for (const st of ART_STYLES) {
    assert.ok(
      st.renderMedium && st.linePolicy && st.proportionStyle && st.craftFinish && st.lightingAntiGlaze && st.negativeGuard,
      `${st.id} の6軸指定が不足`,
    );
    assert.ok(craftIds.has(st.defaultCraftProfile), `${st.id} の defaultCraftProfile が不正`);
    assert.ok(styleCatIds.has(st.category) && st.bestFor, `${st.id} の category / bestFor が不足`);
    assert.ok(st.sampleImage && st.sampleImage.startsWith('/art/'), `${st.id} の sampleImage が不足`);
    const positiveCheck = auditArtDirection(
      [st.desc, st.renderMedium, st.linePolicy, st.proportionStyle, st.craftFinish, st.lightingAntiGlaze].join('\n'),
    );
    assert.equal(positiveCheck.ok, true, `${st.id} にAIっぽさ誘発語が混入: ${positiveCheck.warnings.join(', ')}`);
  }

  const ledgerText = '| 人物 | 一人称 | 二人称・呼称 | 口調・語尾 | 切替条件 |\n| --- | --- | --- | --- | --- |\n| ソラ | 僕 | お父さん | 丁寧 | 固定 |\n| ヴァルグ | 俺 | 小娘 | 古竜口調 | 固定 |';
  const parsed = parseVoiceLedger(ledgerText);
  assert.equal(parsed.speakers.length, 2);
  assert.deepEqual(parsed.speakers[0].firstPersons, ['僕']);

  // auditProseCraft：小説内の脚本ト書き・広報語・空洞表現・規模別文字数不足を検出
  assert.ok(auditProseCraft('リノ「おい」\n（どすん！と音がする）', { medium: '短編小説' }).some((w) => w.includes('媒体形式の混在')));
  assert.ok(auditProseCraft('当クリニックの記録は少ない。', { medium: '短編小説' }).some((w) => w.includes('語りの人称ズレ')));
  assert.ok(auditProseCraft('ミオ、私だけは死なせないと走った。', { medium: '脚本・台本' }).some((w) => w.includes('脚本の視点混在')));
  assert.ok(auditProseCraft('ある出来事のせいで別れた。', { length: 'light-novel' }).some((w) => w.includes('空洞表現')));
  assert.ok(auditProseCraft('短い本文。'.repeat(20), { length: 'light-novel' }).some((w) => w.includes('規模別密度不足')));

  // auditProseSemantics：脚本と小説の一人称・二人称ブレを検出
  assert.ok(auditProseSemantics('ソラ「俺は行かない」\nソラ「僕の計算だ」', { spineText: ledgerText }).some((w) => w.includes('一人称ブレ')));
  assert.ok(auditProseSemantics('ヴァルグは笑った。「勝ったのは、あなたの知恵ではない」', { spineText: ledgerText }).some((w) => w.includes('人称・呼称ブレ')));
  assert.equal(auditProseSemantics('ソラは答えた。「僕の計算だ」', { spineText: ledgerText }).length, 0);

  // auditSynergyChain：2段目のWhy3点厳格検証（空洞句・代替案棄却なし・本文未貫通）
  const badWhy = auditSynergyChain({
    spineText: '## 因果\n- 共通モチーフ: 星印\n- 善意の秩序\n- 違和感\n- 遂行して判明\n- 皮肉な反転でビター余韻',
    blueprintText: '### S1 違和感\n### S2 反転と合流\nビターな余韻',
    draftText: '星印を見て静かに笑った。'.repeat(20),
    subplotParams: { deepWhy: 'ある出来事があったため', rejectedAlternative: '', whyDraftEvidence: '量販店のレシートと価格競争' },
    length: 'light-novel',
    hasSubplot: true,
    synergyMode: 'ironic-twist',
  });
  assert.ok(badWhy.warnings.some((w) => w.includes('2段目のWhy空洞表現')));
  assert.ok(badWhy.warnings.some((w) => w.includes('2段目のWhy不足')));
  assert.ok(badWhy.warnings.some((w) => w.includes('2段目のWhy本文未貫通')));
});

test('造形・世界観・画風デザインパターン5種カタログとプリセットコンパイルが機能する', () => {
  assert.equal(ART_STYLE_CATEGORIES.length, 4);
  assert.equal(ART_STYLES.length, 12);
  for (const cat of ART_STYLE_CATEGORIES) {
    assert.equal(ART_STYLES.filter((s) => s.category === cat.id).length, 3, `${cat.id} は3種である必要があります`);
  }
  const styleCatIds = new Set(ART_STYLE_CATEGORIES.map((c) => c.id));
  assert.equal(CHAR_ARCHETYPE_PATTERNS.length, 5);
  assert.equal(SHAPE_LANGUAGES.length, 4);
  assert.equal(WORLD_DESIGN_PATTERNS.length, 5);
  assert.equal(LIGHTING_SCRIPTS.length, 4);

  for (const cat of ['charPersona', 'charArtDir', 'worldDesign', 'worldArtDir']) {
    const presets = PATTERN_PRESETS[cat];
    assert.ok(Array.isArray(presets) && presets.length >= 5, `${cat} のプリセット数が不足`);
    for (const preset of presets) {
      const directive = compilePatternDirective(cat, preset.params);
      assert.ok(directive.length > 35, `${cat}/${preset.id} の指示文が短すぎます`);
      if (cat === 'charArtDir' || cat === 'worldArtDir') {
        const audit = auditArtDirection(directive);
        assert.equal(audit.ok, true, `${cat}/${preset.id} の脱AI監査失敗: ${audit.warnings.join(', ')}`);
        assert.ok(directive.includes('手仕事仕上げプロファイル:'), `${cat}/${preset.id} に手仕事仕上げプロファイルがありません`);
      }
    }
  }

  // auditArtDirection が過剰演出バズワードを検出し、否定文脈（〜を禁止）は誤検知しない
  const badArt = auditArtDirection('8K masterpiece, レンズフレアとキラキラ瞳、エアブラシ光沢で描く');
  assert.equal(badArt.ok, false);
  assert.ok(badArt.warnings.length >= 4);
  const negArt = auditArtDirection('- 収束防止の禁止指定: レンズフレア・キラキラ瞳・エアブラシ光沢を禁止');
  assert.equal(negArt.ok, true);

  // 画像ノードの compileNodeExecution に共通の脱AIディレクションが自動付与されること
  const sample = createShowcaseProjects()[0];
  const compiled = compileNodeExecution(sample, 'world', 'w-scene');
  assert.ok(compiled.prompt.includes('質感・余白・光の共通ディレクション（自動適用）'));
  assert.ok(compiled.prompt.includes(ANTI_AI_ART_UNIVERSAL_RULES[0]));
});

test('完全新作含む9作品すべてが旧作残骸ゼロ・45枚実画像存在・多様性＆全監査合格・X-Ray完全一致である', () => {
  const works = createShowcaseProjects();
  assert.equal(works.length, 9);
  assert.deepEqual(
    works.map((w) => w.title),
    [
      '七十二歳、詐欺師を落語に誘う',
      '竜の税金は、笑い声で払え',
      '完璧な記憶消去クリニックの七人目',
      '軌道エレベーターの最終点検',
      '午前四時のパン焼き窯',
      'あかい長ぐつと水たまり',
      '五時十分の、片道きっぷ',
      '朱印ひとつの、完全なアリバイ',
      'ドット港の、配達まちがい大騒動',
    ],
  );

  // ポートフォリオ多様性監査も完全合格（9作品で9つの異なる画風メディア）
  const div = auditPortfolioDiversity(works);
  assert.equal(div.ok, true, `多様性警告: ${div.warnings.join(' / ')}`);
  assert.deepEqual(
    Object.keys(div.artStyleCounts).sort(),
    [
      'analog-watercolor-sketch',
      'bande-dessinee-arch',
      'cinema-35mm-matte',
      'jp-ink-manga',
      'jp-modern-anime',
      'papercut-diorama',
      'retro-pixel-diorama',
      'risograph-ukiyoe',
      'swiss-noir-minimal',
    ],
  );

  const forbidden = ['潮待ち', '最終便の窓あかり', '雲の上の七秒ルール', '閉店前のコインランドリー', '石杭浜', '合言葉', 'ここを離れる私'];
  for (const work of works) {
    const serialized = JSON.stringify(work);
    for (const term of forbidden) {
      assert.ok(!serialized.includes(term), `${work.title} に旧作残骸/未設定表現が残っています: ${term}`);
    }

    assert.equal(work.showcaseVersion, SHOWCASE_VERSION, `${work.title} の showcaseVersion が最新ではありません`);
    assert.ok(work.boards.scenario.nodes.some((n) => n.type === 'pattern-synergy'), `${work.title} に pattern-synergy ノードがありません`);
    assert.ok(work.boards.scenario.nodes.some((n) => n.type === 'pattern-craft'), `${work.title} に pattern-craft ノードがありません`);
    assert.ok(work.boards.character.nodes.some((n) => n.type === 'char-pattern-persona'), `${work.title} に char-pattern-persona ノードがありません`);
    assert.ok(work.boards.character.nodes.some((n) => n.type === 'char-pattern-artdir'), `${work.title} に char-pattern-artdir ノードがありません`);
    assert.ok(work.boards.world.nodes.some((n) => n.type === 'world-pattern-design'), `${work.title} に world-pattern-design ノードがありません`);
    assert.ok(work.boards.world.nodes.some((n) => n.type === 'world-pattern-artdir'), `${work.title} に world-pattern-artdir ノードがありません`);

    const spineOut = work.boards.scenario.nodes.find((n) => n.type === 'story-spine')?.output || '';
    const bpOut = work.boards.scenario.nodes.find((n) => n.type === 'story-blueprint')?.output || '';
    const bpCriticOut = work.boards.scenario.nodes.find((n) => n.type === 'blueprint-critic')?.output || '';
    const draft = work.boards.scenario.nodes.find((n) => n.type === 'scenario-draft')?.output || '';
    const finalCriticOut = work.boards.scenario.nodes.find((n) => n.type === 'story-critic-feedback')?.output || '';
    const seed = work.boards.scenario.nodes.find((n) => n.type === 'scenario-seed')?.params || {};
    const synergyParams = work.boards.scenario.nodes.find((n) => n.type === 'pattern-synergy')?.params || {};
    const subplotParams = work.boards.scenario.nodes.find((n) => n.type === 'pattern-subplot')?.params || {};

    assert.ok(spineOut.length >= 60, `${work.title} に因果の背骨がありません`);
    assert.ok(bpOut.length >= 80, `${work.title} に場面構成がありません`);
    assert.equal(auditStorySpine(spineOut, { length: seed.length, synergyMode: synergyParams.synergyMode }).ok, true, `${work.title} の因果の背骨が警告あり: ${auditStorySpine(spineOut, { length: seed.length, synergyMode: synergyParams.synergyMode }).warnings.join(' / ')}`);
    const synRes = auditSynergyChain({
      spineText: spineOut,
      blueprintText: bpOut,
      draftText: draft,
      synergyParams,
      subplotParams,
      anchorMotif: synergyParams.anchorMotif || seed.coreAnchor || '',
      length: seed.length,
      hasSubplot: true,
    });
    assert.equal(synRes.ok, true, `${work.title} の仕掛け結束監査が警告あり: ${synRes.warnings.join(' / ')}`);
    assert.equal(auditWorldClarity(draft).length, 0, `${work.title} の冒頭クリア検査警告`);
    assert.equal(auditProseCraft(draft, { medium: seed.medium, length: seed.length }).length, 0, `${work.title} の表現/媒体/密度警告: ${auditProseCraft(draft, { medium: seed.medium, length: seed.length }).join(' / ')}`);
    assert.equal(auditProseSemantics(draft, { spineText: spineOut, medium: seed.medium }).length, 0, `${work.title} の語彙意味論/人称警告: ${auditProseSemantics(draft, { spineText: spineOut, medium: seed.medium }).join(' / ')}`);

    // 3段階診断ピルがすべて合格判定
    const bpVerdict = parseDiagnosisVerdicts('blueprint-critic', bpCriticOut);
    const finalVerdict = parseDiagnosisVerdicts('story-critic-feedback', finalCriticOut);
    assert.equal(bpVerdict.spineNeedsFix, false, `${work.title} 構成審査の因果骨格が要修正`);
    assert.equal(bpVerdict.plotNeedsFix, false, `${work.title} 構成審査の構成が要修正`);
    assert.equal(finalVerdict.spineNeedsFix, false, `${work.title} 最終診断の因果骨格が要修正`);
    assert.equal(finalVerdict.plotNeedsFix, false, `${work.title} 最終診断の構成が要修正`);
    assert.equal(finalVerdict.proseNeedsFix, false, `${work.title} 最終診断の表現が要修正`);

    // X-Ray 注釈が本文完全一致＆参照ノード実在
    assert.ok(work.xray.length >= 4, `${work.title} の X-Ray が不足`);
    for (const xr of work.xray) {
      assert.ok(draft.includes(xr.quote), `${work.title} の X-Ray quote が本文に見つかりません: ${xr.quote}`);
      assert.ok(work.boards[xr.board]?.nodes?.some((n) => n.id === xr.nodeId), `${work.title} の参照ノードが存在しません: ${xr.board}/${xr.nodeId}`);
    }

    // 脱AIアート監査（キャラ設定書・世界観設定）
    const cProfOut = work.boards.character.nodes.find((n) => n.id === 'c-profile')?.output || '';
    const wCulOut = work.boards.world.nodes.find((n) => n.id === 'w-culture')?.output || '';
    assert.equal(auditArtDirection(cProfOut).ok, true, `${work.title} の c-profile 脱AI警告: ${auditArtDirection(cProfOut).warnings.join(' / ')}`);
    assert.equal(auditArtDirection(wCulOut).ok, true, `${work.title} の w-culture 脱AI警告: ${auditArtDirection(wCulOut).warnings.join(' / ')}`);

    // 氷山フィルタと5枚の実画像（ディスク存在確認）
    assert.ok(work.boards.world.nodes.some((n) => n.type === 'world-story-brief'), `${work.title} に氷山フィルタがありません`);
    assert.match(work.coverImage, /^\/art\/(rakugo|dragon|clinic|bakery|elevator|boots|station|proof|harbor)\/scene-art\.jpg$/);
    const imgNodes = [
      ...work.boards.character.nodes.filter((n) => n.image),
      ...work.boards.world.nodes.filter((n) => n.image),
    ];
    assert.equal(imgNodes.length, 5, `${work.title} の画像ノード数が5枚ではありません`);
    for (const imgNode of imgNodes) {
      assert.match(imgNode.image, /^\/art\/(rakugo|dragon|clinic|bakery|elevator|boots|station|proof|harbor)\/[^/]+\.jpg$/);
      if (existsSync(resolve(PUBLIC_DIR, 'art/boots/scene-art.jpg'))) {
        assert.ok(existsSync(resolve(PUBLIC_DIR, '.' + imgNode.image)), `画像ファイルが存在しません: ${imgNode.image}`);
      }
    }
  }
});
