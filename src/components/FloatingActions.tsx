import { ArrowUp, MessageCircle } from 'lucide-react';
import { IRANVIJ_BRAND } from '../data/iranvijData';

export function FloatingActions() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Bottom-left green WhatsApp button matching reference */}
      <a
        href={IRANVIJ_BRAND.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ارتباط سریع در واتساپ Iranvij"
        className="fixed bottom-5 left-5 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full whatsapp-glow flex items-center justify-center text-white transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 fill-white/15" />
      </a>

      {/* Bottom-right purple Back-to-Top button matching reference */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="بازگشت به بالای صفحه"
        className="fixed bottom-5 right-5 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full scrolltop-glow border border-purple-300/35 flex items-center justify-center text-white transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </>
  );
}
