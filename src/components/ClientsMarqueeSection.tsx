import { useSiteContent } from '../context/SiteContentContext';
import { getLucideIconByName } from './DynamicLucideIcon';
import { BrandPatternLayer } from './BrandPatternLayer';

const CLIENTS_HERO_BACKDROP_SRC = '/assets/brand/zawaya-pattern-gold.png';

/**
 * Section 7A: Smooth Infinite Clients & Partners Marquee layered over a subtle
 * transparent geometric ZAWAYA hero backdrop (blended seamlessly in Light & Dark modes).
 */
export function ClientsMarqueeSection() {
  const { cms } = useSiteContent();
  const visiblePartners = cms.partners
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order);

  if (visiblePartners.length === 0) return null;

  return (
    <section
      id="clients"
      aria-labelledby="clients-heading"
      className="relative py-20 sm:py-28 lg:py-32 bg-[#FAFAFA] dark:bg-[#0B0B0D] transition-colors duration-300 overflow-x-clip"
    >
      {/* Transparent Warm-Gold Geometric Brand Pattern Backdrop behind the section */}
      <div
        aria-hidden="true"
        data-testid="clients-hero-backdrop"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      >
        {/* Repeating subtle brand pattern tile filling the full section width */}
        <BrandPatternLayer opacityClassName="opacity-[0.12]" tileWidthPx={580} />
        {/* Soft radial gold sheen keeping focus centered & blending edges cleanly */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 50%, rgba(212, 175, 55, 0.09) 0%, transparent 68%)',
          }}
        />
        {/* Seamless top/bottom fades to melt backdrop softly into #stats above and Footer below */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#FAFAFA] via-[#FAFAFA]/75 dark:from-[#0B0B0D] dark:via-[#0B0B0D]/72 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#ECE8DF]/55 via-[#FAFAFA]/80 dark:from-[#0B0B0D] dark:via-[#0B0B0D]/78 to-transparent" />
      </div>

      {/* Crisp warm-gold centerpiece mark lifted above "شركاء النجاح" without changing color or shape */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-9 sm:mb-12 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute left-1/2 bottom-full mb-1 sm:mb-2 -translate-x-1/2 w-[155%] min-w-[480px] sm:min-w-[760px] lg:min-w-[1020px] max-w-[1160px] z-0 flex items-center justify-center"
        >
          <img
            src={CLIENTS_HERO_BACKDROP_SRC}
            alt=""
            width={746}
            height={143}
            decoding="async"
            loading="lazy"
            className="relative w-full h-auto object-contain opacity-[0.14] dark:opacity-[0.28]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
            }}
          />
        </div>
        <h2
          id="clients-heading"
          className="relative z-10 text-xl sm:text-3xl font-bold text-[#111111] dark:text-white"
        >
          {cms.clientsSection.heading}
        </h2>
      </div>

      {/* Infinite Marquee Track (dir="ltr" ensures mathematically seamless -50% loop) */}
      <div
        dir="ltr"
        className="zawaya-marquee-wrapper relative z-10 w-full overflow-hidden py-2"
      >
        {/* Subtle edge fades matched to Light (#FAFAFA) and Dark (#0B0B0D) canvases */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-28 bg-gradient-to-r from-[#FAFAFA] dark:from-[#0B0B0D] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-28 bg-gradient-to-l from-[#FAFAFA] dark:from-[#0B0B0D] to-transparent"
        />

        <div className="zawaya-marquee-track">
          {[0, 1].map((groupIndex) => (
            <div
              key={groupIndex}
              aria-hidden={groupIndex === 1}
              className="flex items-stretch gap-4 sm:gap-5 px-2 sm:px-2.5 shrink-0"
            >
              {visiblePartners.map((client) => {
                const CustomIcon = getLucideIconByName(client.iconName);
                const cardClass =
                  'shrink-0 min-w-[210px] sm:min-w-[240px] rounded-2xl bg-white/88 dark:bg-[#16161A]/85 backdrop-blur-md border border-[#C5A059]/26 dark:border-[#D4AF37]/22 px-5 py-4 flex items-center gap-3.5 shadow-[0_6px_22px_-16px_rgba(17,17,17,0.12)] dark:shadow-none';

                const inner = (
                  <>
                    <span
                      aria-hidden={!client.logoSrc}
                      className="w-8 h-8 rounded-lg bg-[#C5A059]/12 dark:bg-[#D4AF37]/14 border border-[#C5A059]/30 dark:border-[#D4AF37]/30 flex items-center justify-center shrink-0 overflow-hidden"
                    >
                      {client.logoSrc ? (
                        <img
                          src={client.logoSrc}
                          alt={client.logoAlt || client.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain p-1"
                        />
                      ) : CustomIcon ? (
                        <CustomIcon
                          className="w-4 h-4 text-[#C5A059] dark:text-[#D4AF37]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
                          <path
                            d="M10 2L18 10L10 18L2 10L10 2Z"
                            stroke="#C5A059"
                            strokeWidth="1.5"
                          />
                        </svg>
                      )}
                    </span>
                    <div className="text-start min-w-0">
                      <p className="text-sm sm:text-[15px] font-semibold text-[#111111] dark:text-white whitespace-nowrap">
                        {client.name}
                      </p>
                      <p className="text-[11px] text-[#78716C] dark:text-white/60 whitespace-nowrap">
                        {client.sector}
                      </p>
                    </div>
                  </>
                );

                return client.url ? (
                  <a
                    key={`${groupIndex}-${client.id}`}
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="rtl"
                    className={`${cardClass} hover:border-[#C5A059] dark:hover:border-[#D4AF37]/60 transition-colors`}
                  >
                    {inner}
                  </a>
                ) : (
                  <div
                    key={`${groupIndex}-${client.id}`}
                    dir="rtl"
                    className={cardClass}
                  >
                    {inner}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
