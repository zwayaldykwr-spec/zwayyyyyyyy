import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectQueryLanguage,
  getLocalAssistantReply,
  normalizeQuery,
} from './localAssistant';

test('normalizeQuery unifies Arabic letters and strips diacritics', () => {
  assert.equal(normalizeQuery('أَينَ مَوقِعُ المُؤَسَّسَة؟'), 'اين موقع الموسسه');
  assert.equal(detectQueryLanguage('ما خدمات زوايا؟', 'en'), 'ar');
  assert.equal(detectQueryLanguage('What services do you offer?', 'ar'), 'en');
});

test('local assistant answers services, location, contact, and working hours accurately', () => {
  const services = getLocalAssistantReply('ما خدمات زوايا؟', 'ar');
  assert.equal(services.intent, 'services_overview');
  assert.match(services.text, /الهندسة والتصميم المعماري/);
  assert.match(services.text, /التنفيذ والتشطيبات/);

  const location = getLocalAssistantReply('وين موقعكم في صنعاء؟', 'ar');
  assert.equal(location.intent, 'location');
  assert.match(location.text, /شارع الخمسين/);
  assert.match(location.text, /maps\.app\.goo\.gl/);

  const contact = getLocalAssistantReply('رقم الواتساب والاتصال', 'ar');
  assert.equal(contact.intent, 'contact');
  assert.match(contact.text, /775007300/);
  assert.match(contact.text, /735400000/);

  const hours = getLocalAssistantReply('What are your working hours?', 'en');
  assert.equal(hours.intent, 'hours');
  assert.match(hours.text, /24 hours/i);
});

test('local assistant enforces pricing, structural safety, off-topic, and unknown guardrails', () => {
  const pricing = getLocalAssistantReply('كم سعر المتر لتصميم فيلا؟', 'ar');
  assert.equal(pricing.intent, 'pricing');
  assert.match(pricing.text, /يعتمد تحديد التكلفة/);
  assert.match(pricing.text, /735400000/);

  const structural = getLocalAssistantReply('هل يمكن هدم جدار حامل في الصالة؟', 'ar');
  assert.equal(structural.intent, 'structural_safety');
  assert.match(structural.text, /مهندس مختص/);

  const offTopic = getLocalAssistantReply('ما هي عاصمة فرنسا؟', 'ar');
  assert.equal(offTopic.intent, 'off_topic');
  assert.match(offTopic.text, /مخصّص حصرياً/);

  const unknown = getLocalAssistantReply('استفسار غير موجود إطلاقاً xyz123', 'ar');
  assert.equal(unknown.intent, 'unknown');
  assert.equal(
    unknown.text,
    'لا تتوفر لدي معلومة مؤكدة حول هذا الموضوع حالياً، ويسعد فريق زوايا بمساعدتك مباشرة عبر واتساب.'
  );
});
