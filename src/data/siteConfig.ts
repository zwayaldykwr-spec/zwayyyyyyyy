export type Language = 'ar' | 'en';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface ImpactStat {
  id: string;
  target: number;
  prefix?: string;
  suffix?: string;
  /** Exact visual order for Arabic RTL and English LTR */
  displayPrefixAr?: string;
  displaySuffixAr?: string;
  displayPrefixEn?: string;
  displaySuffixEn?: string;
  label: LocalizedText;
}

export interface VideoAsset {
  src: string;
  poster: string;
  posterWebp?: string;
  posterAvif?: string;
  fallbackImage: string;
  alt: LocalizedText;
}

export const SITE_CONFIG = {
  brand: {
    nameAr: 'زوايا',
    nameEn: 'ZAWAYA',
    combined: 'ZAWAYA | زوايا',
    officialSubtitle: {
      ar: 'للهندسة والتصميم وتنفيذ الديكور',
      en: 'Engineering, Design & Interior Execution',
    },
    logoPath: '/assets/logo/zawaya-logo.png',
    logoWebpPath: '/assets/logo/zawaya-logo.webp',
    faviconPath: '/assets/logo/favicon.png',
  },
  contact: {
    country: { ar: 'الجمهورية اليمنية', en: 'Republic of Yemen' },
    city: { ar: 'صنعاء', en: "Sana'a" },
    address: {
      ar: 'صنعاء، شارع الخمسين، جوار فندق شهران، باتجاه الجامعة اللبنانية، جوار الفخامة متعهد حفلات.',
      en: "Sana'a, Al-Khamsin Street, next to Shahran Hotel, toward the Lebanese University, beside Al-Fakhama Event Planners.",
    },
    email: 'zawaya40@gmail.com',
    phoneDisplay: '775007300',
    phoneTel: '+967775007300',
    whatsappDisplay: '735400000',
    whatsappNumber: '967735400000',
    whatsappBaseUrl: 'https://wa.me/967735400000',
    googleMapsUrl: 'https://maps.app.goo.gl/y2mB7ScWaF3ms5tE6',
    googleMapsEmbedQuery: "Sana'a+Khamsin+Street+Yemen",
    instagramHandle: 'zawaya_interior_',
    instagramUrl: 'https://www.instagram.com/zawaya_interior_?igsh=dGVnOWV1ZXpvcDJv',
    facebookHandle: 'zawayayem',
    facebookUrl: 'https://www.facebook.com/zawayayem?mibextid=ZbWKwL',
    hours: {
      ar: 'متاح 24 ساعة يومياً، طوال أيام الأسبوع',
      en: 'Available 24 hours a day, 7 days a week',
    },
    hoursShort: {
      ar: 'متاحون 24 ساعة يومياً',
      en: 'Open 24 Hours Daily',
    },
  },
  whatsappDefaultMessage: {
    ar: 'مرحباً بكم في زوايا للهندسة والتصميم وتنفيذ الديكور.\nأرغب في الاستفسار عن خدماتكم وتقديم تفاصيل مشروعي. أرجو التواصل معي.',
    en: 'Hello ZAWAYA Engineering, Design & Interior Execution.\nI would like to inquire about your services and share my project details. Please get in touch with me.',
  },
  videos: {
    hero: {
      src: '/assets/videos/hero/zawaya-hero.mp4',
      poster: '/assets/videos/hero/poster.jpg',
      posterWebp: '/assets/videos/hero/poster.webp',
      posterAvif: '/assets/videos/hero/poster.avif',
      fallbackImage: '/assets/aistudio/1797288676761_232917b0.jpg',
      alt: {
        ar: 'عرض مرئي لمشاريع مؤسسة زوايا في التصميم الداخلي والمعماري وتنفيذ الديكور',
        en: 'Visual showcase of ZAWAYA architectural, interior, and decor execution projects',
      },
    } satisfies VideoAsset,
    aboutMain: {
      src: '/assets/videos/about/zawaya-showcase.mp4',
      poster: '/assets/videos/about/poster.jpg',
      posterWebp: '/assets/videos/about/poster.webp',
      posterAvif: '/assets/videos/about/poster.avif',
      fallbackImage: '/assets/aistudio/1797289029090_1cb731d4.jpg',
      alt: {
        ar: 'مقتطفات من أعمال مؤسسة زوايا للديكور والتصميم الهندسي',
        en: 'Highlights from ZAWAYA architectural and interior design portfolio',
      },
    } satisfies VideoAsset,
    architecture: {
      src: '/assets/videos/architecture/architecture.mp4',
      poster: '/assets/videos/architecture/poster.jpg',
      posterWebp: '/assets/videos/architecture/poster.webp',
      posterAvif: '/assets/videos/architecture/poster.avif',
      fallbackImage: '/assets/aistudio/FB_IMG_1797286393973_1d6b8ea5.jpg',
      alt: {
        ar: 'التصميم المعماري والهندسي للفلل والمباني والواجهات وتنسيق المواقع',
        en: 'Architectural and engineering design for villas, facades, and landscapes',
      },
    } satisfies VideoAsset,
    interior: {
      src: '/assets/videos/interior/interior.mp4',
      poster: '/assets/videos/interior/poster.jpg',
      posterWebp: '/assets/videos/interior/poster.webp',
      posterAvif: '/assets/videos/interior/poster.avif',
      fallbackImage: '/assets/aistudio/1797289141131_6dcdbbfe.jpg',
      alt: {
        ar: 'التصميم الداخلي والديكور للمجالس وغرف النوم والمساحات السكنية',
        en: 'Interior design and decor for majlis lounges, bedrooms, and residences',
      },
    } satisfies VideoAsset,
    commercial: {
      src: '/assets/videos/commercial/commercial.mp4',
      poster: '/assets/videos/commercial/poster.jpg',
      posterWebp: '/assets/videos/commercial/poster.webp',
      posterAvif: '/assets/videos/commercial/poster.avif',
      fallbackImage: '/assets/aistudio/1797289645543_e3a7a4f8.jpg',
      alt: {
        ar: 'التصميم التجاري للمحلات والمعارض والكافيهات والمكاتب',
        en: 'Commercial design for retail shops, showrooms, cafes, and offices',
      },
    } satisfies VideoAsset,
    execution: {
      src: '/assets/videos/execution/execution.mp4',
      poster: '/assets/videos/execution/poster.jpg',
      posterWebp: '/assets/videos/execution/poster.webp',
      posterAvif: '/assets/videos/execution/poster.avif',
      fallbackImage: '/assets/aistudio/1797288729221_94a12205.jpg',
      alt: {
        ar: 'تنفيذ المشاريع والتشطيبات والرخام والإضاءة والإشراف الهندسي',
        en: 'Project execution, finishing works, marble, lighting, and supervision',
      },
    } satisfies VideoAsset,
  },
  /** Independent statistics data source for easy future updates */
  impactStats: [
    {
      id: 'clients',
      target: 150,
      displayPrefixAr: '+',
      displaySuffixAr: '',
      displayPrefixEn: '+',
      displaySuffixEn: '',
      label: {
        ar: 'عميل نفخر بثقته',
        en: 'Clients Proud to Trust Us',
      },
    },
    {
      id: 'projects',
      target: 200,
      displayPrefixAr: '',
      displaySuffixAr: '',
      displayPrefixEn: '',
      displaySuffixEn: '',
      label: {
        ar: 'مشروع تم إنجازه',
        en: 'Completed Projects',
      },
    },
    {
      id: 'partnerships',
      target: 40,
      displayPrefixAr: '',
      displaySuffixAr: '+',
      displayPrefixEn: '',
      displaySuffixEn: '+',
      label: {
        ar: 'شراكة ناجحة',
        en: 'Successful Partnerships',
      },
    },
  ] satisfies ImpactStat[],
} as const;
