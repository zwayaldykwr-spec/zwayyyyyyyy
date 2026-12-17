import { useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Language } from '../data/siteConfig';
import { SERVICE_CATEGORIES } from '../data/services';
import type { SiteCopy } from '../data/translations';
import { buildWebpSrcSet, getOptimizedImageSources } from '../utils/media';

interface ServicesSectionProps {
  lang: Language;
  copy: SiteCopy['services'];
  onSelectServiceForConsultation: (serviceKey: string) => void;
}

export function ServicesSection({
  lang,
  copy,
  onSelectServiceForConsultation,
}: ServicesSectionProps) {
  const [expandedId, setExpandedId] = useState<string>(SERVICE_CATEGORIES[0].id);
  const DirectionArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="services"
      className="py-24 lg:py-32 bg-[#EAE4D9]/55 border-y border-[#202A29]/8 text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-14 lg:mb-18">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#202A29] leading-[1.25]">
              {copy.heading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.85] text-[#292B29]/80">
              {copy.description}
            </p>
          </div>
        </div>

        {/* Architectural Editorial Service Showcase */}
        <div className="space-y-6">
          {SERVICE_CATEGORIES.map((category, idx) => {
            const isExpanded = expandedId === category.id;
            return (
              <motion.article
                key={category.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`bg-white border rounded-sm overflow-hidden transition-colors duration-200 ${
                  isExpanded
                    ? 'border-[#202A29]/25'
                    : 'border-[#202A29]/10 hover:border-[#B49A72]/60'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  {/* Visual Media Panel */}
                  <div className="lg:col-span-4 relative min-h-[240px] lg:min-h-full bg-[#202A29] overflow-hidden">
                    {(() => {
                      const imgSources = getOptimizedImageSources(category.image);
                      const webpSrcSet = buildWebpSrcSet(imgSources);
                      return (
                        <picture className="block w-full h-full">
                          {webpSrcSet && (
                            <source
                              type="image/webp"
                              srcSet={webpSrcSet}
                              sizes="(max-width: 1024px) 100vw, 34vw"
                            />
                          )}
                          <img
                            src={imgSources.fallback}
                            alt={category.imageAlt[lang]}
                            loading={idx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                          />
                        </picture>
                      );
                    })()}
                  </div>

                  {/* Content & Interactive Details */}
                  <div className="lg:col-span-8 p-7 sm:p-9 lg:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div className="flex items-baseline gap-3">
                          <span className="text-sm font-semibold text-[#B49A72] tabular-nums">
                            {category.index}
                          </span>
                          <span aria-hidden="true" className="text-[#202A29]/25">
                            —
                          </span>
                          <h3 className="text-xl sm:text-2xl font-semibold text-[#202A29]">
                            {category.title[lang]}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? '' : category.id)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#202A29] hover:text-[#B49A72] transition-colors cursor-pointer whitespace-nowrap py-1.5"
                        >
                          <span>
                            {isExpanded ? copy.hideDetails : copy.viewDetails}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? 'rotate-180 text-[#B49A72]' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <p className="text-[15px] sm:text-base leading-[1.85] text-[#85847E] max-w-3xl">
                        {category.summary[lang]}
                      </p>

                      {/* Expanded Service Items Matrix */}
                      {isExpanded && (
                        <div className="mt-7 pt-6 border-t border-[#202A29]/10">
                          <p className="text-xs font-medium text-[#85847E] mb-4">
                            {copy.includedServicesLabel}
                          </p>
                          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-3">
                            {category.items.map((item, itemIdx) => (
                              <li
                                key={item.en}
                                className="flex items-baseline gap-2.5 text-sm sm:text-[15px] text-[#292B29]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="text-xs text-[#B49A72] tabular-nums font-medium shrink-0"
                                >
                                  {String(itemIdx + 1).padStart(2, '0')}
                                </span>
                                <span>{item[lang]}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="mt-7 pt-5 border-t border-[#202A29]/8 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-[#85847E] tabular-nums">
                        {category.items.length}{' '}
                        {lang === 'ar' ? 'تخصصات فرعية' : 'specialized disciplines'}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectServiceForConsultation(
                            category.consultationServiceKey
                          )
                        }
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#202A29] hover:text-[#B49A72] transition-colors cursor-pointer"
                      >
                        <span>{copy.requestService}</span>
                        <DirectionArrow className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
