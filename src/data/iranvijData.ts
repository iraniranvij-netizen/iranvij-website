import { CLOUDINARY_ASSETS } from '../lib/cloudinary';

export interface PortfolioItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  fallbackImage?: string;
  description: string;
  highlights: string[];
  demoUrl?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'code' | 'palette' | 'bolt' | 'search';
}

export interface PricingPlan {
  id: string;
  title: string;
  icon: 'diamond' | 'star' | 'send';
  featured?: boolean;
  badge?: string;
  features: string[];
  ctaLabel: string;
}

export const IRANVIJ_BRAND = {
  name: 'Iranvij',
  badge: 'IV',
  logoImage: CLOUDINARY_ASSETS.logo.fallbackUrl,
  logoFallbackImage: CLOUDINARY_ASSETS.logo.fallbackUrl,
  phoneDisplay: '09170029069',
  phoneHref: 'tel:09170029069',
  whatsappHref: 'https://wa.me/989170029069',
  telegramHandle: '@Iranvij2',
  telegramHref: 'https://t.me/Iranvij2',
  instagramHandle: '@iranvij4',
  instagramHref: 'https://instagram.com/iranvij4',
  backgroundTexture: CLOUDINARY_ASSETS.backgroundLeather.fallbackUrl,
  backgroundTextureFallback: CLOUDINARY_ASSETS.backgroundLeather.fallbackUrl,
  heroLaptopImage: CLOUDINARY_ASSETS.heroLaptop.fallbackUrl,
  heroLaptopFallbackImage: CLOUDINARY_ASSETS.heroLaptop.fallbackUrl,
};

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'iranvij-fashion',
    title: 'وب‌سایت فروشگاهی پوشاک Iranvij',
    subtitle: 'طراحی اختصاصی فروشگاه مد و پوشاک',
    category: 'طراحی سایت پوشاک و فروشگاه آنلاین',
    image: CLOUDINARY_ASSETS.portfolioStanlee.fallbackUrl,
    fallbackImage: CLOUDINARY_ASSETS.portfolioStanlee.fallbackUrl,
    description:
      'فروشگاهی مدرن برای دنیای مد و پوشاک؛ با طراحی اختصاصی، نمایش حرفه‌ای محصولات و تجربه خریدی آسان که استایل متفاوت برند شما را به نمایش می‌گذارد.',
    highlights: [
      'نمایش حرفه‌ای محصولات و کالکشن‌های جدید',
      'طراحی مدرن و واکنش‌گرا برای موبایل و دسکتاپ',
      'سبد خرید هوشمند و ثبت سفارش آسان',
    ],
  },
  {
    id: 'iranvij-furniture',
    title: 'وب‌سایت تخصصی مبلمان و دکوراسیون داخلی',
    subtitle: 'نمایش و فروش لوکس مبلمان مدرن',
    category: 'مبلمان، دکوراسیون و فروشگاه آنلاین',
    image: CLOUDINARY_ASSETS.portfolioSofto.fallbackUrl,
    fallbackImage: CLOUDINARY_ASSETS.portfolioSofto.fallbackUrl,
    description:
      'فضایی لوکس و مدرن برای نمایش و فروش مبلمان؛ با طراحی چشم‌نواز، معرفی محصولات با جزئیات کامل و تجربه خریدی متفاوت برای علاقه‌مندان به دکوراسیون.',
    highlights: [
      'دسته‌بندی هوشمند مبلمان و محصولات دکوراتیو',
      'گالری تصاویر باکیفیت و نمایش جزئیات محصولات',
      'خرید آنلاین آسان و تجربه کاربری حرفه‌ای',
    ],
  },
  {
    id: 'cafe-bakery',
    title: 'وب‌سایت کافه و بیکری Café',
    subtitle: 'منوی دیجیتال و سفارش آنلاین کافه',
    category: 'کافه، رستوران و سفارش آنلاین',
    image: CLOUDINARY_ASSETS.portfolioCafe.fallbackUrl,
    fallbackImage: CLOUDINARY_ASSETS.portfolioCafe.fallbackUrl,
    description:
      'وب‌سایتی گرم و دعوت‌کننده برای کافه و رستوران شما؛ با منوی دیجیتال جذاب، معرفی نوشیدنی‌ها و غذاها و امکان ثبت سفارش آنلاین برای مشتریان.',
    highlights: [
      'منوی دیجیتال با دسته‌بندی حرفه‌ای و واضح',
      'نمایش تصاویر و قیمت محصولات',
      'اتصال به سیستم سفارش‌گیری آنلاین',
    ],
  },
  {
    id: 'auto-fix-garage',
    title: 'وب‌سایت تخصصی تعمیر و سرویس خودرو Auto Fix',
    subtitle: 'معرفی سرویس‌ها و رزرو آنلاین نوبت',
    category: 'تعمیرگاه خودرو و خدمات تخصصی',
    image: CLOUDINARY_ASSETS.portfolioFineDining.fallbackUrl,
    fallbackImage: CLOUDINARY_ASSETS.portfolioFineDining.fallbackUrl,
    description:
      'وب‌سایتی حرفه‌ای برای معرفی خدمات تعمیرگاهی و جذب مشتری؛ با طراحی مدرن، معرفی تخصصی سرویس‌ها و امکان رزرو آنلاین نوبت برای مراجعه آسان‌تر.',
    highlights: [
      'معرفی کامل خدمات و تخصص‌های تعمیرگاهی',
      'رزرو آنلاین نوبت و ارتباط سریع با مشتریان',
      'نمایش سوابق کاری، رضایت مشتریان و اطلاعات تماس',
    ],
  },
];

export const SERVICES_ITEMS: ServiceItem[] = [
  {
    id: 'web-dev',
    title: 'طراحی و توسعه وب‌سایت',
    subtitle: 'ساخت سایت مدرن و حرفه‌ای',
    icon: 'code',
  },
  {
    id: 'ui-ux',
    title: 'طراحی رابط کاربری UI/UX',
    subtitle: 'تجربه کاربری بهتر و زیباتر',
    icon: 'palette',
  },
  {
    id: 'speed-opt',
    title: 'بهینه‌سازی سرعت سایت',
    subtitle: 'سایتی سریع‌تر و قدرتمندتر',
    icon: 'bolt',
  },
  {
    id: 'seo',
    title: 'سئو و بهینه‌سازی گوگل',
    subtitle: 'افزایش رتبه و دیده شدن در گوگل',
    icon: 'search',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'economic',
    title: 'پلن اقتصادی',
    icon: 'diamond',
    features: [
      'مناسب شروع کسب‌وکار',
      'طراحی سایت استاندارد',
      'هزینه مناسب',
    ],
    ctaLabel: 'انتخاب پلن',
  },
  {
    id: 'professional',
    title: 'پلن حرفه‌ای',
    icon: 'star',
    featured: true,
    badge: 'پیشنهاد ویژه',
    features: [
      'پیشنهاد ویژه',
      'طراحی حرفه‌ای و اختصاصی',
      'مناسب رشد و توسعه کسب‌وکار',
    ],
    ctaLabel: 'انتخاب پلن',
  },
  {
    id: 'custom',
    title: 'پلن اختصاصی',
    icon: 'send',
    features: [
      'طراحی اختصاصی',
      'امکانات ویژه',
      'مناسب کسب‌وکارهای بزرگ',
    ],
    ctaLabel: 'دریافت مشاوره',
  },
];

export const NAV_LINKS = [
  { label: 'صفحه اصلی', href: '#hero' },
  { label: 'نمونه‌کارها', href: '#portfolio' },
  { label: 'خدمات ما', href: '#services' },
  { label: 'پلن‌های طراحی سایت', href: '#pricing' },
  { label: 'مشاوره رایگان', href: '#consultation' },
];
