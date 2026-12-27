import { useState, type FormEvent } from 'react';
import { History, KeyRound, Mail, RotateCcw, ShieldCheck } from 'lucide-react';
import type { AdminUserProfile, AuditLogEntry, CmsSiteData } from '../../types/cms';
import { adminApi, AdminApiError } from '../api';
import { ConfirmDialog, formatArabicDate, SectionHeader } from '../components/AdminUi';

interface AccountSecurityViewProps {
  user: AdminUserProfile;
  auditLogs: AuditLogEntry[];
  onEmailUpdated: (nextEmail: string) => void;
  onCmsRestored: (cms: CmsSiteData) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-white/10' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Za-z]/.test(pw) && /\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) return { score: 1, label: 'ضعيفة', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'متوسطة', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'جيدة', color: 'bg-emerald-500' };
  return { score: 4, label: 'قوية جداً', color: 'bg-[#D4AF37]' };
}

export function AccountSecurityView({
  user,
  auditLogs,
  onEmailUpdated,
  onCmsRestored,
  onNotify,
}: AccountSecurityViewProps) {
  const [newEmail, setNewEmail] = useState(user.email);
  const [emailCurrentPassword, setEmailCurrentPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [restoreTarget, setRestoreTarget] = useState<AuditLogEntry | null>(null);
  const [restoring, setRestoring] = useState(false);

  const strength = getPasswordStrength(newPassword);

  const handleChangeEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim() || !emailCurrentPassword) {
      onNotify('error', 'يرجى إدخال البريد الجديد وكلمة المرور الحالية.');
      return;
    }
    setSavingEmail(true);
    try {
      const res = await adminApi.changeEmail(emailCurrentPassword, newEmail.trim());
      onEmailUpdated(res.email);
      setEmailCurrentPassword('');
      onNotify('success', 'تم تحديث البريد الإلكتروني لحساب الإدارة بنجاح.');
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر تغيير البريد الإلكتروني.'
      );
    } finally {
      setSavingEmail(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      onNotify('error', 'يجب أن تتكون كلمة المرور الجديدة من 8 أحرف على الأقل.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      onNotify('error', 'تأكيد كلمة المرور الجديدة غير متطابق.');
      return;
    }
    setSavingPassword(true);
    try {
      await adminApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onNotify(
        'success',
        'تم تغيير كلمة المرور بنجاح وإلغاء جميع الجلسات النشطة على الأجهزة الأخرى.'
      );
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر تغيير كلمة المرور.'
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const res = await adminApi.restoreAudit(restoreTarget.id);
      await onCmsRestored(res.cms);
      onNotify('success', 'تمت استعادة النسخة السابقة للمحتوى بنجاح.');
      setRestoreTarget(null);
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر استعادة النسخة السابقة.'
      );
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        title="إعدادات الحساب وتسجيل الدخول والأمان"
        description="تغيير البريد الإلكتروني وكلمة المرور مع التحقق من كلمة المرور الحالية، ومراجعة سجل التعديلات مع استعادة فورية"
      />

      {/* Current Account Summary */}
      <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#121216] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#D4AF37]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-white" dir="ltr">
              {user.email}
            </p>
            <p className="text-xs text-white/50 mt-0.5">
              آخر تسجيل دخول: {formatArabicDate(user.lastLoginAt)}
            </p>
          </div>
        </div>
        <span className="text-xs text-emerald-400">
          جلسة مشفّرة ومحمية من جهة الخادم
        </span>
      </div>

      {/* Credentials Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Change Email */}
        <form
          onSubmit={handleChangeEmail}
          className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Mail className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-bold text-white">تغيير البريد الإلكتروني</h3>
          </div>

          <div>
            <label
              htmlFor="account-new-email"
              className="block text-xs text-white/65 mb-1.5"
            >
              البريد الإلكتروني الجديد
            </label>
            <input
              id="account-new-email"
              type="email"
              dir="ltr"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label
              htmlFor="account-email-password"
              className="block text-xs text-white/65 mb-1.5"
            >
              كلمة المرور الحالية للتأكيد
            </label>
            <input
              id="account-email-password"
              type="password"
              dir="ltr"
              required
              value={emailCurrentPassword}
              onChange={(e) => setEmailCurrentPassword(e.target.value)}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            disabled={savingEmail}
            className="w-full rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 py-2.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
          >
            {savingEmail ? 'جاري التحديث...' : 'حفظ البريد الإلكتروني الجديد'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-bold text-white">تغيير كلمة المرور</h3>
          </div>

          <div>
            <label
              htmlFor="account-current-pass"
              className="block text-xs text-white/65 mb-1.5"
            >
              كلمة المرور الحالية
            </label>
            <input
              id="account-current-pass"
              type="password"
              dir="ltr"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label
              htmlFor="account-new-pass"
              className="block text-xs text-white/65 mb-1.5"
            >
              كلمة المرور الجديدة (8 أحرف على الأقل)
            </label>
            <input
              id="account-new-pass"
              type="password"
              dir="ltr"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
            />
            {newPassword && (
              <div className="mt-2 space-y-1">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <div
                      key={bar}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= bar ? strength.color : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-white/55">قوة كلمة المرور: {strength.label}</p>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="account-confirm-pass"
              className="block text-xs text-white/65 mb-1.5"
            >
              تأكيد كلمة المرور الجديدة
            </label>
            <input
              id="account-confirm-pass"
              type="password"
              dir="ltr"
              required
              minLength={8}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="w-full rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 py-2.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
          >
            {savingPassword ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
          </button>
        </form>
      </div>

      {/* Audit Log & 1-Click Snapshot Restore */}
      <section className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#D4AF37]" />
            <div>
              <h3 className="text-sm font-bold text-white">سجل التعديلات والاستعادة السريعة</h3>
              <p className="text-xs text-white/45">
                يمكنك التراجع عن أي تعديل على محتوى الموقع واستعادة الحالة السابقة بنقرة واحدة
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#0D0D11] text-white/50 border-b border-white/10">
              <tr>
                <th className="px-5 py-3 font-medium">التفاصيل</th>
                <th className="px-4 py-3 font-medium">المنفّذ</th>
                <th className="px-4 py-3 font-medium">التوقيت</th>
                <th className="px-4 py-3 font-medium text-left">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-white/45">
                    لا توجد سجلات بعد.
                  </td>
                </tr>
              ) : (
                auditLogs.slice(0, 30).map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-white/90 font-medium">{log.summary}</td>
                    <td className="px-4 py-3 text-white/55" dir="ltr">
                      {log.actorEmail}
                    </td>
                    <td className="px-4 py-3 text-white/50 tabular-nums">
                      {formatArabicDate(log.timestamp)}
                    </td>
                    <td className="px-4 py-3 text-left">
                      {log.canRestore ? (
                        <button
                          type="button"
                          onClick={() => setRestoreTarget(log)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 px-2.5 py-1 text-[11px] font-semibold text-[#F3D87A] cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>استعادة ما قبله</span>
                        </button>
                      ) : (
                        <span className="text-white/25">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={restoreTarget !== null}
        title="تأكيد استعادة النسخة السابقة"
        message={`هل تريد التراجع عن "${restoreTarget?.summary}" واستعادة محتوى الموقع كما كان قبل هذا التعديل؟`}
        confirmLabel="استعادة الآن"
        danger={false}
        busy={restoring}
        onConfirm={() => void handleRestore()}
        onCancel={() => setRestoreTarget(null)}
      />
    </div>
  );
}
