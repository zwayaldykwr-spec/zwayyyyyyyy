import {
  ArrowLeft,
  Briefcase,
  Clock,
  FolderKanban,
  Handshake,
  Image as ImageIcon,
  MessageSquareQuote,
  Plus,
  Star,
} from 'lucide-react';
import type { DashboardSummaryResponse } from '../api';
import type { AdminSectionId } from '../AdminShell';
import { formatArabicDate, SectionHeader } from '../components/AdminUi';

interface OverviewViewProps {
  dashboard: DashboardSummaryResponse | null;
  onNavigate: (section: AdminSectionId) => void;
}

export function OverviewView({ dashboard, onNavigate }: OverviewViewProps) {
  const kpis = dashboard?.kpis;

  const metricCards = [
    {
      label: 'الأعمال والمشاريع',
      value: kpis?.projectsCount ?? 0,
      sub: `${kpis?.visibleProjectsCount ?? 0} ظاهر على الموقع`,
      icon: FolderKanban,
      target: 'projects' as AdminSectionId,
    },
    {
      label: 'الخدمات',
      value: kpis?.servicesCount ?? 0,
      sub: `${kpis?.sectorsCount ?? 0} قطاعات رئيسية`,
      icon: Briefcase,
      target: 'services' as AdminSectionId,
    },
    {
      label: 'شركاء النجاح',
      value: kpis?.partnersCount ?? 0,
      sub: 'بطاقات شريط الشركاء',
      icon: Handshake,
      target: 'partners' as AdminSectionId,
    },
    {
      label: 'تقييمات العملاء',
      value: kpis?.reviewsCount ?? 0,
      sub:
        kpis && kpis.averageRating > 0
          ? `متوسط ${kpis.averageRating.toFixed(1)} / 5 نجوم`
          : `${kpis?.approvedReviewsCount ?? 0} معتمد`,
      icon: Star,
      target: 'ratings' as AdminSectionId,
    },
    {
      label: 'آراء العملاء',
      value: kpis?.testimonialsCount ?? 0,
      sub: 'شهادات مستقلة',
      icon: MessageSquareQuote,
      target: 'testimonials' as AdminSectionId,
    },
    {
      label: 'الصور والوسائط',
      value: kpis?.mediaCount ?? 0,
      sub: `${kpis?.uploadedMediaCount ?? 0} صورة مرفوعة`,
      icon: ImageIcon,
      target: 'media' as AdminSectionId,
    },
  ];

  const quickShortcuts: { label: string; desc: string; target: AdminSectionId }[] = [
    { label: 'إضافة مشروع جديد', desc: 'مع معرض صور متعدد واختيار الصورة الرئيسية', target: 'projects' },
    { label: 'رفع صور وشعارات', desc: 'رفع مباشر إلى مكتبة الوسائط واستبدال الصور', target: 'media' },
    { label: 'إدارة شركاء النجاح', desc: 'إضافة شريك أو اختيار أيقونة مخصصة للبطاقة', target: 'partners' },
    { label: 'تحديث معلومات التواصل', desc: 'الواتساب، الهاتف، البريد وروابط السوشيال', target: 'contact' },
  ];

  return (
    <div className="space-y-8">
      <SectionHeader
        title="نظرة عامة على موقع زوايا"
        description={`آخر تحديث للمحتوى: ${formatArabicDate(dashboard?.updatedAt)}`}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E1BE4C] px-4 py-2.5 text-xs font-bold text-[#0B0B0D] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة عمل جديد</span>
          </button>
        }
      />

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="group text-right rounded-2xl border border-white/10 bg-[#121216] hover:border-[#D4AF37]/45 p-5 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-white/55">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold text-white tabular-nums tracking-tight">
                    {card.value}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#D4AF37] group-hover:bg-[#D4AF37]/20 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-white/8 flex items-center justify-between text-xs text-white/50">
                <span>{card.sub}</span>
                <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF37] opacity-70 group-hover:-translate-x-0.5 transition-transform" />
              </div>
            </button>
          );
        })}
      </section>

      {/* Quick Shortcuts */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-white/90">اختصارات سريعة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {quickShortcuts.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="text-right rounded-xl border border-white/10 bg-[#111115] hover:border-[#D4AF37]/40 p-4 transition-colors cursor-pointer"
            >
              <p className="text-sm font-semibold text-[#F3D87A]">{item.label}</p>
              <p className="mt-1 text-xs text-white/50 leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom 2 Columns: Recent Projects + Recent Audit Logs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <h3 className="text-sm font-bold text-white">أحدث الأعمال والمشاريع</h3>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs text-[#D4AF37] hover:underline cursor-pointer"
            >
              إدارة الكل
            </button>
          </div>
          <div className="divide-y divide-white/8">
            {(dashboard?.recentProjects ?? []).length === 0 ? (
              <p className="p-6 text-sm text-white/45 text-center">لا توجد مشاريع مضافة بعد.</p>
            ) : (
              dashboard!.recentProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center gap-3.5 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="h-12 w-16 shrink-0 rounded-lg overflow-hidden bg-[#09090B] border border-white/10">
                    {project.images[0]?.src ? (
                      <img
                        src={project.images[0].src}
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/25">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-white truncate">{project.title}</p>
                    <p className="text-xs text-white/45 truncate mt-0.5">
                      {project.images.length} صورة • {project.visible ? 'ظاهر' : 'مخفي'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Recent Edits / Audit Log */}
        <section className="rounded-2xl border border-white/10 bg-[#121216] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
            <h3 className="text-sm font-bold text-white">آخر التعديلات والنشاطات</h3>
            <button
              type="button"
              onClick={() => onNavigate('account')}
              className="text-xs text-[#D4AF37] hover:underline cursor-pointer"
            >
              سجل التدقيق والاستعادة
            </button>
          </div>
          <div className="divide-y divide-white/8">
            {(dashboard?.recentEdits ?? []).length === 0 ? (
              <p className="p-6 text-sm text-white/45 text-center">
                لم يتم تسجيل تعديلات بعد. كل حفظ يتم توثيقه هنا تلقائياً.
              </p>
            ) : (
              dashboard!.recentEdits.slice(0, 6).map((entry) => (
                <div key={entry.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-white/90 leading-snug">{entry.summary}</p>
                    <p className="text-[11px] text-white/45 mt-1" dir="ltr">
                      {entry.actorEmail}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/45 shrink-0 tabular-nums">
                    <Clock className="w-3 h-3" />
                    {formatArabicDate(entry.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
