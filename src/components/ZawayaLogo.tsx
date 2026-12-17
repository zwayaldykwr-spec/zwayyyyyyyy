import { SITE_CONFIG } from '../data/siteConfig';

interface ZawayaLogoProps {
  /** 'light' renders original white logo on dark surfaces; 'dark' renders Deep Architectural Green on light surfaces */
  variant: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  /** Crops the small subtext below the geometric diamond emblem for crisp header alignment */
  hideSubtext?: boolean;
}

export function ZawayaLogo({
  variant,
  showWordmark = true,
  size = 'md',
  hideSubtext = false,
}: ZawayaLogoProps) {
  const heightClass =
    size === 'sm' ? 'h-9' : size === 'lg' ? 'h-14' : 'h-11';
  const croppedBoxClass =
    size === 'sm'
      ? 'w-10 h-10'
      : size === 'lg'
        ? 'w-14 h-14'
        : 'w-11 h-11 sm:w-12 sm:h-12';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#202A29]';
  const dividerColor = variant === 'light' ? 'text-[#B49A72]' : 'text-[#B49A72]';

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap shrink-0">
      {hideSubtext ? (
        <span
          className={`relative inline-flex items-start justify-center overflow-hidden shrink-0 ${croppedBoxClass}`}
        >
          <picture className="w-[115%] h-[119%] shrink-0 flex items-start justify-center">
            <source srcSet={SITE_CONFIG.brand.logoWebpPath} type="image/webp" />
            <img
              src={SITE_CONFIG.brand.logoPath}
              alt="ZAWAYA | زوايا"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className={`w-full h-full max-w-none object-contain object-top transition-opacity duration-300 ${
                variant === 'dark' ? 'zawaya-logo-on-light' : ''
              }`}
            />
          </picture>
        </span>
      ) : (
        <picture className="shrink-0 flex items-center">
          <source srcSet={SITE_CONFIG.brand.logoWebpPath} type="image/webp" />
          <img
            src={SITE_CONFIG.brand.logoPath}
            alt="ZAWAYA | زوايا"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className={`${heightClass} w-auto object-contain shrink-0 transition-opacity duration-300 ${
              variant === 'dark' ? 'zawaya-logo-on-light' : ''
            }`}
          />
        </picture>
      )}
      {showWordmark && (
        <span
          className={`inline-flex items-center gap-2 text-base font-semibold tracking-wide leading-none ${textColor}`}
        >
          <span className="font-sans tracking-[0.14em] text-sm sm:text-[15px] leading-none">
            ZAWAYA
          </span>
          <span aria-hidden="true" className={`font-light leading-none ${dividerColor}`}>
            |
          </span>
          <span className="text-base sm:text-[17px] leading-none">زوايا</span>
        </span>
      )}
    </span>
  );
}
