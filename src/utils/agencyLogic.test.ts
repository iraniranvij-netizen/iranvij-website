import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSupabaseOrderPayload,
  createSubmissionFingerprint,
  generateTrackingCode,
  getSlidePlacement,
  isDuplicateSubmission,
  isSupabaseNetworkError,
  mapPortfolioRowToItem,
  mapTemplateRowToItem,
  normalizeIranianPhone,
  pickClosestSlideIndex,
  resolveSupabaseMediaUrl,
  validateConsultationForm,
  validateServiceOrderForm,
  wrapIndex,
} from './agencyLogic';
import { WEBSITE_TYPES } from '../data/iranvijData';
import {
  CLOUDINARY_ASSETS,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_PUBLIC_IDS,
  LOCAL_OPTIMIZED_IMAGE_MAP,
  buildCloudinaryImageUrl,
  buildCloudinaryResponsiveSrcSet,
} from '../lib/cloudinary';
import {
  buildSeoMetadata,
  buildStructuredDataGraph,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
  isAdminPath,
} from './seoLogic';
import { SERVICE_SEO_BY_SLUG, SERVICE_SEO_PAGES } from '../data/seoPages';
import {
  deleteOrderById,
  insertOrderRecord,
  listOrders,
  updateOrderStatusById,
} from '../../server/ordersDb';
import {
  createAdminSessionToken,
  verifyAdminSessionToken,
} from '../../server/adminAuth';

test('wrapIndex wraps negative and overflowing indices', () => {
  assert.equal(wrapIndex(0, 3), 0);
  assert.equal(wrapIndex(3, 3), 0);
  assert.equal(wrapIndex(-1, 3), 2);
  assert.equal(wrapIndex(-4, 3), 2);
});

test('getSlidePlacement returns symmetric 3D carousel slots for 3 and 4 slides', () => {
  assert.equal(getSlidePlacement(0, 0, 3), 'center');
  assert.equal(getSlidePlacement(1, 0, 3), 'left');
  assert.equal(getSlidePlacement(2, 0, 3), 'right');

  assert.equal(getSlidePlacement(1, 1, 3), 'center');
  assert.equal(getSlidePlacement(2, 1, 3), 'left');
  assert.equal(getSlidePlacement(0, 1, 3), 'right');

  assert.equal(getSlidePlacement(0, 0, 4), 'center');
  assert.equal(getSlidePlacement(1, 0, 4), 'left');
  assert.equal(getSlidePlacement(2, 0, 4), 'hidden');
  assert.equal(getSlidePlacement(3, 0, 4), 'right');
});

test('normalizeIranianPhone converts Persian numerals and strips separators', () => {
  assert.equal(normalizeIranianPhone('۰۹۱۷-۰۰۲-۹۰۶۹'), '09170029069');
  assert.equal(normalizeIranianPhone(' +98 917 002 9069 '), '+989170029069');
});

test('validateConsultationForm & validateServiceOrderForm enforce name and Iranian mobile rules', () => {
  const validResult = validateConsultationForm({
    name: 'علی رضایی',
    phone: '۰۹۱۷۰۰۲۹۰۶۹',
    plan: 'پلن حرفه‌ای',
  });
  assert.equal(validResult.valid, true);
  assert.deepEqual(validResult.errors, {});

  const invalidResult = validateConsultationForm({
    name: 'ا',
    phone: '12345',
    plan: 'پلن اقتصادی',
  });
  assert.equal(invalidResult.valid, false);
  assert.ok(invalidResult.errors.name);
  assert.ok(invalidResult.errors.phone);

  const validOrder = validateServiceOrderForm({
    name: 'مهسا کریمی',
    phone: '09121234567',
    businessName: 'مزون رز',
    websiteType: 'طراحی سایت پوشاک و لباس',
    notes: 'فیلتر سایز و درگاه پرداخت',
  });
  assert.equal(validOrder.valid, true);
});

test('generateTrackingCode generates prefixed tracking code', () => {
  const code = generateTrackingCode(1700000000000, '742');
  assert.ok(code.startsWith('IRV-'));
  assert.ok(code.endsWith('-742'));
});

test('buildSupabaseOrderPayload maps form & service order fields to orders schema', () => {
  const payload = buildSupabaseOrderPayload({
    name: '  سارا محمدی  ',
    phone: '۰۹۱۷-۰۰۲-۹۰۶۹',
    plan: 'طراحی سایت پوشاک و لباس',
    businessName: 'مزون سارا',
    notes: '  سایت فروشگاهی  ',
  });

  assert.deepEqual(payload, {
    customer_name: 'سارا محمدی',
    phone: '09170029069',
    website_type: 'طراحی سایت پوشاک و لباس',
    description: 'کسب‌وکار: مزون سارا | سایت فروشگاهی',
    source: 'main_website',
  });
});

test('isDuplicateSubmission blocks identical double-submits within cooldown window', () => {
  const fp = createSubmissionFingerprint({
    name: 'مهدی کریمی',
    phone: '09170029069',
    plan: 'پلن اقتصادی',
    notes: '',
  });
  const last = { fingerprint: fp, timestampMs: 1000 };
  assert.equal(isDuplicateSubmission(last, fp, 3500, 10000), true);
  assert.equal(isDuplicateSubmission(last, fp, 15000, 10000), false);
});

test('resolveSupabaseMediaUrl preserves URLs, expands storage object paths, and resolves cloudinary prefix', () => {
  assert.equal(
    resolveSupabaseMediaUrl(
      'https://cdn.example.com/a.jpg',
      'https://lggvvnqbxtiypcueydtp.supabase.co',
    ),
    'https://cdn.example.com/a.jpg',
  );
  assert.equal(
    resolveSupabaseMediaUrl(
      'cloudinary:iranvij/portfolio-softo',
      'https://lggvvnqbxtiypcueydtp.supabase.co',
    ),
    'https://res.cloudinary.com/jhzbkl7y/image/upload/f_auto,q_auto/iranvij/portfolio-softo',
  );
  assert.equal(
    resolveSupabaseMediaUrl(
      'projects/demo.jpg',
      'https://lggvvnqbxtiypcueydtp.supabase.co',
      'portfolio',
    ),
    'https://lggvvnqbxtiypcueydtp.supabase.co/storage/v1/object/public/portfolio/projects/demo.jpg',
  );
});

test('Cloudinary central config builds f_auto,q_auto URLs with exact public IDs and local fallbacks', () => {
  assert.equal(CLOUDINARY_CLOUD_NAME, 'jhzbkl7y');
  assert.equal(
    buildCloudinaryImageUrl(CLOUDINARY_PUBLIC_IDS.logo),
    'https://res.cloudinary.com/jhzbkl7y/image/upload/f_auto,q_auto/iranvij/logo',
  );
  assert.deepEqual(Object.values(CLOUDINARY_PUBLIC_IDS), [
    'iranvij/logo',
    'iranvij/background-leather',
    'iranvij/hero-laptop',
    'iranvij/portfolio-softo',
    'iranvij/portfolio-stanlee',
    'iranvij/portfolio-cafe',
    'iranvij/portfolio-fine-dining',
  ]);

  for (const asset of Object.values(CLOUDINARY_ASSETS)) {
    assert.ok(asset.url.includes('/f_auto,q_auto/'));
    assert.ok(asset.fallbackUrl.startsWith('/assets/aistudio/'));
  }
});

test('mapPortfolioRowToItem and mapTemplateRowToItem map Supabase rows cleanly', () => {
  const p = mapPortfolioRowToItem(
    {
      id: '1',
      title: 'پروژه تست',
      category: 'فروشگاهی',
      description: 'توضیحات',
      cover_image: 'cover.jpg',
      client_name: 'برند نمونه',
    },
    'https://lggvvnqbxtiypcueydtp.supabase.co',
  );
  assert.equal(p.id, 'portfolio-1');
  assert.equal(
    p.image,
    'https://lggvvnqbxtiypcueydtp.supabase.co/storage/v1/object/public/portfolio/cover.jpg',
  );

  const t = mapTemplateRowToItem(
    {
      id: '2',
      title: 'قالب شرکتی',
      category: 'شرکتی',
      description: null,
      cover_image: 'https://example.com/t.jpg',
      demo_url: 'https://demo.example.com',
      tags: ['سریع', 'مدرن'],
    },
    'https://lggvvnqbxtiypcueydtp.supabase.co',
  );
  assert.equal(t.id, 'template-2');
  assert.equal(t.demoUrl, 'https://demo.example.com');
  assert.deepEqual(t.highlights, ['سریع', 'مدرن']);
});

test('isSupabaseNetworkError detects DNS and fetch connectivity errors', () => {
  assert.equal(isSupabaseNetworkError('TypeError: Failed to fetch'), true);
  assert.equal(
    isSupabaseNetworkError('getaddrinfo ENOTFOUND lggvvnqbxtiypcueydtp.supabase.co'),
    true,
  );
  assert.equal(isSupabaseNetworkError('new row violates row-level security policy'), false);
});

test('buildCloudinaryResponsiveSrcSet creates multi-width f_auto,q_auto variants', () => {
  const srcset = buildCloudinaryResponsiveSrcSet(
    'https://res.cloudinary.com/jhzbkl7y/image/upload/f_auto,q_auto/iranvij/logo',
    [400, 800],
  );
  assert.equal(
    srcset,
    'https://res.cloudinary.com/jhzbkl7y/image/upload/f_auto,q_auto,w_400,c_limit/iranvij/logo 400w, https://res.cloudinary.com/jhzbkl7y/image/upload/f_auto,q_auto,w_800,c_limit/iranvij/logo 800w',
  );
  assert.equal(buildCloudinaryResponsiveSrcSet('/assets/aistudio/demo.png'), undefined);
});

test('SEO metadata, JSON-LD, robots.txt, and sitemap.xml cover home, 7 service pages, and /admin noindex', () => {
  assert.equal(SERVICE_SEO_PAGES.length, 7);
  assert.equal(isAdminPath('/admin'), true);
  assert.equal(isAdminPath('/admin/orders'), true);
  assert.equal(isAdminPath('/services/cosmetics-website-design'), false);

  const homeMeta = buildSeoMetadata('/', 'https://iranvij.ir');
  assert.equal(homeMeta.isNotFound, false);
  assert.equal(homeMeta.canonicalUrl, 'https://iranvij.ir/');
  assert.ok(homeMeta.ogImageAlt.trim().length > 10);
  assert.ok(homeMeta.description.length >= 120 && homeMeta.description.length <= 165);

  const titles = new Set<string>([homeMeta.title]);
  const descs = new Set<string>([homeMeta.description]);
  const altTexts = new Set<string>();
  for (const page of SERVICE_SEO_PAGES) {
    assert.equal(
      page.siteFeatures.length,
      6,
      `Expected 6 siteFeatures on ${page.slug}`,
    );
    assert.ok(
      page.uiUxDescription.trim().length > 20,
      `Expected uiUxDescription on ${page.slug}`,
    );
    assert.ok(
      page.cmsCapabilities.length >= 4,
      `Expected >= 4 cmsCapabilities on ${page.slug}`,
    );
    assert.ok(
      page.imageAlt.trim().length > 15 && !altTexts.has(page.imageAlt),
      `Expected unique descriptive imageAlt on ${page.slug}`,
    );
    altTexts.add(page.imageAlt);
    assert.ok(
      page.showcaseImage.startsWith('/assets/aistudio/') &&
        Boolean(LOCAL_OPTIMIZED_IMAGE_MAP[page.showcaseImage]),
      `Expected optimized showcaseImage on ${page.slug}`,
    );
    const meta = buildSeoMetadata(page.path, 'https://iranvij.ir');
    assert.equal(meta.isNotFound, false);
    assert.equal(meta.canonicalUrl, `https://iranvij.ir${page.path}`);
    assert.equal(meta.ogImageAlt, page.imageAlt);
    assert.ok(!titles.has(meta.title), `Duplicate title: ${meta.title}`);
    assert.ok(!descs.has(meta.description), `Duplicate desc: ${meta.description}`);
    titles.add(meta.title);
    descs.add(meta.description);
  }

  const graph = buildStructuredDataGraph(
    '/services/fashion-clothing-website-design',
    'https://iranvij.ir',
  ) as { '@graph': Array<{ '@type': string }> };
  const types = graph['@graph'].map((node) => node['@type']);
  assert.deepEqual(types, [
    'Organization',
    'WebSite',
    'BreadcrumbList',
    'Service',
    'FAQPage',
  ]);

  const notFoundMeta = buildSeoMetadata('/unknown-route-xyz', 'https://iranvij.ir');
  assert.equal(notFoundMeta.isNotFound, true);
  assert.equal(notFoundMeta.noIndex, true);

  const robots = generateRobotsTxt('https://iranvij.ir');
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes('Sitemap: https://iranvij.ir/sitemap.xml'));

  const sitemap = generateSitemapXml('https://iranvij.ir');
  assert.ok(sitemap.includes('https://iranvij.ir/services/cosmetics-website-design'));

  const injected = injectSeoIntoHtml(
    '<html><head><!-- SEO_HEAD_START --><title>Old</title><!-- SEO_HEAD_END --></head></html>',
    '/services/cafe-restaurant-website-design',
    'https://iranvij.ir',
  );
  assert.ok(injected.includes('<link rel="canonical" href="https://iranvij.ir/services/cafe-restaurant-website-design" />'));
  assert.ok(injected.includes('og:image:alt'));
  assert.ok(injected.includes('application/ld+json'));

  const adminMeta = buildSeoMetadata('/admin', 'https://iranvij.ir');
  assert.equal(adminMeta.isNotFound, false);
  assert.equal(adminMeta.noIndex, true);

  const adminInjected = injectSeoIntoHtml(
    '<html><head><!-- SEO_HEAD_START --><title>Old</title><!-- SEO_HEAD_END --></head></html>',
    '/admin',
    'https://iranvij.ir',
  );
  assert.ok(adminInjected.includes('content="noindex, follow"'));
});

test('WEBSITE_TYPES provides exactly 7 unique website categories with distinct uploaded showcase images and valid service pages', () => {
  assert.equal(WEBSITE_TYPES.length, 7);
  const ids = new Set<string>();
  const visualKeys = new Set<string>();
  const cardAlts = new Set<string>();

  for (const item of WEBSITE_TYPES) {
    assert.ok(item.title.trim().length > 0);
    assert.ok(item.consultationTopic.trim().length > 0);
    assert.ok(
      item.imageAlt.trim().length > 15 && !cardAlts.has(item.imageAlt),
      `Expected unique imageAlt for ${item.id}`,
    );
    cardAlts.add(item.imageAlt);
    assert.ok(!ids.has(item.id), `Duplicate website type id: ${item.id}`);
    ids.add(item.id);

    assert.ok(
      item.image.startsWith('/assets/aistudio/') &&
        Boolean(LOCAL_OPTIMIZED_IMAGE_MAP[item.image]),
      `Missing optimized uploaded image for ${item.id}: ${item.image}`,
    );
    assert.ok(!visualKeys.has(item.image), `Duplicate visual asset: ${item.image}`);
    visualKeys.add(item.image);

    const slug = item.servicePath.replace('/services/', '');
    const servicePage = SERVICE_SEO_BY_SLUG[slug];
    assert.ok(servicePage, `Invalid servicePath for ${item.id}: ${item.servicePath}`);
    assert.equal(
      servicePage.showcaseImage,
      item.image,
      `Mismatch between card image and detail page showcaseImage for ${item.id}`,
    );
  }
});

test('pickClosestSlideIndex selects nearest card edge for RTL/LTR tracks', () => {
  assert.equal(pickClosestSlideIndex([], 500), 0);
  assert.equal(pickClosestSlideIndex([1100, 720, 340], 700), 1);
  assert.equal(pickClosestSlideIndex([150, 520, 910], 180), 0);
  assert.equal(pickClosestSlideIndex([150, 520, 910], 890), 2);
});

test('ordersDb persists orders and updates statuses cleanly', () => {
  const uniqueCode = `IRV-TEST-${Date.now()}`;
  const created = insertOrderRecord({
    trackingCode: uniqueCode,
    customerName: 'تست واحد',
    phone: '09170029069',
    businessName: 'فروشگاه تست',
    websiteType: 'طراحی سایت پوشاک و لباس',
    budget: '۲۰ تا ۴۰ میلیون تومان',
    description: 'سفارش تست خودکار',
    source: 'service_page',
  });

  assert.equal(created.trackingCode, uniqueCode);
  assert.equal(created.status, 'new');

  const found = listOrders({ search: uniqueCode });
  assert.equal(found.length, 1);
  assert.equal(found[0].customerName, 'تست واحد');

  const updated = updateOrderStatusById(created.id, 'reviewing');
  assert.equal(updated?.status, 'reviewing');

  assert.equal(deleteOrderById(created.id), true);
});

test('adminAuth creates and verifies HMAC Bearer tokens and rejects tampering', () => {
  const token = createAdminSessionToken();
  assert.equal(verifyAdminSessionToken(`Bearer ${token}`), true);
  assert.equal(verifyAdminSessionToken(`Bearer ${token}tamper`), false);
  assert.equal(verifyAdminSessionToken(undefined), false);
});

test('fetchWithTimeout aborts stalled external requests cleanly', async () => {
  const { fetchWithTimeout } = await import('./network');
  const origFetch = globalThis.fetch;
  globalThis.fetch = ((_input: RequestInfo | URL, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => {
        reject(new DOMException('The operation was aborted.', 'AbortError'));
      });
    })) as typeof fetch;

  try {
    await assert.rejects(
      () => fetchWithTimeout('https://blocked.example.test/api', {}, 25),
      (err: unknown) => err instanceof Error && err.name === 'AbortError',
    );
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('index.html and index.css self-host Vazirmatn & Plus Jakarta Sans without Google Fonts runtime dependencies', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  assert.equal(html.includes('fonts.googleapis.com'), false);
  assert.equal(html.includes('fonts.gstatic.com'), false);
  assert.equal(html.includes('res.cloudinary.com'), false);

  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  assert.ok(css.includes("font-family: 'Vazirmatn'"));
  assert.ok(css.includes("font-family: 'Plus Jakarta Sans'"));
  assert.ok(css.includes('font-display: swap;'));

  for (const file of [
    'vazirmatn-arabic.woff2',
    'vazirmatn-latin.woff2',
    'vazirmatn-latin-ext.woff2',
    'plus-jakarta-sans-latin.woff2',
    'plus-jakarta-sans-latin-ext.woff2',
  ]) {
    assert.equal(
      fs.existsSync(path.resolve('src/assets/fonts', file)),
      true,
      `Missing self-hosted font: ${file}`,
    );
  }
});




