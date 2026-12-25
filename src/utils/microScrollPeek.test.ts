import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MICRO_SCROLL_PEEK_CONFIG,
  computeMicroScrollPeekOffset,
  getMicroScrollPeekTotalDuration,
  isScrollableContainer,
  resolvePeekDistance,
} from './microScrollPeek';

test('default micro-scroll peek configuration matches 250ms delay, 70px distance, 350ms hold, and ~1s total motion', () => {
  assert.equal(DEFAULT_MICRO_SCROLL_PEEK_CONFIG.delayMs, 250);
  assert.equal(DEFAULT_MICRO_SCROLL_PEEK_CONFIG.peekDistancePx, 70);
  assert.equal(DEFAULT_MICRO_SCROLL_PEEK_CONFIG.holdDurationMs, 350);
  assert.equal(getMicroScrollPeekTotalDuration(), 1000);
});

test('isScrollableContainer and resolvePeekDistance detect vertical overflow and clamp safely', () => {
  assert.equal(isScrollableContainer(600, 600), false);
  assert.equal(isScrollableContainer(500, 600), false);
  assert.equal(isScrollableContainer(900, 600), true);

  assert.equal(resolvePeekDistance(900, 600, 70), 70);
  assert.equal(resolvePeekDistance(640, 600, 70), 40);
  assert.equal(resolvePeekDistance(600, 600, 70), 0);
});

test('computeMicroScrollPeekOffset scrolls smoothly down to 70px, pauses for 350ms, and returns to 0', () => {
  assert.equal(computeMicroScrollPeekOffset(0, 70), 0);

  const midDown = computeMicroScrollPeekOffset(162.5, 70);
  assert.ok(Math.abs(midDown - 35) < 0.01);

  // During the 350ms hold window (325ms .. 675ms), stays steady at 70px
  assert.equal(computeMicroScrollPeekOffset(325, 70), 70);
  assert.equal(computeMicroScrollPeekOffset(500, 70), 70);
  assert.equal(computeMicroScrollPeekOffset(674, 70), 70);

  // Returning back up smoothly
  const midUp = computeMicroScrollPeekOffset(837.5, 70);
  assert.ok(Math.abs(midUp - 35) < 0.01);

  // Completes cleanly at 0
  assert.equal(computeMicroScrollPeekOffset(1000, 70), 0);
  assert.equal(computeMicroScrollPeekOffset(1400, 70), 0);
});
