export interface NetworkConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export type HeroVideoPlaybackState =
  | 'poster'
  | 'loading'
  | 'playing'
  | 'fallback';

export type PlayErrorCategory = 'autoplay-blocked' | 'aborted' | 'other';

export interface VideoPlaybackSnapshot {
  paused: boolean;
  ended: boolean;
  readyState: number;
  currentTime: number;
}

const VERY_SLOW_CONNECTION_TYPES = new Set(['slow-2g', '2g']);

/**
 * Decides whether the Hero background video should be fetched and auto-played.
 * - Honors prefers-reduced-motion (stays on Poster).
 * - Honors explicit Save-Data or extremely slow 2G connections so Hero content
 *   and Poster stay instant without downloading a large MP4 unnecessarily.
 * - Defaults to true when Network Information API is unavailable (e.g. iOS Safari).
 */
export function shouldAutoLoadHeroVideo(options: {
  reducedMotion: boolean;
  connection?: NetworkConnectionLike | null;
}): boolean {
  if (options.reducedMotion) return false;
  if (options.connection?.saveData) return false;
  const effectiveType = options.connection?.effectiveType?.toLowerCase();
  if (effectiveType && VERY_SLOW_CONNECTION_TYPES.has(effectiveType)) {
    return false;
  }
  return true;
}

/**
 * Classifies errors returned by HTMLMediaElement.play() promises so iOS Safari
 * autoplay rejections fall back cleanly to the Poster without errors or loops.
 */
export function classifyPlayError(error: unknown): PlayErrorCategory {
  if (!error || typeof error !== 'object') return 'other';
  const name = 'name' in error ? String((error as { name?: unknown }).name) : '';
  if (name === 'NotAllowedError') return 'autoplay-blocked';
  if (name === 'AbortError') return 'aborted';
  return 'other';
}

/**
 * Returns true only when the <video> has decoded frame data and is actively
 * playing (never while paused or waiting for initial metadata).
 */
export function isVideoActivelyPlaying(video: VideoPlaybackSnapshot): boolean {
  return !video.paused && !video.ended && video.readyState >= 2;
}

/**
 * Returns true when an unexpected pause (e.g., iOS Safari Low Power Mode or
 * OS background suspension) should immediately hide the <video> layer back
 * behind the Poster so Safari's native centered play icon never becomes visible.
 */
export function shouldHideVideoOnPause(video: {
  paused: boolean;
  ended: boolean;
}): boolean {
  return video.paused && !video.ended;
}
