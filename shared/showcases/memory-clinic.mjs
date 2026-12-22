// 作品5：完璧な記憶消去クリニックの七人目（皮肉な真相＆ビター反転型／ダークSF・ショートショート）
// 世界観・ターゲット・結末トーンをガラッと変えた異色作：
//   38歳の冷静な技師×近未来の純白ミニマル空間／無理にハッピーエンドへ逃がさない静かな戦慄
//   synergyMode: 'ironic-twist'
//   2段目のWhy: 辛い記憶を消せば患者は笑顔で明日へ進める——というカズヤの揺るぎない善意の確信こそが、
//     自分と恋人ミサキを永遠に「はじめまして」へ閉じ込める罠になっている。

import { buildScenarioBaseNodes, buildCharacterBaseBoard, buildWorldBaseBoard } from './builders.mjs';

export function buildMemoryClinicShowcase(now = '2026-12-23T00:00:00.000Z') {
  const id = 'showcase-memory-clinic';
  const title = '完璧な記憶消去クリニックの七人目';

  const v1 = `## 完璧な記憶消去クリニックの七人目（初稿 v1・往復前）

近未来の純白ミニマルな記憶消去クリニック。38歳の技師カズヤは「辛い記憶だけを消せば患者は笑顔で明日へ進める」と信じ、丁寧に業務を続けてきた。

待合室のガラス越しには一輪の青いバラ。ある夜、七人目の患者ミサキが訪れる。カルテの右肩には、なぜか既に**六つの星印**が押されていた。

消去前の対象確認でモニターを開いた瞬間、カズヤは凍りつく。ミサキが「いちばん忘れたい男」として指定した記憶に映っていたのは、青いバラの前で微笑む自分自身の横顔だった。二人はかつて惹かれ合い、互いの痛みを守るため六回記憶を消しては「はじめまして」を繰り返していたのだ。

目を覚ましたミサキが「はじめまして、先生」と澄んだ笑顔を見せる。カズヤはカルテへ七つ目の星印を押し、今度は自分のほうの施術椅子へ静かに腰を下ろす。`;

  const v2 = `## 完璧な記憶消去クリニックの七人目

純白の廊下に、靴音ひとつ響かない。
窓の外の青いバラだけが、無機質なガラスの空間でわずかに色を放っていた。

記憶消去技師のカズヤは、銀縁の眼鏡を軽く押し上げ、今夜七人目のカルテを開いた。

「つらい記憶だけを切り抜けば、人はもう一度、軽やかに笑える」

三十八年、この仕事を疑ったことはない。誰かを傷つける技術ではなく、耐えきれない痛みを静かに畳んであげる医療だと、心の底から信じていたからだ。

ただ、一つだけ奇妙なことがあった。
今夜の患者——ミサキのカルテの右肩に、小さな**星印が六つ**、几帳面に並んでいた。当クリニックの再診記録は、多くても一つか二つのはずだった。

施術室の椅子に座ったミサキは、ガラス越しの青いバラをぼんやり眺めていた。

「先生。……どうしても、忘れないといけない人なんです」
「ええ。もう大丈夫ですよ」カズヤは穏やかにヘッドセットを合わせる。「お名前と、消去対象の確認だけさせてください」

ミサキは静かに目を閉じた。
「……私のせいで、何度も苦しませてしまった人。忘れれば、あの人はきっと幸せになれる」

（小さな電子音。消去対象の映像が、宙のホログラムへ静かに立ち上がる）

カズヤの指先が、消去ボタンの上でぴたりと止まった。

映し出されたのは、ガラス越しの青いバラの前で、少し照れくさそうに笑う男だった。
銀縁の眼鏡。少し低めの声。左胸の、星印のない銀バッジ。

——自分自身だった。

「……そんな、馬鹿な」

震える指で、カズヤは裏のアーカイブを開いた。六つの星印。過去の日付が、半年ごとに正確に並んでいる。

一回目。二回目。三回目。四回目。五回目。六回目。

二人は出会うたび、同じ青いバラの前で恋に落ちた。けれどある出来事の痛みを前に、互いを守るつもりで同じクリニックの椅子に座り、互いの善意で「いちばん大事な記憶」を消しては、笑顔のまま他人へ戻っていたのだ。

そして毎回、残ったミサキがまた自分を忘れてしまうように、六つの星印がカルテへ刻まれていた。

（ぴ、と優しい完了音。ヘッドセットが淡く光を落とす）

ゆっくりと目を開けたミサキは、さっきまでの影などひと欠片も残さない、澄み切った笑顔を向けた。

「……あれ？　すごく、胸が軽い。はじめまして、先生」

「はじめまして」

カズヤの喉は乾ききっていた。
真実を告げることも、あの青いバラの向こうへ二人で逃げることもできる。——けれど、今目の前にあるミサキの笑顔は、見たことがないほど穏やかだった。

カズヤは引き出しからスタンプを取り出し、カルテの右肩へ、**七つ目の星印**を静かに押した。

それから、自分の首筋に冷たいヘッドセットを当てる。

——愛したから、消した。消したから、また愛してしまう。

純白のモニターが音もなく暗くなる。
ガラス越しの青いバラだけが、明日も変わらず、最初の一度目みたいに咲いている。

---
## 制作メモ（皮肉な真相＆ビター反転・2段目のWhy・修辞＆語彙意味論）
- **展開構造の型**: \`ironic-twist\`（善意の秩序・制度 → 微かな違和感・盲点 → 遂行と裂け目 → 皮肉な反転・ビター余韻）。無理なハッピーエンドや説教へ逃げない。
- **共通モチーフ**: 「カルテ右肩の6→7つの星印」と「待合室の青いバラ」。
- **2段目のWhy**: カズヤが記憶を消すのは悪意ではなく「痛みを畳めば人は軽やかに笑える」という揺るぎない善意の確信。だからこそ同じ善意が永遠のループを作る皮肉が刺さる。
- **修辞法**: 反復と意味変容（「はじめまして」）、対句（「愛したから、消した。消したから、また愛してしまう」）、体言止め。`;

  const contestOut = `## 多案コンペ＆辛口選考｜${title}
*展開構造: ironic-twist ／ 案数: 3案から厳選*

- **案A（記憶を取り戻してハッピーエンド案）**: 真実を思い出して抱き合う。→ *記憶消去クリニックの皮肉な余韻が消える*
- **案B（7つ目の星印・永遠の善意ループ案）**: 消去対象のホログラムに自分自身が映り、6つの星印が互いの善意による反復だったと反転。目覚めた「はじめまして、先生」を前に7つ目を押して自席へ座る。→ **採用（5/5/5/5/5）**`;

  const spineOut = `## 因果設計・仕掛け結束｜${title}
*規模: 短編・ショートショート ／ 展開構造: \`ironic-twist\`（皮肉な真相＆ビター反転型）*

### ① 時系列・因果チェーン
1. **過去（半年ごと×6回）**: 二人は青いバラの前で恋に落ち、互いを守る善意から記憶消去を受け、そのたびにカルテへ星印が押される。
2. **現在・導入**: カズヤは善意の確信のもと、7人目の患者ミサキのカルテに6つの星印という違和感を見つける。
3. **展開（遂行と裂け目）**: 消去対象の映像確認でホログラムを開くと、青いバラの前に立つ自分自身が映る。
4. **真相（皮肉な反転）**: 善意のシステム自体が、二人を永遠に「はじめまして」へ閉じ込めるループだったと判明。
5. **結末（ビター余韻）**: 澄んだ笑顔の「はじめまして、先生」を前に、カズヤは7つ目の星印を押して自らヘッドセットを当てる。

### ② 人物別の既知・未知表と確定事実境界
| 人物 | 序盤で知っていること | 未知 | 知るタイミング |
| --- | --- | --- | --- |
| カズヤ | 善意の消去医療・カルテの6つの星印 | 消去対象が自分自身であること | 映像確認時 |
| ミサキ | 忘れたい恋人がいる | 目の前の技師がその本人であること | 最後まで未知 |
- **確定事実境界**: カズヤは冷酷な悪役ではなく、本気で患者を救おうとする誠実な技師。結末を無理な奇跡で覆さない。

### ③ 物理・記録検算
- 半年ごと×6回＝約3年間。7つ目の星印でループが閉じる厳密な数合わせ。

### ④ 引き算の設計
- 悪の黒幕や警察の突入は入れず、純白の施術室・青いバラ・カルテの星印だけに絞る。

### ⑤ 仕掛け結束マップ（ironic-twist）
- 共通モチーフ: **カルテ右肩の6→7つの星印と、一輪の青いバラ**
- ① 善意の秩序・制度 → 痛みを消せば人はもう一度軽やかに笑えるという洗練された記憶消去クリニック
- ② 微かな違和感・盲点 → 通常1〜2個のはずのカルテに並ぶ6つの星印
- ③ 共感できる目的 → 苦しむ7人目の患者ミサキの願いを丁寧に規則どおり完了させる
- ④ 遂行・完遂と裂け目 → 消去対象のホログラムに、青いバラの前で微笑む自分自身が映る
- ⑤ 皮肉な反転・ビター余韻 → 互いを救う善意そのものが永遠の「はじめまして」を繰り返す罠だったと静かに反転する
- ⑥ 期待超えの余韻 → 7つ目の星印を押し、今度はカズヤ自身がヘッドセットを当てる冷たく美しいループ
- ⑦ サブプロット結束先 → 過去の6回分のアーカイブと待合室の青いバラがすべて同じ星印へ収束する
- ⑧ サブプロットの2段目のWhy → 悪意で消しているのではなく「痛みを消せば相手はきっと幸せになれる」という合理的な善意の確信がループを回している`;

  const bpOut = `## プロット（場面構成・S1〜S4）｜${title}
- 展開構造: **ironic-twist（皮肉な真相＆ビター反転型）**
- 共通モチーフ: **カルテ右肩の星印と一輪の青いバラ**

### S1 善意の秩序と微かな違和感
- 純白のクリニックと一輪の青いバラ。誠実な技師カズヤが、カルテ右肩の「6つの星印」に首を傾げる。

### S2 遂行の直前・裂け目
- 「忘れればあの人は幸せになれる」と語るミサキ。確認のホログラムに映ったのは、青いバラの前で微笑む自分自身。

### S3 皮肉な反転＆アーカイブ合流
- 過去6回分の記録が収束し、互いの善意が記憶を消し続けていたループの真相が反転する。

### S4 冷たく美しいビター余韻
- 目覚めたミサキの澄んだ「はじめまして、先生」。7つ目の星印を押し、カズヤもヘッドセットを当てて永遠のループへ沈む静かな戦慄。`;

  const bpCriticOut = `## プロット審査（執筆前ゲート・汎用5軸）｜${title}
- 因果の背骨段階: **合格** — 半年ごと×6回→7つ目の星印の検算、善意の2段目のWhy、ビター反転5段階が完璧です。
- 構成（プロット）段階: **合格** — 無理なハッピーエンドへ逃げず、同じ星印と青いバラで静かな戦慄に収束します。
- 判定: **合格（執筆へ進んでOK）**`;

  const criticOut = `## 最終診断（3段階切り分け＋汎用5軸）｜${title}
- **因果の背骨段階**: **合格** — 回数検算・既知/未知・2段目のWhyすべて整合。
- **構成（プロット）段階**: **合格** — 皮肉な真相とビター余韻の着地が鋭い。
- **言葉・表現（執筆）段階**: **合格** — 反復（「はじめまして」）と対句が刺さり、語彙意味論・メタ漏洩ゼロ。
- **直し先の判定**: すべて合格です。`;

  const scenarioBoard = buildScenarioBaseNodes(
    {
      title,
      genre: 'ダークSF・ショートショート',
      medium: '短編小説',
      length: 'light-novel',
      logline: '「痛みを消せば人は笑える」と信じる誠実な記憶消去技師が、7人目の患者の映像に自分自身を見つけ、善意が作る永遠のループへ沈むビターSF。',
      settingSummary: '近未来の純白ミニマルな記憶消去クリニックと、ガラス越しの青いバラ。',
      protagonistSummary: 'カズヤ（38歳）。真っ白な白衣に銀縁メガネ、星印のない銀バッジ。',
      audienceFeeling: '読み終えた瞬間、静かな戦慄と切ない余韻に背筋が冷える',
      coreAnchor: 'カルテ右肩の6→7つの星印と、一輪の青いバラ',
    },
    {
      synergy: 'ironic-mirror-loop',
      opening: 'duty-twist',
      promiseBeyond: 'refrain-flip',
      conflict: 'truth-vs-kindness',
      stressArc: 'loss-and-release',
      twistReversal: 'recipient-flip',
      emotionCurve: 'tragedy-fall',
      craft: 'emotional-mystery',
      subplot: 'parallel-trauma',
    },
    {
      synergy: {
        synergyMode: 'ironic-twist',
        anchorMotif: 'カルテ右肩の6→7つの星印と、一輪の青いバラ',
        worldOppression: '辛い記憶を切り抜けば軽やかに笑えると信じる純白の記憶消去システム',
        woundAndReaction: 'カズヤは自分の仕事が人を救う誠実な医療だという善意を疑わない',
        empathyGoal: '7人目の患者ミサキの願いを丁寧に規則どおり完了させる',
        selfLimitConflict: '6つの星印という違和感の先で、消去対象ホログラムに自分自身が映り込む',
        expectationPayoff: '互いの善意が過去6回も互いの記憶を消し合っていた皮肉なループが反転する',
        beyondAndRelease: '7つ目の星印を押し、自らヘッドセットを当てて永遠の「はじめまして」へ沈む静かな戦慄',
        subplotBinding: '6回分のアーカイブと待合室の青いバラがすべて同じ星印へ収束する',
      },
      subplot: {
        whyCantJustAsk: 'すでに記憶が消去されており、互いがかつての恋人だと知る手段がアーカイブ以外ない',
        urgencyBackstory: '施術はすでに進行し、目覚めたミサキの穏やかな笑顔を前に選択を迫られる',
        parallelThread: '半年ごとに6回刻まれた過去アーカイブと、青いバラの記憶',
        mergeBeat: '映像確認と目覚めの「はじめまして、先生」で主筋と完全に収束する',
        deepWhy: '悪意ではなく「痛みを消せば相手はきっと幸せになれる」という合理的な善意の確信こそが、ループを止められない本当の理由',
        whyPayoffLink: '善意が正しいからこそ、7つ目の星印を押す結末に冷たい必然性が生まれる',
        groundedFacts: '無理なハッピーエンドや悪の黒幕は一切出さず、誠実な二人の選択だけで描く',
      },
      craft: {
        pacingCurve: 'slow-burn',
        techniques: ['fair-clue', 'refrain', 'space-trace', 'last-image'],
        rhetoricDevices: ['refrain-shift', 'antithesis', 'noun-ending'],
        semanticContrastRule: '説明的な感情語を避け、純白と青の色彩・静寂・最小限の対比で余韻を作る。',
        signatureLinePlan: '対句「愛したから、消した。消したから、また愛してしまう」で冷たいループを刻む。',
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
      name: 'カズヤ',
      role: '38歳・誠実な記憶消去技師',
      ageLook: '38歳・端正で落ち着いた佇まい、曇りのない眼差し',
      silhouette: '真っ白なミニマル白衣、銀縁メガネ、左胸に星印のない銀バッジ',
      palette: 'ピュアホワイト × アイスシルバー × コバルトブルー',
      signatureMark: '銀縁メガネと、カルテ右肩へ押す星印スタンプ',
      desireAndFear: '患者に穏やかな明日を渡したい。その善意が永遠のすれ違いを生むとは知らなかった',
      speechSample: '「はじめまして」',
    },
    { charPersona: 'flaw-strength-minimal', charArtDir: 'art-swiss' },
  );
  const cProf = charBoard.nodes.find((n) => n.id === 'c-profile');
  if (cProf) {
    cProf.output = `## 人物設定・魅力設計｜カズヤ（38）

### 造形パターン＆二面性
- **魅力パターン**: 長所と短所の表裏一体（Pixar型）
- **シェイプランゲージ**: 四角ベース（直線的な白衣・整った前髪・空白の銀バッジ）
- **表 vs 裏**: 表は「患者を救う誠実で完璧な合理主義者」／ 裏は「善意そのものが盲点となり自分と恋人を永遠のループへ閉じ込める」
- **記憶に残る癖**: 確信しているときほど声を荒げず、銀縁眼鏡の位置を静かに一度だけ直す

### 画風・60-30-10配色（スイス・ミニマル／硬質グラフィックSF）
- **60% ベース**: マットな純白
- **30% サブ**: クールシルバー・スレートグレー
- **10% 差し色**: コバルトブルー（ホログラムと青いバラ1色のみ）`;
    cProf.origin = '完成見本';
  }
  const cTurn = charBoard.nodes.find((n) => n.id === 'c-turn');
  if (cTurn) { cTurn.image = '/art/clinic/turnaround.jpg'; cTurn.output = 'カズヤの4面図設定シート'; cTurn.origin = '新規生成アート'; }
  const cExpr = charBoard.nodes.find((n) => n.id === 'c-expr');
  if (cExpr) { cExpr.image = '/art/clinic/expressions.jpg'; cExpr.output = 'カズヤの4表情（業務顔・違和感・戦慄・諦観の微笑）'; cExpr.origin = '新規生成アート'; }
  const cCost = charBoard.nodes.find((n) => n.id === 'c-costume');
  if (cCost) { cCost.image = '/art/clinic/costume.jpg'; cCost.output = '白タブレット・星印スタンプ・青いバラ・ヘッドセット設定画'; cCost.origin = '新規生成アート'; }

  const worldBoard = buildWorldBaseBoard(
    {
      worldName: '純白の記憶消去クリニック',
      oneLinePicture: '靴音も響かない純白のガラス空間に、一輪の青いバラだけが鮮やかに浮かぶ近未来クリニック。',
      coreRule: '消去対象の確認でホログラム映像を照合したあと、カルテ右肩に再診の星印を押して完了する。',
      spatialMap: '青いバラの待合室 ━━ 純白の廊下 ━━ 施術室・モニター',
      dailyLife: '痛みだけを静かに切り抜き、翌日には軽やかな笑顔で社会へ戻す清潔な日常。',
      customsAndFood: '消去完了のたびに星印スタンプを1つ押す静かな儀式。',
      languageRule: '余計な形容詞を削ぎ落とした透明で硬質なショートショート文体。',
    },
    { worldDesign: 'wd-uncanny', worldArtDir: 'w-art-swiss' },
  );
  const wCul = worldBoard.nodes.find((n) => n.id === 'w-culture');
  if (wCul) {
    wCul.output = `## 世俗文化・暮らし・習慣｜純白の記憶消去クリニック
*メソッド: 清潔すぎる異和感（秩序＋1点異物） × スイス・ミニマル×無機質単色光*

### 【表のルール】
- 消去対象をホログラムで確認し、完了後にカルテ右肩へ再診の星印を押す。
### 【氷山の水面下（五感・環境ストーリーテリング）】
- **五感アンカー**: 無音に近い廊下・ガラスの反射・消毒液の静けさと、青いバラ1輪だけの鮮烈な色彩。
- **環境語り**: 塵ひとつない空間に1つだけ増え続ける「6→7つの星印」が、繰り返される善意のループを無言で語る。`;
    wCul.origin = '完成見本';
  }
  const wLang = worldBoard.nodes.find((n) => n.id === 'w-lang');
  if (wLang) { wLang.output = '## 表現制御｜記憶消去クリニック\n\n- 同じ「はじめまして」の反復と、静かな体言止めだけで戦慄を残す。'; wLang.origin = '完成見本'; }
  const wBrief = worldBoard.nodes.find((n) => n.id === 'w-brief');
  if (wBrief) { wBrief.output = '## 氷山フィルタ｜記憶消去クリニック\n\n### ① 10秒で浮かぶ情景\n純白のガラス空間に浮かぶ一輪の青いバラ。\n\n### ② 手順\n映像照合 → 消去 → 星印スタンプ。'; wBrief.origin = '完成見本'; }
  const wReg = worldBoard.nodes.find((n) => n.id === 'w-region');
  if (wReg) { wReg.image = '/art/clinic/region-art.jpg'; wReg.output = '純白の記憶消去クリニック待合室と青いバラの俯瞰アート'; wReg.origin = '新規生成アート'; }
  const wScn = worldBoard.nodes.find((n) => n.id === 'w-scene');
  if (wScn) { wScn.image = '/art/clinic/scene-art.jpg'; wScn.output = 'ホログラムの自分の横顔に指を止めるカズヤのキービジュアル'; wScn.origin = '新規生成アート'; }

  const edScV1 = { id: 'ed-clinic-sc-1', kind: 'scenario', number: 1, title: `${title} v1`, createdAt: now, sourceEditionIds: [], summary: '初稿', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v1 }] };
  const edChV1 = { id: 'ed-clinic-ch-1', kind: 'character', number: 1, title: 'カズヤ設定画', createdAt: now, sourceEditionIds: [edScV1.id], summary: '多面図・表情・衣装', parts: [{ nodeId: 'c-turn', nodeType: 'char-turnaround', label: '多面図', medium: 'image', image: '/art/clinic/turnaround.jpg' }] };
  const edWdV1 = { id: 'ed-clinic-wd-1', kind: 'world', number: 1, title: '記憶消去クリニック', createdAt: now, sourceEditionIds: [edScV1.id], summary: '地域画・場面画', parts: [{ nodeId: 'w-scene', nodeType: 'world-scene-art', label: '場面画', medium: 'image', image: '/art/clinic/scene-art.jpg' }] };
  const edScV2 = { id: 'ed-clinic-sc-2', kind: 'scenario', number: 2, title: `${title} v2`, createdAt: now, sourceEditionIds: [edChV1.id, edWdV1.id], summary: 'ビター反転決定版', parts: [{ nodeId: 's-draft', nodeType: 'scenario-draft', label: '完成本文', medium: 'text', value: v2 }] };

  const scCharIn = scenarioBoard.nodes.find((n) => n.id === 's-char-in');
  const scWorldIn = scenarioBoard.nodes.find((n) => n.id === 's-world-in');
  if (scCharIn) scCharIn.params.editionId = edChV1.id;
  if (scWorldIn) scWorldIn.params.editionId = edWdV1.id;

  return {
    id,
    title,
    tagline: '「痛みを消せば人は笑える」と信じた誠実な技師が、7人目の患者の記憶に自分自身を見つけてしまうビターSF。',
    genre: 'ダークSF・ショートショート',
    medium: '短編小説',
    accent: '#475569',
    badge: 'ダークSF・新作',
    coverImage: '/art/clinic/scene-art.jpg',
    showcase: true,
    createdAt: now,
    updatedAt: now,
    boards: { scenario: scenarioBoard, character: charBoard, world: worldBoard },
    editions: [edScV1, edChV1, edWdV1, edScV2],
    roundtripLog: [
      { id: 'rt-cl1', at: now, direction: 'scenario-to-specialists', editionId: edScV1.id, label: 'シナリオ v1 をキャラクター・世界観へ送信' },
      { id: 'rt-cl2', at: now, direction: 'specialist-to-scenario', editionId: edWdV1.id, label: '純白空間と青いバラの1点色彩を反映して決定版完成' },
    ],
    xray: [
      { id: 'xr-cl1', tag: 'world', board: 'world', nodeId: 'w-brief', quote: '窓の外の青いバラだけが、無機質なガラスの空間でわずかに色を放っていた', title: '1点色彩による静かな異空間', explain: '純白空間に「青いバラ」1色だけを残すことで、後の記憶再生ホログラムと一瞬で結びつきます。' },
      { id: 'xr-cl2', tag: 'spine', board: 'scenario', nodeId: 's-spine', quote: 'カルテの右肩に、小さな**星印が六つ**、几帳面に並んでいた', title: '数で仕込む微かな違和感', explain: '「1〜2個のはず」の星印を6つ先に置くことで、反転の瞬間に過去6回のループが一撃で繋がります。' },
      { id: 'xr-cl3', tag: 'motive', board: 'scenario', nodeId: 's-subplot', quote: '誰かを傷つける技術ではなく、耐えきれない痛みを静かに畳んであげる医療だと、心の底から信じていた', title: '善意の2段目のWhy', explain: '悪役ではなく誠実な善意だからこそ、結末の皮肉が逃げ場のない戦慄を生みます。' },
      { id: 'xr-cl4', tag: 'beyond', board: 'scenario', nodeId: 's-twist', quote: '——自分自身だった', title: '皮肉な反転（対象＝自分）', explain: '患者の「忘れたい男」が技師自身だったと短い1行で切ることで、背筋が冷える反転になります。' },
      { id: 'xr-cl5', tag: 'rhetoric', board: 'scenario', nodeId: 's-craft', quote: '——愛したから、消した。消したから、また愛してしまう', title: '対句・反復によるループの刻印', explain: '同じ動詞（愛する／消す）を鏡合わせに折り返し、終わらない円環を1文で刻んでいます。' },
      { id: 'xr-cl6', tag: 'character', board: 'character', nodeId: 'c-turn', quote: 'はじめまして、先生', title: '反復と意味変容のビター余韻', explain: '普通の挨拶が「7回目の永遠の別れ」に響く、ショートショートならではの冷たい余韻です。' },
    ],
  };
}
