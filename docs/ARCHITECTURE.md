# StoryGraph システム設計書（v6）

> [!NOTE]
> 最終更新: 2026-12-26（`feat/art-style-4x3-redesign`: `ART_STYLE_CATEGORIES` 4カテゴリ×各3種＝12種再設計・`jp-modern-anime`/`jp-ink-manga` 追加・`/guide/` カテゴリ別3列・`<optgroup>` 対応・`ART_STYLE_ASSET_VERSION` キャッシュバスト）
> ゼロ依存 Node.js 22+ ESM の Web コアをそのまま活かし、**ローカル開発サーバー版**・**ローカル MCP＋ライブ同期スタジオ版（`mcp/`）**・**Cloudflare Workers + Static Assets 版（`story-graph.srapps.us`）**・**iOS ネイティブアプリ版（Capacitor 8 + SPM）** の4形態で動作する。

---

## 1. 全体アーキテクチャ（デュアルモード構成）

```mermaid
flowchart LR
  subgraph Client["フロントエンド (public/js/*.mjs)"]
    UI["ギャラリー / 作品鑑賞 / ノードキャンバス / インスペクター"]
    API["api.mjs (モード自動切替 + artUrl キャッシュ対策)"]
    BStore["browser-store.mjs (IndexedDB)"]
    BRun["browser-runner.mjs (StoryGraph AI 既定 + 任意BYOK)"]
  end

  subgraph Edge["Cloudflare Workers (worker.mjs + worker/*.mjs)"]
    AI["routes-ai.mjs (/api/ai/status, /api/ai/generate)"]
    DO["AiQuota Durable Object (仮押さえ・精算・fail-closed)"]
    An["anthropic.mjs (月$15 第1優先)"]
    Gm["gemini.mjs (gemini-4-hydrogen 月$15 自動切替)"]
    Vx["vertex-image.mjs (gemini-nano-banana-2.1 月$5 / 1人2枚日)"]
  end

  subgraph Core["共通コア (shared/*.mjs)"]
    Reg["nodes/registry.mjs + seed-presets.mjs"]
    Pat["patterns/ (catalog / presets / compiler / audit)"]
    Graph["graph-engine.mjs + roundtrip.mjs"]
    Demo["demo-engine.mjs + svg-art.mjs"]
    Show["showcases/ (6見本 + SHOWCASE_VERSION)"]
  end

  subgraph Local["ローカル開発サーバー (server/*.mjs)"]
    HTTP["server/index.mjs (127.0.0.1:4320)"]
    JStore["server/store.mjs (.storygraph-data/*.json)"]
    SRun["server/runner.mjs"]
    Prov["providers/ (CLI: claude/codex/gemini + API安全ロック)"]
  end

  UI --> API
  API -->|"static / iOS"| BStore
  API -->|"static / iOS"| BRun
  BRun -->|"StoryGraph AI (初回同意後)"| AI
  AI --> DO
  AI --> An
  AI -.->|"上限/一時障害"| Gm
  AI --> Vx
  API -->|"server (ローカル)"| HTTP
  HTTP --> JStore
  HTTP --> SRun
  SRun --> Prov
  BStore --> Show
  BRun --> Core
  JStore --> Show
  SRun --> Core
```

---

## 2. 3ボード構成と双方向往復連携

```mermaid
flowchart LR
  SC["シナリオボード (18ノード)"]
  CH["キャラクターボード (8ノード)"]
  WD["世界観ボード (9ノード)"]
  ED["Edition スナップショット (roundtrip.mjs)"]

  SC -->|"sendScenarioToSpecialists (初稿v1 + 照会C-Q/W-Q)"| ED
  ED -->|"import-scenario-feedback"| CH
  ED -->|"import-scenario-feedback"| WD
  CH -->|"多面図・表情・衣装・口調ロック再磨上"| ED
  WD -->|"氷山フィルタ・地域画・場面画再磨上"| ED
  ED -->|"import-character-pack / import-world-pack"| SC
```

- **シナリオボード**: 企画・取り込み → 面白さパターン9種 → 設計図（コンペ・因果設計・プロット・プロット審査） → 成果物（完成本文・最終診断）。
- **キャラクターボード**: 原案・シナリオ照会 → 造形・魅力パターン（`char-pattern-persona`）＆4軸画風（`char-pattern-artdir`） → 人物設定・多面図・4表情・衣装/小道具。
- **世界観ボード**: 原案・シナリオ照会 → 世界設計（`world-pattern-design`）＆4軸画風/光スクリプト（`world-pattern-artdir`） → 世俗文化・言語・氷山フィルタ・地域画・場面画。

---

## 3. シナリオ生成＆3段階クローズドループ改修フロー

```mermaid
flowchart TD
  In["企画入力 (scenario-seed) + キャラ版 / 世界観版"]
  Pat["仕掛け群 (synergy / opening / stressArc / twistReversal / emotionCurve / conflict / promiseBeyond / subplot / craft)"]
  Contest["多案コンペ＆辛口選考 (scenario-contest)"]
  Spine["因果設計・仕掛け結束 (story-spine)<br/>時系列・既知/未知・物理検算・POV/人称ロック表・相手役変化"]
  BP["プロット場面構成 (story-blueprint)"]
  BPC["プロット審査ゲート (blueprint-critic)"]
  Draft["完成本文執筆・改稿 (scenario-draft)"]
  Critic["最終診断・3段階切り分け (story-critic-feedback)"]

  In --> Pat --> Contest --> Spine --> BP --> BPC --> Draft --> Critic
  BPC -.->|"spineNeedsFix"| Spine
  BPC -.->|"plotNeedsFix"| BP
  Critic -.->|"因果の背骨段階: 要修正"| Spine
  Critic -.->|"構成段階: 要修正"| BP
  Critic -.->|"表現段階: 要調整"| Draft
```

---

## 4. ディレクトリ構成

| パス | 役割 |
| --- | --- |
| `shared/patterns/catalog.mjs` | 汎用5軸（`GENERAL_REVIEW_FRAMEWORK`）、`SYNERGY_MODES`（5種）、`POV_MODES`（4種）、4軸 `ART_STYLES`（6種）、`CHAR_ARCHETYPE_PATTERNS`、`SHAPE_LANGUAGES`、`WORLD_DESIGN_PATTERNS`、`LIGHTING_SCRIPTS`、`RHETORIC_DEVICES`、`STORY_SCALE_TIERS` |
| `shared/patterns/presets.mjs` | シナリオ9カテゴリ＋キャラ/世界観4カテゴリの汎用プリセット（固有語ゼロ） |
| `shared/patterns/compiler.mjs` | 各パターンパラメータをLLMプロンプト指示文へ展開（4軸画風・代替案棄却・人称ロック含む） |
| `shared/patterns/audit.mjs` | `parseVoiceLedger` / `auditStorySpine` / `auditSynergyChain` / `auditBlueprintStructure` / `auditWorldClarity` / `auditProseCraft` / `auditProseSemantics` / `auditPortfolioDiversity` / `parseDiagnosisVerdicts` |
| `shared/nodes/registry.mjs` | 3ボード全ノードの型付き入出力ポート・設定フォーム・生成指示文定義 |
| `shared/nodes/seed-presets.mjs` | 企画・キャラ・世界観の初期原案プリセット |
| `shared/graph-engine.mjs` | ポート型互換チェック・循環検出・上流変更時の `stale` 伝播・プロンプト統合コンパイル |
| `shared/roundtrip.mjs` | 版保存（Edition）・往復送信/返却・3段階クローズドループ改修（`applyDiagnosisRevision`） |
| `shared/demo-engine.mjs` | ゼロ消費の即応デモ生成エンジン（Node / ブラウザ両対応） |
| `shared/showcases/` | 共通ビルダー（`builders.mjs`）・公式見本6作品・`index.mjs`（`SHOWCASE_VERSION` 管理） |
| `public/js/` | フロントエンド UI（`api.mjs` / `browser-store.mjs` / `browser-runner.mjs` / `canvas.mjs` / `showcase.mjs` / `inspector.mjs` / `dialogs.mjs` / `roundtrip-ui.mjs` / `rich-viewer.mjs` / `icons.mjs` / `main.mjs`） |
| `public/art/` | 公式見本6作品 × 5枚 ＝ 全30枚の実アート（`{rakugo,dragon,clinic,elevator,bakery,boots}/{scene-art,region-art,turnaround,expressions,costume}.jpg`） |
| `server/` | ローカルHTTPサーバー（`index.mjs`）・JSONストア（`store.mjs`）・ランナー（`runner.mjs`）・プロバイダ群（`providers/`） |
| `shared/seo.mjs` | SEO / AIO 自動生成（`robots.txt` / `sitemap.xml` / `llms.txt` / `llms-full.txt` / `/guide/` / `/works/<slug>/` / JSON-LD） |
| `worker.mjs` / `worker/*.mjs` | Cloudflare Workers + Durable Object `AiQuota` 予算制御（Anthropic 月\$15 → Gemini 月\$15 自動切替、Vertex 画像 月\$5 / 1人1日2枚・全体20枚、絶対 fail-closed、CORS 許可リスト） |
| `wrangler.toml` | Cloudflare Workers（Static Assets + `run_worker_first = ["/api/*"]` + `AI_QUOTA` SQLite DO + Observability Traces） |
| `scripts/build-static.mjs` | Cloudflare Workers Assets 向け `dist/` 静的ビルド（現在 83ファイル、SEO/AIO 静的ページ含む） |
| `mcp/` | ゼロ依存 stdio JSON-RPC 2.0 MCP サーバー（`protocol.mjs` / `tools.mjs` 13ツール / `index.mjs`）。外部 AI API を一切呼ばず、ユーザー手元のモデルで執筆・監査・3ボード往復を実行し、共有 `ProjectStore` と SSE（`/api/events`）でローカル画面へ即時反映 |
| `scripts/build-mcpb.mjs` | Claude Desktop 向け `.mcpb`（`manifest_version: "0.3"`、`dist-mcpb/story-graph.mcpb`）スタンドアロン生成 |
| `tests/` | `node --test` ユニット＆統合テスト（現在 46テスト、`worker-ai.test.mjs` / `mcp.test.mjs` 含む） |
| `docs/` | リポジトリ正本ドキュメント（`DEV_LOG.md` / `ARCHITECTURE.md` / `IOS_RELEASE_CHECKLIST.md`） |

---

## 5. v6 厳格監査＆4軸アート設計

### 5.1 汎用5軸＋v6 厳格監査（`shared/patterns/audit.mjs`）
| 検査関数 | 主な検査内容 |
| --- | --- |
| `parseVoiceLedger` | `story-spine` 内のMarkdown表（`人物 / 一人称 / 二人称・呼称 / 口調 / 切替条件`）を構造化解析 |
| `auditStorySpine` | 時系列・既知/未知・物理検算・引き算・`SYNERGY_MODES` 5段階結束・視点ロック表・相手役変化・空洞抽象句禁止 |
| `auditSynergyChain` | 結束欠損・サブプロット分断・共通モチーフ前後半貫通・**2段目のWhy 3点厳格検証**（①空洞句禁止 ②具体的根拠＋代替案棄却 ③本文貫通） |
| `auditProseCraft` | メタ表現・小説内S番号漏れ・空洞抽象句（`ある出来事` 等）・広報語（`当クリニック` 等）・媒体形式混在（小説内の脚本ト書き/話者前置）・脚本ト書き内一人称・規模別本文密度（`light-novel` 1,800字以上等） |
| `auditProseSemantics` | 逆接「のに」の対象ズレ・感情の直説明・**脚本/小説の一人称・二人称ブレ自動検出** |
| `auditPortfolioDiversity` | 大人向け展開構造モードの偏重・定型モチーフ重複・ジャンル偏り・**画風バリエーション不足／単一画風偏重** |

### 5.2 6軸脱AIアートディレクション（`ART_STYLES` 12種 ＋ `ART_CRAFT_PROFILES` 5種）
画材名のみでは黒主線・ツヤ光沢・過剰演出・対称構図の「AI生成っぽさ」へ収束しやすいため、各画風を **「表現メディア × 主線ポリシー × 頭身造形 × 手仕事・質感と引き算（`craftFinish`） × 光と過剰演出の抑止（`lightingAntiGlaze`） × 収束禁止指定（`negativeGuard`）」** の6軸で定義し、1作品内5枚すべてを統一する。

- **恒久ガード 3層**:
  1. `ART_CRAFT_PROFILES`（5種：`editorial-restraint` / `analog-imperfection` / `graphic-flat` / `documentary-raw` / `strict-pixel-grid`）を `char-pattern-artdir` / `world-pattern-artdir` で選択可能化。
  2. `ANTI_AI_ART_UNIVERSAL_RULES`（6項目：35〜45%の落ち着いた抜けと遠景レイヤー・光沢/発光禁止・物理メディアの不完全さ・非対称構図・画一キャラ記号回避・**光学フォーカス落ち／単一投影パース／生活感プロップ整合**）を `shared/graph-engine.mjs` の `compileNodeExecution` が**全画像ノードへ自動注入**（Worker / BYOK コピープロンプト / MCP すべてで有効）。
  3. `auditArtDirection`（`shared/patterns/audit.mjs`）が肯定文脈の過剰演出バズワード（`AI_SLOP_POISON_PATTERNS`）を自動検出し、否定文脈（`を禁止`・`を排し`・`を避け` 等）は誤検知しない。

| 見本作品 | `artMovement` | メディア特性 |
| --- | --- | --- |
| あかい長ぐつと水たまり | `papercut-diorama` | 主線ゼロ・実物色画用紙と厚紙の多層切り絵ジオラマ写真 |
| 七十二歳、詐欺師を落語に誘う | `risograph-ukiyoe` | 粗い和紙・藍/辛子/朱の3色リソグラフ版ズレ＆江戸戯画木版画 |
| 竜の税金は、笑い声で払え | `bande-dessinee-arch` | 極細ペン線・ハッチング・写実寄り欧州コミック頭身＋透明水彩 |
| 完璧な記憶消去クリニックの七人目 | `swiss-noir-minimal` | 純白・銀灰・黒＋コバルトブルー1色のみの硬質グラフィック |
| 軌道エレベーターの最終点検 | `cinema-35mm-matte` | 主線完全ゼロの35mm実写SF映画スチール／マットペイント |
| 午前四時のパン焼き窯 | `analog-watercolor-sketch` | 荒目コットン紙・茶/藍色色鉛筆ラフ線・透明水彩のにじみ |

---

## 6. 永続化・キャッシュ対策・AI実行・デプロイ

- **見本自動同期＆退役プルーニング**:
  - `server/store.mjs`（JSON）と `public/js/browser-store.mjs`（IndexedDB）の両方で、`SHOWCASE_VERSION` が更新されると**未編集の公式見本のみ自動差し替え**し、カタログから外れた未編集の退役見本は自動削除する。編集済み見本とユーザー作成作品は保持する。
- **画像キャッシュバスティング**:
  - `public/js/api.mjs` の `artUrl(src, SHOWCASE_VERSION)` が `/art/` 配下の相対パスへ `?v=<SHOWCASE_VERSION>` を自動付与し、`canvas.mjs` / `showcase.mjs` / `inspector.mjs` / `roundtrip-ui.mjs` の全画像参照に適用している。
- **AIプロバイダと安全ロック**:
  - 公開静的版：ゼロ消費デモ即生成＋ユーザー自身のAPIキー（BYOK：Gemini / OpenAI / Anthropic）。
  - ローカルサーバー版：デモ即生成＋ローカルCLI（`claude-cli` / `codex-cli` / `gemini-cli`）。有償APIプロバイダは `STORYGRAPH_ENABLE_PAID_API=1` が明示されない限り安全ロックされる。
- **ビルド・デプロイ**:
  - `npm test` → `node --test tests/*.test.mjs`
  - `npm run build` → `node scripts/build-static.mjs`（`dist/` 83ファイル生成、`app-ads.txt`・SEO/AIO 静的ファイル含む）
  - `npm run build:ios` → `npm run build && npx cap sync ios`（Capacitor 8 + SPM / `ios/`）
  - `npm run open:ios` → Xcode で `ios/App/App.xcodeproj` を開く
  - Cloudflare Pages 本番：`https://story-graph.srapps.us/` / `https://story-graph.pages.dev/`（`wrangler@3` Direct Upload、v6 `2026-12-23-pov-depth-art-v6` 稼働中、`main` マージ・デプロイはユーザー承認後のみ）。

---

## 7. iOS ネイティブアプリ構成（Capacitor 8 + SPM）

- **識別子・ターゲット**: 本番 `us.srapps.storygraph` / 開発 `us.srapps.storygraph.dev`、最低 iOS **17.0**、iPhone + iPad 両対応（`TARGETED_DEVICE_FAMILY = "1,2"`）。
- **ゼロバンドラ橋渡し**: ブラウザ JS に `@capacitor/*` の bare specifier を書かず、`public/js/native-bridge.mjs`（StatusBar・Haptics・Share 3段フォールバック）と `public/js/ads.mjs`（ATT → AdMob 初期化・バナー表示制御・全画面広告クールダウン）が `window.Capacitor?.Plugins` 経由で連携。
- **プラグイン（SPM 自動解決）**: `@capacitor-community/admob`、`@capacitor/app`、`@capacitor/haptics`、`@capacitor/share`、`@capacitor/status-bar`。
- **モバイルタッチ UI**: Safe Area 対応、ノードキャンバスの 1本指パン＆2本指ピンチズーム（`activePointers`）、スマホ幅インスペクター・ボトムシート、読者画面の「共有 / 書き出し」ボタン。
- **審査・法的文書**: `PrivacyInfo.xcprivacy`・`Info.plist`（`SKAdNetworkItems` 完全収録・`NSUserTrackingUsageDescription`）・StoryGraph 専用 AdMob 本番 ID（`ca-app-pub-4528937548485493~9356550498`、最大レーティング **G**、`kasanete` 固有 ID 流用禁止）・`public/app-ads.txt`。手動手順は [IOS_RELEASE_CHECKLIST.md](file:///Users/nariiwa/Projects/story-graph/docs/IOS_RELEASE_CHECKLIST.md)。
