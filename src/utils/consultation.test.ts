import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CONSULTATION_FORM,
  buildConsultationWhatsAppMessage,
  buildWhatsAppUrl,
  filterPortfolioProjects,
  isValidPhone,
  validateConsultationForm,
} from './consultation';
import { PORTFOLIO_PROJECTS } from '../data/projects';
import { TRANSLATIONS } from '../data/translations';
import { buildZawayaSystemInstruction } from '../data/knowledgeBase';

test('isValidPhone validates Yemen and international phone numbers properly', () => {
  assert.equal(isValidPhone('775007300'), true);
  assert.equal(isValidPhone('+967 735 400 000'), true);
  assert.equal(isValidPhone('12345'), false);
  assert.equal(isValidPhone('abc775007300'), false);
});

test('validateConsultationForm rejects empty submission with localized errors', () => {
  const arErrors = validateConsultationForm(INITIAL_CONSULTATION_FORM, 'ar');
  assert.ok(arErrors.name);
  assert.ok(arErrors.phone);
  assert.ok(arErrors.projectType);
  assert.ok(arErrors.serviceType);
  assert.ok(arErrors.city);
  assert.ok(arErrors.description);

  const enErrors = validateConsultationForm(INITIAL_CONSULTATION_FORM, 'en');
  assert.match(enErrors.name || '', /full name/i);
  assert.match(enErrors.phone || '', /phone number/i);
});

test('validateConsultationForm accepts valid data and formats WhatsApp URL cleanly', () => {
  const validData = {
    name: 'محمد الحنيش',
    phone: '775007300',
    projectType: 'villa',
    serviceType: 'interior',
    city: 'صنعاء',
    area: '240 م²',
    description: 'تصميم داخلي وتنفيذ ديكور لمجلس وصالة معيشة في فيلا سكنية.',
    preferredContact: 'whatsapp' as const,
  };

  const errors = validateConsultationForm(validData, 'ar');
  assert.deepEqual(errors, {});

  const copy = TRANSLATIONS.ar.consultation;
  const msg = buildConsultationWhatsAppMessage(validData, 'ar', {
    projectTypes: copy.projectTypes,
    serviceTypes: copy.serviceTypes,
    preferredContacts: copy.preferredContacts,
  });

  assert.match(msg, /محمد الحنيش/);
  assert.match(msg, /فيلا أو منزل/);
  assert.match(msg, /تصميم داخلي/);
  assert.match(msg, /240 م²/);

  const url = buildWhatsAppUrl(msg);
  assert.ok(url.startsWith('https://wa.me/967735400000?text='));
  assert.equal(decodeURIComponent(url.split('?text=')[1]), msg);
});

test('filterPortfolioProjects filters by category and searches across Arabic and English', () => {
  const all = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'all');
  assert.equal(all.length, PORTFOLIO_PROJECTS.length);

  const exterior = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'exterior');
  assert.ok(exterior.length >= 4);
  for (const project of exterior) {
    assert.ok(project.categories.includes('exterior'));
  }

  const united = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'all', 'المتحدة', 'ar');
  assert.equal(united.length, 1);
  assert.equal(united[0].id, 'united-insurance-branch');
  assert.equal(united[0].images.length, 3);

  const perfumeEn = filterPortfolioProjects(PORTFOLIO_PROJECTS, 'shops', 'Qurashi', 'en');
  assert.equal(perfumeEn.length, 1);
  assert.equal(perfumeEn[0].id, 'ibraheem-al-qurashi-boutique');
});

test('buildZawayaSystemInstruction contains official facts and strict guardrails', () => {
  const prompt = buildZawayaSystemInstruction('ar');
  assert.match(prompt, /775007300/);
  assert.match(prompt, /735400000/);
  assert.match(prompt, /zawaya40@gmail\.com/);
  assert.match(prompt, /شارع الخمسين/);
  assert.match(prompt, /لا تتوفر لدي معلومة مؤكدة حول هذا الموضوع حالياً/);
  assert.match(prompt, /لا تخترع أبداً أسعاراً/);
});
