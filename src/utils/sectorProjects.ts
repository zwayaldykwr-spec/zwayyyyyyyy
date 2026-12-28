import { SITE_CONFIG, type VideoAsset } from '../data/siteConfig';
import { PORTFOLIO_PROJECTS, type PortfolioProject } from '../data/projects';

export type SectorId =
  | 'restaurants'
  | 'cafes'
  | 'hotels'
  | 'offices'
  | 'retail'
  | 'residential'
  | 'furniture'
  | 'majlis';

export interface MainServiceCard {
  id: string;
  indexLabel: string;
  title: string;
  description: string;
  videoPriority: number;
  videoAsset: VideoAsset;
  imageSrc?: string;
  imageWebpSrc?: string;
  imageAlt?: string;
  inquiryTopic: string;
}

export interface SectorDefinition {
  id: SectorId;
  title: string;
  description: string;
  thumbnail: string;
  thumbnailAlt: string;
  projectIds: string[];
}

export interface LuxuryCounterItem {
  id: string;
  target: number;
  prefix: string;
  label: string;
}

export interface ClientMarqueeItem {
  id: string;
  name: string;
  sector: string;
  /** Optional company logo/icon path (SVG, PNG, or WebP); falls back to the default gold emblem when omitted. */
  logoSrc?: string;
  /** Optional accessible label for the company logo/icon. */
  logoAlt?: string;
}

export const MAIN_SERVICES: MainServiceCard[] = [
  {
    id: 'interior-exterior',
    indexLabel: '01',
    title: 'التصميم والتنفيذ الداخلي والخارجي',
    description:
      'نقدم حلولاً متكاملة للتصميم المعماري والداخلي والخارجي، من تطوير الفكرة والتصورات الإبداعية إلى الإشراف والتنفيذ بأعلى معايير الجودة',
    videoPriority: 1,
    videoAsset: SITE_CONFIG.videos.interiorExterior,
    inquiryTopic: 'التصميم والتنفيذ الداخلي والخارجي',
  },
  {
    id: 'virtual-tours-3d',
    indexLabel: '02',
    title: 'الجولات الافتراضية التفاعلية (3D)',
    description:
      'استكشف مشروعك بكل تفاصيله وإضاءته قبل البدء بالتنفيذ عبر جولات ثلاثية الأبعاد تفاعلية تمنحك حرية التجول ومعاينة كل زاوية بواقعية استثنائية.',
    videoPriority: 2,
    videoAsset: SITE_CONFIG.videos.virtualTours,
    inquiryTopic: 'الجولات الافتراضية التفاعلية (3D)',
  },
  {
    id: 'virtual-reality',
    indexLabel: '03',
    title: 'تقنيات الواقع الافتراضي',
    description:
      'نحول المخططات الهندسية إلى تجربة حسية غامرة بتقنيات الواقع الافتراضي لتعيش أجواء مساحتك المستقبلية وتعتمد الألوان والخامات بثقة تامة.',
    videoPriority: 3,
    videoAsset: SITE_CONFIG.videos.vr,
    inquiryTopic: 'تقنيات الواقع الافتراضي',
  },
  {
    id: 'home-coffee-corners',
    indexLabel: '04',
    title: 'تصميم وتنفيذ أركان القهوة المنزلية',
    description:
      'نبتكر أركان قهوة منزلية فاخرة مخصصة بدقة من الرخام الطبيعي والأخشاب الدافئة والإضاءة المخفية لتمنحك طقساً يومياً بمستوى المقاهي المختصة.',
    videoPriority: 4,
    videoAsset: SITE_CONFIG.videos.coffee,
    inquiryTopic: 'تصميم وتنفيذ أركان القهوة المنزلية',
  },
  {
    id: 'gaming-rooms',
    indexLabel: '05',
    title: 'تصميم وتنفيذ غرف الألعاب',
    description:
      'ننفذ غرف ألعاب احترافية تجمع بين العزل الصوتي المدروس، الإضاءة المعمارية الموجهة، وتنظيم الكابلات والأثاث المريح لأقصى تجربة تركيز وأداء.',
    videoPriority: 5,
    videoAsset: SITE_CONFIG.videos.gaming,
    inquiryTopic: 'تصميم وتنفيذ غرف الجيمنج',
  },
];

export const SECTORS_LIST: SectorDefinition[] = [
  {
    id: 'hotels',
    title: 'الفنادق',
    description:
      'أجنحة ضيافة واستقبالات فندقية فاخرة تعتمد على الرخام الطبيعي والتفاصيل الذهبية ومعايير الراحة الرفيعة.',
    thumbnail: '/assets/aistudio/1797289141131_6dcdbbfe.jpg',
    thumbnailAlt: 'تصميم جناح فندقي وغرفة نوم فاخرة بدرجات دافئة',
    projectIds: [
      'hotel-executive-room',
      'hotel-boutique-suite',
      'hotel-classic-suite',
      'hotel-exterior-courtyard',
    ],
  },
  {
    id: 'residential',
    title: 'المنازل والفلل',
    description:
      'مجالس استقبال، أجنحة نوم، واجهات فلل وتنسيق أحواش بتوقيع معماري خاص يعكس الذوق الرفيع لساكنيها.',
    thumbnail: '/assets/aistudio/1797288676761_232917b0.jpg',
    thumbnailAlt: 'تصميم مجلس استقبال وفيلا سكنية فاخرة من أعمال زوايا',
    projectIds: [
      'residential-modern-villa-facade',
      'residential-contemporary-villa-pool',
      'residential-warm-living-room',
      'residential-open-plan-living',
    ],
  },
  {
    id: 'retail',
    title: 'المحلات التجارية',
    description:
      'واجهات عرض ومعارض تجارية مصممة لإبراز قيمة العلامة التجارية وتعزيز جاذبية المنتجات داخل المولات والأسواق.',
    thumbnail: '/assets/aistudio/1797289645543_e3a7a4f8.jpg',
    thumbnailAlt: 'تصميم معرض إبراهيم القرشي للعطور من أعمال زوايا',
    projectIds: [
      'ibraheem-al-qurashi-boutique',
      'al-millionaire-grooming-facade',
      'modern-barber-lounge',
    ],
  },
  {
    id: 'restaurants',
    title: 'المطاعم',
    description:
      'تصميم وتنفيذ قاعات ضيافة وكونترات تشغيل بهوية بصرية جاذبة وتدفق حركة مدروس يرفع تجربة الزوار.',
    thumbnail: '/assets/aistudio/1797288511841_8b815f21.jpg',
    thumbnailAlt: 'تصميم داخلي لمطعم بإضاءة هندسية من أعمال زوايا',
    projectIds: ['chicken-hut-restaurant', 'outdoor-courtyard-cafe'],
  },
  {
    id: 'cafes',
    title: 'الكافيهات',
    description:
      'مساحات قهوة داخلية وخارجية تمزج دفء الخامات والإضاءة المعمارية لصناعة أجواء راقية لا تُنسى.',
    thumbnail: '/assets/aistudio/1797289029090_1cb731d4.jpg',
    thumbnailAlt: 'تصميم فناء وكافيه خارجي بلمسة حجرية معاصرة',
    projectIds: ['outdoor-courtyard-cafe', 'chicken-hut-restaurant'],
  },
  {
    id: 'offices',
    title: 'المكاتب الإدارية',
    description:
      'بيئات عمل تنفيذية وصالات استقبال للشركات والمراكز الطبية تجمع الوقار المؤسسي وكفاءة التوزيع الوظيفي.',
    thumbnail: '/assets/aistudio/1797288447868_92c03f2c.jpg',
    thumbnailAlt: 'مكتب إداري تنفيذي بتكسيات الخشب والرخام من أعمال زوايا',
    projectIds: [
      'executive-office-marble',
      'united-insurance-branch',
      'zircon-dental-reception',
      'al-anqari-travel-reception',
    ],
  },
  {
    id: 'furniture',
    title: 'الأثاث',
    description:
      'تفصيل وتوريد قطع أثاث فاخرة حسب الطلب تجمع بين الأخشاب الطبيعية والرخام والتنجيد الراقي بتناسق تام مع المساحة.',
    thumbnail: '/assets/sectors/furniture-living-set-marble.jpg',
    thumbnailAlt: 'طقم أثاث صالة معيشة فاخر من أعمال زوايا',
    projectIds: [
      'furniture-living-set-ensemble',
      'furniture-dining-walnut-set',
      'furniture-bedroom-dressing-suite',
    ],
  },
  {
    id: 'majlis',
    title: 'المجالس',
    description:
      'تصميم وتنفيذ مجالس استقبال رسمية وعصرية ببانوهات أنيقة، رخام طبيعي، وتفاصيل ذهبية مصقولة تعكس فخامة الضيافة.',
    thumbnail: '/assets/sectors/majlis-neoclassical-luxury.jpg',
    thumbnailAlt: 'مجلس استقبال فاخر بتفاصيل الرخام والذهب من أعمال زوايا',
    projectIds: [
      'contemporary-formal-majlis',
      'majlis-neoclassical-grand',
      'majlis-modern-travertine-wood',
    ],
  },
];

export const LUXURY_COUNTERS: LuxuryCounterItem[] = [
  {
    id: 'clients',
    target: 150,
    prefix: '+',
    label: 'عميل نفخر بثقته',
  },
  {
    id: 'projects',
    target: 200,
    prefix: '+',
    label: 'مشروع تم إنجازه',
  },
];

export const CLIENTS_MARQUEE: ClientMarqueeItem[] = [
  { id: 'hsa-group', name: 'مجموعة هائل سعيد أنعم وشركائه', sector: 'قطاع الأعمال والصناعة' },
  { id: 'marriott-ibb', name: 'فندق ماريوت إب', sector: 'الفنادق والضيافة' },
  { id: 'candle-hotel', name: 'فندق كاندل صنعاء', sector: 'الفنادق والضيافة' },
  { id: 'qasr-alwishah', name: 'صالة قصر الوشاح', sector: 'القاعات والمناسبات' },
  { id: 'nba-realestate', name: 'NBA العقارية', sector: 'التطوير العقاري' },
  { id: 'alwajeeh-est', name: 'مؤسسة الوجيه', sector: 'شريك نجاح' },
  { id: 'we-company', name: 'شركة we', sector: 'قطاع الشركات' },
  { id: 'united-insurance', name: 'المتحدة للتأمين', sector: 'قطاع الشركات' },
  { id: 'qurashi', name: 'إبراهيم القرشي', sector: 'معارض فاخرة' },
  { id: 'alfaqeeh-gold', name: 'الفقي للذهب', sector: 'الذهب والمجوهرات' },
  { id: 'abu-raed-villas', name: 'فلل أبو رائد', sector: 'سكني فاخر' },
  { id: 'alashwal-electric', name: 'الأشول للكهرباء', sector: 'الكهرباء والطاقة' },
  { id: 'mohammed-salah-co', name: 'شركة محمد صلاح', sector: 'قطاع الشركات' },
  { id: 'alrawdah-group', name: 'مجموعة الروضة التجارية', sector: 'قطاع التجارة والأعمال' },
];

/**
 * Pure selector mapping each mandatory sector to its verified ZAWAYA portfolio projects.
 */
export function getLocalProjectsForSector(sectorId: SectorId): PortfolioProject[] {
  const sector = SECTORS_LIST.find((s) => s.id === sectorId);
  if (!sector) return [];
  const byId = new Map(PORTFOLIO_PROJECTS.map((p) => [p.id, p]));
  return sector.projectIds
    .map((id) => byId.get(id))
    .filter((p): p is PortfolioProject => Boolean(p));
}

export function formatCounterDisplay(value: number, prefix = '+'): string {
  return `${prefix}${Math.max(0, Math.round(value))}`;
}

interface SupabaseProjectRow {
  id: string | number;
  title_ar?: string;
  title?: string;
  description_ar?: string;
  description?: string;
  image_url?: string;
  sector?: string;
}

/**
 * Optional Supabase REST loader: when VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
 * are configured in the environment, fetches sector projects from the `projects`
 * table and merges seamlessly with ZAWAYA's verified local portfolio catalog.
 */
export async function loadProjectsForSector(
  sectorId: SectorId
): Promise<{ projects: PortfolioProject[]; source: 'supabase' | 'local' }> {
  const localProjects = getLocalProjectsForSector(sectorId);

  const env =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: Record<string, string | undefined> })
          .env
      : undefined;
  const supabaseUrl = env?.VITE_SUPABASE_URL?.trim();
  const supabaseAnonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return { projects: localProjects, source: 'local' };
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/projects?sector=eq.${encodeURIComponent(sectorId)}&select=*`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        Accept: 'application/json',
      },
    });
    if (!response.ok) {
      return { projects: localProjects, source: 'local' };
    }
    const rows = (await response.json()) as SupabaseProjectRow[];
    if (!Array.isArray(rows) || rows.length === 0) {
      return { projects: localProjects, source: 'local' };
    }

    const mapped: PortfolioProject[] = rows
      .filter((row) => Boolean(row.image_url && (row.title_ar || row.title)))
      .map((row) => ({
        id: `sb-${row.id}`,
        title: {
          ar: String(row.title_ar || row.title),
          en: String(row.title || row.title_ar),
        },
        primaryCategory: 'interior',
        categories: ['interior'],
        description: {
          ar: String(row.description_ar || row.description || ''),
          en: String(row.description || row.description_ar || ''),
        },
        images: [
          {
            src: String(row.image_url),
            alt: {
              ar: String(row.title_ar || row.title),
              en: String(row.title || row.title_ar),
            },
          },
        ],
        services: [{ ar: 'تصميم وتنفيذ زوايا', en: 'ZAWAYA Design & Execution' }],
      }));

    if (mapped.length === 0) {
      return { projects: localProjects, source: 'local' };
    }
    return { projects: mapped, source: 'supabase' };
  } catch {
    return { projects: localProjects, source: 'local' };
  }
}
