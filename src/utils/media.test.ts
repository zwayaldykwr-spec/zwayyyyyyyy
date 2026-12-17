import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWebpSrcSet,
  getOptimizedImageSources,
  isSaveDataEnabled,
} from './media';

test('getOptimizedImageSources maps aistudio JPEGs to 800w and 1600w WebP with original fallback', () => {
  const res = getOptimizedImageSources(
    '/assets/aistudio/1797288676761_232917b0.jpg'
  );
  assert.equal(
    res.webp800,
    '/assets/optimized/1797288676761_232917b0-800.webp'
  );
  assert.equal(
    res.webp1600,
    '/assets/optimized/1797288676761_232917b0-1600.webp'
  );
  assert.equal(res.fallback, '/assets/aistudio/1797288676761_232917b0.jpg');
  assert.equal(
    buildWebpSrcSet(res),
    '/assets/optimized/1797288676761_232917b0-800.webp 800w, /assets/optimized/1797288676761_232917b0-1600.webp 1600w'
  );
});

test('getOptimizedImageSources passes non-aistudio paths through unchanged', () => {
  const res = getOptimizedImageSources('/assets/logo/zawaya-logo.png');
  assert.equal(res.webp800, undefined);
  assert.equal(res.webp1600, undefined);
  assert.equal(res.fallback, '/assets/logo/zawaya-logo.png');
  assert.equal(buildWebpSrcSet(res), undefined);
});

test('isSaveDataEnabled respects explicit Save-Data preference only', () => {
  assert.equal(isSaveDataEnabled({ saveData: true }), true);
  assert.equal(isSaveDataEnabled({ saveData: false }), false);
  assert.equal(isSaveDataEnabled(null), false);
  assert.equal(isSaveDataEnabled(undefined), false);
});
