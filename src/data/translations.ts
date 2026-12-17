import type { Language } from './siteConfig';

export interface AboutCardCopy {
  id: 'architecture' | 'interior' | 'commercial' | 'execution';
  number: string;
  title: string;
  description: string;
}

export interface WhyItemCopy {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStepCopy {
  number: string;
  title: string;
  description: string;
}

export interface SiteCopy {
  meta: {
    homeTitle: string;
    portfolioTitle: string;
    description: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    portfolio: string;
    why: string;
    process: string;
    contact: string;
    consultCta: string;
    switchLangLabel: string;
    openMenu: string;
    closeMenu: string;
    backToHome: string;
  };
  hero: {
    kicker: string;
    headline: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    pillars: [string, string, string];
    scrollHint: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    paragraphs: string[];
    showcaseCaption: string;
    cards: AboutCardCopy[];
  };
  services: {
    eyebrow: string;
    heading: string;
    description: string;
    viewDetails: string;
    hideDetails: string;
    requestService: string;
    includedServicesLabel: string;
  };
  stats: {
    eyebrow: string;
    heading: string;
    subtext: string;
  };
  portfolio: {
    eyebrow: string;
    heading: string;
    description: string;
    viewAllCta: string;
    viewProject: string;
    photosCount: (count: number) => string;
    emptyState: string;
    allProjectsPage: {
      eyebrow: string;
      heading: string;
      description: string;
      searchPlaceholder: string;
      showingCount: (shown: number, total: number) => string;
      backHome: string;
    };
    lightbox: {
      close: string;
      previous: string;
      next: string;
      servicesTitle: string;
      inquireSimilar: string;
    };
  };
  why: {
    eyebrow: string;
    heading: string;
    lead: string;
    items: WhyItemCopy[];
  };
  process: {
    eyebrow: string;
    heading: string;
    lead: string;
    steps: ProcessStepCopy[];
  };
  consultation: {
    eyebrow: string;
    heading: string;
    lead: string;
    note: string;
    fields: {
      name: string;
      namePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      projectType: string;
      projectTypePlaceholder: string;
      serviceType: string;
      serviceTypePlaceholder: string;
      city: string;
      cityPlaceholder: string;
      area: string;
      areaPlaceholder: string;
      description: string;
      descriptionPlaceholder: string;
      preferredContact: string;
    };
    projectTypes: Record<string, string>;
    serviceTypes: Record<string, string>;
    preferredContacts: Record<'whatsapp' | 'call' | 'email', string>;
    submitCta: string;
    formErrorBanner: string;
    successTitle: string;
    successBody: string;
    openWhatsAppCta: string;
    editRequestCta: string;
    copySummaryCta: string;
    copiedLabel: string;
  };
  contact: {
    eyebrow: string;
    heading: string;
    lead: string;
    addressLabel: string;
    openMapCta: string;
    phoneLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    hoursLabel: string;
    socialLabel: string;
    callNow: string;
    chatWhatsapp: string;
  };
  faq: {
    eyebrow: string;
    heading: string;
    lead: string;
  };
  footer: {
    description: string;
    quickLinksTitle: string;
    servicesTitle: string;
    contactTitle: string;
    copyright: string;
    allProjectsLink: string;
  };
  floatingWhatsapp: {
    tooltip: string;
    ariaLabel: string;
  };
  assistant: {
    name: string;
    subtitle: string;
    greetingTooltip: string;
    openAria: string;
    closeAria: string;
    minimizeAria: string;
    dismissGreetingAria: string;
    welcomeMessage: string;
    inputPlaceholder: string;
    sendAria: string;
    typingLabel: string;
    quickPrompts: string[];
    whatsappHandoff: string;
    errorFallback: string;
    resetChat: string;
  };
}

export const TRANSLATIONS: Record<Language, SiteCopy> = {
  ar: {
    meta: {
      homeTitle: 'ZAWAYA | زوايا للهندسة والتصميم وتنفيذ الديكور — صنعاء، اليمن',
      portfolioTitle: 'جميع أعمالنا — ZAWAYA | زوايا للهندسة والتصميم وتنفيذ الديكور',
      description:
        'مؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور في صنعاء، اليمن. تصميم معماري، تصميم داخلي وخارجي، تصميم محلات تجارية، تنفيذ ديكورات وتشطيبات واستشارات هندسية.',
    },
    nav: {
      home: 'الرئيسية',
      about: 'من نحن',
      services: 'خدماتنا',
      portfolio: 'أعمالنا',
      why: 'لماذا زوايا؟',
      process: 'مراحل العمل',
      contact: 'تواصل معنا',
      consultCta: 'طلب استشارة',
      switchLangLabel: 'EN',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      backToHome: 'العودة للرئيسية',
    },
    hero: {
      kicker: 'ZAWAYA | زوايا للهندسة والتصميم وتنفيذ الديكور',
      headline: 'نصمم المساحات... ونحوّل الأفكار إلى واقع.',
      description:
        'في زوايا، نجمع بين الرؤية الهندسية والإبداع التصميمي ودقة التنفيذ لنصنع مساحات تنبض بالجمال والوظيفة، من الفكرة والمخطط إلى أدق تفاصيل التشطيب.',
      primaryCta: 'اكتشف أعمالنا',
      secondaryCta: 'اطلب استشارتك الآن',
      pillars: ['هندسة مدروسة', 'تصميم استثنائي', 'تنفيذ متقن'],
      scrollHint: 'تصفّح المزيد',
    },
    about: {
      eyebrow: 'من نحن — ZAWAYA',
      heading: 'نصنع التفاصيل التي تصنع الفرق.',
      paragraphs: [
        'زوايا مؤسسة متخصصة في الهندسة والتصميم وتنفيذ الديكور، نؤمن بأن كل مساحة تحمل فرصة لصناعة تجربة مختلفة.',
        'نعمل على تحويل احتياجات عملائنا وأفكارهم إلى تصاميم مدروسة تجمع بين الجمال والوظيفة، مع الاهتمام بأدق التفاصيل في التخطيط والتصميم والإشراف والتنفيذ.',
        'نرافق المشروع من الفكرة الأولى وحتى اكتمال تفاصيله، من خلال حلول هندسية وتصميمية متكاملة تلائم طبيعة كل مساحة واحتياجات أصحابها.',
      ],
      showcaseCaption: 'مقتطفات مختارة من مشاريع زوايا — من الرؤية المعمارية حتى التشطيب النهائي',
      cards: [
        {
          id: 'architecture',
          number: '01',
          title: 'التصميم المعماري والهندسي',
          description:
            'نضع الأسس الهندسية للمشاريع من خلال إعداد التصاميم والمخططات والحلول المعمارية التي تحقق التوازن بين الجمال والكفاءة العملية.',
        },
        {
          id: 'interior',
          number: '02',
          title: 'التصميم الداخلي والديكور',
          description:
            'نصمم المساحات الداخلية بعناية، من توزيع العناصر والأثاث إلى اختيار الخامات والألوان والإضاءة، لنصنع بيئات متناسقة تعكس الذوق والهوية.',
        },
        {
          id: 'commercial',
          number: '03',
          title: 'التصميم التجاري والمساحات المهنية',
          description:
            'نطور تصاميم المحلات والمعارض والمكاتب والمساحات التجارية لتقديم بيئات جذابة وعملية تعزز تجربة الزوار والعملاء.',
        },
        {
          id: 'execution',
          number: '04',
          title: 'التنفيذ والتشطيبات والإشراف',
          description:
            'نحوّل التصاميم إلى واقع من خلال أعمال التنفيذ والتشطيبات والإشراف على التفاصيل الهندسية، مع الحرص على جودة العمل ودقة الإنجاز.',
        },
      ],
    },
    services: {
      eyebrow: 'خدماتنا',
      heading: 'حلول هندسية وتصميمية متكاملة لكل مساحة.',
      description:
        'من التخطيط الهندسي إلى أدق تفاصيل الديكور والتنفيذ، نقدم مجموعة متكاملة من الخدمات التي تساعدك على تحويل مشروعك إلى مساحة متناسقة ومدروسة.',
      viewDetails: 'عرض تفاصيل الخدمة',
      hideDetails: 'إخفاء التفاصيل',
      requestService: 'اطلب استشارة لهذه الخدمة',
      includedServicesLabel: 'الخدمات المشمولة في هذا التخصص',
    },
    stats: {
      eyebrow: 'أرقام تعكس الثقة',
      heading: 'حضور هندسي وتصميمي متنامٍ في كل مشروع',
      subtext: 'شراكات ممتدة ومشاريع متنوعة تجمع بين الدقة الهندسية وجودة التنفيذ في صنعاء واليمن.',
    },
    portfolio: {
      eyebrow: 'معرض الأعمال',
      heading: 'مشاريع حقيقية تحكي شغفنا بالتفاصيل.',
      description:
        'نماذج مختارة من أعمال مؤسسة زوايا في التصميم الداخلي والخارجي والمحلات والمعارض والمكاتب والمجالس، من التصور التصميمي حتى التنفيذ الميداني.',
      viewAllCta: 'استعراض جميع أعمالنا',
      viewProject: 'معاينة المشروع',
      photosCount: (count: number) => (count === 1 ? 'صورة واحدة' : `${count} صور`),
      emptyState: 'لا توجد مشاريع مطابقة للتصنيف أو البحث المحدد حالياً.',
      allProjectsPage: {
        eyebrow: 'الأرشيف الكامل',
        heading: 'جميع أعمالنا',
        description:
          'استعرض المجموعة الكاملة لأعمال مؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور مصنفة حسب نوع المشروع والتخصص.',
        searchPlaceholder: 'ابحث باسم المشروع أو نوع الخدمة...',
        showingCount: (shown: number, total: number) => `عرض ${shown} من أصل ${total} مشروع`,
        backHome: 'العودة إلى الصفحة الرئيسية',
      },
      lightbox: {
        close: 'إغلاق المعاينة',
        previous: 'الصورة السابقة',
        next: 'الصورة التالية',
        servicesTitle: 'الخدمات المرتبطة بالمشروع',
        inquireSimilar: 'اطلب تصميماً مشابهاً لمشروعك',
      },
    },
    why: {
      eyebrow: 'لماذا زوايا؟',
      heading: 'لماذا يختار عملاؤنا زوايا؟',
      lead: 'لأننا لا ننظر إلى المشروع باعتباره مساحة تحتاج إلى تصميم فقط، بل تجربة متكاملة تبدأ بفهم الاحتياج وتنتهي بتفاصيل تصنع الفرق.',
      items: [
        {
          number: '01',
          title: 'رؤية هندسية مدروسة',
          description:
            'نؤسس كل مشروع على قراءة هندسية دقيقة للمساحة والحركة والإنشاء قبل الانتقال إلى المعالجات الجمالية.',
        },
        {
          number: '02',
          title: 'تصاميم تجمع الجمال والوظيفة',
          description:
            'نوازن بين أناقة الخامات والألوان والإضاءة وبين الراحة العملية وسلاسة الاستخدام اليومي لكل ركن.',
        },
        {
          number: '03',
          title: 'اهتمام بأدق التفاصيل',
          description:
            'نعتني بالتفاصيل الصغيرة في التقاء الخامات وخطوط الإضاءة وتنسيق العناصر لأنها ما يمنح المكان تميّزه.',
        },
        {
          number: '04',
          title: 'حلول تناسب طبيعة كل مشروع',
          description:
            'نصمم لكل مساحة حلاً خاصاً ينسجم مع هويتها وميزانيتها والغرض منها، سواءً كانت سكنية أو تجارية أو مهنية.',
        },
        {
          number: '05',
          title: 'تكامل بين التصميم والتنفيذ',
          description:
            'توحيد فريق التصميم والتنفيذ يضمن مطابقة الواقع للمخططات وتجنب الفجوة بين التصور الورقي والعمل الميداني.',
        },
        {
          number: '06',
          title: 'متابعة واهتمام باحتياجات العميل',
          description:
            'نحافظ على تواصل مستمر وواضح مع العميل في كل مرحلة لضمان تحقيق تطلعاته بأعلى درجات الارتياح.',
        },
      ],
    },
    process: {
      eyebrow: 'مراحل العمل',
      heading: 'من الفكرة إلى المساحة التي تحلم بها.',
      lead: 'منهجية واضحة ومنظمة ترافق مشروعك خطوة بخطوة لضمان سلاسة القرار ودقة النتيجة النهائية.',
      steps: [
        {
          number: '01',
          title: 'الاستماع وفهم الاحتياج',
          description: 'نبدأ بالتعرف على فكرة المشروع ومتطلبات العميل وطبيعة المساحة.',
        },
        {
          number: '02',
          title: 'دراسة المشروع والتخطيط',
          description: 'ندرس الاحتياجات ونحدد الحلول والتصور المناسب للمشروع.',
        },
        {
          number: '03',
          title: 'التصميم والتطوير',
          description: 'نعمل على إعداد التصاميم والمخططات واختيار التفاصيل المناسبة.',
        },
        {
          number: '04',
          title: 'التنفيذ والتجهيز',
          description: 'ننتقل إلى مرحلة التنفيذ والتشطيبات وفق نطاق العمل المتفق عليه.',
        },
        {
          number: '05',
          title: 'المتابعة والتسليم',
          description: 'متابعة تفاصيل المشروع واستكمال الأعمال وتسليم المشروع وفق الاتفاق.',
        },
      ],
    },
    consultation: {
      eyebrow: 'طلب استشارة',
      heading: 'ابدأ رحلة مشروعك معنا.',
      lead: 'شاركنا تفاصيل مساحتك وفكرتك، وسنجهّز لك رسالة استشارة منظمة للتواصل المباشر مع فريق زوايا عبر واتساب.',
      note: 'يتم تجهيز بيانات الطلب وإرسالها مباشرة عبر محادثة واتساب الرسمية مع فريق زوايا دون الحاجة لتسجيل حساب.',
      fields: {
        name: 'الاسم الكامل',
        namePlaceholder: 'أدخل اسمك الكامل',
        phone: 'رقم الهاتف',
        phonePlaceholder: 'مثال: 775007300',
        projectType: 'نوع المشروع',
        projectTypePlaceholder: 'اختر نوع المشروع',
        serviceType: 'نوع الخدمة المطلوبة',
        serviceTypePlaceholder: 'اختر الخدمة المطلوبة',
        city: 'المدينة',
        cityPlaceholder: 'مثال: صنعاء',
        area: 'المساحة التقريبية (اختياري)',
        areaPlaceholder: 'مثال: 180 م²',
        description: 'وصف المشروع',
        descriptionPlaceholder: 'اكتب نبذة عن مشروعك، متطلباتك، أو أي تفاصيل تود مشاركتها...',
        preferredContact: 'وسيلة التواصل المفضلة',
      },
      projectTypes: {
        villa: 'فيلا أو منزل',
        majlis: 'مجلس أو ديوان',
        shop: 'محل تجاري',
        showroom: 'معرض أو مول',
        office: 'مكتب أو شركة',
        cafe: 'مطعم أو كافيه',
        other: 'مشروع آخر',
      },
      serviceTypes: {
        architectural: 'تصميم معماري',
        interior: 'تصميم داخلي',
        exterior: 'تصميم خارجي',
        decor: 'تصميم ديكور',
        execution: 'تنفيذ وتشطيبات',
        consulting: 'استشارة هندسية',
        supervision: 'إشراف ومتابعة',
        other: 'خدمة أخرى',
      },
      preferredContacts: {
        whatsapp: 'واتساب',
        call: 'اتصال هاتفي',
        email: 'البريد الإلكتروني',
      },
      submitCta: 'تجهيز وإرسال الطلب عبر واتساب',
      formErrorBanner: 'يرجى مراجعة الحقول المطلوبة الموضحة أدناه قبل الإرسال.',
      successTitle: 'تم تجهيز طلب الاستشارة بنجاح',
      successBody:
        'أصبحت تفاصيل مشروعك منسّقة وجاهزة للإرسال المباشر إلى فريق زوايا عبر واتساب (لا يتم حفظ البيانات في قاعدة بيانات خارجية).',
      openWhatsAppCta: 'فتح المحادثة في واتساب وإرسال الطلب',
      editRequestCta: 'تعديل البيانات',
      copySummaryCta: 'نسخ نص الطلب',
      copiedLabel: 'تم النسخ',
    },
    contact: {
      eyebrow: 'الموقع والتواصل',
      heading: 'نحن بالقرب منك.',
      lead: 'يسعدنا استقبالكم في مقرنا بصنعاء أو تواصلكم المباشر معنا على مدار الساعة لمناقشة تفاصيل مشاريعكم.',
      addressLabel: 'العنوان الرسمي',
      openMapCta: 'افتح الموقع على خرائط Google',
      phoneLabel: 'الاتصال المباشر',
      whatsappLabel: 'واتساب',
      emailLabel: 'البريد الإلكتروني',
      hoursLabel: 'ساعات العمل',
      socialLabel: 'حسابات التواصل الاجتماعي',
      callNow: 'اتصل الآن',
      chatWhatsapp: 'محادثة واتساب',
    },
    faq: {
      eyebrow: 'الأسئلة الشائعة',
      heading: 'إجابات واضحة حول خدماتنا وآلية العمل.',
      lead: 'جمعنا أبرز التساؤلات التي يطرحها عملاؤنا قبل بدء مشاريعهم مع مؤسسة زوايا.',
    },
    footer: {
      description:
        'زوايا للهندسة والتصميم وتنفيذ الديكور. نعمل على تحويل الأفكار إلى مساحات تجمع بين الرؤية الهندسية والجمال والوظيفة.',
      quickLinksTitle: 'روابط سريعة',
      servicesTitle: 'خدماتنا الرئيسية',
      contactTitle: 'بيانات التواصل',
      copyright: '© 2026 ZAWAYA. جميع الحقوق محفوظة.',
      allProjectsLink: 'جميع أعمالنا',
    },
    floatingWhatsapp: {
      tooltip: 'تواصل معنا عبر واتساب',
      ariaLabel: 'تواصل مع زوايا عبر واتساب',
    },
    assistant: {
      name: 'مساعد زوايا الذكي',
      subtitle: 'مساعد محلي فوري بقاعدة معرفة زوايا (بدون API)',
      greetingTooltip: 'مرحباً، أنا مساعد زوايا الذكي. كيف يمكنني مساعدتك؟',
      openAria: 'فتح مساعد زوايا الذكي',
      closeAria: 'إغلاق مساعد زوايا الذكي',
      minimizeAria: 'تصغير نافذة مساعد زوايا',
      dismissGreetingAria: 'إخفاء رسالة الترحيب',
      welcomeMessage:
        'مرحباً، أنا مساعد زوايا الذكي. يسعدني مساعدتك في التعرف على خدمات مؤسسة زوايا للهندسة والتصميم وتنفيذ الديكور، أعمالنا، موقعنا، وطرق طلب الاستشارة. كيف يمكنني مساعدتك؟',
      inputPlaceholder: 'اكتب استفسارك حول زوايا أو خدماتنا...',
      sendAria: 'إرسال الرسالة',
      typingLabel: 'جاري كتابة الرد...',
      quickPrompts: [
        'ما خدمات زوايا؟',
        'كيف أطلب استشارة؟',
        'هل تقدمون التصميم والتنفيذ معاً؟',
        'أين يقع مقر المؤسسة؟',
      ],
      whatsappHandoff: 'تواصل مباشرة عبر واتساب',
      errorFallback:
        'تعذر الاتصال بخدمة المساعد الذكي في الوقت الحالي. يمكنك التواصل مباشرة مع فريق زوايا عبر واتساب على الرقم 735400000 أو الاتصال على 775007300.',
      resetChat: 'محادثة جديدة',
    },
  },
  en: {
    meta: {
      homeTitle: "ZAWAYA | Engineering, Design & Interior Execution — Sana'a, Yemen",
      portfolioTitle: 'All Projects — ZAWAYA | Engineering, Design & Interior Execution',
      description:
        "ZAWAYA Engineering, Design & Interior Execution in Sana'a, Yemen. Architectural design, residential & commercial interiors, facade design, turnkey finishing, and engineering consultancy.",
    },
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Services',
      portfolio: 'Portfolio',
      why: 'Why ZAWAYA',
      process: 'Process',
      contact: 'Contact',
      consultCta: 'Request Consultation',
      switchLangLabel: 'عربي',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      backToHome: 'Back to Home',
    },
    hero: {
      kicker: 'ZAWAYA | Engineering, Design & Interior Execution',
      headline: 'We Design Spaces... and Turn Ideas Into Reality.',
      description:
        'At ZAWAYA, we unite architectural vision, thoughtful interior design, and disciplined execution to shape spaces rich in beauty and function—from initial blueprints to the finest finishing details.',
      primaryCta: 'Explore Our Work',
      secondaryCta: 'Request a Consultation',
      pillars: ['Thoughtful Engineering', 'Exceptional Design', 'Refined Execution'],
      scrollHint: 'Scroll to explore',
    },
    about: {
      eyebrow: 'About ZAWAYA',
      heading: 'Crafting the Details That Make the Difference.',
      paragraphs: [
        'ZAWAYA is a specialized firm in engineering, architectural and interior design, and decor execution. We believe every space holds the opportunity to create a distinctive experience.',
        'We translate our clients’ needs and ideas into balanced designs that combine aesthetic calm with everyday functionality, maintaining meticulous care across planning, design, supervision, and execution.',
        'We accompany every project from the very first concept through final completion with integrated engineering and design solutions tailored to each space and its owners.',
      ],
      showcaseCaption: 'Selected highlights from ZAWAYA projects — from architectural concept to finished reality',
      cards: [
        {
          id: 'architecture',
          number: '01',
          title: 'Architectural & Engineering Design',
          description:
            'We establish the structural and architectural foundations of every project through blueprints, facade studies, and spatial solutions balancing beauty with performance.',
        },
        {
          id: 'interior',
          number: '02',
          title: 'Interior Design & Decor',
          description:
            'We shape residential interiors with care—from spatial flow and furniture layout to curated materials, palettes, and lighting that reflect personal taste and identity.',
        },
        {
          id: 'commercial',
          number: '03',
          title: 'Commercial & Professional Spaces',
          description:
            'We design retail boutiques, showrooms, offices, receptions, and cafes that elevate brand presence and offer welcoming, practical environments for visitors.',
        },
        {
          id: 'execution',
          number: '04',
          title: 'Execution, Finishing & Supervision',
          description:
            'We bring designs to life through turnkey finishing, decor execution, and close engineering supervision focused on craftsmanship and precision.',
        },
      ],
    },
    services: {
      eyebrow: 'Our Services',
      heading: 'Integrated Engineering & Design Solutions for Every Space.',
      description:
        'From architectural planning to precision decor execution and finishing, we deliver comprehensive services that turn your vision into a cohesive built environment.',
      viewDetails: 'View Service Scope',
      hideDetails: 'Hide Scope',
      requestService: 'Request This Service',
      includedServicesLabel: 'Included in This Discipline',
    },
    stats: {
      eyebrow: 'Measured Trust',
      heading: 'A Growing Footprint Across Residential & Commercial Spaces',
      subtext: "Built on enduring client relationships, architectural rigor, and quality execution across Sana'a and Yemen.",
    },
    portfolio: {
      eyebrow: 'Selected Works',
      heading: 'Real Projects Shaped by Attention to Detail.',
      description:
        'A curated archive of ZAWAYA’s architectural facades, residential interiors, formal majlis lounges, retail showrooms, corporate offices, and executed fit-outs.',
      viewAllCta: 'View All Projects',
      viewProject: 'Inspect Project',
      photosCount: (count: number) => (count === 1 ? '1 Photo' : `${count} Photos`),
      emptyState: 'No projects currently match the selected category or search query.',
      allProjectsPage: {
        eyebrow: 'Complete Archive',
        heading: 'All Projects',
        description:
          'Browse the full portfolio of ZAWAYA Engineering, Design & Interior Execution organized by project discipline and spatial category.',
        searchPlaceholder: 'Search by project title or service...',
        showingCount: (shown: number, total: number) => `Showing ${shown} of ${total} projects`,
        backHome: 'Return to Home',
      },
      lightbox: {
        close: 'Close lightbox',
        previous: 'Previous photo',
        next: 'Next photo',
        servicesTitle: 'Services Associated With This Project',
        inquireSimilar: 'Request a Similar Project',
      },
    },
    why: {
      eyebrow: 'Why ZAWAYA',
      heading: 'Why Clients Choose ZAWAYA',
      lead: 'Because we never see a project as merely a space to decorate—we see a complete experience that begins with understanding and concludes with details that make the difference.',
      items: [
        {
          number: '01',
          title: 'Thoughtful Engineering Vision',
          description:
            'Every project starts with careful architectural and structural analysis of flow, proportion, and site conditions.',
        },
        {
          number: '02',
          title: 'Beauty Balanced With Function',
          description:
            'We pair refined materials, lighting, and palettes with practical spatial layouts tailored for daily living and business.',
        },
        {
          number: '03',
          title: 'Precision in Every Detail',
          description:
            'From stone joints and wood joinery to concealed lighting lines, subtle junctions define lasting architectural quality.',
        },
        {
          number: '04',
          title: 'Solutions Tailored to Each Project',
          description:
            'Every residential, commercial, or hospitality space receives a bespoke design aligned with its purpose and character.',
        },
        {
          number: '05',
          title: 'Seamless Design & Execution',
          description:
            'Bridging design and on-site execution keeps finishes faithful to drawings and prevents friction during construction.',
        },
        {
          number: '06',
          title: 'Dedicated Client Follow-Up',
          description:
            'Clear, attentive communication throughout every stage ensures your priorities guide each milestone.',
        },
      ],
    },
    process: {
      eyebrow: 'Our Process',
      heading: 'From First Idea to the Space You Envision.',
      lead: 'A disciplined five-stage methodology guiding your project cleanly from discovery through handover.',
      steps: [
        {
          number: '01',
          title: 'Listening & Understanding Needs',
          description: 'We begin by exploring your project vision, functional requirements, and spatial context.',
        },
        {
          number: '02',
          title: 'Project Study & Planning',
          description: 'We analyze requirements to establish the optimal engineering strategy and conceptual direction.',
        },
        {
          number: '03',
          title: 'Design & Development',
          description: 'We produce architectural drawings, interior concepts, material selections, and lighting details.',
        },
        {
          number: '04',
          title: 'Execution & Fit-Out',
          description: 'We transition into on-site execution and finishing works aligned with the agreed scope.',
        },
        {
          number: '05',
          title: 'Follow-Up & Handover',
          description: 'We oversee final detailing, complete remaining works, and hand over the project as agreed.',
        },
      ],
    },
    consultation: {
      eyebrow: 'Request a Consultation',
      heading: 'Start Your Project With Us.',
      lead: 'Share your space and vision below to generate a structured consultation request sent directly to the ZAWAYA team on WhatsApp.',
      note: 'Your inquiry is formatted cleanly for direct WhatsApp submission to our official number without storing personal data in an external database.',
      fields: {
        name: 'Full Name',
        namePlaceholder: 'Enter your full name',
        phone: 'Phone Number',
        phonePlaceholder: 'e.g., 775007300',
        projectType: 'Project Type',
        projectTypePlaceholder: 'Select project type',
        serviceType: 'Required Service',
        serviceTypePlaceholder: 'Select required service',
        city: 'City',
        cityPlaceholder: "e.g., Sana'a",
        area: 'Approximate Area (Optional)',
        areaPlaceholder: 'e.g., 180 sqm',
        description: 'Project Description',
        descriptionPlaceholder: 'Tell us briefly about your project, goals, or any specific details...',
        preferredContact: 'Preferred Contact Method',
      },
      projectTypes: {
        villa: 'Villa or Home',
        majlis: 'Majlis or Diwan',
        shop: 'Retail Shop',
        showroom: 'Showroom or Mall',
        office: 'Office or Company',
        cafe: 'Restaurant or Cafe',
        other: 'Other Project',
      },
      serviceTypes: {
        architectural: 'Architectural Design',
        interior: 'Interior Design',
        exterior: 'Exterior Design',
        decor: 'Decor Design',
        execution: 'Execution & Finishing',
        consulting: 'Engineering Consultation',
        supervision: 'Supervision & Follow-Up',
        other: 'Other Service',
      },
      preferredContacts: {
        whatsapp: 'WhatsApp',
        call: 'Phone Call',
        email: 'Email',
      },
      submitCta: 'Prepare & Send via WhatsApp',
      formErrorBanner: 'Please review and complete the highlighted required fields below.',
      successTitle: 'Your Consultation Request Is Ready',
      successBody:
        'Your project details are structured and ready to send directly to the ZAWAYA team via WhatsApp (requests are not stored in a database).',
      openWhatsAppCta: 'Open WhatsApp & Send Request',
      editRequestCta: 'Edit Details',
      copySummaryCta: 'Copy Request Text',
      copiedLabel: 'Copied',
    },
    contact: {
      eyebrow: 'Location & Contact',
      heading: 'We Are Right Near You.',
      lead: "Visit our office in Sana'a or connect with our team 24/7 to discuss your upcoming engineering or interior project.",
      addressLabel: 'Official Address',
      openMapCta: 'Open Location on Google Maps',
      phoneLabel: 'Direct Phone',
      whatsappLabel: 'WhatsApp',
      emailLabel: 'Email',
      hoursLabel: 'Working Hours',
      socialLabel: 'Social Channels',
      callNow: 'Call Now',
      chatWhatsapp: 'WhatsApp Chat',
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      heading: 'Clear Answers About Our Services & Workflow.',
      lead: 'Key questions clients ask before starting an architectural, interior, or fit-out project with ZAWAYA.',
    },
    footer: {
      description:
        'ZAWAYA Engineering, Design & Interior Execution. Turning ideas into spaces that balance engineering precision, aesthetics, and everyday function.',
      quickLinksTitle: 'Quick Links',
      servicesTitle: 'Core Services',
      contactTitle: 'Contact Details',
      copyright: '© 2026 ZAWAYA. All rights reserved.',
      allProjectsLink: 'All Projects',
    },
    floatingWhatsapp: {
      tooltip: 'Chat with us on WhatsApp',
      ariaLabel: 'Contact ZAWAYA on WhatsApp',
    },
    assistant: {
      name: 'ZAWAYA Smart Assistant',
      subtitle: 'Instant local knowledge-base assistant (No API)',
      greetingTooltip: 'Hello, I am ZAWAYA Smart Assistant. How can I help you?',
      openAria: 'Open ZAWAYA Smart Assistant',
      closeAria: 'Close ZAWAYA Smart Assistant',
      minimizeAria: 'Minimize ZAWAYA Smart Assistant',
      dismissGreetingAria: 'Dismiss assistant greeting',
      welcomeMessage:
        'Hello, I am ZAWAYA Smart Assistant. I can help you explore ZAWAYA’s engineering, design, and decor execution services, featured works, office location, and consultation steps. How may I assist you?',
      inputPlaceholder: 'Ask about ZAWAYA services, projects, or location...',
      sendAria: 'Send message',
      typingLabel: 'Writing response...',
      quickPrompts: [
        'What services does ZAWAYA offer?',
        'How do I request a consultation?',
        'Do you provide design and execution together?',
        'Where is ZAWAYA located?',
      ],
      whatsappHandoff: 'Chat directly on WhatsApp',
      errorFallback:
        'Unable to reach the smart assistant right now. You can contact the ZAWAYA team directly via WhatsApp at 735400000 or call +967 775007300.',
      resetChat: 'New Chat',
    },
  },
};
