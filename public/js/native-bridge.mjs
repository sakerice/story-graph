// StoryGraph ネイティブブリッジ（ゼロバンドラ Native ESM / Web・iOS 自動切替）
// @capacitor/* の bare specifier は使わず、window.Capacitor?.Plugins 経由で安全に橋渡しする

function getCap() {
  return typeof window !== 'undefined' ? window.Capacitor || null : null;
}

export function isNativeApp() {
  const cap = getCap();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
  const p = typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';
  return p === 'ios' || p === 'android';
}

export function isNativeIos() {
  const cap = getCap();
  if (!cap) return false;
  const p = typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';
  return isNativeApp() && p === 'ios';
}

export async function initNativeShell() {
  if (typeof document === 'undefined') return false;
  if (!isNativeIos()) return false;
  document.documentElement.classList.add('is-native-ios');
  try {
    const sb = getCap()?.Plugins?.StatusBar;
    if (sb?.setStyle) await sb.setStyle({ style: 'DARK' });
  } catch {}
  return true;
}

export async function hapticImpact(style = 'LIGHT') {
  if (!isNativeApp()) return;
  try {
    const h = getCap()?.Plugins?.Haptics;
    if (h?.impact) await h.impact({ style });
  } catch {}
}

export async function hapticSelection() {
  if (!isNativeApp()) return;
  try {
    const h = getCap()?.Plugins?.Haptics;
    if (h?.selectionChanged) await h.selectionChanged();
  } catch {}
}

/**
 * 物語・設定資料の共有／書き出し（iOS共有シート → Web Share → クリップボードの3段フォールバック）
 */
export async function shareStory({ title = 'StoryGraph', text = '', dialogTitle = '物語を共有・書き出し' } = {}) {
  const payload = String(text || '').trim();
  if (!payload) throw new Error('共有する本文がありません。');

  const nativeShare = isNativeApp() ? getCap()?.Plugins?.Share : null;
  if (nativeShare?.share) {
    await nativeShare.share({ title, text: payload, dialogTitle });
    return { method: 'native' };
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    await navigator.share({ title, text: payload });
    return { method: 'web-share' };
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(`# ${title}\n\n${payload}`);
    return { method: 'clipboard' };
  }

  throw new Error('この環境では共有機能を利用できません。');
}
