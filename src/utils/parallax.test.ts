import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeInteractiveTilt,
  computeParallaxOffset,
  computeParallaxProgress,
  shouldLockHorizontalDrag,
} from './parallax';

test('computeParallaxProgress returns 0 when section is centered and clamps cleanly to [-1, 1]', () => {
  // Viewport 900 -> center 450. Section height 800 at top=50 -> center 450 -> 0
  assert.equal(computeParallaxProgress(50, 800, 900), 0);

  // Far below viewport -> clamps to -1
  assert.equal(computeParallaxProgress(2000, 800, 900), -1);

  // Far above viewport -> clamps to +1
  assert.equal(computeParallaxProgress(-2000, 800, 900), 1);

  // Zero/invalid viewport returns safe 0
  assert.equal(computeParallaxProgress(100, 800, 0), 0);
  assert.equal(computeParallaxProgress(Number.NaN, 800, 900), 0);
});

test('computeParallaxOffset scales smoothly within [-maxShiftPx, +maxShiftPx]', () => {
  assert.equal(computeParallaxOffset(50, 800, 900, 22), 0);
  assert.equal(computeParallaxOffset(2000, 800, 900, 22), -22);
  assert.equal(computeParallaxOffset(-2000, 800, 900, 22), 22);

  // Halfway approaching center (sectionCenter = 900 -> raw = -0.5)
  assert.equal(computeParallaxOffset(500, 800, 900, 20), -10);
});

test('computeInteractiveTilt returns smooth symmetric bounded values and handles invalid inputs', () => {
  assert.deepEqual(computeInteractiveTilt(0), { translateX: 0, rotateY: 0 });
  assert.deepEqual(computeInteractiveTilt(Number.NaN), { translateX: 0, rotateY: 0 });
  assert.deepEqual(computeInteractiveTilt(100, 0), { translateX: 0, rotateY: 0 });

  const right = computeInteractiveTilt(120);
  const left = computeInteractiveTilt(-120);
  assert.equal(right.translateX, -left.translateX);
  assert.equal(right.rotateY, -left.rotateY);
  assert.ok(right.translateX > 0 && right.translateX < 42);
  assert.ok(right.rotateY > 0 && right.rotateY < 22);

  // Large drags softly saturate within bounds
  const farRight = computeInteractiveTilt(2000);
  assert.ok(farRight.translateX <= 42 && farRight.translateX > 41);
  assert.ok(farRight.rotateY <= 22 && farRight.rotateY > 21);
});

test('shouldLockHorizontalDrag favors vertical scrolling unless horizontal intent is clear', () => {
  assert.equal(shouldLockHorizontalDrag(4, 0), false);
  assert.equal(shouldLockHorizontalDrag(10, 25), false);
  assert.equal(shouldLockHorizontalDrag(10, 10), false);
  assert.equal(shouldLockHorizontalDrag(14, 4), true);
  assert.equal(shouldLockHorizontalDrag(-18, 6), true);
  assert.equal(shouldLockHorizontalDrag(Number.NaN, 0), false);
});

