import {
  mergeAndDeduplicateReviews,
  normalizeReviewRecord,
  type ReviewDraftInput,
  type ReviewRecord,
} from './reviews';

export const DEFAULT_SUPABASE_URL = 'https://ypdxicqaddjhawqtovbz.supabase.co';
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_if6WNSjwTH_99d9g57Fxrg_pfsqdHJk';

const DEFAULT_TIMEOUT_MS = 8000;
const REVIEWS_SELECT_COLUMNS =
  'id,client_name,project_type,rating,comment,is_approved,created_at';

export interface SupabaseClientConfig {
  baseUrl: string | null;
  apiKey: string;
}

export interface ReviewsFetchOptions {
  baseUrl?: string | null;
  apiKey?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface SupabaseFetchResult {
  ok: boolean;
  status: number;
  reviews: ReviewRecord[];
}

export interface SupabaseInsertResult {
  ok: boolean;
  status: number;
  review: ReviewRecord | null;
}

export interface PersistReviewResult {
  ok: boolean;
  source: 'supabase' | 'api' | 'offline' | 'error';
  review?: ReviewRecord;
  reviews?: ReviewRecord[];
  error?: string;
  fields?: Partial<
    Record<'client_name' | 'project_type' | 'rating' | 'comment', string>
  >;
}

/**
 * Validates that a Supabase endpoint uses HTTPS on an official *.supabase.co origin.
 */
export function getValidatedSupabaseBaseUrl(candidate: string): string | null {
  try {
    const parsed = new URL(candidate.trim());
    if (parsed.protocol !== 'https:') return null;
    if (!parsed.hostname.endsWith('.supabase.co')) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

export function resolveSupabaseClientConfig(
  env?: Record<string, string | undefined>
): SupabaseClientConfig {
  const rawUrl = (env?.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
  const rawKey = (
    env?.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();

  return {
    baseUrl: getValidatedSupabaseBaseUrl(rawUrl),
    apiKey: rawKey,
  };
}

function getDefaultClientConfig(): SupabaseClientConfig {
  const viteEnv =
    typeof import.meta !== 'undefined' &&
    typeof (import.meta as { env?: Record<string, string | undefined> }).env ===
      'object'
      ? (import.meta as { env?: Record<string, string | undefined> }).env
      : undefined;
  return resolveSupabaseClientConfig(viteEnv);
}

function isJsonResponse(response: Response): boolean {
  const contentType = response.headers?.get?.('content-type') || '';
  return /\bapplication\/json\b|\bapplication\/.*\+json\b/i.test(contentType);
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  fetchImpl: typeof fetch,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Reads approved customer reviews directly from Supabase REST (`public.reviews`).
 * Works identically on static hosts (Netlify, Vercel, etc.) and Node servers.
 */
export async function fetchReviewsFromSupabase(
  options: ReviewsFetchOptions = {}
): Promise<SupabaseFetchResult> {
  const defaults = getDefaultClientConfig();
  const baseUrl =
    options.baseUrl !== undefined ? options.baseUrl : defaults.baseUrl;
  const apiKey = options.apiKey !== undefined ? options.apiKey : defaults.apiKey;
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (!baseUrl || !apiKey) {
    return { ok: false, status: 0, reviews: [] };
  }

  try {
    const endpoint = `${baseUrl}/rest/v1/reviews?select=${REVIEWS_SELECT_COLUMNS}&is_approved=eq.true&order=created_at.desc&limit=200`;
    const response = await fetchWithTimeout(
      endpoint,
      {
        method: 'GET',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      },
      fetchImpl,
      timeoutMs
    );

    if (!response.ok) {
      return { ok: false, status: response.status, reviews: [] };
    }

    const data: unknown = await response.json();
    if (!Array.isArray(data)) {
      return { ok: false, status: response.status, reviews: [] };
    }

    const reviews = data
      .map((item) => normalizeReviewRecord(item))
      .filter((item): item is ReviewRecord => item !== null);

    return { ok: true, status: response.status, reviews };
  } catch {
    return { ok: false, status: 0, reviews: [] };
  }
}

/**
 * Inserts a validated customer review directly into Supabase `public.reviews`
 * using the publishable key protected by PostgreSQL RLS policies.
 */
export async function insertReviewToSupabase(
  payload: ReviewDraftInput,
  options: ReviewsFetchOptions = {}
): Promise<SupabaseInsertResult> {
  const defaults = getDefaultClientConfig();
  const baseUrl =
    options.baseUrl !== undefined ? options.baseUrl : defaults.baseUrl;
  const apiKey = options.apiKey !== undefined ? options.apiKey : defaults.apiKey;
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  if (!baseUrl || !apiKey) {
    return { ok: false, status: 0, review: null };
  }

  try {
    const endpoint = `${baseUrl}/rest/v1/reviews`;
    const response = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          client_name: payload.client_name,
          project_type: payload.project_type,
          rating: payload.rating,
          comment: payload.comment,
          is_approved: true,
        }),
      },
      fetchImpl,
      timeoutMs
    );

    if (!response.ok) {
      return { ok: false, status: response.status, review: null };
    }

    let createdRecord: ReviewRecord | null = null;
    try {
      const rawText = await response.text();
      if (rawText.trim()) {
        const parsed: unknown = JSON.parse(rawText);
        const firstRow = Array.isArray(parsed) ? parsed[0] : parsed;
        createdRecord = normalizeReviewRecord(firstRow);
      }
    } catch {
      createdRecord = null;
    }

    // Handle 201/204 empty-body success cleanly
    const finalRecord: ReviewRecord = createdRecord ?? {
      id: `sb-${Date.now()}`,
      client_name: payload.client_name,
      project_type: payload.project_type,
      rating: payload.rating,
      comment: payload.comment,
      is_approved: true,
      created_at: new Date().toISOString(),
    };

    return { ok: true, status: response.status, review: finalRecord };
  } catch {
    return { ok: false, status: 0, review: null };
  }
}

/**
 * Fallback GET against `/api/reviews` when running on a Node/Express host.
 * Rejects non-JSON HTML responses (e.g., Netlify SPA 200/404 fallbacks).
 */
async function fetchReviewsFromLocalApi(
  fetchImpl: typeof fetch,
  timeoutMs: number
): Promise<SupabaseFetchResult> {
  try {
    const response = await fetchWithTimeout(
      '/api/reviews',
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      },
      fetchImpl,
      timeoutMs
    );

    if (!response.ok || !isJsonResponse(response)) {
      return { ok: false, status: response.status, reviews: [] };
    }

    const data = (await response.json()) as { reviews?: unknown[] };
    const reviews = Array.isArray(data.reviews)
      ? data.reviews
          .map((item) => normalizeReviewRecord(item))
          .filter((item): item is ReviewRecord => item !== null)
      : [];

    return { ok: true, status: response.status, reviews };
  } catch {
    return { ok: false, status: 0, reviews: [] };
  }
}

/**
 * Fallback POST against `/api/reviews` only if direct Supabase REST is unreachable.
 * Ignores non-JSON 404/HTML responses from static hosts like Netlify.
 */
async function submitReviewToLocalApi(
  payload: ReviewDraftInput,
  fetchImpl: typeof fetch,
  timeoutMs: number
): Promise<PersistReviewResult | null> {
  try {
    const response = await fetchWithTimeout(
      '/api/reviews',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      },
      fetchImpl,
      timeoutMs
    );

    if (!isJsonResponse(response)) {
      return null;
    }

    const body = (await response.json().catch(() => ({}))) as {
      review?: unknown;
      reviews?: unknown[];
      error?: string;
      fields?: Partial<
        Record<'client_name' | 'project_type' | 'rating' | 'comment', string>
      >;
    };

    if (!response.ok) {
      return {
        ok: false,
        source: 'error',
        error:
          body.error || 'تعذر إرسال التقييم حالياً. يرجى المحاولة مرة أخرى.',
        fields: body.fields,
      };
    }

    const savedReview = normalizeReviewRecord(body.review) ?? {
      id: `api-${Date.now()}`,
      client_name: payload.client_name,
      project_type: payload.project_type,
      rating: payload.rating,
      comment: payload.comment,
      is_approved: true,
      created_at: new Date().toISOString(),
    };

    const serverList = Array.isArray(body.reviews)
      ? body.reviews
          .map((item) => normalizeReviewRecord(item))
          .filter((item): item is ReviewRecord => item !== null)
      : [];

    return {
      ok: true,
      source: 'api',
      review: savedReview,
      reviews: serverList,
    };
  } catch {
    return null;
  }
}

/**
 * Loads moderated reviews from `/api/reviews` first (which merges Supabase `public.reviews`
 * with admin approvals, edits, deletions, and ordering), falling back to direct Supabase
 * REST on pure static hosts (e.g., Netlify) where `/api/reviews` is not mounted.
 */
export async function loadPersistedReviews(
  localBackup: ReadonlyArray<ReviewRecord>,
  options: ReviewsFetchOptions = {}
): Promise<ReviewRecord[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const unsyncedOfflineOnly = localBackup.filter((item) =>
    item.id.startsWith('offline-')
  );

  // If caller explicitly passed a custom Supabase baseUrl (e.g. unit tests), query Supabase directly first
  if (options.baseUrl !== undefined) {
    const direct = await fetchReviewsFromSupabase(options);
    if (direct.ok) {
      return mergeAndDeduplicateReviews(direct.reviews, unsyncedOfflineOnly);
    }
  }

  const localApi = await fetchReviewsFromLocalApi(fetchImpl, timeoutMs);
  if (localApi.ok) {
    // Respect exact admin ordering returned by server API
    return [...localApi.reviews, ...unsyncedOfflineOnly];
  }

  const direct = await fetchReviewsFromSupabase(options);
  if (direct.ok) {
    return mergeAndDeduplicateReviews(direct.reviews, unsyncedOfflineOnly);
  }

  return mergeAndDeduplicateReviews(localBackup);
}

/**
 * Persists a validated review directly to Supabase `public.reviews` first
 * (works on static hosts like Netlify without needing a Node backend),
 * falling back to `/api/reviews` (when available) or offline local backup if network is down.
 */
export async function persistNewReview(
  payload: ReviewDraftInput,
  options: ReviewsFetchOptions = {}
): Promise<PersistReviewResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  // 1. Primary path: Direct browser -> Supabase REST (RLS-protected)
  const direct = await insertReviewToSupabase(payload, options);
  if (direct.ok && direct.review) {
    return {
      ok: true,
      source: 'supabase',
      review: direct.review,
    };
  }

  // 2. Fallback path: Express `/api/reviews` if available (returns JSON)
  const apiResult = await submitReviewToLocalApi(payload, fetchImpl, timeoutMs);
  if (apiResult) {
    return apiResult;
  }

  // 3. If Supabase explicitly rejected with 4xx (e.g. policy/constraint violation), report clearly
  if (direct.status >= 400 && direct.status < 500) {
    return {
      ok: false,
      source: 'error',
      error: 'تعذر حفظ التقييم في قاعدة البيانات. يرجى التحقق من البيانات والمحاولة مرة أخرى.',
    };
  }

  // 4. Pure offline/network outage fallback
  return {
    ok: true,
    source: 'offline',
    review: {
      id: `offline-${Date.now()}`,
      client_name: payload.client_name,
      project_type: payload.project_type,
      rating: payload.rating,
      comment: payload.comment,
      is_approved: true,
      created_at: new Date().toISOString(),
    },
  };
}
