import { useState } from 'react';
import { ArrowLeft, ArrowRight, Expand } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Language } from '../data/siteConfig';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioCategoryId,
  type PortfolioProject,
} from '../data/projects';
import type { SiteCopy } from '../data/translations';
import { filterPortfolioProjects } from '../utils/consultation';
import { buildWebpSrcSet, getOptimizedImageSources } from '../utils/media';

interface PortfolioSectionProps {
  lang: Language;
  copy: SiteCopy['portfolio'];
  onOpenLightbox: (project: PortfolioProject) => void;
  onOpenAllProjects: () => void;
}

export function PortfolioSection({
  lang,
  copy,
  onOpenLightbox,
  onOpenAllProjects,
}: PortfolioSectionProps) {
  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategoryId>('all');

  const filtered = filterPortfolioProjects(
    PORTFOLIO_PROJECTS,
    activeCategory,
    '',
    lang
  );

  // Show curated editorial selection of up to 8 projects on the Home view
  const displayedProjects =
    activeCategory === 'all' ? filtered.slice(0, 8) : filtered;

  const DirectionArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="portfolio"
      className="py-24 lg:py-32 bg-[#F8F7F3] text-[#292B29]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10 lg:mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#202A29] leading-[1.25]">
              {copy.heading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-[1.85] text-[#85847E]">
              {copy.description}
            </p>
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div
          role="tablist"
          aria-label={lang === 'ar' ? 'تصنيفات معرض الأعمال' : 'Portfolio categories'}
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-10 border-b border-[#202A29]/10"
        >
          {PORTFOLIO_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#202A29] text-[#F8F7F3]'
                    : 'bg-transparent text-[#292B29]/75 hover:text-[#202A29] hover:bg-[#EAE4D9]/70'
                }`}
              >
                {category.label[lang]}
              </button>
            );
          })}
        </div>

        {/* Editorial Architecture Gallery Grid */}
        {displayedProjects.length === 0 ? (
          <div className="py-16 text-center bg-white border border-[#202A29]/10 rounded-sm">
            <p className="text-base text-[#85847E]">{copy.emptyState}</p>
          </div>
        ) : (
          <div
            data-testid="portfolio-grid"
            className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8"
          >
            {displayedProjects.map((project, idx) => {
              // Deliberate asymmetric editorial rhythm on 12-column grid (2 cards per row: 7+5, then 5+7)
              const rowIdx = Math.floor(idx / 2);
              const isFirstInRow = idx % 2 === 0;
              const colSpanClass =
                rowIdx % 2 === 0
                  ? isFirstInRow
                    ? 'md:col-span-7'
                    : 'md:col-span-5'
                  : isFirstInRow
                    ? 'md:col-span-5'
                    : 'md:col-span-7';

              const primaryCatLabel =
                PORTFOLIO_CATEGORIES.find(
                  (c) => c.id === project.primaryCategory
                )?.label[lang] || '';

              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className={`${colSpanClass} group bg-white border border-[#202A29]/10 rounded-sm overflow-hidden flex flex-col transition-colors duration-200 hover:border-[#B49A72]/70`}
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(project)}
                    aria-label={`${copy.viewProject}: ${project.title[lang]}`}
                    className="relative w-full h-[270px] sm:h-[340px] lg:h-[390px] bg-[#EAE4D9] overflow-hidden text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#B49A72]"
                  >
                    {(() => {
                      const imgSources = getOptimizedImageSources(
                        project.images[0].src
                      );
                      const webpSrcSet = buildWebpSrcSet(imgSources);
                      return (
                        <picture className="block w-full h-full">
                          {webpSrcSet && (
                            <source
                              type="image/webp"
                              srcSet={webpSrcSet}
                              sizes="(max-width: 768px) 100vw, 55vw"
                            />
                          )}
                          <img
                            src={imgSources.fallback}
                            alt={project.images[0].alt[lang]}
                            loading={idx < 2 ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                        </picture>
                      );
                    })()}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#18201F]/70 via-[#18201F]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                    <span className="absolute bottom-4 end-4 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#18201F]/85 text-[#F8F7F3] rounded-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                      <Expand className="w-3.5 h-3.5 text-[#B49A72]" aria-hidden="true" />
                      <span>{copy.viewProject}</span>
                    </span>
                  </button>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#85847E] mb-2">
                        <span className="text-[#B49A72] font-medium">
                          {primaryCatLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{copy.photosCount(project.images.length)}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold text-[#202A29] leading-snug mb-2">
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(project)}
                          className="text-start hover:text-[#B49A72] transition-colors cursor-pointer"
                        >
                          {project.title[lang]}
                        </button>
                      </h3>
                      <p className="text-sm text-[#85847E] leading-relaxed line-clamp-2">
                        {project.description[lang]}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Dedicated All Projects Page CTA */}
        <div className="mt-12 lg:mt-14 flex justify-center">
          <button
            type="button"
            onClick={onOpenAllProjects}
            className="inline-flex items-center gap-3 px-8 py-4 text-sm sm:text-base font-medium bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38] rounded-sm transition-colors duration-200 cursor-pointer"
          >
            <span>{copy.viewAllCta}</span>
            <span className="text-[#B49A72] text-xs tabular-nums">
              ({PORTFOLIO_PROJECTS.length})
            </span>
            <DirectionArrow className="w-4 h-4 text-[#B49A72]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
