// 作品3：七十二歳、詐欺師を落語に誘う（喜劇エスカレーション・大オチ型／ラジオドラマ・会話コメディ）
// 世界観・ターゲット・主人公・結末トーンをガラッと変えた異色作：
//   シニア×若者受け子／陽だまりの下町縁側／湿っぽさゼロの痛快掛け合いコメディ
//   synergyMode: 'comedy-escalation'
//   2段目のWhy: すぐ警察を呼ぶだけでは逃げて指示役が捕まらない。だから「落語の茶飲み」で引き止め、
//     本人の口から指示役の手順と罪の自白を録音しつつ笑って降参させるのが町内防犯会長トメの作戦。

import { buildScenarioBaseNodes, buildCharacterBaseBoard, buildWorldBaseBoard } from './builders.mjs';

export function buildRakugoScamShowcase(now = '2026-12-23T00:00:00.000Z') {
  const id = 'showcase-rakugo-scam';
  const title = '七十二歳、詐欺師を落語に誘う';

  const v1 = `## 七十二歳、詐欺師を落語に誘う（初稿 v1・往復前）

（SE：カタカタ……と急須の蓋が鳴る音）
陽だまりの下町縁側。72歳のトメ婆さんの家へ、21歳の受け子・ケンタが「銀行のキャッシュカード確認です」と押し掛けてくる。

トメはとぼけた顔で座布団とぬか漬けを出し、落語『芝浜』の調子でどんどん話を噛み合わなくする。ケンタは焦って「急いでるんで！」と嘘を重ねるたび、急須の蓋がカタカタ鳴って調子を狂わせる。

実はトメは町内の防犯会長で、最初から通報済み。警察が来るまでの10分間、逃げられずに指示役の名前まで話させるための「お芝居」だった。障子の向こうで町内仲間が笑いながら録音しており、最後はケンタが自分から「もうお茶ください……」と観念する大オチで終わる。`;

  const v2 = `## 七十二歳、詐欺師を落語に誘う

**形式**：ラジオドラマ・会話コメディ（SE・間を重視）
**登場人物**：トメ（72・町内防犯会長、落語狂い）／ケンタ（21・借り物のスーツがぶかぶかな受け子）／町内の面々（障子の裏）

（SE：ちりん、と風鈴。縁側の急須の蓋が、カタカタ……と小気味よく鳴る）

ケンタ「え、えーっと、銀行の特別保全課から参りました。口座が不正に使われる恐れがあるので、今すぐキャッシュカードと暗証番号を——」
トメ「あらまぁ、ご苦労さま！　で、今日はどの噺を？」
ケンタ「噺？　いえ、銀行の——」
トメ「ほれ、いいから上がりなさいよ。せっかくのお茶が冷めちゃう。ちょうどきゅうりのぬか漬けがいい塩梅なんだわ」

（SE：ずるっ、とケンタの靴が滑る。急須の蓋が、カタッ）

ケンタ「いや、急いでるんです！　時間がないのに！」
トメ「急いでるからこそ、座るんだよ。……あんた、スーツの袖、ずいぶん余ってるねぇ」
ケンタ（汗を拭く音）「あっ、いや、流行りです！　ビッグシルエットです！　それよりカード！」
トメ「へぇ、銀行さんも随分おしゃれになったもんだ。で、その『特別保全課』ってのは、落語で言うと『時そば』の一文ごまかす方かい？　それとも『まんじゅうこわい』のタダ食いの方？」
ケンタ「違います！　こっちは真面目に——いや、仕事なんです！　暗証番号を聞かないと、上の人に怒られるんですってば！」

（SE：ぴたり、と障子の向こうで誰かが吹き出すのを堪える音。急須の蓋、カタカタッ）

ケンタ「えっ、今なんか音しませんでした？」
トメ「気のせいだよ、ぬか床が発酵してんのさ。……それで？　その『上の人』ってのは、今どこから電話してくんの？」
ケンタ「赤羽の公衆電話——っ、いや、本店です！　本店！」
トメ「ほうほう、本店は赤羽の公衆電話にあると。随分と風通しがいい銀行だねぇ」

（SE：トメがぱちん、と扇子を開く乾いた音）

トメ「お兄ちゃん。さっきからその急須の蓋、聞いてたかい？」
ケンタ「蓋……？」
トメ「嘘がひとつ増えるたびに、カタカタ鳴るのさ。——お見通しだよ、最初から」

ケンタ「え……っ？」
トメ「私がすぐ『警察呼ぶぞ！』って叫んだら、あんたその足で走って逃げちまうだろ？　せっかく来たんだ、指示役の居場所も本人の声も、ぜーんぶお茶の間に置いていってもらいましょうよ」

（SE：すぱーん、と障子が開く音。どっと沸き上がる町内仲間たちの爆笑！）

シゲ（75）「赤羽の本店だってよ！　はっはっは！」
ヨネ（69）「お兄ちゃん、ぬか漬けも録音もバッチリだよ！」
ケンタ（ずっこける音）「うわぁぁ……！　もうダメだ……おばあちゃん、それ、反則っすよ！」
トメ「反則じゃないよ、落語の『サゲ』さ。ほれ、交番のお巡りさんが角まで来たよ。来る前に、もう一杯飲んでくかい？」

（SE：ぴっ、と小さく防犯ホイッスル。急須の蓋が、ことり、と静かに収まる）

ケンタ（泣き笑い）「……あーもう、いただきます。ぬか漬け、もう一枚ください……」
トメ「はいよ！　いい子だねぇ、その素直さで次は本当の仕事、見つけな！」

（SE：縁側いっぱいに広がる大爆笑。フェードアウト）

---
## 制作メモ（喜劇エスカレーション・2段目のWhy・修辞＆語彙意味論）
- **展開構造の型**: \`comedy-escalation\`（ズレ・企み → ペース握り・とぼけ → 連鎖エスカレーション → 逆転オチ・爆笑）。湿っぽい説教ゼロ、100%テンポと笑いで完結。
- **共通モチーフ**: 「急須の蓋のカタカタ音」と「ぬか漬け」。
- **2段目のWhy**: すぐ警察を呼べば受け子に逃げられて指示役が捕まらない。だからこそ防犯会長のトメが落語の茶飲みで引き止め、本人の口から「赤羽の公衆電話」を引き出す合理的作戦になっている。
- **修辞法**: 倒置法（「——お見通しだよ、最初から」）、3拍子の掛け合い漸層（銀行→赤羽→本店）で爆笑のオチを切る。`;

  const contestOut = `## 多案コンペ＆辛口選考｜${title}
*展開構造: comedy-escalation ／ 案数: 3案から厳選*

- **案A（お説教撃退案）**: 婆さんが怒鳴って警察を呼んで終わり。→ *笑いも逆転もない*
- **案B（落語ペース逆転×赤羽の本店オチ案）**: とぼけたトメ婆さんがぬか漬けと急須の蓋の音で受け子のペースを狂わせ、墓穴（赤羽の公衆電話）を録音して障子の裏から大爆笑のサゲで決める。→ **採用（5/5/5/5/5）**`;

  const spineOut = `## 因果設計・仕掛け結束｜${title}
*規模: 短編・ラジオドラマ ／ 展開構造: \`comedy-escalation\`（喜劇エスカレーション・大オチ型）*

### ① 時系列・因果チェーン
1. **開始前**: 防犯会長トメは町内仲間を障子の裏に隠し、ICレコーダーと通報手配を完了。
2. **冒頭（ズレ）**: ぶかぶかスーツの受け子ケンタが「特別保全課」を名乗って訪問。
3. **中盤（連鎖エスカレーション）**: トメが落語調とぬか漬けで座らせ、嘘が重なるたびに急須の蓋がカタカタ鳴るテンポでペースを奪う。
4. **山場（ボロ・墓穴）**: 焦ったケンタが「上の人」「赤羽の公衆電話」をうっかり口走る。
5. **結末（逆転オチ・爆笑）**: 扇子の一振りと障子オープンで町内中が爆笑し、ケンタも観念してぬか漬けをおかわりする。

### ② 人物別の既知・未知表と確定事実境界
| 人物 | 序盤で知っていること | 未知 | 知るタイミング |
| --- | --- | --- | --- |
| トメ・町内仲間 | 詐欺の手口・通報済み・録音中 | 指示役の連絡拠点（赤羽） | 中盤の墓穴 |
| ケンタ | 暗証番号を取る指示 | 障子の裏に町内仲間がいること | 終盤の障子オープン |
- **確定事実境界**: トメは防犯会長で最初から見抜いている。被害金は1円も渡していない。

### ③ 物理・時間検算
- 交番から徒歩5〜7分の到着待ち時間＝落語の掛け合い1席分のテンポ（約6〜8分）に完全一致。

### ④ 引き算の設計
- 暴言・暴力・暗い家庭事情の説教は一切入れず、痛快な会話劇と笑いだけで締める。

### ⑤ 仕掛け結束マップ（comedy-escalation）
- 共通モチーフ: **急須の蓋のカタカタ音と、きゅうりのぬか漬け**
- ① ズレ・企み → ぶかぶかスーツの受け子が「銀行の特別保全課」を騙って縁側へ押し掛ける
- ② ペース握り・とぼけ → 防犯会長トメが落語の茶飲みでとぼけ、あえて座布団とぬか漬けで座らせて主導権を握る
- ③ 共感できる目的 → 逃げられる前に、指示役の連絡先と本人の自白を笑いながら引き出す
- ④ 連鎖エスカレーション → スーツの袖→落語の喩え→「赤羽の公衆電話」と嘘のボロが雪だるま式に膨らみ急須の蓋が鳴る
- ⑤ 逆転オチ・爆笑 → 障子の裏から町内中が爆笑して登場し、最初から全部お見通しだった鮮やかな罠が決まる
- ⑥ 期待超えの余韻 → ケンタが泣き笑いで「ぬか漬け、もう一枚ください」と観念する爽快なサゲ
- ⑦ サブプロット結束先 → 障子の裏の仲間・通報・録音すべてが「急須の蓋とぬか漬け」の1つの縁側へ合流する
- ⑧ サブプロットの2段目のWhy → すぐ「警察だ」と叫べば逃げられて指示役が捕まらない。だから落語のとぼけで引き止めるのが防犯会長として最も合理的な作戦`;

  const bpOut = `## プロット（場面構成・S1〜S4）｜${title}
- 展開構造: **comedy-escalation（喜劇エスカレーション・大オチ型）**
- 共通モチーフ: **急須の蓋のカタカタ音ときゅうりのぬか漬け**

### S1 ズレと企み（縁側・開始）
- 急須の蓋が鳴る縁側へ「特別保全課」を名乗るケンタが来る。トメがとぼけてぬか漬けと座布団を差し出しペースを握る。

### S2 連鎖エスカレーション（ボロの加速）
- ぶかぶかスーツ→落語喩え→障子の物音を「ぬか床の発酵」と誤魔化し、焦ったケンタが「赤羽の公衆電話」と墓穴を掘る。

### S3 逆転オチ＆サブプロット合流
- 扇子をぱちんと開き「お見通しだよ、最初から」。障子が開き、通報・録音を済ませた町内仲間と爆笑が1度に合流する。

### S4 爽快なサゲ（爆笑の余韻）
- ケンタが観念して「ぬか漬け、もう一枚ください」とオチを決め、陽気な大爆笑で閉じる。`;

  const bpCriticOut = `## プロット審査（執筆前ゲート・汎用5軸）｜${title}
- 因果の背骨段階: **合格** — 交番到着5〜7分と掛け合い尺の整合、2段目のWhy、喜劇エスカレーション5段階が完璧です。
- 構成（プロット）段階: **合格** — 湿っぽさゼロで急須の蓋・ぬか漬けが全段に合流し、爆笑のサゲで閉じます。
- 判定: **合格（執筆へ進んでOK）**`;

  const criticOut = `## 最終診断（3段階切り分け＋汎用5軸）｜${title}
- **因果の背骨段階**: **合格** — 時間・既知/未知・2段目のWhyすべて整合。
- **構成（プロット）段階**: **合格** — 喜劇エスカレーションと大オチが鮮明。
- **言葉・表現（執筆）段階**: **合格** — 倒置法と落語のリズムが効き、語彙意味論・メタ漏洩ゼロ。
- **直し先の判定**: すべて合格です。`;

  const scenarioBoard = buildScenarioBaseNodes(
    {
      title,
      genre: '会話コメディ・落語',
      medium: 'ラジオドラマ',
      length: 'light-novel',
      logline: '72歳の町内防犯会長トメ婆さんが、押し掛けてきた21歳の受け子をぬか漬けと落語調で引き止め、笑い声いっぱいの罠で自白をいただく。',
      settingSummary: '陽だまりの下町商店街に建つ木造家屋の縁側と畳の茶の間。',
      protagonistSummary: 'トメ（72歳）。白髪のお団子に藍色×辛子色の和モダン羽織。落語好きの町内防犯会長。',
      audienceFeeling: '最初から最後までクスクス笑えて、最後の大オチでスカッとする',
      coreAnchor: '急須の蓋のカタカタ音ときゅうりのぬか漬け',
    },
    {
      synergy: 'comedy-turn-tables',
      opening: 'duty-twist',
      promiseBeyond: 'limit-trick',
      conflict: 'truth-vs-kindness',
      stressArc: 'loss-and-release',
      twistReversal: 'gift-in-disguise',
      emotionCurve: 'cinderella-wave',
      craft: 'pop-comedy',
      subplot: 'quiet-ally-thread',
    },
    {
      synergy: {
        synergyMode: 'comedy-escalation',
        anchorMotif: '急須の蓋のカタカタ音と、きゅうりのぬか漬け',
        worldOppression: 'おかしな詐欺の手口とぶかぶかスーツの受け子が陽だまりの縁側へ割り込んでくるズレ',
        woundAndReaction: '防犯会長トメがとぼけた落語口調で相手のペースをじわじわ崩して主導権を握る',
        empathyGoal: '逃げられる前に、指示役の連絡拠点と本人の自白を笑いながら録音する',
        selfLimitConflict: '袖の余り・落語喩え・赤羽の公衆電話と、ケンタの嘘とボロが雪だるま式に膨らみ急須の蓋が鳴り響く',
        expectationPayoff: '扇子の一振りで「お見通しだよ、最初から」と返し、障子の裏の町内仲間が一斉に爆笑で登場する',
        beyondAndRelease: 'ケンタが泣き笑いで「ぬか漬け、もう一枚ください」と観念する爽快なサゲ',
        subplotBinding: '障子の裏の録音班と交番への通報がすべて同じ縁側の合図1点へ合流する',
      },
      subplot: {
        whyCantJustAsk: 'すぐ正体を指摘すれば逃げられてしまうため、最後までとぼけて座らせる必要がある',
        urgencyBackstory: '交番のお巡りさんが到着するまでの約7分間、絶対に帰さず引き止めなければならない',
        parallelThread: '障子の裏で町内仲間が息を殺してICレコーダーを回し、警察へ連絡している',
        mergeBeat: '「赤羽の公衆電話」を言わせた直後、障子が一気に開いて爆笑と共に合流する',
        deepWhy: 'その場で追い返すだけでは指示役が捕まらず被害が減らない。だからとぼけた茶飲み話で自白と拠点を引き出すのが防犯会長の合理的な作戦',
        whyPayoffLink: '録音と逮捕の手配がすべて笑いながら完了し、被害ゼロで落語のサゲが決まる',
        groundedFacts: '被害金は1円も渡していない。暴力・暴言・湿っぽいお説教は一切入れない',
      },
      craft: {
        pacingCurve: 'comedy-escalation',
        techniques: ['suspense', 'reversal', 'register'],
        rhetoricDevices: ['anastrophe', 'climax-gradation'],
        semanticContrastRule: '落語の軽快な合いの手とスーツ男の焦りの対比を際立たせ、逆接対象ズレをゼロにする。',
        signatureLinePlan: '反転の決め台詞「——お見通しだよ、最初から」を倒置法で決める。',
      },
    },
  );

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
      name: 'トメ',
      role: '72歳・落語狂いの町内防犯会長',
      ageLook: '72歳・茶目っ気たっぷりの笑顔と背筋の伸びた所作',
      silhouette: '白髪のお団子ヘア、藍色×辛子色の現代和モダン羽織とエプロン',
      palette: 'インディゴブルー × マスタードイエロー × ウォームクリーム',
      signatureMark: '急須と折りたたみの扇子、ポケットの小さな防犯ホイッスル',
      desireAndFear: '町内を笑い声で守りたい。説教して逃がすのが一番もったいないと思っている',
      speechSample: '「——お見通しだよ、最初から」',
    },
    { charPersona: 'gap-trickster-circle', charArtDir: 'art-ukiyoe' },
  );
  const cProf = charBoard.nodes.find((n) => n.id === 'c-profile');
  if (cProf) {
    cProf.output = `## 人物設定・魅力設計｜トメ（72）

### 造形パターン＆二面性
- **魅力パターン**: 外見と内面のギャップ（老獪トリックスター）
- **シェイプランゲージ**: 混合ギャップ（丸いお団子・羽織 × 鋭く光る目尻と扇子）
- **表 vs 裏**: 表は「とぼけた穏やかな下町のおばあちゃん」／ 裏は「最初から録音も通報も済ませて場を回す策士」
- **記憶に残る癖**: 相手の嘘が増えるほど笑顔のままゆっくり急須の蓋を鳴らす

### 画風・60-30-10配色（現代浮世絵・和紙木版モダン）
- **60% ベース**: 和紙生成り・クリーム白
- **30% サブ**: 藍・墨（羽織・輪郭）
- **10% 差し色**: 辛子・朱（扇子・帯・座布団）
- **相棒温度差**: どっしり丸いトメ × 汗だくで角ばった受け子ケンタの対比`;
    cProf.origin = '完成見本';
  }
  const cTurn = charBoard.nodes.find((n) => n.id === 'c-turn');
  if (cTurn) { cTurn.image = '/art/rakugo/turnaround.jpg'; cTurn.output = 'トメの4面図設定シート'; cTurn.origin = '新規生成アート'; }
  const cExpr = charBoard.nodes.find((n) => n.id === 'c-expr');
  if (cExpr) { cExpr.image = '/art/rakugo/expressions.jpg'; cExpr.output = 'トメの4表情（とぼけ・ウインク・ドヤ顔・爆笑）'; cExpr.origin = '新規生成アート'; }
  const cCost = charBoard.nodes.find((n) => n.id === 'c-costume');
  if (cCost) { cCost.image = '/art/rakugo/costume.jpg'; cCost.output = '急須・ぬか漬け・扇子・座布団・防犯ホイッスル設定画'; cCost.origin = '新規生成アート'; }

  const worldBoard = buildWorldBaseBoard(
    {
      worldName: '陽だまりの下町縁側',
      oneLinePicture: '青い空と風鈴の下、陽の当たる木造家屋の縁側でお茶とぬか漬けの香りが漂う明るい下町。',
      coreRule: '嘘が増えるたびに急須の蓋がカタカタ鳴り、障子の裏の町内仲間が聞き耳を立てている。',
      spatialMap: '玄関土間 ━━ 畳の茶の間・縁側 ━━ 録音班の障子の裏',
      dailyLife: '朝はぬか床を混ぜ、午後は縁側で町内仲間と落語のラジオを聞いて笑う日々。',
      customsAndFood: '来客にはまずお茶ときゅうりのぬか漬け。防犯合図は扇子ぱちん。',
      languageRule: '落語の掛け合いテンポと江戸っ子気質の軽妙なリズム。',
    },
    { worldDesign: 'wd-lived-in', worldArtDir: 'w-art-ukiyoe' },
  );
  const wCul = worldBoard.nodes.find((n) => n.id === 'w-culture');
  if (wCul) {
    wCul.output = `## 世俗文化・暮らし・習慣｜陽だまりの下町縁側
*メソッド: 生活感リアリズム（ジブリ式ディテール） × 現代浮世絵・陽だまりハイキー*

### 【表のルール】
- どんな急ぎの来客も、まず縁側でお茶とぬか漬けを出してから話を聞く。
### 【氷山の水面下（五感・環境ストーリーテリング）】
- **五感アンカー**: ほうじ茶とぬか床の香り × 急須の蓋のカタカタ音・風鈴・扇子ぱちん。
- **環境語り**: 擦り減った畳、張り替えたばかりの障子の隙間、玄関の鉢植えと古い防犯ホイッスル。
- **町の暗黙ルール**: 困った合図が鳴ったら障子の裏に集まり、怒鳴らず「笑い」で包囲する。`;
    wCul.origin = '完成見本';
  }
  const wLang = worldBoard.nodes.find((n) => n.id === 'w-lang');
  if (wLang) { wLang.output = '## 会話リズム｜下町縁側\n\n- 短い掛け合い・SE（急須の蓋・扇子）・倒置法で耳だけで爆笑できる構成。'; wLang.origin = '完成見本'; }
  const wBrief = worldBoard.nodes.find((n) => n.id === 'w-brief');
  if (wBrief) { wBrief.output = '## 氷山フィルタ｜下町縁側\n\n### ① 10秒で浮かぶ情景\n陽の差す畳の茶の間と障子の隙間。\n\n### ② 空間\n玄関 ━━ 茶の間・縁側 ━━ 障子の裏'; wBrief.origin = '完成見本'; }
  const wReg = worldBoard.nodes.find((n) => n.id === 'w-region');
  if (wReg) { wReg.image = '/art/rakugo/region-art.jpg'; wReg.output = '陽だまりの昭和レトロ下町と縁側俯瞰アート'; wReg.origin = '新規生成アート'; }
  const wScn = worldBoard.nodes.find((n) => n.id === 'w-scene');
  if (wScn) { wScn.image = '/art/rakugo/scene-art.jpg'; wScn.output = '受け子にお茶を差し出し扇子を広げるトメ婆さんのキービジュアル'; wScn.origin = '新規生成アート'; }

  const edScV1 = { id: 'ed-rakugo-sc-1', kind: 'scenario', number: 1, title: `${title} v1`, createdAt: now, sourceEditionIds: [], summary: '初稿', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v1 }] };
  const edChV1 = { id: 'ed-rakugo-ch-1', kind: 'character', number: 1, title: 'トメ設定画', createdAt: now, sourceEditionIds: [edScV1.id], summary: '多面図・表情・衣装', parts: [{ nodeId: 'c-turn', nodeType: 'char-turnaround', label: '多面図', medium: 'image', image: '/art/rakugo/turnaround.jpg' }] };
  const edWdV1 = { id: 'ed-rakugo-wd-1', kind: 'world', number: 1, title: '下町縁側', createdAt: now, sourceEditionIds: [edScV1.id], summary: '地域画・場面画', parts: [{ nodeId: 'w-scene', nodeType: 'world-scene-art', label: '場面画', medium: 'image', image: '/art/rakugo/scene-art.jpg' }] };
  const edScV2 = { id: 'ed-rakugo-sc-2', kind: 'scenario', number: 2, title: `${title} v2`, createdAt: now, sourceEditionIds: [edChV1.id, edWdV1.id], summary: '喜劇エスカレーション決定版', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v2 }] };

  const scCharIn = scenarioBoard.nodes.find((n) => n.id === 's-char-in');
  const scWorldIn = scenarioBoard.nodes.find((n) => n.id === 's-world-in');
  if (scCharIn) scCharIn.params.editionId = edChV1.id;
  if (scWorldIn) scWorldIn.params.editionId = edWdV1.id;

  return {
    id,
    title,
    tagline: 'ぶかぶかスーツの受け子を、72歳のおばあちゃんがぬか漬けと落語調で転がしまくる痛快ラジオ喜劇。',
    genre: '会話コメディ・落語',
    medium: 'ラジオドラマ',
    accent: '#CA8A04',
    badge: '喜劇・新作',
    coverImage: '/art/rakugo/scene-art.jpg',
    showcase: true,
    createdAt: now,
    updatedAt: now,
    boards: { scenario: scenarioBoard, character: charBoard, world: worldBoard },
    editions: [edScV1, edChV1, edWdV1, edScV2],
    roundtripLog: [
      { id: 'rt-rk1', at: now, direction: 'scenario-to-specialists', editionId: edScV1.id, label: 'シナリオ v1 をキャラクター・世界観へ送信' },
      { id: 'rt-rk2', at: now, direction: 'specialist-to-scenario', editionId: edWdV1.id, label: '急須の蓋SEと障子の隙間ギャグを反映して決定版完成' },
    ],
    xray: [
      { id: 'xr-rk1', tag: 'opening', board: 'scenario', nodeId: 's-open', quote: 'あらまぁ、ご苦労さま！　で、今日はどの噺を？', title: '1行目でペースを奪うズレ', explain: 'シリアスな詐欺口上を「落語の噺」と受け止めるだけで、コメディの主導権が一瞬でトメへ移ります。' },
      { id: 'xr-rk2', tag: 'motive', board: 'scenario', nodeId: 's-subplot', quote: '私がすぐ『警察呼ぶぞ！』って叫んだら、あんたその足で走って逃げちまうだろ？', title: 'サブプロットの2段目のWhy', explain: '「なぜ警察を呼ばずに話すのか」という読者の疑問を、防犯会長らしい合理的な作戦で解消しています。' },
      { id: 'xr-rk3', tag: 'spine', board: 'scenario', nodeId: 's-spine', quote: 'ほうほう、本店は赤羽の公衆電話にあると', title: '3段ボロの連鎖エスカレーション', explain: '袖の余り→落語喩え→赤羽の公衆電話と、雪だるま式に墓穴が深まる喜劇構成です。' },
      { id: 'xr-rk4', tag: 'rhetoric', board: 'scenario', nodeId: 's-craft', quote: '——お見通しだよ、最初から', title: '倒置法（前景化）の決め台詞', explain: '「最初から、お見通しだよ」を倒置し、痛快な「お見通しだよ」を先頭に突き立てています。' },
      { id: 'xr-rk5', tag: 'beyond', board: 'scenario', nodeId: 's-twist', quote: 'すぱーん、と障子が開く音。どっと沸き上がる町内仲間たちの爆笑！', title: '裏の線の一撃合流', explain: '「ぬか床の発酵」と誤魔化した障子の物音が、録音班と爆笑の大オチとして1度に合流します。' },
      { id: 'xr-rk6', tag: 'character', board: 'character', nodeId: 'c-turn', quote: 'いただきます。ぬか漬け、もう一枚ください', title: '湿っぽさゼロの落語のサゲ', explain: '説教や涙に逃げず、冒頭のぬか漬けをもう一度鳴らして爆笑のまま爽快に閉じます。' },
    ],
  };
}
