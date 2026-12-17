import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyPlayError,
  isVideoActivelyPlaying,
  shouldAutoLoadHeroVideo,
  shouldHideVideoOnPause,
} from './heroVideo';

test('shouldAutoLoadHeroVideo allows normal and unknown (iOS Safari) connections', () => {
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: false, connection: undefined }), true);
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: false, connection: null }), true);
  assert.equal(
    shouldAutoLoadHeroVideo({ reducedMotion: false, connection: { effectiveType: '4g', saveData: false } }),
    true
  );
  assert.equal(
    shouldAutoLoadHeroVideo({ reducedMotion: false, connection: { effectiveType: '3g' } }),
    true
  );
});

test('shouldAutoLoadHeroVideo stays on poster for reduced motion, saveData, or 2g/slow-2g', () => {
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: true, connection: { effectiveType: '4g' } }), false);
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: false, connection: { saveData: true } }), false);
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: false, connection: { effectiveType: '2g' } }), false);
  assert.equal(shouldAutoLoadHeroVideo({ reducedMotion: false, connection: { effectiveType: 'slow-2g' } }), false);
});

test('classifyPlayError distinguishes autoplay-blocked, aborted, and other errors', () => {
  const notAllowed = new Error('Playback blocked');
  notAllowed.name = 'NotAllowedError';
  assert.equal(classifyPlayError(notAllowed), 'autoplay-blocked');

  const aborted = new Error('Interrupted');
  aborted.name = 'AbortError';
  assert.equal(classifyPlayError(aborted), 'aborted');

  assert.equal(classifyPlayError(new Error('Network error')), 'other');
  assert.equal(classifyPlayError(null), 'other');
});

test('isVideoActivelyPlaying requires non-paused, non-ended, and readyState >= 2', () => {
  assert.equal(
    isVideoActivelyPlaying({ paused: false, ended: false, readyState: 2, currentTime: 0 }),
    true
  );
  assert.equal(
    isVideoActivelyPlaying({ paused: false, ended: false, readyState: 4, currentTime: 1.2 }),
    true
  );
  assert.equal(
    isVideoActivelyPlaying({ paused: true, ended: false, readyState: 4, currentTime: 1.2 }),
    false
  );
  assert.equal(
    isVideoActivelyPlaying({ paused: false, ended: false, readyState: 1, currentTime: 0 }),
    false
  );
  assert.equal(
    isVideoActivelyPlaying({ paused: false, ended: true, readyState: 4, currentTime: 14.5 }),
    false
  );
});

test('shouldHideVideoOnPause hides video on unexpected pause but not natural loop end', () => {
  assert.equal(shouldHideVideoOnPause({ paused: true, ended: false }), true);
  assert.equal(shouldHideVideoOnPause({ paused: true, ended: true }), false);
  assert.equal(shouldHideVideoOnPause({ paused: false, ended: false }), false);
});
