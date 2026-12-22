import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  AD_CONFIG,
  shouldShowBanner,
  interstitialAllowed,
  INTERSTITIAL_COOLDOWN_MS,
} from '../public/js/ads.mjs';

const ROOT = process.cwd();

test('shouldShowBanner が iOSネイティブの閲覧・往復画面のみでtrueになり、編集・モーダル・Webでは非表示になる', () => {
  assert.equal(shouldShowBanner({ isNativeIos: false, view: 'playground', openDialogs: 0, sheetOpen: false }), false);
  assert.equal(shouldShowBanner({ isNativeIos: true, view: 'playground', openDialogs: 0, sheetOpen: false }), true);
  assert.equal(shouldShowBanner({ isNativeIos: true, view: 'roundtrip', openDialogs: 0, sheetOpen: false }), true);
  assert.equal(shouldShowBanner({ isNativeIos: true, view: 'studio', openDialogs: 0, sheetOpen: false }), false);
  assert.equal(shouldShowBanner({ isNativeIos: true, view: 'playground', openDialogs: 1, sheetOpen: false }), false);
  assert.equal(shouldShowBanner({ isNativeIos: true, view: 'playground', openDialogs: 0, sheetOpen: true }), false);
});

test('interstitialAllowed が初日抑止・クールダウン・1日3回上限を厳守する', () => {
  const day1 = Date.UTC(2026, 11, 23, 3, 0, 0);
  const day2 = Date.UTC(2026, 11, 24, 3, 0, 0);
  assert.equal(interstitialAllowed({}, day1), false);
  assert.equal(interstitialAllowed({ firstDay: '2026-12-23' }, day1), false);
  assert.equal(interstitialAllowed({ firstDay: '2026-12-23' }, day2), true);
  assert.equal(
    interstitialAllowed({ firstDay: '2026-12-23', lastDay: '2026-12-24', lastShownAt: day2 - 60_000, countToday: 1 }, day2),
    false,
  );
  assert.equal(
    interstitialAllowed({ firstDay: '2026-12-23', lastDay: '2026-12-24', lastShownAt: day2 - INTERSTITIAL_COOLDOWN_MS, countToday: 2 }, day2),
    true,
  );
  assert.equal(
    interstitialAllowed({ firstDay: '2026-12-23', lastDay: '2026-12-24', lastShownAt: day2 - INTERSTITIAL_COOLDOWN_MS, countToday: 3 }, day2),
    false,
  );
});

test('AD_CONFIG に他アプリ（kasanete等）の本番AdMob IDが混入していない', () => {
  const joined = JSON.stringify(AD_CONFIG);
  assert.ok(!joined.includes('4528937548485493'), '他アプリのAdMob IDが混入しています');
  assert.match(AD_CONFIG.appId, /^ca-app-pub-\d+~\d+$/);
  assert.match(AD_CONFIG.bannerId, /^ca-app-pub-\d+\/\d+$/);
  assert.match(AD_CONFIG.interstitialId, /^ca-app-pub-\d+\/\d+$/);
});

test('iOS設定ファイル（capacitor.config.json / Info.plist / PrivacyInfo / AppIcon / pbxproj）が揃っている', async () => {
  const cap = JSON.parse(await readFile(resolve(ROOT, 'capacitor.config.json'), 'utf8'));
  assert.equal(cap.appId, 'us.srapps.storygraph');
  assert.equal(cap.webDir, 'dist');
  assert.equal(cap.backgroundColor, '#F5F6F8');

  const plist = await readFile(resolve(ROOT, 'ios/App/App/Info.plist'), 'utf8');
  assert.ok(plist.includes('<key>GADApplicationIdentifier</key>'));
  assert.ok(plist.includes('$(STORYGRAPH_GAD_APP_ID)'));
  assert.ok(plist.includes('<key>NSUserTrackingUsageDescription</key>'));
  assert.ok(plist.includes('<key>SKAdNetworkItems</key>'));
  assert.ok(plist.includes('<key>ITSAppUsesNonExemptEncryption</key>'));
  assert.ok(!plist.includes('4528937548485493'));

  const privacy = await readFile(resolve(ROOT, 'ios/App/App/PrivacyInfo.xcprivacy'), 'utf8');
  assert.ok(privacy.includes('NSPrivacyAccessedAPICategoryUserDefaults'));
  assert.ok(privacy.includes('CA92.1'));

  assert.ok(existsSync(resolve(ROOT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png')));

  const pbx = await readFile(resolve(ROOT, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8');
  assert.ok(pbx.includes('IPHONEOS_DEPLOYMENT_TARGET = 17.0;'));
  assert.ok(pbx.includes('PRODUCT_BUNDLE_IDENTIFIER = us.srapps.storygraph.dev;'));
  assert.ok(pbx.includes('PRODUCT_BUNDLE_IDENTIFIER = us.srapps.storygraph;'));
  assert.ok(pbx.includes('TARGETED_DEVICE_FAMILY = "1,2";'));
  assert.ok(pbx.includes('PrivacyInfo.xcprivacy in Resources'));
  assert.ok(pbx.includes('STORYGRAPH_GAD_APP_ID = '));
});
