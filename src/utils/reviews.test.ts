import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReviewSummary,
  mergeAndDeduplicateReviews,
  normalizeReviewRecord,
  validateReviewInput,
  type ReviewRecord,
} from './reviews.ts';
import {
  fetchReviewsFromSupabase,
  getValidatedSupabaseBaseUrl,
  insertReviewToSupabase,
  loadPersistedReviews,
  persistNewReview,
} from './reviewsClient.ts';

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

test('getValidatedSupabaseBaseUrl only accepts https *.supabase.co origins', () => {
  assert.equal(
    getValidatedSupabaseBaseUrl('https://ypdxicqaddjhawqtovbz.supabase.co/rest/v1'),
    'https://ypdxicqaddjhawqtovbz.supabase.co'
  );
  assert.equal(
    getValidatedSupabaseBaseUrl('http://ypdxicqaddjhawqtovbz.supabase.co'),
    null
  );
  assert.equal(getValidatedSupabaseBaseUrl('https://evil.example.com'), null);
});

test('fetchReviewsFromSupabase parses approved rows with apikey & bearer headers', async () => {
  let capturedUrl = '';
  let capturedHeaders: Record<string, string> = {};

  const mockFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    capturedUrl = String(input);
    capturedHeaders = (init?.headers as Record<string, string>) ?? {};
    return new Response(
      JSON.stringify([
        {
          id: 'row-1',
          client_name: 'محمد فهد',
          project_type: 'ديكورات داخلية',
          rating: 5,
          comment: 'دقة في المواعيد وفخامة في التصميم.',
          is_approved: true,
          created_at: '2026-12-25T22:30:00.000Z',
        },
      ]),
      {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }
    );
  }) as typeof fetch;

  const res = await fetchReviewsFromSupabase({
    baseUrl: 'https://demo.supabase.co',
    apiKey: 'sb_publishable_demo',
    fetchImpl: mockFetch,
  });

  assert.equal(res.ok, true);
  assert.equal(res.reviews.length, 1);
  assert.equal(res.reviews[0].client_name, 'محمد فهد');
  assert.match(capturedUrl, /^https:\/\/demo\.supabase\.co\/rest\/v1\/reviews\?/);
  assert.equal(capturedHeaders.apikey, 'sb_publishable_demo');
  assert.equal(capturedHeaders.Authorization, 'Bearer sb_publishable_demo');
});

test('insertReviewToSupabase handles both 201 array representation and 201 empty body', async () => {
  const payload = {
    client_name: 'خالد العتيبي',
    project_type: 'مقاولات عامة',
    rating: 5,
    comment: 'التزام ممتاز وتنفيذ احترافي جداً.',
  };

  const mockArrayFetch = (async () =>
    new Response(
      JSON.stringify([
        {
          id: 'uuid-123',
          ...payload,
          is_approved: true,
          created_at: '2026-12-25T23:00:00.000Z',
        },
      ]),
      { status: 201, headers: { 'content-type': 'application/json' } }
    )) as typeof fetch;

  const created = await insertReviewToSupabase(payload, {
    baseUrl: 'https://demo.supabase.co',
    apiKey: 'sb_publishable_demo',
    fetchImpl: mockArrayFetch,
  });
  assert.equal(created.ok, true);
  assert.equal(created.review?.id, 'uuid-123');

  const mockEmptyFetch = (async () =>
    new Response('', { status: 201 })) as typeof fetch;

  const createdEmpty = await insertReviewToSupabase(payload, {
    baseUrl: 'https://demo.supabase.co',
    apiKey: 'sb_publishable_demo',
    fetchImpl: mockEmptyFetch,
  });
  assert.equal(createdEmpty.ok, true);
  assert.equal(createdEmpty.review?.client_name, 'خالد العتيبي');
});

test('persistNewReview succeeds directly via Supabase even when /api/reviews returns Netlify 404 HTML', async () => {
  const calls: string[] = [];
  const mockFetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    calls.push(url);
    if (url.startsWith('https://demo.supabase.co/rest/v1/reviews')) {
      return new Response(
        JSON.stringify([
          {
            id: 'sb-row-99',
            client_name: 'محمد فهد',
            project_type: 'ديكورات داخلية',
            rating: 5,
            comment: 'دقة في المواعيد وفخامة في التصميم.',
            is_approved: true,
            created_at: '2026-12-25T23:10:00.000Z',
          },
        ]),
        { status: 201, headers: { 'content-type': 'application/json' } }
      );
    }
    return new Response('<!doctype html><html>404 Not Found</html>', {
      status: 404,
      headers: { 'content-type': 'text/html' },
    });
  }) as typeof fetch;

  const result = await persistNewReview(
    {
      client_name: 'محمد فهد',
      project_type: 'ديكورات داخلية',
      rating: 5,
      comment: 'دقة في المواعيد وفخامة في التصميم.',
    },
    {
      baseUrl: 'https://demo.supabase.co',
      apiKey: 'sb_publishable_demo',
      fetchImpl: mockFetch,
    }
  );

  assert.equal(result.ok, true);
  assert.equal(result.source, 'supabase');
  assert.equal(result.review?.id, 'sb-row-99');
  assert.equal(calls.length, 1);
  assert.ok(calls[0].startsWith('https://demo.supabase.co/rest/v1/reviews'));
});

test('loadPersistedReviews ignores Netlify HTML fallback on /api/reviews and keeps local backup if offline', async () => {
  const mockFetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.startsWith('https://demo.supabase.co')) {
      throw new Error('offline');
    }
    // Simulate Netlify SPA returning 200 HTML for unknown /api/reviews route
    return new Response('<!doctype html><html><body>SPA</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html' },
    });
  }) as typeof fetch;

  const localBackup: ReviewRecord[] = [
    {
      id: 'local-1',
      client_name: 'سعود الدوسري',
      project_type: 'بديل خشب ورخام',
      rating: 5,
      comment: 'جودة خامات عالية وتركيب متقن.',
      is_approved: true,
      created_at: '2026-12-24T12:00:00.000Z',
    },
  ];

  const loaded = await loadPersistedReviews(localBackup, {
    baseUrl: 'https://demo.supabase.co',
    apiKey: 'sb_publishable_demo',
    fetchImpl: mockFetch,
  });

  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, 'local-1');
});

test('loadPersistedReviews drops reviews deleted in Supabase instead of resurrecting them from localStorage cache', async () => {
  const mockFetch = (async () =>
    new Response(
      JSON.stringify([
        {
          id: 'keep-1',
          client_name: 'محمد فهد',
          project_type: 'ديكورات داخلية',
          rating: 5,
          comment: 'دقة في المواعيد وفخامة في التصميم.',
          is_approved: true,
          created_at: '2026-12-25T22:30:00.000Z',
        },
      ]),
      { status: 200, headers: { 'content-type': 'application/json' } }
    )) as typeof fetch;

  const staleCache: ReviewRecord[] = [
    {
      id: 'deleted-in-db-uuid',
      client_name: 'تقييم محذوف',
      project_type: 'ديكورات داخلية',
      rating: 4,
      comment: 'يجب ألا يظهر بعد الحذف من القاعدة.',
      is_approved: true,
      created_at: '2026-12-25T23:11:00.000Z',
    },
    {
      id: 'keep-1',
      client_name: 'محمد فهد',
      project_type: 'ديكورات داخلية',
      rating: 5,
      comment: 'دقة في المواعيد وفخامة في التصميم.',
      is_approved: true,
      created_at: '2026-12-25T22:30:00.000Z',
    },
    {
      id: 'offline-123',
      client_name: 'مسودة محلية',
      project_type: 'أخرى',
      rating: 5,
      comment: 'تقييم محفوظ بدون إنترنت.',
      is_approved: true,
      created_at: '2026-12-25T23:20:00.000Z',
    },
  ];

  const loaded = await loadPersistedReviews(staleCache, {
    baseUrl: 'https://demo.supabase.co',
    apiKey: 'sb_publishable_demo',
    fetchImpl: mockFetch,
  });

  assert.equal(loaded.some((r) => r.id === 'deleted-in-db-uuid'), false);
  assert.equal(loaded.some((r) => r.id === 'keep-1'), true);
  assert.equal(loaded.some((r) => r.id === 'offline-123'), true);
});


