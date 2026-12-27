import type {
  AdminUserProfile,
  AuditLogEntry,
  CmsReviewItem,
  CmsSiteData,
  MediaLibraryItem,
} from '../types/cms';
import { supabaseAdminApi, SupabaseAdminError } from './supabaseClient';

export interface AuthStatusResponse {
  configured: boolean;
  authenticated: boolean;
  user: AdminUserProfile | null;
}

export interface DashboardSummaryResponse {
  kpis: {
    projectsCount: number;
    visibleProjectsCount: number;
    servicesCount: number;
    sectorsCount: number;
    partnersCount: number;
    reviewsCount: number;
    approvedReviewsCount: number;
    averageRating: number;
    testimonialsCount: number;
    galleryCount: number;
    mediaCount: number;
    uploadedMediaCount: number;
  };
  recentEdits: AuditLogEntry[];
  recentProjects: CmsSiteData['projects'];
  updatedAt: string;
}

export type AdminBackendMode = 'server' | 'supabase';

// Strict in-memory bearer token only for optional Node.js server mode fallback.
let memoryBearerToken: string | null = null;
let resolvedMode: AdminBackendMode | null = null;

export function getAdminBackendMode(): AdminBackendMode {
  return resolvedMode ?? 'supabase';
}

export function setMemoryToken(token: string | null): void {
  memoryBearerToken = token;
}

export function clearMemoryToken(): void {
  memoryBearerToken = null;
}

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
  }
}

function wrapSupabaseError(err: unknown): never {
  if (err instanceof SupabaseAdminError) {
    throw new AdminApiError(err.message, err.status);
  }
  if (err instanceof AdminApiError) {
    throw err;
  }
  throw new AdminApiError(
    err instanceof Error ? err.message : 'تعذر تنفيذ الطلب. يرجى المحاولة مرة أخرى.',
    500
  );
}

async function requestServerJson<T>(
  url: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
  } = {}
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'ZawayaAdmin',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (memoryBearerToken) {
    headers.Authorization = `Bearer ${memoryBearerToken}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? ((await response.json()) as Record<string, unknown>) : {};

  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : response.status === 401
          ? 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.'
          : 'تعذر تنفيذ الطلب. يرجى المحاولة مرة أخرى.';
    throw new AdminApiError(message, response.status);
  }

  if (!isJson) {
    throw new AdminApiError('NO_SERVER_BACKEND', 503);
  }

  return data as T;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذر قراءة الملف المحدد.'));
      }
    };
    reader.onerror = () => reject(new Error('فشل في قراءة الملف.'));
    reader.readAsDataURL(file);
  });
}

function isForcedSupabaseMode(): boolean {
  const viteEnv =
    typeof import.meta !== 'undefined' &&
    typeof (import.meta as { env?: Record<string, string | undefined> }).env === 'object'
      ? (import.meta as { env?: Record<string, string | undefined> }).env
      : undefined;
  return viteEnv?.VITE_ADMIN_BACKEND?.toLowerCase() === 'supabase';
}

async function detectBackendMode(): Promise<AdminBackendMode> {
  if (resolvedMode) return resolvedMode;
  if (isForcedSupabaseMode()) {
    resolvedMode = 'supabase';
    return resolvedMode;
  }

  try {
    const res = await fetch('/api/admin/auth/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      resolvedMode = 'server';
      return resolvedMode;
    }
  } catch {
    // Fall through to Supabase direct mode
  }

  resolvedMode = 'supabase';
  return resolvedMode;
}

export const adminApi = {
  getMode(): AdminBackendMode {
    return getAdminBackendMode();
  },

  async getAuthStatus(): Promise<AuthStatusResponse & { mode: AdminBackendMode }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        const res = await supabaseAdminApi.getAuthStatus();
        return { ...res, mode: 'supabase' };
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    const res = await requestServerJson<AuthStatusResponse>('/api/admin/auth/status');
    return { ...res, mode: 'server' };
  },

  async setupAdmin(email: string, password: string): Promise<{ ok: boolean; user: AdminUserProfile }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      throw new AdminApiError(
        'في وضع Netlify + Supabase يتم إنشاء حساب المدير مباشرةً من لوحة تحكم Supabase → Authentication → Users.',
        400
      );
    }
    const res = await requestServerJson<{ ok: boolean; token?: string; user: AdminUserProfile }>(
      '/api/admin/auth/setup',
      { method: 'POST', body: { email, password } }
    );
    if (res.token) setMemoryToken(res.token);
    return { ok: res.ok, user: res.user };
  },

  async login(
    email: string,
    password: string,
    rememberMe: boolean
  ): Promise<{ ok: boolean; user: AdminUserProfile }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.login(email, password, rememberMe);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    const res = await requestServerJson<{ ok: boolean; token?: string; user: AdminUserProfile }>(
      '/api/admin/auth/login',
      { method: 'POST', body: { email, password, rememberMe } }
    );
    if (res.token) setMemoryToken(res.token);
    return { ok: res.ok, user: res.user };
  },

  async logout(): Promise<void> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      await supabaseAdminApi.logout();
      return;
    }
    try {
      await requestServerJson<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      clearMemoryToken();
    }
  },

  async requestRecovery(email: string): Promise<{ ok: boolean; message: string }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.requestRecovery(email);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; message: string }>('/api/admin/auth/recovery-request', {
      method: 'POST',
      body: { email },
    });
  },

  async confirmRecovery(
    email: string,
    code: string,
    newPassword: string
  ): Promise<{ ok: boolean; message: string }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      throw new AdminApiError(
        'افتح رابط إعادة تعيين كلمة المرور المُرسل إلى بريدك الإلكتروني لإكمال التغيير.',
        400
      );
    }
    return requestServerJson<{ ok: boolean; message: string }>('/api/admin/auth/recovery-confirm', {
      method: 'POST',
      body: { email, code, newPassword },
    });
  },

  async changeEmail(currentPassword: string, newEmail: string): Promise<{ ok: boolean; email: string }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.changeEmail(currentPassword, newEmail);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; email: string }>('/api/admin/auth/change-email', {
      method: 'POST',
      body: { currentPassword, newEmail },
    });
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.changePassword(currentPassword, newPassword);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean }>('/api/admin/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
  },

  async getDashboard(): Promise<DashboardSummaryResponse> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.getDashboard();
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<DashboardSummaryResponse>('/api/admin/dashboard');
  },

  async getCms(): Promise<{ cms: CmsSiteData }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.getCms();
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ cms: CmsSiteData }>('/api/admin/cms');
  },

  async saveCms(
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ): Promise<{ ok: boolean; cms: CmsSiteData }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.saveCms(patch, summary, entityType, action);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; cms: CmsSiteData }>('/api/admin/cms', {
      method: 'PUT',
      body: { patch, summary, entityType, action },
    });
  },

  async getReviews(): Promise<{ reviews: CmsReviewItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.getReviews();
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ reviews: CmsReviewItem[] }>('/api/admin/reviews');
  },

  async createReview(payload: {
    client_name: string;
    project_type: string;
    rating: number;
    comment: string;
    avatarSrc?: string;
    is_approved: boolean;
  }): Promise<{ ok: boolean; review: CmsReviewItem; reviews: CmsReviewItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.createReview(payload);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; review: CmsReviewItem; reviews: CmsReviewItem[] }>(
      '/api/admin/reviews',
      { method: 'POST', body: payload }
    );
  },

  async updateReview(
    id: string,
    payload: Partial<{
      client_name: string;
      project_type: string;
      rating: number;
      comment: string;
      avatarSrc: string;
      is_approved: boolean;
    }>
  ): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.updateReview(id, payload);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; reviews: CmsReviewItem[] }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'PUT', body: payload }
    );
  },

  async deleteReview(id: string): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.deleteReview(id);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; reviews: CmsReviewItem[] }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  async reorderReviews(orderedIds: string[]): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.reorderReviews(orderedIds);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; reviews: CmsReviewItem[] }>('/api/admin/reviews/reorder', {
      method: 'PUT',
      body: { orderedIds },
    });
  },

  async getMedia(): Promise<{ items: MediaLibraryItem[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.getMedia();
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ items: MediaLibraryItem[] }>('/api/admin/media');
  },

  async uploadMediaFile(
    file: File,
    section = 'general',
    replaceUrl?: string
  ): Promise<{ ok: boolean; item: MediaLibraryItem; cms?: CmsSiteData }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.uploadMediaFile(file, section, replaceUrl);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    const dataUrl = await fileToDataUrl(file);
    return requestServerJson<{ ok: boolean; item: MediaLibraryItem; cms?: CmsSiteData }>(
      '/api/admin/media/upload',
      {
        method: 'POST',
        body: {
          filename: file.name,
          mimeType: file.type,
          dataBase64: dataUrl,
          section,
          replaceUrl,
        },
      }
    );
  },

  async deleteMedia(url: string): Promise<{ ok: boolean }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.deleteMedia(url);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean }>('/api/admin/media', {
      method: 'DELETE',
      body: { url },
    });
  },

  async getAuditLogs(): Promise<{ logs: AuditLogEntry[] }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.getAuditLogs();
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ logs: AuditLogEntry[] }>('/api/admin/audit');
  },

  async restoreAudit(id: string): Promise<{ ok: boolean; cms: CmsSiteData }> {
    const mode = await detectBackendMode();
    if (mode === 'supabase') {
      try {
        return await supabaseAdminApi.restoreAudit(id);
      } catch (err) {
        wrapSupabaseError(err);
      }
    }
    return requestServerJson<{ ok: boolean; cms: CmsSiteData }>(
      `/api/admin/audit/${encodeURIComponent(id)}/restore`,
      { method: 'POST' }
    );
  },
};
