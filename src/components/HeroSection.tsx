import { useState } from 'react';
import { Monitor, ChevronLeft } from 'lucide-react';
import { IRANVIJ_BRAND } from '../data/iranvijData';
import { CloudImage } from './CloudImage';

interface HeroSectionProps {
  onOpenConsultation: (planTitle?: string) => void;
}

export function HeroSection({ onOpenConsultation }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const scrollToPortfolio = () => {
    const el = document.querySelector('#portfolio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="relative pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden"
    >
      {/* Subtle purple ambient aura behind the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 left-1/4 w-[460px] h-[460px] rounded-full bg-purple-700/20 blur-[120px]"
      />

      <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Right Column in RTL: Tag, Headline, Subtext, Dual CTAs */}
        <div className="lg:col-span-6 flex flex-col items-start text-right z-10">
          {/* Small glass tag above title */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-xs sm:text-sm text-white/85 mb-6 shadow-lg">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
            />
            <span>آژانس طراحی سایت</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.22] text-white tracking-tight mb-5">
            وب‌سایتی{' '}
            <span className="text-neon-purple inline-block">فراتر</span>
            <br className="hidden sm:inline" /> از تصور شما
          </h1>

          <p className="text-base sm:text-lg text-white/75 leading-relaxed max-w-xl mb-8">
            ما در{' '}
            <span className="font-latin font-semibold text-white" dir="ltr">
              Iranvij
            </span>{' '}
            با طراحی وب‌سایت‌های مدرن، سریع و حرفه‌ای، کسب‌وکار شما را به دنیای دیجیتال وارد می‌کنیم.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => onOpenConsultation('سفارش طراحی سایت')}
              className="btn-purple-glow px-6 sm:px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>سفارش طراحی سایت</span>
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={scrollToPortfolio}
              className="btn-dark-glass px-6 sm:px-7 py-3.5 rounded-full text-sm sm:text-base font-medium text-white/90 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Monitor className="w-4 h-4 text-purple-300" />
              <span>مشاهده نمونه‌کارها</span>
            </button>
          </div>
        </div>

        {/* Left Column in RTL: Uploaded 3D Angled Laptop with Iranvij Branding */}
        <div className="lg:col-span-6 relative flex items-center justify-center">
          <div className="relative w-full max-w-[600px] flex items-center justify-center">
            {/* Ambient purple & warm lighting behind laptop frame */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-full bg-purple-600/25 blur-3xl opacity-80"
            />

            {!imgError ? (
              <div className="relative glass-surface rounded-[28px] p-2 sm:p-2.5 border border-white/15 shadow-[0_30px_75px_-12px_rgba(0,0,0,0.9),0_0_45px_-10px_rgba(168,85,247,0.38)] w-full">
                <div className="relative w-full aspect-[3/2] rounded-[20px] overflow-hidden bg-black">
                  <CloudImage
                    src={IRANVIJ_BRAND.heroLaptopImage}
                    fallbackSrc={IRANVIJ_BRAND.heroLaptopFallbackImage}
                    alt="لپ‌تاپ سه‌بعدی نمایشگر وب‌سایت Iranvij"
                    sizes="(max-width: 1024px) 92vw, 560px"
                    loading="eager"
                    decoding="sync"
                    fetchPriority="high"
                    referrerPolicy="no-referrer"
                    onFinalError={() => setImgError(true)}
                    className="w-full h-full object-contain"
                  />
                  {/* Subtle glass sheen edge highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/10"
                  />
                </div>
              </div>
            ) : (
              <div className="glass-surface w-full aspect-[3/2] rounded-[28px] flex flex-col items-center justify-center p-8 text-center">
                <span className="font-latin text-4xl font-extrabold text-white mb-2">
                  Iranvij
                </span>
                <span className="font-latin text-sm text-purple-300">
                  Build Your Dream Website
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
