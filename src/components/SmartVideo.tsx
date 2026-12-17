import { useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';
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

export function SmartVideo({
  asset,
  lang,
  className = '',
  priority = false,
}: SmartVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [shouldActivate, setShouldActivate] = useState(priority);
  const [isInView, setIsInView] = useState(priority);

  // Full 1080p WebP poster for instant frame-1 paint; always streams untouched 1080p asset.src
  const activePoster = asset.posterWebp || asset.poster;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // Priority Hero video guarantees hero-ready signal fires even if already cached
  useEffect(() => {
    if (!priority) return;
    const timer = window.setTimeout(() => {
      signalHeroVideoReady();
    }, 500);
    return () => window.clearTimeout(timer);
  }, [priority]);

  // Staged background priming + wide 1200px viewport pre-buffering:
  // Once Hero has started smoothly, secondary full-1080p videos pre-buffer silently
  // so they play instantaneously the moment the user scrolls to them (zero quality drop).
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
      { rootMargin: '1200px 0px', threshold: 0.01 }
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

  const hasLoadedRef = useRef(priority);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || hasError || !shouldActivate) return;

    // Explicit DOM attributes guarantee reliable muted autoplay on iOS Safari and Android Chrome
    videoEl.defaultMuted = true;
    videoEl.muted = true;
    videoEl.setAttribute('muted', '');
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('webkit-playsinline', '');

    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      videoEl.load();
    }

    if (reducedMotion || !isInView) {
      videoEl.pause();
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Poster remains seamlessly visible if the browser defers autoplay
      });
    }
  }, [reducedMotion, hasError, shouldActivate, isInView]);

  if (hasError || reducedMotion) {
    return (
      <img
        src={activePoster || asset.fallbackImage}
        alt={asset.alt[lang]}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full">
      <video
        ref={videoRef}
        autoPlay={priority}
        loop
        muted
        playsInline
        preload={priority ? 'auto' : shouldActivate ? 'auto' : 'none'}
        poster={activePoster}
        aria-label={asset.alt[lang]}
        onLoadedData={priority ? () => signalHeroVideoReady() : undefined}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${className}`}
      >
        {shouldActivate && (
          <source
            src={asset.src}
            type="video/mp4"
            onError={() => setHasError(true)}
          />
        )}
        <img
          src={activePoster || asset.fallbackImage}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          decoding="async"
          className={`w-full h-full object-cover ${className}`}
        />
      </video>
    </div>
  );
}
