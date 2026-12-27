import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CmsProjectImage,
  CmsProjectItem,
  CmsSiteData,
  MediaLibraryItem,
} from '../../types/cms';
import { reorderItems, slugifyId } from '../../utils/cmsValidation';
import { adminApi, AdminApiError } from '../api';
import {
  AdminModal,
  ConfirmDialog,
  EmptyState,
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface ProjectsViewProps {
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

function createEmptyProject(count: number): CmsProjectItem {
  return {
    id: `project-${Date.now()}`,
    title: '',
    description: '',
    primaryCategory: 'interior',
    sectorIds: ['residential'],
    images: [],
    primaryImageId: undefined,
    services: [],
    linkUrl: '',
    featured: false,
    visible: true,
    order: count,
  };
}

export function ProjectsView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
  onNotify,
}: ProjectsViewProps) {
  const [projects, setProjects] = useState<CmsProjectItem[]>(cms.projects);
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [editing, setEditing] = useState<CmsProjectItem | null>(null);
  const [servicesInput, setServicesInput] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsProjectItem | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const multiUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setProjects(cms.projects);
  }, [cms.projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (sectorFilter !== 'all' && !p.sectorIds.includes(sectorFilter)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    });
  }, [projects, search, sectorFilter]);

  const persistProjects = async (
    nextList: CmsProjectItem[],
    summary: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ) => {
    const normalized = nextList.map((p, idx) => ({ ...p, order: idx }));
    const ok = await onSaveCms({ projects: normalized }, summary, 'projects', action);
    if (ok) setProjects(normalized);
    return ok;
  };

  const openEditor = (project: CmsProjectItem, creating: boolean) => {
    setIsNew(creating);
    setEditing({ ...project, images: project.images.map((i) => ({ ...i })) });
    setServicesInput((project.services || []).join('، '));
  };

  const handleUploadProjectImages = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editing) return;
    setUploadingImages(true);
    const added: CmsProjectImage[] = [];
    try {
      for (const file of Array.from(files)) {
        try {
          const res = await adminApi.uploadMediaFile(file, 'projects');
          added.push({
            id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            src: res.item.url,
            alt: editing.title || file.name,
            caption: '',
          });
        } catch (err) {
          onNotify(
            'error',
            `${file.name}: ${err instanceof AdminApiError ? err.message : 'فشل الرفع'}`
          );
        }
      }
      if (added.length > 0) {
        await onMediaUploaded();
        setEditing((prev) => {
          if (!prev) return null;
          const nextImages = [...prev.images, ...added];
          return {
            ...prev,
            images: nextImages,
            primaryImageId: prev.primaryImageId || nextImages[0]?.id,
          };
        });
        onNotify('success', `تمت إضافة ${added.length} صورة إلى معرض المشروع.`);
      }
    } finally {
      setUploadingImages(false);
      if (multiUploadRef.current) multiUploadRef.current.value = '';
    }
  };

  const handleSaveModal = async () => {
    if (!editing || !editing.title.trim()) return;
    const parsedServices = servicesInput
      .split(/[،,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const finalized: CmsProjectItem = {
      ...editing,
      id: isNew ? slugifyId(editing.title, 'project') : editing.id,
      sectorIds: editing.sectorIds.length > 0 ? editing.sectorIds : ['residential'],
      services: parsedServices,
      primaryImageId: editing.primaryImageId || editing.images[0]?.id,
    };

    const nextList = isNew
      ? [finalized, ...projects]
      : projects.map((p) => (p.id === finalized.id ? finalized : p));

    const ok = await persistProjects(
      nextList,
      isNew ? `إضافة مشروع جديد: ${finalized.title}` : `تعديل مشروع: ${finalized.title}`,
      isNew ? 'create' : 'update'
    );
    if (ok) setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const nextList = projects.filter((p) => p.id !== deleteTarget.id);
    const ok = await persistProjects(
      nextList,
      `حذف مشروع: ${deleteTarget.title}`,
      'delete'
    );
    if (ok) setDeleteTarget(null);
  };

  const toggleSectorOnEditing = (sectorId: string) => {
    if (!editing) return;
    const exists = editing.sectorIds.includes(sectorId);
    const next = exists
      ? editing.sectorIds.filter((id) => id !== sectorId)
      : [...editing.sectorIds, sectorId];
    setEditing({ ...editing, sectorIds: next });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة الأعمال والمشاريع"
        description="إضافة، تعديل، حذف، وإعادة ترتيب المشاريع مع معرض صور متعدد واختيار الصورة الرئيسية وربط القطاعات"
        actions={
          <button
            type="button"
            onClick={() => openEditor(createEmptyProject(projects.length), true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة مشروع جديد</span>
          </button>
        }
      />

      {/* Search & Sector Filter */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-white/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المشروع أو الوصف..."
            className="w-full rounded-xl bg-[#121216] border border-white/12 pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        <select
          value={sectorFilter}
          onChange={(e) => setSectorFilter(e.target.value)}
          className="rounded-xl bg-[#121216] border border-white/12 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
        >
          <option value="all">كل القطاعات ({projects.length})</option>
          {cms.sectors.map((sec) => (
            <option key={sec.id} value={sec.id}>
              قطاع: {sec.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="لا توجد مشاريع مطابقة"
          description="أضف مشروعاً جديداً أو غيّر خيار البحث والقطاع."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => {
            const globalIdx = projects.findIndex((p) => p.id === project.id);
            const cover = project.images[0]?.src;
            return (
              <div
                key={project.id}
                className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#08080A]">
                  {cover ? (
                    <img
                      src={cover}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/25">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <span className="rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-medium text-white">
                      {project.images.length} صورة
                    </span>
                    {!project.visible && (
                      <span className="rounded-md bg-amber-500/85 px-2 py-0.5 text-[11px] font-bold text-black">
                        مخفي
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{project.title}</h3>
                    <p className="mt-1 text-xs text-white/55 line-clamp-2 leading-relaxed">
                      {project.description}
                    </p>
                    <p className="mt-2 text-[11px] text-[#D4AF37]/85 truncate">
                      {project.sectorIds
                        .map((id) => cms.sectors.find((s) => s.id === id)?.title || id)
                        .join(' • ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/8">
                    <ToggleSwitch
                      checked={project.visible}
                      disabled={saving}
                      onChange={(visible) => {
                        const next = projects.map((p) =>
                          p.id === project.id ? { ...p, visible } : p
                        );
                        void persistProjects(
                          next,
                          `${visible ? 'إظهار' : 'إخفاء'} مشروع: ${project.title}`
                        );
                      }}
                    />

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={globalIdx <= 0 || saving}
                        onClick={() =>
                          void persistProjects(
                            reorderItems(projects, globalIdx, globalIdx - 1),
                            'إعادة ترتيب المشاريع'
                          )
                        }
                        className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                        aria-label="تقديم المشروع"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={globalIdx >= projects.length - 1 || saving}
                        onClick={() =>
                          void persistProjects(
                            reorderItems(projects, globalIdx, globalIdx + 1),
                            'إعادة ترتيب المشاريع'
                          )
                        }
                        className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                        aria-label="تأخير المشروع"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditor(project, false)}
                        className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/85 hover:border-[#D4AF37]/50 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(project)}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                        aria-label={`حذف ${project.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project CRUD + Multi-Image Gallery Modal */}
      <AdminModal
        open={editing !== null}
        title={isNew ? 'إضافة مشروع جديد' : `تعديل مشروع: ${editing?.title}`}
        subtitle="ارفع عدة صور للمشروع، اختر الصورة الرئيسية، وحدد القطاعات المرتبطة به"
        onClose={() => setEditing(null)}
        maxWidthClass="max-w-3xl"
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
              {saving ? 'جاري الحفظ...' : 'حفظ المشروع'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">عنوان المشروع *</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="مثال: فيلا حديثة — حي حدة"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65 mb-1.5">التصنيف الأساسي</label>
                <select
                  value={editing.primaryCategory}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      primaryCategory: e.target.value as CmsProjectItem['primaryCategory'],
                    })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white"
                >
                  <option value="interior">ديكورات داخلية</option>
                  <option value="exterior">واجهات خارجية</option>
                  <option value="commercial">مساحات تجارية وفندقية</option>
                  <option value="gaming">غرف الألعاب</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">وصف المشروع</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Sectors Assignment */}
            <div>
              <label className="block text-xs text-white/65 mb-2">
                القطاعات التي يظهر فيها المشروع عند الضغط على «مزيد»
              </label>
              <div className="flex flex-wrap gap-2">
                {cms.sectors.map((sec) => {
                  const active = editing.sectorIds.includes(sec.id);
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => toggleSectorOnEditing(sec.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F3D87A]'
                          : 'border-white/12 bg-[#0B0B0E] text-white/60 hover:text-white'
                      }`}
                    >
                      {sec.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multi-Image Gallery Manager */}
            <div className="rounded-xl border border-white/10 bg-[#0B0B0E] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-white">
                    معرض صور المشروع ({editing.images.length})
                  </h4>
                  <p className="text-[11px] text-white/45">
                    اضغط على أيقونة النجمة لتعيين الصورة الرئيسية للبطاقة
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={multiUploadRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={(e) => void handleUploadProjectImages(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={uploadingImages}
                    onClick={() => multiUploadRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] hover:bg-[#E1BE4C] px-3 py-1.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImages ? 'جاري الرفع...' : 'رفع صور'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:border-[#D4AF37]/50 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>من المكتبة</span>
                  </button>
                </div>
              </div>

              {editing.images.length === 0 ? (
                <p className="text-xs text-white/40 py-4 text-center">
                  لا توجد صور للمشروع بعد. ارفع صورة أو أكثر أو اختر من المكتبة.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {editing.images.map((img) => {
                    const isPrimary =
                      editing.primaryImageId === img.id ||
                      (!editing.primaryImageId && editing.images[0]?.id === img.id);
                    return (
                      <div
                        key={img.id}
                        className={`relative rounded-xl overflow-hidden border ${
                          isPrimary ? 'border-[#D4AF37]' : 'border-white/10'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-black">
                          <img
                            src={img.src}
                            alt={img.alt}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({ ...editing, primaryImageId: img.id })
                            }
                            title="تعيين كصورة رئيسية"
                            className={`rounded-md p-1.5 cursor-pointer ${
                              isPrimary
                                ? 'bg-[#D4AF37] text-black'
                                : 'bg-black/70 text-white/70 hover:text-[#D4AF37]'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const nextImgs = editing.images.filter((i) => i.id !== img.id);
                              setEditing({
                                ...editing,
                                images: nextImgs,
                                primaryImageId:
                                  editing.primaryImageId === img.id
                                    ? nextImgs[0]?.id
                                    : editing.primaryImageId,
                              });
                            }}
                            title="حذف الصورة من المشروع"
                            className="rounded-md bg-black/70 p-1.5 text-red-400 hover:bg-red-600 hover:text-white cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {isPrimary && (
                          <span className="absolute bottom-1.5 right-1.5 rounded bg-[#D4AF37] px-1.5 py-0.5 text-[10px] font-bold text-black">
                            رئيسية
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">
                  الخدمات المنفّذة (افصل بفاصلة)
                </label>
                <input
                  type="text"
                  value={servicesInput}
                  onChange={(e) => setServicesInput(e.target.value)}
                  placeholder="تصميم داخلي، إضاءة معمارية، تنفيذ"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65 mb-1.5">رابط خارجي (اختياري)</label>
                <input
                  type="text"
                  dir="ltr"
                  value={editing.linkUrl || ''}
                  onChange={(e) => setEditing({ ...editing, linkUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white text-left"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6">
              <ToggleSwitch
                checked={editing.visible}
                onChange={(visible) => setEditing({ ...editing, visible })}
                label="إظهار المشروع على الموقع"
              />
              <ToggleSwitch
                checked={editing.featured}
                onChange={(featured) => setEditing({ ...editing, featured })}
                label="مشروع مميز"
              />
            </div>
          </div>
        )}
      </AdminModal>

      <MediaPickerModal
        open={showMediaPicker}
        mediaItems={mediaItems}
        section="projects"
        onClose={() => setShowMediaPicker(false)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) =>
          setEditing((prev) => {
            if (!prev) return null;
            const img: CmsProjectImage = {
              id: `img-${Date.now()}`,
              src: url,
              alt: prev.title || 'صورة مشروع',
              caption: '',
            };
            const nextImages = [...prev.images, img];
            return {
              ...prev,
              images: nextImages,
              primaryImageId: prev.primaryImageId || img.id,
            };
          })
        }
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="تأكيد حذف المشروع"
        message={`هل تريد حذف مشروع "${deleteTarget?.title}" نهائياً من الموقع؟`}
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
