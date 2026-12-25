import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { SITE_CONFIG } from './data/siteConfig';
import type { PortfolioProject } from './data/projects';
import { TRANSLATIONS } from './data/translations';
import { isSaveDataEnabled } from './utils/media';
import { buildWhatsAppUrl } from './utils/consultation';
import type { SectorDefinition } from './utils/sectorProjects';
import {
  applyThemeToDocument,
  getNextTheme,
  readStoredTheme,
  type ThemeMode,
} from './utils/theme';
import { VideoWaterfallProvider } from './context/VideoWaterfallContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesShowcaseSection } from './components/ServicesShowcaseSection';
import { SectorsSection } from './components/SectorsSection';
import { ClientJourneySection } from './components/ClientJourneySection';
import { ReviewsSection } from './components/ReviewsSection';
import { BeyondImaginationSection } from './components/BeyondImaginationSection';
import { StatsSection } from './components/StatsSection';
import { ClientsMarqueeSection } from './components/ClientsMarqueeSection';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ReviewPromptBanner } from './components/ReviewPromptBanner';
import { SectorGalleryModal } from './components/SectorGalleryModal';

const loadPortfolioLightbox = () =>
  import('./components/PortfolioLightbox').then((m) => ({
    default: m.PortfolioLightbox,
  }));

const PortfolioLightbox = lazy(loadPortfolioLightbox);

export default function App() {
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
    document.title = 'ZAWAYA | زوايا لتصميم وتنفيذ الديكور — اليمن';
  }, []);

  // Pre-warm lazy lightbox & lightweight AVIF video posters during browser idle time
  useEffect(() => {
    const warm = () => {
      void loadPortfolioLightbox();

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

  const handleInquireSimilarProject = useCallback((project: PortfolioProject) => {
    const url = buildWhatsAppUrl(
      `مرحباً زوايا، أرغب في الاستفسار عن مشروع مشابه لـ: ${project.title.ar}`
    );
    window.location.assign(url);
  }, []);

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
          {/* 2. Full-Width Panoramic Hero Visual */}
          <HeroSection
            onScrollToServices={() => handleNavigateSection('services')}
          />

          {/* 3. 5 Large Stacked Visual Cards — Main Services */}
          <ServicesShowcaseSection />

          {/* 4. "حلول إبداعية بلا حدود" — 6 Sectors Cards */}
          <SectorsSection onSelectSector={setActiveSector} />

          {/* 4A. "رحلة العميل في زوايا" — Architectural 4-Step Client Journey Timeline */}
          <ClientJourneySection />

          {/* 4B. Persistent Customer Reviews & Ratings */}
          <ReviewsSection focusFormSignal={reviewFocusSignal} />

          {/* 5. Cinematic Parallax Section — "زوايا إبداع يتجدد" */}
          <BeyondImaginationSection />

          {/* 6. Animated Luxury Counters (Stats) */}
          <StatsSection />

          {/* 7A. Smooth Infinite Clients Marquee */}
          <ClientsMarqueeSection />
        </main>

        {/* 7B. Clean Footer (Sana'a, Yemen Branch + Golden Logo) */}
        <Footer onNavigateSection={handleNavigateSection} />

        {/* Smart Floating Welcome Banner (1.5s delay, opposite WhatsApp FAB) */}
        <ReviewPromptBanner onRateNow={handleRateNow} />

        {/* Floating WhatsApp Button */}
        <FloatingWhatsApp />

        {/* Interactive Sector Gallery Modal */}
        <SectorGalleryModal
          sector={activeSector}
          onClose={() => setActiveSector(null)}
          onOpenProjectLightbox={(project) => setLightboxProject(project)}
        />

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
