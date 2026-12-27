import { useEffect, useState } from 'react';
import { ExternalLink, Save } from 'lucide-react';
import type { CmsContactInfo, CmsSiteData } from '../../types/cms';
import { buildWhatsAppUrl } from '../../utils/consultation';
import { normalizeWhatsAppDigits } from '../../utils/cmsValidation';
import { SectionHeader, ToggleSwitch } from '../components/AdminUi';

interface ContactViewProps {
  cms: CmsSiteData;
  saving: boolean;
  onSaveCms: (
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string
  ) => Promise<boolean>;
}

export function ContactView({ cms, saving, onSaveCms }: ContactViewProps) {
  const [contact, setContact] = useState<CmsContactInfo>(cms.contact);

  useEffect(() => {
    setContact(cms.contact);
  }, [cms.contact]);

  const previewWaUrl = buildWhatsAppUrl(
    contact.whatsappMessageAr,
    `https://wa.me/${normalizeWhatsAppDigits(contact.whatsappNumber) || '967779000017'}`
  );

  const handleSave = async () => {
    await onSaveCms({ contact }, 'تحديث معلومات التواصل وروابط الواتساب', 'contact');
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة معلومات التواصل"
        description="تعديل أرقام الهاتف والواتساب والرسالة التلقائية والبريد والعنوان وروابط مواقع التواصل الاجتماعي"
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ معلومات التواصل'}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Phone & WhatsApp */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F3D87A] border-b border-white/10 pb-3">
            الهاتف والواتساب
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/65 mb-1.5">رقم الهاتف الظاهر</label>
              <input
                type="text"
                dir="ltr"
                value={contact.phoneDisplay}
                onChange={(e) => setContact({ ...contact, phoneDisplay: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-left"
              />
            </div>
            <div>
              <label className="block text-xs text-white/65 mb-1.5">رقم الاتصال المباشر (tel:)</label>
              <input
                type="text"
                dir="ltr"
                value={contact.phoneTel}
                onChange={(e) => setContact({ ...contact, phoneTel: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-left"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">رقم الواتساب الظاهر</label>
              <input
                type="text"
                dir="ltr"
                value={contact.whatsappDisplay}
                onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-left"
              />
            </div>
            <div>
              <label className="block text-xs text-white/65 mb-1.5">
                رقم الواتساب الدولي (بدون +)
              </label>
              <input
                type="text"
                dir="ltr"
                value={contact.whatsappNumber}
                onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-sm text-white text-left"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">
              رسالة الواتساب التلقائية (تُطبق على الزر العائم وأزرار الحجز)
            </label>
            <textarea
              rows={3}
              value={contact.whatsappMessageAr}
              onChange={(e) => setContact({ ...contact, whatsappMessageAr: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
            />
            <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-[#0B0B0E] border border-white/8 px-3 py-2">
              <span className="text-[11px] text-white/45 truncate" dir="ltr">
                {previewWaUrl}
              </span>
              <a
                href={previewWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#D4AF37] shrink-0"
              >
                <span>تجربة</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </section>

        {/* Email, Address & Social */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#F3D87A] border-b border-white/10 pb-3">
            البريد والعنوان ومواقع التواصل
          </h3>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">البريد الإلكتروني</label>
            <input
              type="email"
              dir="ltr"
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">العنوان التفصيلي</label>
            <textarea
              rows={2}
              value={contact.addressAr}
              onChange={(e) => setContact({ ...contact, addressAr: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs text-white/65 mb-1.5">رابط خرائط جوجل (Google Maps)</label>
            <input
              type="url"
              dir="ltr"
              value={contact.googleMapsUrl}
              onChange={(e) => setContact({ ...contact, googleMapsUrl: e.target.value })}
              className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-xs text-white text-left"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-white/65 mb-1.5">رابط إنستغرام</label>
              <input
                type="url"
                dir="ltr"
                value={contact.instagramUrl}
                onChange={(e) => setContact({ ...contact, instagramUrl: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white text-left"
              />
            </div>
            <div>
              <label className="block text-xs text-white/65 mb-1.5">رابط فيسبوك</label>
              <input
                type="url"
                dir="ltr"
                value={contact.facebookUrl}
                onChange={(e) => setContact({ ...contact, facebookUrl: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2.5 text-xs text-white text-left"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-3">
            <ToggleSwitch
              checked={contact.showWorkingHours}
              onChange={(showWorkingHours) => setContact({ ...contact, showWorkingHours })}
              label="إظهار أوقات العمل في تذييل الموقع"
            />
            {contact.showWorkingHours && (
              <div>
                <label className="block text-xs text-white/65 mb-1.5">نص أوقات العمل</label>
                <input
                  type="text"
                  value={contact.workingHoursAr}
                  onChange={(e) => setContact({ ...contact, workingHoursAr: e.target.value })}
                  placeholder="السبت – الخميس: 9:00 صباحاً – 9:00 مساءً"
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2 text-sm text-white"
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
