import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CmsServiceItem, CmsSiteData, MediaLibraryItem } from '../../types/cms';
import { reorderItems, slugifyId } from '../../utils/cmsValidation';
import { DynamicLucideIcon } from '../../components/DynamicLucideIcon';
import {
  AdminModal,
  ConfirmDialog,
  IconPickerModal,
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface ServicesViewProps {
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

function createEmptyService(count: number): CmsServiceItem {
  return {
    id: `service-${Date.now()}`,
    indexLabel: String(count + 1).padStart(2, '0'),
    title: '',
    description: '',
    iconName: 'Compass',
    imageSrc: '',
    videoSrc: '',
    posterSrc: '',
    detailsUrl: '',
    inquiryTopic: '',
    visible: true,
    order: count,
  };
}

export function ServicesView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
}: ServicesViewProps) {
  const [services, setServices] = useState<CmsServiceItem[]>(cms.services);
  const [editing, setEditing] = useState<CmsServiceItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsServiceItem | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  useEffect(() => {
    setServices(cms.services);
  }, [cms.services]);

  const persistServices = async (
    nextList: CmsServiceItem[],
    summary: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ) => {
    const normalized = nextList.map((item, idx) => ({ ...item, order: idx }));
    const ok = await onSaveCms({ services: normalized }, summary, 'services', action);
    if (ok) setServices(normalized);
    return ok;
  };

  const handleSaveModal = async () => {
    if (!editing || !editing.title.trim()) return;
    const finalized: CmsServiceItem = {
      ...editing,
      id: isNew ? slugifyId(editing.title, 'service') : editing.id,
      inquiryTopic: editing.inquiryTopic.trim() || editing.title.trim(),
    };
    const nextList = isNew
      ? [...services, finalized]
      : services.map((s) => (s.id === finalized.id ? finalized : s));

    const ok = await persistServices(
      nextList,
      isNew ? `إضافة خدمة جديدة: ${finalized.title}` : `تعديل خدمة: ${finalized.title}`,
      isNew ? 'create' : 'update'
    );
    if (ok) setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const nextList = services.filter((s) => s.id !== deleteTarget.id);
    const ok = await persistServices(
      nextList,
      `حذف خدمة: ${deleteTarget.title}`,
      'delete'
    );
    if (ok) setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة الخدمات"
        description="إضافة، تعديل، إخفاء، وإعادة ترتيب خدمات زوايا مع دعم الأيقونات والصور والفيديو"
        actions={
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyService(services.length));
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة خدمة جديدة</span>
          </button>
        }
      />

      <div className="space-y-3">
        {services.map((service, idx) => (
          <div
            key={service.id}
            className="rounded-2xl border border-white/10 bg-[#121216] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className="h-14 w-14 shrink-0 rounded-xl border border-[#D4AF37]/30 bg-[#0B0B0E] overflow-hidden flex items-center justify-center">
                {service.imageSrc || service.posterSrc ? (
                  <img
                    src={service.imageSrc || service.posterSrc}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <DynamicLucideIcon
                    name={service.iconName}
                    className="w-6 h-6 text-[#D4AF37]"
                  />
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#D4AF37] tabular-nums">
                    {service.indexLabel}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white">{service.title}</h3>
                  {!service.visible && (
                    <span className="text-[11px] text-amber-400">(مخفية)</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-white/55 line-clamp-2 max-w-2xl leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <ToggleSwitch
                checked={service.visible}
                disabled={saving}
                onChange={(visible) => {
                  const next = services.map((s) =>
                    s.id === service.id ? { ...s, visible } : s
                  );
                  void persistServices(
                    next,
                    `${visible ? 'إظهار' : 'إخفاء'} خدمة: ${service.title}`
                  );
                }}
              />

              <button
                type="button"
                disabled={idx === 0 || saving}
                onClick={() =>
                  void persistServices(
                    reorderItems(services, idx, idx - 1),
                    'إعادة ترتيب الخدمات'
                  )
                }
                className="rounded-lg border border-white/10 p-2 text-white/65 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="تحريك للأعلى"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === services.length - 1 || saving}
                onClick={() =>
                  void persistServices(
                    reorderItems(services, idx, idx + 1),
                    'إعادة ترتيب الخدمات'
                  )
                }
                className="rounded-lg border border-white/10 p-2 text-white/65 hover:text-white disabled:opacity-30 cursor-pointer"
                aria-label="تحريك للأسفل"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsNew(false);
                  setEditing({ ...service });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs text-white/85 hover:border-[#D4AF37]/50 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>

              <button
                type="button"
                onClick={() => setDeleteTarget(service)}
                className="rounded-xl border border-red-500/30 bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20 cursor-pointer"
                aria-label={`حذف ${service.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Service Modal */}
      <AdminModal
        open={editing !== null}
        title={isNew ? 'إضافة خدمة جديدة' : `تعديل خدمة: ${editing?.title}`}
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
              disabled={saving || !editing?.title.trim()}
              onClick={() => void handleSaveModal()}
              className="rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 px-5 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الخدمة'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">الرقم التسلسلي</label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.indexLabel}
                  onChange={(e) => setEditing({ ...editing, indexLabel: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-center"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs text-white/65 mb-1.5">اسم الخدمة *</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="مثال: التصميم والتنفيذ الداخلي والخارجي"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">وصف الخدمة</label>
              <textarea
                rows={4}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">الأيقونة</label>
                <button
                  type="button"
                  onClick={() => setShowIconPicker(true)}
                  className="w-full flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-xs text-white hover:border-[#D4AF37]/60 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <DynamicLucideIcon
                      name={editing.iconName}
                      className="w-4 h-4 text-[#D4AF37]"
                    />
                    <span>{editing.iconName || 'اختيار أيقونة'}</span>
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                </button>
              </div>

              <div>
                <label className="block text-xs text-white/65 mb-1.5">صورة الخدمة (اختياري)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker(true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2.5 text-xs font-semibold text-[#F3D87A] hover:bg-[#D4AF37]/20 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>{editing.imageSrc ? 'تغيير الصورة' : 'اختيار / رفع صورة'}</span>
                  </button>
                  {editing.imageSrc && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, imageSrc: '' })}
                      className="rounded-xl border border-white/15 px-3 text-xs text-white/65 hover:text-white cursor-pointer"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">
                  رابط فيديو الخلفية (اختياري)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.videoSrc || ''}
                  onChange={(e) => setEditing({ ...editing, videoSrc: e.target.value })}
                  placeholder="/assets/..."
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white text-left"
                />
              </div>

              <div>
                <label className="block text-xs text-white/65 mb-1.5">
                  رابط التفاصيل (اختياري — اتركه فارغاً لواتساب)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.detailsUrl || ''}
                  onChange={(e) => setEditing({ ...editing, detailsUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white text-left"
                />
              </div>
            </div>

            <ToggleSwitch
              checked={editing.visible}
              onChange={(visible) => setEditing({ ...editing, visible })}
              label={editing.visible ? 'الخدمة ظاهرة على الموقع' : 'الخدمة مخفية'}
            />
          </div>
        )}
      </AdminModal>

      <MediaPickerModal
        open={showMediaPicker}
        mediaItems={mediaItems}
        currentUrl={editing?.imageSrc}
        section="general"
        onClose={() => setShowMediaPicker(false)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, imageSrc: url } : null))}
      />

      <IconPickerModal
        open={showIconPicker}
        value={editing?.iconName}
        onClose={() => setShowIconPicker(false)}
        onSelect={(iconName) => setEditing((prev) => (prev ? { ...prev, iconName } : null))}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="تأكيد حذف الخدمة"
        message={`هل تريد حذف خدمة "${deleteTarget?.title}" نهائياً من الموقع؟`}
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
