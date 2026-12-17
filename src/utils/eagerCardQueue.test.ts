import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSequentialPreloadController,
  shouldAllowIdleCardPreload,
} from './eagerCardQueue';

test('createSequentialPreloadController releases slots 0 -> 1 -> 2 sequentially', () => {
  const queue = createSequentialPreloadController(3);
  const events: number[] = [];
  const unsubscribe = queue.subscribe((slot) => events.push(slot));

  assert.equal(queue.getActiveSlot(), -1);
  assert.equal(queue.isSlotReleased(0), false);
  assert.equal(queue.isSlotReleased(1), false);
  assert.equal(queue.isSlotReleased(2), false);

  queue.start();
  assert.equal(queue.getActiveSlot(), 0);
  assert.equal(queue.isSlotReleased(0), true);
  assert.equal(queue.isSlotReleased(1), false);

  // Calling start() again is idempotent
  queue.start();
  assert.deepEqual(events, [0]);

  // Card 2 buffered -> releases Card 3
  queue.markSlotBuffered(0);
  assert.equal(queue.getActiveSlot(), 1);
  assert.equal(queue.isSlotReleased(1), true);
  assert.equal(queue.isSlotReleased(2), false);

  // Card 3 buffered -> releases Card 4
  queue.markSlotBuffered(1);
  assert.equal(queue.getActiveSlot(), 2);
  assert.equal(queue.isSlotReleased(2), true);

  // Card 4 buffered -> stays clamped at final slot without duplicate events
  queue.markSlotBuffered(2);
  assert.equal(queue.getActiveSlot(), 2);
  assert.deepEqual(events, [0, 1, 2]);

  unsubscribe();
});

test('shouldAllowIdleCardPreload honors reduced motion, saveData, and 2g', () => {
  assert.equal(shouldAllowIdleCardPreload({ reducedMotion: false, connection: { effectiveType: '4g' } }), true);
  assert.equal(shouldAllowIdleCardPreload({ reducedMotion: false, connection: undefined }), true);
  assert.equal(shouldAllowIdleCardPreload({ reducedMotion: true }), false);
  assert.equal(shouldAllowIdleCardPreload({ reducedMotion: false, connection: { saveData: true } }), false);
  assert.equal(shouldAllowIdleCardPreload({ reducedMotion: false, connection: { effectiveType: '2g' } }), false);
});
