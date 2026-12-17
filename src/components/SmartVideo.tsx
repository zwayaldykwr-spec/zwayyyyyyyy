import { useEffect, useRef, useState } from 'react';
import type { Language, VideoAsset } from '../data/siteConfig';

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

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  // Viewport-aware loading & playback so mobile browsers do not fetch all 5 card videos at once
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
      { rootMargin: '240px 0px', threshold: 0.01 },
    );

    observer.observe(node);
    return () => observer.disconnect();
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
  }, [reducedMotion, hasError, shouldActivate, isInView, asset.src]);

  if (hasError || reducedMotion) {
    return (
      <img
        src={asset.poster || asset.fallbackImage}
        alt={asset.alt[lang]}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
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
        preload={priority ? 'auto' : shouldActivate ? 'metadata' : 'none'}
        poster={asset.poster}
        aria-label={asset.alt[lang]}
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
          src={asset.fallbackImage}
          alt={asset.alt[lang]}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover ${className}`}
        />
      </video>
    </div>
  );
}
