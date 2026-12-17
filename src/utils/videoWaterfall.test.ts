import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_WATERFALL_PRIORITY,
  VIDEO_WATERFALL_PRIORITY,
  computeNextUnlockedPriority,
  resolveVideoPreload,
} from './videoWaterfall';

test('VIDEO_WATERFALL_PRIORITY defines strict 0..5 order from Hero through Card 4', () => {
  assert.equal(VIDEO_WATERFALL_PRIORITY.hero, 0);
  assert.equal(VIDEO_WATERFALL_PRIORITY['about-main'], 1);
  assert.equal(VIDEO_WATERFALL_PRIORITY['card-1'], 2);
  assert.equal(VIDEO_WATERFALL_PRIORITY['card-2'], 3);
  assert.equal(VIDEO_WATERFALL_PRIORITY['card-3'], 4);
  assert.equal(VIDEO_WATERFALL_PRIORITY['card-4'], 5);
  assert.equal(MAX_WATERFALL_PRIORITY, 5);
});

test('resolveVideoPreload enforces preload="auto" for Hero, unlocked priorities, and scroll-promoted cards', () => {
  // Initial state: only Hero (0) is auto
  assert.equal(resolveVideoPreload(0, 0, false), 'auto');
  assert.equal(resolveVideoPreload(1, 0, false), 'none');
  assert.equal(resolveVideoPreload(2, 0, false), 'none');
  assert.equal(resolveVideoPreload(5, 0, false), 'none');

  // After Hero unlocks Priority 1 (About Us)
  assert.equal(resolveVideoPreload(1, 1, false), 'auto');
  assert.equal(resolveVideoPreload(2, 1, false), 'none');

  // Fast-scroll promotion overrides queue immediately
  assert.equal(resolveVideoPreload(4, 1, true), 'auto');
  assert.equal(resolveVideoPreload(5, 0, true), 'auto');
});

test('computeNextUnlockedPriority advances strictly sequentially 0 -> 1 -> 2 -> 3 -> 4 -> 5', () => {
  let unlocked = 0;
  // Out-of-order completion (e.g. a fast-scrolled card 4 finishing early) must not skip card 1
  assert.equal(computeNextUnlockedPriority(unlocked, 4), 0);

  // Sequential progression
  unlocked = computeNextUnlockedPriority(unlocked, 0);
  assert.equal(unlocked, 1);
  unlocked = computeNextUnlockedPriority(unlocked, 1);
  assert.equal(unlocked, 2);
  unlocked = computeNextUnlockedPriority(unlocked, 2);
  assert.equal(unlocked, 3);
  unlocked = computeNextUnlockedPriority(unlocked, 3);
  assert.equal(unlocked, 4);
  unlocked = computeNextUnlockedPriority(unlocked, 4);
  assert.equal(unlocked, 5);

  // Clamped at final priority 5
  assert.equal(computeNextUnlockedPriority(unlocked, 5), 5);
});
