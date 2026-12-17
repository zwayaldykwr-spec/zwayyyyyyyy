import type { CSSProperties } from 'react';
import { getImagePlaceholder } from '../data/imagePlaceholders';
import {
  buildAvifSrcSet,
  buildWebpSrcSet,
  getOptimizedImageSources,
} from '../utils/media';

interface OptimizedPictureProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  pictureClassName?: string;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  /** When true (e.g. small thumbnails), serve compact 480w AVIF/WebP directly */
  thumbnailOnly?: boolean;
  /** Disable LQIP background (e.g. object-contain lightbox image) */
  disablePlaceholder?: boolean;
}

/**
 * Renders ultra-fast AVIF -> WebP -> JPEG responsive <picture> with an instant
 * 0ms inline WebP LQIP background so images never appear blank on slow networks.
 */
export function OptimizedPicture({
  src,
  alt,
  sizes,
  className = '',
  pictureClassName = 'block w-full h-full',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  thumbnailOnly = false,
  disablePlaceholder = false,
}: OptimizedPictureProps) {
  const sources = getOptimizedImageSources(src);
  const avifSrcSet = thumbnailOnly
    ? sources.avif480
    : buildAvifSrcSet(sources);
  const webpSrcSet = thumbnailOnly
    ? sources.webp480
    : buildWebpSrcSet(sources);
  const placeholder = disablePlaceholder
    ? undefined
    : getImagePlaceholder(src);

  const pictureStyle: CSSProperties | undefined = placeholder
    ? {
        backgroundImage: `url("${placeholder}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : undefined;

  return (
    <picture className={pictureClassName} style={pictureStyle}>
      {avifSrcSet && (
        <source
          type="image/avif"
          srcSet={avifSrcSet}
          sizes={thumbnailOnly ? undefined : sizes}
        />
      )}
      {webpSrcSet && (
        <source
          type="image/webp"
          srcSet={webpSrcSet}
          sizes={thumbnailOnly ? undefined : sizes}
        />
      )}
      <img
        src={sources.fallback}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        referrerPolicy="no-referrer"
        className={className}
      />
    </picture>
  );
}
