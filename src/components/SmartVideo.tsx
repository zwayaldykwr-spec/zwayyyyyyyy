import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
import {
  isVideoActivelyPlaying,
  shouldHideVideoOnPause,
} from '../utils/heroVideo';
import {
  HERO_READY_EVENT,
  isHeroVideoAlreadyReady,
  isSaveDataEnabled,
  signalHeroVideoReady,
} from '../utils/media';

interface SmartVideoProps {
  asset: VideoAsset;
  lang: Language;
  className?: string;
  priority?: boolean;
}

/**
 * Optimized animated video player for below-the-fold sections (and optional priority use):
 * - Always renders a full-bleed seamless Poster (<picture> WebP + JPEG fallback) inside fixed
 *   container dimensions so there is zero blank/black screen and zero CLS while buffering.
 * - Prioritizes Hero bandwidth on initial page load: below-the-fold videos wait until either
 *   IntersectionObserver detects proximity to viewport (800px) OR Hero signals ready, then
 *   activate with autoPlay, loop, muted, playsInline, preload="auto".
 * - Fades the untouched original MP4 smoothly from opacity 0 -> 1 once ready & playing,
 *   while suppressing native WebKit/iOS Safari play overlays.
 */
export function SmartVideo({
  asset,
  lang,
  className = '',
  priority = false,
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasLoadedRef = useRef(priority);

  const [hasError, setHasError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [shouldActivate, setShouldActivate] = useState(priority);
  const [isInView, setIsInView] = useState(priority);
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

  // Synchronous iOS Safari / Chrome muted & inline enforcement on DOM creation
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

  // Coordinate below-the-fold loading so Hero gets full initial bandwidth:
  // Activates immediately when approaching the viewport (800px) OR once Hero is ready.
  useEffect(() => {
    if (priority) {
      setShouldActivate(true);
      setIsInView(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldActivate(true);
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setShouldActivate(true);
          setIsInView(true);
        } else {
          setIsInView(false);
        }
      },
      { rootMargin: '800px 0px', threshold: 0.01 }
    );

    observer.observe(node);

    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    const allowBackgroundPrime = !isSaveDataEnabled(nav.connection);

    const handleHeroReady = () => {
      if (allowBackgroundPrime) {
        setShouldActivate(true);
      }
    };

    if (allowBackgroundPrime && isHeroVideoAlreadyReady()) {
      setShouldActivate(true);
    } else if (allowBackgroundPrime) {
      window.addEventListener(HERO_READY_EVENT, handleHeroReady, { once: true });
    }

    return () => {
      observer.disconnect();
      window.removeEventListener(HERO_READY_EVENT, handleHeroReady);
    };
  }, [priority]);

  const attemptPlay = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || reducedMotion || !shouldActivate || !isInView) {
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

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (videoRef.current && isVideoActivelyPlaying(videoRef.current)) {
            setIsVideoReady(true);
          }
        })
        .catch(() => {
          // Keep seamless Poster visible if autoplay is restricted
        });
    }
  }, [hasError, reducedMotion, shouldActivate, isInView]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || !shouldActivate) return;

    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.controls = false;

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      videoEl.load();
    }

    if (reducedMotion || !isInView) {
      videoEl.pause();
      return;
    }

    attemptPlay();
  }, [reducedMotion, hasError, shouldActivate, isInView, attemptPlay]);

  const handleVideoDataReady = useCallback(() => {
    if (priority) {
      signalHeroVideoReady();
    }
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (isVideoActivelyPlaying(videoEl)) {
      setIsVideoReady(true);
      return;
    }
    attemptPlay();
  }, [priority, attemptPlay]);

  const handleVideoPlaying = useCallback(() => {
    if (priority) {
      signalHeroVideoReady();
    }
    const videoEl = videoRef.current;
    if (videoEl && !videoEl.paused) {
      setIsVideoReady(true);
    }
  }, [priority]);

  const handleTimeUpdate = useCallback(() => {
    if (isVideoReady) return;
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

  return (
    <div
      ref={containerRef}
      data-smart-video-state={
        hasError || reducedMotion
          ? 'poster'
          : isVideoReady
            ? 'playing'
            : shouldActivate
              ? 'loading'
              : 'deferred'
      }
      className="relative w-full h-full overflow-hidden bg-[#202A29] pointer-events-none select-none"
    >
      {/* Always-present Seamless Poster Layer (WebP primary + JPEG fallback) — Zero CLS */}
      <picture className="block w-full h-full">
        {asset.posterWebp && (
          <source srcSet={asset.posterWebp} type="image/webp" />
        )}
        <img
          src={posterSrc}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => {
            if (posterSrc !== asset.fallbackImage) {
              setPosterSrc(asset.fallbackImage);
            }
          }}
          className={`w-full h-full object-cover ${className}`}
        />
      </picture>

      {/* Untouched Original MP4 Video Layer: fades smoothly from 0 -> 1 on ready/playing */}
      {!hasError && !reducedMotion && (
        <video
          ref={attachVideoRef}
          autoPlay
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload={shouldActivate ? 'auto' : 'metadata'}
          poster={posterSrc}
          tabIndex={-1}
          aria-hidden="true"
          onLoadedData={handleVideoDataReady}
          onCanPlay={handleVideoDataReady}
          onPlaying={handleVideoPlaying}
          onTimeUpdate={handleTimeUpdate}
          onPause={handleVideoPause}
          onError={() => setHasError(true)}
          className={`zawaya-bg-video absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-opacity duration-500 ${
            isVideoReady ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        >
          {shouldActivate && (
            <source
              src={asset.src}
              type="video/mp4"
              onError={() => setHasError(true)}
            />
          )}
        </video>
      )}
    </div>
  );
}
