export interface OptimizedImageSources {
  webp800?: string;
  webp1600?: string;
  fallback: string;
}

export const HERO_READY_EVENT = 'zawaya:hero-video-ready';

/**
 * Maps local /assets/aistudio/*.jpg project & service photos to their
 * high-clarity responsive WebP derivatives (800w + 1600w) while keeping
 * the untouched original JPEG as fallback.
 */
export function getOptimizedImageSources(src: string): OptimizedImageSources {
  const match = src.match(/^\/assets\/aistudio\/([^/]+)\.jpg$/i);
  if (!match) {
    return { fallback: src };
  }
  const baseName = match[1];
  return {
    webp800: `/assets/optimized/${baseName}-800.webp`,
    webp1600: `/assets/optimized/${baseName}-1600.webp`,
    fallback: src,
  };
}

/**
 * Builds a responsive WebP srcSet string from optimized derivatives.
 */
export function buildWebpSrcSet(sources: OptimizedImageSources): string | undefined {
  if (sources.webp800 && sources.webp1600) {
    return `${sources.webp800} 800w, ${sources.webp1600} 1600w`;
  }
  return sources.webp1600 || sources.webp800;
}

/**
 * Returns true if the user's browser explicitly requested data saving,
 * so background speculative warmups can be skipped without affecting
 * full-quality on-demand playback.
 */
export function isSaveDataEnabled(
  connection?: { saveData?: boolean } | null
): boolean {
  return Boolean(connection?.saveData);
}

/**
 * Notifies secondary SmartVideo instances that the Hero video has painted
 * its first frame, allowing full-1080p background buffering to begin cleanly.
 */
export function signalHeroVideoReady(): void {
  if (typeof window === 'undefined') return;
  (window as Window & { __zawayaHeroReady?: boolean }).__zawayaHeroReady = true;
  window.dispatchEvent(new CustomEvent(HERO_READY_EVENT));
}

export function isHeroVideoAlreadyReady(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as Window & { __zawayaHeroReady?: boolean }).__zawayaHeroReady
  );
}
