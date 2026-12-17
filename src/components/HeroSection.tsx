import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { SITE_CONFIG, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { VIDEO_WATERFALL_PRIORITY } from '../utils/videoWaterfall';
import { WaterfallVideo } from './WaterfallVideo';

interface HeroSectionProps {
  lang: Language;
  copy: SiteCopy['hero'];
  onExploreWork: () => void;
  onRequestConsultation: () => void;
  onScrollDown: () => void;
}

export function HeroSection({
  lang,
  copy,
  onExploreWork,
  onRequestConsultation,
  onScrollDown,
}: HeroSectionProps) {
  const DirectionArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] lg:min-h-screen w-full flex flex-col justify-between overflow-hidden bg-[#18201F] text-white"
    >
      {/* Background Architectural Showreel Video */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none">
        <WaterfallVideo
          id="hero"
          priority={VIDEO_WATERFALL_PRIORITY.hero}
          asset={SITE_CONFIG.videos.hero}
          lang={lang}
          bgClassName="bg-[#18201F]"
          className="scale-[1.01]"
        />
        {/* Measured Architectural Gradient Scrim ensuring high legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#18201F]/78 via-[#202A29]/62 to-[#18201F]/88"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#18201F]/55 via-transparent to-[#18201F]/55"
        />
      </div>

      {/* Top Spacer matching fixed header */}
      <div className="h-24 shrink-0" aria-hidden="true" />

      {/* Main Editorial Hero Content */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 py-12 sm:py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl"
        >
          <p className="text-xs sm:text-sm font-medium tracking-[0.08em] text-[#CBB694] mb-5">
            {copy.kicker}
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-[58px] font-semibold leading-[1.22] text-white mb-6">
            {copy.headline}
          </h1>

          <p className="text-base sm:text-lg lg:text-[19px] leading-[1.85] text-[#F8F7F3]/88 max-w-2xl mb-10 font-light">
            {copy.description}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-4 mb-12">
            <button
              type="button"
              onClick={onExploreWork}
              className="inline-flex items-center gap-3 px-7 py-3.5 text-sm sm:text-base font-medium bg-[#B49A72] text-[#18201F] hover:bg-[#c6ae87] rounded-sm transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F8F7F3]"
            >
              <span>{copy.primaryCta}</span>
              <DirectionArrow className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRequestConsultation}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-sm sm:text-base font-medium bg-transparent text-white border border-white/35 hover:border-[#B49A72] hover:bg-white/8 rounded-sm transition-colors duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A72]"
            >
              <span>{copy.secondaryCta}</span>
            </button>
          </div>

          {/* Architectural Secondary Pillars (Unboxed clean typography with separators) */}
          <div className="pt-7 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#EAE4D9]/90 tracking-wide">
            {copy.pillars.map((pillar, index) => (
              <span key={pillar} className="inline-flex items-center gap-5">
                <span>{pillar}</span>
                {index < copy.pillars.length - 1 && (
                  <span aria-hidden="true" className="text-[#B49A72]">
                    |
                  </span>
                )}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bottom Scroll Indicator (Centered cleanly away from bottom-corner floating buttons) */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-5 sm:px-8 pb-9 flex items-center justify-center">
        <button
          type="button"
          onClick={onScrollDown}
          aria-label={copy.scrollHint}
          className="group inline-flex items-center justify-center text-[#EAE4D9]/85 hover:text-white transition-colors cursor-pointer p-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A72]"
        >
          <span className="w-9 h-9 rounded-full border border-white/25 group-hover:border-[#B49A72] flex items-center justify-center transition-colors">
            <ArrowDown className="w-4 h-4 text-[#B49A72] transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
          </span>
        </button>
      </div>
    </section>
  );
}
