import test from 'node:test';
import assert from 'node:assert/strict';
import { computeParallaxOffset, computeParallaxProgress } from './parallax';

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
