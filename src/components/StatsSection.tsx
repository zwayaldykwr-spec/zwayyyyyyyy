import { useEffect, useRef, useState } from 'react';
import { SITE_CONFIG, type ImpactStat, type Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';

interface StatsSectionProps {
  lang: Language;
  copy: SiteCopy['stats'];
}

function AnimatedCounter({
  stat,
  lang,
  shouldStart,
}: {
  stat: ImpactStat;
  lang: Language;
  shouldStart: boolean;
}) {
  const [value, setValue] = useState(0);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!shouldStart || hasAnimatedRef.current) return;
    hasAnimatedRef.current = true;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      setValue(stat.target);
      return;
    }

    const duration = 1500;
    const startTime = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth cubic ease-out settling
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * stat.target);
      setValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setValue(stat.target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [shouldStart, stat.target]);

  const prefix = lang === 'ar' ? stat.displayPrefixAr : stat.displayPrefixEn;
  const suffix = lang === 'ar' ? stat.displaySuffixAr : stat.displaySuffixEn;

  return (
    <div className="px-6 sm:px-8 py-8 sm:py-10 flex flex-col items-start">
      <div
        dir="ltr"
        className="text-5xl sm:text-6xl lg:text-[68px] font-semibold tracking-tight text-[#F8F7F3] tabular-nums leading-none mb-4"
        aria-label={`${prefix || ''}${stat.target}${suffix || ''}`}
      >
        {prefix && <span className="text-[#B49A72]">{prefix}</span>}
        <span>{value}</span>
        {suffix && <span className="text-[#B49A72]">{suffix}</span>}
      </div>
      <div className="w-8 h-[1.5px] bg-[#B49A72]/70 mb-4" aria-hidden="true" />
      <p className="text-base sm:text-lg text-[#EAE4D9]/90 font-normal">
        {stat.label[lang]}
      </p>
    </div>
  );
}

export function StatsSection({ lang, copy }: StatsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || inView) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  return (
    <section
      ref={sectionRef}
      id="impact"
      aria-labelledby="impact-heading"
      className="zawaya-cv-section py-20 lg:py-28 bg-[#202A29] text-[#F8F7F3] relative overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-12 border-b border-white/12">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium text-[#B49A72] mb-3 tracking-wide">
              {copy.eyebrow}
            </p>
            <h2
              id="impact-heading"
              className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white leading-[1.3]"
            >
              {copy.heading}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#EAE4D9]/75 leading-[1.8]">
              {copy.subtext}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-white/12 pt-4">
          {SITE_CONFIG.impactStats.map((stat) => (
            <AnimatedCounter
              key={stat.id}
              stat={stat}
              lang={lang}
              shouldStart={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
