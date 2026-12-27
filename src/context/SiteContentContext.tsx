import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createDefaultCmsState } from '../data/defaultCmsState';
import type { CmsSiteData } from '../types/cms';
import { buildWhatsAppUrl } from '../utils/consultation';

interface SiteContentContextValue {
  cms: CmsSiteData;
  isLoaded: boolean;
  reviewsVersion: number;
  refreshCms: () => Promise<void>;
  getWhatsAppUrl: (customMessage?: string) => string;
}

const DEFAULT_CMS = createDefaultCmsState();

const SiteContentContext = createContext<SiteContentContextValue>({
  cms: DEFAULT_CMS,
  isLoaded: false,
  reviewsVersion: 0,
  refreshCms: async () => undefined,
  getWhatsAppUrl: (customMessage?: string) =>
    buildWhatsAppUrl(
      customMessage ?? DEFAULT_CMS.contact.whatsappMessageAr,
      `https://wa.me/${DEFAULT_CMS.contact.whatsappNumber}`
    ),
});

export function notifyLiveCmsBroadcast(topic: 'cms' | 'reviews' = 'cms'): void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const channel = new BroadcastChannel('zawaya-cms-live');
    channel.postMessage({ topic, at: Date.now() });
    channel.close();
  } catch {
    // Ignore unsupported BroadcastChannel environments
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [cms, setCms] = useState<CmsSiteData>(DEFAULT_CMS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [reviewsVersion, setReviewsVersion] = useState(0);

  const fetchLatestCms = useCallback(async () => {
    try {
      const response = await fetch('/api/cms/public', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) return;
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const payload = (await response.json()) as { cms?: CmsSiteData };
      if (payload.cms && typeof payload.cms === 'object') {
        setCms(payload.cms);
      }
    } catch {
      // Keep default state cleanly on static/offline hosts
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void fetchLatestCms();
  }, [fetchLatestCms]);

  // Live updates via Server-Sent Events (/api/cms/events) + BroadcastChannel
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let eventSource: EventSource | null = null;
    let channel: BroadcastChannel | null = null;

    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource('/api/cms/events');
        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as { topic?: string };
            if (data.topic === 'cms') {
              void fetchLatestCms();
            } else if (data.topic === 'reviews') {
              setReviewsVersion((v) => v + 1);
            }
          } catch {
            // Ignore malformed SSE heartbeats
          }
        };
      } catch {
        // Ignore if SSE unavailable
      }
    }

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel('zawaya-cms-live');
        channel.onmessage = (event) => {
          const topic = (event.data as { topic?: string } | null)?.topic;
          if (topic === 'reviews') {
            setReviewsVersion((v) => v + 1);
          } else {
            void fetchLatestCms();
          }
        };
      } catch {
        // Ignore
      }
    }

    return () => {
      eventSource?.close();
      channel?.close();
    };
  }, [fetchLatestCms]);

  // Sync SEO title, description, and favicon dynamically on the public website
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (cms.settings.seoTitle) {
      document.title = cms.settings.seoTitle;
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && cms.settings.seoDescription) {
      metaDesc.setAttribute('content', cms.settings.seoDescription);
    }
    const faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (faviconLink && cms.settings.faviconSrc) {
      faviconLink.href = cms.settings.faviconSrc;
    }
  }, [cms.settings.seoTitle, cms.settings.seoDescription, cms.settings.faviconSrc]);

  const getWhatsAppUrl = useCallback(
    (customMessage?: string) => {
      const number = cms.contact.whatsappNumber || DEFAULT_CMS.contact.whatsappNumber;
      const msg = customMessage ?? cms.contact.whatsappMessageAr;
      return buildWhatsAppUrl(msg, `https://wa.me/${number}`);
    },
    [cms.contact.whatsappNumber, cms.contact.whatsappMessageAr]
  );

  const value = useMemo<SiteContentContextValue>(
    () => ({
      cms,
      isLoaded,
      reviewsVersion,
      refreshCms: fetchLatestCms,
      getWhatsAppUrl,
    }),
    [cms, isLoaded, reviewsVersion, fetchLatestCms, getWhatsAppUrl]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
