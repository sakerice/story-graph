// StoryGraph iOS 広告・ATT 制御（@capacitor-community/admob / ゼロバンドラ Native ESM）
// 重要: kasanete / buzzmap の本番 AdMob ID は絶対に流用しないこと。
//       既定値は Google 公式 iOS テスト ID。本番差し替え手順は docs/IOS_RELEASE_CHECKLIST.md を参照。

import { isNativeIos } from './native-bridge.mjs';

export const AD_CONFIG = {
  // StoryGraph（iOS）専用の AdMob 本番 ID（パブリッシャー: pub-4528937548485493 / 最大レーティング: G）
  appId: 'ca-app-pub-4528937548485493~9356550498',
  bannerId: 'ca-app-pub-4528937548485493/9693435725',
  interstitialId: 'ca-app-pub-4528937548485493/1468808846',
  isTesting: false,
};

const STORAGE_KEY = 'storygraph_ad_history_v1';
export const INTERSTITIAL_COOLDOWN_MS = 180 * 1000;
export const INTERSTITIAL_DAILY_CAP = 3;

const adState = {
  started: false,
  ready: false,
  bannerCreated: false,
  bannerShown: false,
  bannerHeight: 0,
  openDialogs: 0,
  lastCtx: { view: 'playground', sheetOpen: false },
};

function getAdMob() {
  if (!isNativeIos()) return null;
  return typeof window !== 'undefined' ? window.Capacitor?.Plugins?.AdMob || null : null;
}

function setBannerHeightCss(heightPx = 0) {
  if (typeof document === 'undefined') return;
  const h = Math.max(0, Math.round(Number(heightPx) || 0));
  adState.bannerHeight = h;
  document.documentElement.style.setProperty('--sg-ad-banner-h', `${h}px`);
}

function localDayKey(ms = Date.now()) {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveHistory(hist) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hist));
  } catch {}
}

/**
 * バナー表示可否の純粋ポリシー関数（ユニットテスト可能）
 * ノード編集中（studio）・モーダル表示中・ボトムシート展開中・Web環境では必ず非表示。
 */
export function shouldShowBanner({ isNativeIos: nativeIos = false, view = 'playground', openDialogs = 0, sheetOpen = false } = {}) {
  if (!nativeIos) return false;
  if (view !== 'playground' && view !== 'roundtrip') return false;
  if (Number(openDialogs) > 0) return false;
  if (sheetOpen) return false;
  return true;
}

/**
 * 全画面広告（保存・書き出し・ボード実行後のみ）の純粋ポリシー関数（ユニットテスト可能）
 * 初日は出さない／前回表示から 180 秒以上経過／1日上限 3 回以内。
 */
export function interstitialAllowed(history = {}, nowMs = Date.now()) {
  const today = localDayKey(nowMs);
  if (!history || !history.firstDay) return false;
  if (history.firstDay === today) return false;
  if (history.lastShownAt && nowMs - Number(history.lastShownAt) < INTERSTITIAL_COOLDOWN_MS) return false;
  const countToday = history.lastDay === today ? Number(history.countToday || 0) : 0;
  return countToday < INTERSTITIAL_DAILY_CAP;
}

/**
 * 起動後に1回だけ呼ぶ。ATT 許可を尋ねて返事を待ってから AdMob を初期化する。
 * 拒否されても非パーソナライズ広告で続行し、アプリ機能は一切制限しない。
 */
export async function startAds() {
  if (adState.started) return adState.ready;
  adState.started = true;
  const admob = getAdMob();
  if (!admob) return false;

  const hist = loadHistory();
  if (!hist.firstDay) {
    hist.firstDay = localDayKey();
    saveHistory(hist);
  }

  try {
    if (admob.trackingAuthorizationStatus) {
      const st = await admob.trackingAuthorizationStatus();
      if (st?.status === 'notDetermined' && admob.requestTrackingAuthorization) {
        await admob.requestTrackingAuthorization();
      }
    }
  } catch {
    /* ATT 取得失敗時は許可なしとして続行 */
  }

  try {
    await admob.initialize({
      initializeForTesting: AD_CONFIG.isTesting,
    });
  } catch {
    return false;
  }

  try {
    admob.addListener?.('bannerAdSizeChanged', (info) => {
      if (adState.bannerShown && info && Number(info.height) > 0) {
        setBannerHeightCss(info.height);
      }
    });
    admob.addListener?.('bannerAdFailedToLoad', () => {
      adState.bannerShown = false;
      setBannerHeightCss(0);
    });
  } catch {}

  adState.ready = true;
  await syncBannerVisibility(adState.lastCtx);
  return true;
}

export async function syncBannerVisibility(ctx = {}) {
  adState.lastCtx = {
    view: ctx.view ?? adState.lastCtx.view,
    sheetOpen: ctx.sheetOpen ?? adState.lastCtx.sheetOpen,
  };
  const admob = getAdMob();
  if (!admob || !adState.ready) {
    setBannerHeightCss(0);
    return false;
  }

  const show = shouldShowBanner({
    isNativeIos: true,
    view: adState.lastCtx.view,
    openDialogs: adState.openDialogs,
    sheetOpen: adState.lastCtx.sheetOpen,
  });

  if (show) {
    try {
      if (!adState.bannerCreated) {
        await admob.showBanner({
          adId: AD_CONFIG.bannerId,
          adSize: 'ADAPTIVE_BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
          isTesting: AD_CONFIG.isTesting,
        });
        adState.bannerCreated = true;
      } else if (!adState.bannerShown) {
        await admob.resumeBanner();
      }
      adState.bannerShown = true;
      if (adState.bannerHeight <= 0) setBannerHeightCss(60);
      return true;
    } catch {
      adState.bannerShown = false;
      setBannerHeightCss(0);
      return false;
    }
  }

  if (adState.bannerShown) {
    try {
      await admob.hideBanner();
    } catch {}
    adState.bannerShown = false;
  }
  setBannerHeightCss(0);
  return false;
}

export function dialogOpened() {
  adState.openDialogs += 1;
  void syncBannerVisibility();
}

export function dialogClosed() {
  adState.openDialogs = Math.max(0, adState.openDialogs - 1);
  void syncBannerVisibility();
}

export async function maybeShowInterstitialAfterMilestone(nowMs = Date.now()) {
  const admob = getAdMob();
  if (!admob || !adState.ready) return false;
  if (adState.openDialogs > 0 || adState.lastCtx.sheetOpen) return false;
  const hist = loadHistory();
  if (!interstitialAllowed(hist, nowMs)) return false;

  try {
    await admob.prepareInterstitial({
      adId: AD_CONFIG.interstitialId,
      isTesting: AD_CONFIG.isTesting,
    });
    await admob.showInterstitial();
    const today = localDayKey(nowMs);
    saveHistory({
      firstDay: hist.firstDay || today,
      lastDay: today,
      lastShownAt: nowMs,
      countToday: hist.lastDay === today ? Number(hist.countToday || 0) + 1 : 1,
    });
    return true;
  } catch {
    return false;
  }
}
