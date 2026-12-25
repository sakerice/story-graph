import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_SCALE,
  MAX_SCALE,
  normalizeWheelDelta,
  applyZoomAt,
  applyWheelInteraction,
} from '../public/js/canvas-input.mjs';

test('通常スクロールは縦方向に移動し、拡大率は変化しない（Win / Mac 共通期待値）', () => {
  const view = { x: 100, y: 80, scale: 0.8 };
  const mode = applyWheelInteraction(view, { deltaX: 0, deltaY: 60, deltaMode: 0 }, { left: 0, top: 0, height: 600 });
  assert.equal(mode, 'pan');
  assert.equal(view.x, 100);
  assert.equal(view.y, 20);
  assert.equal(view.scale, 0.8);
});

test('Mac トラックパッドの2本指斜めスワイプ（deltaX + deltaY）で上下左右にパンする', () => {
  const view = { x: 50, y: 50, scale: 1 };
  const mode = applyWheelInteraction(view, { deltaX: 35, deltaY: -20, deltaMode: 0 }, { left: 0, top: 0, height: 600 });
  assert.equal(mode, 'pan');
  assert.equal(view.x, 15);
  assert.equal(view.y, 70);
  assert.equal(view.scale, 1);
});

test('Windows マウスの Shift + 縦ホイールで横移動し、行単位（deltaMode=1）をピクセル正規化する', () => {
  const norm = normalizeWheelDelta({ deltaX: 0, deltaY: 3, deltaMode: 1 }, 600);
  assert.deepEqual(norm, { dx: 0, dy: 48 });

  const view = { x: 120, y: 90, scale: 1 };
  const mode = applyWheelInteraction(
    view,
    { deltaX: 0, deltaY: 3, deltaMode: 1, shiftKey: true },
    { left: 0, top: 0, height: 600 },
  );
  assert.equal(mode, 'pan');
  assert.equal(view.x, 72);
  assert.equal(view.y, 90);
});

test('トラックパッドピンチ（ctrlKey）と Ctrl/Cmd + ホイールがカーソル位置支点で拡大縮小する', () => {
  const view = { x: 100, y: 50, scale: 1.0 };
  const rect = { left: 20, top: 10, height: 600 };
  const localX = 300;
  const localY = 200;
  const worldBeforeX = (localX - view.x) / view.scale;
  const worldBeforeY = (localY - view.y) / view.scale;

  const mode = applyWheelInteraction(
    view,
    { deltaX: 0, deltaY: -12, deltaMode: 0, ctrlKey: true, clientX: rect.left + localX, clientY: rect.top + localY },
    rect,
  );
  assert.equal(mode, 'zoom');
  assert.ok(view.scale > 1.0);
  assert.ok(Math.abs((localX - view.x) / view.scale - worldBeforeX) < 1e-6);
  assert.ok(Math.abs((localY - view.y) / view.scale - worldBeforeY) < 1e-6);

  // Safari gesture 中は ctrlKey wheel を無視して二重ズームを防ぐ
  const scaleBefore = view.scale;
  const ignored = applyWheelInteraction(
    view,
    { deltaX: 0, deltaY: -10, deltaMode: 0, ctrlKey: true, clientX: 300, clientY: 200 },
    rect,
    { safariGestureActive: true },
  );
  assert.equal(ignored, 'ignored');
  assert.equal(view.scale, scaleBefore);

  // 上下限クランプ
  applyZoomAt(view, 99, 0, 0);
  assert.equal(view.scale, MAX_SCALE);
  applyZoomAt(view, 0.01, 0, 0);
  assert.equal(view.scale, MIN_SCALE);
});
