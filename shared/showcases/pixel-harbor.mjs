// 作品9：ドット港の、配達まちがい大騒動（v7 6軸脱AIアート／喜劇エスカレーション・大オチ型／児童読み物・ショートショート）
// 6軸画風: retro-pixel-diorama（ドット絵・3/4箱庭ミニチュア調／strict-pixel-grid）
// 視点ロック: third-limited（見習い配達員コタ視点・純粋読み物・脚本ト書きゼロ）
// 2段目のWhy＋棄却代替案: 3軒を順に回ると残り5分では間に合わず、黙って逃げれば大惨事になる。
//   全員が9:58に中央桟橋の式典広場へ集まる時刻表と、親方が箱の底に押した焼き印に気づき一斉交換で解決する。

import { buildScenarioBaseNodes, buildCharacterBaseBoard, buildWorldBaseBoard } from './builders.mjs';

export function buildPixelHarborShowcase(now = '2026-12-26T00:00:00.000Z') {
  const id = 'showcase-pixel-harbor';
  const title = 'ドット港の、配達まちがい大騒動';

  const v1 = `## ドット港の、配達まちがい大騒動（初稿 v1）

赤レンガ屋根が並ぶミドリ港で、配達見習いのコタは3つの青い木箱（酵母壺・目覚まし時計・くす玉）の黄色い荷札リボンをほどいてしまい、全部あべこべに届けてしまう。3軒を順番に回っても時間切れになるため、9:58に全員が集まる中央桟橋の広場と箱の底の焼き印を使って一斉交換する。時計は壊れた出航ベルの代わりになり、式典が大成功する。`;

  const v2 = `## ドット港の、配達まちがい大騒動

朝九時四十五分。赤レンガの屋根と木造の桟橋がきちっと並ぶミドリ港は、定期連絡船の出発を待つにぎやかな声であふれていた。

出航のラッパが鳴るのは、十時ぴったり。あと十五分だ。

見習い配達員のコタは、赤いキャップ帽をぐいっと直して、荷台に積んだ三つの荷物を見下ろした。どれもおそろいの青い木箱と、黄色い荷札のリボンが結んである。

一つめは、パン屋さんへ届ける「元気にふくらむ酵母壺」。二つめは、時計屋さんへ届ける「港じゅうに響く大音量目覚まし時計」。そして三つめは、港長さんへ届ける「式典用の大きなくす玉」だった。

「急げ急げ、見習いは足がいのちだぞ！」

親方のガルドが豪快に笑いながら、最後の木箱の底をぽんと叩いて送り出す。コタははりきって木造の階段をかけ上がった――のだが、角を曲がった勢いで足をすべらせ、どすんと尻もちをついてしまった。

三つのおそろいの青い木箱から、黄色い荷札のリボンがするりとほどけて、石畳の上でまざり合ってしまう。

「あわわっ、どうしよう！」

コタはあわててリボンを結び直し、坂の上のパン屋さん、灯台そばの時計屋さん、中央桟橋の港長さんへと、全力で走り回って配り終えた。

時計の針が、九時五十三分をさしたころ。背中の後ろから、とんでもない声がとびこんできた。

「おいコタ！　この酵母、カチコチ鳴って元気すぎやしないか！」

パン屋のおばちゃんが、窯の横から青い木箱を抱えて顔を真っ赤にしている。続けて時計屋さんからも、「コタくん、このからくり時計、ひもが一本しか出てないんだが、引っぱれば鳴るのかい！」という明るい声が響いた。

しかも中央桟橋では、港長さんが「いやあ、今年のくす玉はずっしり豪華だな！」と喜びながら、ふくらみはじめた酵母壺を来賓たちの頭の上へ高々と掲げているではないか。

頭が真っ白になったコタは、息を切らしながら考えた。

今から三軒を順番に走って取り替えて回る案なら、まず思いつく。けれど、パン屋さんの坂道と時計屋さんの灯台道は正反対だ。残り五分では、どう走っても間に合わない。

かといって、このまま知らんぷりで逃げ出せば、窯の横で大音量時計が爆発みたいに鳴り、港長さんの頭の上から酵母がどぼんとふき出して、十時の式典がめちゃくちゃになってしまう。

「ぼく、黄色い荷札ばっかり見て、中身をたしかめなかったんだ……」

コタはしゃがみ込み、手元に残っていた荷札のかけらを見つめた。その瞬間、朝に親方ガルドが木箱の底をぽんと叩いた手つきを思い出した。

「そうだ！　親方はいつも、おっちょこちょいなぼくのために、木箱の底へ配達先の焼き印を押してくれてるんだ！」

しかも、時刻表を見ればわかる。九時五十八分には、パン屋さんも時計屋さんも港長さんも、連絡船の見送りのためにみんな中央桟橋の式典広場へ集まってくるのだ。

九時五十五分。コタは町じゅうに響く声で叫びながら、中央桟橋へ駆け戻った。

「パン屋さん、時計屋さん、港長さん！　青い木箱を抱えたまま、みんな広場の真ん中へ集合してくださいっ！」

九時五十八分。息を弾ませて広場にそろった三人へ、コタはぺこりと頭を下げて全部打ち明けた。それから、三つのおそろいの青い木箱をくるりと裏返し、底に押された焼き印――パンの形、歯車の形、いかりの形を指さして、くるくるっと入れ替える。

ちょうどその瞬間だった。十時ちょうどを告げるはずの桟橋の出航ベルが、「ガチャン」とさびた音を立てて壊れてしまったのだ。

港長さんがあわてたその一秒後――時計屋さんが受け取った大音量目覚まし時計の針が十時をさし、「ジリリリリリンッ！」と港じゅうに愉快な音が鳴り響いた。

船長がにやりと笑って合図を送り、続けて港長さんがくす玉のひもを引くと、色とりどりの紙吹雪が青空へぱっと舞い上がる。そこへパン屋さんの酵母壺から、あまくて香ばしい焼き立てパンの匂いがふわりと広がり、桟橋じゅうから大きな歓声と拍手がわき上がった。

「はっはっは！　見事な大成功じゃないか、コタ！　次からはちゃんと底も見るんだぞ！」

黄色い荷札のリボンと色紙にまみれたコタは、赤いキャップ帽を押さえて大きくうなずいた。

「見ますとも、今度こそ黄色い荷札も底の印も！」

---
## 制作メモ（v7 6軸脱AIアート・厳密ドット格子・喜劇エスカレーション）
- **展開構造の型**: \`comedy-escalation\`（勘違いの雪だるま加速 → 代替案棄却 → 2段目のWhyによる一斉交換奇策 → 壊れた出航ベルを救う大オチ）。
- **視点・人称ロック**: \`third-limited\`（コタ視点・児童読み物）。脚本ト書きゼロ。コタ＝「ぼく」、親方＝「わし」完全固定。
- **2段目のWhyと代替案棄却**: 3軒順番回収は坂道が正反対で時間切れ、逃亡は大惨事のため棄却。親方の焼き印と9:58の広場集合時刻表で一斉交換する。
- **修辞法**: 倒置法（「見ますとも、今度こそ黄色い荷札も底の印も！」）。`;

  const contestOut = `## 多案コンペ＆辛口選考｜${title}
*展開構造: comedy-escalation ／ 案数: 3案から厳選*

- **案A（ただ走って返しに行く案）**: 慌てて走り回ってギリギリ間に合う。→ *2段目のWhyと大オチが弱い*
- **案B（底の焼き印×9:58広場集合×壊れた出航ベル救済案）**: 3人の勘違いを広場へ一堂に集めて一斉交換し、目覚まし時計が壊れた出航ベルの代わりになって大成功。→ **採用（5/5/5/5/5）**`;

  const spineOut = `## 因果設計・仕掛け結束｜${title}
*規模: 児童読み物・ショートショート ／ 展開構造: \`comedy-escalation\`（喜劇エスカレーション・大オチ型）*

### ① 時系列・因果チェーン
1. **9:45**: 親方が木箱の底を叩いてコタを送り出す（焼き印の伏線）。階段で転び、おそろいの青い木箱と黄色い荷札リボンが入れ替わる。
2. **9:53**: パン屋（時計）・時計屋（くす玉）・港長（酵母壺）の3軒がそれぞれ勘違いで大騒ぎ。
3. **9:55**: 順番回収（時間切れ）と逃亡（大惨事）を棄却し、焼き印と9:58の広場集合に気づいて呼び集める。
4. **9:58**: 中央桟橋の広場で焼き印を確認して一斉交換。
5. **10:00**: 出航ベルが故障した瞬間、目覚まし時計が鳴り響き、くす玉とパンの香りで式典が大成功。

### ② 人物別の既知・未知表と確定事実境界
| 人物 | 序盤で知っていること | 未知 | 知るタイミング |
| --- | --- | --- | --- |
| コタ | 3つの荷物・出航10:00・9:58の広場集合 | 親方の焼き印の活用（転倒直後は失念） | 9:54 |
| 親方 | 箱の底の焼き印（パン・歯車・いかり） | 階段でリボンが入れ替わったこと | 9:58 |
- **確定事実境界**: 魔法は使わず、時刻表・焼き印・目覚まし時計の物理機能だけで解決する。

### ③ 物理・時間検算
- 9:45出発 → 9:53発覚 → 9:55集合呼びかけ → 9:58交換 → 10:00出航＆大オチ。

### ④ 引き算の設計
- 悪役は一切出さず、港町の3軒と親方・コタ・おそろいの青い木箱だけに絞る。

### ⑤ 仕掛け結束マップ（comedy-escalation）
- 共通モチーフ: **おそろいの青い木箱と、黄色い荷札のリボン**
- ① ズレ・企み → 3つの青い木箱のリボンが階段で入れ替わってしまう
- ② 強気な勘違い＆ペース握り → パン屋・時計屋・港長がそれぞれの箱を別物だと信じ込み、コタの誘導が追いつかず掛け合いが暴走する
- ③ すれ違い加速 → 窯横の時計・紐を引きかけるくす玉・頭上の酵母壺で限界まで膨らむ
- ④ 限界のボロ → 順番回収も逃亡もできず、コタが早とちりを反省して広場へ集合させる
- ⑤ 共通モチーフで痛快オチ → 底の焼き印で交換した瞬間、壊れた出航ベルを時計が救い、式典が大成功
- ⑥ サブプロット結束先 → 親方が押してくれていた底の焼き印が広場で全員を救う
- ⑦ サブプロットの2段目のWhy → 3軒を順に回ると坂道が正反対で残り5分では間に合わず、黙って逃げれば窯横の時計と頭上の酵母で大惨事。だから9:58の集合時刻と底の焼き印で一斉交換する

### ⑥ 視点（POV）＆人称・口調ロック表
- 視点モード: \`third-limited\`（コタ視点・児童読み物）
| 人物 | 一人称 | 二人称・呼称 | 口調・語尾 | 切替条件 |
| --- | --- | --- | --- | --- |
| コタ | ぼく | 親方・パン屋さん | 元気で素直な口調 | 固定 |
| 親方 | わし | コタ | 豪快で心配性な口調 | 固定 |

### ⑦ 相手役（対立者・相棒）の行動原理と関係変化
- **親方ガルド**: 厳しく叱るだけの上司ではなく、おっちょこちょいなコタのために箱底へ焼き印を仕込んでいた頼れる相棒。序盤の「せっかちな師匠」から「成長を見守って笑う相棒」へ変化する。`;

  const bpOut = `## プロット（場面構成・S1〜S4）｜${title}
- 展開構造: **comedy-escalation（喜劇エスカレーション・大オチ型）**
- 共通モチーフ: **おそろいの青い木箱と、黄色い荷札のリボン**

### S1 配達まちがい発生（9:45）
- 階段で転び、おそろいの青い木箱の黄色い荷札リボンが全部入れ替わる。

### S2 3軒の勘違い加速＆代替案棄却（9:53）
- パン屋・時計屋・港長の勘違いが大騒ぎに。順番回収は時間切れ、逃亡は大惨事のため棄却。

### S3 焼き印＆9:58広場集合で合流（9:55〜9:58）
- 親方が底に押した焼き印と広場集合時刻に気づき、全員を一斉交換で救う。

### S4 壊れたベルを救う大オチ（10:00）
- 故障した出航ベルの代わりに大音量時計が鳴り、くす玉とパンの香りで大成功。`;

  const bpCriticOut = `## プロット審査（執筆前ゲート・汎用5軸）｜${title}
- 因果の背骨段階: **合格** — 15分間の時刻検算・親方の焼き印の伏線・コタ「ぼく」ロックすべて整合。
- 構成（プロット）段階: **合格** — 3軒同時勘違いと一斉交換・ベル故障救済のリズムが爽快。
- 判定: **合格（執筆へ進んでOK）**`;

  const criticOut = `## 最終診断（3段階切り分け＋汎用5軸）｜${title}
- **因果の背骨段階**: **合格** — 時系列・物理条件・相手役親方の気遣いすべて整合。
- **構成（プロット）段階**: **合格** — 勘違い加速から大オチへの流れが児童読み物として抜群。
- **言葉・表現（執筆）段階**: **合格** — 明るく弾むテンポと締めの倒置法が効果的。
- **直し先の判定**: すべて合格です。`;

  const scenarioBoard = buildScenarioBaseNodes(
    {
      title,
      genre: '冒険コメディ・箱庭ミステリー',
      medium: '児童読み物',
      length: 'children-short',
      logline: '箱庭の港町で3つの青い木箱の荷札が入れ替わり大騒ぎ！見習い配達員コタが親方の焼き印と集合時刻表で一斉交換し、式典を救う。',
      settingSummary: '赤レンガ屋根と木造桟橋が並ぶ、単一3/4見下ろし箱庭の港町「ミドリ港」。',
      protagonistSummary: 'コタ（11歳）。赤いキャップ帽と黄色いマフラー、青いオーバーオールを着た元気な見習い配達員。',
      audienceFeeling: 'わちゃわちゃ楽しい勘違いと、気持ちよくまとまる大オチの爽快感',
      coreAnchor: 'おそろいの青い木箱と、黄色い荷札のリボン',
    },
    {
      synergy: 'comedy-domino',
      opening: 'mystery-countdown',
      promiseBeyond: 'double-payoff',
      conflict: 'win-vs-together',
      stressArc: 'loss-and-release',
      twistReversal: 'gift-in-disguise',
      emotionCurve: 'cinderella-wave',
      craft: 'slapstick-timing',
      subplot: 'quiet-ally-thread',
    },
    {
      synergy: {
        synergyMode: 'comedy-escalation',
        anchorMotif: 'おそろいの青い木箱と、黄色い荷札のリボン',
        worldOppression: '出航ラッパまで15分しかない港町で、3つの木箱の荷札リボンがほどけてしまう',
        woundAndReaction: '慌てて結び直したせいで3軒すべてに別物を届け、勘違いが雪だるま式に膨らむ',
        empathyGoal: '大惨事になる前に正しい荷物を正しい相手へ届け、10時の出航式典を守る',
        selfLimitConflict: '順番回収は坂道が正反対で間に合わず、逃亡すれば窯横の時計と頭上の酵母が大惨事に',
        expectationPayoff: '親方の底の焼き印と9:58の広場集合時刻に気づき、全員で一斉交換する',
        beyondAndRelease: '故障した出航ベルの代わりに時計が鳴り、くす玉とパンの香りで式典が史上最高の大成功に',
        subplotBinding: '冒頭で親方が箱の底を叩いた焼き印の伏線が、9:58の中央桟橋で合流する',
      },
      subplot: {
        whyCantJustAsk: '3軒とも別々の場所にいて、荷札を外から見ただけでは中身が見分けられない',
        urgencyBackstory: '定期連絡船の出航式典（10:00）まで残り5分しかない',
        parallelThread: '親方ガルドがおっちょこちょいなコタのために箱底へ押してくれていた配達先の焼き印',
        mergeBeat: '9:58の中央桟橋で3つの箱を裏返し、焼き印を見せて一斉交換する瞬間に合流する',
        deepWhy: '3軒を順番に走ると坂道が正反対で残り5分では間に合わず、黙って逃げれば窯横で時計が鳴り港長の頭上で酵母が噴き出す大惨事。だからこそ9:58の広場集合と底の焼き印で一斉交換するのが唯一の解',
        rejectedAlternative: '順番に走って回収する案は坂道が離れていて時間切れになり、黙って逃げる案は式典が大惨事になるため棄却した',
        whyDraftEvidence: '順番／間に合わない／逃げ出せば／大惨事／焼き印／中央桟橋',
        whyPayoffLink: '一斉交換がそのまま故障した出航ベルを救う大オチにつながる',
        groundedFacts: '時刻表・焼き印・時計のアラーム機能のみで成立する楽しい箱庭コメディ',
      },
      craft: {
        pacingCurve: 'comedy-escalation',
        techniques: ['suspense', 'fair-clue', 'reversal', 'last-image'],
        rhetoricDevices: ['anastrophe', 'refrain-shift'],
        semanticContrastRule: '「色だけで早とちりする黄色い荷札」と「中身を確かめる底の焼き印」を対比させる。',
        signatureLinePlan: '締めの「見ますとも、今度こそ黄色い荷札も底の印も！」で元気に着地する。',
      },
    },
  );
  const spineNode = scenarioBoard.nodes.find((x) => x.id === 's-spine');
  if (spineNode) {
    spineNode.params.povMode = 'third-limited';
    spineNode.params.voiceLedger = 'コタ｜ぼく｜親方・パン屋さん｜元気で素直な口調｜固定\n親方｜わし｜コタ｜豪快で心配性な口調｜固定';
  }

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
      name: 'コタ',
      role: '11歳・港町ミドリ港の元気で見習いな配達員',
      ageLook: '11歳・2頭身寄りの愛嬌あるレトロドット造形（16〜24色限定パレット）',
      silhouette: '赤いキャップ帽、なびく黄色いマフラー、青いオーバーオール、茶色の配達バッグ',
      palette: '赤レンガ × 海ブルー × 黄色いマフラー × クリーム',
      signatureMark: '黄色い荷札リボンと、赤いキャップ帽',
      desireAndFear: '町のみんなに頼られる一人前の配達員になりたいが、つい早とちりしてしまう',
      speechSample: '「見ますとも、今度こそ黄色い荷札も底の印も！」',
    },
    { charPersona: 'pure-curiosity-circle', charArtDir: 'art-pixel-diorama' },
    {
      charPersona: {
        voiceSignature: 'コタ＝「ぼく／親方」、親方＝「わし／コタ」で固定',
        counterpartCore: '親方ガルドは厳しいだけでなく、コタの失敗を先回りして焼き印で助ける優しい師匠',
        arcShift: '荷札だけで走る慌てん坊 → 底の焼き印と時刻表で全員を救う頼もしい配達員',
      },
    },
  );
  const cProf = charBoard.nodes.find((n) => n.id === 'c-profile');
  if (cProf) {
    cProf.output = `## 人物設定・魅力＆口調ロック｜コタ（11）

### 造形パターン＆二面性
- **魅力パターン**: 純粋な好奇心＆リズム型（まっすぐな行動力と愛嬌）
- **シェイプランゲージ**: 丸ベース（丸い赤キャップ・ころんとした青い木箱）
- **一人称・呼称ロック**: コタ「ぼく／親方」・親方「わし／コタ」（全編固定）

### 6軸脱AI画風（ドット絵・3/4箱庭ミニチュア調）
- **表現メディア**: 320×180相当の均一ドット格子・ニアレストネイバー拡大の16ビット期ドット絵
- **主線ポリシー**: 1ドット単位の階段状エッジ・1px濃紺輪郭線（アンチエイリアス不使用）
- **頭身**: 2頭身寄りの愛嬌あるドット造形
- **投影パース**: 全建物・桟橋・人物を単一の3/4見下ろし正投影タイルグリッドに厳密統一
- **光・艶抑制**: 限定16〜24色パレットと規則ディザリングのみ
- **禁止指定**: 側面ビューと俯瞰ビューの混在・パース歪み・アンチエイリアス・発光ブルーム・文字やUIを禁止`;
    cProf.origin = '完成見本';
  }
  const cTurn = charBoard.nodes.find((n) => n.id === 'c-turn');
  if (cTurn) { cTurn.image = '/art/harbor/turnaround.jpg'; cTurn.output = 'コタの3方向ドットスプライト（厳密ドット格子・限定パレット）'; cTurn.origin = '新規生成アート'; }
  const cExpr = charBoard.nodes.find((n) => n.id === 'c-expr');
  if (cExpr) { cExpr.image = '/art/harbor/expressions.jpg'; cExpr.output = 'コタの4表情ドット顔グラフィック（厳密ドット格子）'; cExpr.origin = '新規生成アート'; }
  const cCost = charBoard.nodes.find((n) => n.id === 'c-costume');
  if (cCost) { cCost.image = '/art/harbor/costume.jpg'; cCost.output = '赤キャップ・青い木箱3つ・黄色い荷札リボン・酵母壺・時計・くす玉'; cCost.origin = '新規生成アート'; }

  const worldBoard = buildWorldBaseBoard(
    {
      worldName: 'ミドリ港（箱庭ドット港町）',
      oneLinePicture: '赤レンガ屋根のパン屋・時計工房・灯台・木造桟橋が1つの3/4見下ろし箱庭にぎゅっと並ぶ明るい港町。',
      coreRule: '定期連絡船の出航式典は10:00ちょうど。9:58に町の全員が中央桟橋の広場へ集まる。',
      spatialMap: '坂の上のパン屋 ━━ 中央桟橋の式典広場 ━━ 灯台そばの時計工房',
      dailyLife: '朝の焼きたてパンの匂い、カチコチ鳴る時計工房、木造桟橋に揺れる青い海と小舟。',
      customsAndFood: 'おそろいの青い木箱に黄色い荷札を結んで運ぶ港の配達ルール（底には親方の焼き印）。',
      languageRule: '声に出して読みやすい、元気でテンポのよい児童読み物トーン。',
    },
    { worldDesign: 'wd-storybook', worldArtDir: 'w-art-pixel-diorama' },
  );
  const wCul = worldBoard.nodes.find((n) => n.id === 'w-culture');
  if (wCul) { wCul.output = `## 世俗文化・制約・空間｜ミドリ港\n\n### 【表のルール】\n- 出航10:00・9:58集合の時刻表と、箱の底の焼き印ルール。\n### 【単一投影パース】\n- パン屋・時計工房・灯台・桟橋・人物のすべてを同一の3/4見下ろしタイルグリッドへ統一。`; wCul.origin = '完成見本'; }
  const wLang = worldBoard.nodes.find((n) => n.id === 'w-lang');
  if (wLang) { wLang.output = `## 言語体系・呼称｜ミドリ港\n\n- コタ「ぼく／親方」、親方「わし／コタ」の明るく弾むリズムで固定。`; wLang.origin = '完成見本'; }
  const wBrief = worldBoard.nodes.find((n) => n.id === 'w-brief');
  if (wBrief) { wBrief.output = `## 氷山フィルタ｜ミドリ港\n\n### ① 10秒で絵が浮かぶ前提\n赤レンガ屋根と木造桟橋が並ぶ箱庭の港町で、3つの青い木箱が入れ替わって大騒ぎになる。\n\n### ② 位置関係ミニ地図\n坂の上のパン屋 ━━ 中央桟橋広場 ━━ 時計工房`; wBrief.origin = '完成見本'; }
  const wReg = worldBoard.nodes.find((n) => n.id === 'w-region');
  if (wReg) { wReg.image = '/art/harbor/region-art.jpg'; wReg.output = 'ミドリ港の箱庭全体マップ（単一3/4見下ろし正投影ドット絵）'; wReg.origin = '新規生成アート'; }
  const wScn = worldBoard.nodes.find((n) => n.id === 'w-scene');
  if (wScn) { wScn.image = '/art/harbor/scene-art.jpg'; wScn.output = '中央桟橋の一斉交換と色紙が舞う祝祭（単一3/4見下ろしドット絵）'; wScn.origin = '新規生成アート'; }

  const edScV1 = { id: 'ed-hb-sc-1', kind: 'scenario', number: 1, title: `${title} v1`, createdAt: now, sourceEditionIds: [], summary: '初稿', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v1 }] };
  const edChV1 = { id: 'ed-hb-ch-1', kind: 'character', number: 1, title: 'コタ設定画（厳密ドット格子）', createdAt: now, sourceEditionIds: [edScV1.id], summary: '6軸脱AI・単一投影・3方向スプライト・4表情・アイテム', parts: [{ nodeId: 'c-turn', nodeType: 'char-turnaround', label: '多面図', medium: 'image', image: '/art/harbor/turnaround.jpg' }] };
  const edWdV1 = { id: 'ed-hb-wd-1', kind: 'world', number: 1, title: 'ミドリ港（単一3/4見下ろし箱庭マップ）', createdAt: now, sourceEditionIds: [edScV1.id], summary: '地域画・場面画', parts: [{ nodeId: 'w-scene', nodeType: 'world-scene-art', label: '場面画', medium: 'image', image: '/art/harbor/scene-art.jpg' }] };
  const edScV2 = { id: 'ed-hb-sc-2', kind: 'scenario', number: 2, title: `${title} v2`, createdAt: now, sourceEditionIds: [edChV1.id, edWdV1.id], summary: 'v7 決定版', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v2 }] };

  const scCharIn = scenarioBoard.nodes.find((n) => n.id === 's-char-in');
  const scWorldIn = scenarioBoard.nodes.find((n) => n.id === 's-world-in');
  if (scCharIn) scCharIn.params.editionId = edChV1.id;
  if (scWorldIn) scWorldIn.params.editionId = edWdV1.id;

  return {
    id,
    title,
    tagline: '箱庭の港町で3つの青い木箱の荷札が入れ替わり大騒ぎ！底の焼き印と広場集合で一斉交換して式典を救う。',
    genre: '冒険コメディ・箱庭ミステリー',
    medium: '児童読み物',
    accent: '#0D9488',
    badge: '完成見本',
    coverImage: '/art/harbor/scene-art.jpg',
    showcase: true,
    createdAt: now,
    updatedAt: now,
    boards: { scenario: scenarioBoard, character: charBoard, world: worldBoard },
    editions: [edScV1, edChV1, edWdV1, edScV2],
    roundtripLog: [
      { id: 'rt-hb1', at: now, direction: 'scenario-to-specialists', editionId: edScV1.id, label: 'v1 をキャラ・世界観へ送信' },
      { id: 'rt-hb2', at: now, direction: 'specialist-to-scenario', editionId: edChV1.id, label: '厳密3/4ドット格子×親方の焼き印×ベル救済大オチを反映し決定版完成' },
    ],
    xray: [
      { id: 'xr-hb1', tag: 'opening', board: 'scenario', nodeId: 's-open', quote: 'どれもおそろいの青い木箱と、黄色い荷札のリボンが結んである', title: '共通モチーフの提示', explain: '見た目が同じ3つの箱とリボンを最初に明示し、入れ替わりの勘違いを分かりやすく仕込みます。' },
      { id: 'xr-hb2', tag: 'spine', board: 'scenario', nodeId: 's-subplot', quote: '親方のガルドが豪快に笑いながら、最後の木箱の底をぽんと叩いて送り出す', title: '親方の焼き印のフェアな伏線', explain: '終盤の一斉交換の決め手になる焼き印を、冒頭の何気ない動作として置いておきます。' },
      { id: 'xr-hb3', tag: 'conflict', board: 'scenario', nodeId: 's-subplot', quote: '残り五分では、どう走っても間に合わない', title: '順番回収・逃亡の棄却', explain: '普通の回収策が時間切れになる物理制約を示し、広場集合の奇策を引き立てます。' },
      { id: 'xr-hb4', tag: 'beyond', board: 'scenario', nodeId: 's-beyond', quote: '大音量目覚まし時計の針が十時をさし、「ジリリリリリンッ！」と港じゅうに愉快な音が鳴り響いた', title: '二重のごほうび大オチ', explain: '荷物が正しく届いただけでなく、故障した出航ベルのピンチまで一気に解決します。' },
      { id: 'xr-hb5', tag: 'rhetoric', board: 'scenario', nodeId: 's-craft', quote: '見ますとも、今度こそ黄色い荷札も底の印も！', title: '倒置法での元気な結び', explain: '返事を先に置いて、成長とユーモアを歯切れよく残します。' },
    ],
  };
}
