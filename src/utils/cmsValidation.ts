/**
 * Pure validation, sanitization, and ordering helpers shared by server & admin UI.
 */

const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);

export function sanitizeText(value: unknown, maxLen = 2000, allowNewlines = false): string {
  if (typeof value !== 'string') return '';
  const cleaned = allowNewlines
    ? value
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/\r\n/g, '\n')
    : value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ');
  return cleaned.trim().slice(0, maxLen);
}

/**
 * Validates that a user-supplied URL is safe (http/https/mailto/tel, relative `/`, or `#anchor`).
 * Rejects `javascript:`, `vbscript:`, `data:`, and protocol-relative `//` URLs.
 */
export function sanitizeSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('#')) {
    return /^#[a-zA-Z0-9_-]+$/.test(trimmed) ? trimmed : '';
  }
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return '';
    return trimmed.slice(0, 1024);
  }
  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
      return '';
    }
    return parsed.toString().slice(0, 1024);
  } catch {
    return '';
  }
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

export interface PasswordStrengthResult {
  valid: boolean;
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  errors: string[];
}

export function validateNewPassword(password: string): PasswordStrengthResult {
  const errors: string[] = [];
  if (typeof password !== 'string' || password.length < 8) {
    errors.push('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.');
  }
  if (password.length > 128) {
    errors.push('كلمة المرور طويلة جداً (الحد الأقصى 128 حرفاً).');
  }
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (!hasDigit && !hasSymbol) {
    errors.push('أضف رقماً واحداً أو رمزاً خاصاً على الأقل لتعزيز الحماية.');
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (hasDigit && (hasLower || hasUpper)) score += 1;
  if ((hasUpper && hasLower) || hasSymbol) score += 1;

  const clampedScore = Math.min(4, Math.max(0, score)) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: 'ضعيفة جداً',
    1: 'ضعيفة',
    2: 'متوسطة',
    3: 'قوية',
    4: 'قوية جداً',
  };

  return {
    valid: errors.length === 0,
    score: clampedScore,
    label: labels[clampedScore],
    errors,
  };
}

/**
 * Validates raw uploaded image bytes against allowed MIME types and magic headers.
 * Rejects dangerous SVG payloads containing scripts, event handlers, or foreignObject.
 */
export function validateUploadedImageBuffer(
  buffer: Buffer,
  declaredMime: string,
  maxBytes = 10 * 1024 * 1024
): { ok: true; ext: string; mime: string } | { ok: false; error: string } {
  if (!buffer || buffer.length === 0) {
    return { ok: false, error: 'الملف فارغ.' };
  }
  if (buffer.length > maxBytes) {
    return { ok: false, error: 'حجم الملف يتجاوز الحد الأقصى المسموح (10 ميجابايت).' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ok: true, ext: '.png', mime: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ok: true, ext: '.jpg', mime: 'image/jpeg' };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ok: true, ext: '.webp', mime: 'image/webp' };
  }

  // SVG: text XML containing <svg, strictly sanitized against XSS vectors
  const normalizedMime = declaredMime.toLowerCase().trim();
  if (normalizedMime === 'image/svg+xml' || normalizedMime.includes('svg')) {
    const text = buffer.toString('utf8').trim();
    if (!text.includes('<svg')) {
      return { ok: false, error: 'ملف SVG غير صالح.' };
    }
    const dangerousSvgRe =
      /<script\b|<foreignObject\b|<iframe\b|<object\b|<embed\b|\bon[a-z]+\s*=|javascript:|data:text\/html/i;
    if (dangerousSvgRe.test(text)) {
      return {
        ok: false,
        error: 'تم رفض ملف SVG لاحتوائه على أكواد غير آمنة.',
      };
    }
    return { ok: true, ext: '.svg', mime: 'image/svg+xml' };
  }

  return {
    ok: false,
    error: 'نوع الملف غير مدعوم. الصيغ المسموحة: JPG، PNG، WEBP، SVG.',
  };
}

export function reorderItems<T extends { order: number }>(
  items: ReadonlyArray<T>,
  fromIndex: number,
  toIndex: number
): T[] {
  const list = [...items];
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= list.length ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list.map((item, idx) => ({ ...item, order: idx }));
  }
  const [moved] = list.splice(fromIndex, 1);
  list.splice(toIndex, 0, moved);
  return list.map((item, idx) => ({ ...item, order: idx }));
}

export function normalizeWhatsAppDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

export function slugifyId(text: string, fallbackPrefix = 'item'): string {
  const ascii = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  if (ascii.length >= 2) return ascii;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}
