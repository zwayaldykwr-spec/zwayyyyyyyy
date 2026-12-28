const GOLD_TILE_SRC = '/assets/brand/zawaya-pattern-tile.png';
const GOLD_MARK_SRC = '/assets/brand/zawaya-pattern-gold.png';

export type BrandPatternVariant = 'tiled' | 'framed';
export type BrandPatternMarkVariant = 'heading' | 'stats';

interface BrandPatternLayerProps {
  variant?: BrandPatternVariant;
  opacityClassName?: string;
  tileWidthPx?: number;
  className?: string;
  testId?: string;
}

interface BrandPatternMarkProps {
  variant?: BrandPatternMarkVariant;
  className?: string;
  testId?: string;
}

/**
 * Reusable, non-interactive decorative ZAWAYA geometric brand pattern layer.
 * Strictly renders in dark mode behind content (z-0, pointer-events: none)
 * using the exact pre-tinted warm gold (#D4AF37) pattern extracted from the
 * official ZAWAYA geometric mark.
 */
export function BrandPatternLayer({
  variant = 'tiled',
  opacityClassName = 'opacity-[0.075]',
  tileWidthPx = 620,
  className = '',
  testId,
}: BrandPatternLayerProps) {
  const maskImage =
    variant === 'framed'
      ? 'radial-gradient(ellipse 52% 62% at 50% 56%, transparent 0%, transparent 56%, black 96%)'
      : 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      className={`hidden dark:block pointer-events-none select-none absolute inset-0 z-0 overflow-hidden ${opacityClassName} ${className}`}
      style={{
        backgroundImage: `url('${GOLD_TILE_SRC}')`,
        backgroundRepeat: 'repeat',
        backgroundPosition: 'center top',
        backgroundSize: `${tileWidthPx}px auto`,
        WebkitMaskImage: maskImage,
        maskImage,
      }}
    />
  );
}

/**
 * Single crisp warm-gold geometric ZAWAYA centerpiece mark matching the
 * Success Partners section backdrop — intended exclusively behind key section
 * headings or once behind the Stats counters without tiling across the page.
 */
export function BrandPatternMark({
  variant = 'heading',
  className = '',
  testId,
}: BrandPatternMarkProps) {
  const widthClass =
    variant === 'stats'
      ? 'w-[125%] min-w-[540px] sm:min-w-[920px] lg:min-w-[1240px] max-w-[1360px]'
      : 'w-[155%] min-w-[480px] sm:min-w-[760px] lg:min-w-[1020px] max-w-[1160px]';

  const positionClass =
    variant === 'stats'
      ? 'top-1/2 -translate-y-1/2'
      : 'bottom-full mb-1 sm:mb-2';

  const horizontalFade =
    'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)';

  return (
    <div
      aria-hidden="true"
      data-testid={testId}
      className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 ${positionClass} z-0 flex items-center justify-center ${widthClass} ${className}`}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(212, 175, 55, 0.08) 0%, transparent 66%)',
        }}
      />
      <img
        src={GOLD_MARK_SRC}
        alt=""
        width={746}
        height={143}
        decoding="async"
        loading="lazy"
        className="relative w-full h-auto object-contain opacity-[0.14] dark:opacity-[0.28]"
        style={{
          WebkitMaskImage: horizontalFade,
          maskImage: horizontalFade,
        }}
      />
    </div>
  );
}

