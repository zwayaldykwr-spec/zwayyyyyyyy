import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  MessageSquareQuote,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { CmsSiteData, CmsTestimonialItem, MediaLibraryItem } from '../../types/cms';
import { reorderItems } from '../../utils/cmsValidation';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface TestimonialsViewProps {
  cms: CmsSiteData;
  mediaItems: MediaLibraryItem[];
  saving: boolean;
  onSaveCms: (
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string,
    action?: 'create' | 'update' | 'delete'
  ) => Promise<boolean>;
  onMediaUploaded: () => Promise<void>;
}

function createEmptyTestimonial(count: number): CmsTestimonialItem {
  return {
    id: `test-${Date.now()}`,
    clientName: '',
    roleOrCompany: '',
    quote: '',
    avatarSrc: '',
    visible: true,
    order: count,
    createdAt: new Date().toISOString(),
  };
}

export function TestimonialsView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
}: TestimonialsViewProps) {
  const [items, setItems] = useState<CmsTestimonialItem[]>(cms.testimonials);
  const [sectionCopy, setSectionCopy] = useState(cms.testimonialsSection);
  const [editing, setEditing] = useState<CmsTestimonialItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsTestimonialItem | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  useEffect(() => {
    setItems(cms.testimonials);
    setSectionCopy(cms.testimonialsSection);
  }, [cms.testimonials, cms.testimonialsSection]);

  const persistTestimonials = async (
    nextList: CmsTestimonialItem[],
    summary: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ) => {
    const normalized = nextList.map((t, idx) => ({ ...t, order: idx }));
    const ok = await onSaveCms({ testimonials: normalized }, summary, 'testimonials', action);
    if (ok) setItems(normalized);
    return ok;
  };

  const handleSaveModal = async () => {
    if (!editing || !editing.clientName.trim() || !editing.quote.trim()) return;
    const nextList = isNew
      ? [editing, ...items]
      : items.map((t) => (t.id === editing.id ? editing : t));
    const ok = await persistTestimonials(
      nextList,
      isNew ? `إضافة رأي عميل جديد: ${editing.clientName}` : `تعديل رأي عميل: ${editing.clientName}`,
      isNew ? 'create' : 'update'
    );
    if (ok) setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const nextList = items.filter((t) => t.id !== deleteTarget.id);
    const ok = await persistTestimonials(
      nextList,
      `حذف رأي العميل: ${deleteTarget.clientName}`,
      'delete'
    );
    if (ok) setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة آراء العملاء"
        description="قسم مستقل لإدارة اقتباسات وشهادات العملاء. يظهر القسم تلقائياً في الموقع فور إضافة رأي ظاهر واحد على الأقل."
        actions={
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyTestimonial(items.length));
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة رأي عميل</span>
          </button>
        }
      />

      {/* Section Heading Settings */}
      <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 flex flex-col md:flex-row md:items-end gap-4">
        <div className="flex-1">
          <label className="block text-xs text-white/60 mb-1.5">عنوان القسم على الموقع</label>
          <input
            type="text"
            value={sectionCopy.heading}
            onChange={(e) => setSectionCopy({ ...sectionCopy, heading: e.target.value })}
            className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2 text-sm text-white"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs text-white/60 mb-1.5">الوصف الفرعي</label>
          <input
            type="text"
            value={sectionCopy.subtitle}
            onChange={(e) => setSectionCopy({ ...sectionCopy, subtitle: e.target.value })}
            className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2 text-sm text-white"
          />
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() =>
            void onSaveCms(
              { testimonialsSection: sectionCopy },
              'تحديث عنوان قسم آراء العملاء',
              'testimonials'
            )
          }
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 px-4 py-2 text-xs font-semibold text-[#F3D87A] cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>حفظ العنوان</span>
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<MessageSquareQuote className="w-5 h-5" />}
          title="لا توجد آراء عملاء مضافة بعد"
          description="أضف شهادة أو رأي عميل ليظهر في قسم آراء العملاء المستقل بشكل تلقائي ومتناسق مع هوية زوايا."
          action={
            <button
              type="button"
              onClick={() => {
                setIsNew(true);
                setEditing(createEmptyTestimonial(0));
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة أول رأي</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#121216] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-sm text-white/85 leading-relaxed">«{item.quote}»</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full border border-[#D4AF37]/30 bg-[#0B0B0E] overflow-hidden flex items-center justify-center text-xs font-bold text-[#D4AF37]">
                    {item.avatarSrc ? (
                      <img
                        src={item.avatarSrc}
                        alt={item.clientName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      item.clientName.slice(0, 1)
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{item.clientName}</p>
                    <p className="text-xs text-[#D4AF37]/80">{item.roleOrCompany}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/8">
                <ToggleSwitch
                  checked={item.visible}
                  disabled={saving}
                  onChange={(visible) => {
                    const next = items.map((t) =>
                      t.id === item.id ? { ...t, visible } : t
                    );
                    void persistTestimonials(
                      next,
                      `${visible ? 'إظهار' : 'إخفاء'} رأي العميل: ${item.clientName}`
                    );
                  }}
                  label={item.visible ? 'ظاهر' : 'مخفي'}
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0 || saving}
                    onClick={() =>
                      void persistTestimonials(
                        reorderItems(items, idx, idx - 1),
                        'إعادة ترتيب آراء العملاء'
                      )
                    }
                    className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1 || saving}
                    onClick={() =>
                      void persistTestimonials(
                        reorderItems(items, idx, idx + 1),
                        'إعادة ترتيب آراء العملاء'
                      )
                    }
                    className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing({ ...item });
                    }}
                    className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/85 cursor-pointer inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={editing !== null}
        title={isNew ? 'إضافة رأي عميل جديد' : 'تعديل رأي العميل'}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs text-white/75 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={saving || !editing?.clientName.trim() || !editing?.quote.trim()}
              onClick={() => void handleSaveModal()}
              className="rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 px-5 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الرأي'}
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
                  value={editing.clientName}
                  onChange={(e) => setEditing({ ...editing, clientName: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65 mb-1.5">الصفة أو الجهة</label>
                <input
                  type="text"
                  value={editing.roleOrCompany}
                  onChange={(e) => setEditing({ ...editing, roleOrCompany: e.target.value })}
                  placeholder="مثال: مالك فيلا سكنية — صنعاء"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">نص الرأي / الشهادة *</label>
              <textarea
                rows={4}
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">صورة العميل (اختياري)</label>
              <div className="flex gap-2">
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
                    مسح
                  </button>
                )}
              </div>
            </div>

            <ToggleSwitch
              checked={editing.visible}
              onChange={(visible) => setEditing({ ...editing, visible })}
              label={editing.visible ? 'ظاهر في قسم آراء العملاء' : 'مخفي'}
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
        title="تأكيد حذف الرأي"
        message={`هل تريد حذف رأي العميل "${deleteTarget?.clientName}" نهائياً؟`}
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
