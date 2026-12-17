import { motion } from 'framer-motion';
import { SITE_CONFIG, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import {
  VIDEO_WATERFALL_PRIORITY,
  type WaterfallVideoId,
} from '../utils/videoWaterfall';
import { WaterfallVideo } from './WaterfallVideo';

interface AboutSectionProps {
  lang: Language;
  copy: SiteCopy['about'];
}

const CARD_VIDEO_MAP = {
  architecture: SITE_CONFIG.videos.architecture,
  interior: SITE_CONFIG.videos.interior,
  commercial: SITE_CONFIG.videos.commercial,
  execution: SITE_CONFIG.videos.execution,
} as const;

const CARD_WATERFALL_IDS: readonly WaterfallVideoId[] = [
  'card-1',
  'card-2',
  'card-3',
  'card-4',
];

export function AboutSection({ lang, copy }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="py-24 lg:py-32 bg-[#F8F7F3] text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-12 lg:mb-16">
          <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
            {copy.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-semibold text-[#202A29] leading-[1.25]">
            {copy.heading}
          </h2>
        </div>

        {/* Main Featured Showcase Video Card + Editorial Narrative (Priority 1) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white border border-[#202A29]/10 rounded-sm overflow-hidden mb-16 lg:mb-20"
        >
          <div className="relative aspect-[16/9] lg:aspect-[21/9] w-full bg-[#202A29] overflow-hidden">
            <WaterfallVideo
              id="about-main"
              priority={VIDEO_WATERFALL_PRIORITY['about-main']}
              asset={SITE_CONFIG.videos.aboutMain}
              lang={lang}
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#18201F]/70 to-transparent"
            />
            <p className="absolute bottom-4 inset-x-6 text-xs sm:text-sm text-[#F8F7F3]/90 font-normal">
              {copy.showcaseCaption}
            </p>
          </div>

          <div className="p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <div className="w-12 h-[2px] bg-[#B49A72] mb-5" aria-hidden="true" />
              <p className="text-lg sm:text-xl font-semibold text-[#202A29] leading-relaxed">
                {SITE_CONFIG.brand.combined}
              </p>
              <p className="text-sm text-[#85847E] mt-1">
                {SITE_CONFIG.brand.officialSubtitle[lang]}
              </p>
            </div>
            <div className="lg:col-span-8 space-y-5 text-base sm:text-[17px] leading-[1.85] text-[#292B29]/90">
              {copy.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Four Distinct Discipline Video Cards (Priorities 2, 3, 4, 5) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {copy.cards.map((card, index) => {
            const waterfallId = CARD_WATERFALL_IDS[index] ?? 'card-4';
            return (
              <motion.article
                key={card.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.07,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group bg-white border border-[#202A29]/10 rounded-sm overflow-hidden flex flex-col transition-colors duration-200 hover:border-[#B49A72]/60"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#202A29]">
                  <WaterfallVideo
                    id={waterfallId}
                    priority={VIDEO_WATERFALL_PRIORITY[waterfallId]}
                    asset={CARD_VIDEO_MAP[card.id]}
                    lang={lang}
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#18201F]/45 via-transparent to-transparent"
                  />
                </div>

              <div className="p-7 sm:p-8 flex-1 flex flex-col">
                <div className="flex items-baseline gap-3 mb-3">
                  <span className="text-xs font-semibold tracking-widest text-[#B49A72] tabular-nums">
                    {card.number}
                  </span>
                  <span aria-hidden="true" className="text-[#202A29]/20">
                    /
                  </span>
                  <h3 className="text-xl font-semibold text-[#202A29]">
                    {card.title}
                  </h3>
                </div>
                <p className="text-[15px] leading-[1.85] text-[#85847E]">
                  {card.description}
                </p>
              </div>
            </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
