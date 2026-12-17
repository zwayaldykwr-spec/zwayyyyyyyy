import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
import {
  classifyPlayError,
  isVideoActivelyPlaying,
  shouldAutoLoadHeroVideo,
  shouldHideVideoOnPause,
  type HeroVideoPlaybackState,
  type NetworkConnectionLike,
} from '../utils/heroVideo';
import { signalHeroVideoReady } from '../utils/media';

interface HeroBackgroundVideoProps {
  asset: VideoAsset;
  lang: Language;
  className?: string;
}

function getNetworkConnection(): NetworkConnectionLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkConnectionLike })
    .connection;
}

/**
 * Dedicated Hero background video component engineered for iOS Safari reliability
 * and instant rendering on slow networks:
 * - Always paints a crisp full-bleed Poster (<picture> WebP + JPEG fallback) immediately.
 * - Keeps the <video> visually hidden (opacity-0 invisible) until frames are actively playing,
 *   preventing iOS Safari's large centered native Play button from ever flashing during buffering
 *   or when autoplay is blocked (e.g., Low Power Mode / Safari policy).
 * - Applies muted/playsinline/webkit-playsinline synchronously via ref callback on DOM creation.
 * - Never blocks Hero text/CTAs and never triggers redundant video.load() reloads.
 */
export function HeroBackgroundVideo({
  asset,
  lang,
  className = '',
}: HeroBackgroundVideoProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isInViewRef = useRef(true);
  const playInFlightRef = useRef(false);
  const hasFailedRef = useRef(false);
  const heroSignaledRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [shouldMountVideo, setShouldMountVideo] = useState(() =>
    shouldAutoLoadHeroVideo({
      reducedMotion:
        typeof window !== 'undefined' && Boolean(window.matchMedia)
          ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
          : false,
      connection: getNetworkConnection(),
    })
  );
  const [playbackState, setPlaybackState] = useState<HeroVideoPlaybackState>(
    () => (shouldMountVideo ? 'loading' : 'poster')
  );
  const [posterSrc, setPosterSrc] = useState(asset.poster);

  const notifyHeroReadyOnce = useCallback(() => {
    if (heroSignaledRef.current) return;
    heroSignaledRef.current = true;
    signalHeroVideoReady();
  }, []);

  // Track user reduced-motion preference dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mediaQuery.matches);
    handleChange();
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  // Coordinate Hero video loading with reduced-motion / Save-Data and release
  // below-the-fold video priming only after Hero is ready (or safety timeout).
  useEffect(() => {
    const canAutoLoad = shouldAutoLoadHeroVideo({
      reducedMotion,
      connection: getNetworkConnection(),
    });

    if (!canAutoLoad) {
      setShouldMountVideo(false);
      setPlaybackState('poster');
      notifyHeroReadyOnce();
      return;
    }

    setShouldMountVideo(true);
    setPlaybackState((prev) => (prev === 'playing' ? prev : 'loading'));

    // Safety release so below-the-fold sections are never stalled on ultra-slow links
    // while giving the Hero video full bandwidth priority during initial load.
    const safetyTimer = window.setTimeout(() => {
      notifyHeroReadyOnce();
    }, 4500);

    return () => {
      window.clearTimeout(safetyTimer);
    };
  }, [reducedMotion, notifyHeroReadyOnce]);

  // Apply iOS Safari inline/muted attributes synchronously upon DOM node creation
  // (before React's useEffect and before browser paint) to prevent the React muted-attribute quirk.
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

  const attemptPlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (
      !videoEl ||
      hasFailedRef.current ||
      reducedMotion ||
      !isInViewRef.current ||
      (typeof document !== 'undefined' && document.visibilityState === 'hidden')
    ) {
      return;
    }

    // Re-enforce muted & inline flags right before play() for iOS Safari
    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.controls = false;

    if (isVideoActivelyPlaying(videoEl)) {
      setPlaybackState('playing');
      notifyHeroReadyOnce();
      return;
    }

    if (playInFlightRef.current) return;
    playInFlightRef.current = true;

    try {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            playInFlightRef.current = false;
            if (videoRef.current && isVideoActivelyPlaying(videoRef.current)) {
              setPlaybackState('playing');
              notifyHeroReadyOnce();
            }
          })
          .catch((error: unknown) => {
            playInFlightRef.current = false;
            const category = classifyPlayError(error);
            if (category === 'aborted') {
              // Transient interruption (e.g., rapid visibility change); wait for next ready event
              return;
            }
            // Autoplay blocked (e.g., iOS Low Power Mode / Safari policy) or playback rejected:
            // keep <video> hidden and display Poster naturally without any error or play icon.
            setPlaybackState('fallback');
            notifyHeroReadyOnce();
          });
      } else {
        playInFlightRef.current = false;
      }
    } catch {
      playInFlightRef.current = false;
      setPlaybackState('fallback');
      notifyHeroReadyOnce();
    }
  }, [reducedMotion, notifyHeroReadyOnce]);

  // Attempt playback when the <video> mounts, and recover cleanly on tab visibility
  // changes or returning from background on iOS Safari (pageshow / visibilitychange).
  useEffect(() => {
    if (!shouldMountVideo) return;

    attemptPlay();

    const handleVisibilityOrReturn = () => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      if (document.visibilityState === 'hidden') {
        videoEl.pause();
        return;
      }
      if (!hasFailedRef.current && isInViewRef.current) {
        attemptPlay();
      }
    };

    const handlePageShow = () => {
      if (!hasFailedRef.current && isInViewRef.current) {
        attemptPlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrReturn);
    window.addEventListener('pageshow', handlePageShow);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrReturn);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [shouldMountVideo, attemptPlay]);

  // If Safari initially blocked autoplay (e.g. Low Power Mode), allow one silent
  // retry on the first user touch/pointer gesture without adding any UI controls.
  useEffect(() => {
    if (!shouldMountVideo || playbackState !== 'fallback' || hasFailedRef.current) {
      return;
    }

    const handleFirstInteraction = () => {
      attemptPlay();
    };

    window.addEventListener('touchstart', handleFirstInteraction, {
      once: true,
      passive: true,
    });
    window.addEventListener('pointerdown', handleFirstInteraction, {
      once: true,
      passive: true,
    });

    return () => {
      window.removeEventListener('touchstart', handleFirstInteraction);
      window.removeEventListener('pointerdown', handleFirstInteraction);
    };
  }, [shouldMountVideo, playbackState, attemptPlay]);

  // Pause silently when Hero is completely scrolled out of view and resume when visible
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        const videoEl = videoRef.current;
        if (!videoEl) return;

        if (entry.isIntersecting) {
          if (!hasFailedRef.current && shouldMountVideo) {
            attemptPlay();
          }
        } else if (!videoEl.paused) {
          videoEl.pause();
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMountVideo, attemptPlay]);

  const handleVideoDataReady = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (isVideoActivelyPlaying(videoEl)) {
      setPlaybackState('playing');
      notifyHeroReadyOnce();
      return;
    }
    attemptPlay();
  }, [attemptPlay, notifyHeroReadyOnce]);

  const handleVideoPlaying = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || videoEl.paused) return;
    setPlaybackState('playing');
    notifyHeroReadyOnce();
  }, [notifyHeroReadyOnce]);

  const handleTimeUpdate = useCallback(() => {
    if (playbackState === 'playing') return;
    const videoEl = videoRef.current;
    if (videoEl && isVideoActivelyPlaying(videoEl)) {
      setPlaybackState('playing');
      notifyHeroReadyOnce();
    }
  }, [playbackState, notifyHeroReadyOnce]);

  const handleVideoPause = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    // Hide the <video> immediately if iOS pauses it unexpectedly while in view
    // so Safari's centered native play button never appears over the Hero.
    if (shouldHideVideoOnPause(videoEl)) {
      setPlaybackState((prev) => (prev === 'playing' ? 'poster' : prev));
    }
  }, []);

  const handleVideoError = useCallback(() => {
    hasFailedRef.current = true;
    playInFlightRef.current = false;
    setPlaybackState('fallback');
    notifyHeroReadyOnce();
  }, [notifyHeroReadyOnce]);

  const isVideoVisible = playbackState === 'playing';

  return (
    <div
      ref={containerRef}
      data-hero-video-state={playbackState}
      className="relative w-full h-full overflow-hidden bg-[#18201F] pointer-events-none select-none"
    >
      {/* Always-present Instant Poster Layer (WebP primary + JPEG fallback) */}
      <picture className="block w-full h-full">
        {asset.posterWebp && (
          <source srcSet={asset.posterWebp} type="image/webp" />
        )}
        <img
          src={posterSrc}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          onError={() => {
            if (posterSrc !== asset.fallbackImage) {
              setPosterSrc(asset.fallbackImage);
            }
          }}
          className={`w-full h-full object-cover ${className}`}
        />
      </picture>

      {/* Background Video Layer: preloads immediately with preload="auto" and fades in smoothly once playing */}
      {shouldMountVideo && !hasFailedRef.current && (
        <video
          ref={attachVideoRef}
          src={asset.src}
          poster={posterSrc}
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          tabIndex={-1}
          aria-hidden="true"
          onLoadedMetadata={handleVideoDataReady}
          onLoadedData={handleVideoDataReady}
          onCanPlay={handleVideoDataReady}
          onPlaying={handleVideoPlaying}
          onTimeUpdate={handleTimeUpdate}
          onPause={handleVideoPause}
          onError={handleVideoError}
          className={`hero-bg-video zawaya-bg-video absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-opacity duration-500 ${
            isVideoVisible ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}
