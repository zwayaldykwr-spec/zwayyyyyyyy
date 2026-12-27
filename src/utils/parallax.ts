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

export interface InteractiveTilt {
  translateX: number;
  rotateY: number;
}

/**
 * Maps a horizontal drag distance (px) into smooth, rubber-banded 3D tilt
 * (rotateY deg) and subtle horizontal translation (translateX px).
 */
export function computeInteractiveTilt(
  deltaX: number,
  sensitivityPx = 180,
  maxTranslateX = 42,
  maxRotateY = 22
): InteractiveTilt {
  if (
    !Number.isFinite(deltaX) ||
    !Number.isFinite(sensitivityPx) ||
    sensitivityPx <= 0 ||
    !Number.isFinite(maxTranslateX) ||
    !Number.isFinite(maxRotateY)
  ) {
    return { translateX: 0, rotateY: 0 };
  }

  const normalized = Math.tanh(deltaX / sensitivityPx);
  const translateX = Number((normalized * maxTranslateX).toFixed(2));
  const rotateY = Number((normalized * maxRotateY).toFixed(2));

  return {
    translateX: Object.is(translateX, -0) ? 0 : translateX,
    rotateY: Object.is(rotateY, -0) ? 0 : rotateY,
  };
}

/**
 * Distinguishes an intentional horizontal drag from a vertical page scroll.
 */
export function shouldLockHorizontalDrag(
  deltaX: number,
  deltaY: number,
  thresholdPx = 6
): boolean {
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return false;
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  return absX >= thresholdPx && absX > absY * 1.15;
}

