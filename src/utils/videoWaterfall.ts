export const VIDEO_WATERFALL_ORDER = [
  'hero',
  'about-main',
  'card-1',
  'card-2',
  'card-3',
  'card-4',
] as const;

export type WaterfallVideoId = (typeof VIDEO_WATERFALL_ORDER)[number];

export const VIDEO_WATERFALL_PRIORITY: Record<WaterfallVideoId, number> = {
  hero: 0,
  'about-main': 1,
  'card-1': 2,
  'card-2': 3,
  'card-3': 4,
  'card-4': 5,
};

export const TOTAL_WATERFALL_VIDEOS = VIDEO_WATERFALL_ORDER.length;
export const MAX_WATERFALL_PRIORITY = TOTAL_WATERFALL_VIDEOS - 1;

/**
 * Computes the preload mode for a video in the waterfall queue.
 * - Priority 0 (Hero) is always "auto".
 * - Subsequent videos stay "none" until either the waterfall unlocks their priority
 *   or fast scrolling promotes them directly to "auto".
 */
export function resolveVideoPreload(
  priority: number,
  unlockedPriority: number,
  isPromoted: boolean
): 'auto' | 'none' {
  if (priority <= 0 || priority <= unlockedPriority || isPromoted) {
    return 'auto';
  }
  return 'none';
}

/**
 * Advances the waterfall strictly one step at a time without skipping or regressing.
 */
export function computeNextUnlockedPriority(
  currentUnlocked: number,
  completedPriority: number,
  maxPriority: number = MAX_WATERFALL_PRIORITY
): number {
  if (completedPriority < 0 || currentUnlocked >= maxPriority) {
    return Math.min(currentUnlocked, maxPriority);
  }
  // Only advance when the currently active frontier priority completes (or earlier)
  if (completedPriority === currentUnlocked) {
    return Math.min(maxPriority, currentUnlocked + 1);
  }
  return currentUnlocked;
}
