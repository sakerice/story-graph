# StoryGraph iOS アプリ リリースチェックリスト（App Store Connect / AdMob）

`srapps.us` の共通方針（`srapps-billing/README.md`・`kasanete`・`buzzmap`）に合わせた、StoryGraph iOS 1.0 公開前の手動作業リストです。

---

## 1. App Store Connect 登録値（完了済み / Apple ID: `6851334432`）

`us.srapps.storygraph` を Apple Developer Portal で新規作成し、App Store Connect の基本情報・価格（無料・日本のみ）・年齢制限指定（**4+**）・コンテンツ配信権（**いいえ**）・App のプライバシー（AdMob 7項目公開済み）・1.0 URL 類をすべて保存済みです。

| 欄 | 値 |
| --- | --- |
| Apple ID | `6851334432` |
| 名前 | StoryGraph - 物語構成スタジオ |
| サブタイトル | ノードで物語・キャラ・世界観を設計 |
| Bundle ID（本番） | `us.srapps.storygraph` |
| Bundle ID（開発） | `us.srapps.storygraph.dev` |
| SKU | `story-graph-ios` |
| 価格 | 無料 |
| 配信地域 | 日本のみ（EU の DSA は「トレーダーではない、または EU に配信しない」で申告） |
| カテゴリ | グラフィック／デザイン、2つ目にブック |
| 年齢区分 | **4+**（広告: はい、その他: いいえ/なし、AdMob 最大レーティング: **G**） |
| コンテンツ配信権 | いいえ（サードパーティ製コンテンツを含まない） |
| 最低 iOS | 17.0（iPhone・iPad 両対応） |
| プライバシーポリシー URL | `https://srapps.us/legal/privacy` |
| サポート URL | `https://srapps.us/legal/privacy` |
| マーケティング URL | `https://story-graph.srapps.us` |
| 著作権 | `2026 SRApps Lab` |
| 利用規約（EULA） | Apple の標準 EULA |

---

## 2. AdMob 本番 ID の発行と反映（完了済み）

AdMob 管理画面（`pub-4528937548485493`）にて **StoryGraph（iOS）専用** のアプリ・広告ユニット2件・最大レーティング **G** を作成し、以下へ反映済みです（`kasanete` / `buzzmap` の固有 ID は流用していません）。

- **アプリ ID**：`ca-app-pub-4528937548485493~9356550498`（ストア掲載: いいえ）
- **バナー（`storygraph_ios_banner`）**：`ca-app-pub-4528937548485493/9693435725`
- **インタースティシャル（`storygraph_ios_interstitial`）**：`ca-app-pub-4528937548485493/1468808846`
- **最大広告コンテンツ レーティング**：**G**（一般ユーザー／PG・T・MA ブロック）

反映済み箇所：
1. `ios/App/App.xcodeproj/project.pbxproj`：`STORYGRAPH_GAD_APP_ID = "ca-app-pub-4528937548485493~9356550498";`（Debug / Release）
2. `public/js/ads.mjs`：`AD_CONFIG.appId` / `bannerId` / `interstitialId` および `isTesting: false`
3. `public/app-ads.txt`：`google.com, pub-4528937548485493, DIRECT, f08c47fec0942fa0`（`main` デプロイで `https://story-graph.srapps.us/app-ads.txt` から配信）

> **注意**: 実機確認では自分の本番広告をタップしないでください（AdMob ポリシー違反）。App Store 公開後に AdMob 管理画面で「アプリストアにリンク」を行ってください。

---

## 3. 法的文書・プライバシー申告（反映済み）

- **`srapps-billing/legal/ads/` へ追記済み**（`ed665c6` / `main` push 済み）：
  - `privacy.md` と `external-transmission.md` に `StoryGraph（Web 版・iOS アプリ）` の項目を追加。
- **`https://story-graph.srapps.us/app-ads.txt` および `https://srapps.us/app-ads.txt`**: 両方公開済み。
- **アプリ内法的リンク配置済み**：控えめな1行フッターおよび `AI接続` モーダル内から `プライバシーポリシー`・`外部送信に関する公表`・`お問い合わせ` へ遷移可能。
- **App Store Connect「App のプライバシー」**（公開済み）：
  - AdMob 7項目（おおよその場所・デバイス ID［トラッキング: はい］・製品の操作・広告データ・パフォーマンスデータ・その他の診断データ・クラッシュデータ）を申告済み。
  - StoryGraph 本体としてはユーザー作品を運営者サーバーへ送信しない（端末内 IndexedDB 保存のみ）。

---

## 4. Apple 審査対策（確認済み項目）

- **Guideline 4.2（単なる Web ラッパー回避）**: オフライン編集/保存（IndexedDB）、iOS ネイティブ共有シート（`共有 / 書き出し`）、触覚フィードバック（Haptics）、2本指ピンチズーム＆ボトムシート UI を実装済み。
- **Guideline 3.1.1（BYOK 課金回避対策）**: API キーは「カスタムAI接続（上級者向け・任意）」と明記し、外部決済リンクは置かず、キーなしでも全創作機能が完結する構成。
- **ATT**: 起動後に `trackingAuthorizationStatus()` → `requestTrackingAuthorization()` を1回だけ表示し、拒否されてもアプリ機能は制限しない。

---

## 5. Xcode 署名・TestFlight 提出状況（`1.0 (2)` 提出準備完了）

- `DEVELOPMENT_TEAM = E8399GGFDM;` 設定済み（Automatic Signing）。
- **`StoryGraph 1.0 (1)`** / **`StoryGraph 1.0 (2)`**（`canvas.mjs` の `"null"` 混入＆iPad 2カラム崩れ修正版）を Release Archive → App Store Connect（TestFlight）へアップロード済み（`** EXPORT SUCCEEDED **`、`GoogleMobileAds` / `UserMessagingPlatform` の dSYM 欠落警告2件は Google 配布仕様で影響なし）。
- App Store Connect の `1.0 提出準備中` 下書きへ **ビルド `1.0 (2)` 選択・プロモ文・概要・キーワード・審査メモ** を保存済み。
- **残作業**：
  1. スクリーンショット（`~/Projects/story-graph-archive/shots/2026-12-24_ストアスクリーンショット_1.0/` 配下 `iPhone_6.9/` `1320×2868` 5枚・`iPad_13/` `2064×2752` 5枚、予備 `iPhone_6.3/` `1206×2622` 5枚・透過なし RGB PNG）およびヘッダ・検索結果画像（`ヘッダと検索結果/` 配下 `header-3840x1646.png` `3840×1646`・`search-3840x2560.png` `3840×2560`・透過なし RGB PNG）の App Store Connect へアップロード
  2. App Review 連絡先情報の入力＆保存（※組み込み webview ブラウザ未接続のため自動入力は未実施）
  3. TestFlight 実機確認（ATT 表示、バナー／全画面広告、2本指ピンチズーム、ボトムシート、共有シート、オフライン保存）
  4. 確認後に「審査用に追加」→ 公開後に AdMob 管理画面で「アプリストアにリンク」
