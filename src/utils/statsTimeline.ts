/**
 * Pure scroll-progress and easing utilities for the Open Canvas Statistics Timeline.
 * Kept framework-free so math can be deterministically unit tested.
 */

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/**
 * Computes normalized 0..1 scroll progress as the timeline container travels
 * through the viewport.
 *
 * Progress begins (0) when the container's top crosses the lower activation line
 * (~75% down the viewport) and completes (1) when the container's bottom reaches
 * the upper-middle viewport (~55% down the viewport).
 */
export function computeTimelineScrollProgress(
  containerTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  if (!Number.isFinite(containerTop) || !Number.isFinite(containerHeight) || !Number.isFinite(viewportHeight)) {
    return 0;
  }
  if (containerHeight <= 0 || viewportHeight <= 0) {
    return 1;
  }

  const startY = viewportHeight * 0.72;
  const endY = viewportHeight * 0.52 - containerHeight;
  const travel = startY - endY;

  if (travel <= 0) {
    return containerTop <= startY ? 1 : 0;
  }

  return clamp01((startY - containerTop) / travel);
}

/**
 * Maps an overall 0..1 timeline scroll progress onto an individual curved
 * connector segment [0..totalSegments-1], with slight overlap so sequential
 * curved paths feel fluid and continuous while scrolling.
 */
export function computeSegmentProgress(
  overallProgress: number,
  segmentIndex: number,
  totalSegments: number
): number {
  if (totalSegments <= 0) return 1;
  if (segmentIndex < 0) return 1;
  if (segmentIndex >= totalSegments) return 0;

  const clampedOverall = clamp01(overallProgress);
  if (clampedOverall === 0) return 0;
  if (clampedOverall === 1) return 1;

  const span = 1 / totalSegments;
  // Mild overlap (15% of a span) so the next curve starts awakening just as the previous finishes
  const overlap = span * 0.15;
  const segStart = Math.max(0, segmentIndex * span - overlap * 0.5);
  const segEnd = Math.min(1, (segmentIndex + 1) * span + overlap * 0.5);
  const segWidth = segEnd - segStart;

  if (segWidth <= 0) return clampedOverall >= segStart ? 1 : 0;
  return clamp01((clampedOverall - segStart) / segWidth);
}

/**
 * Computes the displayed integer counter value for a normalized 0..1 animation
 * progress using cubic ease-out deceleration.
 */
export function computeCountUpValue(target: number, progress: number): number {
  if (!Number.isFinite(target) || target <= 0) return 0;
  const t = clamp01(progress);
  const eased = 1 - Math.pow(1 - t, 3);
  return Math.round(eased * target);
}
