// 面白さデザインパターン・評価軸・作品規模のカタログ定義

export const POV_MODES = [
  { id: 'third-limited', label: '三人称一元視点（主人公の知覚限定）', desc: '語り手は主人公1人の知覚・内面に限定。小説本文に脚本ト書きや話者前置を混ぜない' },
  { id: 'first-person', label: '一人称視点（語り手＝主人公）', desc: '主人公の一人称で統一。他者の内面透視や人称ブレを禁止する' },
  { id: 'script-drama', label: '脚本・ラジオドラマ形式（SE／ト書き＋台詞）', desc: 'ト書きは映像と音のみに徹し、一人称の内面語りは台詞または明示モノローグへ分離する' },
  { id: 'picture-book-warm', label: '読み聞かせ三人称（絵本）', desc: 'ひらがな中心で声に出して楽しいリズム。短い一文と擬音で絵をつなぐ' },
];

export const ART_CRAFT_PROFILES = [
  {
    id: 'editorial-restraint',
    label: '引き算・余白優先（装丁・画集仕上げ）',
    desc: '何もない空白放置にせず、主役エリア（中景）と簡略化した低コントラストな遠景シルエット（町並み・水平線・丘等）を配しつつ、35〜45%の落ち着いた抜けで視線を集める',
  },
  {
    id: 'analog-imperfection',
    label: 'アナログ手仕事・塗り残し仕上げ',
    desc: '紙の白や凹凸の塗り残し、筆致・クレヨンのかすれ、わずかな版ズレや線のゆらぎを残し、デジタル特有の均一な完璧さを崩す',
  },
  {
    id: 'graphic-flat',
    label: 'フラット色面・マット印刷仕上げ',
    desc: '柔らかいエアブラシや多層グラデーションを排し、パキッとした1〜2階調のフラット色面とマットなインク面で造形する',
  },
  {
    id: 'documentary-raw',
    label: '自然光・光学ボケ・生活感記録仕上げ',
    desc: '35mm〜50mm f/2.0〜2.8相当の自然な被写界深度（前景・遠景の柔らかいフォーカス落ち）を設け、人物の露出・コントラストを周囲の環境光に完全に溶け込ませる。用途に根ざした生活・作業プロップを5〜8点以上層状に配置し、無人の空虚空間や全面パンフォーカスを避ける',
  },
  {
    id: 'strict-pixel-grid',
    label: '厳密ドットグリッド・単一投影パース仕上げ',
    desc: 'アンチエイリアスや発光ボケを使わず、全建築・乗り物・地形・人物を単一の3/4見下ろしタイルグリッド（または2:1アイソメ）の投影角に厳密統一し、16〜24色限定パレットと規則ディザリングのみで描く',
  },
];

export const ANTI_AI_ART_UNIVERSAL_RULES = [
  '引き算と視線階層：全面均一の高密度描き込みを避けつつ、何もない空白放置にもせず、主役エリア（中景）と遠景の簡略な色面シルエット（35〜45%の落ち着いた抜け）で密度の緩急を作る。',
  '光沢・過剰発光の禁止：プラスチック様のツヤ、エアブラシ光沢、オレンジ＆ティール発光、根拠のないリムライト、レンズフレア、浮遊する光の粒、HDR過強調を入れない。',
  '物理メディアの不完全さ：画材固有のマットな顔料・紙目・塗り残し・線の強弱・わずかな歪みや粒状感を残し、均一すぎるデジタル仕上げを避ける。',
  '非対称・自然なフレーミング：真正面・左右対称の日の丸構図やカメラ目線の決めポーズを避け、三分割のずらしや動作の途中を自然に切り取る。',
  '画一キャラ記号の回避：巨大で星が光る瞳・テンプレ的な尖り髪・左右対称の装飾過多を避け、作品固有のシルエットと控えめな表情で描く。',
  '光学フォーカス・投影パース・生活感の整合：写実・立体メディアではレンズの自然な被写界深度（前景・遠景の柔らかいフォーカス落ち）と用途に根ざした生活・作業プロップの層を作り、人物だけを浮かす局所ハイライトを避ける。ドット絵・建築画では全要素の投影パース角を1つに統一する。',
];

export const AI_SLOP_POISON_PATTERNS = [
  { pattern: /\b(4k|8k|ultra[\s-]?detailed|hyper[\s-]?realistic|photorealistic|masterpiece|unreal\s+engine|octane\s+render|trending\s+on\s+artstation)\b/i, label: '過剰装飾バズワード（4K/masterpiece等）' },
  { pattern: /レンズフレア/, label: 'レンズフレア指定' },
  { pattern: /発光粒子|光の粒/, label: '浮遊する発光粒子指定' },
  { pattern: /キラキラ瞳|星が光る瞳|宝石のような瞳/, label: '画一的なキラキラ瞳指定' },
  { pattern: /エアブラシ光沢|ツヤツヤの?CG|プラスチック光沢/, label: 'エアブラシ／CG光沢指定' },
  { pattern: /滑らかな立体感とハイライト/, label: '過剰なデジタル平滑ハイライト指定' },
  { pattern: /完璧な左右対称|完全な対称構図/, label: '単調な対称構図指定' },
  { pattern: /HDR強調|HDR過強調|オレンジ[＆&・]ティール/, label: '過剰なHDR／オレンジ＆ティール指定' },
  { pattern: /ボケ味の?強い?ランプ|幻想的なボケ光/, label: 'テンプレ的なボケ光演出指定' },
];

export const ART_STYLE_ASSET_VERSION = '2026-12-26-redesign-v3';

export const ART_STYLE_CATEGORIES = [
  {
    id: 'anime-game',
    label: '1. アニメ・ゲーム・マンガ',
    tagline: '表情の豊かさ・親しみやすさ・勢いで物語を引っ張る王道ビジュアル',
  },
  {
    id: 'picturebook',
    label: '2. 絵本・童話・手描き',
    tagline: '紙のぬくもり・塗り残し・手仕事の優しさで子どもから大人まで包む画材',
  },
  {
    id: 'editorial-art',
    label: '3. 装丁・版画・海外コミック',
    tagline: '色数と線を意図的に絞り、作品の世界観を書籍装丁やポスターのように際立たせる',
  },
  {
    id: 'cinema-miniature',
    label: '4. 映画・ミニチュア・箱庭',
    tagline: '実在のレンズ・手触りのある模型・ドット格子で「そこにある世界」を実感させる',
  },
];

export const ART_STYLES = [
  // ===== 1. アニメ・ゲーム・マンガ =====
  {
    id: 'jp-modern-anime',
    category: 'anime-game',
    bestFor: '青春・現代ドラマ・SFジュブナイル',
    label: '現代アニメ・劇場フィルム調',
    desc: '落ち着いたポスターカラー美術の背景と控えめな瞳・1〜2階調影で描く劇場アニメ映画調（青春・現代ドラマ・SF）',
    hueHint: 'sky',
    sampleImage: '/art/styles/jp-modern-anime.jpg',
    defaultCraftProfile: 'editorial-restraint',
    renderMedium: '90〜2000年代〜現代の劇場アニメ映画スチール（ポスターカラー調マット手描き背景×フラットセル人物×微細なフィルム粒子）',
    linePolicy: '繊細で落ち着いた焦茶〜濃紺インク主線（均質すぎない自然な手描き感）',
    proportionStyle: '写実寄りの自然な6〜6.5頭身・控えめで表情のある瞳（誇大な装飾目なし）',
    craftFinish: '中景の人物と遠景の住宅屋根・電柱・丘陵のマット美術に、上部35〜40%の落ち着いた空の抜けを合わせる',
    lightingAntiGlaze: '曇天〜夕暮れ前の柔らかな自然光と1〜2階調セル影のみ（レンズフレア・リムライト発光・浮遊粒子・髪ツヤ過多を入れない）',
    negativeGuard: '巨大で星が光る瞳・エアブラシ光沢・レンズフレア・オレンジ＆ティール発光・HDR強調・文字や看板を禁止',
  },
  {
    id: 'jp-vivid-game-deform',
    category: 'anime-game',
    bestFor: '冒険ファンタジー・明るい群像劇',
    label: '国産ポップ・デフォルメゲーム調',
    desc: '2.5〜3.5頭身の生き生きした造形・限定5〜6色マット塗り・簡略な遠景レイヤーと35〜40%の空余白でバランス良く組むグラフィック調（冒険・青春・ファンタジー）',
    hueHint: 'emerald',
    sampleImage: '/art/styles/jp-vivid-game-deform.jpg',
    defaultCraftProfile: 'graphic-flat',
    renderMedium: '限定5〜6色のマットな不透明ガッシュ／印刷風フラット塗りによる国産ポップ・グラフィックアート',
    linePolicy: '濃紺や焦茶の色付きインク主線（外周は太め・内側は細めの強弱あり）',
    proportionStyle: '2.5〜3.5頭身の愛嬌あるデフォルメ（丸みあるシルエットと素朴で明快な目）',
    craftFinish: '三分割のずらし構図で中景〜遠景に簡略な色面レイヤー（港の屋根並み・入り江・小舟・岬の灯台等）を配しつつ、上部に35〜40%の落ち着いた空の抜けを残して何もない空白放置を避ける',
    lightingAntiGlaze: '爽やかな単一の晴天日中光とフラットな落ち影のみ（エアブラシぼかし・リムライト・光の粒・艶ハイライトを入れない）',
    negativeGuard: '写実寄りリアル頭身・何もない空白放置・エアブラシ光沢・プラスチック艶・オレンジ＆ティール・文字やUIを禁止',
  },
  {
    id: 'jp-ink-manga',
    category: 'anime-game',
    bestFor: 'ミステリー・心理戦・少年／青年漫画',
    label: 'モノクロ＋1色差し色マンガ調',
    desc: '強弱あるGペン墨線と網点スクリーントーン、広い紙白に朱赤など1色だけ効かせるマンガ調（ミステリー・心理戦・青年漫画）',
    hueHint: 'crimson',
    sampleImage: '/art/styles/jp-ink-manga.jpg',
    defaultCraftProfile: 'graphic-flat',
    renderMedium: 'オフホワイト漫画原稿紙に描いたモノクロGペン墨線＋網点スクリーントーン＋朱赤など1色だけのスポットカラー印刷',
    linePolicy: '筆圧の強弱が生きるGペン黒インク線（外周太め・細部極細・ベタ黒との対比）',
    proportionStyle: '引き締まった6〜7頭身の漫画プロポーション（鋭く抑えた目元と自然な骨格）',
    craftFinish: '縦割りの分断や別場面に見える段差を避け、1つの連続した空間パースで組む。紙の白い余白を35〜40%残し、陰影は網点トーンとベタ黒のみで処理して1点だけの差し色へ視線を集める',
    lightingAntiGlaze: '白黒の面対比と網点グラデーションのみ（フルカラー彩色・デジタル光沢・発光演出を一切入れない）',
    negativeGuard: 'コマ割り風の画面分断・空間パースの断絶・フルカラー着色・デジタルエアブラシ光沢・星が光る瞳・吹き出しや文字・効果音を禁止',
  },

  // ===== 2. 絵本・童話・手描き =====
  {
    id: 'crayon-pencil-picturebook',
    category: 'picturebook',
    bestFor: '幼児絵本・童話・家族の記憶',
    label: 'クレヨン＆色鉛筆の余白絵本',
    desc: '広い未塗りのクリーム画用紙にクレヨン・色鉛筆を素朴に重ねた手描き絵本調（幼児絵本・童話・家族物語）',
    hueHint: 'peach',
    sampleImage: '/art/styles/crayon-pencil-picturebook.jpg',
    defaultCraftProfile: 'analog-imperfection',
    renderMedium: '粗いクリーム画用紙に描いたドライなワックスクレヨン・色鉛筆の手描き絵本原画',
    linePolicy: '色鉛筆やクレヨンのざらついた不均一な揺らぎ線（デジタル均一主線なし）',
    proportionStyle: '2.5〜3頭身の素朴で少し不揃いな童話プロポーション（温かな簡潔表情）',
    craftFinish: 'キャンバスの約50%を未塗りの画用紙の余白として残し、塗り残しや筆圧のムラをそのまま味として残す',
    lightingAntiGlaze: '影を控えめにした明るい昼間のマット平面表現（暗がりビネットやランプ発光・ボケ光を入れない）',
    negativeGuard: 'デジタルエアブラシ光沢・パキパキのセル塗り・黒のデジタル主線・暗色ビネット・文字を禁止',
  },
  {
    id: 'analog-watercolor-sketch',
    category: 'picturebook',
    bestFor: '日常ドラマ・職人もの・エッセイ',
    label: '水彩＆色鉛筆の文芸挿絵',
    desc: '荒目コットン紙に茶/藍色の色鉛筆ラフ線・透明水彩のにじみと白い塗り残し（日常・職人ドラマ）',
    hueHint: 'amber',
    sampleImage: '/art/bakery/scene-art.jpg',
    defaultCraftProfile: 'analog-imperfection',
    renderMedium: '荒目コットン水彩紙の手描き透明水彩＋色鉛筆スケッチ画集挿絵（紙の白・滲み・バックラン）',
    linePolicy: '茶色・藍色の柔らかな色鉛筆のラフ線（均一な黒インク主線なし）',
    proportionStyle: '自然で落ち着いた文芸挿絵プロポーション（控えめな目と生活感ある手足）',
    craftFinish: '紙の白い塗り残しと滲みのエッジをあえて残し、背景の描き込みを緩めて視線を主役へ集める',
    lightingAntiGlaze: '朝の曇り光や素朴な室内光など穏やかな単一光源（過度な逆光フレアや光沢ハイライトを入れない）',
    negativeGuard: '真っ黒なアニメ主線・パキパキの2階調セル影・デジタル光沢・文字を禁止',
  },
  {
    id: 'papercut-diorama',
    category: 'picturebook',
    bestFor: '読み聞かせ絵本・童話・寓話',
    label: '切り絵・ペーパーカット立体絵本',
    desc: '主線ゼロ・実物の色画用紙と厚紙の段差・自然な単一光で撮影する温かな立体絵本（幼児絵本・童話）',
    hueHint: 'coral',
    sampleImage: '/art/boots/scene-art.jpg',
    defaultCraftProfile: 'analog-imperfection',
    renderMedium: '実物撮影風の多層ペーパーカット／切り絵シャドーボックス・ジオラマ（厚紙・色画用紙）',
    linePolicy: '主線完全ゼロ（紙の切り口と段差の影のみで形を作る）',
    proportionStyle: '2.5〜3頭身の素朴な紙人形デフォルメ（丸いほっぺ・簡潔な点目）',
    craftFinish: '繊維が見えるマットな色画用紙・わずかな切り口の毛羽立ちと重なりの隙間を残し、背景を簡潔に整える',
    lightingAntiGlaze: '斜め一方向からの柔らかな自然光／スタジオ単一光のみ（光沢反射や強い逆光発光を入れない）',
    negativeGuard: '2Dアニメ調・黒主線・セル塗り・ツヤのあるデジタルイラスト・文字を禁止',
  },

  // ===== 3. 装丁・版画・海外コミック =====
  {
    id: 'bande-dessinee-arch',
    category: 'editorial-art',
    bestFor: 'ファンタジー・頭脳戦・冒険紀行',
    label: '欧州コミック・建築イラスト調（バンド・デシネ）',
    desc: '均一な極細ペン線・フラットなマット水彩面・広い空の余白で描く欧州コミック美術（ファンタジー・頭脳戦）',
    hueHint: 'azure',
    sampleImage: '/art/styles/bande-dessinee-arch.jpg',
    defaultCraftProfile: 'editorial-restraint',
    renderMedium: '欧州バンド・デシネ（リニュ・クレール）万年筆インク画＋フラットなマットガッシュ／水彩塗り',
    linePolicy: '均一で明快な0.3mm極細黒ペン線（不要な雑線を省いた明晰な輪郭）',
    proportionStyle: '写実寄り欧州コミック頭身（6.5〜7頭身・鼻筋と骨格のある落ち着いた顔立ち）',
    craftFinish: '上部に広い静かな空の余白を設け、陰影もパキッとした1階調フラット色面のみで構成する',
    lightingAntiGlaze: '澄んだ一方向の日中自然光による明確な落ち影のみ（エアブラシのぼかしや発光演出を入れない）',
    negativeGuard: '日本アニメの大きな目・ちびキャラ・尖ったアニメ髪・3DCG質感・文字を禁止',
  },
  {
    id: 'risograph-ukiyoe',
    category: 'editorial-art',
    bestFor: '落語・時代劇・和風コメディ',
    label: '和風木版・3色リソグラフ戯画',
    desc: '粗い和紙に藍・辛子・朱の3色インク版ズレと北斎漫画調の誇張戯画（落語・和風喜劇）',
    hueHint: 'indigo',
    sampleImage: '/art/rakugo/scene-art.jpg',
    defaultCraftProfile: 'analog-imperfection',
    renderMedium: '粗い和紙に刷った3色リソグラフ×江戸戯画木版画（網点・わずかな版ズレ）',
    linePolicy: '抑揚ある太墨の木版輪郭線（均質なデジタル細線なし）',
    proportionStyle: '北斎漫画・落語絵系のユーモラスな戯画デフォルメ（誇張した眉・手ぶり・表情）',
    craftFinish: '和紙の生成り地を余白として残し、3色のみの網点・インクのかすれ・1〜2mm相当の自然な版ズレを活かす',
    lightingAntiGlaze: '影の少ない平らな印刷面表現（グラデーション照明や光沢ハイライトを一切入れない）',
    negativeGuard: '現代アニメ顔・大きなキラキラ瞳・フルカラーグラデーション・3D調・文字を禁止',
  },
  {
    id: 'swiss-noir-minimal',
    category: 'editorial-art',
    bestFor: 'ダークSF・サスペンス・ショートショート',
    label: 'ミニマル・硬質グラフィックSF',
    desc: '幾何学余白と純白・銀灰・黒＋コバルトブルー1色のみの硬質ポスター美術（ダークSF・サスペンス）',
    hueHint: 'slate',
    sampleImage: '/art/clinic/scene-art.jpg',
    defaultCraftProfile: 'graphic-flat',
    renderMedium: 'スイス国際タイポグラフィ様式に発想を得た硬質フラットグラフィック・ポスター美術',
    linePolicy: '極細の幾何学エッジとフラット色面分割（手描き揺らぎなし）',
    proportionStyle: '洗練されたリアル寄りシルエット（抑制された直線的プロポーション）',
    craftFinish: '画面の半分以上を静かな単色余白に保ち、マットなインク質感と1色差し色のみで緊張を作る',
    lightingAntiGlaze: '影の少ない平らなグラフィック面処理（光沢反射やボケ光を入れない）',
    negativeGuard: 'アニメ調の目と誇張表情・グラデーション多用・多色ノイズ・文字や記号を禁止',
  },

  // ===== 4. 映画・ミニチュア・箱庭 =====
  {
    id: 'cinema-35mm-matte',
    category: 'cinema-miniature',
    bestFor: '現代ドラマ・重厚SF・サスペンス',
    label: '35mm実写シネマ・記録写真調',
    desc: '主線ゼロ・f/2.0の自然な被写界深度・生活感ある作業プロップ・環境と同化した平坦な自然光で撮る35mm映画スチール（SFサスペンス・重厚ドラマ）',
    hueHint: 'steel',
    sampleImage: '/art/styles/cinema-35mm-matte.jpg',
    defaultCraftProfile: 'documentary-raw',
    renderMedium: '35mmフィルム撮影（50mm f/2.0相当）の無加工映画スチール（有機粒子・マットな実物素材・自然なレンズ収差）',
    linePolicy: '主線・輪郭線完全ゼロ（光と影・被写界深度のピント落ちのみで造形）',
    proportionStyle: '実写人間の正確な解剖学プロポーションとリアルな皮膚・衣類のシワ質感',
    craftFinish: '前景のボケる縁・中景の人物と生活感ある実務道具（工具ワゴン・配線・魔法瓶・手袋・掲示物・マット・配管等5〜8点以上）・奥の柔らかいピント落ちを層状に組み、無人の空虚空間や全面パンフォーカスを避ける',
    lightingAntiGlaze: '曇天窓光や均一な実用照明による低コントラスト露出。人物の顔・服の輝度を周囲の壁や機材と同レベルに馴染ませ、人物だけを浮かせる局所ハイライトや強いコントラスト差を入れない',
    negativeGuard: 'アニメ・漫画線画・セル塗り・全面パンフォーカス・人物スポットライト強調・無人の空虚背景・オレンジ＆ティール・レンズフレア・文字を禁止',
  },
  {
    id: 'clay-stopmotion-miniature',
    category: 'cinema-miniature',
    bestFor: '寓話・シュール喜劇・SFコメディ',
    label: 'クレイ・ストップモーション人形劇',
    desc: '艶なし樹脂粘土の指跡と少し歪な素朴造形・単一窓光で撮ったコマ撮り立体調（童話・SFコメディ・寓話）',
    hueHint: 'ochre',
    sampleImage: '/art/styles/clay-stopmotion-miniature.jpg',
    defaultCraftProfile: 'analog-imperfection',
    renderMedium: '実物撮影の艶なし油粘土・フェルト・バルサ材ミニチュアによる手作りコマ撮り人形劇スチール',
    linePolicy: '主線ゼロ（粘土の素朴な丸み・指跡・継ぎ目のわずかな陰影のみで立体を表現）',
    proportionStyle: '2.5〜3.5頭身の少し歪で愛嬌のある手作り人形比率（大きめの頭と素朴な毛糸/布衣装）',
    craftFinish: '左右非対称の生活感ある小規模セットに留め、歯車や小物の詰め込みすぎを避けて静かな背景面を作る',
    lightingAntiGlaze: '左の窓から入る柔らかい曇天の単一自然光のみ（対称の卓上ランプや金色ボケ塵を入れない）',
    negativeGuard: '2Dイラスト・アニメ線画・ツルツルCG光沢・対称ボケランプ・小物過多・文字を禁止',
  },
  {
    id: 'retro-pixel-diorama',
    category: 'cinema-miniature',
    bestFor: '冒険RPG・町づくり・謎解き',
    label: 'ドット絵・3/4箱庭ミニチュア調',
    desc: '均一ドット格子・単一3/4見下ろし投影パース・限定16〜24色ディザリングで描く正統レトロ箱庭絵（冒険・ミステリー・町づくり）',
    hueHint: 'teal',
    sampleImage: '/art/styles/retro-pixel-diorama.jpg',
    defaultCraftProfile: 'strict-pixel-grid',
    renderMedium: '低解像度（320×180相当）の均一ドット格子をニアレストネイバー拡大した16ビット期ドット絵',
    linePolicy: '1ドット単位の階段状エッジと濃紺・暗褐色の1px輪郭線（アンチエイリアス不使用）',
    proportionStyle: '2頭身寄りの簡潔で愛嬌あるドット造形（少ない画素数で読めるシルエット）',
    craftFinish: '全建物・屋根・壁面・桟橋・舟・人物の投影パースを単一の3/4見下ろし正投影タイルグリッドに厳密統一し、16〜24色パレットと市松ディザリングのみで組む',
    lightingAntiGlaze: '光線ぼかし・発光ブルーム・半透明グラデーションを一切使わず、色段階の切り替えのみで明暗を描く',
    negativeGuard: '側面ビューと俯瞰ビューの混在・パース歪み・ぼやけた拡大・アンチエイリアス・発光ブルーム・解像度混在・UIや文字を禁止',
  },
];

export const CHAR_ARCHETYPE_PATTERNS = [
  { id: 'gap-trickster', label: '外見と内面のギャップ（老獪トリックスター）', desc: '穏やか・弱そうな見た目で、実は一番したたかに主導権を握る' },
  { id: 'flaw-is-strength', label: '長所と短所の表裏一体（Pixar型）', desc: '主人公を苦しめるこだわりや弱みこそが、最後に世界を救う武器になる' },
  { id: 'bold-underdog', label: '強気な弱者・機転勝負型', desc: '力や地位はないが、観察眼と度胸とルール解釈で大物をひっくり返す' },
  { id: 'armor-and-crack', label: '鎧とほころび型（規律の裏の人間味）', desc: '厳格・冷静な振る舞いの隙間に、隠しきれない優しさや脆さが滲む' },
  { id: 'pure-curiosity', label: '純粋な好奇心＆リズム型（絵本マスコット）', desc: '分かりやすい1つの欲求と可愛らしい仕草で直感的に応援される' },
];

export const SHAPE_LANGUAGES = [
  { id: 'circle-warm', label: '丸ベース（親しみ・柔らかさ・ユーモア）', desc: '曲線中心の輪郭で、愛嬌・包容力・コミカルな動きを強調する' },
  { id: 'square-solid', label: '四角ベース（誠実・頑固・職人気質）', desc: '直線と安定重心で、責任感・厳格さ・揺るぎない芯を視覚化する' },
  { id: 'triangle-sharp', label: '三角ベース（機転・鋭さ・躍動）', desc: '斜めの勢いと尖ったシルエットで、知略・スピード・スリルを伝える' },
  { id: 'hybrid-contrast', label: '混合ギャップ（丸×三角／四角×丸）', desc: '体型と目つきや小物を別図形にして、一目で「二面性」を語らせる' },
];

export const WORLD_DESIGN_PATTERNS = [
  { id: 'sanderson-rule', label: 'サンダーソン式（明確な制約とルールの穴）', desc: 'ルールを1つに絞り、その制限の「内側」や「穴」で知的な解決を生む' },
  { id: 'lived-in-mundane', label: '生活感リアリズム（宮崎/ジブリ式）', desc: '暮らしの道具・匂い・食べ物・汚れなど世俗ディテールで実在感を宿らせる' },
  { id: 'scale-contrast', label: 'スケール対比（極小現場×極大世界）', desc: '圧倒的に巨大な社会・構造と、狭い現場で動く個人の対比で緊張を生む' },
  { id: 'uncanny-order', label: '清潔すぎる異和感（ミニマル秩序＋1点異物）', desc: '無機質な完璧空間に1つだけ色彩や数の異物を置き、静かな戦慄を生む' },
  { id: 'storybook-loop', label: '絵本ミニチュア動線（一直線＆3ステップ）', desc: '見通しの良い1本道とサイズ順の仕掛けで、幼児が迷わず冒険できる' },
];

export const LIGHTING_SCRIPTS = [
  { id: 'chiaroscuro-split', label: '明暗二分（キアロスクーロ）', desc: '暗い影と強い一筋の光で、葛藤・秘密・決断の緊張を刻む' },
  { id: 'sunlit-warm-pop', label: '陽だまりハイキー（温色開放）', desc: '明るい午後の光と柔らかい影で、笑い・親しみ・安心感を広げる' },
  { id: 'azure-adventure', label: '抜ける青空＆高彩度バウンス光', desc: '澄んだ青と強い白光・反射色で、スケール感と爽快な冒険心を押し出す' },
  { id: 'clinical-monochrome', label: '無機質ディフューズ＋1点単色光', desc: '影の少ない白銀の光に1色だけを浮かび上がらせ、洗練と違和感を際立たせる' },
];

export const SYNERGY_MODES = [
  {
    id: 'oppression-release',
    label: '抑圧→解放・継承型',
    desc: '閉塞・格差→傷と反動→自力の限界→反転達成→解放と継承（王道ヒューマン・職業ドラマ）',
    toneRule: '冒頭の抑圧を具体物で体感させ、結末は同じモチーフによる解放と余韻で結ぶ。',
  },
  {
    id: 'comedy-escalation',
    label: '喜劇エスカレーション・大オチ型',
    desc: 'ズレ・企み→強気な勘違い→すれ違い加速→限界のボロ→共通モチーフで痛快オチ（会話劇・コメディ）',
    toneRule: '湿っぽく説教臭くせず、テンポ・掛け合い・勘違いの雪だるま加速と爽快なオチに徹する。',
  },
  {
    id: 'heist-outwit',
    label: '挑戦＆ルール逆手どり型',
    desc: '圧倒的ルール→観察と2段目のWhy→正面突破の失敗→条文の穴＋共通モチーフの奇策→痛快勝利（ファンタジー・頭脳戦）',
    toneRule: '同情や涙に頼らず、ルールの制約を鮮やかに逆手に取る機転と爽快なカタルシスを主役にする。',
  },
  {
    id: 'ironic-twist',
    label: '皮肉な真相＆ビター反転型',
    desc: '善意の確信→微かな違和感→遂行の完遂→共通モチーフが「自分自身／呪い」へ反転→静かな戦慄（ダークSF・ショートショート）',
    toneRule: '無理に感動やハッピーエンドへ逃がさず、善意や合理性が自分自身へ跳ね返る皮肉と冷たい余韻を残す。',
  },
  {
    id: 'simple-joy',
    label: '引き算・3拍子発見型',
    desc: 'お気に入り→小さな迷い→3拍子リズム→笑顔の発見（幼児絵本・読み聞かせ掌編）',
    toneRule: '重い過去・複雑な葛藤・サブプロットを削り、声に出して楽しいリズムと1つの発見に絞る。',
  },
];

export const PATTERN_CATEGORIES = {
  synergy: {
    id: 'synergy',
    label: '仕掛け結束・期待の連鎖',
    icon: '🔗',
    color: '#4F46E5',
    textColor: '#3730A3',
    tagline: '世界観の抑圧→傷と反動→共感目的→自力の限界→期待達成→同じモチーフで期待超え解放までを1本に束ねる',
    origin: '仕掛けの独立を防ぎ、期待の誘導と解放を最大化する核パターン',
  },
  opening: {
    id: 'opening',
    label: '導入フック＆動機点火',
    icon: '🚀',
    color: '#FF3355',
    textColor: '#B80028',
    tagline: '「なぜ今、この人が動くのか」を冒頭30秒で腑に落とす',
    origin: 'echoglass 導入の連鎖（setup.chain）＆ コールドオープン一般化',
  },
  promiseBeyond: {
    id: 'promiseBeyond',
    label: '目的回収＆期待超え',
    icon: '🎁',
    color: '#7C3AED',
    textColor: '#5B21B6',
    tagline: '約束した目的に応えつつ、この物語だけの嬉しい発見を足す',
    origin: 'echoglass 導入の約束・本筋の応答・期待の先（promiseBeats）一般化',
  },
  conflict: {
    id: 'conflict',
    label: '葛藤＆代償デザイン',
    icon: '⚖️',
    color: '#FF8800',
    textColor: '#A84A00',
    tagline: 'どちらにも正当な価値があり、選べば必ず何かを手放す',
    origin: 'echoglass 心の葛藤（struggles）＆ ストレス曲線（misfortune）一般化',
  },
  craft: {
    id: 'craft',
    label: '演出＆リズム設計',
    icon: '🎬',
    color: '#0099FF',
    textColor: '#005EA8',
    tagline: '緩急・伏線・制限・言い回しで、同じ筋を何倍も面白く見せる',
    origin: '作劇技法・演出パターン統合カタログ',
  },
  stressArc: {
    id: 'stressArc',
    label: 'ストレス曲線＆落差',
    icon: '📈',
    color: '#DC2626',
    textColor: '#991B1B',
    tagline: '温かさ→喪失→構造的な壁→重い代償の一歩→解放で強いカタルシスを作る',
    origin: 'echoglass ストレス曲線5段（misfortune.ts）一般化',
  },
  twistReversal: {
    id: 'twistReversal',
    label: '表の読み×真相反転',
    icon: '🔁',
    color: '#9333EA',
    textColor: '#6B21A8',
    tagline: '読者が信じていた表の読みを真相で裏切り、冒頭の同じ一瞬を別意味に反転させる',
    origin: 'echoglass twist.surface / truth ＆ reversal 一般化',
  },
  emotionCurve: {
    id: 'emotionCurve',
    label: '感情カーブ＆起伏制御',
    icon: '〰️',
    color: '#0891B2',
    textColor: '#0E7490',
    tagline: '3連続同トーン禁止・中間点反転・最底辺設計で、平坦な優等生展開を機械的に防ぐ',
    origin: 'echoglass 感情の曲線6形（curves.ts）一般化',
  },
  subplot: {
    id: 'subplot',
    label: 'サブプロット＆裏の事情',
    icon: '🧵',
    color: '#0D9488',
    textColor: '#0F766E',
    tagline: '「直接聞けば済む・明日でいい」の論理穴を塞ぎ、裏の線を結末で合流させる',
    origin: '主プロットを支える裏の線・因果補強パターン',
  },
};

/**
 * 作品非依存の汎用5軸レビューフレームワーク
 * 物語固有の単語チェックを一切持たず、あらゆるジャンル・規模を構造で診断する
 */
export const GENERAL_REVIEW_FRAMEWORK = [
  {
    id: 'consistency',
    label: '因果・時系列・既知/未知・物理の整合',
    ask: '原因が結果より前に起きているか。人物がまだ知り得ない情報を口にしていないか。時刻・距離・作業時間・物理条件に矛盾はないか。',
    targetNode: 'story-spine',
  },
  {
    id: 'motivation',
    label: '動機の必然性',
    ask: '「直接聞けば済む」「明日でいい」という安易な逃げ道が塞がれているか。主人公が今この瞬間に動く切実な理由があるか。',
    targetNode: 'story-blueprint',
  },
  {
    id: 'synergy',
    label: '仕掛け結束・期待の誘導',
    ask: '世界観の抑圧・主人公の共感できる傷と目的・葛藤・サブプロット・期待超えの小道具がバラバラに独立せず、1つの感情の核／共通モチーフへ絡み合っているか。',
    targetNode: 'story-spine',
  },
  {
    id: 'balance',
    label: '全体の引き算と作品規模バランス',
    ask: '作品規模（絵本・短編・中編等）に対して設定や葛藤を詰め込みすぎていないか、逆に軽すぎて肩透かしになっていないか。',
    targetNode: 'story-spine',
  },
  {
    id: 'prose',
    label: '語り口・語彙意味論・修辞・確定事実',
    ask: '舞台と人物に合った自然な言葉選びか。逆接（「のに／けれど」）や対義語の対象ズレがないか。倒置法・対句など修辞法が決め台詞に効いているか。因果骨格にない未設定主張やメタ説明が本文に漏れていないか。',
    targetNode: 'scenario-draft',
  },
];

export const SUBPLOT_ROLES = [
  { id: 'communication-block', label: 'すれ違い・聞けない事情型', desc: '疎遠・通信遮断・面会制限・言えない事情などで「直接聞けば済む」を塞ぎ、すれ違いの切なさを生む' },
  { id: 'ticking-backstory', label: '裏で進むカウントダウン型', desc: '締切・出発・天候・閉鎖など「明日でいい」を塞ぐ裏事情が主筋の外側で進んでいる' },
  { id: 'parallel-bond', label: '過去のわだかまり・関係修復型', desc: '過去の事故や衝突の痛みが、現在のルールや行動を重く縛っている' },
  { id: 'secret-preparation', label: '水面下の準備・隠し事型', desc: '相手側が先回りして準備していた裏の行動が、終盤で主筋と1本に合流する' },
];

export const ENDING_TYPES = [
  { id: 'release', label: '解放（カタルシス）', desc: '溜め込んだ圧力が解かれ、確かな救いや温かさが残る' },
  { id: 'bittersweet', label: 'ほろ苦い前進', desc: '失ったものは戻らないが、自分の意思で次の扉を開く' },
  { id: 'merry-bad', label: '本人だけの救い（メリーバッド）', desc: '外から見れば失ったままだが、本人にとってはかけがえのない救いが残る' },
  { id: 'bad', label: '圧力は残る（バッド）', desc: '構造は解けないまま終わるが、何を選んだかの重みが焼き付く' },
];

export const WORLD_PIECE_ROLES = [
  { id: '障害', label: '障害（行く手を阻む）' },
  { id: '圧力', label: '圧力（全体に掛かる重さ）' },
  { id: '道具', label: '道具（真実を知る手段）' },
  { id: '演出', label: '演出（想いを可視化する）' },
];

export const CURVE_SHAPES = [
  { id: 'man_in_hole', label: '穴に落ちて出る', desc: '最底辺（すべてを失う）まで落ち、そこから立ち上がって終わる' },
  { id: 'cinderella', label: '上がり・落ち・上がる', desc: '中間点で希望に上がり、大きく落ちてから決着で上がる' },
  { id: 'rags_to_riches', label: '立身（右肩上がり）', desc: '低い場所から始まり、前半に底を打って最後がいちばん高い' },
  { id: 'tragedy', label: '悲劇（下降）', desc: '終わりが始まりより低い。最底辺は後半〜結末' },
  { id: 'icarus', label: '上がって落ちる', desc: '前半の中間点で頂点に達し、そこから急降下して終わる' },
  { id: 'oedipus', label: '落ち・上がり・落ちる', desc: '序盤で深く落ち、中間点で一度希望が見え、最後に喪失で終わる' },
];

export const DRAMA_RUBRIC = [
  { id: 'goal', label: '目的と対立の強さ', ask: '主要人物が望みのために動き、別の正当な望みと正面からぶつかっているか' },
  { id: 'conflict', label: '正当な相手と重い代償', ask: '安易な悪役なしで、どちらを選んでも本当に痛いものを失う設計か' },
  { id: 'contrast', label: '静と動・希望と喪失の落差', ask: '温かさを見せたあとの痛み、希望と喪失の明確な反転があるか' },
  { id: 'reversal', label: '冒頭の意味反転', ask: '真相を知ったあと、冒頭の同じ台詞・物・一瞬がまったく違う意味に見えるか' },
  { id: 'heart', label: '具体物で届く泣き所・余韻', ask: '世界設定の専門語を外しても、小さな具体物や約束で胸が震えるか' },
  { id: 'clarity', label: '初見のわかりやすさと空間把握', ask: '冒頭3段落以内に舞台とルールが専門語なしで一発で頭に浮かび、位置関係で迷わないか' },
];

export const STORY_SCALE_TIERS = [
  {
    id: 'picture-book',
    label: '幼児絵本・掌編レベル（400〜800字／3〜6歳・1分読了）',
    workLevel: '幼児絵本・読み聞かせ掌編',
    targetAudience: '3〜6歳・親子／SNS1分読了',
    plotDepth: 'simple',
    needsEmpathySetup: false,
    needsSubplot: false,
    desc: '必要な構成密度：シンプル（1つの約束・1つの気づき・繰り返しリズム重視。重い葛藤の事前エピソードやサブプロットは不要）',
  },
  {
    id: 'children-short',
    label: '児童読み物・ショートショート（1200〜2000字／小学生〜一般・3分読了）',
    workLevel: '児童読み物・ショートショート',
    targetAudience: '小学生〜一般読者（3分でスッキリ）',
    plotDepth: 'standard',
    needsEmpathySetup: false,
    needsSubplot: 'recommended',
    desc: '必要な構成密度：標準（明確な1つの選択と反転。短い裏事情を1本添えると納得感がぐっと増す）',
  },
  {
    id: 'light-novel',
    label: '短編小説・ラノベ1話レベル（2000〜4500字／中高生〜大人・5〜10分読了）',
    workLevel: '短編小説・ライトノベル1話',
    targetAudience: '中高生〜大人（読み応え重視）',
    plotDepth: 'detailed',
    needsEmpathySetup: true,
    needsSubplot: true,
    desc: '必要な構成密度：緻密（因果の背骨＋事前共感エピソード＋「聞けば済む・明日でいい」を塞ぐ裏の線＋伏線を必須審査）',
  },
  {
    id: 'novella-script',
    label: '中編小説・読み切り脚本レベル（6000〜12000字／本格読者・15〜30分読了）',
    workLevel: '中編小説・読み切り脚本',
    targetAudience: '本格小説・ドラマ脚本の読者',
    plotDepth: 'deep',
    needsEmpathySetup: true,
    needsSubplot: true,
    desc: '必要な構成密度：重厚（時系列と既知/未知の全表化・複数人物の立場を掘る事前エピソード・複線回収を厳格審査）',
  },
];

export function getStoryScaleTier(value = '') {
  const raw = String(value || '');
  const exact = STORY_SCALE_TIERS.find((t) => t.id === raw || t.label === raw);
  if (exact) return exact;
  if (/絵本|超短編|800/.test(raw)) return STORY_SCALE_TIERS[0];
  if (/児童|ショート|1800/.test(raw)) return STORY_SCALE_TIERS[1];
  if (/中編|6000|12000|3500/.test(raw)) return STORY_SCALE_TIERS[3];
  return STORY_SCALE_TIERS[2];
}

export const WORLD_CLARITY_RULES = [
  { id: 'one-line', label: '1行で絵が浮かぶ骨格', desc: '現実との違いはまず1つだけ。初見の読者が10秒で情景を思い浮かべられる前提に絞る。' },
  { id: 'spatial', label: '空間の迷子ゼロ', desc: '主要地点は2〜3箇所に絞り、どこからどこへ何分で動けるかの位置関係を先に揃える。' },
  { id: 'budget', label: '固有語・ルールの予算', desc: '冒頭で読者に覚えさせる独自ルールや地名は1〜2個まで。残りの設定は氷山の水面下に置く。' },
  { id: 'show', label: '動作で見せる', desc: '設定をセリフや地の文で講義せず、生活の動作・光・音・小道具のひとコマで伝える。' },
];

export const REJECT_SLOP_RULE = '誰も傷つかず、無難な気遣いや説教だけで丸く収まる「優等生プロット」は即却下する。必ず取り返しのつかない選択・痛み・意味の反転を入れること（ただし絵本・掌編レベルは純粋な発見とリズムを優先）。';

export const HOOK_TYPES = [
  { id: 'incident', label: '目の前の事件型', desc: '主人公が大切にしているものに異変が起きる瞬間から始める' },
  { id: 'duty', label: '断れない頼まれごと型', desc: '立場や約束上、引き受けざるを得ない依頼でエンジンをかける' },
  { id: 'cold-open', label: '結果直前カット型', desc: '一番気になる一瞬を結果が出る直前で切り、過去や発端へ戻す' },
  { id: 'mystery-delivery', label: '不思議な預かり物型', desc: '説明のつかない物・手紙・依頼品が手元に届き、問いが生まれる' },
  { id: 'countdown', label: '期限カウントダウン型', desc: '「あと1時間」「夜明けまで」など明確な締め切りを最初に突きつける' },
];

export const FULFILLMENT_MODES = [
  { id: 'win-and-reframe', label: '達成して意味が反転', desc: '目標は達成するが、その過程で目標自体の本当の価値が見えてくる' },
  { id: 'noble-refusal', label: 'あえて譲って報われる', desc: '目の前の相手を優先して目先の成果を手放し、より確かな信頼を得る' },
  { id: 'bittersweet-gain', label: 'ほろ苦い前進', desc: '失うものは残しつつ、自分の意思で次の扉を一つ開く' },
  { id: 'double-payoff', label: '二重のごほうび回収', desc: '最初の課題解決が、そのまま別の小さな願いも叶える' },
];

export const BEYOND_PATTERNS = [
  { id: 'refrain-meaning-flip', label: '同じひと言の意味反転', desc: '冒頭で使った一言や道具を、結末ではまったく違う温度で返す' },
  { id: 'unexpected-reciprocity', label: '思いがけない恩返し', desc: '主人公が払った代償に、相手や世界が静かに応えてくれる' },
  { id: 'creative-limit-use', label: '制約を逆手に取った一手', desc: 'できないこと・足りない道具こそが、唯一の解決策になる' },
  { id: 'role-reversal', label: '立場・役割の入れ替え', desc: '教える側と教わる側、守る側と守られる側が気持ちよく逆転する' },
  { id: 'passing-the-torch', label: '自分の名で引き継ぐ', desc: '誰かのやり残しを、コピーではなく自分のやり方で引き受ける' },
];

export const STORY_ARCHETYPES = [
  { id: '取り違え', label: '取り違え', desc: '同じ仕草や言葉を二人が違う意味に取り、正そうとした行為で事情が変わる' },
  { id: '引き継ぎ', label: '引き継ぎ', desc: '受け取れるはずの役目を、条件を知った人物が自分の意思で選び直す' },
  { id: '期限のある約束', label: '期限のある約束', desc: '一度きりの機会が訪れ、約束した当時とは違う選択を迫られる' },
  { id: '小さな勝負', label: '小さな勝負', desc: '競う二人が、勝ったら本当に何を失うかに途中で気づく' },
  { id: '謎と再解釈', label: '謎と再解釈', desc: '当たり前に見えた証拠の用途が反転し、答えを告げること自体が選択になる' },
  { id: '交換', label: '交換', desc: '欲しいものを交換すると、交換前には見えなかった負担が現れる' },
  { id: '失敗の反復', label: '失敗の反復', desc: '同じ試みを繰り返すたび関係が変わり、最後の一回だけ違う応答が返る' },
  { id: '帰還', label: '帰還', desc: '戻って初めて、残された人が守っていたものの意味が変わる' },
];

export const PACING_CURVES = [
  { id: 'jo-ha-kyu', label: '序破急（王道加速）', desc: 'ゆったり呼吸を合わせ、中盤で流れを変え、最後は短い動作で一気に決める' },
  { id: 'rollercoaster', label: 'ジェットコースター', desc: '最初から山場を見せ、緊張と安心の波を短く繰り返してクライマックスへ' },
  { id: 'slow-burn', label: 'じわじわ反転', desc: '穏やかな細部を積み上げ、小さな違和感から静かに感情が溢れ出す' },
  { id: 'comedy-escalation', label: '勘違いエスカレーション', desc: '小さなすれ違いが雪だるま式に膨らみ、最後に爽快にほどける' },
];

export const CRAFT_TECHNIQUES = [
  { id: 'suspense', name: '観客だけ先に気づかせる', icon: '⏳', effect: '普通の動作がハラハラに変わる', how: '人物がまだ知らない期限や障害を、観客にだけ先に見せる。' },
  { id: 'refrain', name: '同じひと言を二度鳴らす', icon: '🔁', effect: '変化の大きさが一撃で伝わる', how: '冒頭の短い台詞や音を結末で戻し、二度目は関係や意味を変える。' },
  { id: 'reversal', name: '善意の一手で逆転させる', icon: '🔄', effect: '納得感のある驚きを生む', how: '良かれと思って選んだ行動そのものが、思いがけない結果を生む。' },
  { id: 'fair-clue', name: '解ける手掛かりを先置き', icon: '🔍', effect: '「そういうことか！」の快感', how: '答えを明かす前に、読者にも見える公平な証拠を必ず配置する。' },
  { id: 'sanderson-limit', name: '制約から知恵を引き出す', icon: '🧩', effect: '世界のリアリティと痛快さ', how: '道具や能力に明快な制限を一つ置き、その制限の内側で突破する。' },
  { id: 'register', name: '呼び方で距離を描く', icon: '💬', effect: '説明なしで心の揺れが聞こえる', how: '公の呼称と親しい呼称を決め、ここぞという場面で切り替える。' },
  { id: 'space-trace', name: '場所に過去の痕跡を残す', icon: '🏛️', effect: 'セリフを削っても世界が語る', how: '傷・印・置き方など、過去の出来事が滲む小道具を空間に置く。' },
  { id: 'last-image', name: '最後の絵から逆算して仕込む', icon: '🌅', effect: '読後に消えない余韻が残る', how: '結末で残したい物や音を、冒頭では日常の別の用途で出しておく。' },
];

export const RHETORIC_DEVICES = [
  { id: 'anastrophe', name: '倒置法（前景化）', icon: '↩️', effect: '情景や感情の核を一瞬で刺す', how: '結論や感情が浮かぶ語を先に置き、理由・条件を後に回す（例：「おれは海賊王になる」→「海賊王に、おれはなる」）。' },
  { id: 'antithesis', name: '対句・対比', icon: '⚖️', effect: '格差・温度差・価値対立を際立たせる', how: '反意語・対義語を対で並べ、言葉の対比対象を曖昧にしない。' },
  { id: 'climax-gradation', name: '漸層法（段階強調）', icon: '📶', effect: '決断や発見の重みを頂点へ運ぶ', how: '短い事実や動作を少しずつ強めて並べ、最後の1行で決着させる。' },
  { id: 'noun-ending', name: '体言止め・余韻切り', icon: '📷', effect: '発見の瞬間を絵として固定する', how: '山場の情景や具体物の直後を名詞で止め、説明を足さず余韻を残す。' },
  { id: 'refrain-shift', name: '反復と意味変容', icon: '🔁', effect: '同じ言葉で心の変化を証明する', how: '冒頭と結末で同じ語句を繰り返し、語彙が指す感情だけを反転させる。' },
  { id: 'elliptical-restraint', name: '省略と沈黙', icon: '🤫', effect: '言い切らないことで胸に残す', how: '感情を直接説明せず、動作・間・言い淀みだけで相手に委ねる。' },
];

export const XRAY_TAGS = {
  spine: { id: 'spine', label: '因果の背骨', icon: '🦴', color: '#4338CA', bg: '#EEF2FF' },
  opening: { id: 'opening', label: '導入の約束', icon: '🚀', color: '#FF3355', bg: '#FFE8EC' },
  motive: { id: 'motive', label: '動機の点火', icon: '🔥', color: '#D95D00', bg: '#FFF0E0' },
  conflict: { id: 'conflict', label: '葛藤の選択', icon: '⚖️', color: '#B45309', bg: '#FEF3C7' },
  beyond: { id: 'beyond', label: '期待の先', icon: '🎁', color: '#7C3AED', bg: '#F3E8FF' },
  rhetoric: { id: 'rhetoric', label: '修辞・語彙設計', icon: '✒️', color: '#0284C7', bg: '#E0F2FE' },
  character: { id: 'character', label: 'キャラ反映', icon: '🧡', color: '#EA580C', bg: '#FFEDD5' },
  world: { id: 'world', label: '世界観反映', icon: '🌍', color: '#0284C7', bg: '#E0F2FE' },
};
