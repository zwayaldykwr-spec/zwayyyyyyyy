import type { LocalizedText } from './siteConfig';

export type PortfolioCategoryId =
  | 'all'
  | 'interior'
  | 'exterior'
  | 'shops'
  | 'offices'
  | 'homes'
  | 'commercial';

export interface ProjectImage {
  src: string;
  alt: LocalizedText;
  caption?: LocalizedText;
}

export interface PortfolioProject {
  id: string;
  title: LocalizedText;
  primaryCategory: Exclude<PortfolioCategoryId, 'all'>;
  categories: Exclude<PortfolioCategoryId, 'all'>[];
  description: LocalizedText;
  images: ProjectImage[];
  services: LocalizedText[];
  featured?: boolean;
  /** Editorial layout proportion hint for the home showcase */
  layoutVariant?: 'wide' | 'tall' | 'standard';
}

export interface PortfolioCategoryFilter {
  id: PortfolioCategoryId;
  label: LocalizedText;
}

export const PORTFOLIO_CATEGORIES: PortfolioCategoryFilter[] = [
  { id: 'all', label: { ar: 'جميع الأعمال', en: 'All Works' } },
  { id: 'interior', label: { ar: 'التصميم الداخلي', en: 'Interior Design' } },
  { id: 'exterior', label: { ar: 'التصميم الخارجي', en: 'Exterior Design' } },
  { id: 'shops', label: { ar: 'المحلات والمعارض', en: 'Shops & Showrooms' } },
  { id: 'offices', label: { ar: 'المكاتب والاستقبالات', en: 'Offices & Receptions' } },
  { id: 'homes', label: { ar: 'المجالس والمنازل', en: 'Majlis & Homes' } },
  { id: 'commercial', label: { ar: 'المشاريع التجارية', en: 'Commercial Projects' } },
];

/**
 * Real portfolio projects using exclusively the verified official ZAWAYA images provided.
 * Titles are factual descriptions without fabricated dates or unverified locations.
 */
export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'contemporary-formal-majlis',
    title: {
      ar: 'مجلس استقبال عصري بتفاصيل الرخام والخشب',
      en: 'Contemporary Formal Majlis with Marble & Wood Detailing',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'تصميم داخلي لمجلس استقبال فسيح يجمع بين الأرضيات الرخامية المزخرفة والتكسيات الخشبية المضلعة والأسقف الديكورية ذات الإضاءة المخفية وتفاصيل الشامباني.',
      en: 'A formal reception majlis pairing inlaid marble flooring, fluted timber wall paneling, recessed cove ceilings, and refined champagne metallic accents.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288676761_232917b0.jpg',
        alt: {
          ar: 'مجلس استقبال عصري فاخر من تصميم زوايا بتفاصيل الرخام والأخشاب والثريا الذهبية',
          en: 'Contemporary formal majlis designed by ZAWAYA featuring marble medallion floor and sculptural chandelier',
        },
      },
    ],
    services: [
      { ar: 'تصميم المجالس', en: 'Formal Majlis Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تصميم الأسقف الديكورية', en: 'Decorative Ceiling Design' },
    ],
    featured: true,
    layoutVariant: 'wide',
  },
  {
    id: 'ibraheem-al-qurashi-boutique',
    title: {
      ar: 'معرض إبراهيم القرشي للعطور',
      en: 'Ibraheem Al Qurashi Perfume Showroom',
    },
    primaryCategory: 'shops',
    categories: ['shops', 'commercial', 'interior'],
    description: {
      ar: 'تصميم معرض تجاري للعطور داخل مركز تسوق بواجهة زجاجية ممتدة وتفاصيل معدنية فاخرة مع أرفف عرض مضاءة وكونتر رخامي متناغم.',
      en: 'Luxury mall perfume boutique crafted with a frameless glass facade, champagne brass trim, backlit marble shelving, and custom display counters.',
    },
    images: [
      {
        src: '/assets/aistudio/1797289645543_e3a7a4f8.jpg',
        alt: {
          ar: 'تصميم معرض إبراهيم القرشي للعطور بواجهة زجاجية وتكسيات رخام وإضاءة عرض',
          en: 'Ibraheem Al Qurashi perfume showroom designed by ZAWAYA with illuminated shelves and marble counters',
        },
      },
    ],
    services: [
      { ar: 'تصميم المحلات التجارية', en: 'Retail Store Design' },
      { ar: 'تصميم المولات والمعارض', en: 'Showroom Design' },
      { ar: 'تصميم الأثاث والفرش', en: 'Custom Display Millwork' },
    ],
    featured: true,
    layoutVariant: 'standard',
  },
  {
    id: 'united-insurance-branch',
    title: {
      ar: 'فرع المتحدة للتأمين — تصميم وتنفيذ متكامل',
      en: 'United Insurance Branch — Concept, Facade & Execution',
    },
    primaryCategory: 'offices',
    categories: ['offices', 'commercial', 'exterior', 'interior'],
    description: {
      ar: 'مشروع متكامل يشمل تصميم الواجهة الخارجية واستقبال خدمة العملاء وصولاً إلى التنفيذ الفعلي على أرض الواقع بتناغم بين الكونتر المنحني والإضاءة المعمارية وهوية المؤسسة.',
      en: 'An end-to-end commercial project spanning exterior storefront design, curved luminous reception concept, and completed real-world branch execution.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288729221_94a12205.jpg',
        alt: {
          ar: 'تنفيذ حقيقي لفرع المتحدة للتأمين بكونتر خدمة عملاء مضلع وإضاءة سقفية',
          en: 'Completed real-life execution of United Insurance customer service branch by ZAWAYA',
        },
        caption: {
          ar: 'التنفيذ الفعلي على أرض الواقع — صالة خدمة العملاء',
          en: 'Completed On-Site Execution — Customer Service Hall',
        },
      },
      {
        src: '/assets/aistudio/1797288609626_6edd73ab.jpg',
        alt: {
          ar: 'تصور التصميم الداخلي لاستقبال المتحدة للتأمين بكونتر أبيض منحنٍ مضاء',
          en: 'Interior design render for United Insurance curved luminous reception counter',
        },
        caption: {
          ar: 'التصميم الداخلي — صالة الاستقبال والكونتر المنحني',
          en: 'Interior Design Concept — Curved Reception Desk',
        },
      },
      {
        src: '/assets/aistudio/1797289076723_dd319cd0.jpg',
        alt: {
          ar: 'تصميم الواجهة الخارجية لفرع المتحدة للتأمين مع درج رخامي وإضاءة معمارية',
          en: 'Exterior storefront design for United Insurance with marble steps and linear lighting',
        },
        caption: {
          ar: 'تصميم الواجهة الخارجية والمدخل الرئيسي',
          en: 'Exterior Facade & Main Entrance Design',
        },
      },
    ],
    services: [
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Offices & Reception Design' },
      { ar: 'تصميم الواجهات', en: 'Facade Design' },
      { ar: 'تنفيذ الديكورات', en: 'Decor Execution' },
      { ar: 'أعمال التشطيب', en: 'Turnkey Finishing' },
    ],
    featured: true,
    layoutVariant: 'wide',
  },
  {
    id: 'master-bedroom-suite',
    title: {
      ar: 'جناح غرفة نوم رئيسية ومعيشة خاصة',
      en: 'Master Bedroom Suite & Private Lounge',
    },
    primaryCategory: 'interior',
    categories: ['interior', 'homes'],
    description: {
      ar: 'تصميم داخلي هادئ لجناح نوم رئيسي يتصل بصالة معيشة خاصة، مع درجات البيج الدافئ، قواطع خشبية مضاءة، أسقف جبسية منحنية، وإضاءة معلقة مدروسة.',
      en: 'A tranquil master suite seamlessly flowing into a private sitting area, shaped with warm neutral upholstery, illuminated timber shelving, and sculpted ceiling coves.',
    },
    images: [
      {
        src: '/assets/aistudio/1797289141131_6dcdbbfe.jpg',
        alt: {
          ar: 'غرفة نوم رئيسية فاخرة بدرجات دافئة وسقف جبسي منحنٍ بإضاءة مخفية',
          en: 'Luxury master bedroom suite with curved recessed ceiling lighting and warm neutral tones',
        },
        caption: {
          ar: 'منطقة النوم الرئيسية وتفاصيل السقف والإضاءة',
          en: 'Master Bedroom Area & Cove Lighting',
        },
      },
      {
        src: '/assets/aistudio/1797288567923_927761dc.jpg',
        alt: {
          ar: 'صالة معيشة خاصة متصلة بغرفة النوم مع قاطع خشبي مضاء',
          en: 'Private living lounge connected to master bedroom with illuminated oak display niche',
        },
        caption: {
          ar: 'الجلسة الخاصة والفاصل الخشبي المضاء',
          en: 'Private Sitting Area & Illuminated Timber Partition',
        },
      },
    ],
    services: [
      { ar: 'تصميم غرف النوم', en: 'Bedroom Suite Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تصميم الأثاث والفرش', en: 'Furniture & Styling' },
    ],
    featured: true,
    layoutVariant: 'standard',
  },
  {
    id: 'villa-facade-entrance',
    title: {
      ar: 'واجهة فيلا سكنية ومدخل معماري مهيب',
      en: 'Residential Villa Facade & Grand Portal',
    },
    primaryCategory: 'exterior',
    categories: ['exterior', 'homes'],
    description: {
      ar: 'تصميم معماري خارجي لمبنى سكني بتكسيات حجرية متناسقة، مدخل مزدوج الارتفاع مؤطّر بأعمدة وإضاءة ليلية خطية تبرز تدرج الدرج وتكوين الكتل.',
      en: 'Contemporary neoclassical stone-clad villa facade featuring a double-height architectural entrance portal, columns, illuminated steps, and coordinated site paving.',
    },
    images: [
      {
        src: '/assets/aistudio/FB_IMG_1797286393973_1d6b8ea5.jpg',
        alt: {
          ar: 'تصميم واجهة فيلا سكنية ومدخل رئيسي مضاء في المساء من أعمال زوايا',
          en: 'Twilight exterior facade and grand entrance portal of residential villa by ZAWAYA',
        },
      },
    ],
    services: [
      { ar: 'التصاميم المعمارية', en: 'Architectural Design' },
      { ar: 'تصميم الواجهات', en: 'Facade Design' },
      { ar: 'تنسيق المواقع', en: 'Site Landscaping' },
    ],
    featured: true,
    layoutVariant: 'wide',
  },
  {
    id: 'villa-courtyard-pergola',
    title: {
      ar: 'تنسيق حوش فيلا مع برجولا خشبية ومسطح مائي',
      en: 'Villa Courtyard Landscape, Timber Pergola & Water Basin',
    },
    primaryCategory: 'exterior',
    categories: ['exterior', 'homes'],
    description: {
      ar: 'تصميم خارجي وتنسيق موقع لفناء منزلي يضم جلسة مظللة ببرجولا خشبية ومسطحاً مائياً مدمجاً وممرات حجرية هندسية محاطة بالمسطحات الخضراء.',
      en: 'Residential courtyard landscape combining a slatted timber pergola lounge, integrated plunge water basin, geometric stepping stones, and architectural planters.',
    },
    images: [
      {
        src: '/assets/aistudio/1797289885237_d9471275.jpg',
        alt: {
          ar: 'منظور علوي لتنسيق حوش فيلا مع برجولا خشبية وجلسة خارجية ومسبح صغير',
          en: 'Aerial view of villa courtyard featuring timber pergola seating and integrated water pool',
        },
      },
    ],
    services: [
      { ar: 'التصميم الخارجي', en: 'Exterior Design' },
      { ar: 'تنسيق المواقع', en: 'Site Planning & Landscaping' },
      { ar: 'التصاميم المعمارية', en: 'Architectural Design' },
    ],
    featured: true,
    layoutVariant: 'standard',
  },
  {
    id: 'outdoor-courtyard-cafe',
    title: {
      ar: 'فناء وكافيه خارجي بلمسة حجرية معاصرة',
      en: 'Architectural Outdoor Courtyard & Cafe Pavilion',
    },
    primaryCategory: 'commercial',
    categories: ['commercial', 'exterior'],
    description: {
      ar: 'مساحة ضيافة وكافيه خارجي تمزج بين الجدار الحجري التراثي والأقواس السوداء المضاءة وممر خرساني متدرج محاط بالشلالات الجدارية والنباتات.',
      en: 'Open-air hospitality courtyard uniting heritage stone masonry with backlit dark steel arches, stepped walkways, water features, and minimalist lighting.',
    },
    images: [
      {
        src: '/assets/aistudio/1797289029090_1cb731d4.jpg',
        alt: {
          ar: 'تصميم فناء وكافيه خارجي مع أقواس مضاءة وممر حجري ونباتات طبيعية',
          en: 'Outdoor architectural cafe courtyard with illuminated arches, stone wall, and water feature',
        },
      },
    ],
    services: [
      { ar: 'تصميم الكافيهات والمساحات التجارية', en: 'Cafes & Commercial Spaces' },
      { ar: 'التصميم الخارجي', en: 'Exterior Design' },
      { ar: 'تنسيق المواقع', en: 'Site Landscaping' },
    ],
    featured: true,
    layoutVariant: 'tall',
  },
  {
    id: 'zircon-dental-reception',
    title: {
      ar: 'استقبال مركز زركون لتقويم وزراعة الأسنان',
      en: 'Zircon Dental Center Reception',
    },
    primaryCategory: 'offices',
    categories: ['offices', 'interior', 'commercial'],
    description: {
      ar: 'تصميم استقبال لمركز طبي تخصصي يعتمد على كونتر يجمع بين الرخام الطبيعي والخشب الدافئ، مع جدار هندسي مضاء بإضاءة غير مباشرة وخطوط إضاءة سقفية.',
      en: 'Specialist dental clinic reception centered on a marble-and-oak desk, geometric backlit wall relief, and crisp linear architectural lighting.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288921223_fda88067.jpg',
        alt: {
          ar: 'استقبال مركز زركون لطب الأسنان بكونتر رخامي وخشبي وجدار هندسي مضاء',
          en: 'Zircon Dental clinic reception with marble and wood counter and backlit geometric wall',
        },
      },
    ],
    services: [
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Reception Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تنفيذ الديكورات', en: 'Decor Execution' },
    ],
    featured: true,
    layoutVariant: 'standard',
  },
  {
    id: 'al-anqari-travel-reception',
    title: {
      ar: 'استقبال مجموعة العنقري الدولية للسفر والسياحة',
      en: 'Al-Anqari International Travel Agency Reception',
    },
    primaryCategory: 'offices',
    categories: ['offices', 'commercial'],
    description: {
      ar: 'مقترحان تصميميان لصالة استقبال وكالة سفر دولية، يبرزان التباين بين الخطوط الهندسية الجريئة والانحناءات العضوية ضمن تكسيات خشبية ورخامية متكاملة.',
      en: 'Two distinct architectural reception concepts for an international travel agency, balancing crisp angular lines and curved wood-slat canopies against marble surrounds.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288885939_b9962fb6.jpg',
        alt: {
          ar: 'تصميم استقبال مجموعة العنقري الدولية بخطوط هندسية مضاءة وتكسيات خشبية',
          en: 'Al-Anqari travel agency reception concept with diagonal illuminated framing and wood slats',
        },
        caption: {
          ar: 'المقترح التصميمي الأول — خطوط هندسية ديناميكية',
          en: 'Concept A — Dynamic Architectural Geometry',
        },
      },
      {
        src: '/assets/aistudio/1797288792203_c09a8efb.jpg',
        alt: {
          ar: 'تصميم استقبال مجموعة العنقري الدولية بمظلة خشبية وانحناءات جدارية',
          en: 'Al-Anqari travel agency reception concept with slatted timber canopy and curved backdrop',
        },
        caption: {
          ar: 'المقترح التصميمي الثاني — مظلة خشبية وانحناءات انسيابية',
          en: 'Concept B — Slatted Wood Canopy & Fluid Curves',
        },
      },
    ],
    services: [
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Offices & Reception Design' },
      { ar: 'التصميم التجاري', en: 'Commercial Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'al-millionaire-grooming-facade',
    title: {
      ar: 'واجهة مركز المليونير للحلاقة والعناية بالرجل',
      en: "Al-Millionaire Men's Grooming Center Facade",
    },
    primaryCategory: 'shops',
    categories: ['shops', 'exterior', 'commercial'],
    description: {
      ar: 'واجهة تجارية جريئة بطابع معاصر تجمع بين الشبكة الهندسية الداكنة والإضاءة الخطية الرأسية ومدخل زجاجي يكشف عمق المساحة الداخلية.',
      en: 'Bold contemporary retail facade uniting dark geometric latticework, vertical architectural lighting, and a clear glass entry framing the stone interior.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288986664_59489fa3.jpg',
        alt: {
          ar: 'تصميم واجهة مركز المليونير للحلاقة والعناية بالرجل بأقواس سوداء مضاءة',
          en: "Al-Millionaire Men's Grooming Center black and champagne architectural storefront",
        },
      },
    ],
    services: [
      { ar: 'تصميم المحلات التجارية', en: 'Retail Store Design' },
      { ar: 'تصميم الواجهات', en: 'Facade Design' },
    ],
    featured: false,
    layoutVariant: 'tall',
  },
  {
    id: 'chicken-hut-restaurant',
    title: {
      ar: 'تصميم داخلي لمطعم تشيكن هت',
      en: 'Chicken Hut Restaurant Interior',
    },
    primaryCategory: 'commercial',
    categories: ['commercial', 'shops', 'interior'],
    description: {
      ar: 'تصميم مطعم وجبات سريعة بهوية بصرية حيوية، سقف صناعي مكشوف بإضاءات هندسية متتابعة، كونتر طلبات مضلع، ومناطق جلوس مريحة بإرشادات واضحة للحركة.',
      en: 'Fast-casual restaurant interior defined by chevron linear ceiling lighting, fluted service counter, velvet dining seating, and clear guest wayfinding.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288511841_8b815f21.jpg',
        alt: {
          ar: 'التصميم الداخلي لمطعم تشيكن هت بإضاءات سقف هندسية وجلسات مريحة',
          en: 'Chicken Hut restaurant dining aisle with geometric chevron LED ceiling and marble floor',
        },
        caption: {
          ar: 'صالة الطعام والإضاءة الهندسية للسقف',
          en: 'Dining Hall & Chevron Ceiling Lighting',
        },
      },
      {
        src: '/assets/aistudio/1797289190680_160a12bd.jpg',
        alt: {
          ar: 'منطقة الكونتر والطلبات في مطعم تشيكن هت مع نباتات معلقة وإضاءة حديثة',
          en: 'Chicken Hut ordering counter with fluted cladding and suspended greenery',
        },
        caption: {
          ar: 'كونتر الطلبات وتفاصيل النباتات المعلقة',
          en: 'Ordering Counter & Suspended Greenery',
        },
      },
    ],
    services: [
      { ar: 'تصميم الكافيهات والمساحات التجارية', en: 'Hospitality & Restaurant Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تنفيذ الديكورات', en: 'Decor Execution' },
    ],
    featured: false,
    layoutVariant: 'tall',
  },
  {
    id: 'executive-office-marble',
    title: {
      ar: 'مكتب إداري تنفيذي بتكسيات الخشب والرخام',
      en: 'Executive Office with Timber Slats & Marble Backdrop',
    },
    primaryCategory: 'offices',
    categories: ['offices', 'interior'],
    description: {
      ar: 'تصميم مكتب إداري أنيق يجمع بين جدار رخامي بارز وتجويفات مقوّسة مضاءة وتكسيات خشبية دافئة مع إضاءة سقفية موجهة لبيئة عمل احترافية.',
      en: 'Refined executive office combining a marble centerpiece wall, illuminated arched niches, fluted oak joinery, and architectural track lighting.',
    },
    images: [
      {
        src: '/assets/aistudio/1797288447868_92c03f2c.jpg',
        alt: {
          ar: 'تصميم مكتب إداري تنفيذي بجدار رخامي وتكسيات خشبية وإضاءة مخفية',
          en: 'Executive office interior with marble feature wall, wood slats, and illuminated arched niches',
        },
      },
    ],
    services: [
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Executive Office Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تصميم الأثاث والفرش', en: 'Bespoke Office Furniture' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'modern-barber-lounge',
    title: {
      ar: 'استقبال صالون حلاقة عصري بخامات المايكروسمنت والخشب',
      en: 'Minimalist Barber Lounge Reception in Microcement & Oak',
    },
    primaryCategory: 'shops',
    categories: ['shops', 'offices', 'commercial'],
    description: {
      ar: 'مساحة استقبال عصرية تجمع بين كونتر مايكروسمنت منحنٍ بإضاءة سفلية دافئة وشرائح خشب البلوط وإضاءات خطية معلقة بطابع هادئ ومتوازن.',
      en: 'Contemporary grooming reception uniting a curved microcement desk with warm under-lighting, vertical oak slats, marble accent backdrop, and suspended linear fixtures.',
    },
    images: [
      {
        src: '/assets/aistudio/1797289262511_c1c87630.jpg',
        alt: {
          ar: 'تصميم استقبال صالون حلاقة عصري بكونتر إسمنتي منحنٍ وخشب طبيعي وإضاءات خطية',
          en: 'Modern barber lounge reception with curved microcement counter, wood slats, and suspended linear lights',
        },
      },
    ],
    services: [
      { ar: 'تصميم المحلات التجارية', en: 'Retail & Salon Design' },
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Reception Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
];
