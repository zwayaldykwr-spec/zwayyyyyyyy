import crypto from 'node:crypto';
import path from 'node:path';
import express, { type Express } from 'express';
import type { AdminAuthManager, AuthenticatedAdminRequest } from './auth.ts';
import type { CmsStore } from './cmsStore.ts';
import type { MediaLibraryManager } from './mediaUpload.ts';
import type {
  CmsGalleryItem,
  CmsPartnerItem,
  CmsProjectItem,
  CmsReviewItem,
  CmsSectorItem,
  CmsServiceItem,
  CmsSiteData,
  CmsTestimonialItem,
} from '../src/types/cms.ts';
import type { ReviewRecord } from '../src/utils/reviews.ts';
import {
  normalizeWhatsAppDigits,
  sanitizeSafeUrl,
  sanitizeText,
  slugifyId,
} from '../src/utils/cmsValidation.ts';

interface RegisterAdminRoutesDeps {
  app: Express;
  auth: AdminAuthManager;
  store: CmsStore;
  media: MediaLibraryManager;
  getBaseReviews: () => Promise<ReviewRecord[]>;
}

function sanitizeCmsPayload(incoming: Partial<CmsSiteData>, current: CmsSiteData): CmsSiteData {
  const next: CmsSiteData = { ...current };

  if (Array.isArray(incoming.sections)) {
    next.sections = incoming.sections.map((s, idx) => ({
      key: s.key,
      label: sanitizeText(s.label, 120) || s.key,
      description: sanitizeText(s.description, 300),
      visible: Boolean(s.visible),
      order: Number.isFinite(Number(s.order)) ? Number(s.order) : idx,
    }));
  }

  if (incoming.hero && typeof incoming.hero === 'object') {
    next.hero = {
      eyebrow: sanitizeText(incoming.hero.eyebrow, 160),
      headlinePrefix: sanitizeText(incoming.hero.headlinePrefix, 160),
      headlineHighlight: sanitizeText(incoming.hero.headlineHighlight, 80),
      ctaLabel: sanitizeText(incoming.hero.ctaLabel, 80),
      ctaUrl: sanitizeSafeUrl(incoming.hero.ctaUrl),
      backgroundImage: sanitizeSafeUrl(incoming.hero.backgroundImage) || current.hero.backgroundImage,
      videoSrc: sanitizeSafeUrl(incoming.hero.videoSrc) || current.hero.videoSrc,
    };
  }

  if (incoming.sectorsSection && typeof incoming.sectorsSection === 'object') {
    next.sectorsSection = {
      heading: sanitizeText(incoming.sectorsSection.heading, 160),
      subtitle: sanitizeText(incoming.sectorsSection.subtitle, 400, true),
      eyebrowLabel: sanitizeText(incoming.sectorsSection.eyebrowLabel, 80),
      moreButtonLabel: sanitizeText(incoming.sectorsSection.moreButtonLabel, 60),
    };
  }

  if (incoming.journeySection && typeof incoming.journeySection === 'object') {
    next.journeySection = {
      eyebrow: sanitizeText(incoming.journeySection.eyebrow, 100),
      headingPrefix: sanitizeText(incoming.journeySection.headingPrefix, 140),
      headingHighlight: sanitizeText(incoming.journeySection.headingHighlight, 80),
      subtitle: sanitizeText(incoming.journeySection.subtitle, 400, true),
      steps: Array.isArray(incoming.journeySection.steps)
        ? incoming.journeySection.steps.map((step, idx) => ({
            id: sanitizeText(step.id, 60) || `step-${idx + 1}`,
            stepNumber: sanitizeText(step.stepNumber, 10) || String(idx + 1).padStart(2, '0'),
            title: sanitizeText(step.title, 120),
            description: sanitizeText(step.description, 400, true),
            iconName: sanitizeText(step.iconName, 40) || 'Compass',
          }))
        : current.journeySection.steps,
    };
  }

  if (incoming.reviewsSection && typeof incoming.reviewsSection === 'object') {
    next.reviewsSection = {
      heading: sanitizeText(incoming.reviewsSection.heading, 160),
      subtitle: sanitizeText(incoming.reviewsSection.subtitle, 400, true),
      formHeading: sanitizeText(incoming.reviewsSection.formHeading, 120),
      formSubtitle: sanitizeText(incoming.reviewsSection.formSubtitle, 300, true),
    };
  }

  if (incoming.testimonialsSection && typeof incoming.testimonialsSection === 'object') {
    next.testimonialsSection = {
      heading: sanitizeText(incoming.testimonialsSection.heading, 160),
      subtitle: sanitizeText(incoming.testimonialsSection.subtitle, 400, true),
    };
  }

  if (incoming.beyondSection && typeof incoming.beyondSection === 'object') {
    next.beyondSection = {
      heading: sanitizeText(incoming.beyondSection.heading, 160),
      paragraph: sanitizeText(incoming.beyondSection.paragraph, 600, true),
      imageSrc: sanitizeSafeUrl(incoming.beyondSection.imageSrc) || current.beyondSection.imageSrc,
      imageAlt: sanitizeText(incoming.beyondSection.imageAlt, 240),
    };
  }

  if (incoming.clientsSection && typeof incoming.clientsSection === 'object') {
    next.clientsSection = {
      heading: sanitizeText(incoming.clientsSection.heading, 160),
    };
  }

  if (incoming.footer && typeof incoming.footer === 'object') {
    next.footer = {
      description: sanitizeText(incoming.footer.description, 600, true),
      branchTitle: sanitizeText(incoming.footer.branchTitle, 120),
      quickLinksTitle: sanitizeText(incoming.footer.quickLinksTitle, 120),
      copyrightText: sanitizeText(incoming.footer.copyrightText, 240),
      locationLine: sanitizeText(incoming.footer.locationLine, 160),
      backgroundImage: sanitizeSafeUrl(incoming.footer.backgroundImage),
      quickLinks: Array.isArray(incoming.footer.quickLinks)
        ? incoming.footer.quickLinks.map((lnk, idx) => ({
            id: sanitizeText(lnk.id, 60) || `flink-${idx + 1}`,
            label: sanitizeText(lnk.label, 80),
            href: sanitizeSafeUrl(lnk.href) || '#hero',
            visible: Boolean(lnk.visible),
          }))
        : current.footer.quickLinks,
    };
  }

  if (Array.isArray(incoming.services)) {
    next.services = incoming.services.map((s: CmsServiceItem, idx: number) => ({
      id: sanitizeText(s.id, 80) || slugifyId(s.title, 'service'),
      indexLabel: sanitizeText(s.indexLabel, 10) || String(idx + 1).padStart(2, '0'),
      title: sanitizeText(s.title, 180),
      description: sanitizeText(s.description, 1000, true),
      iconName: sanitizeText(s.iconName, 40) || 'Sparkles',
      imageSrc: sanitizeSafeUrl(s.imageSrc),
      videoSrc: sanitizeSafeUrl(s.videoSrc),
      posterSrc: sanitizeSafeUrl(s.posterSrc),
      detailsUrl: sanitizeSafeUrl(s.detailsUrl),
      inquiryTopic: sanitizeText(s.inquiryTopic || s.title, 180),
      visible: s.visible !== false,
      order: idx,
    }));
  }

  if (Array.isArray(incoming.sectors)) {
    next.sectors = incoming.sectors.map((sec: CmsSectorItem, idx: number) => ({
      id: sanitizeText(sec.id, 80) || slugifyId(sec.title, 'sector'),
      title: sanitizeText(sec.title, 120),
      description: sanitizeText(sec.description, 500, true),
      thumbnail: sanitizeSafeUrl(sec.thumbnail) || current.sectors[0]?.thumbnail || '',
      thumbnailAlt: sanitizeText(sec.thumbnailAlt || sec.title, 200),
      iconName: sanitizeText(sec.iconName, 40) || 'Building2',
      visible: sec.visible !== false,
      order: idx,
    }));
  }

  if (Array.isArray(incoming.projects)) {
    next.projects = incoming.projects.map((p: CmsProjectItem, idx: number) => {
      const cleanImages = Array.isArray(p.images)
        ? p.images
            .map((img, iIdx) => ({
              id: sanitizeText(img.id, 80) || `img-${idx}-${iIdx + 1}`,
              src: sanitizeSafeUrl(img.src),
              alt: sanitizeText(img.alt || p.title, 220),
              caption: sanitizeText(img.caption || '', 260),
            }))
            .filter((img) => Boolean(img.src))
        : [];
      const primaryId =
        cleanImages.some((i) => i.id === p.primaryImageId)
          ? p.primaryImageId
          : cleanImages[0]?.id;

      // Put primary image first so every gallery & cover automatically respects it
      const orderedImages = primaryId
        ? [
            ...cleanImages.filter((i) => i.id === primaryId),
            ...cleanImages.filter((i) => i.id !== primaryId),
          ]
        : cleanImages;

      return {
        id: sanitizeText(p.id, 80) || slugifyId(p.title, 'project'),
        title: sanitizeText(p.title, 180),
        titleEn: sanitizeText(p.titleEn || '', 180),
        description: sanitizeText(p.description, 1500, true),
        descriptionEn: sanitizeText(p.descriptionEn || '', 1500, true),
        primaryCategory: p.primaryCategory || 'interior',
        sectorIds: Array.isArray(p.sectorIds)
          ? p.sectorIds.map((id) => sanitizeText(id, 60)).filter(Boolean)
          : ['residential'],
        images: orderedImages,
        primaryImageId: primaryId,
        services: Array.isArray(p.services)
          ? p.services.map((s) => sanitizeText(s, 120)).filter(Boolean)
          : [],
        linkUrl: sanitizeSafeUrl(p.linkUrl),
        featured: Boolean(p.featured),
        visible: p.visible !== false,
        order: idx,
      };
    });
  }

  if (Array.isArray(incoming.partners)) {
    next.partners = incoming.partners.map((partner: CmsPartnerItem, idx: number) => ({
      id: sanitizeText(partner.id, 80) || slugifyId(partner.name, 'partner'),
      name: sanitizeText(partner.name, 140),
      sector: sanitizeText(partner.sector, 120),
      description: sanitizeText(partner.description || '', 300, true),
      url: sanitizeSafeUrl(partner.url),
      logoSrc: sanitizeSafeUrl(partner.logoSrc),
      logoAlt: sanitizeText(partner.logoAlt || partner.name, 160),
      iconName: sanitizeText(partner.iconName || '', 40),
      visible: partner.visible !== false,
      order: idx,
    }));
  }

  if (Array.isArray(incoming.testimonials)) {
    next.testimonials = incoming.testimonials.map((t: CmsTestimonialItem, idx: number) => ({
      id: sanitizeText(t.id, 80) || `test-${crypto.randomUUID().slice(0, 8)}`,
      clientName: sanitizeText(t.clientName, 120),
      roleOrCompany: sanitizeText(t.roleOrCompany || '', 140),
      quote: sanitizeText(t.quote, 1000, true),
      avatarSrc: sanitizeSafeUrl(t.avatarSrc),
      visible: t.visible !== false,
      order: idx,
      createdAt: t.createdAt || new Date().toISOString(),
    }));
  }

  if (Array.isArray(incoming.gallery)) {
    next.gallery = incoming.gallery
      .map((g: CmsGalleryItem, idx: number) => ({
        id: sanitizeText(g.id, 80) || `gal-${crypto.randomUUID().slice(0, 8)}`,
        src: sanitizeSafeUrl(g.src),
        alt: sanitizeText(g.alt || g.title, 200),
        title: sanitizeText(g.title, 160),
        caption: sanitizeText(g.caption || '', 320, true),
        category: sanitizeText(g.category || 'general', 80),
        sectorId: sanitizeText(g.sectorId || '', 80),
        visible: g.visible !== false,
        order: idx,
        createdAt: g.createdAt || new Date().toISOString(),
      }))
      .filter((g) => Boolean(g.src));
  }

  if (Array.isArray(incoming.stats)) {
    next.stats = incoming.stats.map((st, idx) => ({
      id: sanitizeText(st.id, 60) || `stat-${idx + 1}`,
      target: Math.max(0, Math.min(1000000, Math.round(Number(st.target) || 0))),
      prefix: sanitizeText(st.prefix || '', 8),
      label: sanitizeText(st.label, 120),
      visible: st.visible !== false,
      order: idx,
    }));
  }

  if (incoming.contact && typeof incoming.contact === 'object') {
    const waDigits =
      normalizeWhatsAppDigits(incoming.contact.whatsappNumber || incoming.contact.whatsappDisplay || '') ||
      current.contact.whatsappNumber;
    next.contact = {
      phoneDisplay: sanitizeText(incoming.contact.phoneDisplay, 40),
      phoneTel: sanitizeText(incoming.contact.phoneTel, 40),
      whatsappDisplay: sanitizeText(incoming.contact.whatsappDisplay, 40),
      whatsappNumber: waDigits,
      whatsappMessageAr: sanitizeText(incoming.contact.whatsappMessageAr, 600, true),
      email: sanitizeText(incoming.contact.email, 160),
      addressAr: sanitizeText(incoming.contact.addressAr, 400, true),
      googleMapsUrl: sanitizeSafeUrl(incoming.contact.googleMapsUrl) || current.contact.googleMapsUrl,
      instagramUrl: sanitizeSafeUrl(incoming.contact.instagramUrl) || current.contact.instagramUrl,
      facebookUrl: sanitizeSafeUrl(incoming.contact.facebookUrl) || current.contact.facebookUrl,
      workingHoursAr: sanitizeText(incoming.contact.workingHoursAr, 200),
      showWorkingHours: Boolean(incoming.contact.showWorkingHours),
    };
  }

  if (incoming.settings && typeof incoming.settings === 'object') {
    next.settings = {
      siteNameAr: sanitizeText(incoming.settings.siteNameAr, 80) || current.settings.siteNameAr,
      siteNameEn: sanitizeText(incoming.settings.siteNameEn, 80) || current.settings.siteNameEn,
      logoPrimarySrc:
        sanitizeSafeUrl(incoming.settings.logoPrimarySrc) || current.settings.logoPrimarySrc,
      logoSecondarySrc:
        sanitizeSafeUrl(incoming.settings.logoSecondarySrc) || current.settings.logoSecondarySrc,
      faviconSrc: sanitizeSafeUrl(incoming.settings.faviconSrc) || current.settings.faviconSrc,
      seoTitle: sanitizeText(incoming.settings.seoTitle, 180) || current.settings.seoTitle,
      seoDescription: sanitizeText(incoming.settings.seoDescription, 400, true),
      headerNavLinks: Array.isArray(incoming.settings.headerNavLinks)
        ? incoming.settings.headerNavLinks.map((lnk, idx) => ({
            id: sanitizeText(lnk.id, 60) || `nav-${idx + 1}`,
            label: sanitizeText(lnk.label, 80),
            href: sanitizeSafeUrl(lnk.href) || '#hero',
            visible: Boolean(lnk.visible),
          }))
        : current.settings.headerNavLinks,
    };
  }

  return next;
}

export function registerAdminAndCmsRoutes({
  app,
  auth,
  store,
  media,
  getBaseReviews,
}: RegisterAdminRoutesDeps): void {
  const jsonParser = express.json({ limit: '2mb' });
  const uploadJsonParser = express.json({ limit: '16mb' });

  // -------------------------------------------------------------------------
  // Public Read-Only CMS & Real-Time Live Sync Endpoints
  // -------------------------------------------------------------------------
  app.get('/api/cms/public', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({
      cms: store.getCmsData(),
    });
  });

  app.get('/api/cms/events', (req, res) => {
    store.subscribeEvents(req, res);
  });

  // -------------------------------------------------------------------------
  // Admin Auth Endpoints (CSRF-guarded mutations, no hardcoded secrets)
  // -------------------------------------------------------------------------
  app.get('/api/admin/auth/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const configured = auth.isConfigured();
    const session = auth.verifyRequestSession(req);
    const record = auth.readAuthRecord();
    res.json({
      configured,
      authenticated: Boolean(session),
      user: session && record
        ? {
            email: record.email,
            updatedAt: record.updatedAt,
            lastLoginAt: record.lastLoginAt,
          }
        : null,
    });
  });

  app.post('/api/admin/auth/setup', auth.csrfGuard, jsonParser, (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const { email, password } = req.body || {};
    const result = auth.setupInitialAccount(String(email || ''), String(password || ''));
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const { token, maxAgeSeconds } = auth.createSession(
      result.record.email,
      true,
      String(req.headers['user-agent'] || '')
    );
    auth.setSessionCookie(req, res, token, maxAgeSeconds, true);
    store.appendAuditLog({
      actorEmail: result.record.email,
      action: 'auth',
      entityType: 'account',
      summary: 'إنشاء حساب المدير الأولي',
      canRestore: false,
    });
    res.status(201).json({
      ok: true,
      token,
      user: {
        email: result.record.email,
        updatedAt: result.record.updatedAt,
        lastLoginAt: result.record.lastLoginAt,
      },
    });
  });

  app.post('/api/admin/auth/login', auth.csrfGuard, jsonParser, (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const ipKey = req.ip || req.socket.remoteAddress || 'unknown';
    if (auth.checkLoginRateLimit(ipKey)) {
      res.status(429).json({
        error: 'تم تجاوز عدد محاولات الدخول المسموحة. يرجى الانتظار 15 دقيقة.',
      });
      return;
    }

    const { email, password, rememberMe } = req.body || {};
    const result = auth.authenticate(String(email || ''), String(password || ''));
    if (!result.ok) {
      auth.recordFailedLogin(ipKey);
      res.status(401).json({ error: result.error });
      return;
    }

    auth.clearFailedLogins(ipKey);
    const remember = Boolean(rememberMe);
    const { token, maxAgeSeconds } = auth.createSession(
      result.record.email,
      remember,
      String(req.headers['user-agent'] || '')
    );
    auth.setSessionCookie(req, res, token, maxAgeSeconds, remember);

    store.appendAuditLog({
      actorEmail: result.record.email,
      action: 'auth',
      entityType: 'session',
      summary: 'تسجيل دخول ناجح إلى لوحة التحكم',
      canRestore: false,
    });

    res.json({
      ok: true,
      token,
      user: {
        email: result.record.email,
        updatedAt: result.record.updatedAt,
        lastLoginAt: result.record.lastLoginAt,
      },
    });
  });

  app.post(
    '/api/admin/auth/logout',
    auth.csrfGuard,
    (req: AuthenticatedAdminRequest, res) => {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const session = auth.verifyRequestSession(req);
      if (session) {
        auth.revokeSession(session.tokenHash);
        store.appendAuditLog({
          actorEmail: session.email,
          action: 'auth',
          entityType: 'session',
          summary: 'تسجيل خروج من لوحة التحكم',
          canRestore: false,
        });
      }
      auth.clearSessionCookie(req, res);
      res.json({ ok: true });
    }
  );

  app.post('/api/admin/auth/recovery-request', auth.csrfGuard, jsonParser, (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const { email } = req.body || {};
    auth.createRecoveryToken(String(email || ''));
    res.json({
      ok: true,
      message:
        'إذا كان البريد الإلكتروني مسجلاً كمدير، تم توليد رمز استعادة آمن لمدة 15 دقيقة في سجلات الخادم.',
    });
  });

  app.post('/api/admin/auth/recovery-confirm', auth.csrfGuard, jsonParser, (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const { email, code, newPassword } = req.body || {};
    const result = auth.confirmRecovery(
      String(email || ''),
      String(code || ''),
      String(newPassword || '')
    );
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ ok: true, message: 'تم تعيين كلمة المرور الجديدة بنجاح. يمكنك تسجيل الدخول الآن.' });
  });

  // -------------------------------------------------------------------------
  // Protected Admin Routes — ALL require authenticated session + CSRF guard
  // -------------------------------------------------------------------------
  app.get(
    '/api/admin/auth/me',
    auth.requireAdmin,
    (req: AuthenticatedAdminRequest, res) => {
      const record = auth.readAuthRecord();
      res.json({
        user: record
          ? {
              email: record.email,
              updatedAt: record.updatedAt,
              lastLoginAt: record.lastLoginAt,
            }
          : null,
      });
    }
  );

  app.post(
    '/api/admin/auth/change-email',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    (req: AuthenticatedAdminRequest, res) => {
      const { currentPassword, newEmail } = req.body || {};
      const result = auth.changeEmail(
        String(currentPassword || ''),
        String(newEmail || ''),
        req.adminSession?.tokenHash
      );
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      store.appendAuditLog({
        actorEmail: result.email,
        action: 'auth',
        entityType: 'account',
        summary: `تحديث البريد الإلكتروني لحساب الإدارة إلى ${result.email}`,
        canRestore: false,
      });
      res.json({ ok: true, email: result.email });
    }
  );

  app.post(
    '/api/admin/auth/change-password',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    (req: AuthenticatedAdminRequest, res) => {
      const { currentPassword, newPassword } = req.body || {};
      const result = auth.changePassword(
        String(currentPassword || ''),
        String(newPassword || ''),
        req.adminSession?.tokenHash
      );
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      store.appendAuditLog({
        actorEmail: req.adminSession?.email || 'admin',
        action: 'auth',
        entityType: 'account',
        summary: 'تغيير كلمة مرور حساب الإدارة وإلغاء الجلسات الأخرى',
        canRestore: false,
      });
      res.json({ ok: true });
    }
  );

  // Dashboard Summary KPIs
  app.get(
    '/api/admin/dashboard',
    auth.requireAdmin,
    async (_req: AuthenticatedAdminRequest, res) => {
      const cms = store.getCmsData();
      const baseReviews = await getBaseReviews();
      const allReviews = store.mergeReviewsForAdmin(baseReviews);
      const mediaList = media.listMedia(cms);
      const auditLogs = store.getAuditLogs();

      const approvedReviews = allReviews.filter((r) => r.is_approved);
      const avgRating =
        approvedReviews.length > 0
          ? Math.round(
              (approvedReviews.reduce((acc, r) => acc + r.rating, 0) /
                approvedReviews.length) *
                10
            ) / 10
          : 0;

      res.json({
        kpis: {
          projectsCount: cms.projects.length,
          visibleProjectsCount: cms.projects.filter((p) => p.visible).length,
          servicesCount: cms.services.length,
          sectorsCount: cms.sectors.length,
          partnersCount: cms.partners.length,
          reviewsCount: allReviews.length,
          approvedReviewsCount: approvedReviews.length,
          averageRating: avgRating,
          testimonialsCount: cms.testimonials.length,
          galleryCount: cms.gallery.length,
          mediaCount: mediaList.length,
          uploadedMediaCount: mediaList.filter((m) => !m.isBuiltin).length,
        },
        recentEdits: auditLogs.slice(0, 12),
        recentProjects: cms.projects.slice(0, 5),
        updatedAt: cms.updatedAt,
      });
    }
  );

  // Get & Update CMS State
  app.get(
    '/api/admin/cms',
    auth.requireAdmin,
    (_req: AuthenticatedAdminRequest, res) => {
      res.json({ cms: store.getCmsData() });
    }
  );

  app.put(
    '/api/admin/cms',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    (req: AuthenticatedAdminRequest, res) => {
      const { patch, summary, entityType, action } = (req.body || {}) as {
        patch?: Partial<CmsSiteData>;
        summary?: string;
        entityType?: string;
        action?: 'create' | 'update' | 'delete';
      };

      if (!patch || typeof patch !== 'object') {
        res.status(400).json({ error: 'بيانات التحديث غير صالحة.' });
        return;
      }

      const current = store.getCmsData();
      const sanitized = sanitizeCmsPayload(patch, current);
      const saved = store.saveCmsData(sanitized, {
        actorEmail: req.adminSession?.email || 'admin',
        action: action || 'update',
        entityType: sanitizeText(entityType || 'cms', 40) || 'cms',
        summary: sanitizeText(summary || 'تحديث محتوى الموقع', 220),
      });

      res.json({ ok: true, cms: saved });
    }
  );

  // -------------------------------------------------------------------------
  // Customer Ratings & Reviews Admin Moderation (Connected to Supabase + Overlay)
  // -------------------------------------------------------------------------
  app.get(
    '/api/admin/reviews',
    auth.requireAdmin,
    async (_req: AuthenticatedAdminRequest, res) => {
      const baseReviews = await getBaseReviews();
      const reviews = store.mergeReviewsForAdmin(baseReviews);
      res.json({ reviews });
    }
  );

  app.post(
    '/api/admin/reviews',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    async (req: AuthenticatedAdminRequest, res) => {
      const { client_name, project_type, rating, comment, avatarSrc, is_approved } =
        req.body || {};

      const cleanName = sanitizeText(client_name, 80);
      const cleanType = sanitizeText(project_type || 'ديكورات داخلية', 80);
      const cleanComment = sanitizeText(comment, 1000, true);
      const numericRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

      if (cleanName.length < 2 || cleanComment.length < 5) {
        res.status(400).json({ error: 'يرجى إدخال اسم العميل ونص التقييم (5 أحرف على الأقل).' });
        return;
      }

      const newReview: CmsReviewItem = {
        id: `admin-${crypto.randomUUID()}`,
        client_name: cleanName,
        project_type: cleanType,
        rating: numericRating,
        comment: cleanComment,
        avatarSrc: sanitizeSafeUrl(avatarSrc),
        is_approved: is_approved !== false,
        created_at: new Date().toISOString(),
        order: 0,
        source: 'admin',
      };

      const mod = store.getReviewsModeration();
      mod.adminAdded = [newReview, ...mod.adminAdded];
      if (mod.customOrder.length > 0) {
        mod.customOrder = [newReview.id, ...mod.customOrder];
      }
      store.saveReviewsModeration(mod, {
        actorEmail: req.adminSession?.email || 'admin',
        action: 'create',
        entityId: newReview.id,
        summary: `إضافة تقييم عميل جديد: ${cleanName}`,
      });

      const baseReviews = await getBaseReviews();
      res.status(201).json({
        ok: true,
        review: newReview,
        reviews: store.mergeReviewsForAdmin(baseReviews),
      });
    }
  );

  app.put(
    '/api/admin/reviews/reorder',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    async (req: AuthenticatedAdminRequest, res) => {
      const { orderedIds } = req.body || {};
      if (!Array.isArray(orderedIds)) {
        res.status(400).json({ error: 'قائمة الترتيب غير صالحة.' });
        return;
      }
      const mod = store.getReviewsModeration();
      mod.customOrder = orderedIds.map((id) => String(id));
      store.saveReviewsModeration(mod, {
        actorEmail: req.adminSession?.email || 'admin',
        action: 'update',
        summary: 'إعادة ترتيب تقييمات العملاء',
      });
      const baseReviews = await getBaseReviews();
      res.json({ ok: true, reviews: store.mergeReviewsForAdmin(baseReviews) });
    }
  );

  app.put(
    '/api/admin/reviews/:id',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    async (req: AuthenticatedAdminRequest, res) => {
      const id = String(req.params.id || '').trim();
      if (!id) {
        res.status(400).json({ error: 'معرّف التقييم غير صالح.' });
        return;
      }

      const { client_name, project_type, rating, comment, avatarSrc, is_approved } =
        req.body || {};
      const mod = store.getReviewsModeration();
      const prev = mod.overrides[id] || {};
      const patch: NonNullable<typeof mod.overrides[string]> = { ...prev };

      if (client_name !== undefined) {
        const cleaned = sanitizeText(client_name, 80);
        if (cleaned.length < 2) {
          res.status(400).json({ error: 'اسم العميل قصير جداً.' });
          return;
        }
        patch.client_name = cleaned;
      }
      if (project_type !== undefined) {
        patch.project_type = sanitizeText(project_type, 80);
      }
      if (rating !== undefined) {
        patch.rating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));
      }
      if (comment !== undefined) {
        const cleaned = sanitizeText(comment, 1000, true);
        if (cleaned.length < 5) {
          res.status(400).json({ error: 'نص التقييم قصير جداً.' });
          return;
        }
        patch.comment = cleaned;
      }
      if (avatarSrc !== undefined) {
        patch.avatarSrc = sanitizeSafeUrl(avatarSrc);
      }
      if (is_approved !== undefined) {
        patch.is_approved = Boolean(is_approved);
        if (patch.is_approved) {
          mod.hiddenIds = mod.hiddenIds.filter((x) => x !== id);
        } else if (!mod.hiddenIds.includes(id)) {
          mod.hiddenIds.push(id);
        }
      }

      mod.overrides[id] = patch;
      mod.adminAdded = mod.adminAdded.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );

      await store.tryUpdateSupabaseReview(id, {
        ...(patch.client_name !== undefined ? { client_name: patch.client_name } : {}),
        ...(patch.project_type !== undefined ? { project_type: patch.project_type } : {}),
        ...(patch.rating !== undefined ? { rating: patch.rating } : {}),
        ...(patch.comment !== undefined ? { comment: patch.comment } : {}),
        ...(patch.is_approved !== undefined ? { is_approved: patch.is_approved } : {}),
      });

      store.saveReviewsModeration(mod, {
        actorEmail: req.adminSession?.email || 'admin',
        action: 'update',
        entityId: id,
        summary: `تعديل تقييم العميل (${patch.client_name || id})`,
      });

      const baseReviews = await getBaseReviews();
      res.json({ ok: true, reviews: store.mergeReviewsForAdmin(baseReviews) });
    }
  );

  app.delete(
    '/api/admin/reviews/:id',
    auth.csrfGuard,
    auth.requireAdmin,
    async (req: AuthenticatedAdminRequest, res) => {
      const id = String(req.params.id || '').trim();
      if (!id) {
        res.status(400).json({ error: 'معرّف التقييم غير صالح.' });
        return;
      }

      const mod = store.getReviewsModeration();
      if (!mod.deletedIds.includes(id)) {
        mod.deletedIds.push(id);
      }
      mod.adminAdded = mod.adminAdded.filter((item) => item.id !== id);
      delete mod.overrides[id];
      mod.customOrder = mod.customOrder.filter((x) => x !== id);

      await store.tryDeleteSupabaseReview(id);

      store.saveReviewsModeration(mod, {
        actorEmail: req.adminSession?.email || 'admin',
        action: 'delete',
        entityId: id,
        summary: `حذف تقييم عميل (${id})`,
      });

      const baseReviews = await getBaseReviews();
      res.json({ ok: true, reviews: store.mergeReviewsForAdmin(baseReviews) });
    }
  );

  // -------------------------------------------------------------------------
  // Media Library Endpoints (Real file upload, replace, delete unused)
  // -------------------------------------------------------------------------
  app.get(
    '/api/admin/media',
    auth.requireAdmin,
    (_req: AuthenticatedAdminRequest, res) => {
      const cms = store.getCmsData();
      res.json({ items: media.listMedia(cms) });
    }
  );

  app.post(
    '/api/admin/media/upload',
    auth.csrfGuard,
    auth.requireAdmin,
    uploadJsonParser,
    (req: AuthenticatedAdminRequest, res) => {
      const { filename, mimeType, dataBase64, section, replaceUrl } = req.body || {};
      const uploadResult = media.saveUploadedBase64({
        filename: String(filename || 'image'),
        mimeType: String(mimeType || ''),
        dataBase64: String(dataBase64 || ''),
        section: String(section || 'general'),
      });

      if (!uploadResult.ok) {
        res.status(400).json({ error: uploadResult.error });
        return;
      }

      // If replaceUrl is supplied, safely update all references in CMS only AFTER new upload succeeded
      let updatedCms: CmsSiteData | undefined;
      if (typeof replaceUrl === 'string' && replaceUrl.trim()) {
        const oldUrl = replaceUrl.trim();
        const newUrl = uploadResult.item.url;
        const current = store.getCmsData();
        const replacedJson = JSON.stringify(current).split(JSON.stringify(oldUrl)).join(JSON.stringify(newUrl));
        try {
          const parsed = JSON.parse(replacedJson) as CmsSiteData;
          updatedCms = store.saveCmsData(parsed, {
            actorEmail: req.adminSession?.email || 'admin',
            action: 'media',
            entityType: 'media',
            summary: `استبدال الصورة (${path.basename(oldUrl)}) بصورة جديدة`,
          });
        } catch {
          // Non-fatal; uploaded item is still returned
        }
      } else {
        store.appendAuditLog({
          actorEmail: req.adminSession?.email || 'admin',
          action: 'media',
          entityType: 'media',
          entityId: uploadResult.item.id,
          summary: `رفع صورة جديدة: ${uploadResult.item.filename}`,
          canRestore: false,
        });
      }

      res.status(201).json({
        ok: true,
        item: uploadResult.item,
        cms: updatedCms,
      });
    }
  );

  app.delete(
    '/api/admin/media',
    auth.csrfGuard,
    auth.requireAdmin,
    jsonParser,
    (req: AuthenticatedAdminRequest, res) => {
      const url = String(req.body?.url || req.query?.url || '').trim();
      if (!url) {
        res.status(400).json({ error: 'رابط الصورة مطلوب للحذف.' });
        return;
      }
      const cms = store.getCmsData();
      const result = media.deleteUploadedMedia(url, cms);
      if (!result.ok) {
        res.status(400).json({ error: result.error });
        return;
      }
      store.appendAuditLog({
        actorEmail: req.adminSession?.email || 'admin',
        action: 'delete',
        entityType: 'media',
        summary: `حذف صورة غير مستخدمة: ${url}`,
        canRestore: false,
      });
      res.json({ ok: true });
    }
  );

  // -------------------------------------------------------------------------
  // Audit Log & Snapshot Restoration
  // -------------------------------------------------------------------------
  app.get(
    '/api/admin/audit',
    auth.requireAdmin,
    (_req: AuthenticatedAdminRequest, res) => {
      res.json({ logs: store.getAuditLogs() });
    }
  );

  app.post(
    '/api/admin/audit/:id/restore',
    auth.csrfGuard,
    auth.requireAdmin,
    (req: AuthenticatedAdminRequest, res) => {
      const id = String(req.params.id || '').trim();
      const result = store.restoreAuditSnapshot(id, req.adminSession?.email || 'admin');
      if (!result.ok) {
        res.status(404).json({ error: result.error });
        return;
      }
      res.json({ ok: true, cms: result.cms });
    }
  );
}
