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
import type { CmsPartnerItem, CmsSiteData, MediaLibraryItem } from '../../types/cms';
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

interface PartnersViewProps {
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

function createEmptyPartner(count: number): CmsPartnerItem {
  return {
    id: `partner-${Date.now()}`,
    name: '',
    sector: '',
    description: '',
    url: '',
    logoSrc: '',
    logoAlt: '',
    iconName: '',
    visible: true,
    order: count,
  };
}

export function PartnersView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
}: PartnersViewProps) {
  const [partners, setPartners] = useState<CmsPartnerItem[]>(cms.partners);
  const [editing, setEditing] = useState<CmsPartnerItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CmsPartnerItem | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);

  useEffect(() => {
    setPartners(cms.partners);
  }, [cms.partners]);

  const persistPartners = async (
    nextList: CmsPartnerItem[],
    summary: string,
    action: 'create' | 'update' | 'delete' = 'update'
  ) => {
    const normalized = nextList.map((p, idx) => ({ ...p, order: idx }));
    const ok = await onSaveCms({ partners: normalized }, summary, 'partners', action);
    if (ok) setPartners(normalized);
    return ok;
  };

  const handleSaveModal = async () => {
    if (!editing || !editing.name.trim()) return;
    const finalized: CmsPartnerItem = {
      ...editing,
      id: isNew ? slugifyId(editing.name, 'partner') : editing.id,
      logoAlt: editing.logoAlt?.trim() || editing.name.trim(),
    };
    const nextList = isNew
      ? [...partners, finalized]
      : partners.map((p) => (p.id === finalized.id ? finalized : p));
    const ok = await persistPartners(
      nextList,
      isNew ? `إضافة شريك نجاح: ${finalized.name}` : `تعديل شريك نجاح: ${finalized.name}`,
      isNew ? 'create' : 'update'
    );
    if (ok) setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const nextList = partners.filter((p) => p.id !== deleteTarget.id);
    const ok = await persistPartners(
      nextList,
      `حذف شريك نجاح: ${deleteTarget.name}`,
      'delete'
    );
    if (ok) setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة شركاء النجاح"
        description="إضافة وتعديل وحذف بطاقات الشركاء مع إمكانية رفع شعار الشركة أو اختيار أيقونة مخصصة لكل بطاقة"
        actions={
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing(createEmptyPartner(partners.length));
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شريك نجاح</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {partners.map((partner, idx) => (
          <div
            key={partner.id}
            className="rounded-2xl border border-white/10 bg-[#121216] p-4 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 shrink-0 rounded-xl border border-[#D4AF37]/25 bg-[#0B0B0E] flex items-center justify-center overflow-hidden">
                {partner.logoSrc ? (
                  <img
                    src={partner.logoSrc}
                    alt={partner.logoAlt || partner.name}
                    className="w-full h-full object-contain p-1.5"
                  />
                ) : partner.iconName ? (
                  <DynamicLucideIcon
                    name={partner.iconName}
                    className="w-5 h-5 text-[#D4AF37]"
                  />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-[#D4AF37]/70" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white truncate">{partner.name}</h3>
                  {!partner.visible && (
                    <span className="text-[10px] text-amber-400">(مخفي)</span>
                  )}
                </div>
                <p className="text-xs text-[#D4AF37]/80 mt-0.5 truncate">{partner.sector}</p>
                {partner.url && (
                  <p className="text-[11px] text-white/40 mt-1 truncate" dir="ltr">
                    {partner.url}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/8">
              <ToggleSwitch
                checked={partner.visible}
                disabled={saving}
                onChange={(visible) => {
                  const next = partners.map((p) =>
                    p.id === partner.id ? { ...p, visible } : p
                  );
                  void persistPartners(
                    next,
                    `${visible ? 'إظهار' : 'إخفاء'} شريك: ${partner.name}`
                  );
                }}
              />

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0 || saving}
                  onClick={() =>
                    void persistPartners(
                      reorderItems(partners, idx, idx - 1),
                      'إعادة ترتيب شركاء النجاح'
                    )
                  }
                  className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label="تقديم"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === partners.length - 1 || saving}
                  onClick={() =>
                    void persistPartners(
                      reorderItems(partners, idx, idx + 1),
                      'إعادة ترتيب شركاء النجاح'
                    )
                  }
                  className="rounded-lg border border-white/10 p-1.5 text-white/60 hover:text-white disabled:opacity-30 cursor-pointer"
                  aria-label="تأخير"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsNew(false);
                    setEditing({ ...partner });
                  }}
                  className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs text-white/85 hover:border-[#D4AF37]/50 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(partner)}
                  className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-300 hover:bg-red-500/20 cursor-pointer"
                  aria-label={`حذف ${partner.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Partner Modal */}
      <AdminModal
        open={editing !== null}
        title={isNew ? 'إضافة شريك نجاح جديد' : `تعديل شريك: ${editing?.name}`}
        subtitle="يمكنك إرفاق شعار الشركة أو اختيار أيقونة مخصصة تظهر داخل بطاقة الشريك في شريط الموقع"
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
              disabled={saving || !editing?.name.trim()}
              onClick={() => void handleSaveModal()}
              className="rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-50 px-5 py-2 text-xs font-bold text-[#0B0B0D] cursor-pointer"
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الشريك'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            {/* Live Marquee Card Preview */}
            <div className="rounded-xl border border-white/10 bg-[#09090B] p-4 flex flex-col items-center gap-2">
              <span className="text-[11px] text-white/45">معاينة بطاقة الشريك في شريط الموقع</span>
              <div className="min-w-[240px] px-6 py-4 rounded-2xl border border-[#C5A059]/30 bg-gradient-to-b from-[#171512] to-[#11100E] flex items-center justify-center gap-3">
                {editing.logoSrc ? (
                  <img
                    src={editing.logoSrc}
                    alt={editing.name}
                    className="w-8 h-8 object-contain"
                  />
                ) : editing.iconName ? (
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10">
                    <DynamicLucideIcon
                      name={editing.iconName}
                      className="w-4 h-4 text-[#D4AF37]"
                    />
                  </span>
                ) : null}
                <div className="text-right">
                  <p className="text-sm font-bold text-[#F5EFE6]">
                    {editing.name || 'اسم الشريك'}
                  </p>
                  <p className="text-[11px] text-[#C5A059]/85">
                    {editing.sector || 'القطاع / النشاط'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">اسم الشريك / الشركة *</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  placeholder="مثال: فندق تاج سبأ"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div>
                <label className="block text-xs text-white/65 mb-1.5">القطاع أو الوصف المختصر</label>
                <input
                  type="text"
                  value={editing.sector}
                  onChange={(e) => setEditing({ ...editing, sector: e.target.value })}
                  placeholder="ضيافة وفنادق، شركات، مطاعم..."
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/65 mb-1.5">شعار الشركة (صورة — اختياري)</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMediaPicker(true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2.5 text-xs font-semibold text-[#F3D87A] hover:bg-[#D4AF37]/20 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>{editing.logoSrc ? 'تغيير الشعار' : 'رفع / اختيار شعار'}</span>
                  </button>
                  {editing.logoSrc && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, logoSrc: '' })}
                      className="rounded-xl border border-white/15 px-3 text-xs text-white/65 hover:text-white cursor-pointer"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs text-white/65 mb-1.5">
                  أيقونة مخصصة للبطاقة (اختياري)
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowIconPicker(true)}
                    className="flex-1 flex items-center justify-between rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white hover:border-[#D4AF37]/60 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {editing.iconName ? (
                        <DynamicLucideIcon
                          name={editing.iconName}
                          className="w-4 h-4 text-[#D4AF37]"
                        />
                      ) : (
                        <Sparkles className="w-4 h-4 text-white/40" />
                      )}
                      <span>{editing.iconName || 'اختيار أيقونة'}</span>
                    </span>
                  </button>
                  {editing.iconName && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, iconName: '' })}
                      className="rounded-xl border border-white/15 px-3 text-xs text-white/65 hover:text-white cursor-pointer"
                    >
                      مسح
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">رابط موقع الشريك (اختياري)</label>
              <input
                type="text"
                dir="ltr"
                value={editing.url || ''}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-xs text-white text-left"
              />
            </div>

            <ToggleSwitch
              checked={editing.visible}
              onChange={(visible) => setEditing({ ...editing, visible })}
              label={editing.visible ? 'ظاهر في شريط شركاء النجاح' : 'مخفي'}
            />
          </div>
        )}
      </AdminModal>

      <MediaPickerModal
        open={showMediaPicker}
        mediaItems={mediaItems}
        currentUrl={editing?.logoSrc}
        section="brand"
        onClose={() => setShowMediaPicker(false)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => setEditing((prev) => (prev ? { ...prev, logoSrc: url } : null))}
      />

      <IconPickerModal
        open={showIconPicker}
        value={editing?.iconName}
        onClose={() => setShowIconPicker(false)}
        onSelect={(iconName) => setEditing((prev) => (prev ? { ...prev, iconName } : null))}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="تأكيد حذف الشريك"
        message={`هل تريد حذف "${deleteTarget?.name}" من قائمة شركاء النجاح؟`}
        busy={saving}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
