import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpLeft, Box } from 'lucide-react';
import { SITE_CONFIG, type VideoAsset } from '../data/siteConfig';
import { MAIN_SERVICES } from '../utils/sectorProjects';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal } from './Reveal';

/**
 * Smart progressive video renderer strictly for Service Cards containing videos:
 * - Zero video bytes downloaded on initial page load; sources attach only once
 *   the card enters IntersectionObserver with rootMargin: "400px".
 * - Auto-plays when within proximity/viewport and pauses off-screen to spare
 *   browser CPU, memory, and bandwidth.
 * - Renders a smooth dark gradient + existing poster underneath while fading
 *   <video> from opacity-0 to opacity-100 on onCanPlay to prevent black frames.
 */
function SmartServiceCardVideo({
  videoId,
  asset,
  className = '',
}: {
  videoId: string;
  asset: VideoAsset;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isInViewportRef = useRef(false);
  const hasLoadedRef = useRef(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isCanPlay, setIsCanPlay] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [posterSrc, setPosterSrc] = useState(asset.poster);

  useEffect(() => {
    setPosterSrc(asset.poster);
    setHasError(false);
    setIsCanPlay(false);
    hasLoadedRef.current = false;
  }, [asset.poster, asset.src, asset.srcWebm]);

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
    if (node.readyState >= 3) {
      setIsCanPlay(true);
    }
  }, []);

  const safePlay = useCallback(() => {
    const el = videoRef.current;
    if (
      !el ||
      hasError ||
      !isInViewportRef.current ||
      (typeof document !== 'undefined' && document.visibilityState === 'hidden')
    ) {
      return;
    }
    el.defaultMuted = true;
    el.muted = true;
    el.playsInline = true;
    if (!el.paused && !el.ended) return;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Silently ignored if browser policy defers autoplay
      });
    }
  }, [hasError]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      isInViewportRef.current = true;
      setShouldLoad(true);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewportRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setShouldLoad(true);
          safePlay();
        } else if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      },
      { rootMargin: '350px', threshold: 0.01 }
    );

    observer.observe(node);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
        }
      } else if (isInViewportRef.current) {
        safePlay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [safePlay]);

  useEffect(() => {
    if (!shouldLoad || hasError) return;
    const el = videoRef.current;
    if (!el) return;
    if (!hasLoadedRef.current) {
      hasLoadedRef.current = true;
      if (el.readyState === 0) {
        el.load();
      }
    }
    if (el.readyState >= 3) {
      setIsCanPlay(true);
    }
    if (isInViewportRef.current) {
      safePlay();
    }
  }, [shouldLoad, hasError, safePlay, asset.src, asset.srcWebm]);

  const handleCanPlay = useCallback(() => {
    setIsCanPlay(true);
    if (isInViewportRef.current) {
      safePlay();
    }
  }, [safePlay]);

  const handlePosterError = useCallback(() => {
    if (asset.fallbackImage && posterSrc !== asset.fallbackImage) {
      setPosterSrc(asset.fallbackImage);
    }
  }, [asset.fallbackImage, posterSrc]);

  return (
    <div
      ref={containerRef}
      data-video-id={videoId}
      data-video-preload="metadata"
      data-video-loaded={shouldLoad ? 'true' : 'false'}
      data-video-ready={isCanPlay ? 'true' : 'false'}
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#1C1A17] via-[#141417] to-[#0D0D10] select-none"
    >
      {/* Smooth dark gradient backdrop + crisp poster to eliminate black frames while loading */}
      <picture className="block w-full h-full">
        {asset.posterAvif && (
          <source srcSet={asset.posterAvif} type="image/avif" />
        )}
        {asset.posterWebp && (
          <source srcSet={asset.posterWebp} type="image/webp" />
        )}
        <img
          src={posterSrc}
          alt={asset.alt.ar}
          loading="lazy"
          decoding="async"
          onError={handlePosterError}
          className={`w-full h-full object-cover ${className}`}
        />
      </picture>
      <video
        ref={attachVideoRef}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        aria-label={asset.alt.ar}
        onCanPlay={handleCanPlay}
        onError={() => setHasError(true)}
        className={`absolute inset-0 w-full h-full object-cover transition-[opacity,transform] duration-700 ease-out ${
          isCanPlay && !hasError ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      >
        {shouldLoad && !hasError && asset.srcWebm && (
          <source src={asset.srcWebm} type="video/webm" />
        )}
        {shouldLoad && !hasError && (
          <source src={asset.src} type="video/mp4" />
        )}
      </video>
    </div>
  );
}

/**
 * Section 3: 5 Large Stacked Visual Cards — Main Services.
 * Uses SmartServiceCardVideo for progressive viewport-proximity video loading,
 * preserving rounded-2xl media frames, high-contrast typography, and zero mobile empty space.
 */
const BUILTIN_SERVICES_BY_ID = new Map(MAIN_SERVICES.map((s) => [s.id, s]));

export function ServicesShowcaseSection() {
  const { cms } = useSiteContent();
  const visibleServices = cms.services
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <section
      id="services"
      aria-label="الخدمات الرئيسية"
      className="relative overflow-x-clip scroll-mt-20 sm:scroll-mt-24 py-14 sm:py-20 lg:py-28 bg-[#FAFAFA] dark:bg-[#0B0B0D] transition-colors duration-300"
    >
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:gap-8 lg:gap-10">
          {visibleServices.map((service, index) => {
            const isReversed = index % 2 === 1;
            const builtin = BUILTIN_SERVICES_BY_ID.get(service.id);
            const isVirtualToursCard = service.id === 'virtual-tours-3d';
            const fallbackVideoAsset: VideoAsset =
              builtin?.videoAsset || SITE_CONFIG.videos.interiorExterior;
            const videoAsset: VideoAsset =
              service.videoSrc && service.videoSrc !== fallbackVideoAsset.src
                ? {
                    ...fallbackVideoAsset,
                    src: service.videoSrc,
                    poster: service.posterSrc || fallbackVideoAsset.poster,
                  }
                : fallbackVideoAsset;
            const displayIndex =
              service.indexLabel || String(index + 1).padStart(2, '0');

            return (
              <Reveal key={service.id} delayMs={Math.min(index * 50, 200)}>
                <article className="group rounded-[22px] bg-white dark:bg-[#16161A] border border-[#C5A059]/24 dark:border-[#D4AF37]/20 shadow-[0_14px_40px_-24px_rgba(17,17,17,0.12)] dark:shadow-none overflow-hidden transition-colors duration-300">
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Media Column: rounded-2xl visual video or image frame */}
                    <div
                      className={`lg:col-span-7 p-3 sm:p-4 lg:p-5 ${
                        isReversed ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[370px] rounded-2xl overflow-hidden bg-[#141417]">
                        {service.imageSrc ? (
                          <img
                            src={service.imageSrc}
                            alt={service.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <SmartServiceCardVideo
                            videoId={`service-${service.id}`}
                            asset={videoAsset}
                            className="transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"
                        />
                        {isVirtualToursCard && !service.imageSrc && (
                          <div
                            data-testid="virtual-tour-badge"
                            className="pointer-events-none select-none absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-[#D4AF37]/45 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.65)]"
                          >
                            <Box
                              aria-hidden="true"
                              className="w-3.5 h-3.5 text-[#D4AF37] shrink-0"
                            />
                            <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-[#F7F3E8] whitespace-nowrap leading-none">
                              جولة 360° تفاعلية
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Text Column: Zero empty vertical space on mobile, balanced luxury alignment on desktop */}
                    <div
                      className={`lg:col-span-5 px-5 pt-2 pb-6 sm:px-7 sm:pb-8 lg:p-10 flex flex-col justify-center ${
                        isReversed ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3 sm:mb-4">
                        <span
                          aria-hidden="true"
                          className="zawaya-gold-numeral text-3xl sm:text-4xl font-semibold leading-none select-none"
                        >
                          {displayIndex}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px w-10 bg-[#C5A059]/55 dark:bg-[#D4AF37]/55"
                        />
                      </div>

                      <h3 className="text-xl sm:text-2xl lg:text-[27px] font-bold text-[#111111] dark:text-white leading-[1.35] mb-3 sm:mb-4">
                        {service.title}
                      </h3>

                      <p className="text-sm sm:text-[15px] lg:text-base text-[#4A4743] dark:text-[#D4D2CE] leading-[1.85]">
                        {service.description}
                      </p>

                      {service.detailsUrl && (
                        <div className="mt-5">
                          <a
                            href={service.detailsUrl}
                            target={service.detailsUrl.startsWith('#') ? undefined : '_blank'}
                            rel={service.detailsUrl.startsWith('#') ? undefined : 'noopener noreferrer'}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#9A7835] dark:text-[#D4AF37] hover:underline"
                          >
                            <span>تفاصيل الخدمة</span>
                            <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
