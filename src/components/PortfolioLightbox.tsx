import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Language } from '../data/siteConfig';
import {
  PORTFOLIO_CATEGORIES,
  type PortfolioProject,
} from '../data/projects';
import type { SiteCopy } from '../data/translations';
import { buildWebpSrcSet, getOptimizedImageSources } from '../utils/media';

interface PortfolioLightboxProps {
  project: PortfolioProject | null;
  lang: Language;
  copy: SiteCopy['portfolio']['lightbox'];
  onClose: () => void;
  onInquireSimilar: (project: PortfolioProject) => void;
}

export function PortfolioLightbox({
  project,
  lang,
  copy,
  onClose,
  onInquireSimilar,
}: PortfolioLightboxProps) {
  const [imageIndex, setImageIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        setImageIndex((prev) =>
          lang === 'ar'
            ? (prev - 1 + project.images.length) % project.images.length
            : (prev + 1) % project.images.length
        );
      } else if (event.key === 'ArrowLeft') {
        setImageIndex((prev) =>
          lang === 'ar'
            ? (prev + 1) % project.images.length
            : (prev - 1 + project.images.length) % project.images.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, lang, onClose]);

  if (!project) return null;

  const activeImage = project.images[imageIndex] || project.images[0];
  const hasMultiple = project.images.length > 1;
  const categoryLabel =
    PORTFOLIO_CATEGORIES.find((c) => c.id === project.primaryCategory)?.label[
      lang
    ] || '';

  const goPrev = () =>
    setImageIndex(
      (prev) => (prev - 1 + project.images.length) % project.images.length
    );
  const goNext = () =>
    setImageIndex((prev) => (prev + 1) % project.images.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.title[lang]}
      className="fixed inset-0 z-[70] bg-[#141A19]/94 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 lg:p-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-6xl max-h-[92vh] bg-[#18201F] border border-white/12 rounded-sm overflow-hidden flex flex-col lg:grid lg:grid-cols-12">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="absolute top-4 end-4 z-20 w-10 h-10 rounded-full bg-[#18201F]/80 border border-white/20 text-white hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Image Stage */}
        <div
          className="lg:col-span-8 relative bg-[#111716] flex flex-col items-center justify-center min-h-[280px] sm:min-h-[420px] lg:min-h-[600px] p-4 sm:p-6 select-none"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || !hasMultiple) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(delta) > 45) {
              if (delta > 0) {
                if (lang === 'ar') goNext();
                else goPrev();
              } else {
                if (lang === 'ar') goPrev();
                else goNext();
              }
            }
            touchStartX.current = null;
          }}
        >
          {(() => {
            const activeSources = getOptimizedImageSources(activeImage.src);
            const webpSrcSet = buildWebpSrcSet(activeSources);
            return (
              <picture className="contents">
                {webpSrcSet && (
                  <source
                    type="image/webp"
                    srcSet={webpSrcSet}
                    sizes="(max-width: 768px) 95vw, 75vw"
                  />
                )}
                <img
                  src={activeSources.fallback}
                  alt={activeImage.alt[lang]}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-h-[56vh] lg:max-h-[72vh] w-auto max-w-full object-contain rounded-xs"
                />
              </picture>
            );
          })()}

          {activeImage.caption && (
            <p className="mt-4 text-xs sm:text-sm text-[#EAE4D9]/80 text-center">
              {activeImage.caption[lang]}
            </p>
          )}

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label={copy.previous}
                className="absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#18201F]/80 border border-white/20 text-white hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors cursor-pointer"
              >
                {lang === 'ar' ? (
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label={copy.next}
                className="absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#18201F]/80 border border-white/20 text-white hover:border-[#B49A72] hover:text-[#B49A72] flex items-center justify-center transition-colors cursor-pointer"
              >
                {lang === 'ar' ? (
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                )}
              </button>

              {/* Thumbnail Strip */}
              <div className="mt-4 flex items-center gap-2.5 overflow-x-auto max-w-full py-1">
                {project.images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setImageIndex(idx)}
                    aria-label={`${project.title[lang]} ${idx + 1}`}
                    className={`w-16 h-12 rounded-xs overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      idx === imageIndex
                        ? 'border-[#B49A72] opacity-100'
                        : 'border-transparent opacity-55 hover:opacity-85'
                    }`}
                  >
                    {(() => {
                      const thumbSources = getOptimizedImageSources(img.src);
                      return (
                        <picture className="block w-full h-full">
                          {thumbSources.webp800 && (
                            <source
                              type="image/webp"
                              srcSet={thumbSources.webp800}
                            />
                          )}
                          <img
                            src={thumbSources.fallback}
                            alt={img.alt[lang]}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </picture>
                      );
                    })()}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto bg-[#202A29] text-[#F8F7F3] border-t lg:border-t-0 lg:border-s border-white/10">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#CBB694] mb-3">
              <span>{categoryLabel}</span>
              {hasMultiple && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {imageIndex + 1} / {project.images.length}
                  </span>
                </>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-semibold text-white leading-snug mb-4">
              {project.title[lang]}
            </h3>

            <p className="text-sm sm:text-[15px] leading-[1.85] text-[#EAE4D9]/82 mb-7">
              {project.description[lang]}
            </p>

            <div className="pt-5 border-t border-white/12">
              <p className="text-xs font-medium text-[#B49A72] mb-3">
                {copy.servicesTitle}
              </p>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-sm text-[#EAE4D9]/90">
                {project.services.map((service, idx) => (
                  <span key={service.en} className="inline-flex items-center gap-2.5">
                    <span>{service[lang]}</span>
                    {idx < project.services.length - 1 && (
                      <span aria-hidden="true" className="text-[#B49A72]/70">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/12">
            <button
              type="button"
              onClick={() => onInquireSimilar(project)}
              className="w-full py-3.5 px-5 text-sm font-semibold bg-[#B49A72] text-[#18201F] hover:bg-[#c6ae87] rounded-sm transition-colors cursor-pointer"
            >
              {copy.inquireSimilar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
