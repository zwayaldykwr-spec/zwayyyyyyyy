/**
 * Pure scroll-parallax calculation helpers for cinematic depth layers.
 */

/**
 * Computes a clamped normalized scroll progress in [-1, 1] relative to the
 * vertical center of the viewport:
 *  -1 when the section center is one viewport height below center,
 *   0 when the section center aligns with viewport center,
 *  +1 when the section center is one viewport height above center.
 */
export function computeParallaxProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number
): number {
  if (
    !Number.isFinite(rectTop) ||
    !Number.isFinite(rectHeight) ||
    !Number.isFinite(viewportHeight) ||
    viewportHeight <= 0
  ) {
    return 0;
  }

  const sectionCenter = rectTop + rectHeight * 0.5;
  const viewportCenter = viewportHeight * 0.5;
  const raw = (viewportCenter - sectionCenter) / viewportHeight;

  if (raw <= -1) return -1;
  if (raw >= 1) return 1;
  return raw;
}

/**
 * Maps section geometry into a subtle vertical parallax pixel offset.
 */
export function computeParallaxOffset(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
  maxShiftPx: number
): number {
  if (!Number.isFinite(maxShiftPx) || maxShiftPx === 0) return 0;
  const progress = computeParallaxProgress(rectTop, rectHeight, viewportHeight);
  return Number((progress * maxShiftPx).toFixed(2));
}
