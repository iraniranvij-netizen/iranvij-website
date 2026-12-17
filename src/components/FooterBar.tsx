import { Phone, Send, Instagram } from 'lucide-react';
import { IRANVIJ_BRAND } from '../data/iranvijData';
import { SERVICE_SEO_PAGES } from '../data/seoPages';
import { CloudImage } from './CloudImage';

interface FooterBarProps {
  onNavigate?: (path: string) => void;
}

export function FooterBar({ onNavigate }: FooterBarProps) {
  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
  ) => {
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/50 backdrop-blur-md py-6 px-4 sm:px-6 pb-20 sm:pb-8">
      <div className="mx-auto max-w-5xl flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-4 sm:gap-6 text-xs sm:text-sm text-white/80">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            aria-label="بازگشت به صفحه اصلی آژانس طراحی سایت ایرانویج"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-lg"
            dir="ltr"
          >
            <span className="w-10 h-7 px-1 rounded-lg overflow-hidden bg-black border border-purple-400/40 shadow-[0_0_12px_rgba(168,85,247,0.45)] flex items-center justify-center shrink-0">
              <CloudImage
                src={IRANVIJ_BRAND.logoImage}
                fallbackSrc={IRANVIJ_BRAND.logoFallbackImage}
                alt="لوگوی آژانس طراحی سایت ایرانویج (Iranvij)"
                sizes="40px"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="font-latin text-base font-bold text-white">
              {IRANVIJ_BRAND.name}
            </span>
          </a>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a
              href={IRANVIJ_BRAND.phoneHref}
              className="inline-flex items-center gap-2 py-1 hover:text-purple-300 transition-colors"
              dir="ltr"
            >
              <Phone className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-latin">{IRANVIJ_BRAND.phoneDisplay}</span>
            </a>

            <span aria-hidden="true" className="text-white/20 hidden sm:inline">
              |
            </span>

            <a
              href={IRANVIJ_BRAND.telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-1 hover:text-purple-300 transition-colors"
              dir="ltr"
            >
              <Send className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-latin">{IRANVIJ_BRAND.telegramHandle}</span>
            </a>

            <span aria-hidden="true" className="text-white/20 hidden sm:inline">
              |
            </span>

            <a
              href={IRANVIJ_BRAND.instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 py-1 hover:text-purple-300 transition-colors"
              dir="ltr"
            >
              <Instagram className="w-3.5 h-3.5 text-purple-400" />
              <span className="font-latin">{IRANVIJ_BRAND.instagramHandle}</span>
            </a>
          </div>
        </div>

        {/* Clean SEO internal links to specialized service landing pages & admin orders panel */}
        <nav
          aria-label="صفحات خدمات تخصصی طراحی سایت"
          className="border-t border-white/[0.07] pt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-white/55"
        >
          {SERVICE_SEO_PAGES.map((service) => (
            <a
              key={service.slug}
              href={service.path}
              onClick={(e) => handleLinkClick(e, service.path)}
              className="py-1 hover:text-purple-300 transition-colors"
            >
              {service.navLabel}
            </a>
          ))}
          <span aria-hidden="true" className="text-white/20">
            ·
          </span>
          <a
            href="/admin"
            onClick={(e) => handleLinkClick(e, '/admin')}
            className="py-1 text-purple-300/80 hover:text-purple-200 transition-colors"
          >
            پنل مدیریت سفارش‌ها
          </a>
        </nav>
      </div>
    </footer>
  );
}
