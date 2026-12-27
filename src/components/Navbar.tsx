import { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../utils/theme';
import { useSiteContent } from '../context/SiteContentContext';
import { ZawayaLogo } from './ZawayaLogo';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  onNavigateSection,
}: NavbarProps) {
  const { cms, getWhatsAppUrl } = useSiteContent();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const whatsappUrl = getWhatsAppUrl();
  const visibleNavItems = cms.settings.headerNavLinks.filter((item) => item.visible);

  const headerTone: 'auto' | 'light' = isScrolled ? 'auto' : 'light';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isScrolled || mobileOpen
            ? 'bg-white/92 dark:bg-[#0B0B0D]/92 backdrop-blur-xl border-b border-[#C5A059]/22 dark:border-[#D4AF37]/20 shadow-[0_6px_28px_-14px_rgba(17,17,17,0.12)] dark:shadow-none'
            : 'bg-black/28 backdrop-blur-md border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[66px] sm:h-[76px] flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Official Golden ZAWAYA Brand */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            aria-label="زوايا لتصميم وتنفيذ الديكور — الرئيسية"
            className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5A059] rounded-sm shrink-0"
          >
            <ZawayaLogo
              tone={isScrolled || mobileOpen ? 'auto' : headerTone}
              size="md"
              hideSubtext
              showWordmark
            />
          </a>

          {/* Zone 2: Simple Clean Navigation */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-8 lg:gap-10"
          >
            {visibleNavItems.map((item) => {
              const isHash = item.href.startsWith('#');
              const targetSection = isHash ? item.href.slice(1) : item.id;
              return (
                <a
                  key={item.id}
                  href={item.href || `#${item.id}`}
                  target={isHash ? undefined : '_blank'}
                  rel={isHash ? undefined : 'noopener noreferrer'}
                  onClick={(e) => {
                    if (isHash) {
                      e.preventDefault();
                      handleLinkClick(targetSection);
                    }
                  }}
                  className={`relative py-1.5 text-[15px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-[#C5A059] dark:after:bg-[#D4AF37] after:scale-x-0 hover:after:scale-x-100 after:origin-center after:transition-transform after:duration-200 ${
                    isScrolled
                      ? 'text-[#111111]/85 hover:text-[#111111] dark:text-white/85 dark:hover:text-white'
                      : 'text-white/90 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Smooth Light/Dark Mode Toggle + Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'التبديل إلى الوضع الفاتح'
                  : 'التبديل إلى الوضع الداكن'
              }
              aria-pressed={theme === 'dark'}
              className={`inline-flex items-center justify-center gap-2 h-10 px-3 sm:px-3.5 rounded-full border text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${
                isScrolled || mobileOpen
                  ? 'border-[#C5A059]/35 bg-[#FAFAFA] text-[#111111] hover:border-[#C5A059] hover:bg-[#C5A059]/10 dark:border-[#D4AF37]/35 dark:bg-[#16161A] dark:text-white dark:hover:border-[#D4AF37]'
                  : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun
                    className="w-4 h-4 text-[#D4AF37] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">فاتح</span>
                </>
              ) : (
                <>
                  <Moon
                    className="w-4 h-4 text-[#C5A059] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">داكن</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة الجانبية'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A059] ${
                isScrolled || mobileOpen
                  ? 'border-[#C5A059]/30 bg-white text-[#111111] dark:border-[#D4AF37]/30 dark:bg-[#16161A] dark:text-white'
                  : 'border-white/25 bg-white/10 text-white'
              }`}
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Sleek Mobile Side/Slide Drawer (rendered outside header backdrop-filter containing block) */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الرئيسية للجوال"
          className="md:hidden fixed inset-x-0 top-[66px] bottom-0 z-40 bg-[#FAFAFA] dark:bg-[#0B0B0D] border-t border-[#C5A059]/25 dark:border-[#D4AF37]/20 flex flex-col justify-between p-6 overflow-y-auto"
        >
          <nav className="flex flex-col divide-y divide-[#C5A059]/15 dark:divide-white/10">
            {[
              { id: 'hero', label: 'الرئيسية' },
              { id: 'services', label: 'خدماتنا الرئيسية' },
              { id: 'sectors', label: 'حلول إبداعية بلا حدود' },
              { id: 'reviews', label: 'آراء وتقييمات عملائنا' },
              { id: 'about', label: 'من نحن' },
              { id: 'contact', label: 'اتصل بنا' },
            ].map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="w-full text-start py-4 text-lg font-medium text-[#111111] dark:text-white hover:text-[#C5A059] dark:hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-[#C5A059]/20 dark:border-white/10 space-y-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center py-3.5 px-5 rounded-xl bg-[#C5A059] hover:bg-[#B58F46] dark:bg-[#D4AF37] dark:hover:bg-[#E2BF4C] text-[#111111] font-semibold text-sm transition-colors"
            >
              تواصل مباشر عبر واتساب
            </a>
            <p className="text-center text-xs text-[#57534E] dark:text-white/60">
              صنعاء، الجمهورية اليمنية — متاحون 24 ساعة
            </p>
          </div>
        </div>
      )}
    </>
  );
}
