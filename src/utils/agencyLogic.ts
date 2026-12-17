import { buildCloudinaryImageUrl } from '../lib/cloudinary';

export type SlidePlacement = 'center' | 'left' | 'right' | 'hidden';

export interface ConsultationFormInput {
  name: string;
  phone: string;
  plan: string;
  notes?: string;
}

export interface ServiceOrderInput {
  name: string;
  phone: string;
  businessName?: string;
  websiteType: string;
  budget?: string;
  notes?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    phone?: string;
  };
}

export const ORDER_BUDGET_OPTIONS = [
  '۱۰ تا ۲۰ میلیون تومان',
  '۲۰ تا ۴۰ میلیون تومان',
  '۴۰ تا ۷۰ میلیون تومان',
  'بیشتر از ۷۰ میلیون تومان',
  'نیاز به مشاوره و برآورد دقیق',
] as const;

export const ORDER_STATUS_META: Record<
  'new' | 'reviewing' | 'contacted' | 'completed',
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'سفارش جدید',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/45',
  },
  reviewing: {
    label: 'در حال بررسی',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
  },
  contacted: {
    label: 'تماس گرفته شد',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/45',
  },
  completed: {
    label: 'تکمیل شده',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
  },
};

export interface SupabaseOrderInsertPayload {
  customer_name: string;
  phone: string;
  website_type: string;
  description: string | null;
  source: 'main_website';
}

export interface PortfolioRow {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  cover_image: string | null;
  client_name?: string | null;
  sort_order?: number | null;
  is_published?: boolean | null;
}

export interface WebsiteTemplateRow {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  cover_image: string | null;
  demo_url?: string | null;
  tags?: string[] | null;
  sort_order?: number | null;
  is_active?: boolean | null;
}

export interface MappedShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  description: string;
  highlights: string[];
  demoUrl?: string;
}

export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function getSlidePlacement(
  slideIndex: number,
  activeIndex: number,
  totalSlides: number,
): SlidePlacement {
  if (totalSlides <= 0) return 'hidden';
  const normalizedActive = wrapIndex(activeIndex, totalSlides);
  const normalizedSlide = wrapIndex(slideIndex, totalSlides);

  if (normalizedSlide === normalizedActive) return 'center';
  if (totalSlides === 2) {
    return normalizedSlide === wrapIndex(normalizedActive + 1, totalSlides)
      ? 'left'
      : 'hidden';
  }

  const next = wrapIndex(normalizedActive + 1, totalSlides);
  const prev = wrapIndex(normalizedActive - 1, totalSlides);

  if (normalizedSlide === prev) return 'right';
  if (normalizedSlide === next) return 'left';
  return 'hidden';
}

export function normalizeIranianPhone(rawPhone: string): string {
  const persianDigits = '۰۱۲۳۴۵۶۷۸۹';
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';

  let out = rawPhone.trim();
  for (let i = 0; i < 10; i += 1) {
    out = out.replaceAll(persianDigits[i], String(i));
    out = out.replaceAll(arabicDigits[i], String(i));
  }
  return out.replace(/[\s\-().]/g, '');
}

export function validateConsultationForm(
  input: ConsultationFormInput,
): ValidationResult {
  const errors: ValidationResult['errors'] = {};
  const trimmedName = input.name.trim();
  const normalizedPhone = normalizeIranianPhone(input.phone);

  if (trimmedName.length < 2) {
    errors.name = 'نام و نام خانوادگی باید حداقل ۲ کاراکتر باشد.';
  }

  if (!/^(\+98|0)?9\d{9}$/.test(normalizedPhone)) {
    errors.phone = 'شماره موبایل معتبر وارد کنید (مثال: 09170029069).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateServiceOrderForm(
  input: ServiceOrderInput,
): ValidationResult {
  return validateConsultationForm({
    name: input.name,
    phone: input.phone,
    plan: input.websiteType,
    notes: input.notes,
  });
}

export function generateTrackingCode(nowMs = Date.now(), randomSuffix?: string): string {
  const timePart = nowMs.toString(36).toUpperCase().slice(-5);
  const randPart = (
    randomSuffix ?? Math.floor(100 + Math.random() * 900).toString()
  )
    .toUpperCase()
    .slice(0, 4);
  return `IRV-${timePart}-${randPart}`;
}

export function buildSupabaseOrderPayload(
  input: ConsultationFormInput & { businessName?: string; budget?: string },
): SupabaseOrderInsertPayload {
  const parts: string[] = [];
  if (input.businessName?.trim()) {
    parts.push(`کسب‌وکار: ${input.businessName.trim()}`);
  }
  if (input.budget?.trim()) {
    parts.push(`بودجه تقریبی: ${input.budget.trim()}`);
  }
  if (input.notes?.trim()) {
    parts.push(input.notes.trim());
  }
  const combinedDescription = parts.join(' | ');
  return {
    customer_name: input.name.trim(),
    phone: normalizeIranianPhone(input.phone),
    website_type: input.plan.trim() || 'سفارش طراحی سایت',
    description: combinedDescription.length > 0 ? combinedDescription : null,
    source: 'main_website',
  };
}

export function createSubmissionFingerprint(
  input: ConsultationFormInput,
): string {
  return [
    input.name.trim().toLowerCase(),
    normalizeIranianPhone(input.phone),
    input.plan.trim(),
    (input.notes ?? '').trim(),
  ].join('|');
}

export function isDuplicateSubmission(
  lastSubmit: { fingerprint: string; timestampMs: number } | null,
  currentFingerprint: string,
  nowMs: number,
  cooldownMs = 10000,
): boolean {
  if (!lastSubmit) return false;
  return (
    lastSubmit.fingerprint === currentFingerprint &&
    nowMs - lastSubmit.timestampMs < cooldownMs
  );
}

export function resolveSupabaseMediaUrl(
  rawPath: string | null | undefined,
  supabaseUrl: string,
  bucket = 'portfolio',
): string {
  if (!rawPath) return '';
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (trimmed.toLowerCase().startsWith('cloudinary:')) {
    return buildCloudinaryImageUrl(trimmed);
  }
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  const cleanBase = supabaseUrl.replace(/\/+$/, '');
  const cleanObjectPath = trimmed.replace(/^\/+/, '');
  if (cleanObjectPath.startsWith('storage/v1/object/public/')) {
    return `${cleanBase}/${cleanObjectPath}`;
  }
  return `${cleanBase}/storage/v1/object/public/${bucket}/${cleanObjectPath}`;
}

export function mapPortfolioRowToItem(
  row: PortfolioRow,
  supabaseUrl: string,
): MappedShowcaseItem {
  const category = row.category?.trim() || 'نمونه‌کار اختصاصی';
  const clientLabel = row.client_name?.trim();
  return {
    id: `portfolio-${row.id}`,
    title: row.title,
    subtitle: clientLabel ? `${category} · ${clientLabel}` : category,
    category,
    image: resolveSupabaseMediaUrl(row.cover_image, supabaseUrl, 'portfolio'),
    description:
      row.description?.trim() ||
      'طراحی و پیاده‌سازی اختصاصی با استانداردهای مدرن سرعت، رابط کاربری و سئو در Iranvij.',
    highlights: [
      'طراحی اختصاصی متناسب با هویت برند',
      'رابط کاربری سریع و کاملاً واکنش‌گرا',
      'بهینه‌سازی فنی و استاندارد سئو',
    ],
  };
}

export function mapTemplateRowToItem(
  row: WebsiteTemplateRow,
  supabaseUrl: string,
): MappedShowcaseItem {
  const category = row.category?.trim() || 'قالب طراحی سایت';
  const tags = Array.isArray(row.tags)
    ? row.tags.filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    : [];

  return {
    id: `template-${row.id}`,
    title: row.title,
    subtitle: category,
    category,
    image: resolveSupabaseMediaUrl(
      row.cover_image,
      supabaseUrl,
      'website-templates',
    ),
    description:
      row.description?.trim() ||
      'قالب آماده و حرفه‌ای با قابلیت شخصی‌سازی کامل متناسب با کسب‌وکار شما.',
    highlights:
      tags.length > 0
        ? tags.slice(0, 3)
        : [
            'طراحی مدرن و واکنش‌گرا',
            'سرعت بارگذاری بالا',
            'آماده شخصی‌سازی و راه‌اندازی سریع',
          ],
    demoUrl: row.demo_url?.trim() || undefined,
  };
}

export function isSupabaseNetworkError(message: string | null | undefined): boolean {
  if (!message) return false;
  const normalized = message.toLowerCase();
  return (
    normalized.includes('failed to fetch') ||
    normalized.includes('fetch failed') ||
    normalized.includes('enotfound') ||
    normalized.includes('err_name_not_resolved') ||
    normalized.includes('econnrefused') ||
    normalized.includes('network')
  );
}

export function pickClosestSlideIndex(
  cardCenters: number[],
  viewportCenter: number,
): number {
  if (cardCenters.length === 0) return 0;
  let bestIndex = 0;
  let minDistance = Math.abs(cardCenters[0] - viewportCenter);

  for (let i = 1; i < cardCenters.length; i += 1) {
    const dist = Math.abs(cardCenters[i] - viewportCenter);
    if (dist < minDistance) {
      minDistance = dist;
      bestIndex = i;
    }
  }
  return bestIndex;
}

