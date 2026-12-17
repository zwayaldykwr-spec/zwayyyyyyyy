import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  MAX_WATERFALL_PRIORITY,
  computeNextUnlockedPriority,
  resolveVideoPreload,
} from '../utils/videoWaterfall';

interface VideoWaterfallContextValue {
  unlockedPriority: number;
  promotedIds: ReadonlySet<string>;
  markPriorityReady: (priority: number) => void;
  markHeroLoadedData: () => void;
  promoteVideo: (videoId: string) => void;
  tryClaimInitialLoad: (videoId: string) => boolean;
}

const VideoWaterfallContext = createContext<VideoWaterfallContextValue | null>(
  null
);

const HERO_LOADED_DATA_DELAY_MS = 300;
const HERO_SLOW_NETWORK_TIMEOUT_MS = 2500;
const CARD_SLOW_NETWORK_TIMEOUT_MS = 2000;

/**
 * Global sequential video waterfall controller:
 * Priority 0 (Hero) -> 1 (About Us) -> 2 (Card 1) -> 3 (Card 2) -> 4 (Card 3) -> 5 (Card 4).
 * - Unlocks Priority 1 when Hero fires onCanPlayThrough (or onLoadedData + 300ms fallback).
 * - Unlocks each subsequent card on onCanPlay / onCanPlayThrough (or 2s slow-network timeout).
 * - Tracks started loads in a ref Set so video.load() is never called repeatedly.
 * - Supports instant scroll promotion for fast scrollers.
 */
export function VideoWaterfallProvider({ children }: { children: ReactNode }) {
  const [unlockedPriority, setUnlockedPriority] = useState(0);
  const [promotedIds, setPromotedIds] = useState<Set<string>>(() => new Set());

  // Tracks every video ID that has already initiated loading — prevents repeated video.load() loops
  const loadedIdsRef = useRef<Set<string>>(new Set(['hero']));
  const completedPrioritiesRef = useRef<Set<number>>(new Set());
  const heroLoadedDataTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const markPriorityReady = useCallback((priority: number) => {
    if (completedPrioritiesRef.current.has(priority)) return;
    completedPrioritiesRef.current.add(priority);

    if (priority === 0 && heroLoadedDataTimerRef.current !== null) {
      globalThis.clearTimeout(heroLoadedDataTimerRef.current);
      heroLoadedDataTimerRef.current = null;
    }

    setUnlockedPriority((current) =>
      computeNextUnlockedPriority(current, priority, MAX_WATERFALL_PRIORITY)
    );
  }, []);

  const markHeroLoadedData = useCallback(() => {
    if (
      completedPrioritiesRef.current.has(0) ||
      heroLoadedDataTimerRef.current !== null
    ) {
      return;
    }
    heroLoadedDataTimerRef.current = globalThis.setTimeout(() => {
      heroLoadedDataTimerRef.current = null;
      markPriorityReady(0);
    }, HERO_LOADED_DATA_DELAY_MS);
  }, [markPriorityReady]);

  const promoteVideo = useCallback((videoId: string) => {
    setPromotedIds((prev) => {
      if (prev.has(videoId)) return prev;
      const next = new Set(prev);
      next.add(videoId);
      return next;
    });
  }, []);

  /**
   * Returns true ONLY the very first time a video ID claims initial load,
   * guaranteeing video.load() can never run more than once for any video.
   */
  const tryClaimInitialLoad = useCallback((videoId: string): boolean => {
    if (loadedIdsRef.current.has(videoId)) {
      return false;
    }
    loadedIdsRef.current.add(videoId);
    return true;
  }, []);

  // Slow-network safety timer for whichever frontier priority is currently active:
  // Hero (0) -> 2.5s safety fallback; Cards (1..4) -> 2s timeout so slow internet never stalls the queue.
  useEffect(() => {
    if (unlockedPriority >= MAX_WATERFALL_PRIORITY) return;

    // If the newly unlocked priority already finished earlier (e.g. via fast-scroll promotion), advance cleanly
    if (completedPrioritiesRef.current.has(unlockedPriority)) {
      setUnlockedPriority((current) =>
        computeNextUnlockedPriority(
          current,
          unlockedPriority,
          MAX_WATERFALL_PRIORITY
        )
      );
      return;
    }

    const timeoutMs =
      unlockedPriority === 0
        ? HERO_SLOW_NETWORK_TIMEOUT_MS
        : CARD_SLOW_NETWORK_TIMEOUT_MS;

    const timer = globalThis.setTimeout(() => {
      markPriorityReady(unlockedPriority);
    }, timeoutMs);

    return () => globalThis.clearTimeout(timer);
  }, [unlockedPriority, markPriorityReady]);

  useEffect(() => {
    return () => {
      if (heroLoadedDataTimerRef.current !== null) {
        globalThis.clearTimeout(heroLoadedDataTimerRef.current);
      }
    };
  }, []);

  const value = useMemo<VideoWaterfallContextValue>(
    () => ({
      unlockedPriority,
      promotedIds,
      markPriorityReady,
      markHeroLoadedData,
      promoteVideo,
      tryClaimInitialLoad,
    }),
    [
      unlockedPriority,
      promotedIds,
      markPriorityReady,
      markHeroLoadedData,
      promoteVideo,
      tryClaimInitialLoad,
    ]
  );

  return (
    <VideoWaterfallContext.Provider value={value}>
      {children}
    </VideoWaterfallContext.Provider>
  );
}

export function useVideoWaterfall(videoId: string, priority: number) {
  const ctx = useContext(VideoWaterfallContext);

  // Graceful standalone fallback if rendered outside provider
  const fallbackLoadedRef = useRef<Set<string>>(new Set());

  const unlockedPriority = ctx ? ctx.unlockedPriority : MAX_WATERFALL_PRIORITY;
  const isPromoted = ctx ? ctx.promotedIds.has(videoId) : false;
  const preloadMode = resolveVideoPreload(
    priority,
    unlockedPriority,
    isPromoted
  );
  const isUnlocked = preloadMode === 'auto';

  const onCanPlay = useCallback(() => {
    if (priority > 0) {
      ctx?.markPriorityReady(priority);
    }
  }, [ctx, priority]);

  const onCanPlayThrough = useCallback(() => {
    ctx?.markPriorityReady(priority);
  }, [ctx, priority]);

  const onLoadedData = useCallback(() => {
    if (priority === 0) {
      ctx?.markHeroLoadedData();
    }
  }, [ctx, priority]);

  const promote = useCallback(() => {
    ctx?.promoteVideo(videoId);
  }, [ctx, videoId]);

  const claimInitialLoad = useCallback(() => {
    if (ctx) {
      return ctx.tryClaimInitialLoad(videoId);
    }
    if (fallbackLoadedRef.current.has(videoId)) return false;
    fallbackLoadedRef.current.add(videoId);
    return true;
  }, [ctx, videoId]);

  return {
    preloadMode,
    isUnlocked,
    isPromoted,
    unlockedPriority,
    onCanPlay,
    onCanPlayThrough,
    onLoadedData,
    promote,
    claimInitialLoad,
  };
}
