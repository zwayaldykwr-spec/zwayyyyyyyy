import { useState, type ReactNode } from 'react';
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Handshake,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquareQuote,
  Phone,
  RefreshCw,
  Settings,
  ShieldCheck,
  Star,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { AdminUserProfile } from '../types/cms';

export type AdminSectionId =
  | 'overview'
  | 'pages'
  | 'content'
  | 'media'
  | 'services'
  | 'projects'
  | 'partners'
  | 'ratings'
  | 'testimonials'
  | 'gallery'
  | 'contact'
  | 'settings'
  | 'account';

interface SidebarNavItem {
  id: AdminSectionId;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: readonly SidebarNavItem[] = [
  { id: 'overview', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'pages', label: 'إدارة صفحات الموقع', icon: LayoutTemplate },
  { id: 'content', label: 'إدارة النصوص والمحتوى', icon: FileText },
  { id: 'media', label: 'إدارة الصور والشعارات', icon: ImageIcon },
  { id: 'services', label: 'إدارة الخدمات', icon: Briefcase },
  { id: 'projects', label: 'إدارة الأعمال والمشاريع', icon: FolderKanban },
  { id: 'partners', label: 'إدارة شركاء النجاح', icon: Handshake },
  { id: 'ratings', label: 'إدارة تقييمات العملاء', icon: Star },
  { id: 'testimonials', label: 'إدارة آراء العملاء', icon: MessageSquareQuote },
  { id: 'gallery', label: 'إدارة المعرض والصور', icon: Images },
  { id: 'contact', label: 'إدارة معلومات التواصل', icon: Phone },
  { id: 'settings', label: 'إعدادات الموقع', icon: Settings },
  { id: 'account', label: 'إعدادات الحساب وتسجيل الدخول', icon: ShieldCheck },
] as const;

interface AdminShellProps {
  activeSection: AdminSectionId;
  onSelectSection: (section: AdminSectionId) => void;
  user: AdminUserProfile;
  refreshing: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AdminShell({
  activeSection,
  onSelectSection,
  user,
  refreshing,
  onRefresh,
  onLogout,
  children,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeNav =
    ADMIN_NAV_ITEMS.find((item) => item.id === activeSection) ?? ADMIN_NAV_ITEMS[0];

  const handleNavClick = (id: AdminSectionId) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full bg-[#0E0E12] border-l border-white/10">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16161C] border border-[#D4AF37]/30">
            <img
              src="/assets/logo/zawaya-gold.webp"
              alt="زوايا"
              className="w-6 h-6 object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">لوحة تحكم زوايا</p>
            <p className="text-[10px] tracking-[0.18em] text-[#D4AF37] uppercase">
              ZAWAYA CMS
            </p>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="إغلاق القائمة الجانبية"
            className="rounded-lg p-1.5 text-white/55 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links (13 Sections + Logout = Exact 14 Sidebar Items) */}
      <nav aria-label="قائمة لوحة التحكم" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-right text-[13px] font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-[#D4AF37]/15 text-[#F3D87A] border border-[#D4AF37]/40'
                  : 'text-white/70 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[#D4AF37]' : 'text-white/45'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Item 14: Sign Out */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onLogout();
          }}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-right text-[13px] font-medium text-red-300 hover:bg-red-500/12 border border-transparent hover:border-red-500/25 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0 text-red-400" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen w-full bg-[#09090B] text-white flex">
      {/* Desktop Fixed Right Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/75 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-[280px] max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#0B0B0E]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة الجانبية"
              className="lg:hidden rounded-xl border border-white/10 bg-[#141419] p-2 text-white/80 hover:text-white cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-white truncate">
                {activeNav.label}
              </h1>
              <p className="hidden sm:block text-[11px] text-white/45 truncate" dir="ltr">
                {user.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              title="تحديث البيانات من الخادم"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#141419] hover:border-[#D4AF37]/40 px-3 py-2 text-xs text-white/80 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 px-3.5 py-2 text-xs font-semibold text-[#F3D87A] transition-colors"
            >
              <span>معاينة الموقع</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* Workspace Container */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
