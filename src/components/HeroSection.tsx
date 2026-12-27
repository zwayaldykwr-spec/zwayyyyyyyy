import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';
import { useSiteContent } from '../context/SiteContentContext';
import { WaterfallVideo } from './WaterfallVideo';

interface HeroSectionProps {
  onScrollToServices: () => void;
}

/**
 * Section 2: Full-Width Panoramic Architectural Hero Banner.
 * Renders the 1080p 16:9 cinematic architectural masterplan & villas showreel
 * in true full-bleed Hero proportions with a minimal luxury centered overlay.
 */
export function HeroSection({ onScrollToServices }: HeroSectionProps) {
  const { cms, getWhatsAppUrl } = useSiteContent();
  const [overlayReady, setOverlayReady] = useState(false);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setOverlayReady(true);
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setOverlayReady(true);
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, []);

  const defaultPoster = SITE_CONFIG.videos.hero.posterWebp || SITE_CONFIG.videos.hero.poster;
  const hasCustomBackgroundImage =
    Boolean(cms.hero.backgroundImage) &&
    cms.hero.backgroundImage !== defaultPoster &&
    cms.hero.backgroundImage !== SITE_CONFIG.videos.hero.poster;

  const ctaHref = cms.hero.ctaUrl || getWhatsAppUrl();
  const isExternalCta = !ctaHref.startsWith('#');

  return (
    <section
      id="hero"
      aria-label="الواجهة البصرية الرئيسية — زوايا لتصميم وتنفيذ الديكور"
      className="relative w-full h-[76svh] sm:h-[88svh] lg:h-screen min-h-[480px] max-h-[980px] overflow-hidden bg-[#0B0B0D]"
    >
      {/* Full-bleed 1080p 16:9 Architectural Hero Video (or admin-selected Hero background image) */}
      <div className="absolute inset-0">
        {hasCustomBackgroundImage ? (
          <img
            src={cms.hero.backgroundImage}
            alt={cms.hero.eyebrow}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover"
          />
        ) : (
          <WaterfallVideo
            id="hero"
            priority={0}
            asset={
              cms.hero.videoSrc && cms.hero.videoSrc !== SITE_CONFIG.videos.hero.src
                ? { ...SITE_CONFIG.videos.hero, src: cms.hero.videoSrc }
                : SITE_CONFIG.videos.hero
            }
            lang="ar"
            bgClassName="bg-[#0B0B0D]"
          />
        )}
      </div>

      {/* Subtle architectural top & bottom scrim for navbar and scroll cue contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/38 via-transparent to-black/36"
      />

      {/* Centered Minimal & Luxury Hero Overlay (isolated strictly inside #hero) */}
      <div
        data-testid="hero-luxury-overlay"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-5 sm:px-8 pt-28 sm:pt-32 pb-22 sm:pb-28"
      >
        <div
          className={`relative max-w-2xl w-full text-center px-4 py-5 sm:px-8 sm:py-7 transform transition-all duration-700 ease-out will-change-transform ${
            overlayReady
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4'
          }`}
        >
          {/* Localized translucent dark radial vignette behind text only */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-5 sm:-inset-x-12 sm:-inset-y-8 rounded-[36px] blur-xl"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(11, 11, 13, 0.56) 0%, rgba(11, 11, 13, 0.28) 52%, rgba(11, 11, 13, 0) 78%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            {/* Refined Minimal Gold-Flanked Eyebrow */}
            <div className="inline-flex items-center justify-center gap-3 sm:gap-4 mb-3.5 sm:mb-5">
              <span
                aria-hidden="true"
                className="h-px w-7 sm:w-11 bg-gradient-to-l from-[#D4AF37]/85 to-transparent"
              />
              <span className="text-[11px] sm:text-[13px] font-medium tracking-[0.06em] text-[#F3E5AB] [text-shadow:0_2px_12px_rgba(0,0,0,0.75)] whitespace-nowrap">
                {cms.hero.eyebrow}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-7 sm:w-11 bg-gradient-to-r from-[#D4AF37]/85 to-transparent"
              />
            </div>

            {/* Primary Luxury Headline (H1) */}
            <h1 className="text-[28px] sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.28] tracking-tight [text-shadow:0_4px_26px_rgba(0,0,0,0.72)]">
              {cms.hero.headlinePrefix}{' '}
              <span className="text-[#D4AF37] [text-shadow:0_4px_24px_rgba(0,0,0,0.75)]">
                {cms.hero.headlineHighlight}
              </span>
            </h1>

            {/* Single Primary Gold CTA -> Official WhatsApp or Admin Link */}
            <div className="mt-6 sm:mt-8">
              <a
                href={ctaHref}
                target={isExternalCta ? '_blank' : undefined}
                rel={isExternalCta ? 'noopener noreferrer' : undefined}
                data-testid="hero-consult-cta"
                className="pointer-events-auto inline-flex items-center justify-center min-h-[46px] sm:min-h-[50px] px-7 sm:px-9 py-2.5 sm:py-3 rounded-xl bg-gradient-to-l from-[#B9923E] via-[#D4AF37] to-[#E6C770] text-[#111111] text-sm sm:text-[15px] font-bold tracking-tight shadow-[0_12px_30px_-10px_rgba(212,175,55,0.55)] ring-1 ring-[#F3E5AB]/55 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_18px_36px_-10px_rgba(212,175,55,0.72)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F3E5AB]"
              >
                {cms.hero.ctaLabel}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Minimalist subtle scroll-down arrow only */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 sm:bottom-9 z-20 flex justify-center">
        <button
          type="button"
          onClick={onScrollToServices}
          aria-label="الانتقال إلى الخدمات الرئيسية"
          className="pointer-events-auto inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-white/40 bg-black/25 backdrop-blur-sm text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        >
          <ChevronDown className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
