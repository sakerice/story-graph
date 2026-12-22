// 作品4：竜の税金は、笑い声で払え（挑戦＆ルール逆手どり型／異世界ファンタジー・頭脳戦）
// 世界観・ターゲット・主人公をガラッと変えた異色作：
//   14歳の明るい見習い会計少女×500歳の退屈な古竜／青空の天空城塞都市
//   synergyMode: 'heist-outwit'
//   2段目のWhy: 毎月2倍になる金貨税は3ヶ月後に街が飢える破綻契約。正面突破（鉄鍋積み）は弾かれるが、
//     古竜の本当の飢えが「金貨」ではなく「500年分の退屈」だと帳簿の余白から見抜いたリノが、
//     「天秤が傾くものなら何でも納税可」という条文の穴を突いて銅貨1枚で勝つ痛快奇策劇。

import { buildScenarioBaseNodes, buildCharacterBaseBoard, buildWorldBaseBoard } from './builders.mjs';

export function buildDragonTaxShowcase(now = '2026-12-23T00:00:00.000Z') {
  const id = 'showcase-dragon-tax';
  const title = '竜の税金は、笑い声で払え';

  const v1 = `## 竜の税金は、笑い声で払え（初稿 v1・往復前）

青空と白雲の上に浮かぶ天空城塞都市。500歳の古竜ヴァルグが課す税金が「毎月2倍の金貨」に跳ね上がり、14歳の見習い会計少女リノは3ヶ月後に街が飢えることを帳簿から見抜いた。

契約条文は「正午までに巨大真鍮天秤の皿を傾けろ。載せる品は竜の認める価値あるもの」。重さで勝とうと鉄鍋を山積みする町の大人たちの正面突破は、ヴァルグの鼻息一つで弾き飛ばされる。

残り5分、リノはたった一枚の銅貨だけを天秤の皿へ置き、「今からこの一枚を五千枚の金貨より高く売る！」と即興オークション劇を開演。退屈しきっていた古竜が腹を抱えて大爆笑し、「五百年で一番高い値だ」と宣言して天秤が傾き、街の税率は永久に「年一回の出し物」へ書き換わる。`;

  const v2 = `## 竜の税金は、笑い声で払え

白雲を割り、青空に浮かぶ天空城塞都市の中央広場。
そこへ毎月一回、五百歳の金鱗の古竜ヴァルグが降りてくる。

納税の鐘が鳴る。十一時五十分。期限の正午まで、あと十分。

広場のど真ん中に据えられた巨大な真鍮の天秤へ、町の大人たちが息を切らして荷車を押し込む。鉄鍋、銀の燭台、真鍮の歯車——けれど、ヴァルグは鼻先をひくりと動かしただけで、すべてを広場から吹き飛ばした。

「退屈だ。重ければいいわけではない、契約にそう書いてあるぞ」

十四歳の見習い会計少女リノは、エメラルドグリーンのケープを翻し、腰の木製そろばんをぱちりと弾いた。

先月まで金貨百枚。今月は二百枚。来月は四百枚。
このまま二倍になり続ければ、三ヶ月後にはパン屋も鍛冶屋も底をつき、この天空の街は丸ごと飢える。大人たちは金貨を集めることばかり考えていたが、リノは帳簿の余白に記されたヴァルグの昔話を三晩かけて読み解いていた。

五百年、毎日同じ金貨を数えて、この竜は腹の底から退屈している。

「おい、そこの小娘。何か載せるか？　残り五分だぞ」

リノは革の帳簿を閉じ、ポケットからくすんだ**銅貨を一枚**だけ取り出した。
指先でぴぃん、と空へ弾く。青空に小さな弧を描き、巨大な真鍮天秤の皿の上へ、ちりん、と落ちた。

広場が静まり返る。

ヴァルグの巨大な黄金の目が、呆れたように細まる。「……銅貨一枚だと？　冗談のつもりか」
「冗談じゃありません！」リノは天秤の縁へぴょんと飛び乗った。「今からこの一枚を、金貨五千枚より高く競り落とします！」

時計の針は十一時五十六分。

リノ「——まず、この一枚で今朝の焼き立てパンが買えます！　ただし、売るのはパンじゃありません。この街じゅうを巻き込む、五百年ぶりの大勝負の切符です！」

リノは一番前で震えていたパン屋のおじさんを引っ張り出し、鍛冶屋、花屋、空賊上がりの船乗りまで次々と舞台へ放り込んだ。

「見てください竜様！　パン屋が小麦粉をぶちまけ、鍛冶屋が鍋を太鼓に叩き、船乗りが尻もちをついた瞬間、この銅貨一枚にいくらの値が付きますか！」
「むっ……三枚！」とヴァルグがつい口を滑らせる。
「安い！　五百年のあくびが止まる笑いに、たった三枚ですか！　そら、今、町長が天秤の影でバナナの皮踏みました！」

（どすん！　と本当にすっ転ぶ町長。広場じゅうにどっと沸き上がる大爆笑！）

リノの目がきらりと光る。条文の最後の行——**『価値は、受け取る竜自身が認めた重さとする』**。

ヴァルグの喉の奥が、ごろごろ、と低く震えた。
「……くっ、くく……っ！」
黄金の鱗が激しく波打ち、五百年ぶりに放たれた古竜の豪快な笑い声が、青空の雲を丸ごと吹き飛ばす。

「はっはっは！　認めよう、小娘！　金貨五千枚を積んでも、今の腹痛ほど笑えはしなかった！」

（がこぉぉん——！）

十一時五十九分。
巨大な真鍮の天秤が、たった一枚の銅貨を載せたまま、ぐらりと大地まで傾き切った。

「勝ったのは、あなたの知恵ではない。街じゅうで俺を笑わせた、その銅貨一枚だ」

リノは満面の笑みで契約書の余白へ羽根ペンを走らせた。
「では来月からの税金は、金貨二倍を廃止！　年一回、この天秤の前で『竜様を笑わせる新作の出し物』に書き換えてよろしいですね？」
「いいだろう！　ただし、つまらなかったら今度こそ焼き尽くすぞ！」
「受けて立ちます。——絶対に退屈させませんから、来年も！」

青空の天空市場に、銅貨を弾く軽やかな音と、街じゅうの歓声がいつまでも弾け飛んでいた。

---
## 制作メモ（挑戦＆ルール逆手どり・2段目のWhy・修辞＆語彙意味論）
- **展開構造の型**: \`heist-outwit\`（圧倒的ルール・権威 → 観察と挑戦 → 正面突破の失敗 → 穴を突く奇策・勝利）。
- **共通モチーフ**: 「巨大な真鍮の天秤」と「銅貨一枚」。
- **2段目のWhy**: 毎月2倍になる金貨税を3ヶ月以内に止めないと街が飢える帳簿計算＋古竜の本当の飢えが「退屈」であると見抜いた観察。
- **修辞法**: 倒置法（「——絶対に退屈させませんから、来年も！」）、対句（「重ければいいわけではない」「金貨五千枚を積んでも、今の腹痛ほど笑えはしなかった」）、体言止め。`;

  const contestOut = `## 多案コンペ＆辛口選考｜${title}
*展開構造: heist-outwit ／ 案数: 3案から厳選*

- **案A（勇者討伐案）**: 剣で竜を倒して終わり。→ *ルール逆手どりの知恵と痛快さがゼロ*
- **案B（銅貨1枚オークション奇策案）**: 正面突破の鉄鍋積みが失敗したあと、「価値は竜が認めた重さ」という条文の穴を突き、銅貨1枚で街じゅうの笑いを競りかけて真鍮天秤を傾ける。→ **採用（5/5/5/5/5）**`;

  const spineOut = `## 因果設計・仕掛け結束｜${title}
*規模: 短編小説・ライトノベル1話 ／ 展開構造: \`heist-outwit\`（挑戦＆ルール逆手どり型）*

### ① 時系列・因果チェーン
1. **3日前〜昨夜**: 見習い会計少女リノが帳簿を計算し、金貨2倍ルールが3ヶ月後に街を飢えさせると判明。契約条文の穴「価値は竜が認めた重さ」と古竜の退屈を発見。
2. **11:50**: 天空広場の真鍮天秤へ納税開始（期限12:00）。
3. **11:52（正面突破の失敗）**: 大人の鉄鍋・銀の燭台の山積みが、竜の鼻息で弾かれる。
4. **11:55**: リノが銅貨1枚だけを天秤に載せ、即興オークション劇を開始。
5. **11:58**: パン屋・鍛冶屋・町長を巻き込み古竜を500年ぶりに大爆笑させる。
6. **11:59**: 条文どおり天秤が傾き勝利。税率を「年1回の出し物」へ書き換える。

### ② 人物別の既知・未知表と確定事実境界
| 人物 | 序盤で知っていること | 未知 | 知るタイミング |
| --- | --- | --- | --- |
| リノ | 金貨2倍の破綻計算・条文の穴・竜の退屈 | 町長が本当に転ぶ瞬間 | 11:58 |
| ヴァルグ | 契約条文 | 銅貨1枚で即興劇が始まる奇策 | 11:55 |
- **確定事実境界**: 剣や魔法の暴力は一切使わず、会計・観察・条文の穴のみで解決する。

### ③ 物理・時間検算
- 金貨100→200→400枚（指数倍増）＝3ヶ月後に街が破綻。
- 11:50開始 → 11:52失敗 → 11:55奇策開始 → 11:59決着（**12:00正午の1分前**）。

### ④ 引き算の設計
- 討伐バトルや魔王陰謀は削り、広場と天秤と銅貨1枚に絞る。

### ⑤ 仕掛け結束マップ（heist-outwit）
- 共通モチーフ: **巨大な真鍮の天秤と、銅貨一枚**
- ① 圧倒的ルール・権威 → 古竜ヴァルグの「毎月2倍の金貨税」と正午締切の巨大天秤
- ② 観察と挑戦 → リノが帳簿から3ヶ月後の飢えを計算し、古竜の500年分の退屈を観察で見抜く
- ③ 共感できる目的 → ルールを破らず正当に天秤を傾け、天空都市を破綻から救う
- ④ 正面突破の失敗 → 鉄鍋や銀の燭台の物理的な重さは鼻息で弾き飛ばされる
- ⑤ 穴を突く奇策・勝利 → 「価値は竜自身が認めた重さ」を逆手に取り、銅貨1枚のオークション劇で爆笑させて天秤を傾ける
- ⑥ 期待超えの余韻 → 税金が「年1回の新作出し物」に書き換わり、天空都市が笑い声で弾ける
- ⑦ サブプロット結束先 → 3晩かけた帳簿の計算も町長のドタバタもすべて同じ天秤と銅貨1枚へ合流する
- ⑧ サブプロットの2段目のWhy → ただ竜を怒らせずにやり過ごすのではなく、金貨税が毎月2倍になれば3ヶ月後に街が飢えるという合理的な計算が挑戦の根拠`;

  const bpOut = `## プロット（場面構成・S1〜S4）｜${title}
- 展開構造: **heist-outwit（挑戦＆ルール逆手どり型）**
- 共通モチーフ: **巨大な真鍮の天秤と銅貨一枚**

### S1 圧倒的ルールと観察（11:50）
- 毎月2倍の金貨税で3ヶ月後に街が飢える危機。リノが帳簿から古竜の退屈を見抜く。

### S2 正面突破の失敗（11:52）
- 鉄鍋や銀器の物理的な山積みが鼻息で吹き飛ばされ、重さ勝負が完全に失敗する。

### S3 奇策・条文の穴＆サブプロット合流（11:55〜11:59）
- リノが銅貨1枚だけを載せて即興オークション劇を開演。条文「価値は竜が認めた重さ」を逆手に取り、街じゅうの騒動と町長の転倒を合流させて古竜を500年ぶりに大爆笑させる。

### S4 痛快勝利と未来（11:59）
- 真鍮天秤が銅貨1枚で傾き切り、税金が「年1回の出し物」に書き換わる痛快な勝利。`;

  const bpCriticOut = `## プロット審査（執筆前ゲート・汎用5軸）｜${title}
- 因果の背骨段階: **合格** — 金貨倍増の算盤計算、正午までの分単位検算、条文の穴の奇策が完全整合。
- 構成（プロット）段階: **合格** — 銅貨1枚が最後まで主役を張り、痛快な勝利と笑顔の余韻へ弾けます。
- 判定: **合格（執筆へ進んでOK）**`;

  const criticOut = `## 最終診断（3段階切り分け＋汎用5軸）｜${title}
- **因果の背骨段階**: **合格** — 時間・帳簿計算・2段目のWhyすべて整合。
- **構成（プロット）段階**: **合格** — 正面失敗からルール逆手どりへの飛躍が鮮やか。
- **言葉・表現（執筆）段階**: **合格** — 倒置法・対句が弾み、語彙意味論・メタ漏洩ゼロ。
- **直し先の判定**: すべて合格です。`;

  const scenarioBoard = buildScenarioBaseNodes(
    {
      title,
      genre: '異世界ファンタジー・頭脳戦',
      medium: '短編小説',
      length: 'light-novel',
      logline: '毎月2倍の金貨税で飢えかける天空都市。14歳の見習い会計少女が、たった1枚の銅貨と契約条文の穴を突いて500歳の古竜を大爆笑させ、真鍮の天秤を傾ける。',
      settingSummary: '青空と白雲の上に浮かぶ天空城塞都市の中央市場広場と巨大真鍮天秤。',
      protagonistSummary: 'リノ（14歳）。赤茶のポニーテールにエメラルドグリーンのケープ、木製そろばんを携行。',
      audienceFeeling: '知恵と度胸で大物をひっくり返す痛快なワクワク感',
      coreAnchor: '巨大な真鍮の天秤と、銅貨一枚',
    },
    {
      synergy: 'heist-rule-exploit',
      opening: 'mystery-countdown',
      promiseBeyond: 'limit-trick',
      conflict: 'win-vs-together',
      stressArc: 'loss-and-release',
      twistReversal: 'gift-in-disguise',
      emotionCurve: 'cinderella-wave',
      craft: 'thrill-countdown',
      subplot: 'quiet-ally-thread',
    },
    {
      synergy: {
        synergyMode: 'heist-outwit',
        anchorMotif: '巨大な真鍮の天秤と、銅貨一枚',
        worldOppression: '古竜ヴァルグの「毎月2倍の金貨税」という正面からは絶対に払えない契約',
        woundAndReaction: 'リノは竜の強欲ではなく500年分の退屈を見抜き、知恵でひっくり返そうと企む',
        empathyGoal: '正午までにルールを破らず正当に天秤を傾け、天空都市を飢えから救う',
        selfLimitConflict: '鉄鍋や銀器を積む大人たちの正面突破が鼻息ひとつで弾き飛ばされる',
        expectationPayoff: '条文の穴「価値は竜が認めた重さ」を突き、銅貨1枚のオークション劇で大爆笑させて天秤を傾ける',
        beyondAndRelease: '税率を「年1回の新作出し物」に書き換え、天空都市が笑い声で弾ける',
        subplotBinding: '3晩の帳簿計算も町長の転倒騒動もすべて同じ天秤と銅貨1枚へ合流する',
      },
      subplot: {
        whyCantJustAsk: '500歳の古竜は交渉や嘆願を退屈として一蹴するため、ルール内で結果を見せるしかない',
        urgencyBackstory: '納税締切の正午まであと10分しかなく、遅れれば街が罰を受ける',
        parallelThread: 'リノが3晩かけて帳簿の余白から読み解いた古竜の退屈と契約条文の最後の行',
        mergeBeat: '11:58の町長の転倒と竜の豪笑で、条文の穴が主筋と完璧に合流する',
        deepWhy: '金貨税が毎月2倍になり続ければ3ヶ月後には確実に街が飢えるという合理的な帳簿計算がある',
        whyPayoffLink: '税そのものが「年1回の出し物」へ変わり、長期的な破綻を完全に解消する',
        groundedFacts: '暴力・討伐魔法は使わず、会計と機転のみで勝利する',
      },
      craft: {
        pacingCurve: 'jo-ha-kyu',
        techniques: ['suspense', 'reversal', 'sanderson-limit', 'last-image'],
        rhetoricDevices: ['anastrophe', 'antithesis', 'noun-ending'],
        semanticContrastRule: '「物理の重さ」と「竜が認めた笑いの重さ」を明確に対比させ、逆接対象ズレを排除する。',
        signatureLinePlan: '締めの「——絶対に退屈させませんから、来年も！」を倒置法で爽快に決める。',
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
      name: 'リノ',
      role: '14歳・天空都市の見習い会計少女',
      ageLook: '14歳・機敏で利発な瞳、いたずらっぽい度胸',
      silhouette: '赤茶のショートポニーテール、エメラルドグリーンのケープ、腰の木製そろばんと革帳簿',
      palette: 'エメラルドグリーン × コッパーゴールド × スカイブルー',
      signatureMark: '腰の小さなそろばんと、指先で弾く銅貨1枚',
      desireAndFear: '大人たちのあきらめを帳簿と機転でひっくり返したい。街を飢えさせたくない',
      speechSample: '「——絶対に退屈させませんから、来年も！」',
    },
    { charPersona: 'bold-underdog-triangle', charArtDir: 'art-bande' },
  );
  const cProf = charBoard.nodes.find((n) => n.id === 'c-profile');
  if (cProf) {
    cProf.output = `## 人物設定・魅力設計｜リノ（14）

### 造形パターン＆二面性
- **魅力パターン**: 強気な弱者・機転勝負型
- **シェイプランゲージ**: 三角ベース（なびくケープ・斜めのポニーテール・指先の銅貨）
- **表 vs 裏**: 表は「無鉄砲に飛び出す小さな見習い」／ 裏は「3ヶ月後の破綻を数字で見抜いた実務家」
- **記憶に残る癖**: 窮地に立つほどニヤリと笑い、親指で銅貨1枚を高く弾いて思考を切り替える

### 画風・60-30-10配色（欧州バンド・デシネ／リニュ・クレール）
- **60% ベース**: 青空・砂岩クリーム
- **30% サブ**: エメラルドグリーン・真鍮
- **10% 差し色**: 銅貨コッパー・赤茶の髪
- **スケール比**: 小さな三角少女 × 500歳の巨大金鱗竜で痛快な落差を強調`;
    cProf.origin = '完成見本';
  }
  const cTurn = charBoard.nodes.find((n) => n.id === 'c-turn');
  if (cTurn) { cTurn.image = '/art/dragon/turnaround.jpg'; cTurn.output = 'リノの4面図設定シート'; cTurn.origin = '新規生成アート'; }
  const cExpr = charBoard.nodes.find((n) => n.id === 'c-expr');
  if (cExpr) { cExpr.image = '/art/dragon/expressions.jpg'; cExpr.output = 'リノの4表情（企み・計算・驚き・弾ける笑顔）'; cExpr.origin = '新規生成アート'; }
  const cCost = charBoard.nodes.find((n) => n.id === 'c-costume');
  if (cCost) { cCost.image = '/art/dragon/costume.jpg'; cCost.output = '真鍮天秤・銅貨1枚・そろばん・革帳簿・ケープ設定画'; cCost.origin = '新規生成アート'; }

  const worldBoard = buildWorldBaseBoard(
    {
      worldName: '青空の天空城塞都市',
      oneLinePicture: '真っ青な空と白雲の上に浮かぶカラフルな石畳の市場都市と、中央広場の巨大な真鍮天秤。',
      coreRule: '納税の鐘が正午に鳴るまでに、「竜が認める価値あるもの」で巨大天秤を傾ければ納税完了。',
      spatialMap: '市場の露店街 ━━ 巨大真鍮天秤の中央広場 ━━ 古竜が降りる雲の縁',
      dailyLife: '空の交易とパン焼き・鍛冶の職人が賑やかに暮らす明るい空中都市。',
      customsAndFood: '計算を決めるときは銅貨を指で弾く合図。',
      languageRule: '明快で弾む冒険ファンタジー調。難しい魔法用語ゼロ。',
    },
    { worldDesign: 'wd-sanderson', worldArtDir: 'w-art-bande' },
  );
  const wCul = worldBoard.nodes.find((n) => n.id === 'w-culture');
  if (wCul) {
    wCul.output = `## 世俗文化・暮らし・習慣｜青空の天空城塞都市
*メソッド: サンダーソン式（明確な制約とルールの穴） × 欧州バンド・デシネ×抜ける青空光*

### 【表のルール】
- 納税は正午まで。巨大真鍮天秤が「竜が認める価値」で傾けば完了。
### 【氷山の水面下（五感・環境ストーリーテリング）】
- **五感アンカー**: 真鍮天秤の重低音・納税の鐘・風にはためく色鮮やかな日よけ布と焼きたてパンの香り。
- **環境語り**: 摩耗した石畳の広場、年ごとに刻みが深くなる天秤の台座、帳簿の余白に記された昔の笑い話。
- **建築規則**: 段々広場とアーチ橋が青空へ抜け、見上げるほど巨大な竜と小さな市場人の尺度差が映える。`;
    wCul.origin = '完成見本';
  }
  const wLang = worldBoard.nodes.find((n) => n.id === 'w-lang');
  if (wLang) { wLang.output = '## 口調とテンポ｜天空城塞都市\n\n- 勢いのある掛け合いと倒置法で、冒険の爽快感を押し出す。'; wLang.origin = '完成見本'; }
  const wBrief = worldBoard.nodes.find((n) => n.id === 'w-brief');
  if (wBrief) { wBrief.output = '## 氷山フィルタ｜天空城塞都市\n\n### ① 10秒で浮かぶ情景\n白雲の上の青い城塞市場と巨大天秤。\n\n### ② ルール\n「価値は、受け取る竜自身が認めた重さとする」。'; wBrief.origin = '完成見本'; }
  const wReg = worldBoard.nodes.find((n) => n.id === 'w-region');
  if (wReg) { wReg.image = '/art/dragon/region-art.jpg'; wReg.output = '青空に浮かぶ天空城塞都市と市場の俯瞰アート'; wReg.origin = '新規生成アート'; }
  const wScn = worldBoard.nodes.find((n) => n.id === 'w-scene');
  if (wScn) { wScn.image = '/art/dragon/scene-art.jpg'; wScn.output = '古竜と真鍮天秤の前で銅貨1枚を弾くリノのキービジュアル'; wScn.origin = '新規生成アート'; }

  const edScV1 = { id: 'ed-dragon-sc-1', kind: 'scenario', number: 1, title: `${title} v1`, createdAt: now, sourceEditionIds: [], summary: '初稿', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v1 }] };
  const edChV1 = { id: 'ed-dragon-ch-1', kind: 'character', number: 1, title: 'リノ設定画', createdAt: now, sourceEditionIds: [edScV1.id], summary: '多面図・表情・衣装', parts: [{ nodeId: 'c-turn', nodeType: 'char-turnaround', label: '多面図', medium: 'image', image: '/art/dragon/turnaround.jpg' }] };
  const edWdV1 = { id: 'ed-dragon-wd-1', kind: 'world', number: 1, title: '天空城塞都市', createdAt: now, sourceEditionIds: [edScV1.id], summary: '地域画・場面画', parts: [{ nodeId: 'w-scene', nodeType: 'world-scene-art', label: '場面画', medium: 'image', image: '/art/dragon/scene-art.jpg' }] };
  const edScV2 = { id: 'ed-dragon-sc-2', kind: 'scenario', number: 2, title: `${title} v2`, createdAt: now, sourceEditionIds: [edChV1.id, edWdV1.id], summary: 'ルール逆手どり決定版', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v2 }] };

  const scCharIn = scenarioBoard.nodes.find((n) => n.id === 's-char-in');
  const scWorldIn = scenarioBoard.nodes.find((n) => n.id === 's-world-in');
  if (scCharIn) scCharIn.params.editionId = edChV1.id;
  if (scWorldIn) scWorldIn.params.editionId = edWdV1.id;

  return {
    id,
    title,
    tagline: '毎月2倍の金貨税で飢えかける天空都市を、14歳の会計少女が銅貨1枚のオークション劇で救う痛快ファンタジー。',
    genre: '異世界ファンタジー・頭脳戦',
    medium: '短編小説',
    accent: '#059669',
    badge: 'ファンタジー・新作',
    coverImage: '/art/dragon/scene-art.jpg',
    showcase: true,
    createdAt: now,
    updatedAt: now,
    boards: { scenario: scenarioBoard, character: charBoard, world: worldBoard },
    editions: [edScV1, edChV1, edWdV1, edScV2],
    roundtripLog: [
      { id: 'rt-dg1', at: now, direction: 'scenario-to-specialists', editionId: edScV1.id, label: 'シナリオ v1 をキャラクター・世界観へ送信' },
      { id: 'rt-dg2', at: now, direction: 'specialist-to-scenario', editionId: edWdV1.id, label: '巨大真鍮天秤と銅貨1枚のコントラストを反映して決定版完成' },
    ],
    xray: [
      { id: 'xr-dg1', tag: 'opening', board: 'scenario', nodeId: 's-open', quote: '鼻先をひくりと動かしただけで、すべてを広場から吹き飛ばした', title: '正面突破の失敗を1撃で示す', explain: '物理的な重さで挑んだ大人たちを瞬殺することで、少女の奇策への期待が一気に跳ね上がります。' },
      { id: 'xr-dg2', tag: 'motive', board: 'scenario', nodeId: 's-subplot', quote: 'このまま二倍になり続ければ、三ヶ月後にはパン屋も鍛冶屋も底をつき、この天空の街は丸ごと飢える', title: '帳簿による2段目のWhy', explain: '指数関数的な倍増という冷徹な数字があるからこそ、14歳の少女が大物に挑む必然性が立ちます。' },
      { id: 'xr-dg3', tag: 'spine', board: 'scenario', nodeId: 's-spine', quote: '価値は、受け取る竜自身が認めた重さとする', title: '条文の穴の公平な提示', explain: '解決の鍵を「契約書の最後の行」として事前に明示しているため、ご都合主義ゼロの痛快勝利になります。' },
      { id: 'xr-dg4', tag: 'beyond', board: 'scenario', nodeId: 's-twist', quote: '金貨五千枚を積んでも、今の腹痛ほど笑えはしなかった', title: '無価値の銅貨1枚が最大価値へ反転', explain: '冒頭で笑われた小さな銅貨1枚が、500年分の退屈を割る最強の納税品へひっくり返ります。' },
      { id: 'xr-dg5', tag: 'rhetoric', board: 'scenario', nodeId: 's-craft', quote: '——絶対に退屈させませんから、来年も！', title: '倒置法（前景化）の決め台詞', explain: '「来年も絶対に退屈させません」を倒置し、勇ましい約束を先頭へ突き立てています。' },
      { id: 'xr-dg6', tag: 'world', board: 'world', nodeId: 'w-brief', quote: '銅貨を弾く軽やかな音と、街じゅうの歓声がいつまでも弾け飛んでいた', title: '冒険の弾む読後感', explain: '説教や湿り気ゼロで、空の市場の賑やかさと笑い声をそのまま残します。' },
    ],
  };
}
