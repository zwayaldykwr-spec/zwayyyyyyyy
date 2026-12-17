import { SITE_CONFIG } from '../data/siteConfig';

interface ZawayaLogoProps {
  /** 'light' renders original white logo on dark surfaces; 'dark' renders Deep Architectural Green on light surfaces */
  variant: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ZawayaLogo({
  variant,
  showWordmark = true,
  size = 'md',
}: ZawayaLogoProps) {
  const heightClass =
    size === 'sm' ? 'h-9' : size === 'lg' ? 'h-14' : 'h-11';
  const textColor = variant === 'light' ? 'text-white' : 'text-[#202A29]';
  const dividerColor = variant === 'light' ? 'text-[#B49A72]' : 'text-[#B49A72]';

  return (
    <span className="inline-flex items-center gap-3 py-1 select-none whitespace-nowrap shrink-0">
      <img
        src={SITE_CONFIG.brand.logoPath}
        alt="ZAWAYA | زوايا"
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain shrink-0 transition-opacity duration-300 ${
          variant === 'dark' ? 'zawaya-logo-on-light' : ''
        }`}
      />
      {showWordmark && (
        <span
          className={`inline-flex items-center gap-2 text-base font-semibold tracking-wide ${textColor}`}
        >
          <span className="font-sans tracking-[0.14em] text-sm sm:text-[15px]">
            ZAWAYA
          </span>
          <span aria-hidden="true" className={`font-light ${dividerColor}`}>
            |
          </span>
          <span className="text-base sm:text-[17px]">زوايا</span>
        </span>
      )}
    </span>
  );
}
