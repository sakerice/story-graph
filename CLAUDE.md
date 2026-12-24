<!-- 作業ルール: ここから（元は ~/.claude/templates/CLAUDE.work-rules.md。直すときは元のファイルと、これを入れた各リポジトリを直す） -->
## 作業ルール（このリポジトリで作業する Claude へ）

このリポジトリの **main は本番に自動で公開される**（Cloudflare Pages / https://story-graph.srapps.us）。
この Mac の外（Claude Code のクラウド、他の人の手元）でも同じルールで動けるよう、ここに書いている。

### 必ず止まって確認を取る

- **main への push・マージ。** 本番に出るため。作業は別ブランチで行い、PR を作るところまでは進めてよい
- 取り返しのつかない削除（履歴の書き換え、force push、データの削除）
- 前提が崩れていて、どの解釈で進めても手戻りが確定する場合

### 進め方

- 合意した作業は、1つごとに「進めていいですか」と確認せず、最後まで進めてからまとめて報告する
- 作業中に見つけた不具合は、報告して止まるのではなくその場で直す。
  ただし、仕様の変更にあたる場合・影響が依頼の範囲を大きく超える場合・原因が推測にとどまる場合は、先に相談する

### 止まって質問するとき

読み手はあなたの思考過程もツールの出力も見ていない。作業中に自分で作った略語や、ログの断片だけで済ませず、次の3点を書く。

1. **現状** — どこまで進み、何が分かったか
2. **判断してほしいこと** — 選択肢ごとの違いと、勧める方
3. **なぜ止まったのか** — 自分で進めずに確認を求める理由

### 報告するとき

- 依頼された項目ごとに、今どうなったかを書く。やっていないものは「やっていない」と明示する
- 何をしたかより、**相手にとって何が変わるのか**を書く。作業の列挙で埋めない

### 言葉

- 利用者に見える文章はすべて日本語で書く（ツール実行の説明文も含む）
<!-- 作業ルール: ここまで -->

## プロジェクト概要

StoryGraph は、ComfyUI のようにノードとパラメータをつないで **シナリオ・キャラクター・世界観** を相互に磨き上げる創作スタジオ（ゼロ依存 Node.js 22+ ESM）。

### ディレクトリ構成
- `shared/` — ブラウザ・Node 共通コア（パターン定義・ノード定義・グラフエンジン・往復連携・`demo-engine.mjs`・完成見本6作品）
  - `shared/patterns/` — `catalog.mjs`（汎用5軸 `GENERAL_REVIEW_FRAMEWORK`・`SYNERGY_MODES` 5種・`POV_MODES` 4種・4軸 `ART_STYLES` 6種・`CHAR_ARCHETYPE_PATTERNS`・`SHAPE_LANGUAGES`・`WORLD_DESIGN_PATTERNS`・`LIGHTING_SCRIPTS`・`RHETORIC_DEVICES`）、`presets.mjs`（シナリオ9＋キャラ/世界観4カテゴリ）、`compiler.mjs`、`audit.mjs`（`parseVoiceLedger`・`auditSynergyChain`・`auditProseCraft`・`auditProseSemantics`・`auditPortfolioDiversity` 含む）
  - `shared/nodes/` — `seed-presets.mjs`、`registry.mjs`（シナリオ・キャラ・世界観それぞれの造形/画風パターンノード含む）
  - `shared/showcases/` — `builders.mjs`、`rakugo-scam.mjs`、`dragon-tax.mjs`、`memory-clinic.mjs`、`orbital-check.mjs`、`dawn-bakery.mjs`、`red-boots.mjs`、`index.mjs`（`SHOWCASE_VERSION` による自動同期＆退役見本プルーニング）
- `public/` — フロントエンド UI、CSS、設定画・コンセプトアート（`public/art/{rakugo,dragon,clinic,bakery,elevator,boots}/*.jpg`）
  - 静的公開時は `browser-store.mjs`（IndexedDB）＋ `browser-runner.mjs`（デモ即生成＋任意BYOK）で完全動作
- `server/` — ローカル開発用 HTTP サーバー・JSON ストア・ローカル CLI プロバイダ
- `scripts/build-static.mjs` — Cloudflare Pages 向け `dist/` 静的ビルド
- `tests/` — `node --test` ユニットテスト
- `docs/` — リポジトリ正本ドキュメント（`DEV_LOG.md`：最上部レビュー依頼＋降順ログ、`ARCHITECTURE.md`：最新システム設計書）

### 主なコマンド
- `npm start` — ローカルサーバー起動（`http://127.0.0.1:4320`）
- `npm test` — 全ユニットテスト実行
- `npm run build` — 静的ビルド（`dist/` 生成）

### 設計原則
- 物語固有の固有名詞や禁止語をコア検査・プリセットにハードコードしない。
- 根幹の仕組み（ノード構造・診断軸など）を大きく変更したときは、既存見本へパッチを当てずゼロから再構築する。
- 有償 API キーをリポジトリやビルド成果物に含めない。ローカルサーバーでは `STORYGRAPH_ENABLE_PAID_API=1` がない限り有償 API を安全ロックする。

### ドキュメント運用ルール
- マイルストーン完了時やユーザーの確認・判断が必要なときは、`docs/DEV_LOG.md` **最上部の「🔴 レビュー依頼・意思決定待ち」**を更新し、開発進捗は下の「📝 開発ログ」へ降順（新しいものが上）で積む。解決済みの判断は「✅ 確定済みの意思決定」へ移す。
- アーキテクチャ・ノード・ポート・監査仕様・アート方針を変更したら、`docs/ARCHITECTURE.md`（Mermaid 構成図含む）も同期更新する。
- Antigravity 上の会話では、必要に応じて会話内 Artifact（`dev_log.md` / `architecture.md`）にも同内容をミラーし、チャット画面から即レビューできるようにする。
- ストア用スクリーンショット・X投稿再利用素材・Before/After 比較・生成ボツ案・一時的なスクリプト控えは、リポジトリやツール一時領域に散らさず **`~/Projects/story-graph-archive/`**（`shots/`・`video/`・`notes/`・`old/`）へ集約管理する。
