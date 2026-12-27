import { useEffect, useState } from 'react';
import { Save, Search } from 'lucide-react';
import type { CmsSiteData } from '../../types/cms';
import { SectionHeader } from '../components/AdminUi';

interface ContentTextsViewProps {
  cms: CmsSiteData;
  saving: boolean;
  onSaveCms: (
    patch: Partial<CmsSiteData>,
    summary: string,
    entityType: string
  ) => Promise<boolean>;
}

export function ContentTextsView({ cms, saving, onSaveCms }: ContentTextsViewProps) {
  const [query, setQuery] = useState('');
  const [hero, setHero] = useState(cms.hero);
  const [sectorsSection, setSectorsSection] = useState(cms.sectorsSection);
  const [journeySection, setJourneySection] = useState(cms.journeySection);
  const [reviewsSection, setReviewsSection] = useState(cms.reviewsSection);
  const [testimonialsSection, setTestimonialsSection] = useState(cms.testimonialsSection);
  const [beyondSection, setBeyondSection] = useState(cms.beyondSection);
  const [clientsSection, setClientsSection] = useState(cms.clientsSection);
  const [footer, setFooter] = useState(cms.footer);

  useEffect(() => {
    setHero(cms.hero);
    setSectorsSection(cms.sectorsSection);
    setJourneySection(cms.journeySection);
    setReviewsSection(cms.reviewsSection);
    setTestimonialsSection(cms.testimonialsSection);
    setBeyondSection(cms.beyondSection);
    setClientsSection(cms.clientsSection);
    setFooter(cms.footer);
  }, [cms]);

  const handleSave = async () => {
    await onSaveCms(
      {
        hero,
        sectorsSection,
        journeySection,
        reviewsSection,
        testimonialsSection,
        beyondSection,
        clientsSection,
        footer,
      },
      'تحديث نصوص وعناوين أقسام الموقع',
      'content'
    );
  };

  const matches = (keywords: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return keywords.toLowerCase().includes(q);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="إدارة النصوص والمحتوى"
        description="تعديل جميع العناوين والفقرات وأزرار الدعوة للإجراء ونصوص التذييل من مكان واحد"
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ جميع النصوص'}</span>
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-white/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن قسم أو عنوان (القطاعات، التقييمات، التذييل...)"
          className="w-full rounded-xl bg-[#121216] border border-white/12 pr-10 pl-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#D4AF37]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {matches('الواجهة الرئيسية hero عنوان زر ' + hero.eyebrow + hero.headlinePrefix) && (
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#F3D87A]">نصوص الواجهة الرئيسية (Hero)</h3>
            <div>
              <label className="block text-xs text-white/60 mb-1">العنوان المصغر العلوي</label>
              <input
                type="text"
                value={hero.eyebrow}
                onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">العنوان الرئيسي</label>
                <input
                  type="text"
                  value={hero.headlinePrefix}
                  onChange={(e) => setHero({ ...hero, headlinePrefix: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">الكلمة المميزة</label>
                <input
                  type="text"
                  value={hero.headlineHighlight}
                  onChange={(e) => setHero({ ...hero, headlineHighlight: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">نص الزر الرئيسي</label>
              <input
                type="text"
                value={hero.ctaLabel}
                onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        )}

        {matches('القطاعات مجالات العمل مزيد ' + sectorsSection.heading) && (
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#F3D87A]">نصوص قسم القطاعات</h3>
            <div>
              <label className="block text-xs text-white/60 mb-1">عنوان القسم</label>
              <input
                type="text"
                value={sectorsSection.heading}
                onChange={(e) =>
                  setSectorsSection({ ...sectorsSection, heading: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">الوصف التعريفي</label>
              <textarea
                rows={2}
                value={sectorsSection.subtitle}
                onChange={(e) =>
                  setSectorsSection({ ...sectorsSection, subtitle: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">شارة البطاقة</label>
                <input
                  type="text"
                  value={sectorsSection.eyebrowLabel}
                  onChange={(e) =>
                    setSectorsSection({ ...sectorsSection, eyebrowLabel: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">نص زر البطاقة</label>
                <input
                  type="text"
                  value={sectorsSection.moreButtonLabel}
                  onChange={(e) =>
                    setSectorsSection({ ...sectorsSection, moreButtonLabel: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>
        )}

        {matches('رحلة العميل منهجية العمل ' + journeySection.headingPrefix) && (
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#F3D87A]">نصوص قسم رحلة العميل</h3>
            <div>
              <label className="block text-xs text-white/60 mb-1">العبارة العلوية</label>
              <input
                type="text"
                value={journeySection.eyebrow}
                onChange={(e) =>
                  setJourneySection({ ...journeySection, eyebrow: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60 mb-1">بداية العنوان</label>
                <input
                  type="text"
                  value={journeySection.headingPrefix}
                  onChange={(e) =>
                    setJourneySection({ ...journeySection, headingPrefix: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">الكلمة الذهبية</label>
                <input
                  type="text"
                  value={journeySection.headingHighlight}
                  onChange={(e) =>
                    setJourneySection({ ...journeySection, headingHighlight: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">الوصف</label>
              <textarea
                rows={2}
                value={journeySection.subtitle}
                onChange={(e) =>
                  setJourneySection({ ...journeySection, subtitle: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        )}

        {matches('تقييمات العملاء آراء العملاء شركاء النجاح ' + reviewsSection.heading) && (
          <div className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#F3D87A]">نصوص التقييمات والآراء والشركاء</h3>
            <div>
              <label className="block text-xs text-white/60 mb-1">عنوان قسم التقييمات</label>
              <input
                type="text"
                value={reviewsSection.heading}
                onChange={(e) =>
                  setReviewsSection({ ...reviewsSection, heading: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">وصف قسم التقييمات</label>
              <input
                type="text"
                value={reviewsSection.subtitle}
                onChange={(e) =>
                  setReviewsSection({ ...reviewsSection, subtitle: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">عنوان قسم آراء العملاء</label>
              <input
                type="text"
                value={testimonialsSection.heading}
                onChange={(e) =>
                  setTestimonialsSection({ ...testimonialsSection, heading: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-white/60 mb-1">عنوان قسم شركاء النجاح</label>
              <input
                type="text"
                value={clientsSection.heading}
                onChange={(e) =>
                  setClientsSection({ ...clientsSection, heading: e.target.value })
                }
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>
        )}

        {matches('ما وراء الخيال تذييل footer حقوق ' + beyondSection.heading + footer.description) && (
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-[#F3D87A]">نصوص «ما وراء الخيال» والتذييل</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-white/60 mb-1">عنوان ما وراء الخيال</label>
                <input
                  type="text"
                  value={beyondSection.heading}
                  onChange={(e) =>
                    setBeyondSection({ ...beyondSection, heading: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">عنوان الفرع في التذييل</label>
                <input
                  type="text"
                  value={footer.branchTitle}
                  onChange={(e) => setFooter({ ...footer, branchTitle: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">فقرة ما وراء الخيال</label>
                <textarea
                  rows={3}
                  value={beyondSection.paragraph}
                  onChange={(e) =>
                    setBeyondSection({ ...beyondSection, paragraph: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60 mb-1">نبذة الشركة في التذييل</label>
                <textarea
                  rows={3}
                  value={footer.description}
                  onChange={(e) => setFooter({ ...footer, description: e.target.value })}
                  className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
