import { useState, useEffect, lazy, Suspense } from 'react';
import { IRANVIJ_BRAND } from './data/iranvijData';
import { FloatingHeader } from './components/FloatingHeader';
import { HeroSection } from './components/HeroSection';
import { WebsiteTypesSlider } from './components/WebsiteTypesSlider';
import { ServicesSection } from './components/ServicesSection';
import { PricingSection } from './components/PricingSection';
import { ConsultationSection } from './components/ConsultationSection';
import { FooterBar } from './components/FooterBar';
import { FloatingActions } from './components/FloatingActions';
import { CloudImage } from './components/CloudImage';
import {
  buildSeoMetadata,
  buildStructuredDataGraph,
  isAdminPath,
  normalizePathname,
  resolveServicePageByPath,
} from './utils/seoLogic';

import { ServiceLandingView } from './components/ServiceLandingView';

import { SERVICE_SEO_PAGES } from './data/seoPages';

const ConsultationModal = lazy(() =>
  import('./components/ConsultationModal').then((m) => ({
    default: m.ConsultationModal,
  })),
);
const AdminOrdersView = lazy(() => import('./components/AdminOrdersView'));

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined'
      ? normalizePathname(window.location.pathname)
      : '/',
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('پلن حرفه‌ای');

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      return;
    }

    const origin = window.location.origin;
    const meta = buildSeoMetadata(currentPath, origin);
    document.title = meta.title;

    const setMetaContent = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMetaContent('meta[name="description"]', meta.description);
    setMetaContent(
      'meta[name="robots"]',
      meta.isNotFound || meta.noIndex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large',
    );

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', meta.canonicalUrl);

    setMetaContent('meta[property="og:title"]', meta.ogTitle);
    setMetaContent('meta[property="og:description"]', meta.ogDescription);
    setMetaContent('meta[property="og:url"]', meta.canonicalUrl);
    setMetaContent('meta[property="og:image"]', meta.ogImage);
    setMetaContent('meta[property="og:image:alt"]', meta.ogImageAlt);

    setMetaContent('meta[name="twitter:title"]', meta.ogTitle);
    setMetaContent('meta[name="twitter:description"]', meta.ogDescription);
    setMetaContent('meta[name="twitter:image"]', meta.ogImage);

    const jsonLdEl = document.getElementById('iranvij-jsonld');
    if (jsonLdEl) {
      jsonLdEl.textContent = JSON.stringify(
        buildStructuredDataGraph(currentPath, origin),
      );
    }
  }, [currentPath]);

  const navigateTo = (targetPath: string) => {
    const normalized = normalizePathname(targetPath);
    if (typeof window !== 'undefined' && normalized !== currentPath) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  };

  const openConsultation = (planTitle?: string) => {
    if (planTitle) {
      setSelectedPlan(planTitle);
    }
    setModalOpen(true);
  };

  const isAdminRoute = isAdminPath(currentPath);
  const activeServicePage = isAdminRoute
    ? null
    : resolveServicePageByPath(currentPath);
  const isNotFoundRoute =
    !isAdminRoute && !activeServicePage && currentPath !== '/';

  return (
    <div className="relative min-h-screen bg-[#070507] text-white overflow-x-clip">
      {/* Fixed full-bleed leather texture background with warm top-left lighting */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none"
      >
        <CloudImage
          src={IRANVIJ_BRAND.backgroundTexture}
          fallbackSrc={IRANVIJ_BRAND.backgroundTextureFallback}
          alt=""
          sizes="100vw"
          loading="eager"
          decoding="async"
          fetchPriority="low"
          className="w-full h-full object-cover object-center opacity-95"
        />
        {/* Subtle dark luxury vignette preserving warm leather grain across full page */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 12%, rgba(255,190,110,0.05) 0%, rgba(10,6,12,0.42) 52%, rgba(6,4,8,0.72) 100%)',
          }}
        />
      </div>

      <FloatingHeader
        onOpenConsultation={openConsultation}
        onNavigate={navigateTo}
        currentPath={currentPath}
      />

      <main className="relative z-10">
        {isAdminRoute ? (
          <Suspense
            fallback={
              <div
                dir="rtl"
                className="min-h-[70vh] flex items-center justify-center text-sm text-white/75"
              >
                در حال بارگذاری پنل مدیریت...
              </div>
            }
          >
            <AdminOrdersView onNavigate={navigateTo} />
          </Suspense>
        ) : activeServicePage ? (
          <ServiceLandingView
            page={activeServicePage}
            onNavigate={navigateTo}
            onOpenConsultation={openConsultation}
          />
        ) : isNotFoundRoute ? (
          <section
            dir="rtl"
            className="pt-32 pb-24 px-4 sm:px-6 min-h-[75vh] flex items-center justify-center"
          >
            <div className="glass-surface max-w-2xl w-full rounded-[30px] p-8 sm:p-10 text-center space-y-5 border border-white/15">
              <p className="font-latin text-5xl font-extrabold text-neon-purple">
                404
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                صفحه مورد نظر پیدا نشد
              </h1>
              <p className="text-sm text-white/75 leading-relaxed">
                ممکن است نشانی واردشده تغییر کرده یا اشتباه تایپ شده باشد. می‌توانید به صفحه اصلی برگردید یا یکی از خدمات تخصصی طراحی سایت ایرانویج را انتخاب کنید.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/');
                  }}
                  className="btn-purple-glow px-6 py-3 rounded-full text-sm font-semibold text-white"
                >
                  بازگشت به صفحه اصلی
                </a>
                <a
                  href={SERVICE_SEO_PAGES[0].path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(SERVICE_SEO_PAGES[0].path);
                  }}
                  className="btn-dark-glass px-6 py-3 rounded-full text-sm font-medium text-white/90"
                >
                  مشاهده نمونه‌کارها
                </a>
              </div>
            </div>
          </section>
        ) : (
          <>
            <HeroSection onOpenConsultation={openConsultation} />
            <WebsiteTypesSlider
              onNavigate={navigateTo}
              onOpenConsultation={openConsultation}
            />
            <PricingSection
              onSelectPlan={(planTitle) => openConsultation(planTitle)}
            />
            <ServicesSection />
            <ConsultationSection onOpenConsultation={openConsultation} />
          </>
        )}
      </main>

      <FooterBar onNavigate={navigateTo} />
      <FloatingActions />

      {modalOpen && (
        <Suspense fallback={null}>
          <ConsultationModal
            isOpen={modalOpen}
            selectedPlan={selectedPlan}
            onClose={() => setModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
