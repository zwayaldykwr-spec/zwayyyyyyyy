export interface OptimizedImageSources {
  webp800?: string;
  webp1600?: string;
  fallback: string;
}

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
 * Returns true if the user's browser explicitly requested data saving.
 */
export function isSaveDataEnabled(
  connection?: { saveData?: boolean } | null
): boolean {
  return Boolean(connection?.saveData);
}
