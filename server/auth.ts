import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { isValidEmail, validateNewPassword } from '../src/utils/cmsValidation.ts';

export interface AdminAuthRecord {
  email: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  recoveryTokenHash?: string;
  recoveryTokenExpiresAt?: string;
}

export interface AdminSessionRecord {
  tokenHash: string;
  email: string;
  rememberMe: boolean;
  createdAt: string;
  expiresAt: string;
  userAgent: string;
}

export interface AuthenticatedAdminRequest extends Request {
  adminSession?: {
    email: string;
    tokenHash: string;
    rememberMe: boolean;
  };
}

const SESSION_COOKIE_NAME = 'zawaya_admin_session';
const SHORT_SESSION_MS = 12 * 60 * 60 * 1000; // 12 hours
const REMEMBER_SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const LOGIN_RATE_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_MAX_ATTEMPTS = 12;

export function hashPasswordWithSalt(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64, { N: 16384, r: 8, p: 1 });
  return { hash: derived.toString('hex'), salt: actualSalt };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
    const expectedBuf = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuf);
  } catch {
    return false;
  }
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function atomicWriteJson(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, {
    encoding: 'utf8',
    mode: 0o600,
  });
  fs.renameSync(tmpPath, filePath);
}

export class AdminAuthManager {
  private readonly authFilePath: string;
  private readonly sessionsFilePath: string;
  private readonly loginAttempts = new Map<string, number[]>();

  constructor(dataDir: string) {
    this.authFilePath = path.join(dataDir, 'admin-auth.json');
    this.sessionsFilePath = path.join(dataDir, 'admin-sessions.json');
    this.bootstrapFromEnvIfMissing();
  }

  private bootstrapFromEnvIfMissing(): void {
    if (fs.existsSync(this.authFilePath)) return;
    const envEmail = process.env.ADMIN_INITIAL_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_INITIAL_PASSWORD;
    if (envEmail && envPassword && isValidEmail(envEmail) && envPassword.length >= 6) {
      const { hash, salt } = hashPasswordWithSalt(envPassword);
      const now = new Date().toISOString();
      const record: AdminAuthRecord = {
        email: envEmail,
        passwordHash: hash,
        salt,
        createdAt: now,
        updatedAt: now,
      };
      atomicWriteJson(this.authFilePath, record);
    }
  }

  public isConfigured(): boolean {
    return Boolean(this.readAuthRecord());
  }

  public readAuthRecord(): AdminAuthRecord | null {
    try {
      if (!fs.existsSync(this.authFilePath)) return null;
      const raw = fs.readFileSync(this.authFilePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
      if (!parsed.email || !parsed.passwordHash || !parsed.salt) return null;
      return parsed as AdminAuthRecord;
    } catch {
      return null;
    }
  }

  private writeAuthRecord(record: AdminAuthRecord): void {
    atomicWriteJson(this.authFilePath, record);
  }

  private readSessions(): AdminSessionRecord[] {
    try {
      if (!fs.existsSync(this.sessionsFilePath)) return [];
      const raw = fs.readFileSync(this.sessionsFilePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const now = Date.now();
      return parsed.filter(
        (s): s is AdminSessionRecord =>
          Boolean(s && typeof s.tokenHash === 'string' && typeof s.expiresAt === 'string') &&
          new Date(s.expiresAt).getTime() > now
      );
    } catch {
      return [];
    }
  }

  private writeSessions(sessions: AdminSessionRecord[]): void {
    atomicWriteJson(this.sessionsFilePath, sessions.slice(0, 50));
  }

  public checkLoginRateLimit(ipKey: string): boolean {
    const now = Date.now();
    const recent = (this.loginAttempts.get(ipKey) || []).filter(
      (ts) => now - ts < LOGIN_RATE_WINDOW_MS
    );
    this.loginAttempts.set(ipKey, recent);
    return recent.length >= LOGIN_RATE_MAX_ATTEMPTS;
  }

  public recordFailedLogin(ipKey: string): void {
    const now = Date.now();
    const recent = (this.loginAttempts.get(ipKey) || []).filter(
      (ts) => now - ts < LOGIN_RATE_WINDOW_MS
    );
    recent.push(now);
    this.loginAttempts.set(ipKey, recent);
  }

  public clearFailedLogins(ipKey: string): void {
    this.loginAttempts.delete(ipKey);
  }

  public setupInitialAccount(
    email: string,
    password: string
  ): { ok: true; record: AdminAuthRecord } | { ok: false; error: string } {
    if (this.isConfigured()) {
      return { ok: false, error: 'حساب المدير مهيأ مسبقاً.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'يرجى إدخال بريد إلكتروني صحيح.' };
    }
    const pwCheck = validateNewPassword(password);
    if (!pwCheck.valid) {
      return { ok: false, error: pwCheck.errors[0] || 'كلمة المرور غير قوية بما يكفي.' };
    }
    const { hash, salt } = hashPasswordWithSalt(password);
    const now = new Date().toISOString();
    const record: AdminAuthRecord = {
      email: cleanEmail,
      passwordHash: hash,
      salt,
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };
    this.writeAuthRecord(record);
    return { ok: true, record };
  }

  public authenticate(
    email: string,
    password: string
  ): { ok: true; record: AdminAuthRecord } | { ok: false; error: string } {
    const record = this.readAuthRecord();
    if (!record) {
      return { ok: false, error: 'لم يتم إعداد حساب المدير بعد.' };
    }
    const cleanEmail = email.trim().toLowerCase();
    const emailMatch = cleanEmail === record.email.toLowerCase();
    const pwMatch = verifyPassword(password, record.salt, record.passwordHash);
    if (!emailMatch || !pwMatch) {
      return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
    }
    const updated: AdminAuthRecord = {
      ...record,
      lastLoginAt: new Date().toISOString(),
    };
    this.writeAuthRecord(updated);
    return { ok: true, record: updated };
  }

  public createSession(
    email: string,
    rememberMe: boolean,
    userAgent: string
  ): { token: string; tokenHash: string; maxAgeSeconds: number } {
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = sha256Hex(token);
    const durationMs = rememberMe ? REMEMBER_SESSION_MS : SHORT_SESSION_MS;
    const now = Date.now();
    const session: AdminSessionRecord = {
      tokenHash,
      email: email.toLowerCase(),
      rememberMe,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + durationMs).toISOString(),
      userAgent: userAgent.slice(0, 180),
    };
    const existing = this.readSessions();
    this.writeSessions([session, ...existing]);
    return {
      token,
      tokenHash,
      maxAgeSeconds: Math.floor(durationMs / 1000),
    };
  }

  public setSessionCookie(
    req: Request,
    res: Response,
    token: string,
    maxAgeSeconds: number,
    rememberMe: boolean
  ): void {
    const isHttps =
      req.secure ||
      String(req.headers['x-forwarded-proto'] || '').toLowerCase().includes('https');
    const parts = [
      `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
      'Path=/',
      'HttpOnly',
    ];
    if (rememberMe) {
      parts.push(`Max-Age=${maxAgeSeconds}`);
    }
    if (isHttps) {
      parts.push('Secure', 'SameSite=None', 'Partitioned');
    } else {
      parts.push('SameSite=Lax');
    }
    res.setHeader('Set-Cookie', parts.join('; '));
  }

  public clearSessionCookie(req: Request, res: Response): void {
    const isHttps =
      req.secure ||
      String(req.headers['x-forwarded-proto'] || '').toLowerCase().includes('https');
    const parts = [
      `${SESSION_COOKIE_NAME}=`,
      'Path=/',
      'HttpOnly',
      'Max-Age=0',
    ];
    if (isHttps) {
      parts.push('Secure', 'SameSite=None', 'Partitioned');
    } else {
      parts.push('SameSite=Lax');
    }
    res.setHeader('Set-Cookie', parts.join('; '));
  }

  public extractTokenFromRequest(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (token.length >= 32) return token;
    }
    const cookies = parseCookies(req.headers.cookie);
    const cookieToken = cookies[SESSION_COOKIE_NAME];
    if (cookieToken && cookieToken.length >= 32) return cookieToken;
    return null;
  }

  public verifyRequestSession(req: Request): AdminSessionRecord | null {
    const token = this.extractTokenFromRequest(req);
    if (!token) return null;
    const tokenHash = sha256Hex(token);
    const sessions = this.readSessions();
    const record = this.readAuthRecord();
    if (!record) return null;

    const match = sessions.find(
      (s) => s.tokenHash === tokenHash && s.email.toLowerCase() === record.email.toLowerCase()
    );
    if (!match) return null;
    if (new Date(match.expiresAt).getTime() <= Date.now()) {
      return null;
    }
    return match;
  }

  public revokeSession(tokenHash: string): void {
    const sessions = this.readSessions().filter((s) => s.tokenHash !== tokenHash);
    this.writeSessions(sessions);
  }

  public revokeOtherSessions(keepTokenHash?: string): void {
    const sessions = keepTokenHash
      ? this.readSessions().filter((s) => s.tokenHash === keepTokenHash)
      : [];
    this.writeSessions(sessions);
  }

  public changeEmail(
    currentPassword: string,
    newEmail: string,
    currentTokenHash?: string
  ): { ok: true; email: string } | { ok: false; error: string } {
    const record = this.readAuthRecord();
    if (!record) return { ok: false, error: 'حساب المدير غير مهيأ.' };
    if (!verifyPassword(currentPassword, record.salt, record.passwordHash)) {
      return { ok: false, error: 'كلمة المرور الحالية غير صحيحة.' };
    }
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'يرجى إدخال بريد إلكتروني صحيح.' };
    }
    const updated: AdminAuthRecord = {
      ...record,
      email: cleanEmail,
      updatedAt: new Date().toISOString(),
    };
    this.writeAuthRecord(updated);

    // Update active current session email & revoke other sessions
    const sessions = this.readSessions()
      .filter((s) => !currentTokenHash || s.tokenHash === currentTokenHash)
      .map((s) => ({ ...s, email: cleanEmail }));
    this.writeSessions(sessions);

    return { ok: true, email: cleanEmail };
  }

  public changePassword(
    currentPassword: string,
    newPassword: string,
    keepTokenHash?: string
  ): { ok: true } | { ok: false; error: string } {
    const record = this.readAuthRecord();
    if (!record) return { ok: false, error: 'حساب المدير غير مهيأ.' };
    if (!verifyPassword(currentPassword, record.salt, record.passwordHash)) {
      return { ok: false, error: 'كلمة المرور الحالية غير صحيحة.' };
    }
    const pwCheck = validateNewPassword(newPassword);
    if (!pwCheck.valid) {
      return { ok: false, error: pwCheck.errors[0] || 'كلمة المرور الجديدة ضعيفة.' };
    }
    const { hash, salt } = hashPasswordWithSalt(newPassword);
    const updated: AdminAuthRecord = {
      ...record,
      passwordHash: hash,
      salt,
      updatedAt: new Date().toISOString(),
    };
    this.writeAuthRecord(updated);
    this.revokeOtherSessions(keepTokenHash);
    return { ok: true };
  }

  public createRecoveryToken(email: string): { ok: boolean } {
    const record = this.readAuthRecord();
    if (!record) return { ok: true };
    if (record.email.toLowerCase() !== email.trim().toLowerCase()) {
      return { ok: true };
    }
    const rawCode = crypto.randomBytes(16).toString('hex');
    const updated: AdminAuthRecord = {
      ...record,
      recoveryTokenHash: sha256Hex(rawCode),
      recoveryTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
    this.writeAuthRecord(updated);
    // Log securely to server console only (never returned in HTTP response)
    console.info(
      `[ZAWAYA ADMIN RECOVERY] One-time recovery code generated for ${record.email} (valid 15m): ${rawCode}`
    );
    return { ok: true };
  }

  public confirmRecovery(
    email: string,
    code: string,
    newPassword: string
  ): { ok: true } | { ok: false; error: string } {
    const record = this.readAuthRecord();
    if (
      !record ||
      record.email.toLowerCase() !== email.trim().toLowerCase() ||
      !record.recoveryTokenHash ||
      !record.recoveryTokenExpiresAt
    ) {
      return { ok: false, error: 'رمز الاستعادة غير صالح أو منتهي الصلاحية.' };
    }
    if (new Date(record.recoveryTokenExpiresAt).getTime() <= Date.now()) {
      return { ok: false, error: 'انتهت صلاحية رمز الاستعادة. اطلب رمزاً جديداً.' };
    }
    const providedHash = Buffer.from(sha256Hex(code.trim()), 'hex');
    const expectedHash = Buffer.from(record.recoveryTokenHash, 'hex');
    if (
      providedHash.length !== expectedHash.length ||
      !crypto.timingSafeEqual(providedHash, expectedHash)
    ) {
      return { ok: false, error: 'رمز الاستعادة غير صحيح.' };
    }
    const pwCheck = validateNewPassword(newPassword);
    if (!pwCheck.valid) {
      return { ok: false, error: pwCheck.errors[0] || 'كلمة المرور الجديدة غير صالحة.' };
    }
    const { hash, salt } = hashPasswordWithSalt(newPassword);
    const updated: AdminAuthRecord = {
      email: record.email,
      passwordHash: hash,
      salt,
      createdAt: record.createdAt,
      updatedAt: new Date().toISOString(),
      lastLoginAt: record.lastLoginAt,
    };
    this.writeAuthRecord(updated);
    this.revokeOtherSessions();
    return { ok: true };
  }

  public csrfGuard = (req: Request, res: Response, next: NextFunction): void => {
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      next();
      return;
    }
    const customHeader = String(req.headers['x-requested-with'] || '');
    if (customHeader !== 'ZawayaAdmin') {
      res.status(403).json({ error: 'طلب غير مصرح به (تحقق الحماية CSRF).' });
      return;
    }
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host) {
      try {
        const parsed = new URL(origin);
        if (parsed.host !== host) {
          res.status(403).json({ error: 'مصدر الطلب غير مطابق للنطاق المسموح.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'مصدر الطلب غير صالح.' });
        return;
      }
    }
    next();
  };

  public requireAdmin = (
    req: AuthenticatedAdminRequest,
    res: Response,
    next: NextFunction
  ): void => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const session = this.verifyRequestSession(req);
    if (!session) {
      res.status(401).json({ error: 'يجب تسجيل الدخول للوصول إلى لوحة التحكم.' });
      return;
    }
    req.adminSession = {
      email: session.email,
      tokenHash: session.tokenHash,
      rememberMe: session.rememberMe,
    };
    next();
  };
}
