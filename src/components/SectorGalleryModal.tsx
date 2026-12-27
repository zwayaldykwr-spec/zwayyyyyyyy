import { useEffect, useMemo, useRef } from 'react';
import { ArrowUpLeft, Expand, X } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import type { SectorDefinition } from '../utils/sectorProjects';
import { useSiteContent } from '../context/SiteContentContext';
import {
  DEFAULT_MICRO_SCROLL_PEEK_CONFIG,
  computeMicroScrollPeekOffset,
  getMicroScrollPeekTotalDuration,
  resolvePeekDistance,
} from '../utils/microScrollPeek';
import { OptimizedPicture } from './OptimizedPicture';

interface SectorGalleryModalProps {
  sector: SectorDefinition | null;
  onClose: () => void;
  onOpenProjectLightbox: (project: PortfolioProject) => void;
}

export function SectorGalleryModal({
  sector,
  onClose,
  onOpenProjectLightbox,
}: SectorGalleryModalProps) {
  const { cms, getWhatsAppUrl } = useSiteContent();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const projects = useMemo<PortfolioProject[]>(() => {
    if (!sector) return [];
    return cms.projects
      .filter((p) => p.visible && p.sectorIds.includes(sector.id) && p.images.length > 0)
      .sort((a, b) => a.order - b.order)
      .map((p) => ({
        id: p.id,
        title: { ar: p.title, en: p.titleEn || p.title },
        primaryCategory: p.primaryCategory,
        categories: [p.primaryCategory],
        description: { ar: p.description, en: p.descriptionEn || p.description },
        images: p.images.map((img) => ({
          src: img.src,
          alt: { ar: img.alt || p.title, en: img.alt || p.title },
          ...(img.caption ? { caption: { ar: img.caption, en: img.caption } } : {}),
        })),
        services: p.services.map((s) => ({ ar: s, en: s })),
        featured: p.featured,
      }));
  }, [cms.projects, sector]);

  useEffect(() => {
    if (!sector) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [sector, onClose]);

  // One-time Micro-Scroll Peek on each modal open: after 250ms, smoothly scrolls
  // down 70px, pauses ~350ms, and returns to 0 (~1s total). Immediately cancels on
  // any manual touch/wheel/pointer interaction and cleans up on close.
  useEffect(() => {
    if (!sector) return;

    const container = scrollContainerRef.current;
    if (!container) return;

    container.scrollTop = 0;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let cancelled = false;
    let startTimeoutId: number | null = null;
    let rafId: number | null = null;

    const removeInteractionListeners = () => {
      window.removeEventListener('touchstart', cancelPeek);
      window.removeEventListener('wheel', cancelPeek);
      window.removeEventListener('pointerdown', cancelPeek);
    };

    const cancelPeek = () => {
      if (cancelled) return;
      cancelled = true;
      if (startTimeoutId !== null) {
        window.clearTimeout(startTimeoutId);
        startTimeoutId = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      removeInteractionListeners();
    };

    window.addEventListener('touchstart', cancelPeek, { passive: true });
    window.addEventListener('wheel', cancelPeek, { passive: true });
    window.addEventListener('pointerdown', cancelPeek, { passive: true });

    const { delayMs, peekDistancePx } = DEFAULT_MICRO_SCROLL_PEEK_CONFIG;
    const totalDurationMs = getMicroScrollPeekTotalDuration(
      DEFAULT_MICRO_SCROLL_PEEK_CONFIG
    );

    startTimeoutId = window.setTimeout(() => {
      startTimeoutId = null;
      if (cancelled) return;

      const el = scrollContainerRef.current;
      if (!el) {
        cancelPeek();
        return;
      }

      const peekDistance = resolvePeekDistance(
        el.scrollHeight,
        el.clientHeight,
        peekDistancePx
      );

      if (peekDistance <= 0) {
        cancelPeek();
        return;
      }

      const startTime = performance.now();

      const step = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        el.scrollTop = computeMicroScrollPeekOffset(
          elapsed,
          peekDistance,
          DEFAULT_MICRO_SCROLL_PEEK_CONFIG
        );

        if (elapsed < totalDurationMs) {
          rafId = window.requestAnimationFrame(step);
        } else {
          el.scrollTop = 0;
          rafId = null;
          removeInteractionListeners();
        }
      };

      rafId = window.requestAnimationFrame(step);
    }, delayMs);

    return () => {
      cancelPeek();
    };
  }, [sector]);

  if (!sector) return null;

  const sectorWhatsappUrl = getWhatsAppUrl(
    `مرحباً زوايا، أرغب في الاستفسار عن تصميم وتنفيذ مشروع ضمن قطاع: ${sector.title}`
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector-modal-title"
      className="fixed inset-0 z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] rounded-2xl bg-[#FAFAFA] dark:bg-[#121216] border border-[#C5A059]/35 dark:border-[#D4AF37]/30 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="relative z-10 flex items-start justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5 border-b border-[#C5A059]/20 dark:border-white/10 bg-white dark:bg-[#16161A]">
          <div>
            <span className="block text-xs font-medium text-[#9A7835] dark:text-[#D4AF37] mb-1">
              معرض مشاريع القطاع
            </span>
            <h3
              id="sector-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#111111] dark:text-white"
            >
              {sector.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#57534E] dark:text-[#C8C6C2] max-w-2xl">
              {sector.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق معرض القطاع"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#C5A059]/30 bg-[#FAFAFA] dark:bg-[#1E1E24] text-[#111111] dark:text-white hover:border-[#C5A059] hover:text-[#9A7835] dark:hover:text-[#D4AF37] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Projects Grid */}
        <div
          ref={scrollContainerRef}
          data-testid="sector-modal-scroll-area"
          className="relative z-10 flex-1 overflow-y-auto p-5 sm:p-7"
        >
          {projects.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-[#57534E] dark:text-[#C8C6C2]">
                لا توجد مشاريع مضافة حالياً لهذا القطاع. تواصل معنا لعرض نماذج حصرية لمشروعك.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {projects.map((project) => {
                const cover = project.images[0];
                const isUploaded = cover.src.startsWith('/assets/uploads/');
                return (
                  <article
                    key={project.id}
                    className="group rounded-2xl bg-white dark:bg-[#16161A] border border-[#C5A059]/22 dark:border-white/10 overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProjectLightbox(project)}
                      aria-label={`استعراض صور مشروع ${project.title.ar}`}
                      className="relative w-full aspect-[16/10] overflow-hidden bg-[#141417] text-start cursor-pointer"
                    >
                      {isUploaded ? (
                        <img
                          src={cover.src}
                          alt={cover.alt.ar}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <OptimizedPicture
                          src={cover.src}
                          alt={cover.alt.ar}
                          sizes="(max-width: 768px) 92vw, 44vw"
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                      <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/65 backdrop-blur-sm text-white text-xs font-medium">
                        <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>تكبير العرض</span>
                      </span>
                    </button>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h4 className="text-base sm:text-lg font-bold text-[#111111] dark:text-white leading-snug mb-2">
                          {project.title.ar}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#4A4743] dark:text-[#D1CFCB] leading-[1.75]">
                          {project.description.ar}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#C5A059]/15 dark:border-white/8 flex items-center justify-between gap-2 text-xs text-[#78716C] dark:text-white/60">
                        <span>
                          {project.images.length === 1
                            ? 'صورة عالية الدقة'
                            : project.images.length === 2
                              ? 'صورتان عاليتا الدقة'
                              : `${project.images.length} صور عالية الدقة`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenProjectLightbox(project)}
                          className="font-semibold text-[#9A7835] dark:text-[#D4AF37] hover:underline cursor-pointer"
                        >
                          تفاصيل المشروع
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer Action */}
        <div className="px-5 py-4 sm:px-7 border-t border-[#C5A059]/20 dark:border-white/10 bg-white dark:bg-[#16161A] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#C8C6C2] text-center sm:text-start">
            هل تخطط لمشروع ضمن قطاع {sector.title}؟ فريقنا الهندسي جاهز لخدمتك.
          </p>
          <a
            href={sectorWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#B28D45] dark:bg-[#D4AF37] dark:hover:bg-[#E2BF4C] text-[#111111] font-semibold text-sm transition-colors whitespace-nowrap shrink-0"
          >
            <span>اطلب عرض سعر عبر واتساب</span>
            <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
