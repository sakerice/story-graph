# StoryGraph 開発ログ＆意思決定ボード

> [!NOTE]
> このファイルは **リポジトリ正本**（Git 管理・Claude / Antigravity 共通）です。
> - 一番上に **未決のレビュー依頼・意思決定待ち** を固定します。
> - 解決した判断は **確定済みの意思決定** へ移し、開発進捗は **新しいものが上** の降順で積みます。
> - システム構造・ノード・監査仕様の正本は [ARCHITECTURE.md](file:///Users/nariiwa/Projects/story-graph/docs/ARCHITECTURE.md) です。

---

## 🔴 レビュー依頼・意思決定待ち

| # | 項目 | 現状 | 判断してほしいこと | 推奨 |
| --- | --- | --- | --- | --- |
| — | **未決項目なし** | 現在、未決のレビュー依頼・意思決定待ちはありません（iOS **`1.0 (4)`** App Store 審査待ち、Web 本番は公式見本 **9作品・全45枚** 反映済み）。 | App Review からの連絡や `mcp-v1.0.4` 公開要望があれば対応します。 | — |

---

## ✅ 確定済みの意思決定

| 決定日 | 内容 | 背景・理由 |
| --- | --- | --- |
| 2026-12-25 | **`demo` 廃止・`house-planner` 準拠の Cloudflare Worker + Durable Object `AiQuota` 予算制御へ移行** | ルールベース `demo` 生成の品質不足を受け廃止。実費 \$0 を担保するため、Anthropic 月\$15 → 超過/一時障害時に Google Gemini（`gemini-4-hydrogen`）月\$15 自動切替、Vertex AI 画像（`gemini-nano-banana-2.1`）月\$5・1人1日2枚・全体20枚（絶対 fail-closed・事前仮押さえ＆事後実費精算）を実装。 |
| 2026-12-24 | **SEO/AIO は検索・AI検索ボット許可＆AI学習ボット拒否（`buzz-shop-map` 統一）** | `robots.txt` で `Googlebot` / `OAI-SearchBot` / `Claude-SearchBot` / `PerplexityBot` 等を許可しつつ `GPTBot` / `ClaudeBot` / `Google-Extended` 等を拒否し、`llms.txt`・`llms-full.txt`・静的 `/guide/`・`/works/<slug>/` 6ページを `shared/showcases/` から自動生成する。 |
| 2026-12-24 | **ビルド `1.0 (2)` へ上げ、ノード編集 `"null"` / iPad 2カラム崩れを根治** | ストアスクショ撮影時に `public/js/canvas.mjs:832` の `body.append(..., backdrop, ...)` が `null` を文字列化して iPad 2カラムを壊しているのを発見し、審査提出前に修正・本番Web再デプロイ・TestFlight再送信完了。 |
| 2026-12-24 | **App Store Connect 初期登録・法的文書追記・Xcode Team 設定完了** | Apple ID `6851334432`（`us.srapps.storygraph`）、年齢区分 `4+`（広告: はい）、コンテンツ配信権 `いいえ`、無料・日本のみ、プライバシー7項目公開済み。Team ID は `buzz-shop-map` と同一の `E8399GGFDM`。 |
| 2026-12-23 | **StoryGraph 専用 AdMob 本番 ID 発行・最大レーティング G 設定・`app-ads.txt` 配置** | `pub-4528937548485493` で新規アプリ（ストア未掲載）・バナー/インタースティシャル2ユニットを作成し、`kasanete` 固有 ID の流用ゼロをテストで担保。 |
| 2026-12-23 | **v6＋モバイルタッチUI・iOS対応を `main` マージ＆本番デプロイ完了** | `story-graph.srapps.us` / `story-graph.pages.dev` へ v6（`SHOWCASE_VERSION = 2026-12-23-pov-depth-art-v6`、全6作品・30枚アート）を反映・疎通確認済み。 |
| 2026-12-23 | **カスタムドメイン `story-graph.srapps.us` 開通** | Cloudflare Pages へのカスタムドメイン紐付け・HTTPS 200・静的アセット（CSS/JS）配信を確認済み。 |
| 2026-12-23 | **iOS ネイティブアプリは Capacitor 8 + SPM／無料＋AdMob/ATT／iPhone・iPad 両対応** | `srapps-billing/README.md`・`kasanete`・`buzzmap` の共通流儀に揃え、既存 Web ソース（ゼロバンドラ ESM）をそのまま包装する。Bundle ID は `us.srapps.storygraph`（開発 `.dev`）。他アプリの AdMob ID は絶対に流用しない。 |
| 2026-12-23 | **6異種メディア・1作品内5枚完全統一のアート方針** | 画材名だけでは黒主線・アニメ顔に収束し、同一作品内で旧画風と新画風が混在していたため。「表現メディア × 主線ポリシー × 頭身造形 × 収束禁止指定（`negativeGuard`）」の4軸で6画風を定義し、全5枚（場面・地域・多面図・表情・小道具）を統一する。 |
| 2026-12-23 | **POV・人称ロック＆2段目のWhy3点厳格監査をエンジン標準化** | 単語1語マッチでは「ある出来事」等の空洞表現・代替案未棄却・人称ブレ（`俺⇔僕` 等）・媒体混在（小説内の脚本ト書き等）を素通りするため、`audit.mjs` に構造監査を実装。 |
| 2026-12-23 | **展開構造5モード（`SYNERGY_MODES`）＋ポートフォリオ多様性監査** | 全作が「抑圧→解放・先人の遺した補正式」型に収束するのを防ぐため、`oppression-release` / `comedy-escalation` / `heist-outwit` / `ironic-twist` / `simple-joy` の5型と多様性自己診断を導入。 |
| 2026-12-22 | **根幹変更時のゼロ再構築原則（パッチ当て禁止）** | 仕組みを変えたあとに既存見本へ部分パッチだけ当てると不均衡が芋づる式に出るため、根幹変更時は見本作品を0から再構築・再執筆する。 |
| 2026-12-22 | **汎用コア非依存原則** | `shared/patterns/` のコア検査・プリセットに特定物語の固有名詞や禁止語を一切ハードコードしない。 |
| 2026-12-22 | **一般公開は静的ブラウザ完結（IndexedDB）＋任意BYOK** | サーバーDB保存はコスト高のため、公開版はブラウザ IndexedDB 保存＋デモ即生成＋ユーザー自身のAPIキー（BYOK）方式とする。 |
| 2026-12-22 | **有償 API 安全ロック** | リポジトリ・`dist/` に有償APIキーを含めない。ローカルサーバーは `STORYGRAPH_ENABLE_PAID_API=1` がない限り有償APIを無効化。 |
| 2026-12-22 | **`main` 本番自動デプロイ保護** | `main` へのマージ・push・本番デプロイは必ずユーザーの明示確認後に行い、作業は機能ブランチで進める。 |
| 2026-12-22 | **旧サンプル退避** | 初期サンプル `creative-graph` は `story-graph-archive` へ退避し、本実装は `/Users/nariiwa/Projects/story-graph` として独立運用する。 |
| 2026-12-23 | **ドキュメント運用はハイブリッド正本方式** | リポジトリ内 `docs/DEV_LOG.md`・`docs/ARCHITECTURE.md` を Git 管理の正本とし、Antigravity 会話内では Artifact に同期ミラーして確認性を高める。 |

---

## 📝 開発ログ（新しいものが上）

### 2026-12-27 05:31｜公式見本3作品＋新規アート15枚を `main` マージ＆Web 本番反映完了
- **`main` 反映**: `feat/add-3-new-art-showcases`（`7214ec8`）を `main` へ fast-forward マージ・push し、マージ済みローカルブランチを削除（`npm test` **51/51 PASS**・`build`・`build:ios` 成功）。
- **Web 本番デプロイ**: Cloudflare Worker `story-graph`（Version ID: **`1cf8669f-0ebc-4d77-94dc-74d4470b6b18`**、34アセット更新）。
- **本番疎通確認**: `/`（新3タイトル掲載）・`/guide/`（`9作品`）・`/works/{station,proof,harbor}/`・`/art/{station,proof,harbor}/scene-art.jpg`・`/api/ai/status`（`ok:true`）すべて **`HTTP 200`**、`/sitemap.xml` **11 URL**。

### 2026-12-26 06:52｜最新6軸脱AIアート＆4×3再設計で公式見本3作品・アート15枚を追加（`feat/add-3-new-art-showcases`）
- **追加した公式見本（`SHOWCASE_VERSION = '2026-12-26-art-craft-9works-v7'`、未マージ・未デプロイ）**:
  1. **`五時十分の、片道きっぷ`**（`shared/showcases/sunset-station.mjs` / `/art/station/` / **2,594字** / X-Ray 5件）：`jp-modern-anime`（現代アニメ・劇場フィルム調）・青春・現代ドラマ・`oppression-release`・**初の一人称 `first-person`（「僕」完全固定）**。
  2. **`朱印ひとつの、完全なアリバイ`**（`shared/showcases/vermilion-proof.mjs` / `/art/proof/` / **2,165字** / X-Ray 5件）：`jp-ink-manga`（モノクロ＋朱赤1色マンガ調・単一連続室内パース）・ミステリー・心理戦・`ironic-twist`・`third-limited`。
  3. **`ドット港の、配達まちがい大騒動`**（`shared/showcases/pixel-harbor.mjs` / `/art/harbor/` / **1,708字** / X-Ray 5件）：`retro-pixel-diorama`（ドット絵・厳密単一3/4見下ろし正投影）・児童読み物・冒険コメディ・`comedy-escalation`・`third-limited`。
- **アート15枚（順次1枚ずつ生成・全15枚1発目視合格）**:
  - `public/art/{station,proof,harbor}/{turnaround,expressions,costume,region-art,scene-art}.jpg`（すべて `1280×720` RGB JPEG 配置）。
  - 元画像は `/Users/nariiwa/Projects/story-graph-archive/shots/2026-12-26_追加見本3作品_15枚/{station,proof,harbor}/` へ保管。
- **配線・SEO・テスト更新**:
  - `shared/showcases/index.mjs`・`shared/seo.mjs`（`SHOWCASE_SLUGS` 9件・`sitemap.xml` 11URL・FAQ / `llms.txt` / `/guide/` 動的件数化）・`scripts/build-static.mjs`・`mcp/tools.mjs`。
  - `tests/{seo,server,browser-mode,story-patterns}.test.mjs` 更新（全9作品の `auditArtDirection` 検証を追加）。
- **検証**: `npm run build`（113ファイル）・`npm run build:mcpb`（15.88 MB）・`npm test`（**51/51 PASS**）・`npm run build:ios` 成功、差分内商標チェック `TRADEMARK_CHECK_CLEAN`。

### 2026-12-26 05:55｜iOS `StoryGraph 1.0 (4)` App Store 審査提出完了
- ユーザーにより App Store Connect 上で `StoryGraph 1.0 (4)`（Apple ID: `6851334432`）の審査提出が完了。
- 今後は App Review の審査結果待ち（差し戻しや確認依頼があれば即対応）。

### 2026-12-26 05:49｜`StoryGraph 1.0 (4)` TestFlight 送信＆ASC 選択保存／App Review 連絡先・英語審査メモ保存完了
- **App Review 連絡先＆審査メモ（ホスト確認済み・証跡 `final_step_67.png`・`審査用に追加` 未押下）**:
  - ユーザー指示に基づき、`かさねて - まとめ写真作成`（`6834444123` / iOS `1.1`）から App Review 連絡先 4 項目（姓・名・電話・メール）を StoryGraph（`6851334432`）へ転記。個人情報は Git 記録に含めず管理。
  - 英語 `App Review メモ` を [APP_STORE_LISTING.md](file:///Users/nariiwa/Projects/story-graph/docs/APP_STORE_LISTING.md) 正本（旧 `"デモ即生成"` 除去済み・`StoryGraph AI` / 広告 / ATT / 確認手順）へ更新し、HTTP 200 保存＆リロード永続化を確認（`サインインが必要です: OFF`）。
- **iOS `/guide/` Safe Area 対応＆ビルド `1.0 (4)` 反映（`7a16dfc`）**:
  - `shared/seo.mjs` の `header.sg-doc-head` / `footer.sg-doc-foot` へ `env(safe-area-inset-*)` を追加し、`ios/App/App.xcodeproj/project.pbxproj` の `CURRENT_PROJECT_VERSION` を `3 → 4` へ更新。
  - `npm run build`（92ファイル）・`npm test`（**51/51 PASS**）・`npm run build:ios` 成功、Cloudflare Worker 本番再デプロイ（Version ID: `e5119e75-b3b7-4def-89ed-3114e1d9de94`、8アセット更新）。
- **TestFlight 送信＆ASC 切替（ホスト確認済み・証跡 `final_step_85.png`）**:
  - `xcodebuild archive` ＋ `-exportArchive` 成功（`** EXPORT SUCCEEDED **`、`StoryGraph-1.0-b4.xcarchive`）。一時ビルド成果物・旧 `b3` アーカイブ削除済み。
  - Apple 処理完了後、ASC の iOS `1.0` ビルドを `3 →` **`4`** へ切替・HTTP 200 保存・リロード永続化を確認。赤エラー 0 件、`審査用に追加` は未押下のまま待機中。

### 2026-12-26 05:37｜ヘッダー右側「構成ガイド」リンク本番反映＆App Store Connect ビルド `1.0 (3)` 切替・保存完了
- **ヘッダー右側「構成ガイド」リンク（`ea1ea88`）**:
  - `public/index.html` の `.topbar-right`（`AI接続` の左隣）へ `<a class="btn btn-sm guide-pill" href="/guide/" id="link-guide">` を追加。
  - `public/css/app.css` の `.btn` に `text-decoration: none;` を付与し、`.guide-pill` スタイルを追加。
  - `server/index.mjs` に `/guide`・`/guide/`・`/guide/index.html` ルート（`buildGuideHtml(createShowcaseProjects())`）を追加し、ローカル Node サーバーでも閲覧可能にした。
  - `tests/seo.test.mjs` / `tests/server.test.mjs` に検証を追加し、`npm run build`（92ファイル）・`npm test`（**51/51 PASS**）・`npm run build:ios` 成功。
- **Web 本番デプロイ**:
  - `main`（`ea1ea88`）へ push し、Cloudflare Worker `story-graph` をデプロイ（Version ID: `edac1e64-4747-43a8-b449-362b1bfece9c`、2アセット更新）。
  - 疎通確認：`https://story-graph.srapps.us/` に `id="link-guide"` 反映、`https://story-graph.srapps.us/guide/` `HTTP/2 200`。
- **App Store Connect 最新状況（ホスト確認済み・`審査用に追加` 未押下）**:
  - iOS `1.0` のビルドを `2` → **`3` (`1.0 (3)`)** へ切替＆保存完了（リロード永続化確認済み・証跡 `final_step_55.png`）。
  - iPhone 6.1"/6.3" スクリーンショット `5/10`、iPad 13" `5/10`、カスタムヘッダー `1/1`、検索結果アセット `1/1`、赤エラー 0 件、`サインインが必要です: OFF`。
  - 残ブロッカー：`App Reviewに関する情報 -> 連絡先情報` の必須4項目（`姓`・`名`・`電話番号`・`メール`）が空のため、英語審査メモの更新・保存は保留中（旧 `"デモ即生成"` 文言が残存）。

### 2026-12-26 05:34｜`feat/art-style-4x3-redesign` の `main` マージ・Web 本番反映・`mcp-v1.0.3` 公開完了
- **`main` 反映**: 4×3 アートスタイル再設計および `/guide/` 16:9 アスペクト修正（`height: auto;`）を `main`（`5062875`）へ反映・push。
- **Web 本番デプロイ**: Cloudflare Worker `story-graph`（Version ID: `4fdebfd6-48fe-44b0-b14f-971fce0f290b`、18アセット更新）。`/guide/` の全12見本画像に `?v=2026-12-26-redesign-v3` 付与を確認。
- **MCPB リリース**: GitHub Release `mcp-v1.0.3`（https://github.com/sakerice/story-graph/releases/tag/mcp-v1.0.3、13,720,217 bytes）公開。

### 2026-12-26 05:09｜`jp-ink-manga` の空間分断を修正し単一室内パースへ再生成（`feat/art-style-4x3-redesign`）
- **原因・ルール強化**: 階段の折り返しが別場面のコマ割りのように見えていたため、`shared/patterns/catalog.mjs`・`shared/patterns/presets.mjs` の `jp-ink-manga` へ「1つの連続した空間パース／コマ割り風の画面分断・空間パースの断絶を禁止」を追加。
- **見本再生成**: 雨の窓辺の喫茶ブース（1枚の連続テーブル・明るい窓面の白紙余白・Gペン強弱＆網点トーン・朱赤封筒1色のみ）へ刷新し目視合格（元画像は `story-graph-archive/shots/2026-12-26_4x3再設計_新スタイル2種/jp-ink-manga_orig.jpg` 上書き保管）。
- **検証**: `npm run build`（92ファイル）・`npm run build:mcpb`（13.08 MB）・`npm test`（**50/50 PASS**）・`npm run build:ios` 成功。

### 2026-12-26 04:57｜アートスタイルを「4カテゴリ × 各3種 ＝ 12種」へ再設計（`feat/art-style-4x3-redesign`）
- **背景**: 従来の12種は「前半6種＋後半6種」を足した順に並べただけで分類がなく、水彩・立体系が重複し、王道の現代アニメやモノクロ漫画が抜けていた。
- **再設計内容（全12種・各カテゴリ3種）**:
  1. **アニメ・ゲーム・マンガ**：`jp-modern-anime`（新規）／`jp-vivid-game-deform`／`jp-ink-manga`（新規）
  2. **絵本・童話・手描き**：`crayon-pencil-picturebook`／`analog-watercolor-sketch`／`papercut-diorama`
  3. **装丁・版画・海外コミック**：`bande-dessinee-arch`／`risograph-ukiyoe`／`swiss-noir-minimal`
  4. **映画・ミニチュア・箱庭**：`cinema-35mm-matte`／`clay-stopmotion-miniature`／`retro-pixel-diorama`
- **主な修正**:
  - `shared/patterns/catalog.mjs`・`shared/story-patterns.mjs`：`ART_STYLE_CATEGORIES` 新設、全スタイルへ `category` / `bestFor` 付与、`ART_STYLE_ASSET_VERSION = '2026-12-26-redesign-v3'`。
  - `shared/patterns/presets.mjs`：重複2枠（`watercolor-gouache-storybook` / `chibi-cel-comedy`）を新規2枠へ置換し、全24プリセットを4×3順へ整理。
  - `shared/seo.mjs`：`/guide/` をカテゴリ見出し＋「合う物語」バッジ付き3列グリッドへ刷新（`llms-full.txt` も4カテゴリ別へ整理）。
  - `public/js/inspector.mjs`：画風プルダウンを `<optgroup>` カテゴリ別表示へ対応し、プレビューキャプションに `合う物語` を表示。
  - 新見本2枚（`jp-modern-anime.jpg`・`jp-ink-manga.jpg`）を順次生成・目視合格のうえ配置（元画像は `story-graph-archive/shots/2026-12-26_4x3再設計_新スタイル2種/` 保管）、旧未使用JPEG 2枚を削除。
- **検証**: `tests/story-patterns.test.mjs` / `tests/seo.test.mjs` 更新、`npm run build`（92ファイル）・`npm run build:mcpb`（13.12 MB）・`npm test`（**50/50 PASS**）・`npm run build:ios` 成功、差分内商標チェック `CLEAN`。

### 2026-12-26 04:35｜`StoryGraph 1.0 (3)` TestFlight 送信成功＆App Store Connect 掲載文言を全反映
- **TestFlight アップロード**: `xcodebuild -exportArchive` で最新 `main`（`2aa3fec`）の `StoryGraph 1.0 (3)` を App Store Connect へ送信完了（`** EXPORT SUCCEEDED **`、Apple 側の処理待ち。GoogleMobileAds / UserMessagingPlatform dSYM 警告は外部バイナリ由来の既知通知）。
- **App Store Connect 文言反映（ブラウザ操作・「審査用に追加」未押下）**:
  - 概要（説明文）を旧 `IndexedDB` / `デモ即生成` / `カスタムAI接続` 版から最新クリーン文言（`StoryGraph AI` 等）へ更新＆保存（リロード後も永続化確認済み）。
  - プロモ文・キーワード・サポートURL・マーケティングURL・著作権・名前・サブタイトル・プライバシーポリシーURL・`サインインが必要です: OFF` をすべて正本一致確認。
  - 既存スクリーンショット：iPhone 6.3"（5枚）・iPad 13"（5枚）がアップロード済み（カスタムヘッダは `0/1`）。
- **残りのブロッカー**: `App Reviewに関する情報 -> メモ` は必須の連絡先4項目（`名`・`姓`・`電話番号`・`メール`）が未入力のため HTTP 409 で保存保留。ビルド `1.0 (3)` はアップロード直後で処理中。

### 2026-12-26 04:30｜脱AI6軸アート設計＆見本8種刷新の `main` マージ・本番反映・`mcp-v1.0.2`・iOS `1.0 (3)` 再アーカイブ完了
- **`main` 反映**: MCP バージョンを `1.0.2` へ更新し、`feat/anti-ai-art-craft-system` を `main` へ fast-forward マージ・push（`998e8d8`、`npm test` **50/50 PASS**・`build`・`build:mcpb`・`build:ios` 成功）。
- **Web 本番デプロイ**: Cloudflare Worker `story-graph`（Version ID: `19b71a36-536c-468f-9519-b2960216d694`、静的アセット26件更新）。疎通確認：`/` `200`・`/guide/` `200`（刷新8種すべて配信確認）・`cinema-35mm-matte.jpg` `200`・`bande-dessinee-arch.jpg` `200`・`retro-pixel-diorama.jpg` `200`・`/api/ai/status` `200`（`ok:true`, `primaryConfigured:true`, `fallbackConfigured:true`, `configured:true`）。
- **MCPB リリース**: GitHub Release `mcp-v1.0.2`（https://github.com/sakerice/story-graph/releases/tag/mcp-v1.0.2）公開。`releases/latest/download/story-graph.mcpb` → `HTTP/2 200`（13,419,631 bytes / 12.80 MB）。
- **iOS `1.0 (3)` 再アーカイブ**: 最新 `main` を含めた `StoryGraph-1.0-b3.xcarchive` を再生成（`** ARCHIVE SUCCEEDED **`）。Xcode Accounts 再ログイン後に即 `-exportArchive`（TestFlight 送信）が可能。

### 2026-12-26 03:56｜脱AIルール3点強化＆見本アート3種（ドット絵・ポップ調・実写35mm）再刷新（`feat/anti-ai-art-craft-system`）
- **指摘の根本原因と仕組み側の恒久修正**:
  - `retro-pixel-diorama`（パース混在）→ `strict-pixel-grid` と `ANTI_AI_ART_UNIVERSAL_RULES` 第6項に **単一投影パース固定（3/4見下ろし正投影タイルグリッド統一・側面/俯瞰混在禁止）** を追加。
  - `jp-vivid-game-deform`（何もない空白が広すぎ）→ `editorial-restraint`・第1項を修正し、**空白放置を避けつつ中景〜遠景の簡略色面レイヤー＋35〜40%の空の抜け** で緩急を作る基準へ更新。
  - `cinema-35mm-matte`（人物ハイライト強調・全面パンフォーカス・生活感欠如）→ `documentary-raw`・第6項に **50mm f/2.0 相当の自然な被写界深度・環境光と同化した低コントラスト露出・用途に根ざした生活/作業プロップ5〜8点以上** を必須化。
- **再生成＆目視確認（全3枚合格・アーカイブ更新済み）**:
  - `public/art/styles/retro-pixel-diorama.jpg`：全建物・桟橋・小舟・人物が同一3/4見下ろし正投影で整合。
  - `public/art/styles/jp-vivid-game-deform.jpg`：港町屋根・入り江・小舟・岬灯台の簡略レイヤー＋上部35〜40%の空の抜け。
  - `public/art/styles/cinema-35mm-matte.jpg`：前景手すり・奥の通路/電車の自然な光学ボケ、人物が環境光に溶け込む低コントラスト露出、傘・軍手・工具ワゴン・魔法瓶・配線・掲示物等の生活感ある整備区画。
- **検証**: `tests/story-patterns.test.mjs` へ新ルール検証を追加し、`npm run build`（92ファイル）・`npm run build:mcpb`（12.80 MB）・`npm test`（**50/50 PASS**）・`npm run build:ios` 成功、差分内商標チェック `CLEAN`。

### 2026-12-26 03:16｜アートスタイルの脱AI恒久設計（6軸化・自動注入・監査）＆見本8種刷新（`feat/anti-ai-art-craft-system`）
- **原因診断**: 従来のアート表現が「AI生成絵っぽく」見えた要因を5点に特定（①全面均一な高密度描き込みと余白不足、②エアブラシ光沢・プラスチック艶・オレンジ＆ティール・発光粒子、③真正面・左右対称の決め構図、④巨大で星が光る瞳・テンプレ装飾過多、⑤プロンプト内の誘発語［`レンズフレア`・`滑らかなハイライト`・`ボケ味`・`対称構図`］と画材本来の不完全さ欠如）。
- **恒久的な仕組みへの組み込み**:
  - `shared/patterns/catalog.mjs`：`ART_CRAFT_PROFILES`（5種：`editorial-restraint` / `analog-imperfection` / `graphic-flat` / `documentary-raw` / `strict-pixel-grid`）、`ANTI_AI_ART_UNIVERSAL_RULES`（5項目）、`AI_SLOP_POISON_PATTERNS`（9パターン）を追加。全12 `ART_STYLES` を **4軸 → 6軸**（＋`craftFinish`・`lightingAntiGlaze`・`defaultCraftProfile`）へ拡張し、誘発語を除去。
  - `shared/patterns/presets.mjs`：`charArtDir` / `worldArtDir` 全24プリセットへ `craftProfile` を付与し、過剰演出語をマット質感・余白・非対称構図へ刷新。
  - `shared/patterns/compiler.mjs`・`shared/nodes/registry.mjs`：両画風ノードへ `craftProfile` 選択欄を追加し、全5画像ノード指示文を6軸脱AI表現へ更新。
  - `shared/graph-engine.mjs`：`compileNodeExecution` で全画像ノード（`medium === 'image'`）へ `ANTI_AI_ART_UNIVERSAL_RULES` を自動付与（Worker / BYOK コピープロンプト / MCP すべてに恒久適用）。
  - `shared/patterns/audit.mjs`・`shared/story-patterns.mjs`：否定文脈（`を禁止` / `を排し` / `を避け` 等）を誤検知せず過剰演出バズワードを検出する `auditArtDirection` を追加。
  - `shared/seo.mjs`：`/guide/`・`llms-full.txt` を6軸脱AIディレクション説明へ更新。
- **見本アート8種の再生成・目視確認・保管**:
  - 順次1枚ずつ再生成し、全8枚を目視合格のうえ `public/art/styles/` へ `1280×720` 配置（元画像は `story-graph-archive/shots/2026-12-26_脱AIアートスタイル見本_8種/` へ保管）：`jp-vivid-game-deform`・`crayon-pencil-picturebook`・`watercolor-gouache-storybook`・`chibi-cel-comedy`・`retro-pixel-diorama`・`clay-stopmotion-miniature`・`cinema-35mm-matte`・`bande-dessinee-arch`（公式見本6作品の `/art/<slug>/*.jpg` 30枚は無変更で継続性を維持）。
- **検証**: `npm run build`（`dist/` 92ファイル）・`npm run build:mcpb`（12.53 MB）・`npm test`（**50/50 PASS**）・`npm run build:ios` 成功、差分内第三者商標・内部文言チェック `CLEAN`。

### 2026-12-25 23:48｜`main` マージ・Web 本番反映・`mcp-v1.0.1` リリース完了
- **対象**: `feat/art-styles-12-and-ref-image`（① アートスタイル12種＋`/guide/` 見本画像、② 参考画像添付［案1：標準接続時はロック］、③ Mac / Win キャンバス操作改善、④ 入力［青］/出力［赤］アイキャッチバッジ刷新）＋ MCP バージョン `1.0.1` 更新（`scripts/build-mcpb.mjs` / `mcp/index.mjs`）。
- **`main` 反映**: `git merge --ff-only` → `origin/main` push（`66d6f49`、`npm test` **50/50 PASS**・`build`・`build:mcpb`・`build:ios` 成功）。
- **Web 本番デプロイ**: Cloudflare Worker `story-graph`（Version ID: `cd84b76f-c67e-4360-86bb-5705db9253ee`、静的アセット25件更新）。疎通確認：`/` `200`・`/guide/` `200`（`/art/styles/` 6件）・`/art/styles/jp-vivid-game-deform.jpg` `200`・`/css/canvas.css`（`canvas-group-eyecatch` 4件）・`/api/ai/status` `200`（`ok:true`, `primaryConfigured:true`, `fallbackConfigured:true`, `configured:true`）。
- **MCPB リリース**: GitHub Release `mcp-v1.0.1`（https://github.com/sakerice/story-graph/releases/tag/mcp-v1.0.1）公開。`releases/latest/download/story-graph.mcpb` → `HTTP/2 200`（13,482,621 bytes / 12.86 MB）。

### 2026-12-25 23:46｜キャンバス入力（青）/出力（赤）アイキャッチバッジを枠内左上へ刷新（`feat/art-styles-12-and-ref-image`）
- **背景**: 枠線の角に重なっていた黒い浮きピル（`.canvas-flow-arrow` `AIで生成 →`）を廃止し、「あなたが決める（入力）」と「AIがつくる（出力）」の対比が一目で伝わるアイキャッチ配置・配色へ改善。
- **主な修正**:
  - `public/js/canvas.mjs`：`arrowPos` と `.canvas-flow-arrow` を削除。閲覧モード（全3ボード）・編集モードの双方で、各グループ枠の左上ヘッダ（`.canvas-group-head`）先頭に `.canvas-group-eyecatch` ピルバッジ（入力：`あなたが入力`＋`pen` アイコン／出力：`AIで生成`＋`spark` アイコン）を配置。シナリオ閲覧の縦余白（`y: 52` / `80`）・パターン無しボードの左枠幅（`308px`）・編集モードの上余白（`topY = Math.min(-24, minY - 64)`）を調整して重なりを解消。
  - `public/css/canvas.css`：`.canvas-flow-arrow` を削除し、入力側を **青**（ピル `#0284C7`・見出し `#075985`・背景青系）、出力側を **赤**（ピル `#E60012`・見出し `#B91C1C`・背景薄赤系）で対比。サブテキストを `.canvas-group-sub` へ分離してバッジへのスタイル干渉を回避。
- **検証**: 旧参照（`canvas-flow-arrow` / `arrowPos`）ゼロを確認、`npm run build`（90ファイル）・`npm run build:mcpb`（12.86 MB）・`npm test`（**50/50 PASS**）・`npm run build:ios` 成功。

### 2026-12-25 23:32｜ノードキャンバスの Mac / Win ネイティブ操作対応（`feat/art-styles-12-and-ref-image`）
- **背景**: 通常スクロールが拡大縮小に割り当てられており、縦移動や Mac トラックパッドの2本指スワイプ・ピンチの期待値とズレていた。
- **主な修正**:
  - `public/js/canvas-input.mjs`（新規純粋関数）＋ `public/js/canvas.mjs`：通常 `wheel`＝上下左右パン（Mac のナチュラルスクロールは OS の `deltaX/Y` をそのまま反映）、`Shift + 縦 wheel`＝横パン、`ctrlKey / metaKey + wheel`＆トラックパッドピンチ＝カーソル位置支点ズーム（`deltaMode` 正規化・`0.28〜1.8`）、Safari `gesturestart/change/end` 対応（二重ズーム防止）、中ボタンドラッグでパン、HUD `−/＋` も画面中央支点へ改善。
  - `public/css/canvas.css`：`.canvas-wrap` に `overscroll-behavior: none;` を追加し、横スワイプ時のブラウザ戻る誤発火を防止。
- **検証**: `tests/canvas-input.test.mjs` 新規4件を含む **`npm test` 50/50 PASS**・`npm run build`（90ファイル）・`npm run build:mcpb`（12.86 MB）・`npm run build:ios` 成功。

### 2026-12-25 23:29｜アートスタイル 12種拡充・`/guide/` サンプル画像掲載・参考画像添付（案1）を実装（`feat/art-styles-12-and-ref-image`）
- **アートスタイル 6→12種**: 既存6種へ `sampleImage` を付与し、新規6種（`jp-vivid-game-deform`・`crayon-pencil-picturebook`・`watercolor-gouache-storybook`・`chibi-cel-comedy`・`retro-pixel-diorama`・`clay-stopmotion-miniature`）の 16:9 サンプル画像を `image-generator` で生成・全6枚を目視確認のうえ `public/art/styles/` へ配置（元画像は `story-graph-archive/shots/2026-12-25_アートスタイル見本_6種/` へ保管）。`PATTERN_PRESETS.{charArtDir,worldArtDir}` も各12件へ拡張。
- **`/guide/` & インスペクター見本表示**: `shared/seo.mjs` のセクション4を2カラム画像付きグリッド（`.sg-style-grid`）へ刷新し、`public/js/inspector.mjs` でも選択中の画風サンプルを表示。
- **参考画像添付（案1：期待ズレゼロ制限）**: `scenario-seed` / `char-seed` / `world-seed` / `char-pattern-artdir` / `world-pattern-artdir` に `allowImageAttachment: true` を追加。標準接続（`storygraph-ai`）時は添付 UI をロックして「ご自身の API キー接続または PC のローカル MCP で利用できます」と明示（送信もゼロ）。ご自身の API キー接続（Gemini / OpenAI `detail: 'low'` / Anthropic、最大2枚）とローカル MCP（`update_node_params` の `image`・`compile_next_prompt` の `referenceImages`）で Vision 読み取りに対応。
- **検証**: `npm run build`（89ファイル）・`npm run build:mcpb`（12.86 MB）・`npm test`（**46/46 PASS**）・`npm run build:ios` 成功。新規変更箇所の第三者商標語混入ゼロを確認済み（`public/css/tokens.css` 既存コメント2行を除く）。

### 2026-12-25 23:18｜ローカル MCP を `main` マージ・GitHub Release（`mcp-v1.0.0`）配布・`/guide/` 案内追記
- **公開内容**: `shared/seo.mjs`（`/guide/#mcp`・`llms.txt`）へ Claude Desktop 向け `.mcpb` ダウンロードリンクおよび `npx -y github:sakerice/story-graph` 導入案内を追記。
- **配布**: GitHub Release `mcp-v1.0.0` へ `story-graph.mcpb`（10.41 MB）を添付公開（※npm レジストリは未ログインのため保留、`npm login` 後にいつでも公開可能）。
- **本番反映**: `feat/local-mcp-live-ui` を `main` へ fast-forward マージ＆push、`https://story-graph.srapps.us/guide/` へ再デプロイ。

### 2026-12-25 23:12｜ローカル MCP サーバー＋SSE ライブ同期 UI＋`.mcpb` 生成を実装（`feat/local-mcp-live-ui`）
- **目的**: ユーザー手元の MCP クライアント（Claude Desktop / Claude Code / Cursor / Antigravity 等）自身のモデル枠だけで StoryGraph を操作・執筆・監査・3ボード往復できるようにし、運営者の AI コストゼロでライブ画面同期体験を提供。
- **主な実装**:
  - `server/store.mjs`（`subscribe` / `emit`）＋ `server/index.mjs`（`GET /api/events` SSE・`options.store` 注入・`broadcastEvent`・クローズ時クリーンアップ）＋ `public/js/{api,main}.mjs`（`server` モード時のみ `EventSource` ライブ購読・MCP フォーカス追従・`saveTimer = null` リセット）。
  - `mcp/{protocol,tools,index}.mjs`（ゼロ依存 stdio JSON-RPC 2.0、13ツール・リソース2件・プロンプト2件、ポート `4320` 使用時は空きポート自動選択、保存先 `~/.story-graph/projects`、`stdout` は JSON-RPC 専用）。
  - `package.json`（`bin.story-graph-mcp`・`npm run mcp`・`npm run build:mcpb`）・`.gitignore`（`dist-mcpb/`）・`scripts/build-mcpb.mjs`（Capacitor 非依存スタンドアロン `.mcpb`、`manifest_version: "0.3"`）。
- **検証**: `npm run build`（83ファイル）・`npm run build:mcpb`（`dist-mcpb/story-graph.mcpb` 10.41 MB）・`npm test`（**46/46 PASS**、`tests/mcp.test.mjs` による実子プロセス JSON-RPC・SSE 受信・往復連携・単独展開 `.mcpb` 起動テスト含む）。
- **未実施（承認待ち）**: `main` マージ・push・npm 公開・GitHub Releases `.mcpb` 配置・`/guide/` 案内追記。

### 2026-12-25 21:16｜ユーザー向け画面・SEO・法的文書・ストア原稿から内部実装記述を一掃
- **背景**: 一般提供ソフトウェアとして不適切な「Claude → Gemini 自動切替」「Vertex AI」「gemini-nano-banana-2.1」「ルールベース擬似生成廃止」「IndexedDB / localStorage」「BYOK」「収束禁止指定」等の内部申し送り・技術詳細を全面削除し、一般利用者向けの簡潔な文言へ統一。
- **主な修正**: `public/js/{dialogs,browser-runner,main}.mjs`・`worker/{routes-ai,ai-budget,vertex-image,anthropic,gemini}.mjs`・`server/providers/index.mjs`・`shared/seo.mjs`・`docs/APP_STORE_LISTING.md`・`tests/browser-mode.test.mjs`・`srapps-billing/legal/ads/{privacy,external-transmission}.md`（`6121f84`）。
- **検証・反映**: `npm run build`・`npm test`（**44/44 PASS**）・`npm run build:ios`・Worker 再デプロイ（Version `d9295582-5895-4ef2-af79-beb7919be2fa`）・`srapps-billing` push（`6121f84`）・iOS `1.0 (3)` アーカイブ（`StoryGraph-1.0-b3.xcarchive`）上書き再作成完了。

### 2026-12-25 15:35｜`GEMINI_API_KEY` 登録完了（`house-planner` `web-cad` 共用）＆Gemini 自動フォールバック有効化
- `gcloud` CLI 経由でハウスプランナー（`gen-lang-client-0893989342` / `web-cad`・`billingEnabled: true` 有料枠）の `Gemini API Key`（`generativelanguage.googleapis.com` 限定）を取得し、値を一切表示せず `story-graph` Worker の `GEMINI_API_KEY` へ直接登録。
- `wrangler secret list` で3件（`ANTHROPIC_API_KEY` / `GEMINI_API_KEY` / `GOOGLE_SERVICE_ACCOUNT_JSON`）を確認済み。
- 本番疎通：`GET https://story-graph.srapps.us/api/ai/status` → `HTTP 200` `{"ok":true,"mode":"worker","text":{"available":true,"primaryConfigured":true,"fallbackConfigured":true},"image":{"available":true,"configured":true,"remaining":2,"limit":2}}`。

### 2026-12-25 15:32｜Cloudflare Worker 本番切替・`srapps-billing` 公開反映・iOS `1.0 (3)` Archive 完了
- **Cloudflare Worker 本番稼働（ゼロダウンタイム Worker Route 切替）**:
  - `story-graph` Worker（Version `d992d437-6654-485d-aeab-944dffcd0b85`）へ `routes = [{ pattern = "story-graph.srapps.us/*", zone_name = "srapps.us" }]` をトップレベル設定してデプロイ（MCP 権限制限＋wrangler DNS 権限なしのため、既存 Pages proxied CNAME を維持して切替）。
  - `ANTHROPIC_API_KEY`・`GOOGLE_SERVICE_ACCOUNT_JSON` を `wrangler secret put` で登録済み（その後 15:35 に `GEMINI_API_KEY` も登録完了）。
  - 疎通確認：`GET /api/ai/status`（`200`, `text.available: true`, `image.available: true`）・`GET /`（`200`）・`GET /app-ads.txt`（一致）・`GET /llms.txt`（`StoryGraph AI` 反映）・CORS プリフライト（`capacitor://localhost` → `204`）・不正オリジン（`403`）。
- **法的文書公開**: `srapps-billing`（`b66b2ab`）を `origin/main` へ push し、`https://srapps.us/legal/privacy`・`https://srapps.us/legal/external-transmission` の公開反映（`改定日：2026年12月25日`）を確認。
- **iOS `1.0 (3)`**: `npm run build:ios` + `xcodebuild archive` 成功（`scratch/StoryGraph-1.0-b3.xcarchive` 保持、一時 `dd-b3` 削除）。`exportArchive` のみ Xcode Apple ID セッション失効（`E8399GGFDM` 認証エラー）により停止。

### 2026-12-25 06:00｜`demo` 廃止＆Cloudflare Worker + Durable Object `AiQuota` 実装（`feat/worker-ai-claude-gemini`）
- **背景**: 試作サンプル `proj-116876d7` 確認でルールベース `demo` 生成の品質不足が明確化。`house-planner`（`webcad-planner` `origin/main`）と同一の API キー + Durable Object ゼロ超過ガード構成へ移行。
- **主な実装**:
  - `wrangler.toml` / `worker.mjs` / `worker/{ai-price,ai-quota,ai-budget,ai-fallback,anthropic,gemini,google-auth,vertex-image,cors,routes-ai}.mjs` を追加（Anthropic 月\$15 → Gemini 月\$15 自動切替、Vertex 画像 月\$5 / 1人1日2枚・全体20枚、絶対 fail-closed、`observability` + `traces` 有効）。
  - `public/js/browser-runner.mjs` / `api.mjs` / `dialogs.mjs` / `main.mjs` / `server/providers/index.mjs` / `server/runner.mjs` / `server/index.mjs` から本番 `demo` を廃止し、既定を `storygraph-ai`（ローカルは `claude-cli`）へ変更。初回 AI 同意モーダル・BYOK `x-goog-api-key` ヘッダ送信化・BYOK 画像案内エラーを追加。
  - `shared/showcases/builders.mjs` の `MATCHED_STARTER_PAIRS` で `createStarterProject(0/1/2)` の3ボード整合を修正。
  - `shared/seo.mjs`（`llms.txt`・JSON-LD `featureList`）・`srapps-billing/legal/ads/{privacy,external-transmission}.md`（未 push）・`ios/App/App.xcodeproj/project.pbxproj`（`CURRENT_PROJECT_VERSION = 3`）を更新。
- **検証**: `npm run build`（83ファイル）・`npm test`（**44/44 PASS**、`worker-ai.test.mjs` 新規6件含む）・`npm run build:ios`（`cap sync ios` 成功）・`dist/` シークレット厳格スキャン（`STRICT_SECRET_SCAN_CLEAN`）。
- **未実施（承認待ち）**: `main` マージ・Cloudflare Worker 本番切替＆シークレット登録・`srapps-billing` push・iOS `1.0 (3)` TestFlight 送信。

### 2026-12-25 04:27｜ヘッダ・検索結果画像を「実画面準拠 v3」へ刷新（RGB PNG 透過なし）
- **背景**: v1（6作品寄せ集め）・v2（概念的な色バー＋イラスト）ともにユーザー指摘で「何を伝えたいか／実際の画面の良さが伝わらない」ため、`public/css/tokens.css` / `canvas.css` 準拠の白ドットキャンバス上に **実際の StoryGraph 編集画面そのもの** を 4K ネイティブ描画。
- **構成**: 『竜の税金は、笑い声で払え』1作品で統一。Apple セーフゾーン中央（ヘッダ `1646×661` / 検索 `2168×1030`）に **「あなたが決める（入力：企画・面白さの仕掛け・キャラ/世界観）→ AIで生成 → AIがつくる（出力：S1〜S4プロット・X-Ray本文ハイライト・場面アート）」** を100%収容し、外周にトップバー・ツールバー・淡い隣接ノード・右インスペクターを配置。
- **検証**: `sips` で `3840×1646` / `3840×2560`・`hasAlpha=no`・PNG、記号類はすべてベクター描画で豆腐ゼロを確認済み。旧 v1 は `story-graph-archive/old/2026-12-25/header-search-v1/` へ退避。

### 2026-12-25 03:05｜プロダクトページ ヘッダ＆検索結果画像を作成／連絡先設定は webview 未接続で停止
- **ヘッダ＆検索結果画像（`kasanete-store` 仕様準拠・`sips` 検証＆目視確認済み）**:
  - `header-3840x1646.png`（`3840 × 1646` RGB PNG / `hasAlpha=no` / 文字焼き込みなし、セーフゾーン `1646×661`）
  - `search-3840x2560.png`（`3840 × 2560` RGB PNG / `hasAlpha=no` / 文字焼き込みなし、セーフゾーン `2168×1030`）
  - 出力先: `~/Projects/story-graph-archive/shots/2026-12-24_ストアスクリーンショット_1.0/ヘッダと検索結果/`
  - スクリプト: `~/Projects/story-graph-archive/notes/2026-12-25_ヘッダと検索結果画像生成_compose_header_search.py`（セーフゾーン確認プレビューも `notes/` に保存）
  - 構成: StoryGraph クリムゾン背景に、左4枚のキャラ／表情／衣装カードから白いベジェ配線と4色ポートが「ノード編集＋X-Ray ハイライト」UIパネルへ収束し、右に6異種メディアアート（バンド・デシネ／35mmシネマ／浮世絵木版画／水彩／グラフィック・インク／貼り絵コラージュ）の3パネルを並べる構成。
- **App Review 連絡先情報の転記・保存**: 組み込み `webview_browser` が `no active webview browser windows connected to Language Server` を返したため、リトライせず未実施のまま報告。

### 2026-12-25 02:54｜App Store スクリーンショットを現行規定サイズ（RGB PNG 透過なし）へ再生成
- **原因**: 前回の `1290×2796` / `2048×2732`（旧世代サイズ）では App Store Connect で「サイズが無効です」と弾かれたため、`kasanete-store` / `buzzmap-files` の通過済みサイズに照合して再生成。
- **新サイズ（計15枚・`sips` で `hasAlpha=no` 検証済み）**:
  - `iPhone_6.9/`：**`1320 × 2868`**（5枚、`iphone_*.png`）
  - `iPhone_6.3/`：**`1206 × 2622`**（予備5枚、`iphone63_*.png`）
  - `iPad_13/`：**`2064 × 2752`**（5枚、`ipad_*.png`）
- 旧サイズの `.jpg` ファイルは削除し、混在を解消済み。

### 2026-12-25 00:40｜ストア素材・X投稿ネタ・生成画像 127枚を `~/Projects/story-graph-archive/` へ整理集約
- **対象**: `~/Projects/story-graph-archive/`（git 外・`CLAUDE.md` へ保管ルール追記）、`docs/IOS_RELEASE_CHECKLIST.md`
- **整理内容**:
  - `shots/2026-12-24_ストアスクリーンショット_1.0/`（`iPhone_6.9/`・`iPad_13/`・`生スクリーンショット/`）
  - `shots/2026-12-24_iOSシミュレータ実起動とATT/`（iPhone 17 / iPad Pro 13-inch）
  - `shots/2026-12-24_ノード編集バグ修正_前と後/`・`shots/2026-12-23_アプリアイコン候補/`・`shots/2026-12-23_画風進化_アニメ収束から6異種メディアへ/`（X投稿向け比較セット）
  - `notes/`（登録原稿控え・`compose_store_shots.py`・`ExportOptions.plist`）
  - `old/2026-12-25/brain-art-generations/`（生成画像 127枚を退避移動）
  - Xcode DerivedData 一時ビルドキャッシュ（`archive-dd` / `sim-dd` 約 863MB）を削除し、会話一時領域を `1.0GB → 73MB` へ軽量化。

### 2026-12-25 00:32｜SEO・AIO 基盤（`feat/seo-aio`）を `main` マージ＆本番デプロイ
- **ブランチ**: `main`（`feat/seo-aio` `3468e62` を fast-forward マージ、`origin/main` へ push。未マージブランチなし）
- **デプロイ先**: Cloudflare Pages `story-graph`（`https://55b7abd1.story-graph.pages.dev` → `https://story-graph.srapps.us/`、14新規ファイル＋68既存、`1.24s`）
- **検証**:
  - `npm test` **38 / 38 PASS**、`npm run build:ios` 成功（`dist/` **83ファイル**同期）。
  - 本番 `https://story-graph.srapps.us/`：`/`（`200`・`canonical`・`apple-itunes-app`・JSON-LD）、`/robots.txt`（`200`・`OAI-SearchBot`・`GPTBot`・`Sitemap:`）、`/sitemap.xml`（`200`・`8 URL`）、`/llms.txt`・`/llms-full.txt`（`200` `text/plain`）、`/guide/`（`200` `text/html`）、`/works/{rakugo,dragon,clinic,elevator,bakery,boots}/`（全6件 `200` `text/html`）、`/app-ads.txt`（`200` `text/plain`）。

### 2026-12-24 19:45｜SEO・AIO 対策基盤をゼロ依存 ESM で実装（`feat/seo-aio`）
- **ブランチ**: `feat/seo-aio`（`main` `2918c4b` から派生・未マージ・未デプロイ）
- **主な実装**:
  - `shared/seo.mjs` 新設：`shared/showcases/` と `shared/patterns/catalog.mjs` から自動生成（二重管理なし）。
  - 静的生成ファイル（`scripts/build-static.mjs`）：`robots.txt`（純ASCII・検索/AI検索許可・AI学習拒否）、`sitemap.xml`（8 URL）、`llms.txt` / `llms-full.txt`（6作品＋X-Ray＋FAQ全文・退役見本ゼロ）、`/guide/index.html`、`/works/<slug>/index.html`（6作品）、`index.html` 向け JSON-LD（`SoftwareApplication` + `ItemList` + `FAQPage`）＆非JSクローラー用初期HTML。
  - `public/index.html`：`canonical`、`og:site_name` / `og:locale` / `og:image:alt`、`apple-itunes-app`（`app-id=6851334432`）、`<dialog>` 見出しの `h2` 化（単一 `h1` 制約厳守）、フッターに `/guide/` リンク追加。
  - `public/js/main.mjs`：`?work=<id>&xray=1` および `?view=studio|roundtrip` のディープリンク起動に対応。
  - `dist/_headers`：`/shared/*` と `/js/*` に `X-Robots-Tag: noindex` を付与。
  - `tests/seo.test.mjs` 追加（5テスト）。
- **検証**: `npm run build`（`dist/` **83ファイル**）、`npm test` **38 / 38 PASS**、`npm run build:ios` 成功（SPM 5プラグイン同期）。

### 2026-12-24 19:39｜`1.0 (2)` TestFlight 提出準備完了・ストア下書き＆スクショ10枚生成
- **バグ修正＆再リリース**（`main` `8f39e70`、`https://92be6c1e.story-graph.pages.dev` → `https://story-graph.srapps.us/`）：
  - `public/js/canvas.mjs:832` の `backdrop=null` テキスト混入＆iPad 2カラム崩れを修正（`filter(Boolean)`）。`npm test` **33 / 33 PASS**、`npm run build:ios` **71ファイル**同期。
  - `CURRENT_PROJECT_VERSION` を **`2`** に更新し、`StoryGraph 1.0 (2).xcarchive` を作成 → TestFlight へアップロード成功（`** EXPORT SUCCEEDED **`、`GoogleMobileAds`/`UserMessagingPlatform` の dSYM 警告2件は既知仕様）。
- **実シミュレータ起動確認**：iPhone 17 (`1206×2622`)・iPad Pro 13-inch (`2064×2752`) で起動＆ATTダイアログ表示をキャプチャ確認（`sim_iphone_live.png` / `sim_ipad_live.png`）。
- **ストア素材・申請 Artifact**：
  - iPhone 6.9"（`1290×2796`）5枚・iPad 13"（`2048×2732`）5枚のバナー付き RGB JPEG を生成し `sips`＆目視確認済み。
  - 正本 [APP_STORE_LISTING.md](file:///Users/nariiwa/Projects/story-graph/docs/APP_STORE_LISTING.md) とカルーセル付き Artifact `store_listing.md` を作成。
- **App Store Connect（Apple ID `6851334432` / 「審査用に追加」未押下）**：
  - プロモ文・説明文・キーワード・App Review メモ（サインイン不要）・ビルド `1.0 (2)` 選択＆保存完了（TestFlight 上 `提出準備完了`・非免除暗号化 `いいえ`）。
  - **未完（手動対応待ち）**：スクショ10枚のアップロードは内蔵ブラウザホストの `script mode` 非対応エラー（`webview_browser`）で停止。App Review 連絡先欄も未入力。

### 2026-12-24 05:45｜App Store Connect 登録・法的文書追記・Xcode Team 設定＆法的リンク本番反映
- **リポジトリ**:
  - `story-graph`（`main` `cf2458c`、Cloudflare Pages `https://9f479484.story-graph.pages.dev` → `https://story-graph.srapps.us/`）：`DEVELOPMENT_TEAM = E8399GGFDM;` 設定、フッター＆`AI接続`モーダル内への法的リンク（プライバシーポリシー・外部送信に関する公表・お問い合わせ）追加。`npm test` **33 / 33 PASS**、`npm run build:ios` **71ファイル**同期。
  - `srapps-billing`（`main` `ed665c6` push 済み）：`legal/ads/privacy.md` と `legal/ads/external-transmission.md` に `StoryGraph（Web 版・iOS アプリ）` を追記（`npm run build -w @sakerice/srapps-legal-site` 5ページ成功）。
- **App Store Connect（Apple ID: `6851334432`）**:
  - Developer Portal で Explicit Bundle ID `us.srapps.storygraph` 新規登録。
  - `StoryGraph - 物語構成スタジオ` 作成、サブタイトル・カテゴリ（グラフィック／デザイン＋ブック）・コンテンツ配信権（`いいえ`）・年齢制限指定（**`4+`**、広告: はい）・価格（無料）・配信地域（日本のみ）・App のプライバシー（AdMob 7項目公開済み）・1.0 URL 類／著作権をすべて保存済み（審査提出は未実施）。

### 2026-12-24 03:10｜AdMob 本番 ID ＆ `app-ads.txt` を `main` マージ＆本番デプロイ
- **ブランチ**: `main`（`feat/admob-prod-ids` `3b76432` を fast-forward マージ、`origin/main` へ push）
- **デプロイ先**: Cloudflare Pages `story-graph`（Direct Upload、`https://1ce42af8.story-graph.pages.dev` → `https://story-graph.srapps.us/`）
- **検証**:
  - `npm test` **33 / 33 PASS**、`npm run build` 成功（`dist/` **71ファイル**）。
  - `https://story-graph.srapps.us/`：`HTTP 200`。
  - `https://story-graph.srapps.us/app-ads.txt` & `https://story-graph.pages.dev/app-ads.txt`：`HTTP 200`（`text/plain`、`google.com, pub-4528937548485493, DIRECT, f08c47fec0942fa0` 確認済み）。
  - `https://story-graph.srapps.us/js/ads.mjs`：`HTTP 200`（本番 ID 3件・`isTesting: false` 確認済み）。

### 2026-12-23 23:35｜StoryGraph 専用 AdMob 本番 ID 発行・反映＆`app-ads.txt` 追加
- **ブランチ**: `feat/admob-prod-ids`（`main` `6b81a2a` から派生・未マージ・未デプロイ）
- **内容**:
  - App 内ブラウザ（`webview_browser` / `Model: "flash"`）で Google AdMob（`pub-4528937548485493`）へアクセスし、`StoryGraph`（iOS・ストア未掲載）を新規作成。
  - 発行 ID：`appId = ca-app-pub-4528937548485493~9356550498` / `bannerId = ca-app-pub-4528937548485493/9693435725`（`storygraph_ios_banner`）/ `interstitialId = ca-app-pub-4528937548485493/1468808846`（`storygraph_ios_interstitial`）。
  - 最大広告コンテンツ レーティングをアプリ単位で **G**（一般ユーザー／PG・T・MA ブロック）に設定・保存しリロード後も維持を確認。
  - `ios/App/App.xcodeproj/project.pbxproj`（Debug/Release）、`public/js/ads.mjs`（`isTesting: false`）、`public/app-ads.txt`、`scripts/build-static.mjs`（`required` に `'app-ads.txt'`）、`tests/native-ads.test.mjs`（`kasanete` 固有 ID 流用禁止・`app-ads.txt` 整合・`pbxproj` 一致検証）を更新。
- **検証**: `npm test` **33 / 33 PASS**、`npm run build:ios` 成功（`dist/` **71ファイル** → `ios/App/App/public` 同期・SPM 5プラグイン更新）、`xcodebuild` iOS Simulator Debug ビルド **`** BUILD SUCCEEDED **`**（31秒・exit 0）。

### 2026-12-23 08:42｜v6＋モバイルタッチUI・iOS対応を `main` マージ＆本番デプロイ
- **ブランチ**: `main`（`feat/native-ios-app` `2ab37bb` を fast-forward マージ、`origin/main` へ push）
- **デプロイ先**: Cloudflare Pages `story-graph`（Direct Upload、`https://story-graph.srapps.us/` / `https://story-graph.pages.dev/` / Deployment `https://5146c2c0.story-graph.pages.dev`）
- **内容**: v6 エンジン4大強化・全6見本ゼロ再構築・全30枚6異種メディア統一・モバイルタッチUI・iOS ネイティブ構成を本番反映。`dist/` 70ファイル（59新規アップロード＋10既存、`2.07s`）。
- **検証**:
  - `npm test` **33 / 33 PASS**、`npm run build` 成功（`dist/` 70ファイル）。
  - `https://story-graph.srapps.us/`：`HTTP/2 200`、`<meta name="storygraph-mode" content="static">` 確認。
  - `/shared/showcases/index.mjs`：`SHOWCASE_VERSION = '2026-12-23-pov-depth-art-v6'` 確認。
  - `/js/native-bridge.mjs`、`/js/ads.mjs`、全6作品の `scene-art.jpg`・`expressions.jpg` 計14URL すべて `HTTP 200`。

### 2026-12-23 08:09｜カスタムドメイン `story-graph.srapps.us` 開通確認
- **ブランチ**: `feat/native-ios-app`（記録更新）
- **内容**: Cloudflare Pages に登録されたカスタムドメイン `https://story-graph.srapps.us/` の開通を確認。初回確認直後の伝播中 `HTTP/2 522` の後、`HTTP/2 200`・タイトル `<title>StoryGraph — ノードで組み立てるストーリー創作スタジオ</title>`・`/css/app.css`（200）・`/js/main.mjs`（200）の正常配信を確認済み（現在配信中は `main` ブランチの v3 `1863256`）。

### 2026-12-23 07:45｜iOS ネイティブアプリ化（Capacitor 8 + SPM + AdMob/ATT + モバイルタッチUI最適化）
- **ブランチ**: `feat/native-ios-app`（`feat/diverse-synergy-modes` から派生・未マージ）
- **背景**: ユーザー要望により、`srapps.us` 他プロジェクト（`kasanete`・`buzzmap`・`srapps-billing`）と同じ流儀で iOS ネイティブアプリ化を実施。
- **主な実装**:
  - Capacitor 8 + SPM（`--packagemanager SPM`）で `ios/` プロジェクト生成（`admob` / `app` / `haptics` / `share` / `status-bar` の5プラグイン）。
  - ゼロバンドラ ESM のまま `public/js/native-bridge.mjs`（共有シート3段フォールバック・Haptics・StatusBar）と `public/js/ads.mjs`（ATT 取得→AdMob 初期化、閲覧/往復画面のみバナー表示、初日抑止・180秒クールダウン・1日3回上限、Google 公式テスト ID 既定）を実装。
  - iPhone/iPad 対応：Safe Area、`public/js/canvas.mjs` の 2本指ピンチズーム＆1本指パン、スマホ幅用インスペクター・ボトムシート、読者画面の「共有 / 書き出し」ボタン、BYOK 表現の審査対策（Guideline 3.1.1 / 4.2）。
  - 1024×1024 アプリアイコン生成・`LaunchScreen.storyboard`（`#F5F6F8`）・`Info.plist`（`ja`/`en`・`ITSAppUsesNonExemptEncryption=false`・`SKAdNetworkItems` 完全収録）・`PrivacyInfo.xcprivacy`・`project.pbxproj`（iOS 17.0 / iPhone+iPad / `us.srapps.storygraph[.dev]`）。
  - [IOS_RELEASE_CHECKLIST.md](file:///Users/nariiwa/Projects/story-graph/docs/IOS_RELEASE_CHECKLIST.md) と `tests/native-ads.test.mjs` を追加。
- **検証**: `npm test` **33 / 33 PASS**、`npm run build:ios` 成功（`dist/` 70ファイル → `ios/App/App/public` 同期・SPM 5プラグイン更新）、`xcodebuild` iOS Simulator Debug ビルド（`generic/platform=iOS Simulator`, `CODE_SIGNING_ALLOWED=NO`, bundle ID `us.srapps.storygraph.dev`）**`** BUILD SUCCEEDED **`**（39秒・exit 0）。

### 2026-12-23 05:30｜v6 エンジン4大強化＆全6作品ゼロ再構築・全30枚6メディア統一刷新（`db17606`）
- **ブランチ**: `feat/diverse-synergy-modes`（未マージ・未デプロイ）
- **背景**: ユーザーから「キャラの浅さ」「人称のぶれ」「2段目のWhy検証の浅さ」「アートワークのバリエーション不足」を指摘され、実コード・全画像を精査して根幹の穴を特定。
- **エンジン変更**:
  - `POV_MODES`（4種）と4軸 `ART_STYLES`（6異種メディア）を `shared/patterns/catalog.mjs` に追加。
  - `story-spine` に `povMode` / `voiceLedger`、`pattern-subplot` に `rejectedAlternative` / `whyDraftEvidence`、`char-pattern-persona` に `voiceSignature` / `counterpartCore` / `arcShift`、`char/world-pattern-artdir` に `negativeGuard` を追加。
  - `shared/patterns/audit.mjs` を大幅強化：`parseVoiceLedger` 新設、`auditStorySpine`（視点ロック・相手役・空洞句）、`auditSynergyChain`（2段目のWhy3点厳格検証：空洞句禁止・代替案棄却・本文貫通）、`auditProseCraft`（媒体形式混在・広報語・脚本視点混在・規模別本文密度）、`auditProseSemantics`（一人称/二人称ブレ検出）。
  - `public/js/api.mjs` に `artUrl(src, SHOWCASE_VERSION)` を追加し、全 `/art/` 画像へ `?v=` キャッシュバスティングを適用。
- **見本刷新（`SHOWCASE_VERSION = '2026-12-23-pov-depth-art-v6'`）**:
  - 全6作品を新システム仕様で0から再執筆（`rakugo` 2,343字 / `dragon` 2,494字 / `clinic` 2,067字 / `elevator` 2,731字 / `bakery` 2,851字 / `boots` 561字）。大人5作は X-Ray 各5件・全厳格監査警告ゼロ。
  - 新規27枚を生成し（既存 `clinic` のスイス・ミニマル3枚を維持して全30枚）、切り絵立体ジオラマ・3色リソグラフ木版戯画・欧州バンドデシネ・スイスミニマル・線なし35mm実写映画スチール・アナログ水彩＆色鉛筆画集の6メディアへ完全分離＆1作品内5枚統一。`boots` の短髪男の子ユウ外見不整合も解消。
- **検証**: `npm test` **29 / 29 PASS**、`npm run build` 成功（`dist/` 68ファイル）、ポート4320自動同期＆全30枚 HTTP 200・代表12枚の目視確認完了。

### 2026-12-23 04:07｜v5 キャラクター・世界観の造形/画風デザインパターンノード＆6画風アート刷新（`baf9494`）
- **ブランチ**: `feat/diverse-synergy-modes`
- **内容**:
  - `CHAR_ARCHETYPE_PATTERNS` / `SHAPE_LANGUAGES` / `WORLD_DESIGN_PATTERNS` / `LIGHTING_SCRIPTS` / `ART_STYLES` を追加。
  - 新規ノード `char-pattern-persona` / `char-pattern-artdir` / `world-pattern-design` / `world-pattern-artdir` を追加し、キャラ・世界観の全生成ノードへ `patterns` ポートを接続。
  - `canvas.mjs` のキャラ・世界観入力を2列化、`dialogs.mjs` にカテゴリ追加、`auditPortfolioDiversity` に画風偏重検査を追加。
  - `rakugo` / `dragon` / `clinic` / `boots` の主要12枚を更新し `SHOWCASE_VERSION = '2026-12-23-art-world-patterns-v5'` へ同期。
- **検証**: `npm test` **28 / 28 PASS**、`npm run build` 成功（68ファイル）。
- **次で判明した課題**: 画材名だけの指定では黒主線・アニメ顔に収束し、同一作品内の未刷新シート（表情・小道具）と画風・外見が不整合になっていた → **v6 で抜本解消済み**。

### 2026-12-23 03:44｜v4 展開構造5モード（`SYNERGY_MODES`）＆多様性自己診断・異色3作品刷新（`f9c7b88`）
- **ブランチ**: `feat/diverse-synergy-modes`
- **内容**:
  - `SYNERGY_MODES`（5型：`oppression-release` / `comedy-escalation` / `heist-outwit` / `ironic-twist` / `simple-joy`）を追加し、`auditSynergyChain` / `auditStorySpine` をモード別検査に対応。
  - `auditPortfolioDiversity` と、両ストア（`server/store.mjs` / `public/js/browser-store.mjs`）での退役見本自動プルーニングを実装。
  - 同型だった `snow-tuner` / `rare-book` を退役し、異色3作品（`rakugo-scam.mjs` / `dragon-tax.mjs` / `memory-clinic.mjs`）を新規追加（計6見本・30枚）。
- **検証**: `npm test` **27 / 27 PASS**、退役見本の HTTP 404 自動削除を確認。

### 2026-12-22 21:09｜v3 2段目のWhy・確定事実境界・語彙意味論＆修辞法制御・本番デプロイ（`1863256`）
- **ブランチ**: `main`（**現本番 `https://story-graph.pages.dev/` 稼働中**）
- **内容**:
  - `pattern-subplot` に `deepWhy` / `whyPayoffLink` / `groundedFacts` を追加。
  - `RHETORIC_DEVICES`（倒置法・対句・漸層法・体言止め・反復変容・省略）と `auditProseSemantics`（逆接「のに」対象ズレ・感情直説明検査）を実装。
  - `orbital-check.mjs` の未設定表現（`ここを離れる私`）や逆接対象ズレ（`薄給の中で、あんたたちのために命張って働いてるってのに`）を修正。
  - 完全新作2作品を追加し計5見本・25画像で Cloudflare Pages へデプロイ完了（`wrangler@3` 使用）。

### 2026-12-22 19:32｜仕掛け結束チェーン本実装・見本自動同期・午前四時のパン焼き窯ゼロ再構築（`9e9a549`）
- **内容**:
  - `pattern-synergy`（仕掛け結束ハブ）と `auditSynergyChain` を本実装し、世界観の抑圧→傷と反動→共感目的→自力の限界→反転達成→期待超え解放までを1つの核へ束ねる構造へ強化。
  - `SHOWCASE_VERSION` による未編集見本の自動同期を `server/store.mjs` と `public/js/browser-store.mjs` の双方に導入。
  - `dawn-bakery.mjs`（`午前四時のパン焼き窯`）をゼロ再構築。

### 2026-12-22 06:00〜06:12｜UI全面再設計＆仕掛け結束エンジン（`50f5523` / `6026e7d` / `d371775`）
- **内容**:
  - ユーザーからの「ユーザーストーリー・ランキング・グルーピング」視点の指摘を受け、キャンバスを **「しくみを見る（読み取り専用）」/「編集する（操作）」の2モード分離**、**入力/出力2大枠グルーピング**、**フォーカシング配線**へ全面刷新。
  - 汎用5軸レビューフレームワーク（整合・動機・結束・バランス・表現）と、大人向け見本（`orbital-check.mjs`）の再構築を実施。

### 2026-12-22 04:38｜StoryGraph 初版実装（`51c2531`）
- **内容**:
  - ComfyUI 発想の3ボード（シナリオ・キャラクター・世界観）と相互往復連携（`roundtrip.mjs`）をゼロ依存 Node.js 22+ ESM で本実装。
  - プロット事前審査（`story-spine` / `story-blueprint` / `blueprint-critic`）と3段階原因切り分け（因果骨格 / 構成 / 表現）を実装。
  - 作品規模ティア（`STORY_SCALE_TIERS`：幼児絵本〜中編脚本）・サブプロット・氷山フィルタ（`world-story-brief`）・X-Ray解説・実生成アートを導入。
  - 静的ブラウザ完結モード（IndexedDB＋デモ即生成＋任意BYOK）と Cloudflare Pages 向け `scripts/build-static.mjs` を実装。

### 2026-12-22 初期設計・プロトタイプ遡及（Git 初版前）
- **課題発見と方針転換**:
  - 旧サンプル `creative-graph` を `story-graph-archive` へ退避し、ローカル `echoglass` の導入フック・期待超え設計を一般化する方針を確定。
  - UI を初期の昭和レトロ・ボタン過多な状態から、モダンで視線誘導（左上→右下）が明快なデザインシステムへ刷新。
  - 旧作（`潮待ちの手紙`・`雲の上の七秒ルール`・`閉店前のコインランドリー`）のレビューで「構成が悪いのか文章の綴り方が悪いのかが分からない」「作品規模によって必要な構成密度が違う」「サブプロットの欠如で動機が納得できない」「世界設定が分かりづらい」という本質課題を発見し、以降のプロット審査・サブプロット・氷山フィルタ・ゼロ再構築原則へ結実した。
