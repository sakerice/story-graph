# StoryGraph iOS 1.0 App Store 登録原稿

- **App Store Connect Apple ID**: `6851334432`
- **アプリ名**: `StoryGraph - 物語構成スタジオ`
- **サブタイトル**: `ノードで物語・キャラ・世界観を設計`
- **Bundle ID**: `us.srapps.storygraph`
- **SKU**: `story-graph-ios`
- **カテゴリ**: グラフィック／デザイン（サブ：ブック）
- **価格 / 配信地域**: 無料 / 日本のみ
- **年齢制限指定**: **4+**（広告: はい、その他: いいえ/なし）

---

## プロモーション用テキスト（170文字以内）

```text
完成作品を触って、面白さの「仕掛け」をほどくノード型ストーリー創作スタジオ。シナリオ・キャラクター・世界観の3ボードを往復しながら、因果の背骨・人称ロック・構成チェックで物語を設計。アカウント登録不要・オフライン保存対応で、小説や脚本の企画づくりがすぐに始められます。
```

---

## 概要（説明文・4000文字以内）

```text
「面白い物語って、結局どう組み立てているの？」
StoryGraph は、完成作品から逆算して物語の構造をほどき、ノード（カード）をつないでシナリオ・キャラクター・世界観を設計する創作スタジオです。

■ 完成作品を触って「なぜ面白いか」を知る
・異世界喜劇、SFサスペンス、人情落語、幼児向け絵本など、展開構造も画風メディアも異なる6つの公式見本を収録。
・各作品の「面白さの仕掛けを見る（X-Ray）」をオンにすると、導入フック・2段目の動機（Why）・葛藤と代償・反転・修辞法が本文と対応して確認できます。
・見本の設計図をそのまま開いて、パラメータを差し替えるだけで「構成の効き方」を体感できます。

■ 3つのボードを往復して磨き上げる
・シナリオボード：企画入力から、導入・葛藤・感情カーブ・サブプロット・因果の背骨・プロット審査・完成本文までをノードで配線。
・キャラクターボード：人物像の対比・口調ロック・頭身や画材ポリシーを整理し、多面図・表情・衣装資料へつなげます。
・世界観ボード：暮らし・言語ルール・光の設計・コンセプトアートをまとめ、物語に出す情報と裏設定を切り分けます。
・往復連携：初稿をキャラ・世界観ボードへ送り返して磨き上げ、再びシナリオへ反映する制作サイクルを再現できます。

■ 創作に集中できる iPhone / iPad ネイティブ体験
・ノードキャンバスは 1本指パン・2本指ピンチズームに対応。スマホ幅ではインスペクターがボトムシートとして快適に開閉します。
・触覚フィードバック（Haptics）や iOS 標準の共有シートで、書いたプロットや本文をすぐに書き出し・共有できます。
・アカウント登録は不要。作成した作品やノードはすべて端末内（IndexedDB）に保存され、機内モードのオフライン環境でも閲覧・編集・保存が可能です。

■ 無料・登録不要ですぐ使える
・標準の「StoryGraph AI（無料枠）」により、APIキーを用意しなくてもノード設計・連携体験・構成確認・書き出しまで全機能を無料でそのままお試しいただけます（Claude → Gemini 自動切替・日次/月次上限到達時は自動停止）。
・初回 AI 生成時に外部送信（Cloudflare 経由で Anthropic / Google 有料API・AI学習不使用）の同意ダイアログを表示します。
・上級者向け（任意）として、ご自身の Gemini / OpenAI / Claude API キーを端末内に保存して直接呼び出す「カスタムAI接続」にも対応しています（キーや入力内容は運営者のサーバーへ送信されません）。

※無料提供のため広告（Google AdMob）が表示されますが、ノード編集画面やモーダル表示中は広告を非表示にし、創作の邪魔にならないよう配慮しています。
```

---

## キーワード（100文字以内・カンマ区切り）

```text
物語作成,小説,プロット,シナリオ,創作,キャラクター設定,世界観,ノード,構成,執筆,脚本,アイデア,メモ
```

---

## サポート / マーケティング / プライバシー / 著作権

| 項目 | 値 |
| --- | --- |
| サポート URL | `https://srapps.us/legal/privacy` |
| マーケティング URL | `https://story-graph.srapps.us` |
| プライバシーポリシー URL | `https://srapps.us/legal/privacy` |
| 著作権 | `2026 SRApps Lab` |
| 利用規約（EULA） | Apple 標準 EULA |

---

## App Review チーム向けメモ

```text
StoryGraph is a free, offline-capable node-based storytelling and plot-design studio.

1. No Account / No Login Required
All sample showcases and user creations are stored locally on the device (IndexedDB). No user account or server login is required.

2. All Features Work Without Any API Key
The app includes 6 complete showcase projects (including X-Ray breakdowns, character sheets, and world concept art) and a built-in free-tier AI studio ("StoryGraph AI", routed via Cloudflare Worker with hard per-user/daily/monthly quota caps, automatically switching from Anthropic Claude to Google Gemini; image nodes use Vertex AI gemini-nano-banana-2.1 capped at 2 images/user/day). On first AI generation, the app shows a clear consent dialog before sending prompts. No login, payment, or user API key is required, and offline editing/viewing works in Airplane Mode.

3. Optional BYOK (Guideline 3.1.1 Note)
Inside the "AI接続" dialog, there is an optional advanced setting ("カスタムAI接続（上級者向け・任意）") allowing users who already own an API key (Gemini / OpenAI / Anthropic) to connect directly from their device. There are no external payment links, no subscriptions, and no features locked behind an API key.

4. Ads & ATT
The app displays Google AdMob banner ads on browsing/roundtrip screens only (hidden while editing nodes or when modals/bottom sheets are open) and rate-limited interstitial ads after milestone actions (suppressed on day 1). Maximum ad content rating is set to G. App Tracking Transparency is requested once at launch; declining does not restrict any app functionality.

5. Quick Verification Steps
- Launch the app and respond to the ATT prompt.
- Tap any showcase work -> toggle "面白さの仕掛けを見る" to inspect X-Ray highlights.
- Open "ノード編集" to pan/pinch-zoom the node canvas and open the inspector bottom sheet on iPhone.
- Tap "共有 / 書き出し" in the reader view to confirm the native iOS share sheet opens.
```

---

## スクリーンショット構成（RGB PNG・透過なし）

- **iPhone 6.9"（Dynamic Island 大型）**: `1320 × 2868`（`iPhone_6.9/iphone_*.png`）
- **iPhone 6.3"（Dynamic Island 標準・予備）**: `1206 × 2622`（`iPhone_6.3/iphone63_*.png`）
- **iPad 13"**: `2064 × 2752`（`iPad_13/ipad_*.png`）

| # | ファイル名 | 見出しコピー | サブコピー |
| --- | --- | --- | --- |
| 01 | `01_gallery.png` | 完成作品から、物語の仕掛けをほどく | 6つの公式見本を触って、構成の型をすぐ体感 |
| 02 | `02_xray.png` | 「なぜ面白いか」を X-Ray で可視化 | 導入・動機・葛藤・反転が本文とつながる |
| 03 | `03_studio.png` | ノードをつないで、因果も構成も設計 | 入力と出力がひと目でわかる直感キャンバス |
| 04 | `04_character.png` / `04_world.png` | キャラ多面図も世界観アートもひとつに | 登場人物・暮らし・コンセプトアートを一覧 |
| 05 | `05_roundtrip.png` | 物語 ⇄ キャラ ⇄ 世界観を往復で磨く | 3ボード連携で矛盾のない設計図へ仕上げる |

---

## プロダクトページ ヘッダ・検索結果画像（実画面準拠 v3・RGB PNG・透過なし）

`kasanete-store` の通過済み仕様・Apple セーフゾーンに準拠し、`~/Projects/story-graph-archive/shots/2026-12-24_ストアスクリーンショット_1.0/ヘッダと検索結果/` に配置済みです。

| 枠 | ファイル名 | サイズ | セーフゾーン（中央） | 構成 |
| --- | --- | --- | --- | --- |
| プロダクトページ ヘッダ | `header-3840x1646.png` | `3840 × 1646` | `1646 × 661` | 白ドットキャンバスの実UIそのまま。『竜の税金は、笑い声で払え』1作品で「あなたが決める（入力）→ AIで生成 → AIがつくる（出力：S1〜S4・X-Ray本文・場面アート）」をセーフゾーン内に収容 |
| 検索結果 | `search-3840x2560.png` | `3840 × 2560` | `2168 × 1030` | 同上（拡大スケール・外周にトップバー／隣接ノード／右インスペクターを連続描画） |
