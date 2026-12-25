import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  CheckCircle2,
  Loader2,
  MessageSquareQuote,
  Send,
  Star,
} from 'lucide-react';
import {
  REVIEW_SERVICE_TYPES,
  computeReviewSummary,
  formatArabicReviewDate,
  getRatingSentimentLabel,
  mergeAndDeduplicateReviews,
  normalizeReviewRecord,
  readStoredReviewsBackup,
  validateReviewInput,
  writeStoredReviewsBackup,
  type ReviewRecord,
} from '../utils/reviews';
import { Reveal } from './Reveal';

interface ReviewsSectionProps {
  focusFormSignal?: number;
}

function StarRow({
  rating,
  sizeClass = 'w-4 h-4',
}: {
  rating: number;
  sizeClass?: string;
}) {
  const filledCount = Math.round(rating);
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`تقييم ${rating} من 5 نجوم`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= filledCount;
        return (
          <Star
            key={star}
            aria-hidden="true"
            className={`${sizeClass} shrink-0 ${
              isFilled
                ? 'fill-[#D4AF37] text-[#D4AF37] dark:fill-[#E7CA78] dark:text-[#E7CA78]'
                : 'fill-transparent text-[#C5A059]/30 dark:text-white/20'
            }`}
          />
        );
      })}
    </div>
  );
}

function getClientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ز';
  if (parts.length === 1) return parts[0].slice(0, 1);
  return `${parts[0].slice(0, 1)} ${parts[1].slice(0, 1)}`;
}

/**
 * Section: "آراء وتقييمات عملائنا" (Persistent Customer Reviews & Ratings).
 * Connects directly to `/api/reviews` (Supabase `public.reviews` + server backup JSON)
 * with client `localStorage` backup so reviews persist seamlessly across reloads and outages.
 */
export function ReviewsSection({ focusFormSignal = 0 }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<ReviewRecord[]>(() =>
    readStoredReviewsBackup()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [clientName, setClientName] = useState('');
  const [projectType, setProjectType] = useState<string>(REVIEW_SERVICE_TYPES[0]);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState<
    Partial<Record<'client_name' | 'project_type' | 'rating' | 'comment', string>>
  >({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [highlightForm, setHighlightForm] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const formCardRef = useRef<HTMLDivElement | null>(null);

  const summary = useMemo(() => computeReviewSummary(reviews), [reviews]);

  const loadReviews = useCallback(async () => {
    const localBackup = readStoredReviewsBackup();
    try {
      const response = await fetch('/api/reviews', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to load reviews');
      }
      const data = (await response.json()) as { reviews?: unknown[] };
      const fetched = Array.isArray(data.reviews)
        ? data.reviews
            .map((item) => normalizeReviewRecord(item))
            .filter((item): item is ReviewRecord => item !== null)
        : [];
      const merged = mergeAndDeduplicateReviews(fetched, localBackup);
      setReviews(merged);
      writeStoredReviewsBackup(merged);
    } catch {
      if (localBackup.length > 0) {
        setReviews(localBackup);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!focusFormSignal) return;
    setHighlightForm(true);
    const focusTimer = window.setTimeout(() => {
      formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameInputRef.current?.focus({ preventScroll: true });
    }, 180);
    const clearTimer = window.setTimeout(() => setHighlightForm(false), 2400);
    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusFormSignal]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeStarValue = hoverRating || rating;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateReviewInput({
      client_name: clientName,
      project_type: projectType,
      rating,
      comment,
    });

    if (!validation.valid || !validation.sanitized) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(validation.sanitized),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        review?: unknown;
        reviews?: unknown[];
        error?: string;
        fields?: Partial<
          Record<'client_name' | 'project_type' | 'rating' | 'comment', string>
        >;
      };

      if (!response.ok) {
        if (payload.fields) {
          setFormErrors(payload.fields);
        }
        setSubmitError(
          payload.error || 'تعذر إرسال التقييم حالياً. يرجى المحاولة مرة أخرى.'
        );
        return;
      }

      const savedReview = normalizeReviewRecord(payload.review);
      const serverList = Array.isArray(payload.reviews)
        ? payload.reviews
            .map((item) => normalizeReviewRecord(item))
            .filter((item): item is ReviewRecord => item !== null)
        : [];

      setReviews((prev) => {
        const merged = mergeAndDeduplicateReviews(
          savedReview ? [savedReview] : [],
          serverList,
          prev
        );
        writeStoredReviewsBackup(merged);
        return merged;
      });

      setClientName('');
      setProjectType(REVIEW_SERVICE_TYPES[0]);
      setRating(0);
      setHoverRating(0);
      setComment('');
      setToastMessage('شكراً لمشاركتك! تم حفظ تقييمك بنجاح وسيظهر مباشرة لعملائنا.');
    } catch {
      const fallbackRecord: ReviewRecord = {
        id: `offline-${Date.now()}`,
        client_name: validation.sanitized.client_name,
        project_type: validation.sanitized.project_type,
        rating: validation.sanitized.rating,
        comment: validation.sanitized.comment,
        is_approved: true,
        created_at: new Date().toISOString(),
      };
      setReviews((prev) => {
        const merged = mergeAndDeduplicateReviews([fallbackRecord], prev);
        writeStoredReviewsBackup(merged);
        return merged;
      });
      setClientName('');
      setProjectType(REVIEW_SERVICE_TYPES[0]);
      setRating(0);
      setHoverRating(0);
      setComment('');
      setToastMessage('شكراً لمشاركتك! تم حفظ تقييمك محلياً بنجاح.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="scroll-mt-24 sm:scroll-mt-28 py-16 sm:py-22 lg:py-28 bg-[#FAFAFA] dark:bg-[#0B0B0D] transition-colors duration-300 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <h2
              id="reviews-heading"
              className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#111111] dark:text-white leading-[1.28]"
            >
              آراء وتقييمات عملائنا
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-[#57534E] dark:text-[#C8C6C2] leading-relaxed">
              ثقة عملائنا هي المعيار الحقيقي لجودة التصميم ودقة التنفيذ في زوايا.
            </p>
          </div>
        </Reveal>

        {/* Top Asymmetric Split: Summary Card (5 cols) + Interactive Review Form (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-12 sm:mb-14">
          {/* Overall Summary Card */}
          <Reveal className="lg:col-span-5">
            <div className="h-full rounded-[22px] bg-white dark:bg-[#16161A] border border-[#C5A059]/24 dark:border-[#D4AF37]/20 p-6 sm:p-8 flex flex-col justify-between shadow-[0_14px_40px_-24px_rgba(17,17,17,0.10)] dark:shadow-none">
              <div>
                <div className="flex items-center justify-between gap-3 pb-6 border-b border-[#C5A059]/18 dark:border-white/10">
                  <div>
                    <p className="text-sm font-medium text-[#57534E] dark:text-[#C8C6C2] mb-1">
                      متوسط التقييم العام
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span
                        data-testid="reviews-average-rating"
                        className="zawaya-gold-numeral text-5xl sm:text-6xl font-bold leading-none"
                      >
                        {summary.total > 0 ? summary.average.toFixed(1) : '—'}
                      </span>
                      <span className="text-sm font-medium text-[#57534E] dark:text-white/60">
                        / 5
                      </span>
                    </div>
                  </div>

                  <div className="text-end">
                    <StarRow rating={summary.average} sizeClass="w-5 h-5" />
                    <p
                      data-testid="reviews-total-count"
                      className="mt-2 text-xs sm:text-sm font-medium text-[#4A4743] dark:text-[#D4D2CE] tabular-nums"
                    >
                      {summary.total === 0
                        ? 'بانتظار أول تقييم'
                        : summary.total === 1
                          ? 'تقييم واحد موثّق'
                          : summary.total === 2
                            ? 'تقييمان موثّقان'
                            : `${summary.total} تقييمات عملاء`}
                    </p>
                  </div>
                </div>

                {/* Visual 5 → 1 Star Breakdown */}
                <div className="pt-6 space-y-3" aria-label="توزيع التقييمات حسب النجوم">
                  {summary.breakdown.map((row) => (
                    <div
                      key={row.star}
                      className="flex items-center gap-3 text-sm"
                    >
                      <div className="inline-flex items-center gap-1 w-12 shrink-0 text-[#111111] dark:text-white font-medium tabular-nums">
                        <span>{row.star}</span>
                        <Star
                          aria-hidden="true"
                          className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]"
                        />
                      </div>

                      <div className="flex-1 h-2.5 rounded-full bg-[#EFECE6] dark:bg-white/8 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-l from-[#9A7835] via-[#C5A059] to-[#E7CA78] transition-all duration-500"
                          style={{ width: `${row.percentage}%` }}
                        />
                      </div>

                      <span className="w-10 text-end text-xs font-medium text-[#57534E] dark:text-white/65 tabular-nums">
                        {row.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#C5A059]/15 dark:border-white/10">
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-white/65 leading-relaxed">
                  تُعرض جميع التقييمات الحقيقية مباشرة بعد الإرسال، وتُحفظ بشكل دائم
                  لدعم الشفافية وجودة الخدمة.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Interactive "أضف تقييمك الآن" Form */}
          <Reveal delayMs={60} className="lg:col-span-7">
            <div
              ref={formCardRef}
              className={`h-full rounded-[22px] bg-white dark:bg-[#16161A] border p-6 sm:p-8 transition-all duration-300 shadow-[0_14px_40px_-24px_rgba(17,17,17,0.10)] dark:shadow-none ${
                highlightForm
                  ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/30'
                  : 'border-[#C5A059]/24 dark:border-[#D4AF37]/20'
              }`}
            >
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-[#111111] dark:text-white">
                  أضف تقييمك الآن
                </h3>
                <p className="mt-1.5 text-sm text-[#57534E] dark:text-[#C8C6C2]">
                  شاركنا تجربتك مع فريق زوايا خلال ثوانٍ.
                </p>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Client Name */}
                  <div>
                    <label
                      htmlFor="review-client-name"
                      className="block text-sm font-medium text-[#111111] dark:text-white mb-1.5"
                    >
                      الاسم الكامل <span className="text-[#B48A30]">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="review-client-name"
                      name="client_name"
                      type="text"
                      required
                      maxLength={80}
                      autoComplete="name"
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        if (formErrors.client_name) {
                          setFormErrors((prev) => ({ ...prev, client_name: undefined }));
                        }
                      }}
                      placeholder="مثال: أحمد المنصور"
                      className="w-full h-11 px-4 rounded-xl bg-[#FAFAFA] dark:bg-[#0F0F12] border border-[#C5A059]/30 dark:border-white/15 text-sm text-[#111111] dark:text-white placeholder:text-[#8A857E] dark:placeholder:text-white/35 focus:outline-none focus:border-[#C5A059] dark:focus:border-[#D4AF37] focus:ring-2 focus:ring-[#C5A059]/20 transition-colors"
                    />
                    {formErrors.client_name && (
                      <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {formErrors.client_name}
                      </p>
                    )}
                  </div>

                  {/* Service / Project Type */}
                  <div>
                    <label
                      htmlFor="review-project-type"
                      className="block text-sm font-medium text-[#111111] dark:text-white mb-1.5"
                    >
                      نوع الخدمة / المشروع <span className="text-[#B48A30]">*</span>
                    </label>
                    <select
                      id="review-project-type"
                      name="project_type"
                      required
                      value={projectType}
                      onChange={(e) => {
                        setProjectType(e.target.value);
                        if (formErrors.project_type) {
                          setFormErrors((prev) => ({ ...prev, project_type: undefined }));
                        }
                      }}
                      className="w-full h-11 px-4 rounded-xl bg-[#FAFAFA] dark:bg-[#0F0F12] border border-[#C5A059]/30 dark:border-white/15 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#C5A059] dark:focus:border-[#D4AF37] focus:ring-2 focus:ring-[#C5A059]/20 transition-colors"
                    >
                      {REVIEW_SERVICE_TYPES.map((service) => (
                        <option key={service} value={service}>
                          {service}
                        </option>
                      ))}
                    </select>
                    {formErrors.project_type && (
                      <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                        {formErrors.project_type}
                      </p>
                    )}
                  </div>
                </div>

                {/* Interactive 5-Star Selector */}
                <div>
                  <span className="block text-sm font-medium text-[#111111] dark:text-white mb-2">
                    تقييمك للتجربة <span className="text-[#B48A30]">*</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      role="radiogroup"
                      aria-label="اختر عدد النجوم من 1 إلى 5"
                      onMouseLeave={() => setHoverRating(0)}
                      className="inline-flex items-center gap-1.5 p-1.5 rounded-xl bg-[#FAFAFA] dark:bg-[#0F0F12] border border-[#C5A059]/25 dark:border-white/12"
                    >
                      {[1, 2, 3, 4, 5].map((starValue) => {
                        const isActive = starValue <= activeStarValue;
                        return (
                          <button
                            key={starValue}
                            type="button"
                            role="radio"
                            aria-checked={rating === starValue}
                            aria-label={`${starValue} من 5 نجوم`}
                            data-testid={`review-star-${starValue}`}
                            onMouseEnter={() => setHoverRating(starValue)}
                            onFocus={() => setHoverRating(starValue)}
                            onBlur={() => setHoverRating(0)}
                            onClick={() => {
                              setRating(starValue);
                              if (formErrors.rating) {
                                setFormErrors((prev) => ({ ...prev, rating: undefined }));
                              }
                            }}
                            className="p-1.5 rounded-lg transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#C5A059] cursor-pointer"
                          >
                            <Star
                              aria-hidden="true"
                              className={`w-7 h-7 transition-colors duration-150 ${
                                isActive
                                  ? 'fill-[#D4AF37] text-[#D4AF37] dark:fill-[#E7CA78] dark:text-[#E7CA78]'
                                  : 'fill-transparent text-[#C5A059]/35 dark:text-white/25'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    <span className="text-sm font-medium text-[#9A7835] dark:text-[#E7CA78]">
                      {getRatingSentimentLabel(activeStarValue)}
                    </span>
                  </div>
                  {formErrors.rating && (
                    <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {formErrors.rating}
                    </p>
                  )}
                </div>

                {/* Comment */}
                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-sm font-medium text-[#111111] dark:text-white mb-1.5"
                  >
                    رأيك وتعليقك <span className="text-[#B48A30]">*</span>
                  </label>
                  <textarea
                    id="review-comment"
                    name="comment"
                    required
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (formErrors.comment) {
                        setFormErrors((prev) => ({ ...prev, comment: undefined }));
                      }
                    }}
                    placeholder="اكتب رأيك بصراحة حول جودة التصميم، الالتزام بالمواعيد، والتعامل..."
                    className="w-full px-4 py-3 rounded-xl bg-[#FAFAFA] dark:bg-[#0F0F12] border border-[#C5A059]/30 dark:border-white/15 text-sm text-[#111111] dark:text-white placeholder:text-[#8A857E] dark:placeholder:text-white/35 focus:outline-none focus:border-[#C5A059] dark:focus:border-[#D4AF37] focus:ring-2 focus:ring-[#C5A059]/20 transition-colors resize-none"
                  />
                  {formErrors.comment && (
                    <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {formErrors.comment}
                    </p>
                  )}
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/35 border border-red-200 dark:border-red-800/40 rounded-xl px-4 py-2.5"
                  >
                    {submitError}
                  </p>
                )}

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-xl bg-[#C5A059] hover:bg-[#B58F46] dark:bg-[#D4AF37] dark:hover:bg-[#E2BF4C] text-[#111111] font-semibold text-sm transition-colors cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        <span>جاري الإرسال...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>إرسال التقييم</span>
                      </>
                    )}
                  </button>

                  <span className="text-xs text-[#57534E] dark:text-white/55">
                    يظهر تقييمك فوراً في قائمة الآراء.
                  </span>
                </div>
              </form>
            </div>
          </Reveal>
        </div>

        {/* Saved Review Cards List */}
        {isLoading && reviews.length === 0 ? (
          <div
            aria-label="جاري تحميل التقييمات"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-44 rounded-2xl bg-white dark:bg-[#16161A] border border-[#C5A059]/18 dark:border-white/10 p-6 animate-pulse"
              >
                <div className="h-4 w-28 rounded bg-[#EAE6DF] dark:bg-white/10 mb-3" />
                <div className="h-3 w-20 rounded bg-[#F0ECE6] dark:bg-white/8 mb-6" />
                <div className="h-3 w-full rounded bg-[#F0ECE6] dark:bg-white/8 mb-2" />
                <div className="h-3 w-4/5 rounded bg-[#F0ECE6] dark:bg-white/8" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#16161A] border border-dashed border-[#C5A059]/35 dark:border-[#D4AF37]/25 px-6 py-12 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[#C5A059]/12 dark:bg-[#D4AF37]/12 flex items-center justify-center">
              <MessageSquareQuote
                aria-hidden="true"
                className="w-6 h-6 text-[#9A7835] dark:text-[#D4AF37]"
              />
            </div>
            <h3 className="text-lg font-bold text-[#111111] dark:text-white mb-1.5">
              لا توجد تقييمات مضافة بعد
            </h3>
            <p className="text-sm text-[#57534E] dark:text-[#C8C6C2] max-w-md mx-auto">
              كن أول من يشارك تجربته مع زوايا عبر النموذج أعلاه ليظهر تقييمك هنا مباشرة لجميع الزوار.
            </p>
          </div>
        ) : (
          <div
            data-testid="reviews-list"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
          >
            {reviews.map((review) => (
              <article
                key={review.id}
                className="h-full rounded-2xl bg-white dark:bg-[#16161A] border border-[#C5A059]/22 dark:border-[#D4AF37]/18 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_10px_28px_-22px_rgba(17,17,17,0.12)] dark:shadow-none transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        aria-hidden="true"
                        className="w-10 h-10 rounded-full bg-[#C5A059]/15 dark:bg-[#D4AF37]/15 border border-[#C5A059]/35 dark:border-[#D4AF37]/30 flex items-center justify-center text-sm font-bold text-[#9A7835] dark:text-[#F3E5AB] shrink-0"
                      >
                        {getClientInitials(review.client_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-bold text-[#111111] dark:text-white truncate">
                          {review.client_name}
                        </h3>
                        <p className="text-xs font-medium text-[#9A7835] dark:text-[#D4AF37] truncate">
                          {review.project_type}
                        </p>
                      </div>
                    </div>

                    <StarRow rating={review.rating} sizeClass="w-3.5 h-3.5" />
                  </div>

                  <p className="text-sm text-[#4A4743] dark:text-[#D6D4D0] leading-[1.85] whitespace-pre-line">
                    {review.comment}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#C5A059]/15 dark:border-white/10 flex items-center justify-between text-xs text-[#57534E] dark:text-white/55">
                  <time dateTime={review.created_at}>
                    {formatArabicReviewDate(review.created_at)}
                  </time>
                  <span className="tabular-nums font-medium">
                    {review.rating}.0 / 5
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Thank-you Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="reviews-toast"
          className="fixed bottom-24 sm:bottom-6 inset-x-4 sm:inset-x-auto sm:left-6 z-50 max-w-md rounded-2xl bg-[#111111] dark:bg-[#1E1E24] text-white border border-[#D4AF37]/45 px-4 py-3.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.45)] flex items-center gap-3"
        >
          <CheckCircle2
            aria-hidden="true"
            className="w-5 h-5 text-[#D4AF37] shrink-0"
          />
          <p className="text-sm leading-snug">{toastMessage}</p>
        </div>
      )}
    </section>
  );
}
