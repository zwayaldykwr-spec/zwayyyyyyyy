import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  Images,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CmsGalleryItem, CmsSiteData, MediaLibraryItem } from '../../types/cms';
import { reorderItems } from '../../utils/cmsValidation';
import { adminApi, AdminApiError } from '../api';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface GalleryViewProps {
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
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function GalleryView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
  onNotify,
}: GalleryViewProps) {
  const [items, setItems] = useState<CmsGalleryItem[]>(cms.gallery);
  const [editing, setEditing] = useState<CmsGalleryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsGalleryItem | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const multiRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setItems(cms.gallery);
  }, [cms.gallery]);

  const persistGallery = async (
    nextList: CmsGalleryItem[],
    summary: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ) => {
    const normalized = nextList.map((g, idx) => ({ ...g, order: idx }));
    const ok = await onSaveCms({ gallery: normalized }, summary, 'gallery', action);
    if (ok) setItems(normalized);
    return ok;
  };

  const handleMultiUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const created: CmsGalleryItem[] = [];
    try {
      for (const file of Array.from(files)) {
        try {
          const res = await adminApi.uploadMediaFile(file, 'projects');
          created.push({
            id: `gal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            src: res.item.url,
            alt: file.name.replace(/\.[^.]+$/, ''),
            title: file.name.replace(/\.[^.]+$/, ''),
            caption: '',
            category: 'أعمال مختارة',
            sectorId: cms.sectors[0]?.id || '',
            visible: true,
            order: items.length + created.length,
            createdAt: new Date().toISOString(),
          });
        } catch (err) {
          onNotify(
            'error',
            `${file.name}: ${err instanceof AdminApiError ? err.message : 'فشل الرفع'}`
          );
        }
      }
      if (created.length > 0) {
        await onMediaUploaded();
        await persistGallery(
          [...created, ...items],
          `رفع ${created.length} صورة إلى المعرض`,
          'create'
        );
      }
    } finally {
      setUploading(false);
      if (multiRef.current) multiRef.current.value = '';
    }
  };

  const handleSaveEdit = async () => {
    if (!editing || !editing.src) return;
    const exists = items.some((i) => i.id === editing.id);
    const nextList = exists
      ? items.map((i) => (i.id === editing.id ? editing : i))
      : [editing, ...items];
    const ok = await persistGallery(
      nextList,
      exists ? `تعديل صورة المعرض: ${editing.title}` : `إضافة صورة إلى المعرض: ${editing.title}`,
      exists ? 'update' : 'create'
    );
    if (ok) setEditing(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة المعرض والصور"
        description="رفع صور فردية أو متعددة للمعرض، إضافة التعليقات وربطها بالقطاعات، وإعادة ترتيبها"
        actions={
          <div className="flex flex-wrap gap-2">
            <input
              ref={multiRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              className="hidden"
              onChange={(e) => void handleMultiUpload(e.target.files)}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => multiRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>{uploading ? 'جاري الرفع...' : 'رفع صور متعددة'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  id: `gal-${Date.now()}`,
                  src: '',
                  alt: '',
                  title: '',
                  caption: '',
                  category: 'أعمال مختارة',
                  sectorId: cms.sectors[0]?.id || '',
                  visible: true,
                  order: items.length,
                  createdAt: new Date().toISOString(),
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2.5 text-xs text-white/85 hover:border-[#D4AF37]/50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة من المكتبة</span>
            </button>
          </div>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<Images className="w-5 h-5" />}
          title="المعرض الإضافي فارغ حالياً"
          description="يمكنك رفع صور إضافية هنا وتصنيفها حسب القطاعات أو إضافة تعليقات توضيحية لكل صورة."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-black overflow-hidden">
                <img
                  src={item.src}
                  alt={item.alt || item.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white truncate">{item.title || 'بدون عنوان'}</p>
                  {item.caption && (
                    <p className="text-xs text-white/55 line-clamp-2 mt-1">{item.caption}</p>
                  )}
                  <p className="text-[11px] text-[#D4AF37]/80 mt-1.5">
                    {cms.sectors.find((s) => s.id === item.sectorId)?.title || item.category}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/8">
                  <ToggleSwitch
                    checked={item.visible}
                    disabled={saving}
                    onChange={(visible) => {
                      const next = items.map((g) =>
                        g.id === item.id ? { ...g, visible } : g
                      );
                      void persistGallery(next, `${visible ? 'إظهار' : 'إخفاء'} صورة في المعرض`);
                    }}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0 || saving}
                      onClick={() =>
                        void persistGallery(reorderItems(items, idx, idx - 1), 'إعادة ترتيب المعرض')
                      }
                      className="rounded-lg border border-white/10 p-1.5 text-white/60 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1 || saving}
                      onClick={() =>
                        void persistGallery(reorderItems(items, idx, idx + 1), 'إعادة ترتيب المعرض')
                      }
                      className="rounded-lg border border-white/10 p-1.5 text-white/60 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...item })}
                      className="rounded-lg border border-white/15 p-1.5 text-white/80 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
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
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={editing !== null}
        title="تفاصيل صورة المعرض"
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
              disabled={saving || !editing?.src}
              onClick={() => void handleSaveEdit()}
              className="rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 px-5 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الصورة'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-20 w-28 rounded-xl border border-white/10 bg-black overflow-hidden shrink-0 flex items-center justify-center">
                {editing.src ? (
                  <img src={editing.src} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-white/25" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setShowMediaPicker(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-4 py-2.5 text-xs font-semibold text-[#F3D87A] cursor-pointer"
              >
                <ImageIcon className="w-4 h-4" />
                <span>{editing.src ? 'استبدال الصورة' : 'اختيار / رفع صورة'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">عنوان الصورة</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65 mb-1.5">القطاع المرتبط</label>
                <select
                  value={editing.sectorId || ''}
                  onChange={(e) => setEditing({ ...editing, sectorId: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white"
                >
                  <option value="">بدون قطاع محدد</option>
                  {cms.sectors.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">التعليق / الوصف</label>
              <textarea
                rows={3}
                value={editing.caption}
                onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        )}
      </AdminModal>

      <MediaPickerModal
        open={showMediaPicker}
        mediaItems={mediaItems}
        currentUrl={editing?.src}
        section="projects"
        onClose={() => setShowMediaPicker(false)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, src: url } : null))}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="حذف صورة من المعرض"
        message={`هل تريد إزالة "${deleteTarget?.title || 'هذه الصورة'}" من المعرض؟`}
        busy={saving}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await persistGallery(
            items.filter((i) => i.id !== deleteTarget.id),
            `حذف صورة من المعرض: ${deleteTarget.title}`,
            'delete'
          );
          if (ok) setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
