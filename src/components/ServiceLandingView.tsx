import { Check, ChevronLeft, ArrowRight, Sparkles } from 'lucide-react';
import {
  SERVICE_SEO_BY_SLUG,
  type ServiceSeoPage,
} from '../data/seoPages';
import { CloudImage } from './CloudImage';

interface ServiceLandingViewProps {
  page: ServiceSeoPage;
  onNavigate: (path: string) => void;
  onOpenConsultation: (planTitle?: string) => void;
}

export default function ServiceLandingView({
  page,
  onNavigate,
  onOpenConsultation,
}: ServiceLandingViewProps) {
  const relatedPages = page.relatedSlugs
    .map((slug) => SERVICE_SEO_BY_SLUG[slug])
    .filter((item): item is ServiceSeoPage => Boolean(item));

  const handleLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <article className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl relative z-10 space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر راهنمای صفحه"
          className="flex items-center gap-2 text-xs sm:text-sm text-white/65"
        >
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="hover:text-purple-300 transition-colors"
          >
            صفحه اصلی
          </a>
          <ChevronLeft className="w-3.5 h-3.5 text-white/40" aria-hidden="true" />
          <span className="text-purple-300 font-medium">{page.navLabel}</span>
        </nav>

        {/* Hero Intro */}
        <header className="glass-surface rounded-[30px] p-6 sm:p-10 border border-white/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className={page.showcaseImage ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-white/15 text-xs text-purple-200 mb-5">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
                />
                <span>{page.heroBadge}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold leading-snug text-white mb-4">
                {page.h1}
              </h1>

              <p className="text-sm sm:text-base text-white/75 leading-relaxed mb-7">
                {page.intro}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenConsultation(page.consultationPlan)}
                  className="btn-purple-glow px-6 py-3 rounded-full text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>دریافت مشاوره رایگان {page.navLabel}</span>
                </button>

                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="btn-dark-glass px-5 py-3 rounded-full text-sm font-medium text-white/90 inline-flex items-center gap-2"
                >
                  <ArrowRight className="w-4 h-4 text-purple-300" />
                  <span>بازگشت به صفحه اصلی</span>
                </a>
              </div>
            </div>

            {page.showcaseImage && (
              <div className="lg:col-span-5 flex justify-center">
                <div className="glass-featured-plan rounded-2xl p-2 max-w-[280px] w-full bg-black/60">
                  <CloudImage
                    src={page.showcaseImage}
                    alt={`نمونه‌کار ${page.navLabel} در آژانس Iranvij`}
                    sizes="(max-width: 1024px) 280px, 280px"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Key Highlights */}
        <section aria-labelledby="service-highlights-heading">
          <h2
            id="service-highlights-heading"
            className="text-xl sm:text-3xl font-extrabold text-white mb-6"
          >
            {page.sectionHeading}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {page.highlights.map((item) => (
              <div
                key={item.heading}
                className="glass-surface rounded-3xl p-6 flex flex-col gap-3"
              >
                <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {item.heading}
                </h3>
                <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Deliverables */}
        <section
          aria-labelledby="service-deliverables-heading"
          className="glass-surface rounded-[28px] p-6 sm:p-8"
        >
          <h2
            id="service-deliverables-heading"
            className="text-lg sm:text-2xl font-extrabold text-white mb-5"
          >
            {page.deliverablesHeading}
          </h2>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {page.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85 leading-relaxed"
              >
                <Check className="w-4 h-4 text-purple-400 shrink-0 mt-1" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section aria-labelledby="service-faq-heading">
          <h2
            id="service-faq-heading"
            className="text-lg sm:text-2xl font-extrabold text-white mb-5"
          >
            سوالات متداول درباره {page.navLabel}
          </h2>
          <div className="space-y-4">
            {page.faqs.map((faq) => (
              <div key={faq.question} className="glass-surface rounded-2xl p-5">
                <h3 className="text-sm sm:text-base font-bold text-white mb-2">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Related Services (Internal Links) */}
        {relatedPages.length > 0 && (
          <section aria-labelledby="related-services-heading">
            <h2
              id="related-services-heading"
              className="text-lg sm:text-xl font-bold text-white mb-4"
            >
              خدمات مرتبط طراحی سایت در Iranvij
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPages.map((rel) => (
                <a
                  key={rel.slug}
                  href={rel.path}
                  onClick={(e) => handleLink(e, rel.path)}
                  className="glass-surface rounded-2xl p-4 hover:border-purple-400/50 transition-colors flex flex-col justify-between gap-2"
                >
                  <h3 className="text-sm font-bold text-white">{rel.navLabel}</h3>
                  <span className="text-xs text-purple-300 inline-flex items-center gap-1">
                    <span>مشاهده جزئیات</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
