import { SITE_CONFIG, type Language } from '../data/siteConfig';
import { SERVICE_CATEGORIES } from '../data/services';
import { PORTFOLIO_PROJECTS } from '../data/projects';

export interface LocalAssistantReply {
  text: string;
  intent:
    | 'greeting'
    | 'thanks'
    | 'structural_safety'
    | 'pricing'
    | 'off_topic'
    | 'about'
    | 'services_overview'
    | 'service_architecture'
    | 'service_interior'
    | 'service_commercial'
    | 'service_execution'
    | 'service_consulting'
    | 'design_and_execution'
    | 'interior_only'
    | 'portfolio'
    | 'process'
    | 'consultation'
    | 'location'
    | 'contact'
    | 'hours'
    | 'unknown';
  suggestedPrompts?: string[];
}

/**
 * Normalizes Arabic and English text for resilient local keyword matching
 * (strips diacritics, unifies alef/taa marbuta/yaa forms, and removes punctuation).
 */
export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Arabic tashkeel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ىئ]/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function detectQueryLanguage(input: string, fallbackLang: Language): Language {
  const arabicChars = (input.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (input.match(/[A-Za-z]/g) || []).length;
  if (arabicChars > latinChars) return 'ar';
  if (latinChars > arabicChars) return 'en';
  return fallbackLang;
}

function matchesAny(normalized: string, keywords: string[]): boolean {
  return keywords.some((kw) => {
    const normKw = normalizeQuery(kw);
    if (!normKw) return false;
    // Match whole word or Arabic prefix/stem cleanly
    if (normKw.includes(' ')) {
      return normalized.includes(normKw);
    }
    const tokens = normalized.split(' ');
    return tokens.some(
      (token) =>
        token === normKw ||
        (normKw.length >= 4 && token.includes(normKw)) ||
        (normKw.length >= 3 && (token === `ال${normKw}` || token === `و${normKw}` || token === `ب${normKw}` || token === `ل${normKw}`))
    );
  });
}

function buildServiceDetailReply(categoryId: string, lang: Language): string {
  const category = SERVICE_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return '';

  const bullets = category.items.map((item) => `• ${item[lang]}`).join('\n');
  if (lang === 'ar') {
    return `تقدم مؤسسة زوايا في تخصص **${category.title.ar}**:\n\n${category.summary.ar}\n\nالخدمات المشمولة:\n${bullets}\n\nيمكنك طلب استشارة مباشرة عبر نموذج الطلب في الموقع أو التواصل معنا عبر واتساب على الرقم ${SITE_CONFIG.contact.whatsappDisplay}.`;
  }
  return `Under **${category.title.en}**, ZAWAYA offers:\n\n${category.summary.en}\n\nIncluded services:\n${bullets}\n\nYou can request a consultation using the form on this page or message us on WhatsApp at ${SITE_CONFIG.contact.whatsappDisplay}.`;
}

const OFF_TOPIC_KEYWORDS = [
  'طقس',
  'جو اليوم',
  'كره قدم',
  'مباراه',
  'ريال مدريد',
  'برشلونه',
  'سياسه',
  'رئيس',
  'انتخابات',
  'وصفه طبخ',
  'طبخ',
  'اكله',
  'عاصمه فرنسا',
  'عاصمه',
  'برمجه',
  'بايثون',
  'جافاسكربت',
  'كود',
  'علاج',
  'دواء',
  'مرض',
  'قصيده',
  'شعر',
  'نكته',
  'تاريخ العالم',
  'فيزياء',
  'كيمياء',
  'رياضيات',
  'weather',
  'football',
  'soccer',
  'politics',
  'president',
  'recipe',
  'cooking',
  'capital of',
  'python',
  'javascript',
  'programming',
  'medicine',
  'doctor',
  'joke',
  'poem',
  'cryptocurrency',
  'bitcoin',
];

const STRUCTURAL_SAFETY_KEYWORDS = [
  'هدم جدار',
  'ازاله جدار',
  'جدار حامل',
  'عمود خرساني',
  'ازاله عمود',
  'تسليح',
  'نسبه الحديد',
  'كميه الحديد',
  'خلطه خرسانه',
  'اساسات المبنى',
  'تشققات خطيره',
  'هبوط المبنى',
  'سلامه انشائيه',
  'load bearing',
  'demolish wall',
  'remove wall',
  'remove column',
  'rebar',
  'structural safety',
  'foundation crack',
];

const PRICING_KEYWORDS = [
  'سعر',
  'اسعار',
  'تكلفه',
  'تكاليف',
  'بكم',
  'كم السعر',
  'كم يكلف',
  'كم المتر',
  'سعر المتر',
  'عرض سعر',
  'عروض',
  'خصم',
  'تخفيض',
  'ميزانيه',
  'فلوس',
  'دولار',
  'ريال',
  'price',
  'prices',
  'pricing',
  'cost',
  'how much',
  'quote',
  'quotation',
  'discount',
  'offer',
  'budget',
  'rate',
];

/**
 * Pure, deterministic local knowledge-base responder for ZAWAYA Smart Assistant.
 * Runs 100% locally without any external API or API key.
 */
export function getLocalAssistantReply(
  rawInput: string,
  uiLang: Language = 'ar'
): LocalAssistantReply {
  const trimmed = rawInput.trim();
  const lang = detectQueryLanguage(trimmed, uiLang);
  const q = normalizeQuery(trimmed);

  // 1. Structural safety guardrail (highest priority)
  if (matchesAny(q, STRUCTURAL_SAFETY_KEYWORDS)) {
    return {
      intent: 'structural_safety',
      text:
        lang === 'ar'
          ? `لا يمكن تقديم توصيات إنشائية أو قرارات تنفيذية حساسة (مثل تعديل الجدران الحاملة أو الأعمدة أو التسليح) دون معاينة ومراجعة مهندس مختص من فريق زوايا.\n\nيرجى التواصل مع فريقنا الهندسي لترتيب استشارة ومعاينة متخصصة عبر واتساب (${SITE_CONFIG.contact.whatsappDisplay}) أو الاتصال المباشر (${SITE_CONFIG.contact.phoneDisplay}).`
          : `Structural or critical execution decisions (such as altering load-bearing walls, columns, or reinforcement) cannot be advised without an on-site review by a qualified ZAWAYA engineer.\n\nPlease contact our engineering team directly via WhatsApp (${SITE_CONFIG.contact.whatsappDisplay}) or phone (${SITE_CONFIG.contact.phoneDisplay}) to arrange a technical consultation.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['كيف أطلب استشارة؟', 'الخدمات والاستشارات الهندسية']
          : ['How do I request a consultation?', 'Engineering consulting services'],
    };
  }

  // 2. Pricing guardrail (never invent prices or offers)
  if (matchesAny(q, PRICING_KEYWORDS)) {
    return {
      intent: 'pricing',
      text:
        lang === 'ar'
          ? `يعتمد تحديد التكلفة في مؤسسة زوايا على طبيعة المشروع ومساحته ومتطلبات التصميم ومستوى التشطيب المطلوب، ولذلك لا نضع أسعاراً ثابتة مسبقاً.\n\nيسعدنا دراسة تفاصيل مشروعك وتقديم تصور واضح عبر نموذج «طلب الاستشارة» في الموقع، أو بالتواصل المباشر مع فريقنا عبر واتساب على الرقم ${SITE_CONFIG.contact.whatsappDisplay} أو الاتصال على ${SITE_CONFIG.contact.phoneDisplay}.`
          : `Project costs at ZAWAYA depend on the nature of the project, space area, design requirements, and finishing scope, so we do not list fixed prices upfront.\n\nWe would be glad to review your project via the Consultation Request form on this website, or directly through WhatsApp at ${SITE_CONFIG.contact.whatsappDisplay} or by phone at ${SITE_CONFIG.contact.phoneDisplay}.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['كيف أطلب استشارة؟', 'ما خدمات زوايا؟']
          : ['How do I request a consultation?', 'What services does ZAWAYA offer?'],
    };
  }

  // 3. Off-topic refusal guardrail
  if (matchesAny(q, OFF_TOPIC_KEYWORDS)) {
    return {
      intent: 'off_topic',
      text:
        lang === 'ar'
          ? 'عذراً، أنا مساعد زوايا المحلي ومخصّص حصرياً للإجابة عن الاستفسارات المتعلقة بمؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور وخدماتها وأعمالها وموقعها وطرق التواصل.'
          : 'Apologies—I am ZAWAYA’s local assistant dedicated exclusively to inquiries about ZAWAYA Engineering, Design & Interior Execution, including our services, portfolio, location, and contact details.',
      suggestedPrompts:
        lang === 'ar'
          ? ['ما خدمات زوايا؟', 'أين يقع مقر المؤسسة؟', 'كيف أطلب استشارة؟']
          : ['What services does ZAWAYA offer?', 'Where is ZAWAYA located?', 'How do I request a consultation?'],
    };
  }

  // 4. Design & Execution together / Interior only
  if (
    matchesAny(q, [
      'التصميم والتنفيذ',
      'تصميم وتنفيذ',
      'معا',
      'سوا',
      'كامل',
      'تسليم مفتاح',
      'design and execution',
      'both design',
      'turnkey',
    ])
  ) {
    return {
      intent: 'design_and_execution',
      text:
        lang === 'ar'
          ? `نعم، نقدم في زوايا حلاً متكاملاً يجمع بين التصميم الهندسي والداخلي والخارجي وبين أعمال التنفيذ والتشطيبات والإشراف الميداني، بحيث نرافق مشروعك من الفكرة والمخطط حتى التسليم النهائي.\n\nكما يمكنك طلب التصميم فقط أو التنفيذ والإشراف حسب احتياج مشروعك.`
          : `Yes! ZAWAYA delivers an integrated service combining architectural, interior, and exterior design with full on-site execution, finishing works, and engineering supervision from concept through handover.\n\nYou may also commission design-only or supervision services depending on your needs.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['ما مراحل العمل في زوايا؟', 'كيف أطلب استشارة؟']
          : ['What is your work process?', 'How do I request a consultation?'],
    };
  }

  if (
    matchesAny(q, [
      'تصميم داخلي فقط',
      'تصميم فقط',
      'بدون تنفيذ',
      'interior only',
      'design only',
    ])
  ) {
    return {
      intent: 'interior_only',
      text:
        lang === 'ar'
          ? 'نعم، يمكنك طلب خدمة التصميم الداخلي أو المعماري أو الخارجي بشكل مستقل دون إلزام بالتنفيذ، أو اختيار الباقة المتكاملة التي تجمع بين التصميم والتنفيذ وفق ما يناسب مشروعك.'
          : 'Yes, you can request interior, architectural, or exterior design independently, or choose an integrated design-and-execution scope tailored to your project.',
    };
  }

  // 5. Location & Google Maps
  if (
    matchesAny(q, [
      'موقع',
      'عنوان',
      'اين',
      'وين',
      'فين',
      'مقر',
      'مكان',
      'شارع الخمسين',
      'صنعاء',
      'خريطه',
      'خرائط',
      'location',
      'address',
      'where',
      'office',
      'map',
      'sanaa',
    ])
  ) {
    return {
      intent: 'location',
      text:
        lang === 'ar'
          ? `يقع مقر مؤسسة زوايا في:\n${SITE_CONFIG.contact.country.ar} — ${SITE_CONFIG.contact.address.ar}\n\nرابط الموقع على خرائط Google:\n${SITE_CONFIG.contact.googleMapsUrl}\n\nساعات العمل: ${SITE_CONFIG.contact.hours.ar}.`
          : `ZAWAYA’s office is located in:\n${SITE_CONFIG.contact.country.en} — ${SITE_CONFIG.contact.address.en}\n\nGoogle Maps Pin:\n${SITE_CONFIG.contact.googleMapsUrl}\n\nWorking Hours: ${SITE_CONFIG.contact.hours.en}.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['ما أرقام التواصل؟', 'ما ساعات العمل؟']
          : ['How can I contact you?', 'What are your working hours?'],
    };
  }

  // 6. Working hours
  if (
    matchesAny(q, [
      'ساعات',
      'دوام',
      'اوقات',
      'متى تفتحون',
      'متى الدوام',
      'مفتوح',
      'متاح',
      'hours',
      'working hours',
      'open',
      'schedule',
      '24',
    ])
  ) {
    return {
      intent: 'hours',
      text:
        lang === 'ar'
          ? `ساعات العمل في مؤسسة زوايا:\n${SITE_CONFIG.contact.hours.ar}.\n\nيمكنكم التواصل معنا في أي وقت عبر الاتصال على ${SITE_CONFIG.contact.phoneDisplay} أو عبر واتساب على ${SITE_CONFIG.contact.whatsappDisplay}.`
          : `ZAWAYA Working Hours:\n${SITE_CONFIG.contact.hours.en}.\n\nYou can reach us anytime by calling ${SITE_CONFIG.contact.phoneTel} or messaging WhatsApp at ${SITE_CONFIG.contact.whatsappDisplay}.`,
    };
  }

  // 7. Contact channels (Phone, WhatsApp, Email, Instagram, Facebook)
  if (
    matchesAny(q, [
      'رقم',
      'ارقام',
      'تواصل',
      'اتصال',
      'هاتف',
      'جوال',
      'تلفون',
      'واتساب',
      'واتس',
      'ايميل',
      'بريد',
      'انستغرام',
      'انستقرام',
      'انستا',
      'فيسبوك',
      'فيس',
      'حسابات',
      'contact',
      'phone',
      'call',
      'whatsapp',
      'email',
      'instagram',
      'facebook',
      'social',
    ])
  ) {
    return {
      intent: 'contact',
      text:
        lang === 'ar'
          ? `يسعدنا تواصلكم مع مؤسسة زوايا عبر القنوات الرسمية التالية:\n\n• الاتصال المباشر: ${SITE_CONFIG.contact.phoneDisplay} (${SITE_CONFIG.contact.phoneTel})\n• واتساب: ${SITE_CONFIG.contact.whatsappDisplay}\n• البريد الإلكتروني: ${SITE_CONFIG.contact.email}\n• إنستغرام: @${SITE_CONFIG.contact.instagramHandle}\n• فيسبوك: ${SITE_CONFIG.contact.facebookHandle}\n• ساعات العمل: ${SITE_CONFIG.contact.hours.ar}`
          : `You can reach ZAWAYA through our official contact channels:\n\n• Direct Phone: ${SITE_CONFIG.contact.phoneTel}\n• WhatsApp: +967 ${SITE_CONFIG.contact.whatsappDisplay}\n• Email: ${SITE_CONFIG.contact.email}\n• Instagram: @${SITE_CONFIG.contact.instagramHandle}\n• Facebook: ${SITE_CONFIG.contact.facebookHandle}\n• Working Hours: ${SITE_CONFIG.contact.hours.en}`,
      suggestedPrompts:
        lang === 'ar'
          ? ['أين يقع مقر المؤسسة؟', 'كيف أطلب استشارة؟']
          : ['Where is ZAWAYA located?', 'How do I request a consultation?'],
    };
  }

  // 8. How to request a consultation
  if (
    matchesAny(q, [
      'كيف اطلب استشاره',
      'طلب استشاره',
      'استشاره',
      'احجز',
      'حجز موعد',
      'ابدا مشروعي',
      'تقديم مشروع',
      'consultation',
      'request consultation',
      'start a project',
      'book',
    ])
  ) {
    // If specifically asking about engineering consulting services
    if (matchesAny(q, ['استشارات هندسيه', 'حصر كميات', 'اشراف هندسي', 'engineering consulting'])) {
      return {
        intent: 'service_consulting',
        text: buildServiceDetailReply('consulting', lang),
      };
    }

    return {
      intent: 'consultation',
      text:
        lang === 'ar'
          ? `يمكنك طلب استشارة لمشروعك بسهولة عبر:\n\n1. تعبئة نموذج «طلب الاستشارة» في هذا الموقع (الاسم، الهاتف، نوع المشروع والخدمة، المدينة، والوصف) ليتم تجهيز رسالة منظمة وإرسالها مباشرة عبر واتساب.\n2. أو مراسلتنا مباشرة على واتساب: ${SITE_CONFIG.contact.whatsappDisplay}\n3. أو الاتصال المباشر على: ${SITE_CONFIG.contact.phoneDisplay}`
          : `You can request a consultation easily in three ways:\n\n1. Fill out the "Request a Consultation" form on this page to generate a structured project brief sent directly to our WhatsApp.\n2. Message us directly on WhatsApp at ${SITE_CONFIG.contact.whatsappDisplay}.\n3. Call us directly at ${SITE_CONFIG.contact.phoneTel}.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['ما مراحل العمل في زوايا؟', 'ما خدمات زوايا؟']
          : ['What is your work process?', 'What services does ZAWAYA offer?'],
    };
  }

  // 9. Work Process / Stages
  if (
    matchesAny(q, [
      'مراحل',
      'خطوات',
      'اليه العمل',
      'كيف تعملون',
      'منهجيه',
      'طريقه العمل',
      'process',
      'steps',
      'stages',
      'workflow',
    ])
  ) {
    return {
      intent: 'process',
      text:
        lang === 'ar'
          ? `نعمل في مؤسسة زوايا وفق خمس مراحل واضحة:\n\n01 — الاستماع وفهم الاحتياج\n02 — دراسة المشروع والتخطيط\n03 — التصميم والتطوير\n04 — التنفيذ والتجهيز\n05 — المتابعة والتسليم\n\nنرافقك في كل خطوة لضمان توافق التصميم والتنفيذ مع رؤيتك.`
          : `ZAWAYA guides every project through five structured stages:\n\n01 — Listening & Understanding Needs\n02 — Project Study & Planning\n03 — Design & Development\n04 — Execution & Fit-Out\n05 — Follow-Up & Handover`,
    };
  }

  // 10. Specific Service Categories
  if (
    matchesAny(q, [
      'معماري',
      'انشائي',
      'مخطط',
      'مخططات',
      'واجهه',
      'واجهات',
      'تنسيق مواقع',
      'رفع مساحات',
      'architectural',
      'architecture',
      'structural',
      'blueprint',
      'facade',
      'landscape',
    ])
  ) {
    return {
      intent: 'service_architecture',
      text: buildServiceDetailReply('architecture', lang),
    };
  }

  if (
    matchesAny(q, [
      'محل',
      'محلات',
      'معرض',
      'معارض',
      'مول',
      'مكتب',
      'مكاتب',
      'استقبال',
      'كافيه',
      'مقهى',
      'مطعم',
      'كشك',
      'اكشاك',
      'تجاري',
      'commercial',
      'shop',
      'retail',
      'store',
      'showroom',
      'mall',
      'cafe',
      'restaurant',
      'reception',
      'kiosk',
    ])
  ) {
    return {
      intent: 'service_commercial',
      text: buildServiceDetailReply('commercial', lang),
    };
  }

  if (
    matchesAny(q, [
      'داخلي',
      'خارجي',
      'مجلس',
      'مجالس',
      'ديوان',
      'دواوين',
      'مغربي',
      'غرفه نوم',
      'غرف نوم',
      'مطبخ',
      'مطابخ',
      'اثاث',
      'فرش',
      'اسقف',
      'سقف',
      'فيلا',
      'فلل',
      'منزل',
      'منازل',
      'شقه',
      'interior',
      'exterior',
      'majlis',
      'diwan',
      'bedroom',
      'kitchen',
      'furniture',
      'ceiling',
      'villa',
      'home',
    ])
  ) {
    return {
      intent: 'service_interior',
      text: buildServiceDetailReply('interior-exterior', lang),
    };
  }

  if (
    matchesAny(q, [
      'تنفيذ',
      'تشطيب',
      'تشطيبات',
      'ديكور',
      'ديكورات',
      'كهرباء',
      'سباكه',
      'صحي',
      'تبليط',
      'بلاط',
      'رخام',
      'execution',
      'finishing',
      'electrical',
      'plumbing',
      'tiling',
      'fit out',
    ])
  ) {
    return {
      intent: 'service_execution',
      text: buildServiceDetailReply('execution', lang),
    };
  }

  if (
    matchesAny(q, [
      'حصر كميات',
      'كميات',
      'مواصفات',
      'اداره مشاريع',
      'اشراف',
      'متابعه التنفيذ',
      'استشارات هندسيه',
      'boq',
      'specifications',
      'project management',
      'supervision',
      'consulting',
    ])
  ) {
    return {
      intent: 'service_consulting',
      text: buildServiceDetailReply('consulting', lang),
    };
  }

  // 11. All Services Overview
  if (
    matchesAny(q, [
      'خدمات',
      'خدمه',
      'تقدمون',
      'مجالات',
      'تخصصات',
      'نشاط',
      'services',
      'what do you do',
      'offerings',
    ])
  ) {
    const overview = SERVICE_CATEGORIES.map(
      (cat) => `${cat.index}. ${cat.title[lang]}`
    ).join('\n');

    return {
      intent: 'services_overview',
      text:
        lang === 'ar'
          ? `تقدم مؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور خمس فئات رئيسية من الخدمات المتكاملة:\n\n${overview}\n\nاختر أي تخصص ترغب في معرفة تفاصيله، أو اطلب استشارة لمشروعك مباشرة.`
          : `ZAWAYA Engineering, Design & Interior Execution provides five integrated service divisions:\n\n${overview}\n\nAsk about any specific division for its full scope, or request a consultation directly.`,
      suggestedPrompts:
        lang === 'ar'
          ? ['التصميم الداخلي والديكور', 'التصميم التجاري والمحلات', 'التنفيذ والتشطيبات']
          : ['Interior & exterior design', 'Commercial & retail design', 'Execution & finishing'],
    };
  }

  // 12. Portfolio / Projects
  if (
    matchesAny(q, [
      'اعمال',
      'مشاريع',
      'معرض',
      'نماذج',
      'صور',
      'سابقه اعمال',
      'القرشي',
      'المتحده',
      'زركون',
      'العنقري',
      'المليونير',
      'تشيكن',
      'portfolio',
      'projects',
      'works',
      'gallery',
      'samples',
    ])
  ) {
    const sampleTitles = PORTFOLIO_PROJECTS.slice(0, 5)
      .map((p) => `• ${p.title[lang]}`)
      .join('\n');
    return {
      intent: 'portfolio',
      text:
        lang === 'ar'
          ? `يعرض معرض أعمال زوايا ${PORTFOLIO_PROJECTS.length} مشروعاً حقيقياً متنوعاً بين المجالس والمنازل، المحلات والمعارض، المكاتب والاستقبالات، والواجهات الخارجية، ومن أبرزها:\n\n${sampleTitles}\n\nيمكنك استعراض جميع الصور والتفاصيل في قسم «معرض الأعمال» أو عبر صفحة «جميع أعمالنا».`
          : `ZAWAYA’s portfolio showcases ${PORTFOLIO_PROJECTS.length} real projects spanning residential majlis & homes, retail showrooms, corporate offices & receptions, and exterior facades, including:\n\n${sampleTitles}\n\nExplore the full gallery and multi-angle lightbox in our Portfolio section or the "All Projects" archive.`,
    };
  }

  // 13. About ZAWAYA / Stats / Why ZAWAYA
  if (
    matchesAny(q, [
      'من نحن',
      'من انتم',
      'من هي زوايا',
      'عن زوايا',
      'نبذه',
      'تعريف',
      'لماذا زوايا',
      'انجازات',
      'ارقام',
      'احصائيات',
      'about',
      'who are you',
      'why zawaya',
      'stats',
      'numbers',
    ])
  ) {
    return {
      intent: 'about',
      text:
        lang === 'ar'
          ? `**ZAWAYA | زوايا** مؤسسة متخصصة في الهندسة والتصميم وتنفيذ الديكور في صنعاء، الجمهورية اليمنية.\n\nنجمع بين الرؤية الهندسية والإبداع التصميمي ودقة التنفيذ لنرافق المشروع من الفكرة والمخطط حتى اكتمال التشطيب، ونفخر بثقة +150 عميلاً وإنجاز 200 مشروع وأكثر من 40 شراكة ناجحة.`
          : `**ZAWAYA** is an engineering, architectural & interior design, and decor execution firm based in Sana'a, Republic of Yemen.\n\nWe unite thoughtful engineering, refined design, and precision execution—proudly trusted by +150 clients across 200 completed projects and 40+ successful partnerships.`,
    };
  }

  // 14. Thanks / Appreciation
  if (matchesAny(q, ['شكرا', 'مشكور', 'يعطيك العافيه', 'تسلم', 'جزاك الله', 'thanks', 'thank you'])) {
    return {
      intent: 'thanks',
      text:
        lang === 'ar'
          ? 'العفو، يسعدني دائماً خدمتك! إذا كان لديك أي استفسار آخر حول خدمات زوايا أو ترغب في بدء مشروعك، أنا هنا للمساعدة.'
          : 'You are most welcome! If you have any other questions about ZAWAYA or would like to start your project, feel free to ask anytime.',
    };
  }

  // 15. Greetings
  if (
    matchesAny(q, [
      'مرحبا',
      'اهلا',
      'هلا',
      'السلام عليكم',
      'سلام',
      'صباح الخير',
      'مساء الخير',
      'hello',
      'hi',
      'hey',
      'good morning',
      'good evening',
    ])
  ) {
    return {
      intent: 'greeting',
      text:
        lang === 'ar'
          ? 'مرحباً بك في مؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور! كيف يمكنني مساعدتك اليوم؟ يمكنك سؤالي عن خدماتنا، أعمالنا، مراحل العمل، موقعنا في صنعاء، أو طريقة طلب استشارة.'
          : 'Welcome to ZAWAYA Engineering, Design & Interior Execution! How can I help you today? You can ask about our services, portfolio, work process, Sana’a location, or how to request a consultation.',
      suggestedPrompts:
        lang === 'ar'
          ? ['ما خدمات زوايا؟', 'كيف أطلب استشارة؟', 'أين يقع مقر المؤسسة؟']
          : ['What services does ZAWAYA offer?', 'How do I request a consultation?', 'Where is ZAWAYA located?'],
    };
  }

  // 16. Certified Fallback (exact required wording when no confident match exists)
  return {
    intent: 'unknown',
    text:
      lang === 'ar'
        ? 'لا تتوفر لدي معلومة مؤكدة حول هذا الموضوع حالياً، ويسعد فريق زوايا بمساعدتك مباشرة عبر واتساب.'
        : 'I do not have confirmed information on this topic at the moment. The ZAWAYA team will be happy to assist you directly via WhatsApp.',
    suggestedPrompts:
      lang === 'ar'
        ? ['ما خدمات زوايا؟', 'كيف أطلب استشارة؟', 'ما أرقام التواصل؟']
        : ['What services does ZAWAYA offer?', 'How do I request a consultation?', 'How can I contact you?'],
  };
}
