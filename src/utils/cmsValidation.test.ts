import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  normalizeWhatsAppDigits,
  reorderItems,
  sanitizeSafeUrl,
  validateNewPassword,
  validateUploadedImageBuffer,
} from './cmsValidation.ts';
import { createDefaultCmsState } from '../data/defaultCmsState.ts';

test('sanitizeSafeUrl allows safe schemes and blocks javascript/data/protocol-relative URLs', () => {
  assert.equal(sanitizeSafeUrl('https://zawaya.pro/about'), 'https://zawaya.pro/about');
  assert.equal(sanitizeSafeUrl('/assets/uploads/hero.webp'), '/assets/uploads/hero.webp');
  assert.equal(sanitizeSafeUrl('#services'), '#services');
  assert.equal(sanitizeSafeUrl('mailto:zawaya40@gmail.com'), 'mailto:zawaya40@gmail.com');
  assert.equal(sanitizeSafeUrl('tel:+967775007300'), 'tel:+967775007300');

  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeSafeUrl('//evil.com/phish'), '');
});

test('validateNewPassword enforces minimum length and complexity', () => {
  assert.equal(validateNewPassword('12345').valid, false);
  assert.equal(validateNewPassword('abcdefgh').valid, false);
  assert.equal(validateNewPassword('Zawaya2026!').valid, true);
  assert.equal(validateNewPassword('735400000').valid, true);
});

test('isValidEmail validates standard email addresses', () => {
  assert.equal(isValidEmail('zawaya40@gmail.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('a@b'), false);
});

test('validateUploadedImageBuffer accepts PNG/JPEG/WEBP/safe SVG and blocks malicious SVG', () => {
  const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.equal(validateUploadedImageBuffer(pngBuf, 'image/png').ok, true);

  const jpgBuf = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
  assert.equal(validateUploadedImageBuffer(jpgBuf, 'image/jpeg').ok, true);

  const safeSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/></svg>');
  assert.equal(validateUploadedImageBuffer(safeSvg, 'image/svg+xml').ok, true);

  const xssSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script></svg>');
  assert.equal(validateUploadedImageBuffer(xssSvg, 'image/svg+xml').ok, false);

  const randomBin = Buffer.from('not an image');
  assert.equal(validateUploadedImageBuffer(randomBin, 'image/png').ok, false);
});

test('reorderItems updates positions and normalizes sequential order indices', () => {
  const items = [
    { id: 'a', order: 0 },
    { id: 'b', order: 1 },
    { id: 'c', order: 2 },
  ];
  const moved = reorderItems(items, 2, 0);
  assert.deepEqual(
    moved.map((i) => [i.id, i.order]),
    [
      ['c', 0],
      ['a', 1],
      ['b', 2],
    ]
  );
});

test('normalizeWhatsAppDigits strips formatting symbols cleanly', () => {
  assert.equal(normalizeWhatsAppDigits('+967 735-400-000'), '967735400000');
  assert.equal(normalizeWhatsAppDigits('00967735400000'), '967735400000');
});

test('createDefaultCmsState mirrors existing ZAWAYA site data accurately', () => {
  const state = createDefaultCmsState();
  assert.equal(state.services.length, 5);
  assert.equal(state.services[4].title, 'تصميم وتنفيذ غرف الألعاب');
  assert.equal(state.sectors.length, 8);
  assert.equal(state.partners.length, 14);
  assert.equal(state.stats.length, 2);
  assert.equal(state.contact.showWorkingHours, false);
  assert.equal(state.contact.email, 'zawaya40@gmail.com');
});
