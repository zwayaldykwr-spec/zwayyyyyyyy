import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
import {
  isVideoActivelyPlaying,
  shouldHideVideoOnPause,
} from '../utils/heroVideo';

interface SmartVideoProps {
  asset: VideoAsset;
  lang: Language;
  className?: string;
}

/**
 * Scroll-optimized animated video player for below-the-fold cards:
 * - Uses preload="none" initially and preload="metadata" once within 200px of viewport
 *   (never preload="auto"), preventing off-screen cards from competing with the Hero video
 *   or saturating Chrome's GPU/RAM decoders.
 * - Uses IntersectionObserver (rootMargin: "200px 0px") to load and play right before
 *   entering the viewport, and immediately pauses when scrolling out of view.
 * - Wraps the video in a hardware-accelerated layer (translateZ(0) + backface-visibility: hidden)
 *   with an always-present Poster (<picture> WebP + JPEG fallback) and smooth opacity 0 -> 1
 *   fade-in on onCanPlay / onLoadedData / onPlaying.
 */
export function SmartVideo({
  asset,
  lang,
  className = '',
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasLoadedSourceRef = useRef(false);
  const isNearViewportRef = useRef(false);

  const [hasError, setHasError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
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

  // Synchronous muted & inline enforcement on DOM creation for Chrome & iOS Safari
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
      !isNearViewportRef.current ||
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

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (
            videoRef.current &&
            isNearViewportRef.current &&
            isVideoActivelyPlaying(videoRef.current)
          ) {
            setIsVideoReady(true);
          }
        })
        .catch(() => {
          // Keep Poster cleanly visible if browser defers playback
        });
    }
  }, [hasError, reducedMotion]);

  // Strict viewport-driven IntersectionObserver (rootMargin: "200px 0px"):
  // Starts loading & playing right before entering the viewport, and immediately
  // pauses when leaving so Chrome never decodes off-screen card videos simultaneously.
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isNearViewportRef.current = true;
      setShouldLoad(true);
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const intersecting = entry.isIntersecting;
        isNearViewportRef.current = intersecting;
        setIsNearViewport(intersecting);

        if (intersecting) {
          setShouldLoad(true);
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Load source once on first approach, then play/pause strictly based on viewport presence
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || reducedMotion || !shouldLoad) return;

    if (!hasLoadedSourceRef.current) {
      hasLoadedSourceRef.current = true;
      videoEl.load();
    }

    if (isNearViewport) {
      safePlay();
    } else if (!videoEl.paused) {
      videoEl.pause();
    }
  }, [hasError, reducedMotion, shouldLoad, isNearViewport, safePlay]);

  // Pause when tab goes hidden to save GPU/RAM, resume only if card is near viewport
  useEffect(() => {
    if (!shouldLoad || hasError || reducedMotion) return;

    const handleVisibilityChange = () => {
      const videoEl = videoRef.current;
      if (!videoEl) return;
      if (document.visibilityState === 'hidden') {
        if (!videoEl.paused) videoEl.pause();
      } else if (isNearViewportRef.current) {
        safePlay();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [shouldLoad, hasError, reducedMotion, safePlay]);

  const handleVideoDataReady = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !isNearViewportRef.current) return;
    if (isVideoActivelyPlaying(videoEl)) {
      setIsVideoReady(true);
      return;
    }
    safePlay();
  }, [safePlay]);

  const handleVideoPlaying = useCallback(() => {
    const videoEl = videoRef.current;
    if (videoEl && !videoEl.paused && isNearViewportRef.current) {
      setIsVideoReady(true);
    }
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (isVideoReady || !isNearViewportRef.current) return;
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
            : isNearViewport
              ? 'loading'
              : shouldLoad
                ? 'paused'
                : 'idle'
      }
      className="zawaya-video-gpu relative w-full h-full overflow-hidden bg-[#202A29] pointer-events-none select-none"
    >
      {/* Always-present Poster Layer (WebP primary + JPEG fallback) so cards never look blank */}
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

      {/* Untouched Original MP4 Card Video: preload="none" -> "metadata", plays strictly near viewport */}
      {!hasError && !reducedMotion && (
        <video
          ref={attachVideoRef}
          loop
          muted
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload={shouldLoad ? 'metadata' : 'none'}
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
          {shouldLoad && (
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
