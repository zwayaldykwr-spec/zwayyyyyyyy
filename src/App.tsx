import { Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from 'react';
import type { PortfolioProject } from './data/projects';
import { TRANSLATIONS } from './data/translations';
import { isSaveDataEnabled } from './utils/media';
import type { SectorDefinition } from './utils/sectorProjects';
import {
  applyThemeToDocument,
  getNextTheme,
  readStoredTheme,
  type ThemeMode,
} from './utils/theme';
import type { SectionKey } from './types/cms';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import { VideoWaterfallProvider } from './context/VideoWaterfallContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesShowcaseSection } from './components/ServicesShowcaseSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ReviewPromptBanner } from './components/ReviewPromptBanner';

const loadSectorsSection = () =>
  import('./components/SectorsSection').then((m) => ({
    default: m.SectorsSection,
  }));
const loadClientJourneySection = () =>
  import('./components/ClientJourneySection').then((m) => ({
    default: m.ClientJourneySection,
  }));
const loadReviewsSection = () =>
  import('./components/ReviewsSection').then((m) => ({
    default: m.ReviewsSection,
  }));
const loadTestimonialsSection = () =>
  import('./components/TestimonialsSection').then((m) => ({
    default: m.TestimonialsSection,
  }));
const loadBeyondImaginationSection = () =>
  import('./components/BeyondImaginationSection').then((m) => ({
    default: m.BeyondImaginationSection,
  }));
const loadStatsSection = () =>
  import('./components/StatsSection').then((m) => ({
    default: m.StatsSection,
  }));
const loadClientsMarqueeSection = () =>
  import('./components/ClientsMarqueeSection').then((m) => ({
    default: m.ClientsMarqueeSection,
  }));
const loadFooter = () =>
  import('./components/Footer').then((m) => ({
    default: m.Footer,
  }));
const loadSectorGalleryModal = () =>
  import('./components/SectorGalleryModal').then((m) => ({
    default: m.SectorGalleryModal,
  }));
const loadPortfolioLightbox = () =>
  import('./components/PortfolioLightbox').then((m) => ({
    default: m.PortfolioLightbox,
  }));

const SectorsSection = lazy(loadSectorsSection);
const ClientJourneySection = lazy(loadClientJourneySection);
const ReviewsSection = lazy(loadReviewsSection);
const TestimonialsSection = lazy(loadTestimonialsSection);
const BeyondImaginationSection = lazy(loadBeyondImaginationSection);
const StatsSection = lazy(loadStatsSection);
const ClientsMarqueeSection = lazy(loadClientsMarqueeSection);
const Footer = lazy(loadFooter);
const SectorGalleryModal = lazy(loadSectorGalleryModal);
const PortfolioLightbox = lazy(loadPortfolioLightbox);
const AdminApp = lazy(() =>
  import('./admin/AdminApp').then((m) => ({ default: m.AdminApp }))
);

function SectionPlaceholder({ className }: { className: string }) {
  return <div aria-hidden="true" className={`w-full ${className}`} />;
}

function isAdminPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/admin' || normalized.startsWith('/admin/');
}

function PublicSite() {
  const { cms, getWhatsAppUrl } = useSiteContent();
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [activeSector, setActiveSector] = useState<SectorDefinition | null>(null);
  const [lightboxProject, setLightboxProject] =
    useState<PortfolioProject | null>(null);
  const [reviewFocusSignal, setReviewFocusSignal] = useState(0);

  // Keep HTML theme class, meta theme-color, and localStorage synced
  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Keep RTL Arabic document metadata synced
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    if (!cms.settings.seoTitle) {
      document.title = 'ZAWAYA | زوايا لتصميم وتنفيذ الديكور — اليمن';
    }
  }, [cms.settings.seoTitle]);

  // Pre-warm lazy below-the-fold chunks during browser idle time for instant scrolling
  useEffect(() => {
    const warm = () => {
      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean };
      };
      if (isSaveDataEnabled(nav.connection)) return;

      void loadSectorsSection();
      void loadClientJourneySection();
      void loadReviewsSection();
      void loadTestimonialsSection();
      void loadBeyondImaginationSection();
      void loadStatsSection();
      void loadClientsMarqueeSection();
      void loadFooter();
      void loadSectorGalleryModal();
      void loadPortfolioLightbox();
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

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => getNextTheme(prev));
  }, []);

  const handleNavigateSection = useCallback((sectionId: string) => {
    if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleRateNow = useCallback(() => {
    setReviewFocusSignal((prev) => prev + 1);
  }, []);

  const handleInquireSimilarProject = useCallback(
    (project: PortfolioProject) => {
      const url = getWhatsAppUrl(
        `مرحباً زوايا، أرغب في الاستفسار عن مشروع مشابه لـ: ${project.title.ar}`
      );
      window.location.assign(url);
    },
    [getWhatsAppUrl]
  );

  const orderedVisibleSections = [...cms.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const renderSection = (key: SectionKey): ReactNode => {
    switch (key) {
      case 'hero':
        return (
          <HeroSection
            key="hero"
            onScrollToServices={() => handleNavigateSection('services')}
          />
        );
      case 'services':
        return <ServicesShowcaseSection key="services" />;
      case 'sectors':
        return (
          <Suspense key="sectors" fallback={<SectionPlaceholder className="min-h-[420px]" />}>
            <SectorsSection onSelectSector={setActiveSector} />
          </Suspense>
        );
      case 'journey':
        return (
          <Suspense key="journey" fallback={<SectionPlaceholder className="min-h-[420px]" />}>
            <ClientJourneySection />
          </Suspense>
        );
      case 'reviews':
        return (
          <Suspense key="reviews" fallback={<SectionPlaceholder className="min-h-[420px]" />}>
            <ReviewsSection focusFormSignal={reviewFocusSignal} />
          </Suspense>
        );
      case 'testimonials':
        return (
          <Suspense key="testimonials" fallback={<SectionPlaceholder className="min-h-[260px]" />}>
            <TestimonialsSection />
          </Suspense>
        );
      case 'beyond':
        return (
          <Suspense key="beyond" fallback={<SectionPlaceholder className="min-h-[520px]" />}>
            <BeyondImaginationSection />
          </Suspense>
        );
      case 'stats':
        return (
          <Suspense key="stats" fallback={<SectionPlaceholder className="min-h-[240px]" />}>
            <StatsSection />
          </Suspense>
        );
      case 'clients':
        return (
          <Suspense key="clients" fallback={<SectionPlaceholder className="min-h-[220px]" />}>
            <ClientsMarqueeSection />
          </Suspense>
        );
      default:
        return null;
    }
  };

  return (
    <VideoWaterfallProvider>
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0D] text-[#111111] dark:text-white flex flex-col transition-colors duration-300">
        {/* 1. Sticky Glass Header */}
        <Navbar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onNavigateSection={handleNavigateSection}
        />

        <main className="flex-1">
          {orderedVisibleSections.map((section) => renderSection(section.key))}
        </main>

        {/* 7B. Clean Footer (Sana'a, Yemen Branch + Golden Logo) */}
        <Suspense fallback={<SectionPlaceholder className="min-h-[340px]" />}>
          <Footer onNavigateSection={handleNavigateSection} />
        </Suspense>

        {/* Smart Floating Welcome Banner (1.5s delay, opposite WhatsApp FAB) */}
        <ReviewPromptBanner onRateNow={handleRateNow} />

        {/* Floating WhatsApp Button */}
        <FloatingWhatsApp />

        {/* Interactive Sector Gallery Modal */}
        {activeSector && (
          <Suspense fallback={null}>
            <SectorGalleryModal
              sector={activeSector}
              onClose={() => setActiveSector(null)}
              onOpenProjectLightbox={(project) => setLightboxProject(project)}
            />
          </Suspense>
        )}

        {/* High-Res Project Image Lightbox */}
        {lightboxProject && (
          <Suspense fallback={null}>
            <PortfolioLightbox
              project={lightboxProject}
              lang="ar"
              copy={TRANSLATIONS.ar.portfolio.lightbox}
              onClose={() => setLightboxProject(null)}
              onInquireSimilar={handleInquireSimilarProject}
            />
          </Suspense>
        )}
      </div>
    </VideoWaterfallProvider>
  );
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (isAdminPath(pathname)) {
    return (
      <Suspense
        fallback={
          <div
            dir="rtl"
            className="min-h-screen bg-[#0B0B0D] text-white flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-[#D4AF37]/30 border-t-[#D4AF37] animate-spin" />
              <p className="text-sm text-white/75">جاري تحميل لوحة تحكم زوايا...</p>
            </div>
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    );
  }

  return (
    <SiteContentProvider>
      <PublicSite />
    </SiteContentProvider>
  );
}
