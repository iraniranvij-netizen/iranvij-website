import { Sparkles } from 'lucide-react';

interface ConsultationSectionProps {
  onOpenConsultation: (planTitle?: string) => void;
}

export function ConsultationSection({
  onOpenConsultation,
}: ConsultationSectionProps) {
  return (
    <section id="consultation" className="relative py-14 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl relative z-10">
        <div className="glass-surface rounded-[32px] px-6 sm:px-12 py-10 sm:py-14 text-center relative overflow-hidden">
          {/* Subtle top purple light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-purple-600/25 blur-3xl"
          />

          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4 relative z-10">
            برای شروع رشد کسب‌وکارت آماده‌ای؟
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-xl mx-auto mb-8 relative z-10">
            همین حالا با ما تماس بگیر و مشاوره رایگان طراحی سایت دریافت کن.
          </p>

          <div className="flex items-center justify-center relative z-10">
            <button
              type="button"
              onClick={() => onOpenConsultation('مشاوره رایگان')}
              className="btn-purple-glow px-8 py-3.5 rounded-full text-sm sm:text-base font-semibold text-white inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>دریافت مشاوره رایگان</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
