import { useState, useEffect } from 'react';
import { Menu, X, Phone, Send, Sparkles } from 'lucide-react';
import { IRANVIJ_BRAND, NAV_LINKS } from '../data/iranvijData';
import { CloudImage } from './CloudImage';

interface FloatingHeaderProps {
  onOpenConsultation: (planTitle?: string) => void;
  onNavigate?: (path: string) => void;
  currentPath?: string;
  hidden?: boolean;
}

export function FloatingHeader({
  onOpenConsultation,
  onNavigate,
  currentPath = '/',
  hidden = false,
}: FloatingHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (hidden) {
      setMenuOpen(false);
    }
  }, [hidden]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (hidden) {
    return null;
  }

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    if (currentPath !== '/' && onNavigate) {
      onNavigate('/');
      setTimeout(() => {
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-4 inset-x-0 z-40 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="glass-header rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between">
          {/* Brand on the right in RTL */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#hero');
            }}
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-full"
          >
            <span
              className="font-latin text-xl sm:text-2xl font-bold tracking-tight text-white"
              dir="ltr"
            >
              {IRANVIJ_BRAND.name}
            </span>
            <span className="w-14 h-10 sm:w-16 sm:h-11 px-1.5 rounded-xl overflow-hidden bg-black border border-purple-400/45 shadow-[0_0_20px_rgba(168,85,247,0.55)] flex items-center justify-center shrink-0">
              <CloudImage
                src={IRANVIJ_BRAND.logoImage}
                fallbackSrc={IRANVIJ_BRAND.logoFallbackImage}
                alt={`لوگوی ${IRANVIJ_BRAND.name}`}
                sizes="64px"
                loading="eager"
                decoding="async"
                className="w-full h-full object-contain"
              />
            </span>
          </a>

          {/* Hamburger button inside glass circle on the left in RTL */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={menuOpen}
            className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Glass dropdown menu */}
        {menuOpen && (
          <nav
            aria-label="منوی اصلی"
            className="mt-3 glass-surface rounded-3xl p-5 sm:p-6 shadow-2xl border border-white/15"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <ul className="flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.href);
                      }}
                      className="flex items-center justify-between px-4 py-3 rounded-2xl text-sm sm:text-base font-medium text-white/90 hover:text-white bg-white/[0.03] hover:bg-purple-500/15 border border-white/[0.06] hover:border-purple-400/30 transition-all"
                    >
                      <span>{link.label}</span>
                      <span className="text-purple-400 text-xs">←</span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-3 border-t md:border-t-0 md:border-r border-white/10 pt-4 md:pt-0 md:pr-6">
                <p className="text-xs text-white/60 leading-relaxed">
                  مشاوره اولیه طراحی سایت، رابط کاربری و سئو در آژانس Iranvij کاملاً رایگان است.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenConsultation('مشاوره رایگان');
                    }}
                    className="btn-purple-glow px-4 py-2.5 rounded-full text-sm font-medium text-white flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>دریافت مشاوره رایگان</span>
                  </button>
                  <a
                    href={IRANVIJ_BRAND.phoneHref}
                    className="btn-dark-glass px-4 py-2.5 rounded-full text-sm font-medium text-white flex items-center gap-2"
                    dir="ltr"
                  >
                    <Phone className="w-4 h-4 text-purple-400" />
                    <span>{IRANVIJ_BRAND.phoneDisplay}</span>
                  </a>
                  <a
                    href={IRANVIJ_BRAND.telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-dark-glass px-4 py-2.5 rounded-full text-sm font-medium text-white flex items-center gap-2"
                  >
                    <Send className="w-4 h-4 text-purple-400" />
                    <span dir="ltr">{IRANVIJ_BRAND.telegramHandle}</span>
                  </a>
                </div>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
