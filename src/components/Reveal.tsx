import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

type RevealTag = 'div' | 'article' | 'li';

interface RevealProps {
  as?: RevealTag;
  className?: string;
  children: ReactNode;
  /** Delay in milliseconds for subtle staggered entrance */
  delayMs?: number;
  /** Duration in milliseconds matching original Framer Motion choreography */
  durationMs?: number;
  /** Render immediately visible with GPU CSS entrance (zero LCP delay for Hero) */
  immediate?: boolean;
}

type RevealCallback = () => void;

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, RevealCallback>();

function getSharedRevealObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observedCallbacks.get(entry.target);
            if (cb) {
              observedCallbacks.delete(entry.target);
              sharedObserver?.unobserve(entry.target);
              cb();
            }
          }
        }
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.01 }
    );
  }
  return sharedObserver;
}

/**
 * Lightweight, zero-dependency GPU-composited scroll reveal replacing Framer Motion.
 * Eliminates ~446KB of JS while preserving identical cubic-bezier(0.16, 1, 0.3, 1) motion.
 */
export function Reveal({
  as = 'div',
  className = '',
  children,
  delayMs = 0,
  durationMs = 550,
  immediate = false,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate || visible) return;
    const node = ref.current;
    if (!node) return;

    const observer = getSharedRevealObserver();
    if (!observer) {
      setVisible(true);
      return;
    }

    observedCallbacks.set(node, () => setVisible(true));
    observer.observe(node);

    return () => {
      observedCallbacks.delete(node);
      observer.unobserve(node);
    };
  }, [immediate, visible]);

  const style: CSSProperties | undefined = immediate
    ? undefined
    : ({
        '--zawaya-reveal-duration': `${durationMs}ms`,
        '--zawaya-reveal-delay': `${delayMs}ms`,
      } as CSSProperties);

  const revealClass = immediate
    ? `zawaya-hero-enter ${className}`
    : `zawaya-reveal ${visible ? 'zawaya-reveal-visible' : ''} ${className}`;

  if (as === 'article') {
    return (
      <article
        ref={ref as React.RefObject<HTMLElement>}
        className={revealClass}
        style={style}
      >
        {children}
      </article>
    );
  }

  if (as === 'li') {
    return (
      <li
        ref={ref as React.RefObject<HTMLLIElement>}
        className={revealClass}
        style={style}
      >
        {children}
      </li>
    );
  }

  return (
    <div
      ref={ref as React.RefObject<HTMLDivElement>}
      className={revealClass}
      style={style}
    >
      {children}
    </div>
  );
}
