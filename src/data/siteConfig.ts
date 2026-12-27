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
  srcWebm?: string;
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
    logoPath: '/assets/aistudio/_______________126529da.png',
    logoWebpPath: '/assets/logo/zawaya-gold.webp',
    faviconPath: '/assets/logo/zawaya-gold-favicon.png',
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
    ar: 'مرحباً بكم في زوايا للهندسة وتصميم وتنفيذ الديكور. أرغب في الاستفسار عن خدماتكم وتقديم تفاصيل مشروعي. أرجو التواصل معي.',
    en: 'Hello ZAWAYA Engineering, Design & Interior Execution.\nI would like to inquire about your services and share my project details. Please get in touch with me.',
  },
  videos: {
    hero: {
      src: '/assets/videos/hero/zawaya-hero-luxury.mp4',
      srcWebm: '/assets/videos/hero/zawaya-hero-luxury.webm',
      poster: '/assets/videos/hero/poster-luxury.jpg',
      posterWebp: '/assets/videos/hero/poster-luxury.webp',
      fallbackImage: '/assets/videos/hero/poster-luxury.jpg',
      alt: {
        ar: 'جولة سينمائية لتصميم داخلي معماري فاخر بالرخام والخشب والإضاءة المعمارية — مؤسسة زوايا',
        en: 'Cinematic luxury interior architectural walkthrough with marble, walnut wood, and warm lighting — ZAWAYA',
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
    vr: {
      src: '/assets/videos/vr/virtual-reality-studio.mp4',
      srcWebm: '/assets/videos/vr/virtual-reality-studio.webm',
      poster: '/assets/videos/vr/poster-vr-studio.jpg',
      posterWebp: '/assets/videos/vr/poster-vr-studio.webp',
      fallbackImage: '/assets/videos/vr/poster-vr-studio.jpg',
      alt: {
        ar: 'استوديو زوايا لتقنيات الواقع الافتراضي VR مع نظارة ومجسم ومخططات معمارية فاخرة',
        en: 'ZAWAYA virtual reality studio with VR headset, architectural model, blueprints, and interactive interior display',
      },
    } satisfies VideoAsset,
    gaming: {
      src: '/assets/videos/gaming/gaming-room-luxury.mp4',
      srcWebm: '/assets/videos/gaming/gaming-room-luxury.webm',
      poster: '/assets/videos/gaming/poster-gaming-room.jpg',
      posterWebp: '/assets/videos/gaming/poster-gaming-room.webp',
      fallbackImage: '/assets/videos/gaming/poster-gaming-room.jpg',
      alt: {
        ar: 'عرض مرئي لتصميم وتنفيذ غرف الجيمنج الفاخرة بعزل صوتي وإضاءة معمارية LED من زوايا',
        en: 'Visual reel of ZAWAYA luxury acoustic gaming room with architectural LED lighting and triple-monitor setup',
      },
    } satisfies VideoAsset,
    coffee: {
      src: '/assets/videos/coffee/coffee-corner-home.mp4',
      srcWebm: '/assets/videos/coffee/coffee-corner-home.webm',
      poster: '/assets/videos/coffee/poster-home-coffee.jpg',
      posterWebp: '/assets/videos/coffee/poster-home-coffee.webp',
      fallbackImage: '/assets/videos/coffee/poster-home-coffee.jpg',
      alt: {
        ar: 'تصميم وتنفيذ ركن قهوة منزلي فاخر بكونتر رخام طبيعي وأرفف خشبية دافئة وإضاءة LED مخفية من زوايا',
        en: 'Architectural interior design of a luxury home coffee corner with natural marble counter, warm walnut shelves, and concealed LED lighting by ZAWAYA',
      },
    } satisfies VideoAsset,
    virtualTours: {
      src: '/assets/aistudio/127983-739777069_medium_04292415.mp4',
      poster: '/assets/videos/virtual-tours/poster-3d-villa.jpg',
      posterWebp: '/assets/videos/virtual-tours/poster-3d-villa.webp',
      fallbackImage: '/assets/videos/virtual-tours/poster-3d-villa.jpg',
      alt: {
        ar: 'جولة افتراضية ثلاثية الأبعاد داخل فيلا عصرية فاخرة بمسبح وشلال مائي وتصميم داخلي راقٍ من زوايا',
        en: 'Interactive 3D architectural virtual tour inside a modern luxury villa with pool, waterfall, and refined interiors by ZAWAYA',
      },
    } satisfies VideoAsset,
    interiorExterior: {
      src: '/assets/aistudio/gemini_generated_video_cc63017f_b62e22c2.mp4',
      poster: '/assets/videos/interior-exterior/poster-interior-exterior-new.jpg',
      posterWebp: '/assets/videos/interior-exterior/poster-interior-exterior-new.webp',
      fallbackImage: '/assets/videos/interior-exterior/poster-interior-exterior-new.jpg',
      alt: {
        ar: 'عرض مرئي لخدمة التصميم والتنفيذ الداخلي والخارجي من مؤسسة زوايا',
        en: 'Visual reel of ZAWAYA interior and exterior design and execution service',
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
