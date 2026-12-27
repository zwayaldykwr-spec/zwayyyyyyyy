import { Quote } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { Reveal } from './Reveal';

/**
 * Independent Customer Testimonials section managed from /admin ("إدارة آراء العملاء").
 * Renders null when no visible testimonials exist, ensuring zero visual difference
 * on the public site until the admin explicitly adds testimonials.
 */
export function TestimonialsSection() {
  const { cms } = useSiteContent();
  const visibleItems = cms.testimonials
    .filter((item) => item.visible)
    .sort((a, b) => a.order - b.order);

  if (visibleItems.length === 0) return null;

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="scroll-mt-24 sm:scroll-mt-28 py-14 sm:py-20 bg-[#FAFAFA] dark:bg-[#0B0B0D] transition-colors duration-300 relative overflow-x-clip"
    >
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2
              id="testimonials-heading"
              className="text-2xl sm:text-4xl font-bold text-[#111111] dark:text-white leading-[1.28]"
            >
              {cms.testimonialsSection.heading}
            </h2>
            {cms.testimonialsSection.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-[#57534E] dark:text-[#C8C6C2] leading-relaxed">
                {cms.testimonialsSection.subtitle}
              </p>
            )}
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleItems.map((item, idx) => (
            <Reveal key={item.id} delayMs={Math.min(idx * 50, 180)}>
              <article className="h-full rounded-2xl bg-white dark:bg-[#16161A] border border-[#C5A059]/24 dark:border-[#D4AF37]/20 p-6 flex flex-col justify-between gap-5 shadow-[0_10px_28px_-22px_rgba(17,17,17,0.12)] dark:shadow-none">
                <div>
                  <Quote
                    aria-hidden="true"
                    className="w-7 h-7 text-[#C5A059]/60 dark:text-[#D4AF37]/60 mb-3"
                  />
                  <p className="text-sm sm:text-[15px] text-[#3F3C38] dark:text-[#D6D4D0] leading-[1.85] whitespace-pre-line">
                    {item.quote}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#C5A059]/15 dark:border-white/10 flex items-center gap-3">
                  {item.avatarSrc ? (
                    <img
                      src={item.avatarSrc}
                      alt={item.clientName}
                      loading="lazy"
                      decoding="async"
                      className="w-11 h-11 rounded-full object-cover border border-[#C5A059]/35 shrink-0"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-11 h-11 rounded-full bg-[#C5A059]/15 dark:bg-[#D4AF37]/15 border border-[#C5A059]/35 dark:border-[#D4AF37]/30 flex items-center justify-center text-sm font-bold text-[#9A7835] dark:text-[#F3E5AB] shrink-0"
                    >
                      {item.clientName.trim().slice(0, 1) || 'ز'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold text-[#111111] dark:text-white truncate">
                      {item.clientName}
                    </h3>
                    {item.roleOrCompany && (
                      <p className="text-xs text-[#9A7835] dark:text-[#D4AF37] truncate">
                        {item.roleOrCompany}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
