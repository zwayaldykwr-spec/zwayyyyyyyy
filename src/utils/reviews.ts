export const REVIEW_SERVICE_TYPES = [
  'ديكورات داخلية',
  'مقاولات عامة',
  'بديل خشب ورخام',
  'أركان القهوة المنزلية',
  'غرف الجيمنج',
  'جولات افتراضية (3D)',
  'تقنيات الواقع الافتراضي',
  'أخرى',
] as const;

export type ReviewServiceType = (typeof REVIEW_SERVICE_TYPES)[number];

export interface ReviewRecord {
  id: string;
  client_name: string;
  project_type: string;
  rating: number;
  comment: string;
  avatarSrc?: string;
  is_approved: boolean;
  created_at: string;
}

export interface ReviewDraftInput {
  client_name: string;
  project_type: string;
  rating: number;
  comment: string;
}

export interface ReviewValidationResult {
  valid: boolean;
  errors: Partial<Record<'client_name' | 'project_type' | 'rating' | 'comment', string>>;
  sanitized?: ReviewDraftInput;
}

export interface StarBreakdownItem {
  star: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface ReviewSummary {
  total: number;
  average: number;
  breakdown: StarBreakdownItem[];
}

export const REVIEWS_STORAGE_KEY = 'zawaya_reviews_backup_v1';
export const REVIEW_PROMPT_DISMISSED_KEY = 'zawaya_review_prompt_dismissed_v1';

const SERVICE_TYPE_SET = new Set<string>(REVIEW_SERVICE_TYPES);

/**
 * Strips invisible control characters (except standard newlines inside comments)
 * and collapses excess whitespace cleanly.
 */
function sanitizePlainText(value: unknown, allowNewlines = false): string {
  if (typeof value !== 'string') return '';
  const cleaned = allowNewlines
    ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/\r\n/g, '\n')
    : value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ');
  return cleaned.trim();
}

export function validateReviewInput(input: unknown): ReviewValidationResult {
  const raw = typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
  const errors: ReviewValidationResult['errors'] = {};

  const clientName = sanitizePlainText(raw.client_name);
  if (clientName.length < 2) {
    errors.client_name = 'يرجى إدخال الاسم الكامل (حرفان على الأقل).';
  } else if (clientName.length > 80) {
    errors.client_name = 'الاسم طويل جداً (الحد الأقصى 80 حرفاً).';
  }

  const projectType = sanitizePlainText(raw.project_type);
  if (!SERVICE_TYPE_SET.has(projectType)) {
    errors.project_type = 'يرجى اختيار نوع الخدمة أو المشروع من القائمة.';
  }

  const ratingNum = Number(raw.rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    errors.rating = 'يرجى اختيار تقييم من 1 إلى 5 نجوم.';
  }

  const comment = sanitizePlainText(raw.comment, true);
  if (comment.length < 5) {
    errors.comment = 'يرجى كتابة تعليق قصير يصف تجربتك (5 أحرف على الأقل).';
  } else if (comment.length > 1000) {
    errors.comment = 'التعليق طويل جداً (الحد الأقصى 1000 حرف).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      client_name: clientName,
      project_type: projectType,
      rating: ratingNum,
      comment,
    },
  };
}

export function normalizeReviewRecord(raw: unknown): ReviewRecord | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;

  const clientName = sanitizePlainText(obj.client_name);
  const projectType = sanitizePlainText(obj.project_type) || 'أخرى';
  const comment = sanitizePlainText(obj.comment, true);
  const ratingNum = Number(obj.rating);

  if (!clientName || !comment || !Number.isFinite(ratingNum)) return null;
  const clampedRating = Math.min(5, Math.max(1, Math.round(ratingNum)));

  const isApproved =
    obj.is_approved === undefined ? true : Boolean(obj.is_approved);
  if (!isApproved) return null;

  const createdRaw = typeof obj.created_at === 'string' ? obj.created_at : '';
  const parsedDate = createdRaw ? new Date(createdRaw) : new Date();
  const createdAt = Number.isNaN(parsedDate.getTime())
    ? new Date().toISOString()
    : parsedDate.toISOString();

  const idValue =
    obj.id !== undefined && obj.id !== null && String(obj.id).trim() !== ''
      ? String(obj.id).trim()
      : `${createdAt}-${clientName}-${clampedRating}`;

  return {
    id: idValue,
    client_name: clientName,
    project_type: projectType,
    rating: clampedRating,
    comment,
    ...(typeof obj.avatarSrc === 'string' && obj.avatarSrc.trim()
      ? { avatarSrc: obj.avatarSrc.trim() }
      : {}),
    is_approved: true,
    created_at: createdAt,
  };
}

function buildContentFingerprint(review: ReviewRecord): string {
  const minuteBucket = review.created_at.slice(0, 16);
  return `${review.client_name.toLowerCase()}|${review.project_type}|${review.rating}|${review.comment.toLowerCase()}|${minuteBucket}`;
}

export function mergeAndDeduplicateReviews(
  ...lists: ReadonlyArray<ReadonlyArray<ReviewRecord>>
): ReviewRecord[] {
  const byId = new Map<string, ReviewRecord>();
  const seenFingerprints = new Set<string>();

  for (const list of lists) {
    for (const item of list) {
      const normalized = normalizeReviewRecord(item);
      if (!normalized) continue;
      if (byId.has(normalized.id)) continue;

      const fingerprint = buildContentFingerprint(normalized);
      if (seenFingerprints.has(fingerprint)) continue;

      byId.set(normalized.id, normalized);
      seenFingerprints.add(fingerprint);
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function computeReviewSummary(
  reviews: ReadonlyArray<ReviewRecord>
): ReviewSummary {
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  let sum = 0;
  let total = 0;

  for (const review of reviews) {
    if (!review.is_approved) continue;
    const star = Math.min(5, Math.max(1, Math.round(review.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    counts[star] += 1;
    sum += star;
    total += 1;
  }

  const average = total === 0 ? 0 : Math.round((sum / total) * 10) / 10;
  const order: ReadonlyArray<1 | 2 | 3 | 4 | 5> = [5, 4, 3, 2, 1];
  const breakdown: StarBreakdownItem[] = order.map((star) => ({
    star,
    count: counts[star],
    percentage: total === 0 ? 0 : Math.round((counts[star] / total) * 100),
  }));

  return {
    total,
    average,
    breakdown,
  };
}

export function formatArabicReviewDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

export function getRatingSentimentLabel(rating: number): string {
  switch (Math.round(rating)) {
    case 5:
      return 'ممتاز';
    case 4:
      return 'جيد جداً';
    case 3:
      return 'جيد';
    case 2:
      return 'مقبول';
    case 1:
      return 'يحتاج تحسين';
    default:
      return 'اختر تقييمك';
  }
}

export function readStoredReviewsBackup(
  storage: Pick<Storage, 'getItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined
): ReviewRecord[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return mergeAndDeduplicateReviews(
      parsed
        .map((item) => normalizeReviewRecord(item))
        .filter((item): item is ReviewRecord => item !== null)
    );
  } catch {
    return [];
  }
}

export function writeStoredReviewsBackup(
  reviews: ReadonlyArray<ReviewRecord>,
  storage: Pick<Storage, 'setItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined
): void {
  if (!storage) return;
  try {
    const normalized = mergeAndDeduplicateReviews(reviews).slice(0, 200);
    storage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
