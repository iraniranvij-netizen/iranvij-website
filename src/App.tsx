import { useState, useEffect, lazy, Suspense } from 'react';
import { IRANVIJ_BRAND } from './data/iranvijData';
import { FloatingHeader } from './components/FloatingHeader';
import { HeroSection } from './components/HeroSection';
import { PortfolioSlider } from './components/PortfolioSlider';
import { ServicesSection } from './components/ServicesSection';
import { PricingSection } from './components/PricingSection';
import { ConsultationSection } from './components/ConsultationSection';
import { FooterBar } from './components/FooterBar';
import { FloatingActions } from './components/FloatingActions';
import { CloudImage } from './components/CloudImage';
import {
  buildSeoMetadata,
  buildStructuredDataGraph,
  normalizePathname,
  resolveServicePageByPath,
} from './utils/seoLogic';

const ConsultationModal = lazy(() =>
  import('./components/ConsultationModal').then((m) => ({
    default: m.ConsultationModal,
  })),
);
const ServiceLandingView = lazy(() => import('./components/ServiceLandingView'));

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined'
      ? normalizePathname(window.location.pathname)
      : '/',
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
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

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', meta.canonicalUrl);

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.ogTitle);

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.ogDescription);

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', meta.canonicalUrl);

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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openConsultation = (planTitle?: string) => {
    if (planTitle) {
      setSelectedPlan(planTitle);
    }
    setModalOpen(true);
  };

  const activeServicePage = resolveServicePageByPath(currentPath);

  return (
    <div className="relative min-h-screen bg-[#070507] text-white overflow-x-hidden">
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
        hidden={projectModalOpen}
      />

      <main className="relative z-10">
        {activeServicePage ? (
          <Suspense fallback={<div className="min-h-[70vh]" />}>
            <ServiceLandingView
              page={activeServicePage}
              onNavigate={navigateTo}
              onOpenConsultation={openConsultation}
            />
          </Suspense>
        ) : (
          <>
            <HeroSection onOpenConsultation={openConsultation} />
            <PortfolioSlider
              onOrderSimilar={(title) => openConsultation(title)}
              onProjectModalOpenChange={setProjectModalOpen}
            />
            <ServicesSection />
            <PricingSection
              onSelectPlan={(planTitle) => openConsultation(planTitle)}
            />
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
