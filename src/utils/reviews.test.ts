import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReviewSummary,
  mergeAndDeduplicateReviews,
  normalizeReviewRecord,
  validateReviewInput,
  type ReviewRecord,
} from './reviews.ts';

test('validateReviewInput accepts valid Arabic review payload and trims whitespace', () => {
  const result = validateReviewInput({
    client_name: '  أحمد المنصور  ',
    project_type: 'ديكورات داخلية',
    rating: 5,
    comment: '  عمل رائع وتنفيذ دقيق في الموعد المحدد  ',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.sanitized, {
    client_name: 'أحمد المنصور',
    project_type: 'ديكورات داخلية',
    rating: 5,
    comment: 'عمل رائع وتنفيذ دقيق في الموعد المحدد',
  });
});

test('validateReviewInput rejects missing name, invalid service, out-of-range rating, and short comment', () => {
  const result = validateReviewInput({
    client_name: 'أ',
    project_type: 'خدمة غير موجودة',
    rating: 6,
    comment: 'جيد',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.client_name);
  assert.ok(result.errors.project_type);
  assert.ok(result.errors.rating);
  assert.ok(result.errors.comment);
});

test('normalizeReviewRecord drops unapproved rows and clamps valid rating', () => {
  const hidden = normalizeReviewRecord({
    id: 'r1',
    client_name: 'سالم',
    project_type: 'مقاولات عامة',
    rating: 5,
    comment: 'تقييم بانتظار المراجعة',
    is_approved: false,
    created_at: '2026-12-20T10:00:00.000Z',
  });
  assert.equal(hidden, null);

  const visible = normalizeReviewRecord({
    id: 'r2',
    client_name: 'خالد',
    project_type: 'غرف الجيمنج',
    rating: 4.6,
    comment: 'غرفة رائعة وإضاءة احترافية جداً',
    created_at: '2026-12-21T12:00:00.000Z',
  });
  assert.ok(visible);
  assert.equal(visible.rating, 5);
  assert.equal(visible.is_approved, true);
});

test('mergeAndDeduplicateReviews removes duplicates by id and fingerprint and sorts newest first', () => {
  const older: ReviewRecord = {
    id: '1',
    client_name: 'محمد علي',
    project_type: 'أركان القهوة المنزلية',
    rating: 5,
    comment: 'ركن قهوة أنيق جداً وجودة خشب ممتازة',
    is_approved: true,
    created_at: '2026-12-10T08:00:00.000Z',
  };
  const duplicateFingerprint: ReviewRecord = {
    ...older,
    id: 'local-99',
  };
  const newer: ReviewRecord = {
    id: '2',
    client_name: 'سارة حسن',
    project_type: 'جولات افتراضية (3D)',
    rating: 4,
    comment: 'الجولة الافتراضية سهّلت علينا اتخاذ القرار بسرعة',
    is_approved: true,
    created_at: '2026-12-22T09:30:00.000Z',
  };

  const merged = mergeAndDeduplicateReviews([older, newer], [duplicateFingerprint, older]);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, '2');
  assert.equal(merged[1].id, '1');
});

test('computeReviewSummary returns zeroed breakdown when empty and accurate percentages otherwise', () => {
  const empty = computeReviewSummary([]);
  assert.equal(empty.total, 0);
  assert.equal(empty.average, 0);
  assert.deepEqual(
    empty.breakdown.map((b) => b.star),
    [5, 4, 3, 2, 1]
  );

  const summary = computeReviewSummary([
    {
      id: '1',
      client_name: 'أ',
      project_type: 'أخرى',
      rating: 5,
      comment: 'ممتاز للغاية',
      is_approved: true,
      created_at: '2026-12-20T00:00:00.000Z',
    },
    {
      id: '2',
      client_name: 'ب',
      project_type: 'أخرى',
      rating: 5,
      comment: 'رائع جداً',
      is_approved: true,
      created_at: '2026-12-21T00:00:00.000Z',
    },
    {
      id: '3',
      client_name: 'ج',
      project_type: 'أخرى',
      rating: 4,
      comment: 'جيد جداً ومرتب',
      is_approved: true,
      created_at: '2026-12-22T00:00:00.000Z',
    },
    {
      id: '4',
      client_name: 'د',
      project_type: 'أخرى',
      rating: 2,
      comment: 'مقبول لكنه تأخر قليلاً',
      is_approved: true,
      created_at: '2026-12-23T00:00:00.000Z',
    },
  ]);

  assert.equal(summary.total, 4);
  assert.equal(summary.average, 4);
  assert.equal(summary.breakdown[0].count, 2); // 5 stars
  assert.equal(summary.breakdown[0].percentage, 50);
  assert.equal(summary.breakdown[1].count, 1); // 4 stars
  assert.equal(summary.breakdown[1].percentage, 25);
  assert.equal(summary.breakdown[3].count, 1); // 2 stars
  assert.equal(summary.breakdown[3].percentage, 25);
});
