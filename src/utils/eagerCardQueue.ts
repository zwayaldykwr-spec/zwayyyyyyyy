import {
  shouldAutoLoadHeroVideo,
  type NetworkConnectionLike,
} from './heroVideo';

export interface SequentialPreloadController {
  start: () => void;
  markSlotBuffered: (slotIndex: number) => void;
  isSlotReleased: (slotIndex: number) => boolean;
  getActiveSlot: () => number;
  subscribe: (listener: (activeSlot: number) => void) => () => void;
}

/**
 * Determines whether idle background preloading for Cards 2-4 should run.
 * Skips background preloading when reduced motion, Save-Data, or 2G is active.
 */
export function shouldAllowIdleCardPreload(options: {
  reducedMotion: boolean;
  connection?: NetworkConnectionLike | null;
}): boolean {
  return shouldAutoLoadHeroVideo(options);
}

/**
 * Coordinates sequential background preloading across a fixed number of card slots
 * (Card 2 -> Card 3 -> Card 4) so each card finishes buffering cleanly before
 * releasing the next one, preventing bandwidth contention while Hero/Card 1 load.
 */
export function createSequentialPreloadController(
  totalSlots: number
): SequentialPreloadController {
  let activeSlot = -1;
  const listeners = new Set<(slot: number) => void>();

  const notify = () => {
    listeners.forEach((listener) => listener(activeSlot));
  };

  return {
    start() {
      if (totalSlots <= 0 || activeSlot >= 0) return;
      activeSlot = 0;
      notify();
    },
    markSlotBuffered(slotIndex: number) {
      if (slotIndex < 0 || slotIndex >= totalSlots) return;
      if (activeSlot < 0) return;
      const nextSlot = Math.min(totalSlots - 1, Math.max(activeSlot, slotIndex + 1));
      if (nextSlot !== activeSlot) {
        activeSlot = nextSlot;
        notify();
      }
    },
    isSlotReleased(slotIndex: number) {
      return activeSlot >= slotIndex;
    },
    getActiveSlot() {
      return activeSlot;
    },
    subscribe(listener: (slot: number) => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** Shared sequential preload queue specifically for Cards 2, 3, and 4 (slots 0, 1, 2). */
export const cardPreloadQueue = createSequentialPreloadController(3);
