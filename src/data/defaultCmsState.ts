import { PORTFOLIO_PROJECTS } from './projects';
import { SITE_CONFIG } from './siteConfig';
import {
  CLIENTS_MARQUEE,
  LUXURY_COUNTERS,
  MAIN_SERVICES,
  SECTORS_LIST,
} from '../utils/sectorProjects';
import type {
  CmsGalleryItem,
  CmsPartnerItem,
  CmsProjectItem,
  CmsSectorItem,
  CmsServiceItem,
  CmsSiteData,
  CmsStatItem,
  PageSectionConfig,
} from '../types/cms';

const SECTOR_ICON_MAP: Record<string, string> = {
  hotels: 'Hotel',
  residential: 'Home',
  retail: 'Store',
  restaurants: 'UtensilsCrossed',
  cafes: 'Coffee',
  offices: 'Building2',
  furniture: 'Armchair',
  majlis: 'Sofa',
};

const SERVICE_ICON_MAP: Record<string, string> = {
  'interior-exterior': 'Compass',
  'virtual-tours-3d': 'Box',
  'virtual-reality': 'Glasses',
  'home-coffee-corners': 'Coffee',
  'gaming-rooms': 'Gamepad2',
};

export const DEFAULT_SECTIONS: PageSectionConfig[] = [
  {
    key: 'hero',
    label: 'الواجهة الرئيسية (Hero)',
    description: 'الفيديو السينمائي والعنوان الرئيسي وزر الاستشارة الفوري.',
    visible: true,
    order: 0,
  },
  {
    key: 'services',
    label: 'الخدمات الرئيسية',
    description: 'بطاقات الخدمات الخمس مع الفيديوهات والصور والأوصاف.',
    visible: true,
    order: 1,
  },
  {
    key: 'sectors',
    label: 'حلول إبداعية بلا حدود (القطاعات)',
    description: 'قطاعات زوايا ومعارض أعمال كل قطاع.',
    visible: true,
    order: 2,
  },
  {
    key: 'journey',
    label: 'رحلة العميل في زوايا',
    description: 'خطوات منهجية العمل من المعاينة حتى تسليم المفتاح.',
    visible: true,
    order: 3,
  },
  {
    key: 'reviews',
    label: 'تقييمات العملاء',
    description: 'ملخص التقييمات بالنجوم ونموذج إضافة تقييم جديد وبطاقات التقييمات.',
    visible: true,
    order: 4,
  },
  {
    key: 'testimonials',
    label: 'آراء وشهادات العملاء',
    description: 'قسم مستقل لعرض شهادات العملاء المميزة (يظهر عند إضافة آراء).',
    visible: true,
    order: 5,
  },
  {
    key: 'beyond',
    label: 'زوايا إبداع يتجدد',
    description: 'قسم الرؤية والفيلا المعمارية التفاعلية ثلاثية الأبعاد.',
    visible: true,
    order: 6,
  },
  {
    key: 'stats',
    label: 'إنجازاتنا بلغة الأرقام',
    description: 'عدادات الإنجازات التفاعلية المرتبطة بالتمرير.',
    visible: true,
    order: 7,
  },
  {
    key: 'clients',
    label: 'شركاء النجاح',
    description: 'شريط شركاء النجاح المتحرك مع الشعارات والأيقونات المخصصة.',
    visible: true,
    order: 8,
  },
];

function buildDefaultServices(): CmsServiceItem[] {
  return MAIN_SERVICES.map((svc, idx) => ({
    id: svc.id,
    indexLabel: svc.indexLabel,
    title: svc.title,
    description: svc.description,
    iconName: SERVICE_ICON_MAP[svc.id] || 'Sparkles',
    imageSrc: svc.imageSrc || '',
    videoSrc: svc.videoAsset.src,
    posterSrc: svc.videoAsset.posterWebp || svc.videoAsset.poster,
    detailsUrl: '',
    inquiryTopic: svc.inquiryTopic,
    visible: true,
    order: idx,
  }));
}

function buildDefaultSectors(): CmsSectorItem[] {
  return SECTORS_LIST.map((sec, idx) => ({
    id: sec.id,
    title: sec.title,
    description: sec.description,
    thumbnail: sec.thumbnail,
    thumbnailAlt: sec.thumbnailAlt,
    iconName: SECTOR_ICON_MAP[sec.id] || 'Building2',
    visible: true,
    order: idx,
  }));
}

function buildDefaultProjects(): CmsProjectItem[] {
  // Build reverse map from projectId -> sectorIds[]
  const projectSectorMap = new Map<string, string[]>();
  for (const sector of SECTORS_LIST) {
    for (const pid of sector.projectIds) {
      const list = projectSectorMap.get(pid) || [];
      if (!list.includes(sector.id)) list.push(sector.id);
      projectSectorMap.set(pid, list);
    }
  }

  return PORTFOLIO_PROJECTS.map((proj, idx) => {
    const images = proj.images.map((img, imgIdx) => ({
      id: `${proj.id}-img-${imgIdx + 1}`,
      src: img.src,
      alt: img.alt.ar,
      caption: img.caption?.ar || '',
    }));
    return {
      id: proj.id,
      title: proj.title.ar,
      titleEn: proj.title.en,
      description: proj.description.ar,
      descriptionEn: proj.description.en,
      primaryCategory: proj.primaryCategory,
      sectorIds: projectSectorMap.get(proj.id) || ['residential'],
      images,
      primaryImageId: images[0]?.id,
      services: proj.services.map((s) => s.ar),
      linkUrl: '',
      featured: Boolean(proj.featured),
      visible: true,
      order: idx,
    };
  });
}

function buildDefaultPartners(): CmsPartnerItem[] {
  return CLIENTS_MARQUEE.map((client, idx) => ({
    id: client.id,
    name: client.name,
    sector: client.sector,
    description: '',
    url: '',
    logoSrc: client.logoSrc || '',
    logoAlt: client.logoAlt || client.name,
    iconName: '',
    visible: true,
    order: idx,
  }));
}

function buildDefaultGallery(projects: CmsProjectItem[]): CmsGalleryItem[] {
  const items: CmsGalleryItem[] = [];
  let order = 0;
  for (const project of projects) {
    for (const img of project.images) {
      items.push({
        id: `gal-${project.id}-${order + 1}`,
        src: img.src,
        alt: img.alt || project.title,
        title: project.title,
        caption: img.caption || project.description.slice(0, 110),
        category: project.primaryCategory,
        sectorId: project.sectorIds[0] || '',
        visible: true,
        order,
        createdAt: '2026-01-01T00:00:00.000Z',
      });
      order += 1;
    }
  }
  return items;
}

function buildDefaultStats(): CmsStatItem[] {
  return LUXURY_COUNTERS.map((counter, idx) => ({
    id: counter.id,
    target: counter.target,
    prefix: counter.prefix,
    label: counter.label,
    visible: true,
    order: idx,
  }));
}

export function createDefaultCmsState(): CmsSiteData {
  const projects = buildDefaultProjects();
  return {
    version: 1,
    updatedAt: '2026-01-01T00:00:00.000Z',
    sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
    hero: {
      eyebrow: 'زوايا لتصميم وتنفيذ الديكور',
      headlinePrefix: 'نحوّل الأفكار إلى',
      headlineHighlight: 'واقع',
      ctaLabel: 'احجز استشارتك',
      ctaUrl: '',
      backgroundImage: SITE_CONFIG.videos.hero.posterWebp || SITE_CONFIG.videos.hero.poster,
      videoSrc: SITE_CONFIG.videos.hero.src,
    },
    sectorsSection: {
      heading: 'حلول إبداعية بلا حدود',
      subtitle: 'نصمم وننفذ مساحات استثنائية مصممة خصيصاً لطبيعة كل قطاع وهوية مشروعه.',
      eyebrowLabel: 'قطاع زوايا',
      moreButtonLabel: 'المزيد',
    },
    journeySection: {
      eyebrow: 'منهجية العمل',
      headingPrefix: 'رحلة العميل في',
      headingHighlight: 'زوايا',
      subtitle: 'أربع خطوات هندسية واضحة تحوّل فكرتك إلى واقع ملموس بأعلى معايير الدقة.',
      steps: [
        {
          id: 'consultation-concept',
          stepNumber: '01',
          title: 'المعاينة والفكرة',
          description:
            'دراسة المساحة وفهم ذوقك واحتياجات المشروع لوضع تصور معماري أولي متكامل.',
          iconName: 'Compass',
        },
        {
          id: 'design-3d-vr',
          stepNumber: '02',
          title: 'التصميم 3D والواقع الافتراضي',
          description:
            'تحويل الفكرة إلى مجسم ثلاثي الأبعاد وجولة افتراضية تعيش تفاصيلها قبل التنفيذ.',
          iconName: 'Box',
        },
        {
          id: 'materials-approval',
          stepNumber: '03',
          title: 'اعتماد الخامات',
          description:
            'انتقاء الرخام والأخشاب والإضاءة والتشطيبات بدقة عالية تضمن الفخامة والاستدامة.',
          iconName: 'Layers',
        },
        {
          id: 'execution-handover',
          stepNumber: '04',
          title: 'التنفيذ وتسليم المفتاح',
          description:
            'إشراف هندسي متكامل في الموقع حتى استلام مساحتك جاهزة تماماً كما تخيلتها.',
          iconName: 'KeyRound',
        },
      ],
    },
    reviewsSection: {
      heading: 'آراء وتقييمات عملائنا',
      subtitle: 'ثقة عملائنا هي المعيار الحقيقي لجودة التصميم ودقة التنفيذ في زوايا.',
      formHeading: 'أضف تقييمك الآن',
      formSubtitle: 'شاركنا تجربتك مع فريق زوايا خلال ثوانٍ.',
    },
    testimonialsSection: {
      heading: 'كلمات يعتز بها فريق زوايا',
      subtitle: 'شهادات مختارة من عملائنا وشركائنا حول جودة التصميم والتنفيذ.',
    },
    beyondSection: {
      heading: 'زوايا إبداع يتجدد',
      paragraph:
        'في زوايا، لا حدود للإبداع. نأخذك في رحلة استثنائية تتجاوز الواقع، حيث تلتقي التقنية بالخيال لنصنع تجارب لم تكن تتصورها.',
      imageSrc: '/assets/aistudio/1798335719200_1da9392b.jpg',
      imageAlt: 'فيلا معمارية فاخرة طافية بلمسات ذهبية ومسبح — زوايا إبداع يتجدد',
    },
    clientsSection: {
      heading: 'شركاء النجاح',
    },
    footer: {
      description:
        'مؤسسة زوايا لتصميم وتنفيذ الديكور. نبتكر مساحات سكنية وتجارية تجمع بين الدقة الهندسية، الفخامة العصرية، والتقنيات الافتراضية الحديثة.',
      branchTitle: 'فرع صنعاء — اليمن',
      quickLinksTitle: 'روابط سريعة',
      copyrightText: 'مؤسسة زوايا لتصميم وتنفيذ الديكور — جميع الحقوق محفوظة.',
      locationLine: 'صنعاء، الجمهورية اليمنية',
      backgroundImage: '',
      quickLinks: [
        { id: 'hero', label: 'الرئيسية', href: '#hero', visible: true },
        { id: 'services', label: 'خدماتنا الرئيسية', href: '#services', visible: true },
        { id: 'sectors', label: 'حلول إبداعية بلا حدود', href: '#sectors', visible: true },
        { id: 'reviews', label: 'آراء وتقييمات عملائنا', href: '#reviews', visible: true },
        { id: 'about', label: 'من نحن', href: '#about', visible: true },
        { id: 'stats', label: 'إنجازاتنا', href: '#stats', visible: true },
      ],
    },
    services: buildDefaultServices(),
    sectors: buildDefaultSectors(),
    projects,
    partners: buildDefaultPartners(),
    testimonials: [],
    gallery: buildDefaultGallery(projects),
    stats: buildDefaultStats(),
    contact: {
      phoneDisplay: SITE_CONFIG.contact.phoneDisplay,
      phoneTel: SITE_CONFIG.contact.phoneTel,
      whatsappDisplay: SITE_CONFIG.contact.whatsappDisplay,
      whatsappNumber: SITE_CONFIG.contact.whatsappNumber,
      whatsappMessageAr: SITE_CONFIG.whatsappDefaultMessage.ar,
      email: SITE_CONFIG.contact.email,
      addressAr: SITE_CONFIG.contact.address.ar,
      googleMapsUrl: SITE_CONFIG.contact.googleMapsUrl,
      instagramUrl: SITE_CONFIG.contact.instagramUrl,
      facebookUrl: SITE_CONFIG.contact.facebookUrl,
      workingHoursAr: SITE_CONFIG.contact.hours.ar,
      showWorkingHours: false,
    },
    settings: {
      siteNameAr: SITE_CONFIG.brand.nameAr,
      siteNameEn: SITE_CONFIG.brand.nameEn,
      logoPrimarySrc: SITE_CONFIG.brand.logoPath,
      logoSecondarySrc: SITE_CONFIG.brand.logoWebpPath,
      faviconSrc: SITE_CONFIG.brand.faviconPath,
      seoTitle: 'ZAWAYA | زوايا لتصميم وتنفيذ الديكور — اليمن',
      seoDescription:
        'مؤسسة زوايا لتصميم وتنفيذ الديكور في صنعاء، اليمن. تصميم معماري، تصميم داخلي وخارجي، تصميم محلات تجارية، تنفيذ ديكورات وتشطيبات واستشارات هندسية متكاملة.',
      headerNavLinks: [
        { id: 'hero', label: 'الرئيسية', href: '#hero', visible: true },
        { id: 'reviews', label: 'آراء العملاء', href: '#reviews', visible: true },
        { id: 'about', label: 'من نحن', href: '#about', visible: true },
        { id: 'contact', label: 'اتصل بنا', href: '#contact', visible: true },
      ],
    },
  };
}
