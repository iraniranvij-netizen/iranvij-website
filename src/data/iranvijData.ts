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

export interface WebsiteTypeItem {
  id: string;
  orderLabel: string;
  title: string;
  categoryLabel: string;
  summary: string;
  image: string;
  imageAlt: string;
  accentColor: string;
  surfaceTint: string;
  servicePath: string;
  consultationTopic: string;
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
    title: 'طراحی سایت اختصاصی و فروشگاهی',
    subtitle:
      'طراحی وب‌سایت شرکتی و فروشگاه آنلاین با ساختار منظم، توسعه اختصاصی و امنیت بالا',
    icon: 'code',
  },
  {
    id: 'ui-ux',
    title: 'طراحی رابط کاربری UI/UX',
    subtitle:
      'چیدمان چشم‌نواز و استاندارد در موبایل و دسکتاپ برای خلق تجربه کاربری روان و ماندگار',
    icon: 'palette',
  },
  {
    id: 'speed-opt',
    title: 'بهینه‌سازی سرعت و عملکرد',
    subtitle:
      'بارگذاری سریع صفحات و بهینه‌سازی تصاویر مطابق استانداردهای فنی روز وب',
    icon: 'bolt',
  },
  {
    id: 'seo',
    title: 'ساختار استاندارد و سئو فنی',
    subtitle:
      'پیاده‌سازی کدنویسی معنایی، داده‌های ساختاریافته و معماری آماده برای دیده‌شدن در گوگل',
    icon: 'search',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'economic',
    title: 'پلن اقتصادی',
    icon: 'diamond',
    features: [
      'شروعی مطمئن برای کسب‌وکارهای در حال راه‌اندازی',
      'طراحی واکنش‌گرا، استاندارد و آماده برای معرفی برند',
      'اجرای سریع با هزینه منطقی و کیفیت مطلوب',
    ],
    ctaLabel: 'انتخاب پلن اقتصادی',
  },
  {
    id: 'professional',
    title: 'پلن حرفه‌ای',
    icon: 'star',
    featured: true,
    badge: 'انتخاب محبوب',
    features: [
      'طراحی اختصاصی UI/UX منطبق با هویت بصری برند',
      'بهینه‌سازی سرعت، سئو فنی و اتصال درگاه پرداخت',
      'انتخابی متعادل برای فروشگاه‌ها و برندهای در حال رشد',
    ],
    ctaLabel: 'انتخاب پلن حرفه‌ای',
  },
  {
    id: 'custom',
    title: 'پلن اختصاصی',
    icon: 'send',
    features: [
      'طراحی و پیاده‌سازی سفارشی بدون محدودیت قالب',
      'توسعه امکانات ویژه، پنل مدیریت و اتصال به سیستم‌ها',
      'طراحی‌شده برای مجموعه‌های سازمانی و پروژه‌های خاص',
    ],
    ctaLabel: 'دریافت مشاوره اختصاصی',
  },
];

export const WEBSITE_TYPES: WebsiteTypeItem[] = [
  {
    id: 'fashion',
    orderLabel: '۰۱',
    title: 'طراحی سایت پوشاک و لباس',
    categoryLabel: 'سایت پوشاک و فروشگاه لباس',
    summary:
      'نمایش حرفه‌ای کالکشن‌های مد با فیلتر سایز و رنگ، سبد خرید سریع، درگاه پرداخت و تجربه خرید موبایل‌پسند.',
    image: '/assets/aistudio/file_0000000086ac821087e835968d3ed073_d9411e97.png',
    imageAlt:
      'نمونه‌کار طراحی سایت پوشاک و فروشگاه لباس ایرانویج با تم تیره بنفش و نمایش کالکشن مد',
    accentColor: '#a855f7',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(168, 85, 247, 0.26) 0%, rgba(18, 11, 28, 0.94) 68%)',
    servicePath: '/services/fashion-clothing-website-design',
    consultationTopic: 'طراحی سایت پوشاک و لباس',
  },
  {
    id: 'cafe-restaurant',
    orderLabel: '۰۲',
    title: 'طراحی سایت کافه و رستوران',
    categoryLabel: 'سایت کافه و رستوران',
    summary:
      'منوی دیجیتال تعاملی QR، معرفی غذا و نوشیدنی با تصویرسازی اشتهابرانگیز، ثبت سفارش آنلاین و رزرو میز.',
    image: '/assets/aistudio/file_00000000e2808243808b8ec780bbd00a_6efd08e1.png',
    imageAlt:
      'نمونه‌کار طراحی سایت کافه و رستوران ایرانویج با منوی دیجیتال قهوه، دسر و دکمه سفارش آنلاین',
    accentColor: '#d946ef',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(217, 70, 239, 0.22) 0%, rgba(21, 11, 24, 0.94) 68%)',
    servicePath: '/services/cafe-restaurant-website-design',
    consultationTopic: 'طراحی سایت کافه و رستوران',
  },
  {
    id: 'cosmetics',
    orderLabel: '۰۳',
    title: 'طراحی سایت لوازم آرایشی و بهداشتی',
    categoryLabel: 'فروشگاه اینترنتی آرایشی و زیبایی',
    summary:
      'ویترین اعتمادساز برای محصولات مراقبت پوست و زیبایی همراه با فیلتر برند، راهنمای مصرف و مدیریت تخفیف‌ها.',
    image: '/assets/aistudio/file_00000000883481f4a348636b3164567e_1a6b8b47.png',
    imageAlt:
      'نمونه‌کار طراحی سایت لوازم آرایشی و بهداشتی ایرانویج با طراحی لوکس رزگلد و معرفی محصولات زیبایی',
    accentColor: '#ec4899',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(236, 72, 153, 0.24) 0%, rgba(23, 11, 25, 0.94) 68%)',
    servicePath: '/services/cosmetics-website-design',
    consultationTopic: 'طراحی سایت لوازم آرایشی و بهداشتی',
  },
  {
    id: 'corporate',
    orderLabel: '۰۴',
    title: 'طراحی سایت شرکتی و خدماتی',
    categoryLabel: 'سایت رسمی شرکتی و معرفی خدمات',
    summary:
      'معرفی اعتبار برند، خدمات تخصصی و پرونده پروژه‌ها همراه با فرم دریافت مشاوره و ساختار استاندارد وب.',
    image: '/assets/aistudio/file_00000000f21881f482b7d305d72cba2e_b3f873d7.png',
    imageAlt:
      'نمونه‌کار طراحی سایت شرکتی و خدمات ایرانویج با چیدمان سازمانی، آیکون‌های شیشه‌ای و فرم مشاوره',
    accentColor: '#8b5cf6',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(139, 92, 246, 0.24) 0%, rgba(15, 11, 26, 0.94) 68%)',
    servicePath: '/services/corporate-website-design',
    consultationTopic: 'طراحی سایت شرکتی و خدماتی',
  },
  {
    id: 'online-education',
    orderLabel: '۰۵',
    title: 'طراحی سایت آموزش آنلاین',
    categoryLabel: 'پلتفرم آموزشی و فروش دوره',
    summary:
      'بستر جامع فروش دوره‌های آموزشی با معرفی اساتید، پخش روان ویدئوها، پنل دانشجو و مدیریت ثبت‌نام‌ها.',
    image: '/assets/aistudio/file_00000000c49c8210886fedbdc3d129ac_e5e9831c.png',
    imageAlt:
      'نمونه‌کار طراحی سایت آموزش آنلاین ایرانویج با نمایش دوره‌های تخصصی، پنل دانشجو و ویدئو پلیر',
    accentColor: '#6366f1',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(99, 102, 241, 0.24) 0%, rgba(13, 13, 29, 0.94) 68%)',
    servicePath: '/services/online-education-website-design',
    consultationTopic: 'طراحی سایت آموزش آنلاین',
  },
  {
    id: 'tourism-travel',
    orderLabel: '۰۶',
    title: 'طراحی سایت گردشگری و مسافرتی',
    categoryLabel: 'آژانس مسافرتی و رزرو آنلاین تور',
    summary:
      'معرفی جذاب تورهای داخلی و خارجی، برنامه روزانه سفر، گالری تصاویر مقصدها و سیستم رزرو آنلاین تور.',
    image: '/assets/aistudio/file_00000000b3288210a6c42b7eb230d526_ecdcc77d.png',
    imageAlt:
      'نمونه‌کار طراحی سایت گردشگری و مسافرتی ایرانویج با معرفی تور اروپا، ترکیه، کیش و رزرو آنلاین',
    accentColor: '#a855f7',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(168, 85, 247, 0.22) 0%, rgba(12, 14, 28, 0.94) 68%)',
    servicePath: '/services/tourism-travel-website-design',
    consultationTopic: 'طراحی سایت گردشگری و مسافرتی',
  },
  {
    id: 'accessories-store',
    orderLabel: '۰۷',
    title: 'طراحی سایت فروشگاهی لوازم',
    categoryLabel: 'فروشگاه اینترنتی کالا و تجهیزات',
    summary:
      'فروشگاه اینترنتی پربازده با جست‌وجوی سریع، فیلتر قیمت و مشخصات فنی، درگاه پرداخت و مدیریت موجودی.',
    image: '/assets/aistudio/file_0000000032fc81f498600696bfc8f5f1_6df0efba.png',
    imageAlt:
      'نمونه‌کار طراحی سایت فروشگاهی لوازم ایرانویج با دسته‌بندی دیجیتال، صوتی، خانگی و سبد خرید',
    accentColor: '#c084fc',
    surfaceTint:
      'radial-gradient(circle at 50% 15%, rgba(192, 132, 252, 0.24) 0%, rgba(17, 12, 27, 0.94) 68%)',
    servicePath: '/services/accessories-store-website-design',
    consultationTopic: 'طراحی سایت فروشگاهی لوازم',
  },
];

export const NAV_LINKS = [
  { label: 'صفحه اصلی', href: '#hero' },
  { label: 'نمونه‌کارها و پروژه‌ها', href: '#website-types' },
  { label: 'مسیرها و پلن‌ها', href: '#pricing' },
  { label: 'خدمات ایرانویج', href: '#services' },
  { label: 'مشاوره و شروع پروژه', href: '#consultation' },
];
