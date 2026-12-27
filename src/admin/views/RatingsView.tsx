import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import type { CmsReviewItem, MediaLibraryItem } from '../../types/cms';
import { reorderItems } from '../../utils/cmsValidation';
import { adminApi, AdminApiError } from '../api';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  formatArabicDate,
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface RatingsViewProps {
  reviews: CmsReviewItem[];
  mediaItems: MediaLibraryItem[];
  onReviewsChanged: (nextReviews: CmsReviewItem[]) => void;
  onMediaUploaded: () => Promise<void>;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

interface ReviewFormState {
  id?: string;
  client_name: string;
  project_type: string;
  rating: number;
  comment: string;
  avatarSrc: string;
  is_approved: boolean;
}

const SERVICE_OPTIONS = [
  'ديكورات داخلية',
  'تصميم واجهات خارجية',
  'مساحات تجارية وفندقية',
  'غرف الألعاب',
  'أثاث ومجالس',
  'تنفيذ وإشراف متكامل',
];

export function RatingsView({
  reviews,
  mediaItems,
  onReviewsChanged,
  onMediaUploaded,
  onNotify,
}: RatingsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'hidden'>('all');
  const [editing, setEditing] = useState<ReviewFormState | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsReviewItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter === 'approved' && !r.is_approved) return false;
      if (statusFilter === 'hidden' && r.is_approved) return false;
      if (!q) return true;
      return (
        r.client_name.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        r.project_type.toLowerCase().includes(q)
      );
    });
  }, [reviews, search, statusFilter]);

  const handleSave = async () => {
    if (!editing) return;
    if (editing.client_name.trim().length < 2 || editing.comment.trim().length < 5) {
      onNotify('error', 'يرجى إدخال اسم العميل ونص التقييم (5 أحرف على الأقل).');
      return;
    }

    setBusy(true);
    try {
      const res = editing.id
        ? await adminApi.updateReview(editing.id, {
            client_name: editing.client_name,
            project_type: editing.project_type,
            rating: editing.rating,
            comment: editing.comment,
            avatarSrc: editing.avatarSrc,
            is_approved: editing.is_approved,
          })
        : await adminApi.createReview({
            client_name: editing.client_name,
            project_type: editing.project_type,
            rating: editing.rating,
            comment: editing.comment,
            avatarSrc: editing.avatarSrc,
            is_approved: editing.is_approved,
          });
      onReviewsChanged(res.reviews);
      onNotify('success', editing.id ? 'تم تحديث التقييم بنجاح.' : 'تمت إضافة التقييم ونشره.');
      setEditing(null);
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر حفظ التقييم.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleToggleApproval = async (review: CmsReviewItem, nextApproved: boolean) => {
    setBusy(true);
    try {
      const res = await adminApi.updateReview(review.id, { is_approved: nextApproved });
      onReviewsChanged(res.reviews);
      onNotify(
        'success',
        nextApproved ? 'تم إظهار التقييم على الموقع.' : 'تم إخفاء التقييم من الموقع.'
      );
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر تحديث حالة التقييم.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await adminApi.deleteReview(deleteTarget.id);
      onReviewsChanged(res.reviews);
      onNotify('success', 'تم حذف التقييم نهائياً من قاعدة البيانات والموقع.');
      setDeleteTarget(null);
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر حذف التقييم.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleReorder = async (fromIdx: number, toIdx: number) => {
    const next = reorderItems(reviews, fromIdx, toIdx);
    setBusy(true);
    try {
      const res = await adminApi.reorderReviews(next.map((r) => r.id));
      onReviewsChanged(res.reviews);
    } catch (err) {
      onNotify(
        'error',
        err instanceof AdminApiError ? err.message : 'تعذر إعادة ترتيب التقييمات.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة تقييمات العملاء"
        description="عرض، إضافة، تعديل، إخفاء، حذف، وإعادة ترتيب تقييمات النجوم المتصلة بقاعدة بيانات الموقع مباشرة"
        actions={
          <button
            type="button"
            onClick={() =>
              setEditing({
                client_name: '',
                project_type: SERVICE_OPTIONS[0],
                rating: 5,
                comment: '',
                avatarSrc: '',
                is_approved: true,
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة تقييم جديد</span>
          </button>
        }
      />

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم العميل أو نص التقييم..."
            className="w-full rounded-xl bg-[#121216] border border-white/12 pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              ['all', `الكل (${reviews.length})`],
              ['approved', `ظاهر (${reviews.filter((r) => r.is_approved).length})`],
              ['hidden', `مخفي (${reviews.filter((r) => !r.is_approved).length})`],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`rounded-lg px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                statusFilter === val
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D87A]'
                  : 'border-white/10 bg-[#121216] text-white/60 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Star className="w-5 h-5" />}
          title="لا توجد تقييمات في هذا القسم"
          description="أضف تقييماً جديداً أو عدّل خيارات الفلترة لعرض التقييمات."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => {
            const globalIdx = reviews.findIndex((r) => r.id === review.id);
            return (
              <div
                key={review.id}
                className="rounded-2xl border border-white/10 bg-[#121216] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="h-11 w-11 shrink-0 rounded-full border border-[#D4AF37]/30 bg-[#0B0B0E] overflow-hidden flex items-center justify-center text-sm font-bold text-[#D4AF37]">
                    {review.avatarSrc ? (
                      <img
                        src={review.avatarSrc}
                        alt={review.client_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      review.client_name.trim().slice(0, 1)
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white">{review.client_name}</h3>
                      <span className="text-xs text-[#D4AF37]/85">• {review.project_type}</span>
                      <div className="flex items-center gap-0.5 text-[#D4AF37]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < review.rating
                                ? 'fill-[#D4AF37] text-[#D4AF37]'
                                : 'text-white/20'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-white/40 tabular-nums">
                        {formatArabicDate(review.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs sm:text-sm text-white/75 leading-relaxed">
                      {review.comment}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <ToggleSwitch
                    checked={review.is_approved}
                    disabled={busy}
                    onChange={(next) => void handleToggleApproval(review, next)}
                    label={review.is_approved ? 'ظاهر' : 'مخفي'}
                  />

                  <button
                    type="button"
                    disabled={globalIdx <= 0 || busy}
                    onClick={() => void handleReorder(globalIdx, globalIdx - 1)}
                    className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                    aria-label="تحريك للأعلى"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={globalIdx >= reviews.length - 1 || busy}
                    onClick={() => void handleReorder(globalIdx, globalIdx + 1)}
                    className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                    aria-label="تحريك للأسفل"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: review.id,
                        client_name: review.client_name,
                        project_type: review.project_type,
                        rating: review.rating,
                        comment: review.comment,
                        avatarSrc: review.avatarSrc || '',
                        is_approved: review.is_approved,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/85 hover:border-[#D4AF37]/50 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(review)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                    aria-label={`حذف تقييم ${review.client_name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Rating Modal */}
      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'تعديل تقييم عميل' : 'إضافة تقييم عميل جديد'}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs text-white/75 hover:bg-white/5 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSave()}
              className="rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 px-5 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              {busy ? 'جاري الحفظ...' : 'حفظ التقييم'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">اسم العميل *</label>
                <input
                  type="text"
                  value={editing.client_name}
                  onChange={(e) => setEditing({ ...editing, client_name: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs text-white/65 mb-1.5">نوع الخدمة / المشروع</label>
                <input
                  type="text"
                  list="zawaya-service-options"
                  value={editing.project_type}
                  onChange={(e) => setEditing({ ...editing, project_type: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
                <datalist id="zawaya-service-options">
                  {SERVICE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-2">عدد النجوم</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setEditing({ ...editing, rating: num })}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                      editing.rating >= num
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#F3D87A]'
                        : 'border-white/12 bg-[#0B0B0E] text-white/45'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        editing.rating >= num ? 'fill-[#D4AF37]' : ''
                      }`}
                    />
                    <span>{num}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">نص التقييم *</label>
              <textarea
                rows={4}
                value={editing.comment}
                onChange={(e) => setEditing({ ...editing, comment: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">صورة العميل (اختياري)</label>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowMediaPicker(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2 text-xs font-semibold text-[#F3D87A] cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{editing.avatarSrc ? 'تغيير الصورة' : 'اختيار / رفع صورة'}</span>
                </button>
                {editing.avatarSrc && (
                  <button
                    type="button"
                    onClick={() => setEditing({ ...editing, avatarSrc: '' })}
                    className="rounded-xl border border-white/15 px-3 py-2 text-xs text-white/65 cursor-pointer"
                  >
                    مسح الصورة
                  </button>
                )}
              </div>
            </div>

            <ToggleSwitch
              checked={editing.is_approved}
              onChange={(is_approved) => setEditing({ ...editing, is_approved })}
              label={editing.is_approved ? 'معتمد وظاهر للزوار' : 'مخفي عن الموقع'}
            />
          </div>
        )}
      </AdminModal>

      <MediaPickerModal
        open={showMediaPicker}
        mediaItems={mediaItems}
        currentUrl={editing?.avatarSrc}
        section="general"
        onClose={() => setShowMediaPicker(false)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, avatarSrc: url } : null))}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="تأكيد حذف التقييم"
        message={`هل تريد حذف تقييم "${deleteTarget?.client_name}" نهائياً؟ سيختفي فوراً من الموقع العام.`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
