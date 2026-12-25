/**
 * Pure timing and easing logic for the Sector Gallery Modal Micro-Scroll Peek.
 * Kept framework-free so timing phases and distance clamping are unit-testable.
 */

export interface MicroScrollPeekConfig {
  /** Initial delay after modal opens before starting the peek (ms). */
  delayMs: number;
  /** Target downward peek distance (px). */
  peekDistancePx: number;
  /** Duration of smooth downward scroll (ms). */
  downDurationMs: number;
  /** Pause duration at the bottom of the peek (ms). */
  holdDurationMs: number;
  /** Duration of smooth return scroll back to 0 (ms). */
  upDurationMs: number;
}

export const DEFAULT_MICRO_SCROLL_PEEK_CONFIG: MicroScrollPeekConfig = {
  delayMs: 250,
  peekDistancePx: 70,
  downDurationMs: 325,
  holdDurationMs: 350,
  upDurationMs: 325,
};

/** Returns true only when the container has vertical overflow to scroll. */
export function isScrollableContainer(
  scrollHeight: number,
  clientHeight: number
): boolean {
  if (!Number.isFinite(scrollHeight) || !Number.isFinite(clientHeight)) {
    return false;
  }
  return scrollHeight - clientHeight > 1;
}

/** Clamps the requested peek distance to the container's available scroll range. */
export function resolvePeekDistance(
  scrollHeight: number,
  clientHeight: number,
  requestedDistancePx: number = DEFAULT_MICRO_SCROLL_PEEK_CONFIG.peekDistancePx
): number {
  if (!isScrollableContainer(scrollHeight, clientHeight) || requestedDistancePx <= 0) {
    return 0;
  }
  return Math.min(requestedDistancePx, Math.max(0, scrollHeight - clientHeight));
}

/** Cubic ease-in-out in [0, 1]. */
export function easeInOutCubic(t: number): number {
  const clamped = Math.min(Math.max(t, 0), 1);
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/** Total duration of the active peek motion (down + hold + up) in ms. */
export function getMicroScrollPeekTotalDuration(
  config: Pick<
    MicroScrollPeekConfig,
    'downDurationMs' | 'holdDurationMs' | 'upDurationMs'
  > = DEFAULT_MICRO_SCROLL_PEEK_CONFIG
): number {
  return config.downDurationMs + config.holdDurationMs + config.upDurationMs;
}

/**
 * Computes the scrollTop offset (px) at `elapsedMs` since the peek motion started.
 * Smoothly scrolls down -> holds -> returns cleanly to 0.
 */
export function computeMicroScrollPeekOffset(
  elapsedMs: number,
  distancePx: number,
  config: Pick<
    MicroScrollPeekConfig,
    'downDurationMs' | 'holdDurationMs' | 'upDurationMs'
  > = DEFAULT_MICRO_SCROLL_PEEK_CONFIG
): number {
  if (!Number.isFinite(elapsedMs) || !Number.isFinite(distancePx) || distancePx <= 0) {
    return 0;
  }
  if (elapsedMs <= 0) return 0;

  const { downDurationMs, holdDurationMs, upDurationMs } = config;
  const holdEnd = downDurationMs + holdDurationMs;
  const totalDuration = holdEnd + upDurationMs;

  if (elapsedMs < downDurationMs) {
    return distancePx * easeInOutCubic(elapsedMs / downDurationMs);
  }
  if (elapsedMs < holdEnd) {
    return distancePx;
  }
  if (elapsedMs < totalDuration) {
    const returnProgress = (elapsedMs - holdEnd) / upDurationMs;
    return distancePx * (1 - easeInOutCubic(returnProgress));
  }
  return 0;
}
