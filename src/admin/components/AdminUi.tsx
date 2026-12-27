import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Info,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { MediaLibraryItem } from '../../types/cms';
import { CURATED_ICONS, DynamicLucideIcon } from '../../components/DynamicLucideIcon';
import { adminApi, AdminApiError } from '../api';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export function formatArabicDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('ar-YE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return d.toLocaleDateString('ar');
  }
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SectionHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-sm text-white/55">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 disabled:opacity-50 cursor-pointer select-none"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? 'bg-[#D4AF37]/25 border-[#D4AF37]'
            : 'bg-white/5 border-white/20'
        }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
            checked
              ? '-translate-x-4 bg-[#D4AF37]'
              : '-translate-x-0.5 bg-white/50'
          }`}
        />
      </span>
      {label && (
        <span className="text-xs font-medium text-white/75">{label}</span>
      )}
    </button>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-[#121216] p-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#D4AF37]">
        {icon || <Sparkles className="w-5 h-5" />}
      </div>
      <h3 className="text-base font-bold text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-white/55 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function AdminModal({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
  maxWidthClass = 'max-w-2xl',
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl border border-white/12 bg-[#131317] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-white/10">
          <div>
            <h3 className="text-lg font-bold text-white">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-white/55">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="rounded-lg p-1.5 text-white/50 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 px-6 py-4 border-t border-white/10 bg-[#0E0E12]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'تأكيد الحذف',
  danger = true,
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AdminModal
      open={open}
      title={title}
      onClose={onCancel}
      maxWidthClass="max-w-md"
      footer={
        <>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/5 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer ${
              danger
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-[#D4AF37] hover:bg-[#E2C04B] text-[#0B0B0D]'
            }`}
          >
            {busy ? 'جاري التنفيذ...' : confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
            danger
              ? 'border-red-500/30 bg-red-500/10 text-red-400'
              : 'border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]'
          }`}
        >
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-white/80 leading-relaxed">{message}</p>
      </div>
    </AdminModal>
  );
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 left-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-md ${
            toast.type === 'success'
              ? 'border-emerald-500/35 bg-[#0F1B15]/95 text-emerald-100'
              : toast.type === 'error'
                ? 'border-red-500/35 bg-[#1D1012]/95 text-red-100'
                : 'border-[#D4AF37]/35 bg-[#17150F]/95 text-amber-100'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="إغلاق الإشعار"
            className="text-white/40 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function MediaPickerModal({
  open,
  mediaItems,
  currentUrl,
  section = 'general',
  onClose,
  onSelect,
  onMediaUploaded,
}: {
  open: boolean;
  mediaItems: MediaLibraryItem[];
  currentUrl?: string;
  section?: string;
  onClose: () => void;
  onSelect: (url: string) => void;
  onMediaUploaded: () => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'uploads' | 'builtin'>('all');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaItems.filter((item) => {
      if (filter === 'uploads' && item.isBuiltin) return false;
      if (filter === 'builtin' && !item.isBuiltin) return false;
      if (!q) return true;
      return (
        item.filename.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
      );
    });
  }, [mediaItems, search, filter]);

  const handleUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const res = await adminApi.uploadMediaFile(file, section);
      await onMediaUploaded();
      onSelect(res.item.url);
      onClose();
    } catch (err) {
      setUploadError(
        err instanceof AdminApiError ? err.message : 'تعذر رفع الصورة. تأكد من الصيغة والحجم.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <AdminModal
      open={open}
      title="مكتبة الوسائط — اختيار أو رفع صورة"
      subtitle="اختر صورة موجودة من مكتبة الموقع أو ارفع صورة جديدة مباشرة"
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/40 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الملف أو القسم..."
            className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'uploads', 'builtin'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                filter === tab
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                  : 'border-white/10 text-white/60 hover:text-white'
              }`}
            >
              {tab === 'all' ? 'الكل' : tab === 'uploads' ? 'المرفوعة' : 'صور الموقع'}
            </button>
          ))}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] text-[#0B0B0D] font-bold px-3.5 py-2 text-xs transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'جاري الرفع...' : 'رفع صورة جديدة'}</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-xs text-red-200">
          {uploadError}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-5 h-5" />}
          title="لا توجد صور مطابقة"
          description="جرّب كلمة بحث أخرى أو ارفع صورة جديدة مباشرة من جهازك."
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item) => {
            const isSelected = currentUrl === item.url;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.url);
                  onClose();
                }}
                className={`group relative text-right rounded-xl border overflow-hidden bg-[#0B0B0E] transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]'
                    : 'border-white/10 hover:border-[#D4AF37]/60'
                }`}
              >
                <div className="aspect-[4/3] w-full bg-[#070709] overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.filename}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                {isSelected && (
                  <span className="absolute top-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#D4AF37] text-[#0B0B0D]">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
                <div className="p-2">
                  <p className="text-[11px] font-medium text-white truncate" dir="ltr">
                    {item.filename}
                  </p>
                  <p className="text-[10px] text-white/45 mt-0.5">
                    {formatFileSize(item.sizeBytes)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </AdminModal>
  );
}

export function IconPickerModal({
  open,
  value,
  onClose,
  onSelect,
}: {
  open: boolean;
  value?: string;
  onClose: () => void;
  onSelect: (iconName: string) => void;
}) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CURATED_ICONS;
    return CURATED_ICONS.filter(
      (entry) =>
        entry.name.toLowerCase().includes(q) || entry.labelAr.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <AdminModal
      open={open}
      title="اختيار أيقونة احترافية"
      subtitle="اختر أيقونة متناسقة مع هوية زوايا أو امسح الأيقونة للاعتماد على الشعار/النص فقط"
      onClose={onClose}
      maxWidthClass="max-w-2xl"
      footer={
        value ? (
          <button
            type="button"
            onClick={() => {
              onSelect('');
              onClose();
            }}
            className="rounded-xl border border-white/15 px-3.5 py-2 text-xs text-white/75 hover:bg-white/5 cursor-pointer"
          >
            إزالة الأيقونة
          </button>
        ) : undefined
      }
    >
      <div className="relative">
        <Search className="w-4 h-4 text-white/40 absolute right-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن أيقونة (فندق، شركة، ذهب، أثاث...)"
          className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 pr-9 pl-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {filtered.map((entry) => {
          const active = value === entry.name;
          return (
            <button
              key={entry.name}
              type="button"
              onClick={() => {
                onSelect(entry.name);
                onClose();
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right transition-colors cursor-pointer ${
                active
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#D4AF37]'
                  : 'border-white/10 bg-[#0D0D11] text-white/80 hover:border-[#D4AF37]/50'
              }`}
            >
              <DynamicLucideIcon
                name={entry.name}
                className="w-4 h-4 text-[#D4AF37] shrink-0"
              />
              <span className="text-xs font-medium truncate">{entry.labelAr}</span>
            </button>
          );
        })}
      </div>
    </AdminModal>
  );
}
