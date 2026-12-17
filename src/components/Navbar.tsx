import { useEffect, useState } from 'react';
import { Globe, Menu, X } from 'lucide-react';
import type { Language } from '../data/siteConfig';
import type { SiteCopy } from '../data/translations';
import { ZawayaLogo } from './ZawayaLogo';

interface NavbarProps {
  lang: Language;
  copy: SiteCopy['nav'];
  activeView: 'home' | 'portfolio';
  onToggleLanguage: () => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenPortfolioPage: () => void;
}

export function Navbar({
  lang,
  copy,
  activeView,
  onToggleLanguage,
  onNavigateHome,
  onOpenPortfolioPage,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isSolid = scrolled || activeView === 'portfolio' || mobileOpen;

  const navLinks: Array<{ id: string; label: string; isPortfolioPage?: boolean }> = [
    { id: 'hero', label: copy.home },
    { id: 'about', label: copy.about },
    { id: 'services', label: copy.services },
    { id: 'portfolio', label: copy.portfolio },
    { id: 'why-zawaya', label: copy.why },
    { id: 'process', label: copy.process },
    { id: 'contact', label: copy.contact },
  ];

  const handleLinkClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateHome(sectionId);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isSolid
          ? 'bg-[#F8F7F3]/95 backdrop-blur-md border-b border-[#202A29]/10 text-[#292B29] shadow-[0_6px_24px_-16px_rgba(32,42,41,0.18)]'
          : 'bg-gradient-to-b from-[#18201F]/80 via-[#18201F]/40 to-transparent text-white'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
        {/* Brand Zone */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('hero');
          }}
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A72] rounded"
          aria-label="ZAWAYA | زوايا"
        >
          <ZawayaLogo variant={isSolid ? 'dark' : 'light'} size="md" hideSubtext />
        </a>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary Navigation'}
          className="hidden xl:flex items-center gap-6"
        >
          {navLinks.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-[1.5px] after:bg-[#B49A72] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-200 ${
                isSolid
                  ? 'text-[#292B29]/85 hover:text-[#202A29]'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions Zone */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B49A72] ${
              isSolid
                ? 'text-[#202A29] border border-[#202A29]/20 hover:bg-[#EAE4D9]/70'
                : 'text-white border border-white/25 hover:bg-white/10'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.switchLangLabel}</span>
          </button>

          <a
            href="#consultation"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('consultation');
            }}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs sm:text-sm font-medium rounded-sm transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A72] ${
              isSolid
                ? 'bg-[#202A29] text-[#F8F7F3] hover:bg-[#2c3a38]'
                : 'bg-[#B49A72] text-[#18201F] hover:bg-[#c5ac84]'
            }`}
          >
            {copy.consultCta}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
            className={`xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm transition-colors cursor-pointer ${
              isSolid
                ? 'text-[#202A29] hover:bg-[#EAE4D9]'
                : 'text-white hover:bg-white/10'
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

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#F8F7F3] border-b border-[#202A29]/12 px-6 py-6 shadow-lg">
          <nav
            aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile Navigation'}
            className="flex flex-col gap-1"
          >
            {navLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className="py-3 px-2 text-base font-medium text-[#292B29] hover:text-[#202A29] border-b border-[#202A29]/8 transition-colors"
              >
                {item.label}
              </a>
            ))}

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPortfolioPage();
              }}
              className="py-3 px-2 text-start text-base font-medium text-[#B49A72] hover:text-[#202A29] border-b border-[#202A29]/8 transition-colors cursor-pointer"
            >
              {lang === 'ar' ? 'جميع أعمالنا' : 'All Projects Archive'}
            </button>

            <a
              href="#consultation"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('consultation');
              }}
              className="mt-4 inline-flex items-center justify-center px-5 py-3.5 text-sm font-semibold bg-[#202A29] text-[#F8F7F3] rounded-sm hover:bg-[#2c3a38] transition-colors"
            >
              {copy.consultCta}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
