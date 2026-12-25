import { useEffect, useRef } from 'react';
import { computeParallaxOffset } from '../utils/parallax';
import { Reveal } from './Reveal';

const ASTRONAUT_IMAGE_SRC = '/assets/aistudio/1797831237947_accb602e.png';

/**
 * Section 5: Cinematic "رحلة إلى ما وراء الخيال" (Journey Beyond Imagination).
 * 3-Layer floating-above-the-clouds composition adhering strictly to ZAWAYA's
 * White/Gold (Light) and Obsidian/Gold (Dark) luxury identity:
 *   Layer 0 (z-0): Clean cinematic canvas with soft centered golden aura
 *   Layer 1 (z-10): Floating metallic astronaut with slowFloat (5s, -18px) + subtle scroll parallax
 *   Layer 2 (z-20): Sculpted soft volumetric cloud banks enveloping the lower half and melting seamlessly into #stats
 */
export function BeyondImaginationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const astronautParallaxRef = useRef<HTMLDivElement | null>(null);
  const cloudParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // Subtle vertical scroll parallax for gentle floating depth
      const astronautShift = computeParallaxOffset(rect.top, rect.height, vh, -20);
      const cloudShift = computeParallaxOffset(rect.top, rect.height, vh, 10);

      if (astronautParallaxRef.current) {
        astronautParallaxRef.current.style.transform = `translate3d(0, ${astronautShift}px, 0)`;
      }
      if (cloudParallaxRef.current) {
        cloudParallaxRef.current.style.transform = `translate3d(0, ${cloudShift}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-labelledby="beyond-heading"
      className="scroll-mt-20 sm:scroll-mt-24 relative min-h-[76vh] lg:min-h-[84vh] overflow-hidden flex flex-col justify-between bg-gradient-to-b from-[#FAFAFA] via-[#F7F2E8]/80 to-[#FAFAFA] dark:from-[#0B0B0D] dark:via-[#0E0E12] dark:to-[#0B0B0D] transition-colors duration-300"
    >
      {/* LAYER 1 (z-0): Clean Cinematic Backdrop + Soft Golden Central Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* Warm golden atmospheric aura centered directly behind the floating astronaut */}
        <div
          className="absolute left-1/2 top-[58%] -translate-x-1/2 -translate-y-1/2 w-[min(96vw,780px)] h-[min(96vw,780px)] rounded-full blur-3xl opacity-90 dark:opacity-80"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.24) 0%, rgba(243, 229, 171, 0.14) 36%, rgba(197, 160, 89, 0.04) 58%, transparent 74%)',
          }}
        />
        {/* Tighter luminous champagne glow directly behind helmet & torso */}
        <div
          className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[400px] h-[280px] sm:h-[400px] rounded-full blur-2xl opacity-75 dark:opacity-65"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(243, 229, 171, 0.32) 0%, rgba(212, 175, 55, 0.14) 48%, transparent 75%)',
          }}
        />
        {/* Subtle minimal golden stardust specks (strictly warm gold, zero neon/blue) */}
        <svg
          viewBox="0 0 1200 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-45 dark:opacity-55"
        >
          <circle cx="185" cy="215" r="1.6" fill="#D4AF37" fillOpacity="0.55" />
          <circle cx="330" cy="145" r="1.2" fill="#C5A059" fillOpacity="0.45" />
          <circle cx="465" cy="265" r="1.8" fill="#E8CE82" fillOpacity="0.5" />
          <circle cx="755" cy="215" r="1.5" fill="#D4AF37" fillOpacity="0.55" />
          <circle cx="910" cy="155" r="1.3" fill="#F3E5AB" fillOpacity="0.48" />
          <circle cx="1035" cy="290" r="1.7" fill="#C5A059" fillOpacity="0.45" />
          <circle cx="240" cy="380" r="1.3" fill="#D4AF37" fillOpacity="0.4" />
          <circle cx="970" cy="395" r="1.4" fill="#D4AF37" fillOpacity="0.42" />
        </svg>
        {/* Seamless top edge fade so golden aura and stardust dissolve softly into #sectors */}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#FAFAFA] via-[#FAFAFA]/65 dark:from-[#0B0B0D] dark:via-[#0B0B0D]/65 to-transparent" />
      </div>

      {/* Top Centered Editorial Copy (z-30) */}
      <div className="relative z-30 w-full max-w-3xl mx-auto px-6 sm:px-8 pt-20 sm:pt-24 lg:pt-28 text-center">
        <Reveal>
          <h2
            id="beyond-heading"
            className="text-3xl sm:text-5xl lg:text-[56px] font-bold text-[#111111] dark:text-white leading-[1.2] tracking-tight"
          >
            زوايا إبداع يتجدد
          </h2>
          <p className="mt-4 sm:mt-5 text-base sm:text-lg lg:text-[19px] text-[#4A4743] dark:text-[#D6D4D0] leading-[1.9] max-w-2xl mx-auto">
            في زوايا، لا حدود للإبداع. نأخذك في رحلة استثنائية تتجاوز الواقع، حيث
            تلتقي التقنية بالخيال لنصنع تجارب لم تكن تتصورها.
          </p>
        </Reveal>
      </div>

      {/* Floating Stage Container: Astronaut (z-10) + Foreground Sculpted Clouds (z-20) */}
      <div className="relative w-full flex-1 flex items-end justify-center pt-8 sm:pt-10 pb-0 min-h-[390px] sm:min-h-[480px] lg:min-h-[540px]">
        {/* LAYER 2 (z-10): Metallic Silver & Gold Floating Astronaut */}
        <div
          ref={astronautParallaxRef}
          data-testid="beyond-astronaut-parallax"
          className="relative z-10 flex items-center justify-center mb-1 sm:mb-2 will-change-transform pointer-events-none select-none"
        >
          <div
            data-testid="beyond-astronaut-float"
            className="zawaya-slow-float"
          >
            <img
              src={ASTRONAUT_IMAGE_SRC}
              alt="رائد فضاء معدني بلمسات ذهبية يطفو فوق السحاب — رؤية زوايا لما وراء الخيال"
              width={1728}
              height={2304}
              decoding="async"
              loading="eager"
              className="w-[300px] sm:w-[370px] lg:w-[435px] h-auto max-w-[84vw] object-contain drop-shadow-[0_24px_34px_rgba(17,17,17,0.13)] dark:drop-shadow-[0_32px_48px_rgba(0,0,0,0.72)]"
            />
          </div>
        </div>

        {/* LAYER 3 (z-20): Cinematic Volumetric Cloud & Mist Bank enveloping the astronaut's lower half */}
        <div
          aria-hidden="true"
          data-testid="beyond-clouds-layer"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[255px] sm:h-[310px] lg:h-[355px] overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 20%, black 46%, black 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.55) 20%, black 46%, black 100%)',
          }}
        >
          <div
            ref={cloudParallaxRef}
            className="relative w-full h-full will-change-transform"
          >
            {/* LIGHT MODE: Volumetric Creamy White & Warm Champagne Cumulus Cloud Bank (zero dark fade) */}
            <div className="block dark:hidden absolute inset-0">
              {/* Layer A: Warm alabaster/champagne cloud depth shadows so white cumulus billows read in 3D */}
              <svg
                viewBox="0 0 1440 360"
                fill="none"
                preserveAspectRatio="none"
                className="absolute inset-x-[-6%] bottom-[14%] w-[112%] h-[88%] blur-[20px] opacity-90"
              >
                <defs>
                  <linearGradient id="light-cloud-depth" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#EFE7D6" stopOpacity="0.82" />
                    <stop offset="55%" stopColor="#E7DEC9" stopOpacity="0.62" />
                    <stop offset="100%" stopColor="#FAFAFA" stopOpacity="0.96" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 360V210C75 162 155 138 245 168C305 102 415 88 505 142C570 108 655 112 720 156C785 108 878 102 952 146C1035 88 1148 94 1222 158C1305 128 1382 148 1440 194V360H0Z"
                  fill="url(#light-cloud-depth)"
                />
              </svg>

              {/* Layer B: Soft golden sunlight catching the central cloud ridge behind/around astronaut's waist */}
              <div
                className="absolute left-1/2 bottom-[26%] -translate-x-1/2 w-[92%] max-w-[980px] h-36 sm:h-44 rounded-full blur-3xl opacity-80"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(243, 229, 171, 0.52) 0%, rgba(212, 175, 55, 0.16) 46%, transparent 76%)',
                }}
              />

              {/* Layer C: Sculpted creamy-white cumulus cloud billows wrapping across the lower half */}
              <svg
                viewBox="0 0 1440 340"
                fill="none"
                preserveAspectRatio="none"
                className="absolute inset-x-[-5%] bottom-[2%] w-[110%] h-[84%] blur-[12px]"
              >
                <defs>
                  <linearGradient id="light-cloud-billow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                    <stop offset="52%" stopColor="#FAF6EC" stopOpacity="0.96" />
                    <stop offset="100%" stopColor="#FAFAFA" stopOpacity="1" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 340V182C88 134 188 128 274 176C348 118 456 118 534 172C602 138 676 142 732 178C794 136 882 130 956 172C1032 114 1145 118 1225 174C1305 138 1385 148 1440 184V340H0Z"
                  fill="url(#light-cloud-billow)"
                />
              </svg>

              {/* Layer D: Overlapping foreground soft cloud puffs for realistic atmospheric volume */}
              <div
                className="absolute -left-[8%] bottom-[4%] w-[48%] sm:w-[40%] h-40 sm:h-48 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.98) 0%, rgba(246,240,226,0.82) 56%, transparent 80%)',
                }}
              />
              <div
                className="absolute -right-[8%] bottom-[6%] w-[48%] sm:w-[40%] h-40 sm:h-48 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.98) 0%, rgba(246,240,226,0.82) 56%, transparent 80%)',
                }}
              />
              <div
                className="absolute left-[14%] bottom-[16%] w-[36%] sm:w-[28%] h-28 sm:h-36 rounded-full blur-xl opacity-90"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.96) 0%, rgba(248,243,231,0.72) 55%, transparent 80%)',
                }}
              />
              <div
                className="absolute right-[14%] bottom-[14%] w-[36%] sm:w-[28%] h-28 sm:h-36 rounded-full blur-xl opacity-90"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.96) 0%, rgba(248,243,231,0.72) 55%, transparent 80%)',
                }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[78%] sm:w-[58%] h-36 sm:h-44 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.98) 0%, rgba(252,248,240,0.88) 52%, transparent 82%)',
                }}
              />
            </div>

            {/* DARK MODE: Cinematic Smoky Charcoal Cloud Bank kissed with Delicate Warm Gold Rim */}
            <div className="hidden dark:block absolute inset-0">
              {/* Layer A: Luminous smoky warm-gray upper cumulus cloud ridge */}
              <svg
                viewBox="0 0 1440 360"
                fill="none"
                preserveAspectRatio="none"
                className="absolute inset-x-[-6%] bottom-[14%] w-[112%] h-[88%] blur-[20px] opacity-95"
              >
                <defs>
                  <linearGradient id="dark-cloud-ridge" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#4A453E" stopOpacity="0.86" />
                    <stop offset="48%" stopColor="#2C2A28" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#0E0E11" stopOpacity="0.98" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 360V210C75 162 155 138 245 168C305 102 415 88 505 142C570 108 655 112 720 156C785 108 878 102 952 146C1035 88 1148 94 1222 158C1305 128 1382 148 1440 194V360H0Z"
                  fill="url(#dark-cloud-ridge)"
                />
              </svg>

              {/* Layer B: Subtle warm golden glow kissing the upper central cloud edge */}
              <div
                className="absolute left-1/2 bottom-[28%] -translate-x-1/2 w-[88%] max-w-[920px] h-36 sm:h-44 rounded-full blur-3xl opacity-85"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 50%, rgba(212, 175, 55, 0.24) 0%, rgba(197, 160, 89, 0.10) 45%, transparent 75%)',
                }}
              />

              {/* Layer C: Foreground smoky charcoal billowing cumulus clouds shrouding lower half */}
              <svg
                viewBox="0 0 1440 340"
                fill="none"
                preserveAspectRatio="none"
                className="absolute inset-x-[-5%] bottom-[2%] w-[110%] h-[84%] blur-[12px]"
              >
                <defs>
                  <linearGradient id="dark-cloud-billow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3B3835" stopOpacity="0.92" />
                    <stop offset="46%" stopColor="#222123" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#0B0B0D" stopOpacity="1" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 340V182C88 134 188 128 274 176C348 118 456 118 534 172C602 138 676 142 732 178C794 136 882 130 956 172C1032 114 1145 118 1225 174C1305 138 1385 148 1440 184V340H0Z"
                  fill="url(#dark-cloud-billow)"
                />
              </svg>

              {/* Layer D: Overlapping smoky gray-charcoal foreground wisps */}
              <div
                className="absolute -left-[8%] bottom-[4%] w-[48%] sm:w-[40%] h-40 sm:h-48 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(62,58,54,0.82) 0%, rgba(28,27,30,0.88) 54%, transparent 80%)',
                }}
              />
              <div
                className="absolute -right-[8%] bottom-[6%] w-[48%] sm:w-[40%] h-40 sm:h-48 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(62,58,54,0.82) 0%, rgba(28,27,30,0.88) 54%, transparent 80%)',
                }}
              />
              <div
                className="absolute left-[14%] bottom-[16%] w-[36%] sm:w-[28%] h-28 sm:h-36 rounded-full blur-xl opacity-85"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(74,69,62,0.75) 0%, rgba(32,31,34,0.65) 56%, transparent 80%)',
                }}
              />
              <div
                className="absolute right-[14%] bottom-[14%] w-[36%] sm:w-[28%] h-28 sm:h-36 rounded-full blur-xl opacity-85"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 45%, rgba(74,69,62,0.75) 0%, rgba(32,31,34,0.65) 56%, transparent 80%)',
                }}
              />
              <div
                className="absolute left-1/2 -translate-x-1/2 bottom-[2%] w-[78%] sm:w-[58%] h-36 sm:h-44 rounded-full blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 48%, rgba(54,50,45,0.88) 0%, rgba(22,22,26,0.92) 52%, transparent 82%)',
                }}
              />
            </div>
          </div>

          {/* Seamless Bottom Gradient Mask melting invisibly into StatsSection (#FAFAFA / #0B0B0D) */}
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/92 via-30% to-transparent dark:from-[#0B0B0D] dark:via-[#0B0B0D]/92 dark:via-30% to-transparent" />
        </div>
      </div>
    </section>
  );
}
