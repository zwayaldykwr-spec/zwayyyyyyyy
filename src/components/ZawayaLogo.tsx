import { SITE_CONFIG } from '../data/siteConfig';

interface ZawayaLogoProps {
  /** 'auto' adapts wordmark to light/dark theme; 'light' forces white text (e.g. over hero media) */
  tone?: 'auto' | 'light';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Crops the bottom ZAWAYA subtext to display the diamond mark crisp beside the wordmark */
  hideSubtext?: boolean;
}

export function ZawayaLogo({
  tone = 'auto',
  showWordmark = true,
  size = 'md',
  hideSubtext = false,
}: ZawayaLogoProps) {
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

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap shrink-0">
      {hideSubtext ? (
        <span
          className={`relative inline-flex items-start justify-center overflow-hidden shrink-0 ${croppedBoxClass}`}
        >
          <picture className="w-[122%] h-[126%] shrink-0 flex items-start justify-center">
            <source srcSet={SITE_CONFIG.brand.logoWebpPath} type="image/webp" />
            <img
              src={SITE_CONFIG.brand.logoPath}
              alt="شعار زوايا — ZAWAYA"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-full h-full max-w-none object-contain object-top"
            />
          </picture>
        </span>
      ) : (
        <picture className="shrink-0 flex items-center">
          <source srcSet={SITE_CONFIG.brand.logoWebpPath} type="image/webp" />
          <img
            src={SITE_CONFIG.brand.logoPath}
            alt="شعار زوايا — ZAWAYA"
            decoding="async"
            fetchPriority="high"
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
            زوايا
          </span>
          <span
            aria-hidden="true"
            className="text-[#C5A059] dark:text-[#D4AF37] font-light leading-none"
          >
            |
          </span>
          <span className="font-sans tracking-[0.16em] text-[13px] sm:text-[14px] leading-none">
            ZAWAYA
          </span>
        </span>
      )}
    </span>
  );
}
