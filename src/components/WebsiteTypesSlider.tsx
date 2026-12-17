import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WEBSITE_TYPES, type WebsiteTypeItem } from '../data/iranvijData';
import { pickClosestSlideIndex, wrapIndex } from '../utils/agencyLogic';
import { CloudImage } from './CloudImage';

interface WebsiteTypesSliderProps {
  onNavigate: (path: string) => void;
  onOpenConsultation?: (topic: string) => void;
}

export function WebsiteTypesSlider({
  onNavigate,
  onOpenConsultation,
}: WebsiteTypesSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const rafRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const total = WEBSITE_TYPES.length;

  useEffect(() => {
    const node = trackRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const syncActiveIndexFromScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    const trackRect = track.getBoundingClientRect();
    const anchorX = trackRect.right;
    const rightEdges = cardRefs.current.map((card) => {
      if (!card) return Number.POSITIVE_INFINITY;
      return card.getBoundingClientRect().right;
    });

    const closest = pickClosestSlideIndex(rightEdges, anchorX);
    setActiveIndex(closest);
  };

  const handleTrackScroll = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    rafRef.current = requestAnimationFrame(syncActiveIndexFromScroll);
  };

  const scrollToCard = (targetIdx: number) => {
    const normalized = wrapIndex(targetIdx, total);
    setActiveIndex(normalized);

    const track = trackRef.current;
    const card = cardRefs.current[normalized];
    if (!track || !card) return;

    const trackRect = track.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const delta = cardRect.right - trackRect.right;

    track.scrollBy({
      left: delta,
      behavior: 'smooth',
    });
  };

  const handleCardAction = (item: WebsiteTypeItem) => {
    if (item.servicePath) {
      onNavigate(item.servicePath);
      return;
    }
    onOpenConsultation?.(item.consultationTopic);
  };

  return (
    <section
      id="website-types"
      dir="rtl"
      aria-labelledby="website-types-heading"
      className="relative py-16 sm:py-24 px-4 sm:px-6 overflow-x-clip scroll-mt-20"
    >
      {/* Ambient purple stage illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] rounded-full bg-purple-700/18 blur-[140px]"
      />

      <div className="mx-auto max-w-6xl relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-xs text-white/80 mb-4">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
            />
            <span>نمونه‌کارها و پروژه‌های منتخب</span>
          </div>

          <h2
            id="website-types-heading"
            className="text-2xl sm:text-4xl font-extrabold text-white mb-3 [text-wrap:balance]"
          >
            ایده‌هایی که به تجربه‌های دیجیتال تبدیل شدند.
          </h2>

          <p className="text-sm sm:text-base text-white/75 max-w-2xl leading-relaxed">
            هر پروژه، یک راهکار اختصاصی است. نمونه‌کارهای ایرانویج را ببینید و با سبک طراحی، امکانات و کیفیت اجرای پروژه‌ها آشنا شوید.
          </p>
        </div>

        {/* Slider Controls + Horizontal Scroll Stage */}
        <div className="relative sm:px-7 xl:px-0">
          {/* Previous / Right Arrow in RTL */}
          <button
            type="button"
            onClick={() => scrollToCard(activeIndex - 1)}
            aria-label="کارت قبلی"
            className="hidden sm:flex absolute right-0 xl:-right-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/80 hover:bg-purple-600/65 border border-white/20 hover:border-purple-400/70 backdrop-blur-md items-center justify-center text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Next / Left Arrow in RTL */}
          <button
            type="button"
            onClick={() => scrollToCard(activeIndex + 1)}
            aria-label="کارت بعدی"
            className="hidden sm:flex absolute left-0 xl:-left-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/80 hover:bg-purple-600/65 border border-white/20 hover:border-purple-400/70 backdrop-blur-md items-center justify-center text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Horizontal Touch-Friendly Snap Track */}
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            tabIndex={0}
            aria-label="اسلایدر افقی انواع طراحی سایت"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollToCard(activeIndex + 1);
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollToCard(activeIndex - 1);
              }
            }}
            className="flex gap-4 sm:gap-5 overflow-x-auto overflow-y-visible snap-x snap-mandatory scroll-smooth no-scrollbar overscroll-x-contain [touch-action:pan-x_pan-y] py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60 rounded-3xl"
          >
            {WEBSITE_TYPES.map((item, idx) => (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{
                  background: item.surfaceTint,
                  transitionDelay: revealed ? `${Math.min(idx * 45, 240)}ms` : '0ms',
                }}
                className={`group relative w-[84%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] shrink-0 snap-start rounded-[28px] p-3.5 sm:p-4 border border-white/12 hover:border-purple-400/55 shadow-[0_22px_55px_-14px_rgba(0,0,0,0.85)] hover:shadow-[0_24px_60px_-12px_rgba(168,85,247,0.3)] flex flex-col justify-between transition-[transform,opacity,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 ${
                  revealed ? 'opacity-100 translate-y-0' : 'opacity-90 translate-y-3'
                }`}
              >
                <div>
                  {/* Showcase Visual Window - preserved framing & aspect ratio without cropping glass border */}
                  <div className="relative aspect-[16/10] w-full rounded-[20px] overflow-hidden bg-[#07050b] border border-white/10 flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-44 h-28 rounded-full blur-2xl opacity-45"
                      style={{ backgroundColor: item.accentColor }}
                    />

                    <CloudImage
                      src={item.image}
                      alt={item.imageAlt}
                      sizes="(max-width: 640px) 84vw, (max-width: 1024px) 46vw, 380px"
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="relative z-10 w-full h-full object-contain object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
                    />
                  </div>

                  {/* Card Copy */}
                  <div className="px-1.5 pt-4 pb-2 text-right">
                    <div className="flex items-center gap-2 text-xs text-purple-300/90 font-medium mb-1.5">
                      <span className="tabular-nums font-bold">{item.orderLabel}</span>
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <span className="truncate">{item.categoryLabel}</span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug mb-2">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-white/75 leading-relaxed line-clamp-2 min-h-[2.6rem]">
                      {item.summary}
                    </p>
                  </div>
                </div>

                {/* Primary Working Action */}
                <div className="px-1.5 pt-3 pb-1">
                  <a
                    href={item.servicePath}
                    onClick={(e) => {
                      e.preventDefault();
                      handleCardAction(item);
                    }}
                    className="btn-dark-glass w-full min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold text-white hover:bg-purple-600/35 hover:border-purple-400/60 flex items-center justify-between gap-2 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
                  >
                    <span>مشاهده جزئیات پروژه</span>
                    <ChevronLeft
                      className="w-4 h-4 text-purple-300 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Mobile Arrows + Pagination Indicators */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => scrollToCard(activeIndex - 1)}
            aria-label="کارت قبلی در موبایل"
            className="sm:hidden w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 flex items-center justify-center text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="انتخاب نوع طراحی سایت در اسلایدر"
          >
            {WEBSITE_TYPES.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`نمایش ${item.title}`}
                  onClick={() => scrollToCard(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
                    isCurrent
                      ? 'w-7 bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.85)]'
                      : 'w-2 bg-white/25 hover:bg-white/50'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollToCard(activeIndex + 1)}
            aria-label="کارت بعدی در موبایل"
            className="sm:hidden w-10 h-10 rounded-full bg-white/[0.06] border border-white/15 flex items-center justify-center text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
