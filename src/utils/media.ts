export interface OptimizedImageSources {
  avif480?: string;
  avif800?: string;
  avif1600?: string;
  webp480?: string;
  webp800?: string;
  webp1600?: string;
  fallback: string;
}

/**
 * Maps local /assets/aistudio/*.jpg project & service photos to their
 * ultra-fast responsive AVIF and WebP derivatives (480w + 800w + 1600w)
 * while keeping the untouched original JPEG as fallback.
 */
export function getOptimizedImageSources(src: string): OptimizedImageSources {
  const match = src.match(/^\/assets\/aistudio\/([^/]+)\.jpg$/i);
  if (!match) {
    return { fallback: src };
  }
  const baseName = match[1];
  return {
    avif480: `/assets/optimized/${baseName}-480.avif`,
    avif800: `/assets/optimized/${baseName}-800.avif`,
    avif1600: `/assets/optimized/${baseName}-1600.avif`,
    webp480: `/assets/optimized/${baseName}-480.webp`,
    webp800: `/assets/optimized/${baseName}-800.webp`,
    webp1600: `/assets/optimized/${baseName}-1600.webp`,
    fallback: src,
  };
}

/**
 * Builds a responsive AVIF srcSet string from optimized derivatives.
 */
export function buildAvifSrcSet(
  sources: OptimizedImageSources
): string | undefined {
  const parts: string[] = [];
  if (sources.avif480) parts.push(`${sources.avif480} 480w`);
  if (sources.avif800) parts.push(`${sources.avif800} 800w`);
  if (sources.avif1600) parts.push(`${sources.avif1600} 1600w`);
  return parts.length > 0 ? parts.join(', ') : undefined;
}

/**
 * Builds a responsive WebP srcSet string from optimized derivatives.
 */
export function buildWebpSrcSet(
  sources: OptimizedImageSources
): string | undefined {
  const parts: string[] = [];
  if (sources.webp480) parts.push(`${sources.webp480} 480w`);
  if (sources.webp800) parts.push(`${sources.webp800} 800w`);
  if (sources.webp1600) parts.push(`${sources.webp1600} 1600w`);
  return parts.length > 0 ? parts.join(', ') : undefined;
}

/**
 * Returns true if the user's browser explicitly requested data saving.
 */
export function isSaveDataEnabled(
  connection?: { saveData?: boolean } | null
): boolean {
  return Boolean(connection?.saveData);
}
