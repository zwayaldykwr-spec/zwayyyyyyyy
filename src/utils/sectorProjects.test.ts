import test from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG } from '../data/siteConfig';
import {
  CLIENTS_MARQUEE,
  LUXURY_COUNTERS,
  MAIN_SERVICES,
  SECTORS_LIST,
  formatCounterDisplay,
  getLocalProjectsForSector,
} from './sectorProjects';

test('Hero video points to the full-resolution dual-source WebM + faststart MP4 with matching posters', () => {
  assert.equal(
    SITE_CONFIG.videos.hero.src,
    '/assets/videos/hero/zawaya-hero-luxury.mp4'
  );
  assert.equal(
    SITE_CONFIG.videos.hero.srcWebm,
    '/assets/videos/hero/zawaya-hero-luxury.webm'
  );
  assert.equal(
    SITE_CONFIG.videos.hero.poster,
    '/assets/videos/hero/poster-luxury.jpg'
  );
  assert.equal(
    SITE_CONFIG.videos.hero.posterWebp,
    '/assets/videos/hero/poster-luxury.webp'
  );
  assert.equal(
    (SITE_CONFIG.videos.hero as { posterAvif?: string }).posterAvif,
    undefined
  );
});

test('MAIN_SERVICES contains the exact 5 stacked services in priority order 1..5', () => {
  assert.equal(MAIN_SERVICES.length, 5);
  assert.deepEqual(
    MAIN_SERVICES.map((s) => s.videoPriority),
    [1, 2, 3, 4, 5]
  );
  assert.equal(MAIN_SERVICES[0].title, 'التصميم والتنفيذ الداخلي والخارجي');
  assert.equal(MAIN_SERVICES[1].title, 'الجولات الافتراضية التفاعلية (3D)');
  assert.equal(MAIN_SERVICES[2].title, 'تقنيات الواقع الافتراضي');
  assert.equal(MAIN_SERVICES[3].title, 'تصميم وتنفيذ أركان القهوة المنزلية');
  assert.equal(MAIN_SERVICES[4].title, 'تصميم وتنفيذ غرف الجيمنج');
  assert.equal(
    MAIN_SERVICES[0].videoAsset.src,
    '/assets/aistudio/IMG_6734_57203cd3.MP4'
  );
  assert.equal(
    MAIN_SERVICES[1].videoAsset.src,
    '/assets/videos/virtual-tours/virtual-tour-3d.mp4'
  );
  assert.equal(
    MAIN_SERVICES[1].videoAsset.srcWebm,
    '/assets/videos/virtual-tours/virtual-tour-3d.webm'
  );
  assert.equal(
    MAIN_SERVICES[1].videoAsset.posterWebp,
    '/assets/videos/virtual-tours/poster-3d.webp'
  );
  assert.equal(
    MAIN_SERVICES[2].videoAsset.src,
    '/assets/videos/vr/virtual-reality-studio.mp4'
  );
  assert.equal(
    MAIN_SERVICES[2].videoAsset.srcWebm,
    '/assets/videos/vr/virtual-reality-studio.webm'
  );
  assert.equal(
    MAIN_SERVICES[2].videoAsset.posterWebp,
    '/assets/videos/vr/poster-vr-studio.webp'
  );
  assert.equal(
    MAIN_SERVICES[3].videoAsset.src,
    '/assets/videos/coffee/coffee-corner-home.mp4'
  );
  assert.equal(
    MAIN_SERVICES[3].videoAsset.srcWebm,
    '/assets/videos/coffee/coffee-corner-home.webm'
  );
  assert.equal(
    MAIN_SERVICES[3].videoAsset.posterWebp,
    '/assets/videos/coffee/poster-home-coffee.webp'
  );
  assert.equal(
    MAIN_SERVICES[4].videoAsset.src,
    '/assets/videos/gaming/gaming-room-luxury.mp4'
  );
  assert.equal(
    MAIN_SERVICES[4].videoAsset.srcWebm,
    '/assets/videos/gaming/gaming-room-luxury.webm'
  );
  assert.equal(
    MAIN_SERVICES[4].videoAsset.posterWebp,
    '/assets/videos/gaming/poster-gaming-room.webp'
  );
  for (const service of MAIN_SERVICES) {
    assert.ok(service.videoAsset.src.toLowerCase().endsWith('.mp4'));
    assert.equal(service.imageSrc, undefined);
  }
});

test('SECTORS_LIST defines all 6 required sectors with verified real projects', () => {
  assert.equal(SECTORS_LIST.length, 6);
  assert.deepEqual(
    SECTORS_LIST.map((s) => s.title),
    [
      'المطاعم',
      'الكافيهات',
      'الفنادق',
      'المكاتب الإدارية',
      'المحلات التجارية',
      'المنازل والفلل',
    ]
  );

  for (const sector of SECTORS_LIST) {
    const projects = getLocalProjectsForSector(sector.id);
    assert.ok(
      projects.length >= 2,
      `Sector ${sector.id} must resolve at least 2 verified ZAWAYA projects`
    );
    for (const p of projects) {
      assert.ok(p.images.length > 0, `Project ${p.id} must have verified images`);
    }
  }
});

test('LUXURY_COUNTERS defines the exact 4 requested statistics', () => {
  assert.equal(LUXURY_COUNTERS.length, 4);
  assert.deepEqual(
    LUXURY_COUNTERS.map((c) => `${c.prefix}${c.target} ${c.label}`),
    [
      '+150 عميل نفخر بثقته',
      '+200 مشروع تم إنجازه',
      '+54 تجربة افتراضية تفاعلية',
      '+40 شراكة ناجحة',
    ]
  );
  assert.equal(formatCounterDisplay(150, '+'), '+150');
  assert.equal(formatCounterDisplay(54.4, '+'), '+54');
});

test('CLIENTS_MARQUEE has verified non-empty client names', () => {
  assert.ok(CLIENTS_MARQUEE.length >= 6);
  for (const client of CLIENTS_MARQUEE) {
    assert.ok(client.name.trim().length > 0);
  }
});
