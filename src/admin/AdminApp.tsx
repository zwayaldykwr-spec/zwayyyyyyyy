import { useCallback, useEffect, useState } from 'react';
import type {
  AdminUserProfile,
  AuditLogEntry,
  CmsReviewItem,
  CmsSiteData,
  MediaLibraryItem,
} from '../types/cms';
import { notifyLiveCmsBroadcast } from '../context/SiteContentContext';
import { adminApi, AdminApiError, type DashboardSummaryResponse } from './api';
import { AdminLogin } from './AdminLogin';
import { AdminShell, type AdminSectionId } from './AdminShell';
import { ToastStack, type ToastItem } from './components/AdminUi';
import { OverviewView } from './views/OverviewView';
import { PagesManagerView } from './views/PagesManagerView';
import { ContentTextsView } from './views/ContentTextsView';
import { MediaLibraryView } from './views/MediaLibraryView';
import { ServicesView } from './views/ServicesView';
import { ProjectsView } from './views/ProjectsView';
import { PartnersView } from './views/PartnersView';
import { RatingsView } from './views/RatingsView';
import { TestimonialsView } from './views/TestimonialsView';
import { GalleryView } from './views/GalleryView';
import { ContactView } from './views/ContactView';
import { SiteSettingsView } from './views/SiteSettingsView';
import { AccountSecurityView } from './views/AccountSecurityView';

export function AdminApp() {
  const [authLoading, setAuthLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authBackendError, setAuthBackendError] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUserProfile | null>(null);

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardSummaryResponse | null>(null);
  const [cms, setCms] = useState<CmsSiteData | null>(null);
  const [reviews, setReviews] = useState<CmsReviewItem[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaLibraryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.title = 'لوحة التحكم | زوايا لتصميم وتنفيذ الديكور';
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  const notify = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAllAdminData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [dashRes, cmsRes, revRes, medRes, audRes] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getCms(),
        adminApi.getReviews(),
        adminApi.getMedia(),
        adminApi.getAuditLogs(),
      ]);
      setDashboard(dashRes);
      setCms(cmsRes.cms);
      setReviews(revRes.reviews);
      setMediaItems(medRes.items);
      setAuditLogs(audRes.logs);
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 401) {
        setUser(null);
      } else {
        notify(
          'error',
          err instanceof AdminApiError ? err.message : 'تعذر تحميل بيانات لوحة التحكم.'
        );
      }
    } finally {
      setRefreshing(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    adminApi
      .getAuthStatus()
      .then((status) => {
        if (!active) return;
        setAuthBackendError(null);
        setConfigured(Boolean(status.configured));
        setUser(status.authenticated ? status.user : null);
      })
      .catch((err) => {
        if (!active) return;
        setConfigured(true);
        setUser(null);
        setAuthBackendError(
          err instanceof AdminApiError
            ? err.message
            : 'تعذر الاتصال بخادم لوحة التحكم. تأكد من تشغيل الخادم الخلفي.'
        );
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      void loadAllAdminData();
    }
  }, [user, loadAllAdminData]);

  const handleSaveCms = useCallback(
    async (
      patch: Partial<CmsSiteData>,
      summary: string,
      entityType: string,
      action: 'create' | 'update' | 'delete' = 'update'
    ): Promise<boolean> => {
      setSaving(true);
      try {
        const res = await adminApi.saveCms(patch, summary, entityType, action);
        setCms(res.cms);
        notifyLiveCmsBroadcast('cms');
        notify('success', 'تم حفظ التعديلات وتحديث الموقع مباشرة.');
        // Refresh dashboard & audit silently
        void Promise.all([adminApi.getDashboard(), adminApi.getAuditLogs(), adminApi.getMedia()])
          .then(([d, a, m]) => {
            setDashboard(d);
            setAuditLogs(a.logs);
            setMediaItems(m.items);
          })
          .catch(() => undefined);
        return true;
      } catch (err) {
        if (err instanceof AdminApiError && err.status === 401) {
          setUser(null);
        }
        notify(
          'error',
          err instanceof AdminApiError ? err.message : 'تعذر حفظ التغييرات.'
        );
        return false;
      } finally {
        setSaving(false);
      }
    },
    [notify]
  );

  const handleMediaRefresh = useCallback(
    async (updatedCms?: CmsSiteData) => {
      if (updatedCms) {
        setCms(updatedCms);
        notifyLiveCmsBroadcast('cms');
      }
      const [medRes, dashRes, audRes] = await Promise.all([
        adminApi.getMedia(),
        adminApi.getDashboard(),
        adminApi.getAuditLogs(),
      ]);
      setMediaItems(medRes.items);
      setDashboard(dashRes);
      setAuditLogs(audRes.logs);
    },
    []
  );

  const handleReviewsChanged = useCallback((nextReviews: CmsReviewItem[]) => {
    setReviews(nextReviews);
    notifyLiveCmsBroadcast('reviews');
    void Promise.all([adminApi.getDashboard(), adminApi.getAuditLogs()])
      .then(([d, a]) => {
        setDashboard(d);
        setAuditLogs(a.logs);
      })
      .catch(() => undefined);
  }, []);

  const handleLogout = useCallback(async () => {
    await adminApi.logout();
    setUser(null);
    setCms(null);
    setDashboard(null);
    setActiveSection('overview');
  }, []);

  if (authLoading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen w-full bg-[#09090B] text-white flex flex-col items-center justify-center gap-3"
      >
        <div className="h-9 w-9 rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37] animate-spin" />
        <p className="text-xs text-white/55">جاري التحقق من جلسة الإدارة...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AdminLogin
          configured={configured}
          initialError={authBackendError}
          onAuthenticated={(profile) => {
            setAuthBackendError(null);
            setConfigured(true);
            setUser(profile);
          }}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <AdminShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        user={user}
        refreshing={refreshing}
        onRefresh={() => void loadAllAdminData()}
        onLogout={() => void handleLogout()}
      >
        {!cms ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <div className="h-8 w-8 rounded-full border-2 border-[#D4AF37]/25 border-t-[#D4AF37] animate-spin" />
            <p className="text-xs text-white/55">جاري تحميل بيانات الموقع...</p>
          </div>
        ) : (
          <>
            {activeSection === 'overview' && (
              <OverviewView dashboard={dashboard} onNavigate={setActiveSection} />
            )}

            {activeSection === 'pages' && (
              <PagesManagerView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
              />
            )}

            {activeSection === 'content' && (
              <ContentTextsView cms={cms} saving={saving} onSaveCms={handleSaveCms} />
            )}

            {activeSection === 'media' && (
              <MediaLibraryView
                mediaItems={mediaItems}
                onRefreshAll={handleMediaRefresh}
                onNotify={notify}
              />
            )}

            {activeSection === 'services' && (
              <ServicesView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
              />
            )}

            {activeSection === 'projects' && (
              <ProjectsView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
                onNotify={notify}
              />
            )}

            {activeSection === 'partners' && (
              <PartnersView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
              />
            )}

            {activeSection === 'ratings' && (
              <RatingsView
                reviews={reviews}
                mediaItems={mediaItems}
                onReviewsChanged={handleReviewsChanged}
                onMediaUploaded={() => handleMediaRefresh()}
                onNotify={notify}
              />
            )}

            {activeSection === 'testimonials' && (
              <TestimonialsView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
              />
            )}

            {activeSection === 'gallery' && (
              <GalleryView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
                onNotify={notify}
              />
            )}

            {activeSection === 'contact' && (
              <ContactView cms={cms} saving={saving} onSaveCms={handleSaveCms} />
            )}

            {activeSection === 'settings' && (
              <SiteSettingsView
                cms={cms}
                mediaItems={mediaItems}
                saving={saving}
                onSaveCms={handleSaveCms}
                onMediaUploaded={() => handleMediaRefresh()}
              />
            )}

            {activeSection === 'account' && (
              <AccountSecurityView
                user={user}
                auditLogs={auditLogs}
                onEmailUpdated={(email) => setUser((prev) => (prev ? { ...prev, email } : prev))}
                onCmsRestored={async (restoredCms) => {
                  setCms(restoredCms);
                  notifyLiveCmsBroadcast('cms');
                  await loadAllAdminData();
                }}
                onNotify={notify}
              />
            )}
          </>
        )}
      </AdminShell>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default AdminApp;
