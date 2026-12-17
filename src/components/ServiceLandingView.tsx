import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  Layers,
  Loader2,
  Lock,
  Palette,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  SERVICE_SEO_BY_SLUG,
  type ServiceSeoPage,
} from '../data/seoPages';
import { validateServiceOrderForm } from '../utils/agencyLogic';
import { submitServiceOrder } from '../services/supabaseService';
import { CloudImage } from './CloudImage';

interface ServiceLandingViewProps {
  page: ServiceSeoPage;
  onNavigate: (path: string) => void;
  onOpenConsultation?: (planTitle?: string) => void;
}

export function ServiceLandingView({
  page,
  onNavigate,
}: ServiceLandingViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedTrackingCode, setSubmittedTrackingCode] = useState<string | null>(
    null,
  );

  // Reset form feedback whenever user switches between the 7 service pages
  useEffect(() => {
    setErrors({});
    setSubmitError(null);
    setSubmittedTrackingCode(null);
  }, [page.slug]);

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

  const scrollToOrderForm = () => {
    const formEl = document.getElementById('service-order-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      const nameInput = document.getElementById('order-customer-name');
      nameInput?.focus({ preventScroll: true });
    }, 350);
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateServiceOrderForm({
      name: customerName,
      phone,
      businessName,
      websiteType: page.navLabel,
      notes,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const result = await submitServiceOrder({
        name: customerName,
        phone,
        businessName,
        websiteType: page.navLabel,
        notes,
      });

      if (!result.success || !result.trackingCode) {
        setSubmitError(
          result.error || 'خطا در ثبت سفارش. لطفاً دوباره تلاش کنید.',
        );
        return;
      }

      setSubmittedTrackingCode(result.trackingCode);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewOrder = () => {
    setCustomerName('');
    setPhone('');
    setBusinessName('');
    setNotes('');
    setErrors({});
    setSubmitError(null);
    setSubmittedTrackingCode(null);
  };

  return (
    <article
      dir="rtl"
      className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6"
    >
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

        {/* 1. Hero Service Introduction Card */}
        <header className="glass-surface rounded-[30px] p-6 sm:p-10 border border-white/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-white/15 text-xs text-purple-200 mb-5">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
                />
                <span>{page.heroBadge}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold leading-snug text-white mb-4 [text-wrap:balance]">
                {page.h1}
              </h1>

              <p className="text-sm sm:text-base text-white/75 leading-relaxed mb-7">
                {page.intro}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={scrollToOrderForm}
                  className="btn-purple-glow px-6 py-3 rounded-full text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>ثبت سفارش مشابه این پروژه</span>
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
              <div className="lg:col-span-6 flex justify-center">
                <div className="relative glass-featured-plan rounded-[26px] p-2.5 w-full max-w-[540px] bg-[#07050b] shadow-[0_24px_65px_-12px_rgba(168,85,247,0.4)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-56 h-24 rounded-full bg-purple-600/35 blur-2xl"
                  />
                  <CloudImage
                    src={page.showcaseImage}
                    alt={page.imageAlt}
                    sizes="(max-width: 1024px) 92vw, 520px"
                    loading="eager"
                    decoding="async"
                    fetchPriority="high"
                    className="relative z-10 w-full h-auto rounded-[18px] block"
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* 2. Domain-Specific Website Features Section */}
        <section
          aria-labelledby="site-features-heading"
          className="glass-surface rounded-[28px] p-6 sm:p-8 border border-purple-400/20"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-purple-300 font-semibold mb-1.5">
                <Layers className="w-4 h-4" />
                <span>امکانات سایت</span>
              </div>
              <h2
                id="site-features-heading"
                className="text-xl sm:text-2xl font-extrabold text-white"
              >
                {page.siteFeaturesTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={scrollToOrderForm}
              className="self-start sm:self-auto text-xs sm:text-sm font-medium text-purple-300 hover:text-purple-200 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>سفارش با این امکانات</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {page.siteFeatures.map((feature, idx) => (
              <li
                key={feature}
                className="rounded-2xl p-4 bg-white/[0.04] border border-white/10 hover:border-purple-400/45 transition-colors flex items-center gap-3.5"
              >
                <span className="w-9 h-9 rounded-xl bg-purple-600/25 border border-purple-400/40 flex items-center justify-center shrink-0 text-purple-300">
                  <Check className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="block text-[11px] text-purple-300/75 tabular-nums mb-0.5">
                    امکان {(idx + 1).toLocaleString('fa-IR')}
                  </span>
                  <span className="text-sm sm:text-base font-bold text-white block">
                    {feature}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 2.5 UI/UX Design & Content Management Capabilities */}
        <section
          aria-labelledby="uiux-cms-heading"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          <div className="glass-surface rounded-[28px] p-6 sm:p-8 border border-white/12 flex flex-col justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs text-purple-300 font-semibold mb-2">
                <Palette className="w-4 h-4" />
                <span>طراحی رابط کاربری</span>
              </div>
              <h2
                id="uiux-cms-heading"
                className="text-lg sm:text-2xl font-extrabold text-white mb-3"
              >
                طراحی رابط کاربری و تجربه کاربری (UI/UX)
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                {page.uiUxDescription}
              </p>
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-purple-200/85">
              <span>واکنش‌گرا در موبایل، تبلت و دسکتاپ</span>
              <span className="text-purple-300 font-semibold">استاندارد مدرن</span>
            </div>
          </div>

          <div className="glass-surface rounded-[28px] p-6 sm:p-8 border border-white/12">
            <div className="inline-flex items-center gap-2 text-xs text-purple-300 font-semibold mb-2">
              <SlidersHorizontal className="w-4 h-4" />
              <span>پنل مدیریت</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-white mb-4">
              امکانات مدیریت و کنترل محتوا
            </h2>
            <ul className="space-y-3">
              {page.cmsCapabilities.map((cap) => (
                <li
                  key={cap}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-white/85 leading-relaxed"
                >
                  <Check className="w-4 h-4 text-purple-400 shrink-0 mt-1" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. Dedicated Order Registration Form inside the Service Page */}
        <section
          id="service-order-form"
          aria-labelledby="service-order-form-heading"
          className="glass-featured-plan rounded-[30px] p-6 sm:p-10 bg-black/75 border border-purple-400/40 scroll-mt-28"
        >
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-600/20 border border-purple-400/35 text-xs text-purple-200 mb-3">
                <ShieldCheck className="w-4 h-4 text-purple-300" />
                <span>ثبت مستقیم درخواست طراحی وب‌سایت</span>
              </div>
              <h2
                id="service-order-form-heading"
                className="text-xl sm:text-3xl font-extrabold text-white mb-2"
              >
                سفارش طراحی سایت
              </h2>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
                فرم زیر اختصاصاً برای{' '}
                <strong className="text-purple-200 font-semibold">
                  {page.navLabel}
                </strong>{' '}
                آماده شده است. اطلاعات پروژه را ثبت کنید تا مشاوره فنی و کد پیگیری
                در اختیار شما قرار گیرد.
              </p>

              {/* Concise 3-step order process strip */}
              <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-right text-xs text-white/80">
                <li className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5">
                  <span className="text-purple-300 font-bold ml-1.5">۱.</span>
                  ثبت مشخصات و دریافت کد پیگیری
                </li>
                <li className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5">
                  <span className="text-purple-300 font-bold ml-1.5">۲.</span>
                  بررسی نیازها و مشاوره رایگان
                </li>
                <li className="rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5">
                  <span className="text-purple-300 font-bold ml-1.5">۳.</span>
                  طراحی اختصاصی، سئو فنی و تحویل
                </li>
              </ol>
            </div>

            {submittedTrackingCode ? (
              <div
                data-testid="order-success-box"
                className="rounded-3xl p-6 sm:p-8 bg-purple-950/35 border border-purple-400/45 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-purple-500/20 border border-purple-400/50 flex items-center justify-center mx-auto text-purple-300 shadow-[0_0_32px_rgba(168,85,247,0.45)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  سفارش شما با موفقیت ثبت شد
                </h3>

                <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-lg mx-auto">
                  درخواست{' '}
                  <span className="text-purple-200 font-semibold">
                    {page.navLabel}
                  </span>{' '}
                  در سیستم ثبت شد. تیم Iranvij در کوتاه‌ترین زمان با شماره{' '}
                  <span dir="ltr" className="font-latin text-white font-semibold">
                    {phone}
                  </span>{' '}
                  تماس می‌گیرد.
                </p>

                <div className="inline-flex flex-col sm:flex-row items-center gap-2 px-5 py-3 rounded-2xl bg-black/60 border border-purple-400/35">
                  <span className="text-xs text-white/65">کد پیگیری سفارش:</span>
                  <span
                    data-testid="order-tracking-code"
                    dir="ltr"
                    className="font-latin text-base sm:text-lg font-extrabold text-purple-300 tracking-wider"
                  >
                    {submittedTrackingCode}
                  </span>
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleNewOrder}
                    className="btn-purple-glow px-5 py-2.5 rounded-full text-sm font-semibold text-white cursor-pointer"
                  >
                    ثبت سفارش جدید
                  </button>
                  <a
                    href="/admin"
                    onClick={(e) => handleLink(e, '/admin')}
                    className="btn-dark-glass px-5 py-2.5 rounded-full text-sm font-medium text-white/90"
                  >
                    مشاهده در پنل مدیریت سفارش‌ها
                  </a>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleOrderSubmit}
                noValidate
                className="space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Customer Name */}
                  <div>
                    <label
                      htmlFor="order-customer-name"
                      className="block text-xs sm:text-sm text-white/85 font-medium mb-1.5"
                    >
                      نام و نام خانوادگی <span className="text-purple-400">*</span>
                    </label>
                    <input
                      id="order-customer-name"
                      name="customerName"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="مثال: علی رضایی"
                      className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none transition-colors"
                    />
                    {errors.name && (
                      <p className="text-xs text-red-400 mt-1.5" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block text-xs sm:text-sm text-white/85 font-medium mb-1.5"
                    >
                      شماره تماس <span className="text-purple-400">*</span>
                    </label>
                    <input
                      id="order-phone"
                      name="phone"
                      type="tel"
                      dir="ltr"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) {
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="09170029069"
                      className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white text-left placeholder:text-white/35 focus:outline-none font-latin transition-colors"
                    />
                    {errors.phone && (
                      <p className="text-xs text-red-400 mt-1.5" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Business Name */}
                  <div>
                    <label
                      htmlFor="order-business-name"
                      className="block text-xs sm:text-sm text-white/85 font-medium mb-1.5"
                    >
                      نام کسب‌وکار
                    </label>
                    <input
                      id="order-business-name"
                      name="businessName"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="مثال: برند یا فروشگاه شما"
                      className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Locked Website Type */}
                  <div>
                    <label
                      htmlFor="order-website-type"
                      className="block text-xs sm:text-sm text-white/85 font-medium mb-1.5"
                    >
                      نوع سایت (انتخاب خودکار)
                    </label>
                    <div className="relative">
                      <input
                        id="order-website-type"
                        name="websiteType"
                        type="text"
                        readOnly
                        aria-readonly="true"
                        value={page.navLabel}
                        className="w-full rounded-xl bg-purple-950/35 border border-purple-400/40 pl-10 pr-4 py-3 text-sm font-semibold text-purple-100 focus:outline-none cursor-default"
                      />
                      <Lock
                        className="w-4 h-4 text-purple-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>

                {/* Notes & Required Features */}
                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs sm:text-sm text-white/85 font-medium mb-1.5"
                  >
                    توضیحات و امکانات موردنیاز
                  </label>
                  <textarea
                    id="order-notes"
                    name="notes"
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="لطفاً درباره کسب‌وکار، امکانات دلخواه و زمان تحویل مدنظرتان بنویسید..."
                    className="w-full rounded-xl bg-white/[0.06] border border-white/15 focus:border-purple-400 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:outline-none resize-none transition-colors"
                  />
                </div>

                {submitError && (
                  <p
                    className="text-xs sm:text-sm text-red-400 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-2.5"
                    role="alert"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-purple-glow w-full py-3.5 rounded-full text-sm sm:text-base font-bold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>در حال ثبت سفارش...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>ارسال درخواست سفارش</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>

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
              سایر دسته‌بندی‌های طراحی سایت در Iranvij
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
                    <span>اطلاعات بیشتر</span>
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
