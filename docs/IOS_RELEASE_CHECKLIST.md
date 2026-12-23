# StoryGraph iOS アプリ リリースチェックリスト（App Store Connect / AdMob）

`srapps.us` の共通方針（`srapps-billing/README.md`・`kasanete`・`buzzmap`）に合わせた、StoryGraph iOS 1.0 公開前の手動作業リストです。

---

## 1. App Store Connect 登録値

| 欄 | 値 |
| --- | --- |
| 名前 | StoryGraph - 物語構成スタジオ |
| サブタイトル | ノードで物語・キャラ・世界観を設計 |
| Bundle ID（本番） | `us.srapps.storygraph` |
| Bundle ID（開発） | `us.srapps.storygraph.dev` |
| SKU | `story-graph-ios` |
| 価格 | 無料 |
| 配信地域 | 日本のみ（EU の DSA は「トレーダーではない、または EU に配信しない」で申告） |
| カテゴリ | グラフィック/デザイン（または仕事効率化）、2つ目にブック |
| 年齢区分 | 4+（ユーザー作成テキスト・広告の最大レーティングは G） |
| 最低 iOS | 17.0（iPhone・iPad 両対応） |
| プライバシーポリシー URL | `https://srapps.us/legal/privacy` |
| サポート URL | `https://srapps.us/legal/privacy` |
| マーケティング URL | `https://story-graph.srapps.us` |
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

## 3. 法的文書・プライバシー申告

- **`srapps-billing/legal/ads/` へ追記**:
  - `StoryGraph`（iOS アプリ版・AdMob 利用・端末内 IndexedDB 保存・任意のユーザー API キー直接通信）の項目を追加する。
- **`https://srapps.us/app-ads.txt`**: 既存公開済みのファイルをそのまま共用。
- **App Store Connect「App のプライバシー」**:
  - `kasanete` と同様に、AdMob（Google Mobile Ads SDK）経由の「おおよその場所」「デバイス ID（トラッキング: はい）」「製品の操作」「広告データ」「パフォーマンス／診断／クラッシュデータ」を申告。
  - StoryGraph 本体としてはユーザー作品を運営者サーバーへ送信しない（端末内 IndexedDB 保存のみ）。

---

## 4. Apple 審査対策（確認済み項目）

- **Guideline 4.2（単なる Web ラッパー回避）**: オフライン編集/保存（IndexedDB）、iOS ネイティブ共有シート（`共有 / 書き出し`）、触覚フィードバック（Haptics）、2本指ピンチズーム＆ボトムシート UI を実装済み。
- **Guideline 3.1.1（BYOK 課金回避対策）**: API キーは「カスタムAI接続（上級者向け・任意）」と明記し、外部決済リンクは置かず、キーなしでも全創作機能が完結する構成。
- **ATT**: 起動後に `trackingAuthorizationStatus()` → `requestTrackingAuthorization()` を1回だけ表示し、拒否されてもアプリ機能は制限しない。

---

## 5. Xcode 署名・TestFlight ビルド手順

1. `npm run build:ios`（`dist/` ビルド＋`cap sync ios`）
2. `npm run open:ios` で Xcode を開く
3. `App` ターゲット → `Signing & Capabilities` で Team を選択（Automatic Signing）
4. `Product > Destination > Any iOS Device (arm64)` を選び、`Product > Archive` → `Distribute App > TestFlight`
5. 実機で以下を確認：
   - 初回起動で ATT ダイアログが表示されること
   - ギャラリー／往復連携で下部にテストバナーが表示され、ノード編集画面・モーダル表示中は自動で隠れること
   - ノードキャンバスの1本指パン・2本指ピンチズーム・ボトムシート開閉が滑らかなこと
   - 「共有 / 書き出し」で iOS 共有シートが開くこと
   - 機内モード（オフライン）でも作品閲覧・編集・保存が完結すること
