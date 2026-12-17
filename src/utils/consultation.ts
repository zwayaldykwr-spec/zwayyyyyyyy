import type { Language } from '../data/siteConfig';
import { SITE_CONFIG } from '../data/siteConfig';
import type { PortfolioCategoryId, PortfolioProject } from '../data/projects';

export interface ConsultationFormData {
  name: string;
  phone: string;
  projectType: string;
  serviceType: string;
  city: string;
  area: string;
  description: string;
  preferredContact: 'whatsapp' | 'call' | 'email';
}

export interface ConsultationValidationErrors {
  name?: string;
  phone?: string;
  projectType?: string;
  serviceType?: string;
  city?: string;
  description?: string;
}

export const INITIAL_CONSULTATION_FORM: ConsultationFormData = {
  name: '',
  phone: '',
  projectType: '',
  serviceType: '',
  city: '',
  area: '',
  description: '',
  preferredContact: 'whatsapp',
};

export function sanitizeInput(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}

export function isValidPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/[\s\-()+]/g, '');
  return /^\d{7,15}$/.test(digitsOnly);
}

export function validateConsultationForm(
  data: ConsultationFormData,
  lang: Language
): ConsultationValidationErrors {
  const errors: ConsultationValidationErrors = {};
  const isAr = lang === 'ar';

  if (sanitizeInput(data.name).length < 2) {
    errors.name = isAr
      ? 'يرجى إدخال الاسم الكامل (حرفان على الأقل).'
      : 'Please enter your full name (at least 2 characters).';
  }

  if (!sanitizeInput(data.phone) || !isValidPhone(data.phone)) {
    errors.phone = isAr
      ? 'يرجى إدخال رقم هاتف صحيح (من 7 إلى 15 رقماً).'
      : 'Please enter a valid phone number (7–15 digits).';
  }

  if (!data.projectType) {
    errors.projectType = isAr
      ? 'يرجى اختيار نوع المشروع.'
      : 'Please select a project type.';
  }

  if (!data.serviceType) {
    errors.serviceType = isAr
      ? 'يرجى اختيار نوع الخدمة المطلوبة.'
      : 'Please select the required service.';
  }

  if (sanitizeInput(data.city).length < 2) {
    errors.city = isAr
      ? 'يرجى تحديد المدينة.'
      : 'Please enter your city.';
  }

  if (sanitizeInput(data.description).length < 10) {
    errors.description = isAr
      ? 'يرجى كتابة وصف مختصر للمشروع (10 أحرف على الأقل).'
      : 'Please provide a brief project description (at least 10 characters).';
  }

  return errors;
}

export interface ConsultationLabelsMap {
  projectTypes: Record<string, string>;
  serviceTypes: Record<string, string>;
  preferredContacts: Record<'whatsapp' | 'call' | 'email', string>;
}

export function buildConsultationWhatsAppMessage(
  data: ConsultationFormData,
  lang: Language,
  labels: ConsultationLabelsMap
): string {
  const cleanName = sanitizeInput(data.name);
  const cleanPhone = sanitizeInput(data.phone);
  const cleanCity = sanitizeInput(data.city);
  const cleanArea = sanitizeInput(data.area);
  const cleanDescription = sanitizeInput(data.description);
  const projectLabel = labels.projectTypes[data.projectType] || data.projectType;
  const serviceLabel = labels.serviceTypes[data.serviceType] || data.serviceType;
  const contactLabel = labels.preferredContacts[data.preferredContact] || data.preferredContact;

  if (lang === 'ar') {
    const lines = [
      'السلام عليكم ورحمة الله وبركاته،',
      'طلب استشارة جديد عبر موقع زوايا (ZAWAYA):',
      '',
      `• الاسم: ${cleanName}`,
      `• رقم الهاتف: ${cleanPhone}`,
      `• نوع المشروع: ${projectLabel}`,
      `• الخدمة المطلوبة: ${serviceLabel}`,
      `• المدينة: ${cleanCity}`,
      ...(cleanArea ? [`• المساحة التقريبية: ${cleanArea}`] : []),
      `• وسيلة التواصل المفضلة: ${contactLabel}`,
      '',
      '• وصف المشروع:',
      cleanDescription,
    ];
    return lines.join('\n');
  }

  const lines = [
    'Hello ZAWAYA Engineering & Design Team,',
    'New Consultation Request via ZAWAYA Website:',
    '',
    `• Name: ${cleanName}`,
    `• Phone: ${cleanPhone}`,
    `• Project Type: ${projectLabel}`,
    `• Required Service: ${serviceLabel}`,
    `• City: ${cleanCity}`,
    ...(cleanArea ? [`• Approximate Area: ${cleanArea}`] : []),
    `• Preferred Contact: ${contactLabel}`,
    '',
    '• Project Description:',
    cleanDescription,
  ];
  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, baseUrl: string = SITE_CONFIG.contact.whatsappBaseUrl): string {
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export function filterPortfolioProjects(
  projects: PortfolioProject[],
  category: PortfolioCategoryId,
  query = '',
  lang: Language = 'ar'
): PortfolioProject[] {
  const normalizedQuery = query.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory =
      category === 'all' || project.categories.includes(category);

    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      project.title[lang],
      project.title.ar,
      project.title.en,
      project.description[lang],
      ...project.services.map((s) => s[lang]),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
