import { SITE_CONFIG } from '../data/siteConfig';
import { useSiteContent } from '../context/SiteContentContext';

interface ZawayaLogoProps {
  /** 'auto' adapts wordmark to light/dark theme; 'light' forces white text (e.g. over hero media) */
  tone?: 'auto' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Crops the bottom ZAWAYA subtext to display the diamond mark crisp beside the wordmark */
  hideSubtext?: boolean;
  /** 'high' for above-the-fold Navbar logo, 'low' for below-the-fold Footer logo */
  priority?: 'high' | 'low';
}

export function ZawayaLogo({
  tone = 'auto',
  showWordmark = true,
  size = 'md',
  hideSubtext = false,
  priority = 'high',
}: ZawayaLogoProps) {
  const { cms } = useSiteContent();
  const primaryLogo = cms.settings.logoPrimarySrc || SITE_CONFIG.brand.logoPath;
  const secondaryLogo = cms.settings.logoSecondarySrc || SITE_CONFIG.brand.logoWebpPath;
  const isCustomPrimary = primaryLogo !== SITE_CONFIG.brand.logoPath;
  const nameAr = cms.settings.siteNameAr || SITE_CONFIG.brand.nameAr;
  const nameEn = cms.settings.siteNameEn || SITE_CONFIG.brand.nameEn;

  const fullHeightClass =
    size === 'sm'
      ? 'h-10'
      : size === 'lg'
        ? 'h-16 sm:h-20'
        : 'h-11 sm:h-12';

  const croppedBoxClass =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
        ? 'w-14 h-14'
        : 'w-10 h-10 sm:w-11 sm:h-11';

  const textColor =
    tone === 'light'
      ? 'text-white'
      : 'text-[#111111] dark:text-white';

  const isHighPriority = priority === 'high';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap shrink-0">
      {hideSubtext ? (
        <span
          className={`relative inline-flex items-start justify-center overflow-hidden shrink-0 ${croppedBoxClass}`}
        >
          <picture className="w-[122%] h-[126%] shrink-0 flex items-start justify-center">
            {!isCustomPrimary && secondaryLogo && (
              <source srcSet={secondaryLogo} type="image/webp" />
            )}
            <img
              src={primaryLogo}
              alt={`شعار ${nameAr} — ${nameEn}`}
              loading={isHighPriority ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={isHighPriority ? 'high' : 'low'}
              referrerPolicy="no-referrer"
              className="w-full h-full max-w-none object-contain object-top"
            />
          </picture>
        </span>
      ) : (
        <picture className="shrink-0 flex items-center">
          {!isCustomPrimary && secondaryLogo && (
            <source srcSet={secondaryLogo} type="image/webp" />
          )}
          <img
            src={primaryLogo}
            alt={`شعار ${nameAr} — ${nameEn}`}
            loading={isHighPriority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={isHighPriority ? 'high' : 'low'}
            referrerPolicy="no-referrer"
            className={`${fullHeightClass} w-auto object-contain shrink-0`}
          />
        </picture>
      )}

      {showWordmark && (
        <span
          className={`inline-flex items-center gap-2 font-semibold leading-none transition-colors duration-200 ${textColor}`}
        >
          <span className="text-base sm:text-[18px] tracking-normal leading-none">
            {nameAr}
          </span>
          <span
            aria-hidden="true"
            className="text-[#C5A059] dark:text-[#D4AF37] font-light leading-none"
          >
            |
          </span>
          <span className="font-sans tracking-[0.16em] text-[13px] sm:text-[14px] leading-none">
            {nameEn}
          </span>
        </span>
      )}
    </span>
  );
}
