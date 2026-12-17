import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { SITE_CONFIG, type Language } from './data/siteConfig';
import type { PortfolioProject } from './data/projects';
import { TRANSLATIONS } from './data/translations';
import { isSaveDataEnabled } from './utils/media';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { StatsSection } from './components/StatsSection';
import { PortfolioSection } from './components/PortfolioSection';
import { WhyZawayaSection } from './components/WhyZawayaSection';
import { ProcessSection } from './components/ProcessSection';
import { ConsultationSection } from './components/ConsultationSection';
import { ContactSection } from './components/ContactSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { ZawayaAssistant } from './components/ZawayaAssistant';
import { VideoWaterfallProvider } from './context/VideoWaterfallContext';

const loadPortfolioLightbox = () =>
  import('./components/PortfolioLightbox').then((m) => ({
    default: m.PortfolioLightbox,
  }));
const loadAllProjectsPage = () =>
  import('./components/AllProjectsPage').then((m) => ({
    default: m.AllProjectsPage,
  }));

const PortfolioLightbox = lazy(loadPortfolioLightbox);
const AllProjectsPage = lazy(loadAllProjectsPage);

type ActiveView = 'home' | 'portfolio';

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'ar';
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  if (urlLang === 'en' || urlLang === 'ar') return urlLang;
  try {
    const stored = window.localStorage.getItem('zawaya_lang');
    if (stored === 'en' || stored === 'ar') return stored;
  } catch {
    // Storage unavailable
  }
  return 'ar';
}

function readInitialView(): ActiveView {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'portfolio' ? 'portfolio' : 'home';
}

export default function App() {
  const [lang, setLang] = useState<Language>(readInitialLanguage);
  const [activeView, setActiveView] = useState<ActiveView>(readInitialView);
  const [lightboxProject, setLightboxProject] =
    useState<PortfolioProject | null>(null);
  const [prefilledService, setPrefilledService] = useState<string>('');
  const [prefilledNote, setPrefilledNote] = useState<string>('');

  const copy = TRANSLATIONS[lang];

  // Keep <html lang dir>, <title>, meta description, canonical & hreflang in sync
  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';

    document.title =
      activeView === 'portfolio'
        ? copy.meta.portfolioTitle
        : copy.meta.homeTitle;

    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', copy.meta.description);
    }

    // Update dynamic canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const viewParam = activeView === 'portfolio' ? 'view=portfolio&' : '';
    canonical.setAttribute('href', `${baseUrl}?${viewParam}lang=${lang}`);

    const alternates: Array<{ hreflang: string; href: string }> = [
      { hreflang: 'ar', href: `${baseUrl}?${viewParam}lang=ar` },
      { hreflang: 'en', href: `${baseUrl}?${viewParam}lang=en` },
      { hreflang: 'x-default', href: `${baseUrl}?${viewParam}lang=ar` },
    ];
    for (const alt of alternates) {
      let linkEl = document.querySelector(
        `link[rel="alternate"][hreflang="${alt.hreflang}"]`
      );
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.setAttribute('rel', 'alternate');
        linkEl.setAttribute('hreflang', alt.hreflang);
        document.head.appendChild(linkEl);
      }
      linkEl.setAttribute('href', alt.href);
    }

    try {
      window.localStorage.setItem('zawaya_lang', lang);
    } catch {
      // Storage unavailable
    }
  }, [lang, activeView, copy.meta]);

  // Sync browser back/forward history
  useEffect(() => {
    const handlePopState = () => {
      setActiveView(readInitialView());
      const params = new URLSearchParams(window.location.search);
      const nextLang = params.get('lang');
      if (nextLang === 'ar' || nextLang === 'en') {
        setLang(nextLang);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Pre-warm lazy chunks and lightweight AVIF posters silently during browser idle time
  useEffect(() => {
    const warm = () => {
      void loadPortfolioLightbox();
      void loadAllProjectsPage();

      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean };
      };
      if (isSaveDataEnabled(nav.connection)) return;

      const posterUrls = [
        SITE_CONFIG.videos.aboutMain.posterAvif,
        SITE_CONFIG.videos.architecture.posterAvif,
        SITE_CONFIG.videos.interior.posterAvif,
        SITE_CONFIG.videos.commercial.posterAvif,
        SITE_CONFIG.videos.execution.posterAvif,
      ].filter((u): u is string => Boolean(u));

      for (const url of posterUrls) {
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      }
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(warm, { timeout: 2200 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = globalThis.setTimeout(warm, 1400);
    return () => globalThis.clearTimeout(timer);
  }, []);

  const syncUrl = useCallback((nextView: ActiveView, nextLang: Language) => {
    const params = new URLSearchParams();
    if (nextView === 'portfolio') params.set('view', 'portfolio');
    params.set('lang', nextLang);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({}, '', nextUrl);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (activeView !== 'home') {
        setActiveView('home');
        syncUrl('home', lang);
        setTimeout(() => {
          if (sectionId && sectionId !== 'hero') {
            scrollToSection(sectionId);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 60);
      } else if (sectionId && sectionId !== 'hero') {
        scrollToSection(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [activeView, lang, scrollToSection, syncUrl]
  );

  const handleOpenPortfolioPage = useCallback(() => {
    setActiveView('portfolio');
    syncUrl('portfolio', lang);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [lang, syncUrl]);

  const handleToggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next: Language = prev === 'ar' ? 'en' : 'ar';
      syncUrl(activeView, next);
      return next;
    });
  }, [activeView, syncUrl]);

  const handleSelectServiceForConsultation = useCallback(
    (serviceKey: string) => {
      setPrefilledService(serviceKey);
      setPrefilledNote('');
      handleNavigateHome('consultation');
    },
    [handleNavigateHome]
  );

  const handleInquireSimilarProject = useCallback(
    (project: PortfolioProject) => {
      const note =
        lang === 'ar'
          ? `أرغب في الاستفسار عن مشروع مشابه لـ: ${project.title.ar}`
          : `I would like to inquire about a project similar to: ${project.title.en}`;
      setLightboxProject(null);
      setPrefilledNote(note);
      handleNavigateHome('consultation');
    },
    [lang, handleNavigateHome]
  );

  return (
    <VideoWaterfallProvider>
      <div className="min-h-screen bg-[#F8F7F3] text-[#292B29] flex flex-col">
        <Navbar
          lang={lang}
          copy={copy.nav}
          activeView={activeView}
          onToggleLanguage={handleToggleLanguage}
          onNavigateHome={handleNavigateHome}
          onOpenPortfolioPage={handleOpenPortfolioPage}
        />

        {activeView === 'portfolio' ? (
          <Suspense fallback={<main className="min-h-screen bg-[#F8F7F3]" />}>
            <AllProjectsPage
              lang={lang}
              copy={copy.portfolio}
              onBackHome={() => handleNavigateHome('portfolio')}
              onOpenLightbox={setLightboxProject}
            />
          </Suspense>
        ) : (
          <main className="flex-1">
            <HeroSection
              lang={lang}
              copy={copy.hero}
              onExploreWork={() => scrollToSection('portfolio')}
              onRequestConsultation={() => scrollToSection('consultation')}
              onScrollDown={() => scrollToSection('about')}
            />

            <AboutSection lang={lang} copy={copy.about} />

            <ServicesSection
              lang={lang}
              copy={copy.services}
              onSelectServiceForConsultation={handleSelectServiceForConsultation}
            />

            <StatsSection lang={lang} copy={copy.stats} />

            <PortfolioSection
              lang={lang}
              copy={copy.portfolio}
              onOpenLightbox={setLightboxProject}
              onOpenAllProjects={handleOpenPortfolioPage}
            />

            <WhyZawayaSection copy={copy.why} />

            <ProcessSection copy={copy.process} />

            <ConsultationSection
              lang={lang}
              copy={copy.consultation}
              prefilledService={prefilledService}
              prefilledNote={prefilledNote}
            />

            <ContactSection lang={lang} copy={copy.contact} />

            <FaqSection lang={lang} copy={copy.faq} />
          </main>
        )}

        <Footer
          lang={lang}
          copy={copy.footer}
          navCopy={copy.nav}
          onNavigateHome={handleNavigateHome}
          onOpenPortfolioPage={handleOpenPortfolioPage}
        />

        {lightboxProject && (
          <Suspense fallback={null}>
            <PortfolioLightbox
              project={lightboxProject}
              lang={lang}
              copy={copy.portfolio.lightbox}
              onClose={() => setLightboxProject(null)}
              onInquireSimilar={handleInquireSimilarProject}
            />
          </Suspense>
        )}

        <ZawayaAssistant
          lang={lang}
          copy={copy.assistant}
          whatsappCopy={copy.floatingWhatsapp}
        />
      </div>
    </VideoWaterfallProvider>
  );
}
