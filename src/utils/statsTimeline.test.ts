import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp01,
  computeCountUpValue,
  computeSegmentProgress,
  computeTimelineScrollProgress,
} from './statsTimeline';

test('clamp01 bounds values cleanly and guards non-finite numbers', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(0), 0);
  assert.equal(clamp01(0.42), 0.42);
  assert.equal(clamp01(1), 1);
  assert.equal(clamp01(2.5), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(Number.POSITIVE_INFINITY), 0);
});

test('computeTimelineScrollProgress progresses monotonically from 0 to 1 while scrolling down', () => {
  const height = 1200;
  const viewport = 900;

  // Container still well below activation line
  assert.equal(computeTimelineScrollProgress(900, height, viewport), 0);

  // Container entering activation zone
  const early = computeTimelineScrollProgress(400, height, viewport);
  const mid = computeTimelineScrollProgress(-100, height, viewport);
  const late = computeTimelineScrollProgress(-500, height, viewport);

  assert.ok(early > 0 && early < mid);
  assert.ok(mid > early && mid < late);
  assert.ok(late > mid && late < 1);

  // Container scrolled past completion threshold
  assert.equal(computeTimelineScrollProgress(-800, height, viewport), 1);
});

test('computeTimelineScrollProgress handles degenerate zero heights safely', () => {
  assert.equal(computeTimelineScrollProgress(100, 0, 900), 1);
  assert.equal(computeTimelineScrollProgress(100, 800, 0), 1);
});

test('computeSegmentProgress distributes progress sequentially across 3 timeline curves', () => {
  // At 0%, all segments are 0
  assert.equal(computeSegmentProgress(0, 0, 3), 0);
  assert.equal(computeSegmentProgress(0, 1, 3), 0);
  assert.equal(computeSegmentProgress(0, 2, 3), 0);

  // At 20%, segment 0 is actively drawing while segment 2 has not started
  const s0At20 = computeSegmentProgress(0.2, 0, 3);
  const s2At20 = computeSegmentProgress(0.2, 2, 3);
  assert.ok(s0At20 > 0.4 && s0At20 < 1);
  assert.equal(s2At20, 0);

  // At 50%, segment 0 is complete, segment 1 is mid-way, segment 2 is not yet started
  assert.equal(computeSegmentProgress(0.5, 0, 3), 1);
  const s1At50 = computeSegmentProgress(0.5, 1, 3);
  assert.ok(s1At50 > 0.3 && s1At50 < 0.7);
  assert.equal(computeSegmentProgress(0.5, 2, 3), 0);

  // At 100%, all segments are 1
  assert.equal(computeSegmentProgress(1, 0, 3), 1);
  assert.equal(computeSegmentProgress(1, 1, 3), 1);
  assert.equal(computeSegmentProgress(1, 2, 3), 1);
});

test('computeCountUpValue eases smoothly from 0 to target with cubic ease-out', () => {
  assert.equal(computeCountUpValue(150, 0), 0);
  assert.equal(computeCountUpValue(150, 1), 150);
  assert.equal(computeCountUpValue(200, 1.5), 200);
  assert.equal(computeCountUpValue(54, -0.2), 0);

  // At t=0.5, cubic ease-out is 1 - 0.5^3 = 0.875 -> 131 for target 150
  const mid = computeCountUpValue(150, 0.5);
  assert.equal(mid, 131);
  assert.ok(mid > 75 && mid < 150);
});
