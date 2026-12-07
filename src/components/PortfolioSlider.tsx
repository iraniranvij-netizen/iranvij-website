import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, Check, Sparkles, ExternalLink } from 'lucide-react';
import { PORTFOLIO_ITEMS, type PortfolioItem } from '../data/iranvijData';
import { fetchShowcaseItems } from '../services/supabaseService';
import { getSlidePlacement, wrapIndex } from '../utils/agencyLogic';
import { CloudImage } from './CloudImage';

interface PortfolioSliderProps {
  onOrderSimilar: (projectTitle: string) => void;
  onProjectModalOpenChange?: (isOpen: boolean) => void;
}

export function PortfolioSlider({
  onOrderSimilar,
  onProjectModalOpenChange,
}: PortfolioSliderProps) {
  const [items, setItems] = useState<PortfolioItem[]>(PORTFOLIO_ITEMS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<PortfolioItem | null>(
    null,
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const isOpen = Boolean(selectedProject);
    onProjectModalOpenChange?.(isOpen);
    return () => {
      if (isOpen) {
        onProjectModalOpenChange?.(false);
      }
    };
  }, [selectedProject, onProjectModalOpenChange]);

  useEffect(() => {
    if (!selectedProject) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject]);

  useEffect(() => {
    let active = true;
    fetchShowcaseItems()
      .then((dbItems) => {
        if (!active || dbItems.length === 0) return;
        setItems(dbItems);
        setActiveIndex(0);
      })
      .catch(() => {
        // Keep static PORTFOLIO_ITEMS fallback silently when DB is unreachable or empty
      });
    return () => {
      active = false;
    };
  }, []);

  const total = items.length;
  const safeIndex = wrapIndex(activeIndex, total);
  const activeItem = items[safeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => wrapIndex(prev - 1, total));
  };

  const handleNext = () => {
    setActiveIndex((prev) => wrapIndex(prev + 1, total));
  };

  return (
    <section id="portfolio" className="relative py-16 sm:py-24 px-4 sm:px-6">
      {/* Subtle center ambient purple glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[380px] rounded-full bg-purple-700/18 blur-[135px]"
      />

      <div className="mx-auto max-w-6xl relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-xs text-white/80 mb-4">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
            />
            <span>نمونه‌کارهای ما</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            پروژه‌های موفق{' '}
            <span className="font-latin text-white" dir="ltr">
              Iranvij
            </span>
          </h2>
        </div>

        {/* 3D Perspective Slider Stage */}
        <div className="relative flex items-center justify-center">
          {/* Left / Right Circular Glass Arrows */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="پروژه قبلی"
            className="absolute right-0 sm:right-2 md:right-6 z-30 w-11 h-11 rounded-full bg-black/65 hover:bg-purple-600/45 border border-white/20 hover:border-purple-400/60 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="پروژه بعدی"
            className="absolute left-0 sm:left-2 md:left-6 z-30 w-11 h-11 rounded-full bg-black/65 hover:bg-purple-600/45 border border-white/20 hover:border-purple-400/60 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* 3D Cards Stage */}
          <div
            className="relative w-full max-w-5xl h-[370px] sm:h-[460px] flex items-center justify-center"
            style={{ perspective: '1300px' }}
          >
            {items.map((item, idx) => {
              const placement = getSlidePlacement(idx, safeIndex, total);
              const isCenter = placement === 'center';
              const isLeft = placement === 'left';
              const isRight = placement === 'right';
              const isHidden = placement === 'hidden';

              let transformStyle =
                'translateX(0) scale(0.65) translateZ(-220px)';
              let zIndex = 5;
              let opacity = 0;

              if (isCenter) {
                transformStyle =
                  'translateX(0) scale(1) rotateY(0deg) translateZ(45px)';
                zIndex = 20;
                opacity = 1;
              } else if (isLeft) {
                transformStyle =
                  'translateX(-58%) scale(0.78) rotateY(20deg) translateZ(-65px)';
                zIndex = 10;
                opacity = 0.78;
              } else if (isRight) {
                transformStyle =
                  'translateX(58%) scale(0.78) rotateY(-20deg) translateZ(-65px)';
                zIndex = 10;
                opacity = 0.78;
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isHidden}
                  aria-hidden={isHidden}
                  tabIndex={isHidden ? -1 : 0}
                  onClick={() => {
                    if (isCenter) {
                      setSelectedProject(item);
                    } else if (!isHidden) {
                      setActiveIndex(idx);
                    }
                  }}
                  aria-label={`${item.title} - ${
                    isCenter ? 'مشاهده جزئیات' : 'انتخاب به عنوان پروژه فعال'
                  }`}
                  style={{
                    transform: transformStyle,
                    zIndex,
                    opacity,
                    pointerEvents: isHidden ? 'none' : 'auto',
                    transition:
                      'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.45s ease',
                  }}
                  className={`absolute h-[330px] sm:h-[430px] w-auto max-w-[260px] sm:max-w-[360px] rounded-[26px] p-2 sm:p-2.5 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                    isCenter
                      ? 'glass-featured-plan border border-purple-300/45 shadow-[0_28px_75px_-12px_rgba(147,51,234,0.5)]'
                      : 'glass-surface border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.85)] hover:opacity-95'
                  }`}
                >
                  {!failedImages[item.id] ? (
                    <div className="relative h-full w-full flex items-center justify-center rounded-[18px] overflow-hidden bg-black/55">
                      <CloudImage
                        src={item.image}
                        fallbackSrc={item.fallbackImage}
                        alt={item.title}
                        sizes="(max-width: 640px) 260px, 360px"
                        loading={isCenter ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onFinalError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }))
                        }
                        className="h-full w-auto max-w-full object-contain rounded-[16px]"
                      />

                      {/* Bottom gradient label overlay for side cards */}
                      {!isCenter && (
                        <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/95 via-black/75 to-transparent text-center">
                          <p className="text-xs sm:text-sm font-bold text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-white/70 mt-0.5 truncate">
                            {item.subtitle}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-[240px] h-full flex flex-col items-center justify-center p-6 rounded-[18px] bg-gradient-to-br from-purple-950/60 to-black">
                      <Sparkles className="w-8 h-8 text-purple-400 mb-3" />
                      <span className="text-base font-bold text-white">
                        {item.title}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Slide Caption + Pagination Dots */}
        <div className="mt-6 flex flex-col items-center text-center">
          <h3 className="text-lg sm:text-xl font-bold text-white">
            {activeItem.title}
          </h3>
          <p className="text-xs sm:text-sm text-white/65 mt-1">
            {activeItem.subtitle}
          </p>

          <div
            className="flex items-center gap-2 mt-5"
            role="tablist"
            aria-label="انتخاب اسلاید نمونه‌کار"
          >
            {items.map((item, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`نمایش ${item.title}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? 'w-7 bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.85)]'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Project Detail Preview Modal via Portal above root stacking contexts */}
      {selectedProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setSelectedProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div
              className="glass-surface relative w-full max-w-3xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-purple-400/30 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="بستن جزئیات پروژه"
                className="sticky sm:absolute top-3 left-3 mr-auto z-20 mt-3 ml-3 sm:mt-0 sm:ml-0 w-9 h-9 rounded-full bg-black/75 hover:bg-purple-600/80 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 bg-black/80 px-3 pt-1 pb-4 sm:p-4 flex items-center justify-center">
                  <CloudImage
                    src={selectedProject.image}
                    fallbackSrc={selectedProject.fallbackImage}
                    alt={selectedProject.title}
                    sizes="(max-width: 640px) 92vw, 480px"
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="max-h-[58dvh] sm:max-h-[75dvh] max-w-full w-auto h-auto object-contain rounded-2xl shadow-lg"
                  />
                </div>
                <div className="sm:col-span-7 p-5 sm:p-6 sm:pl-14 flex flex-col justify-between text-right">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span className="text-xs text-purple-300 font-medium">
                        {selectedProject.category}
                      </span>
                    </div>
                    <h3
                      id="project-modal-title"
                      className="text-lg sm:text-2xl font-extrabold leading-snug text-white mb-2.5"
                    >
                      {selectedProject.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed mb-5">
                      {selectedProject.description}
                    </p>
                    <ul className="space-y-2.5 mb-6">
                      {selectedProject.highlights.map((hl) => (
                        <li
                          key={hl}
                          className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-white/90"
                        >
                          <Check className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const title = selectedProject.title;
                        setSelectedProject(null);
                        onOrderSimilar(`سفارش پروژه مشابه ${title}`);
                      }}
                      className="btn-purple-glow flex-1 py-3 px-5 rounded-full text-sm font-semibold text-white cursor-pointer"
                    >
                      سفارش پروژه مشابه
                    </button>
                    {selectedProject.demoUrl && (
                      <a
                        href={selectedProject.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-dark-glass py-3 px-5 rounded-full text-sm font-medium text-white inline-flex items-center justify-center gap-1.5"
                      >
                        <span>مشاهده دمو</span>
                        <ExternalLink className="w-4 h-4 text-purple-300" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
