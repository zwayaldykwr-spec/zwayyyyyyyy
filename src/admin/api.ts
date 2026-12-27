import type {
  AdminUserProfile,
  AuditLogEntry,
  CmsReviewItem,
  CmsSiteData,
  MediaLibraryItem,
} from '../types/cms';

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

// Strict in-memory bearer token only (never written to localStorage or sessionStorage).
// Primary auth uses HttpOnly SameSite cookies set by the server; in-memory token acts as fallback for embedded previews.
let memoryBearerToken: string | null = null;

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

async function requestJson<T>(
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
  const data = contentType.includes('application/json')
    ? ((await response.json()) as Record<string, unknown>)
    : {};

  if (!response.ok) {
    const message =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : response.status === 401
          ? 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.'
          : 'تعذر تنفيذ الطلب. يرجى المحاولة مرة أخرى.';
    throw new AdminApiError(message, response.status);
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

export const adminApi = {
  getAuthStatus(): Promise<AuthStatusResponse> {
    return requestJson<AuthStatusResponse>('/api/admin/auth/status');
  },

  async setupAdmin(email: string, password: string): Promise<{ ok: boolean; user: AdminUserProfile }> {
    const res = await requestJson<{ ok: boolean; token?: string; user: AdminUserProfile }>(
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
    const res = await requestJson<{ ok: boolean; token?: string; user: AdminUserProfile }>(
      '/api/admin/auth/login',
      { method: 'POST', body: { email, password, rememberMe } }
    );
    if (res.token) setMemoryToken(res.token);
    return { ok: res.ok, user: res.user };
  },

  async logout(): Promise<void> {
    try {
      await requestJson<{ ok: boolean }>('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      clearMemoryToken();
    }
  },

  requestRecovery(email: string): Promise<{ ok: boolean; message: string }> {
    return requestJson<{ ok: boolean; message: string }>('/api/admin/auth/recovery-request', {
      method: 'POST',
      body: { email },
    });
  },

  confirmRecovery(
    email: string,
    code: string,
    newPassword: string
  ): Promise<{ ok: boolean; message: string }> {
    return requestJson<{ ok: boolean; message: string }>('/api/admin/auth/recovery-confirm', {
      method: 'POST',
      body: { email, code, newPassword },
    });
  },

  changeEmail(currentPassword: string, newEmail: string): Promise<{ ok: boolean; email: string }> {
    return requestJson<{ ok: boolean; email: string }>('/api/admin/auth/change-email', {
      method: 'POST',
      body: { currentPassword, newEmail },
    });
  },

  changePassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>('/api/admin/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
  },

  getDashboard(): Promise<DashboardSummaryResponse> {
    return requestJson<DashboardSummaryResponse>('/api/admin/dashboard');
  },

  getCms(): Promise<{ cms: CmsSiteData }> {
    return requestJson<{ cms: CmsSiteData }>('/api/admin/cms');
  },

  saveCms(
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ): Promise<{ ok: boolean; cms: CmsSiteData }> {
    return requestJson<{ ok: boolean; cms: CmsSiteData }>('/api/admin/cms', {
      method: 'PUT',
      body: { patch, summary, entityType, action },
    });
  },

  getReviews(): Promise<{ reviews: CmsReviewItem[] }> {
    return requestJson<{ reviews: CmsReviewItem[] }>('/api/admin/reviews');
  },

  createReview(payload: {
    client_name: string;
    project_type: string;
    rating: number;
    comment: string;
    avatarSrc?: string;
    is_approved: boolean;
  }): Promise<{ ok: boolean; review: CmsReviewItem; reviews: CmsReviewItem[] }> {
    return requestJson<{ ok: boolean; review: CmsReviewItem; reviews: CmsReviewItem[] }>(
      '/api/admin/reviews',
      { method: 'POST', body: payload }
    );
  },

  updateReview(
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
    return requestJson<{ ok: boolean; reviews: CmsReviewItem[] }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'PUT', body: payload }
    );
  },

  deleteReview(id: string): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    return requestJson<{ ok: boolean; reviews: CmsReviewItem[] }>(
      `/api/admin/reviews/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
  },

  reorderReviews(orderedIds: string[]): Promise<{ ok: boolean; reviews: CmsReviewItem[] }> {
    return requestJson<{ ok: boolean; reviews: CmsReviewItem[] }>('/api/admin/reviews/reorder', {
      method: 'PUT',
      body: { orderedIds },
    });
  },

  getMedia(): Promise<{ items: MediaLibraryItem[] }> {
    return requestJson<{ items: MediaLibraryItem[] }>('/api/admin/media');
  },

  async uploadMediaFile(
    file: File,
    section = 'general',
    replaceUrl?: string
  ): Promise<{ ok: boolean; item: MediaLibraryItem; cms?: CmsSiteData }> {
    const dataUrl = await fileToDataUrl(file);
    return requestJson<{ ok: boolean; item: MediaLibraryItem; cms?: CmsSiteData }>(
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

  deleteMedia(url: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>('/api/admin/media', {
      method: 'DELETE',
      body: { url },
    });
  },

  getAuditLogs(): Promise<{ logs: AuditLogEntry[] }> {
    return requestJson<{ logs: AuditLogEntry[] }>('/api/admin/audit');
  },

  restoreAudit(id: string): Promise<{ ok: boolean; cms: CmsSiteData }> {
    return requestJson<{ ok: boolean; cms: CmsSiteData }>(
      `/api/admin/audit/${encodeURIComponent(id)}/restore`,
      { method: 'POST' }
    );
  },
};
