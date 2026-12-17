import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
import {
  cardPreloadQueue,
  shouldAllowIdleCardPreload,
} from '../utils/eagerCardQueue';
import {
  isVideoActivelyPlaying,
  shouldHideVideoOnPause,
  type NetworkConnectionLike,
} from '../utils/heroVideo';
import { HERO_READY_EVENT, isHeroVideoAlreadyReady } from '../utils/media';

interface EagerCardVideoProps {
  asset: VideoAsset;
  lang: Language;
  /** Sequential preload slot for Cards 2, 3, and 4 (0, 1, 2) */
  queueIndex: number;
  className?: string;
}

function getNetworkConnection(): NetworkConnectionLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkConnectionLike })
    .connection;
}

/**
 * Early-buffering animated video player dedicated to Cards 2, 3, and 4:
 * - Preloads well ahead of scroll via IntersectionObserver (rootMargin: "1000px 0px")
 *   AND via sequential idle background preloading (Card 2 -> Card 3 -> Card 4) once
 *   the Hero video is ready and the browser is idle (requestIdleCallback).
 * - Uses preload="auto" + single video.load() once triggered so full frames are buffered
 *   before the card reaches the viewport.
 * - Keeps playback strictly viewport-scoped (rootMargin: "200px 0px") to call play()
 *   cleanly on entry and pause() immediately off-screen, with GPU acceleration
 *   (.zawaya-video-gpu: translateZ(0) + backface-visibility: hidden) and Poster fallback.
 */
export function EagerCardVideo({
  asset,
  lang,
  queueIndex,
  className = '',
}: EagerCardVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasLoadedSourceRef = useRef(false);
  const hasMarkedBufferedRef = useRef(false);
  const isPlayZoneRef = useRef(false);

  const [hasError, setHasError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [shouldPreload, setShouldPreload] = useState(() =>
    cardPreloadQueue.isSlotReleased(queueIndex)
  );
  const [isInPlayZone, setIsInPlayZone] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [posterSrc, setPosterSrc] = useState(asset.poster);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', updatePreference);
      return () => mediaQuery.removeEventListener('change', updatePreference);
    }
    mediaQuery.addListener(updatePreference);
    return () => mediaQuery.removeListener(updatePreference);
  }, []);

  // Synchronous muted & inline attributes for Chrome & iOS Safari
  const attachVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    if (!node) return;
    node.defaultMuted = true;
    node.muted = true;
    node.playsInline = true;
    node.controls = false;
    node.setAttribute('muted', '');
    node.setAttribute('playsinline', '');
    node.setAttribute('webkit-playsinline', '');
    node.setAttribute('x5-playsinline', '');
    node.setAttribute('disablepictureinpicture', '');
    node.setAttribute('disableremoteplayback', '');
  }, []);

  const notifySlotBuffered = useCallback(() => {
    if (hasMarkedBufferedRef.current) return;
    hasMarkedBufferedRef.current = true;
    cardPreloadQueue.markSlotBuffered(queueIndex);
  }, [queueIndex]);

  const safePlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (
      !videoEl ||
      hasError ||
      reducedMotion ||
      !isPlayZoneRef.current ||
      (typeof document !== 'undefined' && document.visibilityState === 'hidden')
    ) {
      return;
    }

    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.controls = false;

    if (isVideoActivelyPlaying(videoEl)) {
      setIsVideoReady(true);
      return;
    }

    try {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (
              videoRef.current &&
              isPlayZoneRef.current &&
              isVideoActivelyPlaying(videoRef.current)
            ) {
              setIsVideoReady(true);
            }
          })
          .catch(() => {
            // Silently keep Poster visible if autoplay is deferred
          });
      }
    } catch {
      // Silently handle synchronous playback restrictions
    }
  }, [hasError, reducedMotion]);

  // 1) Sequential idle background preloading (Card 2 -> Card 3 -> Card 4)
  // Triggered once Hero has signaled ready and the browser reaches idle via requestIdleCallback.
  useEffect(() => {
    if (
      !shouldAllowIdleCardPreload({
        reducedMotion,
        connection: getNetworkConnection(),
      })
    ) {
      return;
    }

    const unsubscribe = cardPreloadQueue.subscribe((activeSlot) => {
      if (activeSlot >= queueIndex) {
        setShouldPreload(true);
      }
    });

    if (cardPreloadQueue.isSlotReleased(queueIndex)) {
      setShouldPreload(true);
    }

    // Slot 0 (Card 2) kicks off the sequential idle queue once Hero is ready
    if (queueIndex !== 0) {
      return unsubscribe;
    }

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    const scheduleQueueStart = () => {
      const win = window as Window & {
        requestIdleCallback?: (
          cb: () => void,
          opts?: { timeout: number }
        ) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(
          () => {
            cardPreloadQueue.start();
          },
          { timeout: 1200 }
        );
      } else {
        timeoutHandle = globalThis.setTimeout(() => {
          cardPreloadQueue.start();
        }, 400);
      }
    };

    if (isHeroVideoAlreadyReady()) {
      scheduleQueueStart();
    } else {
      window.addEventListener(HERO_READY_EVENT, scheduleQueueStart, {
        once: true,
      });
    }

    return () => {
      unsubscribe();
      window.removeEventListener(HERO_READY_EVENT, scheduleQueueStart);
      const win = window as Window & {
        cancelIdleCallback?: (id: number) => void;
      };
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        globalThis.clearTimeout(timeoutHandle);
      }
    };
  }, [queueIndex, reducedMotion]);

  // 2) Early Preload IntersectionObserver (rootMargin: "1000px 0px")
  // Immediately begins buffering with preload="auto" when user scrolls within 1000px.
  useEffect(() => {
    if (shouldPreload) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldPreload(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setShouldPreload(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '1000px 0px', threshold: 0.01 }
    );

    preloadObserver.observe(node);
    return () => preloadObserver.disconnect();
  }, [shouldPreload]);

  // 3) Viewport Playback IntersectionObserver (rootMargin: "200px 0px")
  // Plays cleanly when entering the viewport and immediately pauses when off-screen.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isPlayZoneRef.current = true;
      setIsInPlayZone(true);
      return;
    }

    const playObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        isPlayZoneRef.current = intersecting;
        setIsInPlayZone(intersecting);

        if (intersecting) {
          setShouldPreload(true);
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );

    playObserver.observe(node);
    return () => playObserver.disconnect();
  }, []);

  // Load video once when preloading triggers, and safety-advance queue if network is slow
  useEffect(() => {
    if (!shouldPreload || hasError || reducedMotion) return;

    const videoEl = videoRef.current;
    if (videoEl && !hasLoadedSourceRef.current) {
      hasLoadedSourceRef.current = true;
      videoEl.load();
    }

    const safetyAdvance = globalThis.setTimeout(() => {
      notifySlotBuffered();
    }, 3000);

    return () => globalThis.clearTimeout(safetyAdvance);
  }, [shouldPreload, hasError, reducedMotion, notifySlotBuffered]);

  // Trigger clean play/pause whenever viewport visibility changes
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || reducedMotion || !shouldPreload) return;

    if (isInPlayZone) {
      safePlay();
    } else if (!videoEl.paused) {
      videoEl.pause();
    }
  }, [hasError, reducedMotion, shouldPreload, isInPlayZone, safePlay]);

  // Pause when browser tab is hidden and resume if card is in play zone
  useEffect(() => {
    if (!shouldPreload || hasError || reducedMotion) return;

    const handleVisibilityChange = () => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      if (document.visibilityState === 'hidden') {
        if (!videoEl.paused) videoEl.pause();
      } else if (isPlayZoneRef.current) {
        safePlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [shouldPreload, hasError, reducedMotion, safePlay]);

  const handleVideoDataReady = useCallback(() => {
    notifySlotBuffered();
    const videoEl = videoRef.current;
    if (!videoEl || !isPlayZoneRef.current) return;
    if (isVideoActivelyPlaying(videoEl)) {
      setIsVideoReady(true);
      return;
    }
    safePlay();
  }, [notifySlotBuffered, safePlay]);

  const handleVideoPlaying = useCallback(() => {
    notifySlotBuffered();
    const videoEl = videoRef.current;
    if (videoEl && !videoEl.paused && isPlayZoneRef.current) {
      setIsVideoReady(true);
    }
  }, [notifySlotBuffered]);

  const handleTimeUpdate = useCallback(() => {
    if (isVideoReady || !isPlayZoneRef.current) return;
    const videoEl = videoRef.current;
    if (videoEl && isVideoActivelyPlaying(videoEl)) {
      setIsVideoReady(true);
    }
  }, [isVideoReady]);

  const handleVideoPause = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl && shouldHideVideoOnPause(videoEl)) {
      setIsVideoReady(false);
    }
  }, []);

  const handleVideoError = useCallback(() => {
    setHasError(true);
    notifySlotBuffered();
  }, [notifySlotBuffered]);

  return (
    <div
      ref={containerRef}
      data-eager-card-slot={queueIndex}
      data-smart-video-state={
        hasError || reducedMotion
          ? 'poster'
          : isVideoReady
            ? 'playing'
            : isInPlayZone
              ? 'loading'
              : shouldPreload
                ? 'preloaded'
                : 'idle'
      }
      className="zawaya-video-gpu relative w-full h-full overflow-hidden bg-[#202A29] pointer-events-none select-none"
    >
      {/* Always-present Poster Layer (WebP primary + JPEG fallback) */}
      <picture className="block w-full h-full">
        {asset.posterWebp && (
          <source srcSet={asset.posterWebp} type="image/webp" />
        )}
        <img
          src={posterSrc}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => {
            if (posterSrc !== asset.fallbackImage) {
              setPosterSrc(asset.fallbackImage);
            }
          }}
          className={`w-full h-full object-cover ${className}`}
        />
      </picture>

      {/* Untouched Original MP4 Video: buffers early via 1000px observer / idle queue, plays on entry */}
      {!hasError && !reducedMotion && (
        <video
          ref={attachVideoRef}
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload={shouldPreload ? 'auto' : 'none'}
          poster={posterSrc}
          tabIndex={-1}
          aria-hidden="true"
          onLoadedData={handleVideoDataReady}
          onCanPlay={handleVideoDataReady}
          onCanPlayThrough={notifySlotBuffered}
          onPlaying={handleVideoPlaying}
          onTimeUpdate={handleTimeUpdate}
          onPause={handleVideoPause}
          onError={handleVideoError}
          className={`zawaya-bg-video absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-opacity duration-500 ${
            isVideoReady ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        >
          {shouldPreload && (
            <source
              src={asset.src}
              type="video/mp4"
              onError={handleVideoError}
            />
          )}
        </video>
      )}
    </div>
  );
}
