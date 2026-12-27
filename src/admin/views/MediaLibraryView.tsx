import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Image as ImageIcon,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CmsSiteData, MediaLibraryItem } from '../../types/cms';
import { adminApi, AdminApiError } from '../api';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  formatFileSize,
  SectionHeader,
} from '../components/AdminUi';

interface MediaLibraryViewProps {
  mediaItems: MediaLibraryItem[];
  onRefreshAll: (updatedCms?: CmsSiteData) => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const SECTION_LABELS: Record<string, string> = {
  all: 'الكل',
  uploads: 'المرفوعة حديثاً',
  projects: 'الأعمال والمشاريع',
  sectors: 'القطاعات',
  hero: 'الواجهة الرئيسية',
  brand: 'الشعارات والهوية',
  general: 'عام',
};

export function MediaLibraryView({
  mediaItems,
  onRefreshAll,
  onNotify,
}: MediaLibraryViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [uploadSection, setUploadSection] = useState('general');
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaLibraryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaLibraryItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [replaceTargetUrl, setReplaceTargetUrl] = useState<string | null>(null);

  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const replaceFileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaItems.filter((item) => {
      if (categoryFilter === 'uploads' && item.isBuiltin) return false;
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'uploads' &&
        item.section !== categoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.filename.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.usedBy.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [mediaItems, search, categoryFilter]);

  const handleMultiUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let successCount = 0;
    try {
      for (const file of Array.from(files)) {
        try {
          await adminApi.uploadMediaFile(file, uploadSection);
          successCount++;
        } catch (err) {
          onNotify(
            'error',
            `${file.name}: ${err instanceof AdminApiError ? err.message : 'فشل الرفع'}`
          );
        }
      }
      if (successCount > 0) {
        await onRefreshAll();
        onNotify(
          'success',
          successCount === 1
            ? 'تم رفع الصورة بنجاح وإضافتها إلى مكتبة الوسائط.'
            : `تم رفع ${successCount} صور بنجاح.`
        );
      }
    } finally {
      setUploading(false);
      if (multiFileRef.current) multiFileRef.current.value = '';
    }
  };

  const handleReplaceUpload = async (file: File | undefined) => {
    if (!file || !replaceTargetUrl) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMediaFile(file, 'replaced', replaceTargetUrl);
      await onRefreshAll(res.cms);
      onNotify('success', 'تم استبدال الصورة بأمان وتحديث جميع مواضع ظهورها على الموقع.');
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر استبدال الصورة.'
      );
    } finally {
      setUploading(false);
      setReplaceTargetUrl(null);
      if (replaceFileRef.current) replaceFileRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminApi.deleteMedia(deleteTarget.url);
      await onRefreshAll();
      onNotify('success', 'تم حذف الصورة غير المستخدمة بنجاح.');
      setDeleteTarget(null);
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر حذف الصورة.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1800);
    } catch {
      onNotify('info', url);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="مكتبة الصور والشعارات"
        description="رفع صور فردية أو متعددة (JPG, PNG, WEBP, SVG)، معاينتها، استبدالها بأمان، وحذف الصور غير المستخدمة"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadSection}
              onChange={(e) => setUploadSection(e.target.value)}
              className="rounded-xl bg-[#121216] border border-white/12 px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="general">قسم: عام</option>
              <option value="projects">قسم: الأعمال والمشاريع</option>
              <option value="sectors">قسم: القطاعات</option>
              <option value="brand">قسم: الشعارات والهوية</option>
              <option value="hero">قسم: الواجهة الرئيسية</option>
            </select>

            <input
              ref={multiFileRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => void handleMultiUpload(e.target.files)}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => multiFileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'جاري الرفع...' : 'رفع صور جديدة'}</span>
            </button>
          </div>
        }
      />

      {/* Hidden single file input for safe image replacement */}
      <input
        ref={replaceFileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => void handleReplaceUpload(e.target.files?.[0])}
      />

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم الصورة أو موضع استخدامها..."
            className="w-full rounded-xl bg-[#121216] border border-white/12 pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(SECTION_LABELS).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategoryFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                categoryFilter === key
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D87A]'
                  : 'border-white/10 bg-[#121216] text-white/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="w-5 h-5" />}
          title="لا توجد صور في هذا التصنيف"
          description="يمكنك رفع صور جديدة عالية الجودة مباشرة من جهازك."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#07070A] overflow-hidden group">
                <img
                  src={item.url}
                  alt={item.filename}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="rounded-lg bg-white/15 hover:bg-white/25 p-2 text-white cursor-pointer"
                    title="معاينة بالحجم الكامل"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void copyUrl(item.url)}
                    className="rounded-lg bg-white/15 hover:bg-white/25 p-2 text-white cursor-pointer"
                    title="نسخ الرابط"
                  >
                    {copiedUrl === item.url ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-white truncate" dir="ltr">
                    {item.filename}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-white/45">
                    <span>{formatFileSize(item.sizeBytes)}</span>
                    <span>{item.isBuiltin ? 'أساسية بالموقع' : 'مرفوعة'}</span>
                  </div>
                  <p className="mt-2 text-[11px] text-white/60 truncate">
                    {item.inUse ? `مستخدمة في: ${item.usedBy[0]}` : 'غير مستخدمة حالياً'}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/8">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      setReplaceTargetUrl(item.url);
                      replaceFileRef.current?.click();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D4AF37]/35 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 py-1.5 text-[11px] font-semibold text-[#F3D87A] cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>استبدال</span>
                  </button>

                  {!item.isBuiltin && !item.inUse && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1.5 text-red-300 cursor-pointer"
                      title="حذف الصورة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      <AdminModal
        open={previewItem !== null}
        title={previewItem?.filename || 'معاينة الصورة'}
        subtitle={previewItem?.url}
        onClose={() => setPreviewItem(null)}
        maxWidthClass="max-w-3xl"
      >
        {previewItem && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden bg-[#070709] border border-white/10 max-h-[60vh] flex items-center justify-center">
              <img
                src={previewItem.url}
                alt={previewItem.filename}
                className="max-h-[60vh] w-auto object-contain"
              />
            </div>
            <div className="text-xs text-white/65 space-y-1">
              <p>الحجم: {formatFileSize(previewItem.sizeBytes)}</p>
              <p>
                الاستخدام:{' '}
                {previewItem.inUse ? previewItem.usedBy.join(' • ') : 'غير مستخدمة حالياً'}
              </p>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="تأكيد حذف الصورة"
        message={`هل تريد حذف الصورة "${deleteTarget?.filename}" نهائياً من الخادم؟`}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
