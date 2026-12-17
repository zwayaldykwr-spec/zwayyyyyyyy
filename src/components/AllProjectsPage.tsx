import { useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, Search } from 'lucide-react';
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

interface AllProjectsPageProps {
  lang: Language;
  copy: SiteCopy['portfolio'];
  onBackHome: () => void;
  onOpenLightbox: (project: PortfolioProject) => void;
}

export function AllProjectsPage({
  lang,
  copy,
  onBackHome,
  onOpenLightbox,
}: AllProjectsPageProps) {
  const [activeCategory, setActiveCategory] =
    useState<PortfolioCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = filterPortfolioProjects(
    PORTFOLIO_PROJECTS,
    activeCategory,
    searchQuery,
    lang
  );

  const BackArrow = lang === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <main className="pt-28 pb-24 lg:pt-32 lg:pb-32 bg-[#F8F7F3] min-h-screen text-[#292B29]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Back link & Header */}
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#202A29] hover:text-[#B49A72] transition-colors mb-8 cursor-pointer"
        >
          <BackArrow className="w-4 h-4" aria-hidden="true" />
          <span>{copy.allProjectsPage.backHome}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-10 border-b border-[#202A29]/12 mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.allProjectsPage.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#202A29]">
              {copy.allProjectsPage.heading}
            </h1>
            <p className="mt-4 text-base text-[#85847E] max-w-2xl leading-[1.8]">
              {copy.allProjectsPage.description}
            </p>
          </div>

          <div className="lg:col-span-5">
            <label htmlFor="portfolio-search" className="sr-only">
              {copy.allProjectsPage.searchPlaceholder}
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#85847E] absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="portfolio-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.allProjectsPage.searchPlaceholder}
                className="w-full bg-white border border-[#202A29]/15 focus:border-[#202A29] focus:outline-none rounded-sm py-3 ps-11 pe-4 text-sm text-[#292B29] placeholder:text-[#85847E]"
              />
            </div>
          </div>
        </div>

        {/* Filter Bar + Result Count */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <div
            role="tablist"
            aria-label={lang === 'ar' ? 'تصنيف المشاريع' : 'Filter projects'}
            className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full"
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
                  className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#202A29] text-[#F8F7F3]'
                      : 'bg-white border border-[#202A29]/12 text-[#292B29]/80 hover:border-[#B49A72]'
                  }`}
                >
                  {category.label[lang]}
                </button>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm text-[#85847E] tabular-nums">
            {copy.allProjectsPage.showingCount(
              filtered.length,
              PORTFOLIO_PROJECTS.length
            )}
          </p>
        </div>

        {/* Full Archive Grid */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-white border border-[#202A29]/10 rounded-sm">
            <p className="text-base text-[#85847E]">{copy.emptyState}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((project) => {
              const catLabel =
                PORTFOLIO_CATEGORIES.find(
                  (c) => c.id === project.primaryCategory
                )?.label[lang] || '';

              return (
                <article
                  key={project.id}
                  className="group bg-white border border-[#202A29]/10 rounded-sm overflow-hidden flex flex-col hover:border-[#B49A72]/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(project)}
                    aria-label={`${copy.viewProject}: ${project.title[lang]}`}
                    className="relative aspect-[4/3] w-full bg-[#EAE4D9] overflow-hidden cursor-pointer"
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
                              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                          )}
                          <img
                            src={imgSources.fallback}
                            alt={project.images[0].alt[lang]}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        </picture>
                      );
                    })()}
                    <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#18201F]/85 text-white rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3.5 h-3.5 text-[#B49A72]" aria-hidden="true" />
                      <span>{copy.viewProject}</span>
                    </span>
                  </button>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#85847E] mb-2">
                        <span className="text-[#B49A72] font-medium">
                          {catLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{copy.photosCount(project.images.length)}</span>
                      </div>
                      <h2 className="text-lg font-semibold text-[#202A29] leading-snug mb-2">
                        <button
                          type="button"
                          onClick={() => onOpenLightbox(project)}
                          className="text-start hover:text-[#B49A72] transition-colors cursor-pointer"
                        >
                          {project.title[lang]}
                        </button>
                      </h2>
                      <p className="text-sm text-[#85847E] leading-relaxed mb-4">
                        {project.description[lang]}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#202A29]/8 text-xs text-[#85847E] flex flex-wrap gap-x-2 gap-y-1">
                      {project.services.map((srv, idx) => (
                        <span key={srv.en} className="inline-flex items-center gap-2">
                          <span>{srv[lang]}</span>
                          {idx < project.services.length - 1 && (
                            <span aria-hidden="true" className="text-[#B49A72]">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
