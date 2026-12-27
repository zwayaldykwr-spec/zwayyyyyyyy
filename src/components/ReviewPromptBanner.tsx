import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { REVIEW_PROMPT_DISMISSED_KEY } from '../utils/reviews';

interface ReviewPromptBannerProps {
  onRateNow: () => void;
}

const AUTO_DISMISS_MS = 4500;
const EXIT_ANIMATION_MS = 520;

/**
 * Ultra-slim floating Customer Reviews welcome notification bar positioned cleanly
 * below the fixed navbar over the upper dark area of the Hero section.
 * Appears immediately on site entry, auto-dismisses smoothly after 4.5s
 * (pausing on hover/touch/focus), and stays dismissed for the rest of the
 * browser session via sessionStorage.
 */
export function ReviewPromptBanner({ onRateNow }: ReviewPromptBannerProps) {
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const isPausedRef = useRef(false);
  const isDismissedRef = useRef(false);
  const remainingMsRef = useRef(AUTO_DISMISS_MS);
  const lastResumeAtRef = useRef<number | null>(null);
  const dismissTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  const markSessionSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(REVIEW_PROMPT_DISMISSED_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const hideSmoothly = useCallback(() => {
    if (isDismissedRef.current) return;
    isDismissedRef.current = true;
    markSessionSeen();
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    setIsVisible(false);
    unmountTimerRef.current = window.setTimeout(() => {
      setMounted(false);
      unmountTimerRef.current = null;
    }, EXIT_ANIMATION_MS);
  }, [markSessionSeen]);

  const scheduleAutoDismiss = useCallback(() => {
    if (isDismissedRef.current || isPausedRef.current) return;
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
    }
    lastResumeAtRef.current = Date.now();
    dismissTimerRef.current = window.setTimeout(() => {
      hideSmoothly();
    }, Math.max(0, remainingMsRef.current));
  }, [hideSmoothly]);

  const pauseAutoDismiss = useCallback(() => {
    if (isPausedRef.current || isDismissedRef.current) return;
    isPausedRef.current = true;
    if (dismissTimerRef.current !== null) {
      window.clearTimeout(dismissTimerRef.current);
      dismissTimerRef.current = null;
    }
    if (lastResumeAtRef.current !== null) {
      const elapsed = Date.now() - lastResumeAtRef.current;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
      lastResumeAtRef.current = null;
    }
  }, []);

  const resumeAutoDismiss = useCallback(() => {
    if (!isPausedRef.current || isDismissedRef.current) return;
    isPausedRef.current = false;
    scheduleAutoDismiss();
  }, [scheduleAutoDismiss]);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(REVIEW_PROMPT_DISMISSED_KEY) === '1') {
        return;
      }
    } catch {
      // Ignore storage restrictions
    }

    let cancelled = false;
    let rafId1 = 0;
    let rafId2 = 0;

    setMounted(true);
    rafId1 = window.requestAnimationFrame(() => {
      if (cancelled || isDismissedRef.current) return;
      rafId2 = window.requestAnimationFrame(() => {
        if (cancelled || isDismissedRef.current) return;
        markSessionSeen();
        setIsVisible(true);
        remainingMsRef.current = AUTO_DISMISS_MS;
        scheduleAutoDismiss();
      });
    });

    return () => {
      cancelled = true;
      if (rafId1) window.cancelAnimationFrame(rafId1);
      if (rafId2) window.cancelAnimationFrame(rafId2);
      clearTimers();
    };
  }, [clearTimers, markSessionSeen, scheduleAutoDismiss]);

  const handleRateClick = () => {
    hideSmoothly();
    onRateNow();
  };

  if (!mounted) return null;

  return (
    <aside
      dir="rtl"
      role="status"
      aria-live="polite"
      aria-label="دعوة لتقييم تجربتك مع زوايا"
      data-testid="review-prompt-banner"
      data-visible={isVisible ? 'true' : 'false'}
      onMouseEnter={pauseAutoDismiss}
      onMouseLeave={resumeAutoDismiss}
      onTouchStart={pauseAutoDismiss}
      onTouchEnd={resumeAutoDismiss}
      onFocus={pauseAutoDismiss}
      onBlur={resumeAutoDismiss}
      className={`fixed top-[84px] sm:top-[92px] left-3 right-3 max-w-[440px] mx-auto z-30 rounded-full bg-black/75 backdrop-blur-md border border-[#D4AF37]/35 shadow-[0_10px_28px_-10px_rgba(0,0,0,0.55)] py-1.5 sm:py-2 px-2.5 sm:px-3 text-white transform transition-all duration-500 ease-out will-change-transform ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 -translate-y-3 pointer-events-none'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 min-w-0">
        {/* Small Zawaya logo icon (24px–28px) */}
        <img
          src="/assets/logo/zawaya-gold-favicon.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-contain shrink-0 ring-1 ring-[#D4AF37]/35 bg-[#0B0B0D] p-0.5"
        />

        {/* Concise Arabic invitation text */}
        <p className="flex-1 min-w-0 text-[10.5px] sm:text-[13px] font-medium leading-snug text-white/95 text-center sm:text-start">
          هل سبق وتعاملت مع زوايا؟ قيّم تجربتك{' '}
          <span className="whitespace-nowrap">معنا&nbsp;⭐</span>
        </p>

        {/* Compact gold CTA button */}
        <button
          type="button"
          onClick={handleRateClick}
          className="inline-flex items-center justify-center py-1 px-2 sm:px-2.5 rounded-full bg-[#C5A059] hover:bg-[#D4AF37] text-[#111111] text-[11px] sm:text-xs font-semibold leading-none whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
        >
          قيّم الآن
        </button>

        {/* Subtle close X icon button */}
        <button
          type="button"
          onClick={hideSmoothly}
          aria-label="إغلاق التنبيه"
          className="inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-white/65 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
