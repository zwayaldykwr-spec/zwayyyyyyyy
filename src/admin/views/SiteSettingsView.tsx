import { useEffect, useState } from 'react';
import { Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react';
import type { CmsSiteData, MediaLibraryItem, NavLinkItem } from '../../types/cms';
import { MediaPickerModal, SectionHeader, ToggleSwitch } from '../components/AdminUi';

interface SiteSettingsViewProps {
  cms: CmsSiteData;
  mediaItems: MediaLibraryItem[];
  saving: boolean;
  onSaveCms: (
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string
  ) => Promise<boolean>;
  onMediaUploaded: () => Promise<void>;
}

export function SiteSettingsView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
}: SiteSettingsViewProps) {
  const [settings, setSettings] = useState(cms.settings);
  const [footer, setFooter] = useState(cms.footer);
  const [pickerFor, setPickerFor] = useState<
    null | 'logoPrimarySrc' | 'logoSecondarySrc' | 'faviconSrc'
  >(null);

  useEffect(() => {
    setSettings(cms.settings);
    setFooter(cms.footer);
  }, [cms.settings, cms.footer]);

  const handleSave = async () => {
    await onSaveCms(
      { settings, footer },
      'تحديث إعدادات الموقع والهوية وروابط القوائم وSEO',
      'settings'
    );
  };

  const updateNavLink = (
    list: NavLinkItem[],
    setter: (next: NavLinkItem[]) => void,
    idx: number,
    patch: Partial<NavLinkItem>
  ) => {
    setter(list.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إعدادات الموقع والهوية وSEO"
        description="تعديل اسم الموقع، الشعارات والأيقونة، عنوان ووصف محركات البحث، روابط الهيدر، وروابط وحقوق التذييل"
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ إعدادات الموقع'}</span>
          </button>
        }
      />

      {/* Brand Identity & SEO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F3D87A] border-b border-white/10 pb-3">
            الهوية الأساسية والشعارات
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/65 mb-1.5">اسم الموقع (عربي)</label>
              <input
                type="text"
                value={settings.siteNameAr}
                onChange={(e) => setSettings({ ...settings, siteNameAr: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/65 mb-1.5">اسم الموقع (إنجليزي)</label>
              <input
                type="text"
                dir="ltr"
                value={settings.siteNameEn}
                onChange={(e) => setSettings({ ...settings, siteNameEn: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-left"
              />
            </div>
          </div>

          {(
            [
              ['logoPrimarySrc', 'الشعار الرئيسي (الذهبي)'],
              ['logoSecondarySrc', 'الشعار الثانوي'],
              ['faviconSrc', 'أيقونة المتصفح (Favicon)'],
            ] as const
          ).map(([field, label]) => (
            <div
              key={field}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0B0B0E] p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-lg bg-[#16161C] border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                  {settings[field] && (
                    <img
                      src={settings[field]}
                      alt={label}
                      className="w-8 h-8 object-contain"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white">{label}</p>
                  <p className="text-[11px] text-white/40 truncate" dir="ltr">
                    {settings[field]}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPickerFor(field)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#F3D87A] shrink-0 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>تغيير</span>
              </button>
            </div>
          ))}
        </section>

        {/* SEO & Footer Meta */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F3D87A] border-b border-white/10 pb-3">
            إعدادات SEO وحقوق التذييل
          </h3>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">عنوان الصفحة في المتصفح (SEO Title)</label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">وصف محركات البحث (Meta Description)</label>
            <textarea
              rows={3}
              value={settings.seoDescription}
              onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">نص حقوق الملكية في التذييل</label>
            <input
              type="text"
              value={footer.copyrightText}
              onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">سطر الموقع أسفل التذييل</label>
            <input
              type="text"
              value={footer.locationLine}
              onChange={(e) => setFooter({ ...footer, locationLine: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
        </section>
      </div>

      {/* Header & Footer Links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Header Nav */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">روابط الشريط العلوي (Header)</h3>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  headerNavLinks: [
                    ...settings.headerNavLinks,
                    { id: `nav-${Date.now()}`, label: 'رابط جديد', href: '#hero', visible: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-xs text-[#F3D87A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>
          </div>
          {settings.headerNavLinks.map((lnk, idx) => (
            <div
              key={lnk.id}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl bg-[#0B0B0E] border border-white/10 p-2.5"
            >
              <input
                type="text"
                value={lnk.label}
                onChange={(e) =>
                  updateNavLink(
                    settings.headerNavLinks,
                    (headerNavLinks) => setSettings({ ...settings, headerNavLinks }),
                    idx,
                    { label: e.target.value }
                  )
                }
                className="flex-1 min-w-[110px] rounded-lg bg-[#141419] border border-white/10 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={lnk.href}
                onChange={(e) =>
                  updateNavLink(
                    settings.headerNavLinks,
                    (headerNavLinks) => setSettings({ ...settings, headerNavLinks }),
                    idx,
                    { href: e.target.value }
                  )
                }
                className="flex-1 min-w-[110px] rounded-lg bg-[#141419] border border-white/10 px-2.5 py-1.5 text-xs text-white text-left"
              />
              <ToggleSwitch
                checked={lnk.visible}
                onChange={(visible) =>
                  updateNavLink(
                    settings.headerNavLinks,
                    (headerNavLinks) => setSettings({ ...settings, headerNavLinks }),
                    idx,
                    { visible }
                  )
                }
              />
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    headerNavLinks: settings.headerNavLinks.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </section>

        {/* Footer Quick Links */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">الروابط السريعة في التذييل (Footer)</h3>
            <button
              type="button"
              onClick={() =>
                setFooter({
                  ...footer,
                  quickLinks: [
                    ...footer.quickLinks,
                    { id: `flink-${Date.now()}`, label: 'رابط جديد', href: '#hero', visible: true },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-1 text-xs text-[#F3D87A] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>
          </div>
          {footer.quickLinks.map((lnk, idx) => (
            <div
              key={lnk.id}
              className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl bg-[#0B0B0E] border border-white/10 p-2.5"
            >
              <input
                type="text"
                value={lnk.label}
                onChange={(e) =>
                  updateNavLink(
                    footer.quickLinks,
                    (quickLinks) => setFooter({ ...footer, quickLinks }),
                    idx,
                    { label: e.target.value }
                  )
                }
                className="flex-1 min-w-[110px] rounded-lg bg-[#141419] border border-white/10 px-2.5 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                dir="ltr"
                value={lnk.href}
                onChange={(e) =>
                  updateNavLink(
                    footer.quickLinks,
                    (quickLinks) => setFooter({ ...footer, quickLinks }),
                    idx,
                    { href: e.target.value }
                  )
                }
                className="flex-1 min-w-[110px] rounded-lg bg-[#141419] border border-white/10 px-2.5 py-1.5 text-xs text-white text-left"
              />
              <ToggleSwitch
                checked={lnk.visible}
                onChange={(visible) =>
                  updateNavLink(
                    footer.quickLinks,
                    (quickLinks) => setFooter({ ...footer, quickLinks }),
                    idx,
                    { visible }
                  )
                }
              />
              <button
                type="button"
                onClick={() =>
                  setFooter({
                    ...footer,
                    quickLinks: footer.quickLinks.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </section>
      </div>

      <MediaPickerModal
        open={pickerFor !== null}
        mediaItems={mediaItems}
        currentUrl={pickerFor ? settings[pickerFor] : undefined}
        section="brand"
        onClose={() => setPickerFor(null)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => {
          if (pickerFor) setSettings((prev) => ({ ...prev, [pickerFor]: url }));
        }}
      />
    </div>
  );
}
