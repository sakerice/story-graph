// キャンバス入力ロジック（Mac トラックパッド2本指スワイプ/ピンチ・Windows マウスホイール両対応）
// ゼロ依存・純粋関数として Node テストからも直接検証可能。

export const MIN_SCALE = 0.28;
export const MAX_SCALE = 1.8;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export function normalizeWheelDelta(ev, pageHeight = 600) {
  const mode = Number(ev?.deltaMode || 0);
  const scale = mode === 1 ? 16 : mode === 2 ? Math.max(120, Number(pageHeight) || 600) : 1;
  return {
    dx: (Number(ev?.deltaX) || 0) * scale,
    dy: (Number(ev?.deltaY) || 0) * scale,
  };
}

export function isZoomWheelEvent(ev) {
  return Boolean(ev?.ctrlKey || ev?.metaKey);
}

/**
 * 画面上のローカル座標 (localX, localY) を支点に拡大縮小する
 */
export function applyZoomAt(view, targetScale, localX, localY) {
  const prevScale = view.scale || 1;
  const nextScale = clamp(Number(targetScale) || prevScale, MIN_SCALE, MAX_SCALE);
  const worldX = (localX - view.x) / prevScale;
  const worldY = (localY - view.y) / prevScale;
  view.scale = nextScale;
  view.x = localX - worldX * nextScale;
  view.y = localY - worldY * nextScale;
  return nextScale;
}

/**
 * wheel イベントをパンまたはカーソル基準ズームへ適用する
 * - 通常 wheel: 上下左右パン（macOS のナチュラルスクロール方向は OS が delta へ反映済み、Win は縦移動）
 * - Shift + 縦 wheel: 横方向パン（Windows マウス向け）
 * - Ctrl / Cmd + wheel またはトラックパッドピンチ（ctrlKey: true）: カーソル位置支点の拡大縮小
 */
export function applyWheelInteraction(view, ev, rect = { left: 0, top: 0, height: 600 }, opts = {}) {
  const zooming = isZoomWheelEvent(ev);
  if (opts.safariGestureActive && zooming) {
    return 'ignored';
  }

  let { dx, dy } = normalizeWheelDelta(ev, rect.height || 600);

  if (zooming) {
    const isSmoothPinch = Number(ev?.deltaMode || 0) === 0 && Math.abs(dy) < 40;
    const factor = isSmoothPinch
      ? Math.exp(-dy * 0.01)
      : Math.exp(-clamp(dy, -120, 120) * 0.0022);
    const localX = (Number(ev?.clientX) || 0) - (Number(rect.left) || 0);
    const localY = (Number(ev?.clientY) || 0) - (Number(rect.top) || 0);
    applyZoomAt(view, (view.scale || 1) * factor, localX, localY);
    return 'zoom';
  }

  if (ev?.shiftKey && Math.abs(dx) < Math.abs(dy)) {
    dx = dy;
    dy = 0;
  }

  view.x -= dx;
  view.y -= dy;
  return 'pan';
}
