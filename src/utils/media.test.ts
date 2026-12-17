import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAvifSrcSet,
  buildWebpSrcSet,
  getOptimizedImageSources,
  isSaveDataEnabled,
} from './media';

test('getOptimizedImageSources maps aistudio JPEGs to responsive AVIF & WebP sets with original fallback', () => {
  const res = getOptimizedImageSources(
    '/assets/aistudio/1797288676761_232917b0.jpg'
  );
  assert.equal(
    res.avif480,
    '/assets/optimized/1797288676761_232917b0-480.avif'
  );
  assert.equal(
    res.avif800,
    '/assets/optimized/1797288676761_232917b0-800.avif'
  );
  assert.equal(
    res.avif1600,
    '/assets/optimized/1797288676761_232917b0-1600.avif'
  );
  assert.equal(
    res.webp480,
    '/assets/optimized/1797288676761_232917b0-480.webp'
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
    buildAvifSrcSet(res),
    '/assets/optimized/1797288676761_232917b0-480.avif 480w, /assets/optimized/1797288676761_232917b0-800.avif 800w, /assets/optimized/1797288676761_232917b0-1600.avif 1600w'
  );
  assert.equal(
    buildWebpSrcSet(res),
    '/assets/optimized/1797288676761_232917b0-480.webp 480w, /assets/optimized/1797288676761_232917b0-800.webp 800w, /assets/optimized/1797288676761_232917b0-1600.webp 1600w'
  );
});

test('getOptimizedImageSources passes non-aistudio paths through unchanged', () => {
  const res = getOptimizedImageSources('/assets/logo/zawaya-logo.png');
  assert.equal(res.avif480, undefined);
  assert.equal(res.webp800, undefined);
  assert.equal(res.webp1600, undefined);
  assert.equal(res.fallback, '/assets/logo/zawaya-logo.png');
  assert.equal(buildAvifSrcSet(res), undefined);
  assert.equal(buildWebpSrcSet(res), undefined);
});

test('isSaveDataEnabled respects explicit Save-Data preference only', () => {
  assert.equal(isSaveDataEnabled({ saveData: true }), true);
  assert.equal(isSaveDataEnabled({ saveData: false }), false);
  assert.equal(isSaveDataEnabled(null), false);
  assert.equal(isSaveDataEnabled(undefined), false);
});
