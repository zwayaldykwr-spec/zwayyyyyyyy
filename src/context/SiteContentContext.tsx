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
import { resolveSupabaseClientConfig } from '../utils/reviewsClient';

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

async function fetchCmsFromSupabaseDirect(): Promise<CmsSiteData | null> {
  const viteEnv =
    typeof import.meta !== 'undefined' &&
    typeof (import.meta as { env?: Record<string, string | undefined> }).env === 'object'
      ? (import.meta as { env?: Record<string, string | undefined> }).env
      : undefined;
  const { baseUrl, apiKey } = resolveSupabaseClientConfig(viteEnv);
  if (!baseUrl || !apiKey) return null;

  try {
    const res = await fetch(
      `${baseUrl}/rest/v1/cms_store?id=eq.main&select=payload,updated_at&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ payload?: CmsSiteData }>;
    const payload = rows?.[0]?.payload;
    if (payload && typeof payload === 'object' && Array.isArray(payload.sections)) {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [cms, setCms] = useState<CmsSiteData>(DEFAULT_CMS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [reviewsVersion, setReviewsVersion] = useState(0);
  const [serverBackendActive, setServerBackendActive] = useState(false);

  const fetchLatestCms = useCallback(async () => {
    try {
      // 1. Try local Node.js backend API first (returns JSON when running server.ts)
      let loaded = false;
      try {
        const response = await fetch('/api/cms/public', {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
          const payload = (await response.json()) as { cms?: CmsSiteData };
          if (payload.cms && typeof payload.cms === 'object') {
            setCms(payload.cms);
            setServerBackendActive(true);
            loaded = true;
          }
        }
      } catch {
        // Fall through to Supabase direct read
      }

      // 2. Static hosts (Netlify): read directly from RLS-protected Supabase `public.cms_store`
      if (!loaded) {
        const supabaseCms = await fetchCmsFromSupabaseDirect();
        if (supabaseCms) {
          setCms(supabaseCms);
        }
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

  // Live updates via Server-Sent Events (/api/cms/events) when Node.js server is active, plus BroadcastChannel + tab focus
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let eventSource: EventSource | null = null;
    let channel: BroadcastChannel | null = null;

    if (serverBackendActive && typeof EventSource !== 'undefined') {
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
        eventSource.onerror = () => {
          eventSource?.close();
          eventSource = null;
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

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void fetchLatestCms();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      eventSource?.close();
      channel?.close();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [fetchLatestCms, serverBackendActive]);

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
