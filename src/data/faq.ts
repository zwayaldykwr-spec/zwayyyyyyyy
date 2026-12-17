import type { LocalizedText } from './siteConfig';

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'services',
    question: {
      ar: 'ما الخدمات التي تقدمها مؤسسة زوايا؟',
      en: 'What services does ZAWAYA provide?',
    },
    answer: {
      ar: 'تقدم مؤسسة زوايا خدمات متكاملة تشمل: الهندسة والتصميم المعماري والإنشائي، التصميم الداخلي والخارجي للفلل والمنازل والمجالس وغرف النوم والمطابخ، التصميم التجاري للمحلات والمعارض والمكاتب والكافيهات، التنفيذ والتشطيبات الكاملة (ديكور، كهرباء، سباكة، تبليط، أسقف، أثاث)، بالإضافة إلى الاستشارات الهندسية وحصر الكميات وإدارة المشاريع والإشراف الهندسي.',
      en: 'ZAWAYA provides integrated solutions spanning architectural and structural engineering, residential interior and exterior design (villas, homes, majlis, bedrooms, kitchens), commercial design (shops, malls, showrooms, offices, cafes), turnkey execution and finishing (decor, electrical, plumbing, tiling, ceilings, furniture), as well as engineering consultations, BOQ preparation, project management, and site supervision.',
    },
  },
  {
    id: 'design-and-execution',
    question: {
      ar: 'هل تقدمون التصميم والتنفيذ معاً؟',
      en: 'Do you offer both design and execution together?',
    },
    answer: {
      ar: 'نعم، نوفّر في زوايا حلاً متكاملاً يربط بين التصميم الهندسي والديكوري وبين أعمال التنفيذ والتشطيبات والإشراف الميداني، بحيث ينتقل المشروع من الفكرة والمخطط إلى الواقع بتناغم تام وجودة متقنة.',
      en: 'Yes. ZAWAYA delivers an integrated journey that connects architectural and interior design directly with on-site execution, finishing works, and engineering supervision so every detail translates accurately into reality.',
    },
  },
  {
    id: 'commercial-shops',
    question: {
      ar: 'هل تقدمون خدمات تصميم المحلات التجارية؟',
      en: 'Do you design commercial shops and retail spaces?',
    },
    answer: {
      ar: 'بالتأكيد. نمتلك خبرة واسعة في تصميم وتنفيذ المحلات التجارية، المعارض، المولات، المكاتب، الاستقبالات، المطاعم، الكافيهات، والأكشاك التجارية بما يعزز الهوية البصرية للمشروع ويحسّن تجربة العملاء.',
      en: 'Yes. We specialize in designing and fitting out retail stores, showrooms, malls, corporate offices, receptions, restaurants, cafes, and compact commercial kiosks tailored to elevate customer experience.',
    },
  },
  {
    id: 'interior-only',
    question: {
      ar: 'هل يمكن طلب تصميم داخلي فقط؟',
      en: 'Can I request interior design services only?',
    },
    answer: {
      ar: 'نعم، يمكنكم طلب خدمة التصميم الداخلي أو المعماري أو الخارجي بشكل مستقل، أو ضمن باقة متكاملة مع التنفيذ والإشراف، وذلك بحسب طبيعة مشروعكم واحتياجاتكم.',
      en: 'Yes, you can commission interior, architectural, or exterior design independently, or combine it with execution and supervision depending on your project scope.',
    },
  },
  {
    id: 'engineering-consulting',
    question: {
      ar: 'هل تقدمون الاستشارات الهندسية؟',
      en: 'Do you provide engineering consultations?',
    },
    answer: {
      ar: 'نعم، نقدم الاستشارات الهندسية المتخصصة، وحصر الكميات والمواصفات، وإدارة المشاريع، والإشراف الهندسي، ومتابعة التنفيذ لضمان وضوح المخططات ودقة الأعمال.',
      en: 'Yes. We offer specialized engineering consultations, bills of quantities (BOQ) and technical specifications, project management, engineering supervision, and execution follow-up.',
    },
  },
  {
    id: 'how-to-consult',
    question: {
      ar: 'كيف يمكنني طلب استشارة؟',
      en: 'How can I request a consultation?',
    },
    answer: {
      ar: 'يمكنكم طلب استشارة مباشرة عبر نموذج "طلب الاستشارة" في هذا الموقع لإرسال تفاصيل مشروعكم منظمة إلى واتساب، أو التواصل المباشر عبر واتساب على الرقم 735400000، أو الاتصال المباشر على الرقم 775007300.',
      en: 'You can submit your project details via the Consultation Request form on this website to send a structured message directly to WhatsApp, message us on WhatsApp at 735400000, or call us directly at 775007300.',
    },
  },
  {
    id: 'location',
    question: {
      ar: 'أين يقع مقر المؤسسة؟',
      en: 'Where is ZAWAYA located?',
    },
    answer: {
      ar: 'يقع مقر مؤسسة زوايا في الجمهورية اليمنية — صنعاء، شارع الخمسين، جوار فندق شهران، باتجاه الجامعة اللبنانية، جوار الفخامة متعهد حفلات. ويمكنكم فتح الموقع مباشرة عبر خرائط Google من قسم التواصل.',
      en: "ZAWAYA is located in Sana'a, Republic of Yemen — Al-Khamsin Street, next to Shahran Hotel, toward the Lebanese University, beside Al-Fakhama Event Planners. You can open the exact pin on Google Maps in our Contact section.",
    },
  },
  {
    id: 'contact-channels',
    question: {
      ar: 'كيف يمكن التواصل معكم؟',
      en: 'How can we get in touch with you?',
    },
    answer: {
      ar: 'يسعدنا تواصلكم عبر الاتصال المباشر على الرقم 775007300، أو عبر واتساب على الرقم 735400000، أو عبر البريد الإلكتروني zawaya40@gmail.com، وكذلك عبر حساباتنا الرسمية في إنستغرام (@zawaya_interior_) وفيسبوك (zawayayem).',
      en: 'You can reach us by direct phone at +967 775007300, WhatsApp at +967 735400000, email at zawaya40@gmail.com, or through our official Instagram (@zawaya_interior_) and Facebook (zawayayem) accounts.',
    },
  },
  {
    id: 'working-hours',
    question: {
      ar: 'ما ساعات العمل؟',
      en: 'What are your working hours?',
    },
    answer: {
      ar: 'نحن متاحون لخدمتكم والتواصل معكم على مدار 24 ساعة يومياً، طوال أيام الأسبوع.',
      en: 'We are available 24 hours a day, 7 days a week.',
    },
  },
];
