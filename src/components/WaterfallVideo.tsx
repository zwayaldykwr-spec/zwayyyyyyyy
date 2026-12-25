import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
import { getImagePlaceholder } from '../data/imagePlaceholders';
import { useVideoWaterfall } from '../context/VideoWaterfallContext';

interface WaterfallVideoProps {
  id: string;
  priority: number;
  asset: VideoAsset;
  lang: Language;
  className?: string;
  bgClassName?: string;
  eagerPreload?: boolean;
  fadeInOnCanPlay?: boolean;
}

/**
 * Unified, always-visible video component powered by the strict 0 -> 5 Video Waterfall:
 * - Always renders <video> at opacity: 1 with src attached cleanly (never hidden behind opacity: 0).
 * - Always renders a matching background color + instant 0ms LQIP + full-bleed AVIF/WebP Poster
 *   behind <video> (without duplicating a heavy poster.jpg download on <video>) so frames look
 *   complete immediately even on extremely slow internet connections.
 * - Uses useVideoWaterfall for strict sequential preloading (Hero -> About Us -> Card 1..4)
 *   and never calls video.load() more than once per video ID.
 * - Uses a single IntersectionObserver (rootMargin: "300px 0px") to instantly promote fast-scrolled
 *   cards to preload="auto", play cleanly in view, and pause immediately off-screen.
 */
export function WaterfallVideo({
  id,
  priority,
  asset,
  lang,
  className = '',
  bgClassName = 'bg-[#202A29]',
  eagerPreload = false,
  fadeInOnCanPlay = false,
}: WaterfallVideoProps) {
  const isHero = priority === 0;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isInViewportRef = useRef(isHero);

  const [hasError, setHasError] = useState(false);
  const [isCanPlayReady, setIsCanPlayReady] = useState(!fadeInOnCanPlay);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isInViewport, setIsInViewport] = useState(isHero);
  const [posterSrc, setPosterSrc] = useState(asset.poster);
  const lqipPlaceholder = getImagePlaceholder(asset.poster);

  const {
    preloadMode,
    isUnlocked,
    unlockedPriority,
    onCanPlay,
    onCanPlayThrough,
    onLoadedData,
    promote,
    claimInitialLoad,
  } = useVideoWaterfall(id, priority);

  const effectivePreloadMode = eagerPreload ? 'auto' : preloadMode;
  const effectiveUnlocked = eagerPreload || isUnlocked;

  const unlockedPriorityRef = useRef(unlockedPriority);
  unlockedPriorityRef.current = unlockedPriority;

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

  // Synchronous muted & inline attributes on DOM creation (prevents React muted quirk on iOS Safari)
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

  const safePlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (
      !videoEl ||
      hasError ||
      reducedMotion ||
      !isInViewportRef.current ||
      (typeof document !== 'undefined' && document.visibilityState === 'hidden')
    ) {
      return;
    }

    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.controls = false;

    if (!videoEl.paused && !videoEl.ended) {
      return;
    }

    try {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Silently handled if browser policy defers autoplay
        });
      }
    } catch {
      // Silently handled
    }
  }, [hasError, reducedMotion]);

  // Hero plays immediately on mount without waiting for any card below it
  useEffect(() => {
    if (!isHero || hasError || reducedMotion) return;
    safePlay();
  }, [isHero, hasError, reducedMotion, safePlay]);

  // Single IntersectionObserver (rootMargin: "300px 0px"):
  // - Fast scrollers entering a card early immediately promote it to preload="auto" and call play()
  // - Leaving viewport immediately pauses to free GPU/decoder memory on Chrome mobile
  // - Re-entering viewport calls play() cleanly again
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isInViewportRef.current = true;
      setIsInViewport(true);
      if (!isHero) promote();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        isInViewportRef.current = intersecting;
        setIsInViewport(intersecting);

        if (intersecting) {
          if (!isHero) {
            // Keep 100% of initial connection bandwidth dedicated to Hero at y=0
            // until Hero finishes buffering or the visitor starts scrolling.
            const hasScrolled =
              typeof window !== 'undefined' && window.scrollY > 40;
            if (eagerPreload || unlockedPriorityRef.current >= 1 || hasScrolled) {
              promote();
            }
          }
          if (isHero || eagerPreload || unlockedPriorityRef.current >= priority) {
            safePlay();
          }
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { rootMargin: '300px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isHero, eagerPreload, priority, promote, safePlay]);

  // When waterfall unlocks (or scroll promotes) a card to preload="auto", initiate buffering
  // strictly ONCE via claimInitialLoad() — never calling video.load() repeatedly.
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || reducedMotion || !effectiveUnlocked) return;

    if (videoEl.readyState >= 3) {
      setIsCanPlayReady(true);
    }

    if (videoEl.readyState === 0 && claimInitialLoad()) {
      videoEl.load();
    }

    if (isInViewport) {
      safePlay();
    } else if (!videoEl.paused) {
      videoEl.pause();
    }
  }, [
    hasError,
    reducedMotion,
    effectiveUnlocked,
    isInViewport,
    claimInitialLoad,
    safePlay,
  ]);

  // Pause when browser tab goes hidden and resume cleanly when returning to visible cards
  useEffect(() => {
    if (hasError || reducedMotion) return;

    const handleVisibilityOrReturn = () => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      if (document.visibilityState === 'hidden') {
        if (!videoEl.paused) videoEl.pause();
      } else if (isInViewportRef.current && (isHero || effectiveUnlocked)) {
        safePlay();
      }
    };

    const handlePageShow = () => {
      if (isInViewportRef.current && (isHero || effectiveUnlocked)) {
        safePlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrReturn);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityOrReturn
      );
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [hasError, reducedMotion, isHero, effectiveUnlocked, safePlay]);

  const handleLoadedData = useCallback(() => {
    onLoadedData();
    if (isInViewportRef.current) {
      safePlay();
    }
  }, [onLoadedData, safePlay]);

  const handleCanPlay = useCallback(() => {
    setIsCanPlayReady(true);
    onCanPlay();
    if (isInViewportRef.current) {
      safePlay();
    }
  }, [onCanPlay, safePlay]);

  const handleCanPlayThrough = useCallback(() => {
    setIsCanPlayReady(true);
    onCanPlayThrough();
    if (isInViewportRef.current) {
      safePlay();
    }
  }, [onCanPlayThrough, safePlay]);

  const handlePlay = useCallback(() => {
    setIsCanPlayReady(true);
    if (!isInViewportRef.current && videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    // Advance waterfall cleanly so a single failed video never blocks later cards
    onCanPlayThrough();
  }, [onCanPlayThrough]);

  return (
    <div
      ref={containerRef}
      data-video-id={id}
      data-video-priority={priority}
      data-video-preload={effectivePreloadMode}
      className={`zawaya-video-gpu relative w-full h-full overflow-hidden ${bgClassName} pointer-events-none select-none`}
    >
      {/* Matching Background + Instant 0ms LQIP + Ultra-Light AVIF/WebP Poster behind <video> */}
      <picture
        className="block w-full h-full"
        style={
          lqipPlaceholder
            ? {
                backgroundImage: `url("${lqipPlaceholder}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : undefined
        }
      >
        {asset.posterAvif && (
          <source srcSet={asset.posterAvif} type="image/avif" />
        )}
        {asset.posterWebp && (
          <source srcSet={asset.posterWebp} type="image/webp" />
        )}
        <img
          src={posterSrc}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          loading={priority <= 1 ? 'eager' : 'lazy'}
          decoding={isHero ? 'sync' : 'async'}
          fetchPriority={isHero ? 'high' : undefined}
          onError={() => {
            if (posterSrc !== asset.fallbackImage) {
              setPosterSrc(asset.fallbackImage);
            }
          }}
          className={`w-full h-full object-cover ${className}`}
        />
      </picture>

      {/* Video Layer (WebM primary + faststart MP4 fallback, optional smooth fade-in on canPlay) */}
      {!hasError && !reducedMotion && (
        <video
          ref={attachVideoRef}
          src={asset.srcWebm ? undefined : asset.src}
          poster={eagerPreload ? asset.posterWebp || asset.poster : undefined}
          autoPlay={isHero || effectiveUnlocked}
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload={effectivePreloadMode}
          tabIndex={-1}
          aria-hidden="true"
          onLoadedData={handleLoadedData}
          onCanPlay={handleCanPlay}
          onCanPlayThrough={handleCanPlayThrough}
          onPlay={handlePlay}
          onError={handleError}
          className={`zawaya-video-gpu hero-bg-video zawaya-bg-video absolute inset-0 w-full h-full object-cover pointer-events-none select-none ${className} ${
            fadeInOnCanPlay
              ? `transition-[opacity,transform] duration-500 ease-out ${
                  isCanPlayReady ? 'opacity-100' : 'opacity-0'
                }`
              : 'opacity-100'
          }`}
        >
          {asset.srcWebm && (
            <>
              <source src={asset.srcWebm} type="video/webm" />
              <source src={asset.src} type="video/mp4" />
            </>
          )}
        </video>
      )}
    </div>
  );
}
