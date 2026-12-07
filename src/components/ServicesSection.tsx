import { Code2, Palette, Zap, Search } from 'lucide-react';
import { SERVICES_ITEMS, type ServiceItem } from '../data/iranvijData';

function ServiceIcon({ icon }: { icon: ServiceItem['icon'] }) {
  switch (icon) {
    case 'code':
      return <Code2 className="w-6 h-6 text-purple-300" />;
    case 'palette':
      return <Palette className="w-6 h-6 text-purple-300" />;
    case 'bolt':
      return <Zap className="w-6 h-6 text-purple-300" />;
    case 'search':
      return <Search className="w-6 h-6 text-purple-300" />;
  }
}

export function ServicesSection() {
  return (
    <section id="services" className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl relative z-10">
        {/* Kicker + Heading */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-xs text-white/80 mb-4">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
            />
            <span>خدمات ما</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">
            راهکارهای حرفه‌ای برای رشد شما
          </h2>
        </div>

        {/* 4 Glassmorphic Cards matching Reference */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES_ITEMS.map((service) => (
            <div
              key={service.id}
              className="glass-surface rounded-3xl p-6 sm:p-7 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1 hover:border-purple-400/35 group"
            >
              <div className="icon-purple-orb w-14 h-14 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform duration-300">
                <ServiceIcon icon={service.icon} />
              </div>

              <h3 className="text-base sm:text-lg font-bold text-white mb-2">
                {service.title}
              </h3>
              <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
                {service.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
