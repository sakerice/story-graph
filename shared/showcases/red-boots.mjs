// 作品3：あかい長ぐつと水たまり（完全新作・幼児絵本・picture-book）
// 引き算の模範：重い葛藤・過去事情・サブプロットを敢えて入れない。
// 3拍子リズム（ぴょん → そーっと → ぱしゃん！）と「しぶきの中の小さな虹」の1つの発見だけで成立。

import { buildScenarioBaseNodes, buildCharacterBaseBoard, buildWorldBaseBoard } from './builders.mjs';

export function buildRedBootsShowcase(now = '2026-12-21T00:00:00.000Z') {
  const id = 'showcase-red-boots';
  const title = 'あかい長ぐつと水たまり';

  const v1 = `## あかい長ぐつと水たまり（初稿 v1）

あめあがりの あさ。
ユウは きいろい レインコートを きて、ぴかぴかの あかい 長ぐつを はきました。

ひとつめの 水たまりは、ちいさいよ。
「ぴょん！」と とびこえました。

ふたつめの 水たまりには、しろい 雲が うつっていました。
ユウは そーっと ふちを あるきました。

みっつめの 水たまりは、とっても おおきい。
「えいっ、ぱしゃん！」
みずしぶきが きらきら おどって、なかに 小さな 虹が 見えました。

すこし どろの ついた あかい 長ぐつ。
でも ユウは にこにこ、かどの パンやさんへ あるきました。`;

  const v2 = `## あかい長ぐつと水たまり

あめあがりの あさ。
きらきら 太陽が、ぬれた みちを てらしています。

ユウは おきにいりの きいろい レインコートを きて、ぴかぴかの あかい 長ぐつを はきました。
「あー、きょうは 汚さないで あるくぞ」

おうちの まえの、ひとつめの 水たまり。
とっても ちいさい 水たまり。
「いっち、にの、ぴょん！」
あかい 長ぐつは、ぴかぴかの ままです。

みちの まん中の、ふたつめの 水たまり。
あおい おそらと しろい 雲が、ぷかぷか うつっています。
「そーっと、そーっと」
あかい 長ぐつは、まだまだ ぴかぴか。

そして、パンやさんの まえの、みっつめの 水たまり。
とっても おおきくて、おそらが ぜんぶ はいって います。
ユウは ぴたっと とまりました。
とびこんだら、ぴかぴかの あかい 長ぐつが、びしょびしょに なっちゃう。

でも――。
水たまりの なかで、おひさまの ひかりが ぎゅっと はねて、
「おいでよ」と よんでいる みたい。

「えいっ、ぱしゃん！」

おおきな しぶきが、ぽんっと そらへ とびあがりました。
きらきら ひかる みずの 粒の むこうに、
ちいさな、ちいさな 虹が ぴかりと うかびました。

「わあ…… 虹だ！」

ユウの あかい 長ぐつには、てんてん 水の もよう。
ぴかぴかより、なんだか ちょっと かっこいい。

ユウは にこにこ かどの パンやさんへ。
「ただいま」のかわりに、「虹、みつけたよ！」って はやく いいたいな。

---
## 制作メモ（引き算・絵本バランス）
- **規模**: 幼児絵本・読み聞かせ掌編（3〜6歳・約1分読了）。
- **引き算**: 重い葛藤・過去設定・サブプロットを敢えて省き、3拍子リズム（ぴょん→そーっと→ぱしゃん！）と「虹の発見」に集中。`;

  const contestOut = `## 多案コンペ＆辛口選考｜${title}
*規模: 幼児絵本（引き算重視）*

- **案A（お説教案）**: 長ぐつを汚して叱られて反省する。→ *絵本として重すぎる*
- **案B（3拍子＋虹の発見案）**: 小→中→大の3つの水たまりで「ぴょん→そーっと→ぱしゃん！」と弾むリズムを作り、最後にしぶきの中の小さな虹を見つける。→ **採用**`;

  const spineOut = `## 因果の背骨（3ビート因果・引き算）｜${title}
*規模: 幼児絵本・読み聞かせ掌編 ／ 骨格厳密度: 軽め（絵本・掌編向け）*

### ① 時系列・因果チェーン
- **ビート1（小）**: 汚したくないピカピカの赤い長ぐつ → 「ぴょん！」と跳び越える。
- **ビート2（中）**: 水面に空と雲が映る → 「そーっと」ふちを歩く（発見への伏線）。
- **ビート3（大）**: 最後の大きな水たまりで一拍迷う → 「えいっ、ぱしゃん！」 → しぶきに小さな虹が浮かんで笑顔になる。

### ② 引き算の設計
- 幼児絵本サイズのため、重い過去事情・複雑な対立・サブプロット・時間検算は入れない。
- 登場人物はユウ中心、道順も玄関→3つの水たまり→角のパン屋さんの一直線のみ。`;

  const bpOut = `## 場面構成｜${title}
- 作品レベル・規模: **幼児絵本・掌編レベル（400〜800字／3〜6歳・1分読了）**

### S1 出発とお気に入りの長ぐつ
- ぴかぴかの赤い長ぐつを履いたユウ。「汚さないで歩くぞ」と出発。
### S2 くり返し（小→中）
- ひとつめ「ぴょん！」、ふたつめ（雲が映る）「そーっと」でリズムを作る。
### S3 勇気の一歩と虹の発見（大）
- いちばん大きな水たまりで迷い、「えいっ、ぱしゃん！」→ 小さな虹を見つけて笑顔でパン屋さんへ。`;

  const bpCriticOut = `## プロット（因果骨格＋構成）審査レポート｜${title}
- 因果の背骨段階: **合格** — 3ビートの単純明快な因果と引き算が、幼児絵本サイズにぴったり合っています。
- 構成（プロット）段階: **合格** — 重い葛藤やサブプロットを足さず、声に出して楽しいリズムと1つの発見に絞れています。
- 判定: **合格（執筆へ進んでOK）**`;

  const criticOut = `## 最終診断（3段階切り分け＋汎用5軸）｜${title}
*重点チェック: 3段階切り分け＋汎用5軸（標準） ／ 作品レベル: 幼児絵本・読み聞かせ掌編*

### ① 3段階の原因切り分け診断
- **因果の背骨段階**: **合格** — 3つの水たまりのサイズ順と3拍子の流れが自然です。
- **構成（プロット）段階**: **合格** — 幼児絵本の規模に過不足なく、詰め込みすぎも物足りなさもありません。
- **言葉・表現（執筆）段階**: **合格** — ひらがな中心で読み聞かせやすく、「ぴょん」「そーっと」「ぱしゃん！」の擬音が心地よいです。
- **直し先の判定**: 3段階とも合格です。

### ② 汎用5軸チェック
- **整合**: 合格
- **動機**: 合格（お気に入りを汚したくない気持ち→光の誘い）
- **結束**: 合格（赤い長ぐつ×3つの水たまり×小さな虹が1本で完結）
- **バランス（引き算）**: 合格（絵本規模のお手本）
- **表現**: 合格`;

  const scenarioBoard = buildScenarioBaseNodes(
    {
      title,
      genre: '日常・おでかけ絵本',
      medium: '幼児絵本',
      length: 'picture-book',
      logline: '雨あがりの朝、お気に入りの赤い長ぐつを履いたユウが、3つの水たまりで小さな冒険に出かける。',
      settingSummary: '玄関先から大きな水たまりを通り、角のパン屋さんまで続く雨あがりの住宅地の小道。',
      protagonistSummary: 'ユウ（4歳）。黄色いレインコートにぴかぴかの赤い長ぐつ。',
      audienceFeeling: '声に出して読めるリズムの楽しさと、水しぶきの中の小さな発見で笑顔になる',
    },
    {
      synergy: 'simple-joy-chain',
      opening: 'everyday-wonder',
      promiseBeyond: 'refrain-flip',
      conflict: 'duty-vs-style',
      stressArc: 'loss-and-release',
      twistReversal: 'gift-in-disguise',
      emotionCurve: 'man-in-hole-sharp',
      subplot: 'hidden-gift',
    },
    {
      synergy: {
        synergyMode: 'simple-joy',
        anchorMotif: 'ぴかぴかの赤い長ぐつと3つの水たまり',
      },
      craft: {
        pacingCurve: 'jo-ha-kyu',
        techniques: ['refrain', 'last-image'],
        rhetoricDevices: ['climax-gradation', 'refrain-shift'],
        semanticContrastRule: '幼児絵本のため難しい逆接や対立語は避け、擬音とサイズの変化だけで楽しく対比する。',
        signatureLinePlan: '「ぴょん！」→「そーっと」→「ぱしゃん！」の3段漸層で最後の虹へつなぐ。',
      },
    },
  );
  const spineNode = scenarioBoard.nodes.find((n) => n.id === 's-spine');
  if (spineNode) spineNode.params.spineDepth = '軽め（絵本・掌編：3ビート因果のみ）';
  const bpCriticNode = scenarioBoard.nodes.find((n) => n.id === 's-bp-critic');
  if (bpCriticNode) bpCriticNode.params.strictness = '軽め（絵本・掌編向けリズム重視）';
  const setOut = (nid, text) => {
    const n = scenarioBoard.nodes.find((x) => x.id === nid);
    if (n) { n.output = text; n.origin = '完成見本'; n.stale = false; }
  };
  setOut('s-contest', contestOut);
  setOut('s-spine', spineOut);
  setOut('s-blueprint', bpOut);
  setOut('s-bp-critic', bpCriticOut);
  setOut('s-draft', v2);
  setOut('s-critic', criticOut);

  const charBoard = buildCharacterBaseBoard(
    {
      name: 'ユウ',
      role: '雨あがりにおでかけする4歳の子',
      ageLook: '4歳・丸いほっぺと元気な足取り',
      silhouette: '黄色いレインコート、ぴかぴかの鮮やかな赤い長ぐつ、小さなカエルの傘',
      palette: 'サニーイエロー × アップルレッド × レインドロップブルー',
      signatureMark: 'つやつやの赤い長ぐつ、フードの丸い留めボタン',
      desireAndFear: 'ぴかぴかの長ぐつを汚したくないけれど、大きな水たまりの中を覗いてみたい',
      speechSample: '「えいっ、ぱしゃん！」',
    },
    { charPersona: 'pure-curiosity-round', charArtDir: 'art-gouache' },
  );
  const cProf = charBoard.nodes.find((n) => n.id === 'c-profile');
  if (cProf) {
    cProf.output = `## 人物設定・絵本造形｜ユウ（4）\n- **シェイプランゲージ**: 丸ベース（丸いフード・丸いほっぺ・ぽってり長ぐつ）\n- **画風**: 不透明水彩ガッシュ＆色鉛筆輪郭の絵本原画タッチ\n- **配色（60-30-10）**: クリーム画用紙60% / 黄色レインコート30% / 赤い長ぐつ10%`;
    cProf.origin = '完成見本';
  }
  const cTurn = charBoard.nodes.find((n) => n.id === 'c-turn');
  if (cTurn) { cTurn.image = '/art/boots/turnaround.jpg'; cTurn.output = 'ユウの4面図（絵本水彩タッチ）'; cTurn.origin = '新規生成アート'; }
  const cExpr = charBoard.nodes.find((n) => n.id === 'c-expr');
  if (cExpr) { cExpr.image = '/art/boots/expressions.jpg'; cExpr.output = 'ユウの4表情シート（わくわく・好奇心・迷い・満面の笑顔）'; cExpr.origin = '新規生成アート'; }
  const cCost = charBoard.nodes.find((n) => n.id === 'c-costume');
  if (cCost) { cCost.image = '/art/boots/costume.jpg'; cCost.output = '黄色いレインコート・赤い長ぐつ・カエルの傘シート'; cCost.origin = '新規生成アート'; }

  const worldBoard = buildWorldBaseBoard(
    {
      worldName: '雨あがりの朝のパン屋さんへの道',
      oneLinePicture: '雨が上がったばかりの住宅地の小道に、お空を映した水たまりがきらきら並んでいる。',
      coreRule: '水たまりはぜんぶで3つ。ちいさな・まん中・いちばん大きな水たまりの順にステップアップする。',
      spatialMap: 'おうちの玄関 ━━ 小・中・大の水たまり ━━ 角のパン屋さん',
      dailyLife: '雨あがりに朝のパンを買いに出かける小さな冒険。',
      customsAndFood: '「ぴょん」「そーっと」「ぱしゃん！」の3拍子。',
      languageRule: '3〜6歳にすっと届くひらがな中心の言葉だけを使う。',
    },
    { worldDesign: 'wd-storybook', worldArtDir: 'w-art-gouache' },
  );
  const wCul = worldBoard.nodes.find((n) => n.id === 'w-culture');
  if (wCul) { wCul.output = '## 世界観メモ｜雨あがりの小道\n\n- 玄関からパン屋さんまで一直線の見通しのよい小道。'; wCul.origin = '完成見本'; }
  const wLang = worldBoard.nodes.find((n) => n.id === 'w-lang');
  if (wLang) { wLang.output = '## リズムと言葉｜雨あがりの小道\n\n- 3拍子の擬音（ぴょん→そーっと→ぱしゃん！）だけを繰り返す。'; wLang.origin = '完成見本'; }
  const wBrief = worldBoard.nodes.find((n) => n.id === 'w-brief');
  if (wBrief) { wBrief.output = '## 氷山フィルタ｜雨あがりの小道\n\n### ① 10秒で絵が浮かぶ前提\n光る水たまりが3つ並んだ雨あがりの小道。\n\n### ② 位置関係\n玄関 ━━ 3つの水たまり ━━ パン屋さん'; wBrief.origin = '完成見本'; }
  const wReg = worldBoard.nodes.find((n) => n.id === 'w-region');
  if (wReg) { wReg.image = '/art/boots/region-art.jpg'; wReg.output = '雨あがりの住宅地の小道（絵本俯瞰アート）'; wReg.origin = '新規生成アート'; }
  const wScn = worldBoard.nodes.find((n) => n.id === 'w-scene');
  if (wScn) { wScn.image = '/art/boots/scene-art.jpg'; wScn.output = '大きな水たまりと小さな虹のキービジュアル'; wScn.origin = '新規生成アート'; }

  const edScV1 = { id: 'ed-boots-sc-1', kind: 'scenario', number: 1, title: `${title} v1`, createdAt: now, sourceEditionIds: [], summary: '初稿', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: 'シナリオ執筆・改稿', medium: 'text', value: v1 }] };
  const edChV1 = { id: 'ed-boots-ch-1', kind: 'character', number: 1, title: 'ユウ設定画', createdAt: now, sourceEditionIds: [edScV1.id], summary: '多面図・表情・衣装', parts: [{ nodeId: 'c-turn', nodeType: 'char-turnaround', label: '多面図', medium: 'image', image: '/art/boots/turnaround.jpg' }] };
  const edWdV1 = { id: 'ed-boots-wd-1', kind: 'world', number: 1, title: '雨あがりの小道', createdAt: now, sourceEditionIds: [edScV1.id], summary: '地域画・場面画', parts: [{ nodeId: 'w-scene', nodeType: 'world-scene-art', label: '場面画', medium: 'image', image: '/art/boots/scene-art.jpg' }] };
  const edScV2 = { id: 'ed-boots-sc-2', kind: 'scenario', number: 2, title: `${title} v2`, createdAt: now, sourceEditionIds: [edChV1.id, edWdV1.id], summary: 'リズム調整済み決定版', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: 'シナリオ執筆・改稿', medium: 'text', value: v2 }] };

  const scCharIn = scenarioBoard.nodes.find((n) => n.id === 's-char-in');
  const scWorldIn = scenarioBoard.nodes.find((n) => n.id === 's-world-in');
  if (scCharIn) scCharIn.params.editionId = edChV1.id;
  if (scWorldIn) scWorldIn.params.editionId = edWdV1.id;

  return {
    id,
    title,
    tagline: 'ぴょん、そーっと、ぱしゃん！ 雨あがりの3つの水たまりで見つけた小さな虹。',
    genre: '日常・おでかけ絵本',
    medium: '幼児絵本',
    accent: '#059669',
    badge: '完成見本',
    coverImage: '/art/boots/scene-art.jpg',
    showcase: true,
    createdAt: now,
    updatedAt: now,
    boards: { scenario: scenarioBoard, character: charBoard, world: worldBoard },
    editions: [edScV1, edChV1, edWdV1, edScV2],
    roundtripLog: [
      { id: 'rt-r1', at: now, direction: 'scenario-to-specialists', editionId: edScV1.id, label: 'シナリオ v1 をキャラクター・世界観へ送信' },
      { id: 'rt-r2', at: now, direction: 'specialist-to-scenario', editionId: edChV1.id, label: '赤い長ぐつの高彩度コントラストを反映して決定版完成' },
    ],
    xray: [
      { id: 'xr-r1', tag: 'opening', board: 'scenario', nodeId: 's-open', quote: 'ぴかぴかの あかい 長ぐつを はきました', title: 'お気に入りの目印（1行で掴む）', explain: '「汚したくない大事な長ぐつ」を最初に示すだけで、幼児にも迷いの理由が一瞬で伝わります。' },
      { id: 'xr-r2', tag: 'spine', board: 'scenario', nodeId: 's-spine', quote: '「そーっと、そーっと」', title: '引き算の3ビート因果', explain: '重い葛藤や過去事情を入れず、小（ぴょん）→中（そーっと）→大（ぱしゃん！）のリズムに絞っています。' },
      { id: 'xr-r3', tag: 'beyond', board: 'scenario', nodeId: 's-twist', quote: 'ちいさな、ちいさな 虹が ぴかりと うかびました', title: '「汚れた」から「見つけた」への反転', explain: '避けていた水たまりに飛び込んだからこそ出会えるごほうびが、小さな虹の1カットです。' },
      { id: 'xr-r4', tag: 'character', board: 'character', nodeId: 'c-turn', quote: 'ぴかぴかより、なんだか ちょっと かっこいい', title: '前向きな読後感', explain: '説教なしで「やってみたら楽しかった」の肯定感で絵本を気持ちよく閉じます。' },
    ],
  };
}
