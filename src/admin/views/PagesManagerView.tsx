import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type { CmsSiteData, MediaLibraryItem, PageSectionConfig } from '../../types/cms';
import { reorderItems } from '../../utils/cmsValidation';
import {
  MediaPickerModal,
  SectionHeader,
  ToggleSwitch,
} from '../components/AdminUi';

interface PagesManagerViewProps {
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

export function PagesManagerView({
  cms,
  mediaItems,
  saving,
  onSaveCms,
  onMediaUploaded,
}: PagesManagerViewProps) {
  const [sections, setSections] = useState<PageSectionConfig[]>(cms.sections);
  const [hero, setHero] = useState(cms.hero);
  const [beyond, setBeyond] = useState(cms.beyondSection);
  const [stats, setStats] = useState(cms.stats);
  const [journey, setJourney] = useState(cms.journeySection);
  const [pickerTarget, setPickerTarget] = useState<null | 'hero' | 'beyond'>(null);

  useEffect(() => {
    setSections(cms.sections);
    setHero(cms.hero);
    setBeyond(cms.beyondSection);
    setStats(cms.stats);
    setJourney(cms.journeySection);
  }, [cms]);

  const moveSection = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= sections.length) return;
    const reordered = reorderItems(sections, fromIndex, toIndex).map((item, idx) => ({
      ...item,
      order: idx,
    }));
    setSections(reordered);
  };

  const toggleSection = (key: PageSectionConfig['key'], visible: boolean) => {
    setSections((prev) =>
      prev.map((sec) => (sec.key === key ? { ...sec, visible } : sec))
    );
  };

  const handleSaveAll = async () => {
    await onSaveCms(
      {
        sections,
        hero,
        beyondSection: beyond,
        stats,
        journeySection: journey,
      },
      'تحديث ترتيب وإعدادات أقسام الصفحة الرئيسية',
      'pages'
    );
  };

  const addStat = () => {
    setStats((prev) => [
      ...prev,
      {
        id: `stat-${Date.now()}`,
        target: 100,
        prefix: '+',
        label: 'إحصائية جديدة',
        visible: true,
        order: prev.length,
      },
    ]);
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        title="إدارة صفحات الموقع وأقسام الصفحة الرئيسية"
        description="إعادة ترتيب الأقسام، إظهارها أو إخفاؤها، وتعديل الواجهة الرئيسية والخلفيات مع معاينة فورية"
        actions={
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSaveAll()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] disabled:opacity-60 px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ التغييرات على الموقع'}</span>
          </button>
        }
      />

      {/* Section Ordering & Visibility */}
      <section className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="text-sm font-bold text-white">ترتيب وظهور أقسام الصفحة الرئيسية</h3>
          <p className="text-xs text-white/50 mt-0.5">
            استخدم الأسهم لإعادة الترتيب ومفتاح التبديل لإظهار أو إخفاء أي قسم فوراً على الموقع.
          </p>
        </div>

        <div className="divide-y divide-white/8">
          {sections.map((sec, idx) => (
            <div
              key={sec.key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#0B0B0E] text-xs font-bold text-[#D4AF37] tabular-nums">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-white">{sec.label}</p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] ${
                        sec.visible ? 'text-emerald-400' : 'text-white/40'
                      }`}
                    >
                      {sec.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {sec.visible ? 'ظاهر' : 'مخفي'}
                    </span>
                  </div>
                  <p className="text-xs text-white/50 mt-0.5">{sec.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <ToggleSwitch
                  checked={sec.visible}
                  onChange={(val) => toggleSection(sec.key, val)}
                  label={sec.visible ? 'مفعّل' : 'مخفي'}
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, idx - 1)}
                    aria-label={`تحريك ${sec.label} للأعلى`}
                    className="rounded-lg border border-white/10 p-1.5 text-white/65 hover:text-white hover:border-[#D4AF37]/50 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sections.length - 1}
                    onClick={() => moveSection(idx, idx + 1)}
                    aria-label={`تحريك ${sec.label} للأسفل`}
                    className="rounded-lg border border-white/10 p-1.5 text-white/65 hover:text-white hover:border-[#D4AF37]/50 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hero Section Editor + Live Preview */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
          <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3">
            إعدادات القسم الرئيسي (Hero)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs text-white/65 mb-1.5">العبارة التعريفية العلوية</label>
              <input
                type="text"
                value={hero.eyebrow}
                onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">بداية العنوان الرئيسي</label>
              <input
                type="text"
                value={hero.headlinePrefix}
                onChange={(e) => setHero({ ...hero, headlinePrefix: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">الكلمة الذهبية المميزة</label>
              <input
                type="text"
                value={hero.headlineHighlight}
                onChange={(e) => setHero({ ...hero, headlineHighlight: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">نص زر الدعوة للإجراء (CTA)</label>
              <input
                type="text"
                value={hero.ctaLabel}
                onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/65 mb-1.5">
                رابط الزر (اتركه فارغاً لاستخدام واتساب تلقائياً)
              </label>
              <input
                type="text"
                dir="ltr"
                value={hero.ctaUrl}
                onChange={(e) => setHero({ ...hero, ctaUrl: e.target.value })}
                placeholder="https://... أو #contact"
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white text-left focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs text-white/65 mb-1.5">صورة الخلفية (Poster)</label>
              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  dir="ltr"
                  value={hero.backgroundImage}
                  onChange={(e) => setHero({ ...hero, backgroundImage: e.target.value })}
                  className="flex-1 rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-xs text-white text-left focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('hero')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-2.5 text-xs font-semibold text-[#F3D87A] hover:bg-[#D4AF37]/20 cursor-pointer shrink-0"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>اختيار / رفع</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Hero Preview Card */}
        <div className="xl:col-span-5 rounded-2xl border border-white/10 bg-[#121216] p-5 flex flex-col">
          <h3 className="text-sm font-bold text-white pb-3 border-b border-white/10">
            معاينة مباشرة للواجهة الرئيسية
          </h3>
          <div className="relative mt-4 flex-1 min-h-[240px] rounded-xl overflow-hidden border border-white/10 flex flex-col items-center justify-center text-center p-6">
            {hero.backgroundImage && (
              <img
                src={hero.backgroundImage}
                alt="معاينة الخلفية"
                className="absolute inset-0 w-full h-full object-cover opacity-45"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/50" />
            <div className="relative z-10 space-y-3">
              <p className="text-[11px] font-semibold tracking-wider text-[#D4AF37]">
                {hero.eyebrow}
              </p>
              <h4 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {hero.headlinePrefix}{' '}
                <span className="text-[#D4AF37]">{hero.headlineHighlight}</span>
              </h4>
              <div className="pt-2">
                <span className="inline-flex items-center rounded-full border border-[#D4AF37]/60 bg-[#D4AF37]/15 px-5 py-2 text-xs font-semibold text-[#F3D87A]">
                  {hero.ctaLabel}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Beyond Imagination Section */}
      <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3">
          قسم «ما وراء الخيال»
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-3">
            <div>
              <label className="block text-xs text-white/65 mb-1.5">العنوان</label>
              <input
                type="text"
                value={beyond.heading}
                onChange={(e) => setBeyond({ ...beyond, heading: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-xs text-white/65 mb-1.5">النص التعريفي</label>
              <textarea
                rows={3}
                value={beyond.paragraph}
                onChange={(e) => setBeyond({ ...beyond, paragraph: e.target.value })}
                className="w-full rounded-xl bg-[#0B0B0E] border border-white/12 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs text-white/65">صورة القسم</label>
            <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-[#08080A]">
              {beyond.imageSrc && (
                <img
                  src={beyond.imageSrc}
                  alt={beyond.imageAlt}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => setPickerTarget('beyond')}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-xs font-semibold text-[#F3D87A] hover:bg-[#D4AF37]/20 cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>تغيير الصورة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Counters */}
      <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">الأرقام والإحصائيات</h3>
            <p className="text-xs text-white/45 mt-0.5">العدادات الرقمية المعروضة في الصفحة الرئيسية</p>
          </div>
          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-semibold text-[#F3D87A] hover:bg-[#D4AF37]/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة عداد</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stats.map((st, idx) => (
            <div
              key={st.id}
              className="rounded-xl border border-white/10 bg-[#0B0B0E] p-4 flex flex-col gap-3"
            >
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] text-white/50 mb-1">البادئة</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={st.prefix}
                    onChange={(e) =>
                      setStats((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, prefix: e.target.value } : item))
                      )
                    }
                    className="w-full rounded-lg bg-[#141419] border border-white/12 px-2.5 py-2 text-xs text-white text-center"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-white/50 mb-1">الرقم</label>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    value={st.target}
                    onChange={(e) =>
                      setStats((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, target: Number(e.target.value) || 0 } : item
                        )
                      )
                    }
                    className="w-full rounded-lg bg-[#141419] border border-white/12 px-3 py-2 text-xs text-white text-left tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-white/50 mb-1">التسمية</label>
                <input
                  type="text"
                  value={st.label}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                    )
                  }
                  className="w-full rounded-lg bg-[#141419] border border-white/12 px-3 py-2 text-xs text-white"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <ToggleSwitch
                  checked={st.visible}
                  onChange={(visible) =>
                    setStats((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, visible } : item))
                    )
                  }
                  label={st.visible ? 'ظاهر' : 'مخفي'}
                />
                <button
                  type="button"
                  onClick={() => setStats((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-xs text-red-400 hover:text-red-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Journey Steps */}
      <section className="rounded-2xl border border-white/10 bg-[#121216] p-5 space-y-4">
        <h3 className="text-sm font-bold text-white border-b border-white/10 pb-3">
          مراحل «رحلة العميل مع زوايا»
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {journey.steps.map((step, idx) => (
            <div key={step.id} className="rounded-xl border border-white/10 bg-[#0B0B0E] p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#D4AF37] tabular-nums">
                  {step.stepNumber}
                </span>
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) =>
                    setJourney({
                      ...journey,
                      steps: journey.steps.map((s, i) =>
                        i === idx ? { ...s, title: e.target.value } : s
                      ),
                    })
                  }
                  className="flex-1 rounded-lg bg-[#141419] border border-white/12 px-3 py-1.5 text-xs font-semibold text-white"
                />
              </div>
              <textarea
                rows={2}
                value={step.description}
                onChange={(e) =>
                  setJourney({
                    ...journey,
                    steps: journey.steps.map((s, i) =>
                      i === idx ? { ...s, description: e.target.value } : s
                    ),
                  })
                }
                className="w-full rounded-lg bg-[#141419] border border-white/12 px-3 py-2 text-xs text-white/85"
              />
            </div>
          ))}
        </div>
      </section>

      <MediaPickerModal
        open={pickerTarget !== null}
        mediaItems={mediaItems}
        currentUrl={pickerTarget === 'hero' ? hero.backgroundImage : beyond.imageSrc}
        section={pickerTarget === 'hero' ? 'hero' : 'brand'}
        onClose={() => setPickerTarget(null)}
        onMediaUploaded={onMediaUploaded}
        onSelect={(url) => {
          if (pickerTarget === 'hero') setHero((prev) => ({ ...prev, backgroundImage: url }));
          if (pickerTarget === 'beyond') setBeyond((prev) => ({ ...prev, imageSrc: url }));
        }}
      />
    </div>
  );
}
