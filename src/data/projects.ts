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
  {
    id: 'furniture-living-set-ensemble',
    title: {
      ar: 'طقم صالة معيشة مخصص بالرخام والخشب الدافئ',
      en: 'Bespoke Living Room Furniture Ensemble in Marble & Warm Oak',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'تشكيلة أثاث مخصصة لصالة المعيشة تضم أريكة منحنية بقماش البوكلية الدافئ، كراسي جانبية من الجلد والخشب الطبيعي، طاولة وسط من حجر الترافرتين بقواعد نحاسية، وبوفيه خشبي مضلع.',
      en: 'Custom living room furniture featuring a sculpted curved bouclé sofa, walnut and leather armchairs, a honed travertine coffee table with brushed brass legs, and a fluted oak console.',
    },
    images: [
      {
        src: '/assets/sectors/furniture-living-set-marble.jpg',
        alt: {
          ar: 'طقم أثاث صالة معيشة فاخر بأريكة منحنية وطاولة رخام ترافرتين من زوايا',
          en: 'Bespoke luxury living room furniture with curved bouclé sofa and travertine coffee table',
        },
      },
    ],
    services: [
      { ar: 'تصميم الأثاث والفرش', en: 'Custom Furniture Design' },
      { ar: 'تنفيذ الأثاث الخاص', en: 'Bespoke Furniture Craftsmanship' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'furniture-dining-walnut-set',
    title: {
      ar: 'طقم طعام رسمي من خشب الجوز وتفاصيل الشامباني',
      en: 'Bespoke Formal Dining Set in American Walnut & Champagne Brass',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'طاولة طعام مصممة حسب الطلب من خشب الجوز الطبيعي مع قواعد معمارية وتطعيمات معدنية ذهبية، ثمانية كراسٍ مكسوة بالمخمل الهادئ، وبوفيه جانبي بسطح رخامي متناغم.',
      en: 'Custom solid walnut dining table with sculptural base and champagne brass accents, paired with eight curved-back velvet chairs and a marble-topped oak sideboard.',
    },
    images: [
      {
        src: '/assets/sectors/furniture-dining-walnut-brass.jpg',
        alt: {
          ar: 'طقم طاولة طعام فاخرة من خشب الجوز مع كراسٍ مخملية وبوفيه رخامي من زوايا',
          en: 'Luxury custom walnut dining table set with velvet chairs and marble sideboard',
        },
      },
    ],
    services: [
      { ar: 'تصميم الأثاث والفرش', en: 'Custom Furniture Design' },
      { ar: 'تفصيل غرف الطعام', en: 'Bespoke Dining Furniture' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'furniture-bedroom-dressing-suite',
    title: {
      ar: 'أثاث غرفة نوم وخزانة زجاجية بتفاصيل رخامية',
      en: 'Bespoke Bedroom Furniture, Glass Wardrobe & Marble Vanity',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'تنفيذ متكامل لأثاث غرف النوم يشمل سريراً منجداً بتصميم هندسي مريح، خزائن زجاجية مضاءة بإطارات خشب الجوز، وطاولة تزيين معلقة بسطح رخامي ومرآة بإطار ذهبي مصقول.',
      en: 'Custom bedroom joinery combining an upholstered channel-tufted bed, illuminated tinted glass wardrobes in warm walnut, and a floating marble vanity with brushed brass mirror.',
    },
    images: [
      {
        src: '/assets/sectors/furniture-bespoke-dressing-console.jpg',
        alt: {
          ar: 'أثاث غرفة نوم مخصص مع خزائن زجاجية مضاءة وطاولة تزيين رخامية من زوايا',
          en: 'Custom bedroom furniture with lit tinted glass wardrobes and floating marble vanity',
        },
      },
    ],
    services: [
      { ar: 'تفصيل غرف النوم والخزائن', en: 'Custom Bedroom & Wardrobe Joinery' },
      { ar: 'تصميم الأثاث والفرش', en: 'Bespoke Furniture Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'majlis-neoclassical-grand',
    title: {
      ar: 'مجلس استقبال نيو كلاسيك بالرخام والبانوهات الذهبية',
      en: 'Grand Neoclassical Reception Majlis with Marble & Champagne Trim',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'مجلس ضيافة فاخر بارتفاع مزدوج يجمع بين البانوهات الكلاسيكية المطعّمة بشرائح الشامباني الذهبية، أرضيات رخام كلكتا مطعّمة، وجلسات منحنية مصممة خصيصاً مع ثريا دافئة.',
      en: 'Double-height neoclassical formal majlis with ivory boiserie moldings, brushed champagne metal trim, inlaid Calacatta marble floors, and custom curved sofa seating.',
    },
    images: [
      {
        src: '/assets/sectors/majlis-neoclassical-luxury.jpg',
        alt: {
          ar: 'مجلس استقبال نيو كلاسيك فاخر ببانوهات عاجية وتفاصيل ذهبية وأرضية رخامية',
          en: 'Grand neoclassical Arabic majlis reception with ivory moldings and marble floor',
        },
      },
    ],
    services: [
      { ar: 'تصميم المجالس', en: 'Formal Majlis Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تنفيذ الديكورات', en: 'Decor Execution' },
    ],
    featured: false,
    layoutVariant: 'wide',
  },
  {
    id: 'majlis-modern-travertine-wood',
    title: {
      ar: 'مجلس عصري فاخر بتكسيات الخشب المضلع والرخام',
      en: 'Contemporary Luxury Majlis with Fluted Walnut & Travertine Marble',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'تصميم مجلس معاصر متوازن يدمج ألواح الرخام الطبيعي المتقابلة مع شرائح خشب الجوز المضلعة والإضاءة المخفية، وجلسة واسعة بألوان حيادية دافئة وطاولات نحاسية مصقولة.',
      en: 'Contemporary formal majlis pairing book-matched travertine marble slabs with fluted walnut paneling, recessed warm LED strips, cream bouclé modular seating, and brushed brass tables.',
    },
    images: [
      {
        src: '/assets/sectors/majlis-modern-warm-wood.jpg',
        alt: {
          ar: 'مجلس عصري فاخر بتكسيات الخشب المضلع والرخام وجلسة كريمية دافئة',
          en: 'Contemporary luxury majlis with fluted wood slats, travertine marble, and cream sofa',
        },
      },
    ],
    services: [
      { ar: 'تصميم المجالس', en: 'Formal Majlis Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تصميم الأسقف الديكورية', en: 'Decorative Ceiling Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'hotel-executive-room',
    title: {
      ar: 'غرفة فندقية تنفيذية بتكسيات الخشب المضلع',
      en: 'Executive Hotel Room with Fluted Wood Paneling',
    },
    primaryCategory: 'interior',
    categories: ['interior'],
    description: {
      ar: 'غرفة فندقية عملية وأنيقة تجمع بين لوح الرأس الخشبي المضلع والألواح الجدارية الدافئة مع إضاءة قراءة جانبية وطاولة رخامية مدمجة.',
      en: 'A practical, refined hotel room pairing fluted wood headboard paneling, warm upholstered wall panels, bedside reading lamps, and a compact marble side table.',
    },
    images: [
      {
        src: '/assets/sectors/hotels/hotel-room-4.jpg',
        alt: {
          ar: 'غرفة فندقية حديثة بتكسيات الخشب المضلع وإضاءة جانبية دافئة',
          en: 'Modern executive hotel room with fluted wood slats and warm bedside lighting',
        },
      },
    ],
    services: [
      { ar: 'تصميم وتنفيذ الفنادق', en: 'Hotel Interior Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تجهيز الأثاث الفندقي', en: 'Hospitality Furniture' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'hotel-boutique-suite',
    title: {
      ar: 'غرفة فندقية عصرية بإضاءة مخفية وإطلالة حديقة',
      en: 'Boutique Hotel Room with Cove Lighting & Garden View',
    },
    primaryCategory: 'interior',
    categories: ['interior'],
    description: {
      ar: 'تصميم غرفة ضيافة فندقية هادئة بجدار خشبي دافئ وإضاءة مخفية ناعمة وواجهة زجاجية مطلة على فناء أخضر يمنح النزلاء رحابة وهدوءاً.',
      en: 'Calm boutique hotel room featuring a warm wood accent wall, soft recessed lighting, and floor-to-ceiling glass looking out to a green courtyard garden.',
    },
    images: [
      {
        src: '/assets/sectors/hotels/hotel-room-1.jpg',
        alt: {
          ar: 'غرفة فندقية بوتيك بجدار خشبي وإضاءة مخفية وإطلالة على حديقة خارجية',
          en: 'Boutique hotel room with warm wood wall, recessed lighting, and garden view',
        },
      },
    ],
    services: [
      { ar: 'تصميم الغرف الفندقية', en: 'Hotel Room Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تصميم الإضاءة المعمارية', en: 'Architectural Lighting' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'hotel-classic-suite',
    title: {
      ar: 'جناح فندقي كلاسيكي هادئ مع ركن جلوس',
      en: 'Classic Upscale Hotel Suite with Seating Lounge',
    },
    primaryCategory: 'interior',
    categories: ['interior'],
    description: {
      ar: 'جناح فندقي متوازن بطابع كلاسيكي معاصر يضم ركن جلوس مريح وأريكة منجدة مع ستائر متناسقة وإنارات جدارية دافئة تعزز راحة الإقامة.',
      en: 'Balanced classic-contemporary hotel suite complete with a tailored lounge sofa, layered drapery, and warm wall sconces designed for extended guest comfort.',
    },
    images: [
      {
        src: '/assets/sectors/hotels/hotel-room-2.jpg',
        alt: {
          ar: 'جناح فندقي كلاسيكي هادئ مع أريكة جلوس وستائر وإضاءات جدارية دافئة',
          en: 'Classic hotel suite with tufted seating area, drapery, and warm sconces',
        },
      },
    ],
    services: [
      { ar: 'تصميم الأجنحة الفندقية', en: 'Hotel Suite Design' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'تنسيق الأثاث والستائر', en: 'FF&E Styling' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'hotel-exterior-courtyard',
    title: {
      ar: 'واجهة وفناء خارجي لفندق عصري',
      en: 'Modern Hotel Facade & Courtyard Pool',
    },
    primaryCategory: 'exterior',
    categories: ['exterior', 'commercial'],
    description: {
      ar: 'تصميم خارجي عملي لفندق حديث يجمع بين الواجهة الحجرية البيضاء المتناغمة وفناء الاستجمام المسائي حول المسبح بإضاءة معمارية مدروسة.',
      en: 'Clean contemporary hotel exterior pairing light stone architecture with an illuminated evening courtyard pool and welcoming outdoor walkways.',
    },
    images: [
      {
        src: '/assets/sectors/hotels/hotel-lobby-3.jpg',
        alt: {
          ar: 'واجهة فندق حديث من الحجر الأبيض مع فناء خارجي ومسبح مضاء مساءً',
          en: 'Modern white stone hotel exterior and courtyard pool illuminated at dusk',
        },
      },
    ],
    services: [
      { ar: 'التصاميم المعمارية', en: 'Architectural Design' },
      { ar: 'تصميم الواجهات الفندقية', en: 'Hotel Facade Design' },
      { ar: 'تنسيق المواقع', en: 'Hospitality Landscaping' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'residential-modern-villa-facade',
    title: {
      ar: 'واجهة فيلا سكنية عصرية بتكسيات خشبية',
      en: 'Modern Residential Villa Facade with Warm Wood Cladding',
    },
    primaryCategory: 'exterior',
    categories: ['exterior', 'homes'],
    description: {
      ar: 'واجهة فيلا سكنية حديثة بتصميم واقعي متوازن يدمج التكسيات الخشبية الدافئة مع النوافذ الواسعة وشرفة أمامية مضاءة بإضاءة خارجية ناعمة.',
      en: 'Tasteful modern residential villa combining warm timber facade cladding, generous glazing, and a softly lit entry terrace suited to everyday family living.',
    },
    images: [
      {
        src: '/assets/sectors/residential/villa-ext-1.jpg',
        alt: {
          ar: 'واجهة فيلا سكنية عصرية بتكسيات خشبية دافئة وشرفة مضاءة',
          en: 'Modern residential villa exterior with warm wood cladding and illuminated terrace',
        },
      },
    ],
    services: [
      { ar: 'التصاميم المعمارية', en: 'Architectural Design' },
      { ar: 'تصميم الواجهات السكنية', en: 'Residential Facade Design' },
      { ar: 'تنسيق الإضاءة الخارجية', en: 'Exterior Lighting' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'residential-contemporary-villa-pool',
    title: {
      ar: 'فيلا حديثة بواجهة حجرية وشرفات زجاجية',
      en: 'Contemporary Stone Villa with Glass Railings & Pool',
    },
    primaryCategory: 'exterior',
    categories: ['exterior', 'homes'],
    description: {
      ar: 'تصميم فيلا عائلية عملية بخطوط معمارية نظيفة، واجهة بيضاء وحجرية متدرجة مع شرفات زجاجية وحوض سباحة خارجي بسيط ومتناسق.',
      en: 'Clean contemporary family villa featuring crisp white and stone volumes, glass balcony balustrades, and a restrained backyard swimming pool.',
    },
    images: [
      {
        src: '/assets/sectors/residential/villa-ext-2.jpg',
        alt: {
          ar: 'فيلا حديثة بواجهة بيضاء وحجرية مع شرفات زجاجية ومسبح منزلي',
          en: 'Contemporary white and stone villa exterior with glass railings and pool',
        },
      },
    ],
    services: [
      { ar: 'التصميم الخارجي', en: 'Exterior Design' },
      { ar: 'تنسيق المواقع والأحواش', en: 'Courtyard Landscaping' },
      { ar: 'التصاميم المعمارية', en: 'Architectural Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'residential-warm-living-room',
    title: {
      ar: 'صالة معيشة منزلية دافئة بإضاءة طبيعية',
      en: 'Warm Sunlit Villa Living Room',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'تصميم داخلي عملي ومريح لصالة معيشة عائلية يعتمد على الإضاءة الطبيعية الواسعة مع ألوان حيادية دافئة وتنسيق أثاث بسيط وأنيق.',
      en: 'Comfortable, lived-in residential living room grounded by abundant daylight, neutral woven textiles, warm leather seating, and clean framing.',
    },
    images: [
      {
        src: '/assets/sectors/residential/villa-living-1.jpg',
        alt: {
          ar: 'صالة معيشة منزلية دافئة بإضاءة طبيعية وأثاث عصري مريح',
          en: 'Warm sunlit residential living room with neutral rug and comfortable sofa',
        },
      },
    ],
    services: [
      { ar: 'التصميم الداخلي السكني', en: 'Residential Interior Design' },
      { ar: 'تصميم الأثاث والفرش', en: 'Furniture & Styling' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
  {
    id: 'residential-open-plan-living',
    title: {
      ar: 'صالة ومطبخ مفتوح لفيلا سكنية حديثة',
      en: 'Open-Plan Living & Kitchen Space for Modern Villa',
    },
    primaryCategory: 'homes',
    categories: ['homes', 'interior'],
    description: {
      ar: 'مساحة معيشة منزلية مفتوحة تجمع بين الصالة العائلية والمطبخ العملي مع جدار خشبي دافئ وتوزيع مدروس للحركة يناسب البيوت والفلل العصرية.',
      en: 'Practical open-plan residential space uniting the family lounge and modern kitchen against a warm timber accent wall with smooth everyday circulation.',
    },
    images: [
      {
        src: '/assets/sectors/residential/villa-living-2.jpg',
        alt: {
          ar: 'صالة معيشة ومطبخ مفتوح لفيلا سكنية حديثة بجدار خشبي دافئ',
          en: 'Open-plan modern villa living room and kitchen with warm wood feature wall',
        },
      },
    ],
    services: [
      { ar: 'تصميم الفلل والمنازل', en: 'Villa Interior Design' },
      { ar: 'تصميم المطابخ المفتوحة', en: 'Open Kitchen Planning' },
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
    ],
    featured: false,
    layoutVariant: 'standard',
  },
];

