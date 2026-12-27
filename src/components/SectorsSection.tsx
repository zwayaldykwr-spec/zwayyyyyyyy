import { ArrowLeft, Building2 } from 'lucide-react';
import type { SectorDefinition, SectorId } from '../utils/sectorProjects';
import { useSiteContent } from '../context/SiteContentContext';
import { DynamicLucideIcon } from './DynamicLucideIcon';
import { BrandPatternMark } from './BrandPatternLayer';
import { OptimizedPicture } from './OptimizedPicture';
import { Reveal } from './Reveal';

interface SectorsSectionProps {
  onSelectSector: (sector: SectorDefinition) => void;
}

/**
 * Section 4: "حلول إبداعية بلا حدود" — Luxury Sectors.
 * Zero empty vertical gaps on mobile, rounded-square visual frames, 2-line copy, and working "المزيد" modal trigger.
 */
export function SectorsSection({ onSelectSector }: SectorsSectionProps) {
  const { cms } = useSiteContent();
  const visibleSectors = cms.sectors
    .filter((sec) => sec.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <section
      id="sectors"
      aria-labelledby="sectors-heading"
      className="relative overflow-x-clip scroll-mt-20 sm:scroll-mt-24 zawaya-cv-section py-16 sm:py-22 lg:py-28 bg-gradient-to-b from-[#FAFAFA] via-white to-[#FAFAFA] dark:from-[#0B0B0D] dark:via-[#101013] dark:to-[#0B0B0D] transition-colors duration-300"
    >
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative text-center max-w-2xl mx-auto mb-10 sm:mb-14 py-3 sm:py-4">
            <BrandPatternMark variant="heading" testId="pattern-sectors" />
            <div className="relative z-10">
              <h2
                id="sectors-heading"
                className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#111111] dark:text-white leading-[1.28]"
              >
                {cms.sectorsSection.heading}
              </h2>
              <p className="mt-3.5 text-sm sm:text-base text-[#57534E] dark:text-[#C8C6C2] leading-relaxed">
                {cms.sectorsSection.subtitle}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {visibleSectors.map((sector, idx) => {
            const sectorDef: SectorDefinition = {
              id: sector.id as SectorId,
              title: sector.title,
              description: sector.description,
              thumbnail: sector.thumbnail,
              thumbnailAlt: sector.thumbnailAlt || sector.title,
              projectIds: cms.projects
                .filter((p) => p.visible && p.sectorIds.includes(sector.id))
                .map((p) => p.id),
            };
            const isUploadedThumb = sector.thumbnail.startsWith('/assets/uploads/');

            return (
              <Reveal key={sector.id} delayMs={Math.min(idx * 40, 200)}>
                <article className="group h-full rounded-2xl bg-[#FAFAFA] dark:bg-[#16161A] border border-[#C5A059]/25 dark:border-[#D4AF37]/20 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_8px_28px_-20px_rgba(17,17,17,0.12)] dark:shadow-none hover:border-[#C5A059] dark:hover:border-[#D4AF37]/60 transition-all duration-200">
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      {/* Rounded-square architectural thumbnail frame */}
                      <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden border border-[#C5A059]/35 dark:border-[#D4AF37]/30 shrink-0 bg-[#18181B]">
                        {isUploadedThumb ? (
                          <img
                            src={sector.thumbnail}
                            alt={sector.thumbnailAlt || sector.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                          />
                        ) : (
                          <OptimizedPicture
                            src={sector.thumbnail}
                            alt={sector.thumbnailAlt || sector.title}
                            sizes="72px"
                            thumbnailOnly
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <DynamicLucideIcon
                            name={sector.iconName}
                            fallback={Building2}
                            className="w-4 h-4 text-[#9A7A3B] dark:text-[#DBBF82] shrink-0"
                          />
                          <span className="text-[11px] font-semibold bg-gradient-to-l from-[#967638] via-[#B8954E] to-[#8C6D32] dark:from-[#E4D19F] dark:via-[#D6B87A] dark:to-[#C1A165] bg-clip-text text-transparent">
                            {cms.sectorsSection.eyebrowLabel}
                          </span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-bold text-[#111111] dark:text-white leading-snug">
                          {sector.title}
                        </h3>
                      </div>
                    </div>

                    <p className="text-sm text-[#4A4743] dark:text-[#D1CFCB] leading-[1.75] line-clamp-2">
                      {sector.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#C5A059]/15 dark:border-white/8 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onSelectSector(sectorDef)}
                      aria-label={`المزيد من مشاريع ${sector.title}`}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl border border-[#C5A059]/45 dark:border-[#D4AF37]/40 bg-white dark:bg-[#1F1F24] text-sm font-semibold text-[#111111] dark:text-white hover:bg-[#C5A059] hover:text-white hover:border-[#C5A059] dark:hover:bg-[#D4AF37] dark:hover:text-[#0B0B0D] dark:hover:border-[#D4AF37] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                    >
                      <span>{cms.sectorsSection.moreButtonLabel}</span>
                      <ArrowLeft
                        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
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
