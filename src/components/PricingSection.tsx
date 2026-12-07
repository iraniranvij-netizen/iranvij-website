import { Gem, Star, Send } from 'lucide-react';
import { PRICING_PLANS, type PricingPlan } from '../data/iranvijData';

interface PricingSectionProps {
  onSelectPlan: (planTitle: string) => void;
}

function PlanIcon({ icon }: { icon: PricingPlan['icon'] }) {
  switch (icon) {
    case 'diamond':
      return <Gem className="w-5 h-5 text-white/90" />;
    case 'star':
      return <Star className="w-5 h-5 text-purple-200" />;
    case 'send':
      return <Send className="w-5 h-5 text-white/90" />;
  }
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  return (
    <section id="pricing" className="relative py-16 sm:py-24 px-4 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[480px] h-[420px] rounded-full bg-purple-700/20 blur-[140px]"
      />

      <div className="mx-auto max-w-6xl relative z-10">
        {/* Kicker + Heading + Subtitle */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-xs text-white/80 mb-4">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]"
            />
            <span>پلن‌های طراحی سایت</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">
            پلن مناسب کسب‌وکار خودت رو انتخاب کن
          </h2>
          <p className="text-sm sm:text-base text-white/70 max-w-2xl">
            از شروع اقتصادی تا طراحی اختصاصی، در{' '}
            <span className="font-latin font-semibold text-white" dir="ltr">
              Iranvij
            </span>{' '}
            بهترین راهکار را انتخاب کن.
          </p>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PRICING_PLANS.map((plan) => {
            const isFeatured = Boolean(plan.featured);
            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-7 sm:p-8 flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1 ${
                  isFeatured
                    ? 'glass-featured-plan md:-mt-3 md:mb-3'
                    : 'glass-surface'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-purple-600 to-purple-500 text-xs font-bold text-white shadow-[0_0_20px_rgba(168,85,247,0.8)] whitespace-nowrap">
                    {plan.badge}
                  </div>
                )}

                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${
                    isFeatured
                      ? 'icon-purple-orb'
                      : 'bg-white/[0.06] border border-white/15'
                  }`}
                >
                  <PlanIcon icon={plan.icon} />
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-4">
                  {plan.title}
                </h3>

                <ul className="space-y-2.5 text-sm text-white/75 mb-8 flex-1 flex flex-col justify-center">
                  {plan.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.title)}
                  className={`w-full max-w-[200px] py-3 px-6 rounded-full text-sm font-semibold text-white cursor-pointer whitespace-nowrap ${
                    isFeatured ? 'btn-purple-glow' : 'btn-dark-glass'
                  }`}
                >
                  {plan.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
