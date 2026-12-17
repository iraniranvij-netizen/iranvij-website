import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { IRANVIJ_BRAND } from '../data/iranvijData';

const SCROLL_SHOW_THRESHOLD = 240;

export function FloatingActions() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setShowScrollTop(window.scrollY > SCROLL_SHOW_THRESHOLD);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Bottom-left green WhatsApp button with official brand logo */}
      <a
        href={IRANVIJ_BRAND.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="گفت‌وگو در واتساپ با آژانس طراحی سایت ایرانویج"
        title="ارتباط مستقیم در واتساپ"
        className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-30 w-12 h-12 sm:w-14 sm:h-14 rounded-full whatsapp-glow border border-emerald-200/35 flex items-center justify-center text-white transition-all duration-300 ease-out hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="w-6 h-6 sm:w-7 sm:h-7"
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
        >
          <path d="M12.031 2C6.516 2 2.063 6.453 2.063 11.969c0 1.75.453 3.453 1.312 4.953L2 22l5.203-1.359c1.453.797 3.094 1.219 4.828 1.219 5.516 0 9.969-4.453 9.969-9.969C22 6.453 17.547 2 12.031 2zm0 18.172c-1.547 0-3.063-.422-4.391-1.203l-.313-.188-3.094.813.828-3.016-.203-.313a8.252 8.252 0 01-1.266-4.297c0-4.563 3.719-8.281 8.281-8.281 4.563 0 8.281 3.719 8.281 8.281 0 4.563-3.719 8.281-8.123 8.204zm4.547-6.188c-.25-.125-1.469-.719-1.703-.813-.219-.078-.391-.125-.547.125-.172.25-.641.813-.781.969-.141.172-.297.188-.547.063-.25-.125-1.047-.391-2-1.234-.734-.656-1.234-1.469-1.375-1.719-.141-.25-.016-.391.109-.5.109-.109.25-.297.375-.438.125-.141.172-.25.25-.406.078-.172.047-.313-.016-.438-.063-.125-.547-1.344-.766-1.844-.203-.484-.406-.422-.547-.422h-.469c-.172 0-.438.063-.672.313-.219.25-.859.844-.859 2.063 0 1.219.875 2.391 1 2.547.125.172 1.719 2.641 4.188 3.703.594.25 1.047.406 1.406.516.594.188 1.125.156 1.547.094.469-.078 1.469-.609 1.672-1.188.203-.578.203-1.078.141-1.188-.063-.109-.219-.172-.469-.297z" />
        </svg>
      </a>

      {/* Bottom-right purple Back-to-Top button: hidden at top, revealed smoothly on scroll */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="بازگشت به بالای صفحه"
        aria-hidden={!showScrollTop}
        tabIndex={showScrollTop ? 0 : -1}
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full scrolltop-glow border border-purple-300/40 flex items-center justify-center text-white transition-all duration-300 ease-out hover:scale-110 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-300 ${
          showScrollTop
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto cursor-pointer'
            : 'opacity-0 translate-y-4 scale-90 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-5 h-5" aria-hidden="true" />
      </button>
    </>
  );
}
