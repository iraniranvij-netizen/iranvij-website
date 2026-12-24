import {
  HOME_SEO,
  LEGACY_SERVICE_SLUG_ALIASES,
  SERVICE_SEO_BY_SLUG,
  SERVICE_SEO_PAGES,
  type ServiceSeoPage,
} from '../data/seoPages';
import { IRANVIJ_BRAND } from '../data/iranvijData';

export interface RouteSeoMetadata {
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  servicePage: ServiceSeoPage | null;
  isNotFound: boolean;
  noIndex?: boolean;
}

const DEFAULT_PUBLIC_ORIGIN = 'https://iranvijsite.ir';
const HOME_OG_IMAGE_PATH = '/assets/optimized/hero-laptop-1080w.webp';
const LOGO_IMAGE_PATH =
  '/assets/aistudio/file_00000000ddec8210aaaea8e19dd545a4_064bdac6.png';

export function normalizePathname(pathname: string): string {
  const clean = pathname.split('?')[0]?.split('#')[0]?.trim() || '/';
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

export function resolveOrigin(rawOrigin?: string): string {
  const candidate = rawOrigin?.trim();
  if (!candidate) return DEFAULT_PUBLIC_ORIGIN;
  return candidate.replace(/\/+$/, '');
}

export function resolveServicePageByPath(pathname: string): ServiceSeoPage | null {
  const normalized = normalizePathname(pathname);
  if (!normalized.startsWith('/services/')) return null;
  const rawSlug = normalized.slice('/services/'.length);
  const resolvedSlug = LEGACY_SERVICE_SLUG_ALIASES[rawSlug] ?? rawSlug;
  return SERVICE_SEO_BY_SLUG[resolvedSlug] ?? null;
}

export function isAdminPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  return normalized === '/admin' || normalized === '/admin/orders';
}

export function buildSeoMetadata(
  pathname: string,
  originInput?: string,
): RouteSeoMetadata {
  const origin = resolveOrigin(originInput);
  const normalized = normalizePathname(pathname);

  if (isAdminPath(normalized)) {
    return {
      path: normalized,
      canonicalUrl: `${origin}${normalized}`,
      title: 'پنل مدیریت سفارش‌ها | Iranvij',
      description: 'مدیریت سفارش‌های طراحی سایت آژانس دیجیتال Iranvij',
      ogTitle: 'پنل مدیریت سفارش‌ها | Iranvij',
      ogDescription: 'مدیریت سفارش‌های طراحی سایت آژانس دیجیتال Iranvij',
      ogImage: `${origin}${LOGO_IMAGE_PATH}`,
      ogImageAlt: 'لوگوی آژانس طراحی سایت ایرانویج (Iranvij)',
      servicePage: null,
      isNotFound: false,
      noIndex: true,
    };
  }

  const servicePage = resolveServicePageByPath(normalized);

  if (servicePage) {
    const ogImagePath = servicePage.showcaseImage || HOME_OG_IMAGE_PATH;
    return {
      path: servicePage.path,
      canonicalUrl: `${origin}${servicePage.path}`,
      title: servicePage.title,
      description: servicePage.metaDescription,
      ogTitle: servicePage.title,
      ogDescription: servicePage.metaDescription,
      ogImage: ogImagePath.startsWith('http')
        ? ogImagePath
        : `${origin}${ogImagePath}`,
      ogImageAlt: servicePage.imageAlt,
      servicePage,
      isNotFound: false,
    };
  }

  const isHome = normalized === '/';
  if (!isHome) {
    return {
      path: normalized,
      canonicalUrl: `${origin}/`,
      title: 'صفحه مورد نظر پیدا نشد (۴۰۴) | Iranvij',
      description:
        'صفحه درخواست‌شده در سایت ایرانویج پیدا نشد. می‌توانید از صفحه اصلی خدمات تخصصی طراحی سایت را مشاهده کنید.',
      ogTitle: HOME_SEO.ogTitle,
      ogDescription: HOME_SEO.ogDescription,
      ogImage: `${origin}${HOME_OG_IMAGE_PATH}`,
      ogImageAlt: 'طراحی سایت اختصاصی و واکنش‌گرا در آژانس دیجیتال ایرانویج',
      servicePage: null,
      isNotFound: true,
      noIndex: true,
    };
  }

  return {
    path: '/',
    canonicalUrl: `${origin}/`,
    title: HOME_SEO.title,
    description: HOME_SEO.metaDescription,
    ogTitle: HOME_SEO.ogTitle,
    ogDescription: HOME_SEO.ogDescription,
    ogImage: `${origin}${HOME_OG_IMAGE_PATH}`,
    ogImageAlt: 'طراحی سایت اختصاصی و واکنش‌گرا در آژانس دیجیتال ایرانویج',
    servicePage: null,
    isNotFound: false,
  };
}

export function buildStructuredDataGraph(
  pathname: string,
  originInput?: string,
): Record<string, unknown> {
  const origin = resolveOrigin(originInput);
  const meta = buildSeoMetadata(pathname, origin);
  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: IRANVIJ_BRAND.name,
      alternateName: 'آژانس طراحی سایت ایرانویج',
      url: `${origin}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${origin}${LOGO_IMAGE_PATH}`,
      },
      telephone: `+98${IRANVIJ_BRAND.phoneDisplay.replace(/^0/, '')}`,
      sameAs: [IRANVIJ_BRAND.telegramHref, IRANVIJ_BRAND.instagramHref],
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'IR',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: `+98${IRANVIJ_BRAND.phoneDisplay.replace(/^0/, '')}`,
        contactType: 'customer service',
        availableLanguage: ['Persian', 'fa'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${origin}/`,
      name: IRANVIJ_BRAND.name,
      inLanguage: 'fa-IR',
      publisher: { '@id': organizationId },
    },
  ];

  if (meta.servicePage) {
    const sp = meta.servicePage;
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'صفحه اصلی',
          item: `${origin}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: sp.navLabel,
          item: `${origin}${sp.path}`,
        },
      ],
    });

    graph.push({
      '@type': 'Service',
      name: sp.navLabel,
      serviceType: sp.navLabel,
      description: sp.metaDescription,
      url: `${origin}${sp.path}`,
      image: meta.ogImage,
      provider: { '@id': organizationId },
      areaServed: {
        '@type': 'Country',
        name: 'Iran',
      },
    });

    if (sp.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: sp.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }
  } else if (!meta.isNotFound) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'صفحه اصلی Iranvij',
          item: `${origin}/`,
        },
      ],
    });

    graph.push({
      '@type': 'Service',
      name: 'طراحی وب‌سایت، UI/UX و سئو گوگل',
      serviceType: 'Web Design & Technical SEO',
      description: HOME_SEO.metaDescription,
      url: `${origin}/`,
      image: meta.ogImage,
      provider: { '@id': organizationId },
      areaServed: {
        '@type': 'Country',
        name: 'Iran',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'خدمات طراحی وب‌سایت Iranvij',
        itemListElement: SERVICE_SEO_PAGES.map((service) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: service.navLabel,
            url: `${origin}${service.path}`,
          },
        })),
      },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function generateRobotsTxt(originInput?: string): string {
  const origin = resolveOrigin(originInput);
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function generateSitemapXml(originInput?: string): string {
  const origin = resolveOrigin(originInput);
  const lastMod = new Date().toISOString().split('T')[0];

  const urls = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'weekly' },
    ...SERVICE_SEO_PAGES.map((page) => ({
      loc: `${origin}${page.path}`,
      priority: '0.85',
      changefreq: 'monthly',
    })),
  ];

  const entries = urls
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function escapeXml(value: string): string {
  return escapeHtmlAttr(value).replaceAll("'", '&apos;');
}

export function injectSeoIntoHtml(
  html: string,
  pathname: string,
  originInput?: string,
): string {
  const meta = buildSeoMetadata(pathname, originInput);
  const jsonLd = JSON.stringify(buildStructuredDataGraph(pathname, originInput));

  const seoHeadBlock = `
    <title>${escapeHtmlAttr(meta.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    <meta name="robots" content="${meta.isNotFound || meta.noIndex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
    <link rel="canonical" href="${escapeHtmlAttr(meta.canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtmlAttr(meta.ogTitle)}" />
    <meta property="og:description" content="${escapeHtmlAttr(meta.ogDescription)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Iranvij" />
    <meta property="og:locale" content="fa_IR" />
    <meta property="og:url" content="${escapeHtmlAttr(meta.canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />
    <meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(meta.ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(meta.ogDescription)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />
    <script id="iranvij-jsonld" type="application/ld+json">${jsonLd}</script>
  `;

  const markerRegex = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
  if (markerRegex.test(html)) {
    return html.replace(
      markerRegex,
      `<!-- SEO_HEAD_START -->${seoHeadBlock}<!-- SEO_HEAD_END -->`,
    );
  }

  return html.replace('</head>', `${seoHeadBlock}</head>`);
}
