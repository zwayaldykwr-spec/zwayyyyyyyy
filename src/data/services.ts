import type { LocalizedText } from './siteConfig';

export interface ServiceCategory {
  id: string;
  index: string;
  title: LocalizedText;
  summary: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  consultationServiceKey: string;
  items: LocalizedText[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'architecture',
    index: '01',
    title: {
      ar: 'الهندسة والتصميم المعماري',
      en: 'Architecture & Engineering Design',
    },
    summary: {
      ar: 'نضع الأسس الهندسية الدقيقة للمشاريع من التصاميم المعمارية والإنشائية حتى الواجهات وتنسيق المواقع، بتوازن يجمع بين الرؤية الجمالية والكفاءة الوظيفية.',
      en: 'Establishing sound architectural and structural foundations—from engineering blueprints and space surveys to facade design and site landscaping.',
    },
    image: '/assets/aistudio/FB_IMG_1797286393973_1d6b8ea5.jpg',
    imageAlt: {
      ar: 'تصميم معماري لواجهة فيلا سكنية ومدخل كلاسيكي معاصر من أعمال زوايا',
      en: 'Architectural residential villa facade and illuminated entrance by ZAWAYA',
    },
    consultationServiceKey: 'architectural',
    items: [
      { ar: 'التصاميم المعمارية', en: 'Architectural Designs' },
      { ar: 'التصاميم الإنشائية', en: 'Structural Designs' },
      { ar: 'إعداد المخططات الهندسية', en: 'Engineering Blueprints & Drawings' },
      { ar: 'تنسيق المواقع', en: 'Site Planning & Landscaping' },
      { ar: 'تصميم الواجهات', en: 'Facade Design' },
      { ar: 'رفع المساحات', en: 'Site & Space Surveying' },
    ],
  },
  {
    id: 'interior-exterior',
    index: '02',
    title: {
      ar: 'التصميم الداخلي والخارجي',
      en: 'Interior & Exterior Design',
    },
    summary: {
      ar: 'نصمم المساحات السكنية والمجالس وغرف النوم والمطابخ والأسقف الديكورية بعناية فائقة في توزيع الخامات والألوان والإضاءة لتعكس هوية أصحابها.',
      en: 'Crafting serene residential interiors, formal majlis lounges, master suites, kitchens, bespoke furniture, and exterior environments with curated materials and lighting.',
    },
    image: '/assets/aistudio/1797288676761_232917b0.jpg',
    imageAlt: {
      ar: 'تصميم داخلي لمجلس فاخر بتفاصيل الرخام والخشب والإضاءة من أعمال زوايا',
      en: 'Luxury formal majlis interior with marble inlay, timber detailing, and warm lighting by ZAWAYA',
    },
    consultationServiceKey: 'interior',
    items: [
      { ar: 'التصميم الداخلي', en: 'Interior Design' },
      { ar: 'التصميم الخارجي', en: 'Exterior Design' },
      { ar: 'تصميم المجالس', en: 'Formal Majlis Design' },
      { ar: 'تصميم غرف النوم', en: 'Bedroom Suite Design' },
      { ar: 'تصميم المطابخ', en: 'Kitchen Design' },
      { ar: 'تصميم الأثاث والفرش', en: 'Furniture & Furnishing Design' },
      { ar: 'تصميم الأسقف الديكورية', en: 'Decorative Ceiling Design' },
      { ar: 'تصميم الدواوين والمجالس المغربية', en: 'Diwan & Moroccan Majlis Design' },
    ],
  },
  {
    id: 'commercial',
    index: '03',
    title: {
      ar: 'التصميم التجاري',
      en: 'Commercial & Retail Design',
    },
    summary: {
      ar: 'نبتكر هويات مكانية للمحلات والمعارض والمولات والمكاتب والكافيهات ترفع جاذبية العلامة التجارية وتصنع تجربة انسيابية ومريحة للزوار والعملاء.',
      en: 'Designing distinctive retail boutiques, malls, showrooms, corporate offices, receptions, cafes, and kiosks built to strengthen brand presence and customer flow.',
    },
    image: '/assets/aistudio/1797289645543_e3a7a4f8.jpg',
    imageAlt: {
      ar: 'تصميم معرض تجاري فاخر للعطور بواجهات زجاجية وتفاصيل رخامية من أعمال زوايا',
      en: 'Luxury perfume showroom commercial design with glass storefront and marble shelving by ZAWAYA',
    },
    consultationServiceKey: 'decor',
    items: [
      { ar: 'تصميم المحلات التجارية', en: 'Retail Store Design' },
      { ar: 'تصميم المولات والمعارض', en: 'Malls & Showrooms Design' },
      { ar: 'تصميم المكاتب والاستقبالات', en: 'Offices & Reception Areas' },
      { ar: 'تصميم الكافيهات والمساحات التجارية', en: 'Cafes & Hospitality Spaces' },
      { ar: 'تصميم الأكشاك والمساحات الصغيرة', en: 'Kiosks & Compact Commercial Spaces' },
    ],
  },
  {
    id: 'execution',
    index: '04',
    title: {
      ar: 'التنفيذ والتشطيبات',
      en: 'Execution & Turnkey Finishing',
    },
    summary: {
      ar: 'نحوّل المخططات إلى واقع ملموس عبر تنفيذ الديكورات والتشطيبات المتكاملة من الكهرباء والسباكة والتبليط وحتى الأسقف وتجهيزات الأثاث بدقة متناهية.',
      en: 'Translating concepts into built reality through precision decor execution, finishing works, electrical, plumbing, tiling, ceiling craftsmanship, and custom furnishings.',
    },
    image: '/assets/aistudio/1797288729221_94a12205.jpg',
    imageAlt: {
      ar: 'تنفيذ وتشطيب حقيقي لفرع استقبال تجاري بتفاصيل إضاءة وكونتر ديكوري من أعمال زوايا',
      en: 'Executed commercial customer service reception branch with architectural lighting by ZAWAYA',
    },
    consultationServiceKey: 'execution',
    items: [
      { ar: 'تنفيذ الديكورات', en: 'Decor Execution' },
      { ar: 'أعمال التشطيب', en: 'Complete Finishing Works' },
      { ar: 'أعمال الكهرباء', en: 'Electrical Works & Lighting' },
      { ar: 'أعمال السباكة والصحي', en: 'Plumbing & Sanitary Works' },
      { ar: 'أعمال التبليط', en: 'Tiling & Flooring Works' },
      { ar: 'تنفيذ الأسقف والديكورات', en: 'Ceiling & Architectural Decor Installation' },
      { ar: 'أعمال الأثاث والتجهيزات', en: 'Furniture Fabrication & Fit-Out' },
    ],
  },
  {
    id: 'consulting',
    index: '05',
    title: {
      ar: 'الخدمات والاستشارات الهندسية',
      en: 'Engineering Consulting & Management',
    },
    summary: {
      ar: 'نرافق عملاءنا بالخبرة الفنية في حصر الكميات والمواصفات وإدارة المشاريع والإشراف الهندسي المستمر لضمان وضوح النطاق ودقة التنفيذ.',
      en: 'Supporting project owners with bills of quantities, technical specifications, engineering consultations, project management, and on-site supervision.',
    },
    image: '/assets/aistudio/1797288921223_fda88067.jpg',
    imageAlt: {
      ar: 'تصميم وتنفيذ استقبال عيادة طبية بمزيج الرخام والخشب والإضاءة المخفية من أعمال زوايا',
      en: 'Medical clinic reception engineered with marble, oak, and concealed lighting by ZAWAYA',
    },
    consultationServiceKey: 'consulting',
    items: [
      { ar: 'حصر الكميات والمواصفات', en: 'Bills of Quantities (BOQ) & Specifications' },
      { ar: 'الاستشارات الهندسية', en: 'Engineering Consultations' },
      { ar: 'إدارة المشاريع', en: 'Project Management' },
      { ar: 'الإشراف الهندسي', en: 'Engineering Supervision' },
      { ar: 'متابعة التنفيذ', en: 'Execution Follow-Up & Quality Control' },
    ],
  },
];
