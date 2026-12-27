import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import {
  computeInteractiveTilt,
  computeParallaxOffset,
  shouldLockHorizontalDrag,
} from '../utils/parallax';
import { Reveal } from './Reveal';

const FLOATING_VILLA_IMAGE_SRC = '/assets/aistudio/1798335719200_1da9392b.jpg';

/**
 * Section 5: Cinematic "زوايا إبداع يتجدد" (Journey Beyond Imagination).
 * 3-Layer floating architectural villa composition adhering strictly to ZAWAYA's
 * White/Gold (Light) and Obsidian/Gold (Dark) luxury identity:
 *   Layer 0 (z-0): Clean cinematic canvas with soft warm golden central aura
 *   Layer 1 (z-10): Floating architectural villa blended seamlessly via mix-blend-mode: lighten
 *                   + soft radial edge mask + slowFloat (5s, -18px) + GPU scroll parallax
 *   Layer 2 (z-20): Delicate atmospheric mist bank melting seamlessly into #stats without obscuring the villa base
 */
const REST_TRANSFORM = 'perspective(1100px) translate3d(0px, 0px, 0px) rotateY(0deg)';
const SPRING_TRANSITION = 'transform 700ms cubic-bezier(0.22, 1.32, 0.36, 1)';

export function BeyondImaginationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const villaDragRef = useRef<HTMLDivElement | null>(null);
  const villaParallaxRef = useRef<HTMLDivElement | null>(null);
  const cloudParallaxRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lockedHorizontal: boolean;
    active: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lockedHorizontal: false,
    active: false,
  });

  const applyTilt = useCallback((deltaX: number, dragging: boolean) => {
    const el = villaDragRef.current;
    if (!el) return;
    if (dragging) {
      const { translateX, rotateY } = computeInteractiveTilt(deltaX);
      el.style.transition = 'none';
      el.style.transform = `perspective(1100px) translate3d(${translateX}px, 0px, 0px) rotateY(${rotateY}deg)`;
    } else {
      el.style.transition = SPRING_TRANSITION;
      el.style.transform = REST_TRANSFORM;
    }
  }, []);

  const resetDrag = useCallback((pointerId?: number) => {
    const state = dragStateRef.current;
    if (pointerId !== undefined && state.pointerId !== pointerId) return;
    const activeId = state.pointerId;
    const el = villaDragRef.current;
    if (el && activeId !== null) {
      try {
        if (el.hasPointerCapture(activeId)) {
          el.releasePointerCapture(activeId);
        }
      } catch {
        // Ignore if pointer capture was already released by the browser
      }
    }
    const wasLocked = state.lockedHorizontal;
    state.pointerId = null;
    state.lockedHorizontal = false;
    state.active = false;
    if (wasLocked) {
      applyTilt(0, false);
    }
  }, [applyTilt]);

  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const state = dragStateRef.current;
    state.pointerId = e.pointerId;
    state.startX = e.clientX;
    state.startY = e.clientY;
    state.active = true;
    state.lockedHorizontal = e.pointerType === 'mouse';

    if (e.pointerType === 'mouse') {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback for synthetic pointer events
      }
      applyTilt(0, true);
    }
  }, [applyTilt]);

  const handlePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (!state.lockedHorizontal) {
      if (!shouldLockHorizontalDrag(dx, dy)) return;
      state.lockedHorizontal = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Safe fallback for synthetic pointer events
      }
    }

    applyTilt(dx, true);
  }, [applyTilt]);

  const handlePointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    resetDrag(e.pointerId);
  }, [resetDrag]);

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

      // Subtle vertical scroll parallax for gentle floating depth (GPU accelerated)
      const villaShift = computeParallaxOffset(rect.top, rect.height, vh, -20);
      const cloudShift = computeParallaxOffset(rect.top, rect.height, vh, 10);

      if (villaParallaxRef.current) {
        villaParallaxRef.current.style.transform = `translate3d(0, ${villaShift}px, 0)`;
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
      className="scroll-mt-20 sm:scroll-mt-24 relative min-h-[78vh] lg:min-h-[88vh] overflow-hidden flex flex-col justify-between bg-gradient-to-b from-[#FAFAFA] via-[#F7F2E8]/80 to-[#FAFAFA] dark:from-[#0B0B0D] dark:via-[#0B0B0D] dark:to-[#0B0B0D] transition-colors duration-300 isolate"
    >
      {/* LAYER 1 (z-0): Clean Cinematic Backdrop + Soft Warm Golden Central Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* Broad low-opacity warm golden aura behind the floating villa for 3D depth */}
        <div
          className="absolute left-1/2 top-[59%] -translate-x-1/2 -translate-y-1/2 w-[min(96vw,820px)] h-[min(96vw,820px)] rounded-full blur-3xl opacity-75 dark:opacity-55"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.28) 0%, rgba(212, 175, 55, 0.12) 38%, rgba(197, 160, 89, 0.04) 60%, transparent 76%)',
          }}
        />
        {/* Tighter soft warm gold halo framing the villa silhouette */}
        <div
          className="absolute left-1/2 top-[57%] -translate-x-1/2 -translate-y-1/2 w-[290px] sm:w-[440px] lg:w-[540px] h-[290px] sm:h-[440px] lg:h-[540px] rounded-full blur-2xl opacity-65 dark:opacity-45"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(243, 229, 171, 0.28) 0%, rgba(212, 175, 55, 0.14) 48%, transparent 76%)',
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

      {/* Top Centered Editorial Copy (z-30) — Unchanged text, font, colors */}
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

      {/* Floating Stage Container: Floating Architectural Villa (z-10) + Delicate Lower Mist (z-20) */}
      <div className="relative w-full flex-1 flex items-center justify-center px-4 pt-2 sm:pt-4 pb-10 sm:pb-14 lg:pb-16 min-h-[380px] sm:min-h-[500px] lg:min-h-[580px]">
        {/* LAYER 2 (z-10): Separate Outer Interactive Drag/3D-Tilt Wrapper (holds mix-blend-lighten so blending stays un-isolated) */}
        <div
          ref={villaDragRef}
          data-testid="beyond-villa-drag"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
          onDragStart={(e) => e.preventDefault()}
          className="relative z-10 flex items-center justify-center will-change-transform cursor-grab active:cursor-grabbing select-none dark:mix-blend-lighten"
          style={{
            touchAction: 'pan-y',
            transform: REST_TRANSFORM,
          }}
        >
          {/* Preserved original scroll parallax layer */}
          <div
            ref={villaParallaxRef}
            data-testid="beyond-villa-parallax"
            className="flex items-center justify-center will-change-transform pointer-events-none"
          >
            {/* Preserved original floating animation layer */}
            <div
              data-testid="beyond-villa-float"
              className="zawaya-slow-float will-change-transform flex items-center justify-center"
            >
              <img
                src={FLOATING_VILLA_IMAGE_SRC}
                alt="فيلا معمارية فاخرة طافية بلمسات ذهبية ومسبح — زوايا إبداع يتجدد"
                width={1728}
                height={2304}
                decoding="async"
                loading="eager"
                draggable={false}
                className="w-[min(92vw,370px)] sm:w-[460px] lg:w-[540px] xl:w-[580px] h-auto object-contain"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle, black 60%, transparent 100%)',
                  maskImage:
                    'radial-gradient(circle, black 60%, transparent 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* LAYER 3 (z-20): Soft low-lying atmospheric mist melting seamlessly into #stats without covering the floating rock & wireframe diamonds */}
        <div
          aria-hidden="true"
          data-testid="beyond-clouds-layer"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[120px] sm:h-[150px] lg:h-[175px] overflow-hidden"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 38%, black 85%, black 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 38%, black 85%, black 100%)',
          }}
        >
          <div
            ref={cloudParallaxRef}
            className="relative w-full h-full will-change-transform opacity-75 dark:opacity-65"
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
