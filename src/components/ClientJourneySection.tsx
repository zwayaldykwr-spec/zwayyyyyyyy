import { useEffect, useRef, useState } from 'react';
import { Box, Compass, KeyRound, Layers, type LucideIcon } from 'lucide-react';
import { BrandPatternMark } from './BrandPatternLayer';

interface JourneyPhase {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const JOURNEY_PHASES: readonly JourneyPhase[] = [
  {
    id: 'consultation-concept',
    stepNumber: '01',
    title: 'المعاينة والفكرة',
    description:
      'دراسة المساحة وفهم ذوقك واحتياجات المشروع لوضع تصور معماري أولي متكامل.',
    Icon: Compass,
  },
  {
    id: 'design-3d-vr',
    stepNumber: '02',
    title: 'التصميم 3D والواقع الافتراضي',
    description:
      'تحويل الفكرة إلى مجسم ثلاثي الأبعاد وجولة افتراضية تعيش تفاصيلها قبل التنفيذ.',
    Icon: Box,
  },
  {
    id: 'materials-approval',
    stepNumber: '03',
    title: 'اعتماد الخامات',
    description:
      'انتقاء الرخام والأخشاب والإضاءة والتشطيبات بدقة عالية تضمن الفخامة والاستدامة.',
    Icon: Layers,
  },
  {
    id: 'execution-handover',
    stepNumber: '04',
    title: 'التنفيذ وتسليم المفتاح',
    description:
      'إشراف هندسي متكامل في الموقع حتى استلام مساحتك جاهزة تماماً كما تخيلتها.',
    Icon: KeyRound,
  },
] as const;

/**
 * Isolated Section: "رحلة العميل في زوايا" (Client Journey Architectural Timeline).
 * Scoped cleanly with `zawaya-journey-*` classes; zero global CSS modifications.
 * Desktop (lg+): Horizontal RTL glowing gold rail connecting 4 geometric diamond nodes & cards.
 * Mobile/Tablet (<lg): Smooth vertical timeline along the right edge with diamond nodes.
 */
export function ClientJourneySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [hoveredStep, setHoveredStep] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      dir="rtl"
      aria-labelledby="zawaya-journey-heading"
      data-testid="zawaya-journey-section"
      className="zawaya-journey-section scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-22 lg:py-28 bg-[#FAFAFA] dark:bg-[#0B0B0D] transition-colors duration-300 relative overflow-x-clip"
    >
      <div className="relative z-10 zawaya-journey-container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Architectural Section Header */}
        <header
          className={`relative zawaya-journey-header text-center max-w-2xl mx-auto mb-12 sm:mb-16 py-3 sm:py-4 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <BrandPatternMark variant="heading" testId="pattern-journey" />
          <div className="relative z-10">
            {/* Minimal Eyebrow Flanked by Thin Golden Hairlines */}
            <div className="zawaya-journey-eyebrow inline-flex items-center justify-center gap-3 sm:gap-4 mb-3.5">
              <span
                aria-hidden="true"
                className="h-px w-8 sm:w-12 bg-gradient-to-l from-[#C5A059] dark:from-[#D4AF37] to-transparent"
              />
              <span className="text-xs sm:text-[13px] font-semibold tracking-[0.06em] text-[#9A7835] dark:text-[#E7CA78] whitespace-nowrap">
                منهجية العمل
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 sm:w-12 bg-gradient-to-r from-[#C5A059] dark:from-[#D4AF37] to-transparent"
              />
            </div>

            <h2
              id="zawaya-journey-heading"
              className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#111111] dark:text-white leading-[1.28]"
            >
              رحلة العميل في{' '}
              <span className="text-[#C5A059] dark:text-[#D4AF37]">زوايا</span>
            </h2>

            <p className="mt-3.5 text-sm sm:text-base text-[#57534E] dark:text-[#C8C6C2] leading-relaxed">
              أربع خطوات هندسية واضحة تحوّل فكرتك إلى واقع ملموس بأعلى معايير الدقة.
            </p>
          </div>
        </header>

        {/* DESKTOP (lg+): Horizontal RTL Architectural Timeline */}
        <div
          data-testid="zawaya-journey-desktop"
          className="zawaya-journey-desktop hidden lg:block relative"
        >
          {/* Top Glowing Gold Horizontal Rail (spans center of col 1 to center of col 4) */}
          <div
            aria-hidden="true"
            className="zawaya-journey-rail-desktop pointer-events-none absolute top-[18px] right-[12.5%] left-[12.5%] h-[2px]"
          >
            {/* Subtle structural base rail */}
            <div className="absolute inset-0 rounded-full bg-[#C5A059]/20 dark:bg-[#D4AF37]/18" />
            {/* Animated glowing gold progress fill extending right-to-left */}
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-l from-[#9A7835] via-[#D4AF37] to-[#F3E5AB] shadow-[0_0_12px_rgba(212,175,55,0.65)] origin-right transition-transform duration-1000 ease-out will-change-transform ${
                isVisible ? 'scale-x-100' : 'scale-x-0'
              }`}
            />
          </div>

          <ol className="zawaya-journey-grid grid grid-cols-4 gap-6 items-stretch">
            {JOURNEY_PHASES.map((phase, idx) => {
              const Icon = phase.Icon;
              const isHovered = hoveredStep === phase.id;
              const staggerMs = idx * 120;

              return (
                <li
                  key={phase.id}
                  onMouseEnter={() => setHoveredStep(phase.id)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className="zawaya-journey-step flex flex-col items-center"
                >
                  {/* Diamond Node (❖) centered on the glowing gold rail */}
                  <div className="zawaya-journey-node-wrap relative z-10 flex flex-col items-center mb-6">
                    <div
                      aria-hidden="true"
                      style={{ transitionDelay: `${staggerMs}ms` }}
                      className={`zawaya-journey-diamond relative w-9 h-9 flex items-center justify-center transition-all duration-500 ease-out ${
                        isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                      }`}
                    >
                      {/* Outer subtle ambient glow */}
                      <span
                        className={`absolute inset-0.5 rotate-45 rounded-[4px] bg-[#D4AF37]/25 blur-[6px] transition-opacity duration-300 ${
                          isHovered ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                      {/* Architectural rotated diamond frame */}
                      <span
                        className={`relative w-5 h-5 rotate-45 rounded-[3px] border-[1.5px] bg-[#FAFAFA] dark:bg-[#0B0B0D] flex items-center justify-center transition-all duration-300 ${
                          isHovered
                            ? 'border-[#D4AF37] scale-115 shadow-[0_0_16px_rgba(212,175,55,0.75)]'
                            : 'border-[#C5A059] dark:border-[#D4AF37]/85 shadow-[0_0_10px_rgba(212,175,55,0.35)]'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-[1px] transition-colors duration-300 ${
                            isHovered
                              ? 'bg-[#D4AF37] dark:bg-[#F3E5AB]'
                              : 'bg-[#C5A059] dark:bg-[#D4AF37]'
                          }`}
                        />
                      </span>
                    </div>

                    {/* Fine vertical stem connecting diamond node cleanly into card top */}
                    <span
                      aria-hidden="true"
                      className={`mt-1 w-px h-5 transition-colors duration-300 ${
                        isHovered
                          ? 'bg-gradient-to-b from-[#D4AF37] to-[#D4AF37]/25'
                          : 'bg-gradient-to-b from-[#C5A059]/60 dark:from-[#D4AF37]/50 to-transparent'
                      }`}
                    />
                  </div>

                  {/* Architectural Phase Card */}
                  <div
                    style={{
                      transitionDelay: isVisible ? `${staggerMs}ms` : '0ms',
                    }}
                    className={`w-full flex-1 flex flex-col will-change-transform transition-all duration-600 ease-out ${
                      isVisible
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-5'
                    }`}
                  >
                    <article
                      className={`zawaya-journey-card w-full flex-1 rounded-2xl bg-white dark:bg-[#16161A] border p-6 flex flex-col justify-between text-start will-change-transform transition-all duration-300 ease-out ${
                        isHovered
                          ? '-translate-y-1 border-[#C5A059] dark:border-[#D4AF37]/75 shadow-[0_18px_38px_-20px_rgba(197,160,89,0.45)] dark:shadow-[0_18px_40px_-22px_rgba(212,175,55,0.28)]'
                          : 'border-[#C5A059]/24 dark:border-[#D4AF37]/20 shadow-[0_10px_28px_-22px_rgba(17,17,17,0.12)] dark:shadow-none'
                      }`}
                    >
                    <div>
                      {/* Step Numeral + Thin Gold Hairline + Thin Architectural Icon */}
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="zawaya-gold-numeral text-3xl font-semibold leading-none select-none"
                          >
                            {phase.stepNumber}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`h-px transition-all duration-300 ${
                              isHovered
                                ? 'w-10 bg-[#D4AF37]'
                                : 'w-7 bg-[#C5A059]/55 dark:bg-[#D4AF37]/50'
                            }`}
                          />
                        </div>

                        <div
                          aria-hidden="true"
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-300 ${
                            isHovered
                              ? 'border-[#C5A059] dark:border-[#D4AF37]/70 bg-[#C5A059]/12 dark:bg-[#D4AF37]/14 text-[#9A7835] dark:text-[#F3E5AB]'
                              : 'border-[#C5A059]/28 dark:border-[#D4AF37]/25 bg-[#FAFAFA] dark:bg-[#0F0F12] text-[#9A7835] dark:text-[#D4AF37]'
                          }`}
                        >
                          <Icon className="w-5 h-5" strokeWidth={1.6} />
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-[#111111] dark:text-white leading-snug mb-2.5">
                        {phase.title}
                      </h3>

                      <p className="text-sm text-[#4A4743] dark:text-[#D1CFCB] leading-[1.8]">
                        {phase.description}
                      </p>
                    </div>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* MOBILE & TABLET (<lg): Vertical RTL Architectural Timeline on the Right Edge */}
        <div
          data-testid="zawaya-journey-mobile"
          className="zawaya-journey-mobile lg:hidden relative max-w-2xl mx-auto"
        >
          {/* Vertical Glowing Gold Rail aligned cleanly along the right edge */}
          <div
            aria-hidden="true"
            className="zawaya-journey-rail-mobile pointer-events-none absolute top-5 bottom-5 right-[15px] w-[2px]"
          >
            <div className="absolute inset-0 rounded-full bg-[#C5A059]/20 dark:bg-[#D4AF37]/18" />
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-b from-[#9A7835] via-[#D4AF37] to-[#F3E5AB] shadow-[0_0_12px_rgba(212,175,55,0.6)] origin-top transition-transform duration-1000 ease-out will-change-transform ${
                isVisible ? 'scale-y-100' : 'scale-y-0'
              }`}
            />
          </div>

          <ol className="space-y-4 sm:space-y-5">
            {JOURNEY_PHASES.map((phase, idx) => {
              const Icon = phase.Icon;
              const isHovered = hoveredStep === phase.id;
              const staggerMs = idx * 110;

              return (
                <li
                  key={phase.id}
                  onMouseEnter={() => setHoveredStep(phase.id)}
                  onMouseLeave={() => setHoveredStep(null)}
                  className="zawaya-journey-mobile-step relative pr-11 sm:pr-13"
                >
                  {/* Diamond Node (❖) centered on the right vertical rail */}
                  <div
                    aria-hidden="true"
                    style={{ transitionDelay: `${staggerMs}ms` }}
                    className={`zawaya-journey-diamond-mobile absolute top-6 right-0 w-8 h-8 flex items-center justify-center transition-all duration-500 ease-out ${
                      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
                    }`}
                  >
                    <span
                      className={`absolute inset-1 rotate-45 rounded-[3px] bg-[#D4AF37]/25 blur-[5px] transition-opacity duration-300 ${
                        isHovered ? 'opacity-100' : 'opacity-50'
                      }`}
                    />
                    <span
                      className={`relative w-[18px] h-[18px] rotate-45 rounded-[3px] border-[1.5px] bg-[#FAFAFA] dark:bg-[#0B0B0D] flex items-center justify-center transition-all duration-300 ${
                        isHovered
                          ? 'border-[#D4AF37] scale-110 shadow-[0_0_14px_rgba(212,175,55,0.7)]'
                          : 'border-[#C5A059] dark:border-[#D4AF37]/85 shadow-[0_0_8px_rgba(212,175,55,0.35)]'
                      }`}
                    >
                      <span className="w-[7px] h-[7px] rounded-[1px] bg-[#C5A059] dark:bg-[#D4AF37]" />
                    </span>
                  </div>

                  {/* Mobile / Tablet Phase Card */}
                  <div
                    style={{
                      transitionDelay: isVisible ? `${staggerMs}ms` : '0ms',
                    }}
                    className={`will-change-transform transition-all duration-600 ease-out ${
                      isVisible
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-4'
                    }`}
                  >
                    <article
                      className={`zawaya-journey-card-mobile rounded-2xl bg-white dark:bg-[#16161A] border p-5 sm:p-6 will-change-transform transition-all duration-300 ease-out ${
                        isHovered
                          ? '-translate-y-1 border-[#C5A059] dark:border-[#D4AF37]/75 shadow-[0_14px_30px_-18px_rgba(197,160,89,0.4)]'
                          : 'border-[#C5A059]/24 dark:border-[#D4AF37]/20 shadow-[0_8px_24px_-20px_rgba(17,17,17,0.12)] dark:shadow-none'
                      }`}
                    >
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <div className="flex items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          className="zawaya-gold-numeral text-2xl sm:text-3xl font-semibold leading-none select-none"
                        >
                          {phase.stepNumber}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px w-7 bg-[#C5A059]/55 dark:bg-[#D4AF37]/50"
                        />
                      </div>

                      <div
                        aria-hidden="true"
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#C5A059]/28 dark:border-[#D4AF37]/25 bg-[#FAFAFA] dark:bg-[#0F0F12] flex items-center justify-center text-[#9A7835] dark:text-[#D4AF37] shrink-0"
                      >
                        <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={1.6} />
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-[#111111] dark:text-white leading-snug mb-2">
                      {phase.title}
                    </h3>

                    <p className="text-sm text-[#4A4743] dark:text-[#D1CFCB] leading-[1.75]">
                      {phase.description}
                    </p>
                    </article>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
