import { useEffect, useId, useRef, useState } from 'react';
import {
  formatCounterDisplay,
  type LuxuryCounterItem,
} from '../utils/sectorProjects';
import {
  computeCountUpValue,
  computeSegmentProgress,
  computeTimelineScrollProgress,
} from '../utils/statsTimeline';
import { useSiteContent } from '../context/SiteContentContext';
import { BrandPatternMark } from './BrandPatternLayer';

interface CurveConnectorProps {
  direction: 'rtl-to-ltr' | 'ltr-to-rtl';
  progress: number;
  segmentIndex: number;
}

interface StarburstAnchorProps {
  cx: number;
  cy: number;
  glowGradientId: string;
  starGradientId: string;
  active: boolean;
  delaySeconds: number;
  scale?: number;
}

function GoldStarburstAnchor({
  cx,
  cy,
  glowGradientId,
  starGradientId,
  active,
  delaySeconds,
  scale = 1,
}: StarburstAnchorProps) {
  return (
    <g
      transform={`translate(${cx} ${cy}) scale(${scale})`}
      style={{
        opacity: active ? 1 : 0.42,
        transition: 'opacity 550ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Warm golden aura halo */}
      <circle
        r={active ? 18 : 13}
        fill={`url(#${glowGradientId})`}
        className="zawaya-star-pulse"
        style={{ animationDelay: `${delaySeconds}s` }}
      />
      {/* 4-point luxury gold starburst + subtle diagonal glints */}
      <g
        className="zawaya-star-pulse"
        style={{ animationDelay: `${delaySeconds}s` }}
      >
        <path
          d="M 0 -10.5 L 2.2 -2.2 L 10.5 0 L 2.2 2.2 L 0 10.5 L -2.2 2.2 L -10.5 0 L -2.2 -2.2 Z"
          fill={`url(#${starGradientId})`}
        />
        <path
          d="M -4.2 -4.2 L 0 -1.2 L 4.2 -4.2 L 1.2 0 L 4.2 4.2 L 0 1.2 L -4.2 4.2 L -1.2 0 Z"
          fill="#F3E5AB"
          fillOpacity="0.65"
        />
        <circle r="1.7" fill="#FFF7D6" />
      </g>
    </g>
  );
}

/**
 * Scroll-linked curved dotted SVG path connecting consecutive milestones,
 * anchored at both ends with softly pulsing glowing gold starbursts.
 */
function CurvedGoldConnector({
  direction,
  progress,
  segmentIndex,
}: CurveConnectorProps) {
  const uid = useId().replace(/:/g, '');
  const desktopMaskId = `stats-mask-d-${uid}`;
  const mobileMaskId = `stats-mask-m-${uid}`;
  const strokeGradId = `stats-stroke-${uid}`;
  const starGradId = `stats-star-${uid}`;
  const glowGradId = `stats-glow-${uid}`;

  // Coordinates are evaluated inside a dir="ltr" SVG coordinate system:
  // Right-side milestone center (in RTL start) sits around x=77% on sm+ and x=60% on mobile.
  // Left-side milestone center (in RTL end) sits around x=23% on sm+ and x=40% on mobile.
  const desktopStart = direction === 'rtl-to-ltr' ? { x: 616, y: 24 } : { x: 184, y: 24 };
  const desktopEnd = direction === 'rtl-to-ltr' ? { x: 184, y: 152 } : { x: 616, y: 152 };
  const desktopPath =
    direction === 'rtl-to-ltr'
      ? 'M 616 24 C 616 114, 184 62, 184 152'
      : 'M 184 24 C 184 114, 616 62, 616 152';

  const mobileStart = direction === 'rtl-to-ltr' ? { x: 204, y: 20 } : { x: 136, y: 20 };
  const mobileEnd = direction === 'rtl-to-ltr' ? { x: 136, y: 112 } : { x: 204, y: 112 };
  const mobilePath =
    direction === 'rtl-to-ltr'
      ? 'M 204 20 C 222 72, 118 60, 136 112'
      : 'M 136 20 C 118 72, 222 60, 204 112';

  const dashOffset = 1 - progress;
  const startActive = progress > 0.04;
  const endActive = progress > 0.86;
  const startDelay = segmentIndex * 0.45;
  const endDelay = segmentIndex * 0.45 + 1.1;

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      data-testid={`stats-curve-${segmentIndex}`}
      data-progress={progress.toFixed(2)}
      className="relative w-full pointer-events-none select-none my-2 sm:my-1"
    >
      {/* Desktop & Tablet graceful S-curve */}
      <svg
        viewBox="0 0 800 176"
        fill="none"
        className="hidden sm:block w-full h-36 md:h-44 overflow-visible"
      >
        <defs>
          <linearGradient id={strokeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C5A059" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#F3E5AB" />
          </linearGradient>
          <linearGradient id={starGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="55%" stopColor="#F3E5AB" />
            <stop offset="100%" stopColor="#C5A059" />
          </linearGradient>
          <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#D4AF37" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
          <mask id={desktopMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="176">
            <path
              d={desktopPath}
              pathLength={1}
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="1"
              strokeDashoffset={dashOffset}
            />
          </mask>
        </defs>

        {/* Subtle translucent guide thread */}
        <path
          d={desktopPath}
          stroke="#C5A059"
          strokeOpacity="0.22"
          strokeWidth="1.75"
          strokeDasharray="3 10"
          strokeLinecap="round"
        />

        {/* Scroll-revealed luminous gold dotted thread */}
        <g mask={`url(#${desktopMaskId})`}>
          <path
            d={desktopPath}
            stroke="#D4AF37"
            strokeOpacity="0.24"
            strokeWidth="5"
            strokeDasharray="3 10"
            strokeLinecap="round"
          />
          <path
            d={desktopPath}
            stroke={`url(#${strokeGradId})`}
            strokeOpacity="0.92"
            strokeWidth="2.2"
            strokeDasharray="3 10"
            strokeLinecap="round"
          />
        </g>

        <GoldStarburstAnchor
          cx={desktopStart.x}
          cy={desktopStart.y}
          glowGradientId={glowGradId}
          starGradientId={starGradId}
          active={startActive}
          delaySeconds={startDelay}
        />
        <GoldStarburstAnchor
          cx={desktopEnd.x}
          cy={desktopEnd.y}
          glowGradientId={glowGradId}
          starGradientId={starGradId}
          active={endActive}
          delaySeconds={endDelay}
        />
      </svg>

      {/* Mobile-first alternating S-curve */}
      <svg
        viewBox="0 0 340 132"
        fill="none"
        className="block sm:hidden w-full h-28 overflow-visible"
      >
        <defs>
          <linearGradient id={`${strokeGradId}-m`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C5A059" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#F3E5AB" />
          </linearGradient>
          <linearGradient id={`${starGradId}-m`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="55%" stopColor="#F3E5AB" />
            <stop offset="100%" stopColor="#C5A059" />
          </linearGradient>
          <radialGradient id={`${glowGradId}-m`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F3E5AB" stopOpacity="0.65" />
            <stop offset="45%" stopColor="#D4AF37" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </radialGradient>
          <mask id={mobileMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width="340" height="132">
            <path
              d={mobilePath}
              pathLength={1}
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray="1"
              strokeDashoffset={dashOffset}
            />
          </mask>
        </defs>

        <path
          d={mobilePath}
          stroke="#C5A059"
          strokeOpacity="0.24"
          strokeWidth="1.6"
          strokeDasharray="3 9"
          strokeLinecap="round"
        />

        <g mask={`url(#${mobileMaskId})`}>
          <path
            d={mobilePath}
            stroke="#D4AF37"
            strokeOpacity="0.22"
            strokeWidth="4.5"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
          <path
            d={mobilePath}
            stroke={`url(#${strokeGradId}-m)`}
            strokeOpacity="0.92"
            strokeWidth="2"
            strokeDasharray="3 9"
            strokeLinecap="round"
          />
        </g>

        <GoldStarburstAnchor
          cx={mobileStart.x}
          cy={mobileStart.y}
          glowGradientId={`${glowGradId}-m`}
          starGradientId={`${starGradId}-m`}
          active={startActive}
          delaySeconds={startDelay}
          scale={0.88}
        />
        <GoldStarburstAnchor
          cx={mobileEnd.x}
          cy={mobileEnd.y}
          glowGradientId={`${glowGradId}-m`}
          starGradientId={`${starGradId}-m`}
          active={endActive}
          delaySeconds={endDelay}
          scale={0.88}
        />
      </svg>
    </div>
  );
}

interface TimelineMilestoneProps {
  item: LuxuryCounterItem;
  index: number;
}

/**
 * Free-standing open-canvas milestone (zero box/card border) with its own
 * IntersectionObserver triggering both Fade-in + Slide-up and 0 -> target count-up.
 */
function TimelineMilestone({ item, index }: TimelineMilestoneProps) {
  const milestoneRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const node = milestoneRef.current;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!node || typeof IntersectionObserver === 'undefined' || reducedMotion) {
      setInView(true);
      setDisplayValue(item.target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25, rootMargin: '0px 0px -6% 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [item.target]);

  useEffect(() => {
    if (!inView) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayValue(item.target);
      return;
    }

    let frameId = 0;
    const duration = 1350;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      setDisplayValue(computeCountUpValue(item.target, progress));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        setDisplayValue(item.target);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [inView, item.target]);

  // Alternating horizontal positioning (in RTL: me-auto sits right/start, ms-auto sits left/end)
  const isRightSide = index % 2 === 0;
  const alignmentClass = isRightSide ? 'me-auto' : 'ms-auto';

  return (
    <div
      ref={milestoneRef}
      data-testid={`stats-milestone-${item.id}`}
      data-revealed={inView ? 'true' : 'false'}
      className={`w-[84%] sm:w-[46%] ${alignmentClass} flex flex-col items-center text-center py-5 sm:py-7 transition-all duration-700 ease-out will-change-transform ${
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      }`}
    >
      {/* Giant Serif Metallic Gold Numeral — dir="ltr" keeps + prefix clean and unclipped */}
      <div
        dir="ltr"
        className="zawaya-gold-numeral text-7xl sm:text-8xl lg:text-9xl font-semibold leading-[0.95] tracking-tight select-none px-3 py-1.5"
      >
        {formatCounterDisplay(displayValue, item.prefix)}
      </div>

      {/* Clear bold Arabic description directly beneath the giant numeral */}
      <p className="mt-3 sm:mt-4 text-lg sm:text-xl lg:text-2xl font-bold text-[#111111] dark:text-white leading-snug max-w-[20ch]">
        {item.label}
      </p>

      {/* Delicate architectural gold hairline accent */}
      <span
        aria-hidden="true"
        className="mt-4 block h-px w-12 bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent"
      />
    </div>
  );
}

/**
 * Section 6: Open Canvas Timeline ("إنجازاتنا بلغة الأرقام").
 * Free-standing giant gold serif milestones linked by scroll-drawn curved dotted SVG
 * paths and gently pulsing golden starburst anchors — zero boxes or cards.
 */
export function StatsSection() {
  const { cms } = useSiteContent();
  const visibleStats = cms.stats
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const lastProgressRef = useRef(-1);
  const [timelineProgress, setTimelineProgress] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setTimelineProgress(1);
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const container = timelineRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const next = computeTimelineScrollProgress(
        rect.top,
        rect.height,
        window.innerHeight
      );

      if (Math.abs(next - lastProgressRef.current) > 0.002) {
        lastProgressRef.current = next;
        setTimelineProgress(next);
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const totalSegments = Math.max(0, visibleStats.length - 1);

  return (
    <section
      id="stats"
      aria-label="إحصائيات زوايا"
      className="scroll-mt-20 sm:scroll-mt-24 relative overflow-x-hidden pt-6 pb-20 sm:pt-10 sm:pb-28 lg:pt-12 lg:pb-36 bg-gradient-to-b from-[#FAFAFA] via-[#FDFCFA] to-[#FAFAFA] dark:from-[#0B0B0D] dark:via-[#0E0E12] dark:to-[#0B0B0D] transition-colors duration-300"
    >
      <BrandPatternMark variant="stats" testId="pattern-stats" />
      <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10">
        {/* Open Canvas Timeline */}
        <div ref={timelineRef} className="relative">
          {visibleStats.map((item, index) => {
            const hasNext = index < visibleStats.length - 1;
            const segmentProgress = hasNext
              ? computeSegmentProgress(timelineProgress, index, totalSegments)
              : 0;

            return (
              <div key={item.id}>
                <TimelineMilestone item={item} index={index} />
                {hasNext && (
                  <CurvedGoldConnector
                    direction={index % 2 === 0 ? 'rtl-to-ltr' : 'ltr-to-rtl'}
                    progress={segmentProgress}
                    segmentIndex={index}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
