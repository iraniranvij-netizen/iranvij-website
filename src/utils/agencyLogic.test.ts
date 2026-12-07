import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSupabaseOrderPayload,
  createSubmissionFingerprint,
  getSlidePlacement,
  isDuplicateSubmission,
  isSupabaseNetworkError,
  mapPortfolioRowToItem,
  mapTemplateRowToItem,
  normalizeIranianPhone,
  resolveSupabaseMediaUrl,
  validateConsultationForm,
  wrapIndex,
} from './agencyLogic';
import {
  CLOUDINARY_ASSETS,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_PUBLIC_IDS,
  buildCloudinaryImageUrl,
  buildCloudinaryResponsiveSrcSet,
} from '../lib/cloudinary';
import {
  buildSeoMetadata,
  buildStructuredDataGraph,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
} from './seoLogic';
import { SERVICE_SEO_PAGES } from '../data/seoPages';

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

test('validateConsultationForm enforces name and Iranian mobile number rules', () => {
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
});

test('buildSupabaseOrderPayload maps form input to orders schema with main_website source', () => {
  const payload = buildSupabaseOrderPayload({
    name: '  سارا محمدی  ',
    phone: '۰۹۱۷-۰۰۲-۹۰۶۹',
    plan: 'پلن حرفه‌ای',
    notes: '  سایت فروشگاهی  ',
  });

  assert.deepEqual(payload, {
    customer_name: 'سارا محمدی',
    phone: '09170029069',
    website_type: 'پلن حرفه‌ای',
    description: 'سایت فروشگاهی',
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

test('SEO metadata, JSON-LD, robots.txt, and sitemap.xml cover home and all 7 service pages', () => {
  assert.equal(SERVICE_SEO_PAGES.length, 7);

  const homeMeta = buildSeoMetadata('/', 'https://iranvij.ir');
  assert.equal(homeMeta.isNotFound, false);
  assert.equal(homeMeta.canonicalUrl, 'https://iranvij.ir/');
  assert.ok(homeMeta.description.length >= 120 && homeMeta.description.length <= 165);

  const titles = new Set<string>([homeMeta.title]);
  const descs = new Set<string>([homeMeta.description]);
  for (const page of SERVICE_SEO_PAGES) {
    const meta = buildSeoMetadata(page.path, 'https://iranvij.ir');
    assert.equal(meta.isNotFound, false);
    assert.equal(meta.canonicalUrl, `https://iranvij.ir${page.path}`);
    assert.ok(!titles.has(meta.title), `Duplicate title: ${meta.title}`);
    assert.ok(!descs.has(meta.description), `Duplicate desc: ${meta.description}`);
    titles.add(meta.title);
    descs.add(meta.description);
  }

  const graph = buildStructuredDataGraph(
    '/services/ecommerce-website-design',
    'https://iranvij.ir',
  ) as { '@graph': Array<{ '@type': string }> };
  const types = graph['@graph'].map((node) => node['@type']);
  assert.deepEqual(types, ['Organization', 'WebSite', 'BreadcrumbList', 'Service']);

  const robots = generateRobotsTxt('https://iranvij.ir');
  assert.ok(robots.includes('Disallow: /api/'));
  assert.ok(robots.includes('Sitemap: https://iranvij.ir/sitemap.xml'));

  const sitemap = generateSitemapXml('https://iranvij.ir');
  assert.ok(sitemap.includes('https://iranvij.ir/services/custom-website-design'));

  const injected = injectSeoIntoHtml(
    '<html><head><!-- SEO_HEAD_START --><title>Old</title><!-- SEO_HEAD_END --></head></html>',
    '/services/cafe-restaurant-website-design',
    'https://iranvij.ir',
  );
  assert.ok(injected.includes('<link rel="canonical" href="https://iranvij.ir/services/cafe-restaurant-website-design" />'));
  assert.ok(injected.includes('application/ld+json'));
});

