import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import type { AdminUserProfile } from '../types/cms';
import { adminApi, AdminApiError } from './api';

interface AdminLoginProps {
  configured: boolean;
  initialError?: string | null;
  onAuthenticated: (user: AdminUserProfile) => void;
}

export function AdminLogin({ configured, initialError = null, onAuthenticated }: AdminLoginProps) {
  const [mode, setMode] = useState<'login' | 'setup' | 'recovery'>(
    configured ? 'login' : 'setup'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Recovery flow
  const [recoveryStep, setRecoveryStep] = useState<'request' | 'confirm'>('request');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [notice, setNotice] = useState<string | null>(null);

  const handleLoginOrSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    if (mode === 'setup' && password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'setup'
          ? await adminApi.setupAdmin(trimmedEmail, password)
          : await adminApi.login(trimmedEmail, password, rememberMe);
      onAuthenticated(result.user);
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : 'حدث خطأ أثناء التحقق من بيانات الدخول.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecoverySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    setSubmitting(true);
    try {
      if (recoveryStep === 'request') {
        const res = await adminApi.requestRecovery(email.trim());
        setNotice(res.message);
        if (adminApi.getMode() === 'server') {
          setRecoveryStep('confirm');
        }
      } else {
        const res = await adminApi.confirmRecovery(
          email.trim(),
          recoveryCode.trim(),
          recoveryNewPassword
        );
        setNotice(res.message);
        setMode('login');
        setRecoveryStep('request');
        setRecoveryCode('');
        setRecoveryNewPassword('');
        setPassword('');
      }
    } catch (err) {
      setError(
        err instanceof AdminApiError
          ? err.message
          : 'تعذر تنفيذ طلب استعادة كلمة المرور.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full bg-[#09090B] text-white flex flex-col justify-between relative overflow-hidden"
    >
      {/* Subtle Architectural Hairline Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to left, #D4AF37 1px, transparent 1px), linear-gradient(to bottom, #D4AF37 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 right-1/2 translate-x-1/2 w-[540px] h-[540px] rounded-full bg-[#D4AF37]/8 blur-[120px]"
      />

      {/* Top Return Bar */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-5 pt-6 flex items-center justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-[#D4AF37] transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى الموقع الرئيسي</span>
        </a>
        <div className="flex items-center gap-2 text-xs text-white/45">
          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          <span>بوابة إدارة محمية</span>
        </div>
      </header>

      {/* Main Centered Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px]">
          {/* Brand Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#131317] border border-[#D4AF37]/30 mb-4 shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
              <img
                src="/assets/logo/zawaya-gold.webp"
                alt="شعار زوايا"
                className="w-11 h-11 object-contain"
              />
            </div>
            <p className="text-[11px] font-semibold tracking-[0.22em] text-[#D4AF37] uppercase mb-1.5">
              ZAWAYA EXECUTIVE CMS
            </p>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {mode === 'setup'
                ? 'إعداد حساب الإدارة الأولي'
                : mode === 'recovery'
                  ? 'استعادة كلمة المرور'
                  : 'تسجيل الدخول إلى لوحة التحكم'}
            </h1>
            <p className="mt-2 text-sm text-white/55">
              {mode === 'setup'
                ? 'أنشئ بيانات حساب المدير العام لتأمين لوحة التحكم.'
                : mode === 'recovery'
                  ? adminApi.getMode() === 'supabase'
                    ? 'أدخل البريد الإلكتروني لحساب الإدارة لإرسال رابط إعادة تعيين كلمة المرور.'
                    : 'أدخل البريد الإلكتروني لحساب الإدارة لإنشاء رمز تحقق مؤقت.'
                  : 'إدارة محتوى موقع زوايا لتصميم وتنفيذ الديكور'}
            </p>
          </div>

          <div className="bg-[#121216] border border-white/10 rounded-2xl p-6 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.7)]">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div
                role="status"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {mode === 'recovery' ? (
              <form onSubmit={handleRecoverySubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-recovery-email"
                    className="block text-xs font-medium text-white/75 mb-2"
                  >
                    البريد الإلكتروني للإدارة
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-white/35 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-recovery-email"
                      type="email"
                      dir="ltr"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-10 pl-3.5 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] transition-colors text-left"
                    />
                  </div>
                </div>

                {recoveryStep === 'confirm' && (
                  <>
                    <div>
                      <label
                        htmlFor="admin-recovery-code"
                        className="block text-xs font-medium text-white/75 mb-2"
                      >
                        رمز الاستعادة المؤقت (من سجلات الخادم)
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-white/35 absolute right-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="admin-recovery-code"
                          type="text"
                          dir="ltr"
                          required
                          value={recoveryCode}
                          onChange={(e) => setRecoveryCode(e.target.value)}
                          placeholder="XXXXXXXXXXXX"
                          className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-10 pl-3.5 py-3 text-sm text-white font-mono placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] text-left"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-recovery-new-pass"
                        className="block text-xs font-medium text-white/75 mb-2"
                      >
                        كلمة المرور الجديدة
                      </label>
                      <input
                        id="admin-recovery-new-pass"
                        type="password"
                        dir="ltr"
                        required
                        minLength={8}
                        value={recoveryNewPassword}
                        onChange={(e) => setRecoveryNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] text-left"
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#D4AF37] hover:bg-[#E0BE4A] disabled:opacity-60 text-[#0B0B0D] font-bold py-3 text-sm transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'جاري التنفيذ...'
                    : recoveryStep === 'request'
                      ? adminApi.getMode() === 'supabase'
                        ? 'إرسال رابط إعادة التعيين إلى البريد'
                        : 'توليد رمز استعادة آمن'
                      : 'تعيين كلمة المرور الجديدة'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setNotice(null);
                    setRecoveryStep('request');
                  }}
                  className="w-full text-center text-xs text-white/55 hover:text-[#D4AF37] pt-2 transition-colors cursor-pointer"
                >
                  العودة إلى تسجيل الدخول
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginOrSetup} className="space-y-4">
                <div>
                  <label
                    htmlFor="admin-email"
                    className="block text-xs font-medium text-white/75 mb-2"
                  >
                    البريد الإلكتروني
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-white/35 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-email"
                      name="email"
                      type="email"
                      dir="ltr"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@zawaya.pro"
                      className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-10 pl-3.5 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] transition-colors text-left"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-white/75 mb-2"
                  >
                    كلمة المرور
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-white/35 absolute right-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="admin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      dir="ltr"
                      required
                      autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-10 pl-10 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] transition-colors text-left"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'setup' && (
                  <div>
                    <label
                      htmlFor="admin-confirm-password"
                      className="block text-xs font-medium text-white/75 mb-2"
                    >
                      تأكيد كلمة المرور
                    </label>
                    <input
                      id="admin-confirm-password"
                      type="password"
                      dir="ltr"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-[#D4AF37] text-left"
                    />
                  </div>
                )}

                {mode === 'login' && (
                  <div className="flex items-center justify-between pt-1">
                    <label className="inline-flex items-center gap-2 text-xs text-white/70 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded border-white/20 bg-[#0B0B0E] accent-[#D4AF37]"
                      />
                      <span>تذكر الجلسة على هذا الجهاز</span>
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setMode('recovery');
                        setError(null);
                        setNotice(null);
                      }}
                      className="text-xs text-[#D4AF37]/85 hover:text-[#D4AF37] transition-colors cursor-pointer"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 rounded-xl bg-[#D4AF37] hover:bg-[#E0BE4A] disabled:opacity-60 text-[#0B0B0D] font-bold py-3 text-sm transition-colors shadow-[0_10px_30px_rgba(212,175,55,0.2)] cursor-pointer"
                >
                  {submitting
                    ? 'جاري التحقق...'
                    : mode === 'setup'
                      ? 'إنشاء حساب المدير والدخول'
                      : 'دخول إلى لوحة التحكم'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-[11px] text-white/35">
        زوايا لتصميم وتنفيذ الديكور — نظام إدارة المحتوى الإداري
      </footer>
    </div>
  );
}
