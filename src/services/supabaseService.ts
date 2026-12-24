import {
  buildSupabaseOrderPayload,
  generateTrackingCode,
  mapPortfolioRowToItem,
  mapTemplateRowToItem,
  type ConsultationFormInput,
  type MappedShowcaseItem,
  type PortfolioRow,
  type ServiceOrderInput,
  type WebsiteTemplateRow,
} from '../utils/agencyLogic';
import { fetchWithTimeout } from '../utils/network';

export interface OrderSubmissionResult {
  success: boolean;
  trackingCode?: string;
  error?: string;
}

async function getFallbackSupabaseClient() {
  return import('../lib/supabase');
}

export async function submitServiceOrder(
  input: ServiceOrderInput,
): Promise<OrderSubmissionResult> {
  try {
    const res = await fetchWithTimeout(
      '/api/orders',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      },
      8_000,
    );

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as {
        success?: boolean;
        trackingCode?: string;
        error?: string;
      };

      if (res.ok && data.success && data.trackingCode) {
        return {
          success: true,
          trackingCode: data.trackingCode,
        };
      }

      return {
        success: false,
        error:
          data.error ||
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
      };
    }
  } catch {
    // Fall through to direct Supabase client when Express backend is unavailable (e.g. GitHub Pages)
  }

  const payload = buildSupabaseOrderPayload({
    name: input.name,
    phone: input.phone,
    plan: input.websiteType,
    businessName: input.businessName,
    notes: input.notes,
  });

  try {
    const { supabase } = await getFallbackSupabaseClient();
    const { error } = await supabase.from('orders').insert(payload);

    if (error) {
      return {
        success: false,
        error:
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با شماره 09170029069 تماس بگیرید.',
      };
    }

    return {
      success: true,
      trackingCode: generateTrackingCode(),
    };
  } catch {
    return {
      success: false,
      error:
        'ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت را بررسی کرده یا با شماره 09170029069 تماس بگیرید.',
    };
  }
}

export async function submitOrderToSupabase(
  input: ConsultationFormInput,
): Promise<OrderSubmissionResult> {
  // Primary path: same-origin Express backend forwards to SQLite orders DB + Supabase
  try {
    const res = await fetchWithTimeout(
      '/api/consultation',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      },
      8_000,
    );

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = (await res.json()) as {
        success?: boolean;
        trackingCode?: string;
        requestId?: string;
        error?: string;
      };
      if (res.ok && data.success) {
        return {
          success: true,
          trackingCode:
            data.trackingCode ||
            data.requestId ||
            generateTrackingCode(),
        };
      }
      return {
        success: false,
        error:
          data.error ||
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.',
      };
    }
  } catch {
    // Fall through to direct Supabase client if backend route is unavailable (e.g. static hosting)
  }

  const payload = buildSupabaseOrderPayload(input);
  try {
    const { supabase } = await getFallbackSupabaseClient();
    const { error } = await supabase.from('orders').insert(payload);

    if (error) {
      return {
        success: false,
        error:
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.',
      };
    }

    return {
      success: true,
      trackingCode: generateTrackingCode(),
    };
  } catch {
    return {
      success: false,
      error:
        'ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید یا با شماره 09170029069 تماس بگیرید.',
    };
  }
}

export async function fetchPublishedPortfolio(): Promise<MappedShowcaseItem[]> {
  try {
    const { supabase, SUPABASE_URL } = await getFallbackSupabaseClient();
    const { data, error } = await supabase
      .from('portfolio')
      .select(
        'id, title, category, description, cover_image, client_name, sort_order, is_published',
      )
      .eq('is_published', true)
      .order('sort_order', { ascending: true });

    if (error || !Array.isArray(data)) {
      return [];
    }

    return (data as PortfolioRow[])
      .filter((row) => Boolean(row?.title))
      .map((row) => mapPortfolioRowToItem(row, SUPABASE_URL));
  } catch {
    return [];
  }
}

export async function fetchActiveTemplates(): Promise<MappedShowcaseItem[]> {
  try {
    const { supabase, SUPABASE_URL } = await getFallbackSupabaseClient();
    const { data, error } = await supabase
      .from('website_templates')
      .select(
        'id, title, category, description, cover_image, demo_url, tags, sort_order, is_active',
      )
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !Array.isArray(data)) {
      return [];
    }

    return (data as WebsiteTemplateRow[])
      .filter((row) => Boolean(row?.title))
      .map((row) => mapTemplateRowToItem(row, SUPABASE_URL));
  } catch {
    return [];
  }
}

export async function fetchShowcaseItems(): Promise<MappedShowcaseItem[]> {
  try {
    const res = await fetchWithTimeout('/api/showcase', {}, 6_000);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { items?: MappedShowcaseItem[] };
      if (Array.isArray(data.items)) {
        return data.items;
      }
    }
  } catch {
    // Fall back to direct browser Supabase query when backend route is not mounted
  }

  const [portfolioItems, templateItems] = await Promise.all([
    fetchPublishedPortfolio(),
    fetchActiveTemplates(),
  ]);

  if (portfolioItems.length > 0 && templateItems.length > 0) {
    return [...portfolioItems, ...templateItems];
  }
  if (portfolioItems.length > 0) {
    return portfolioItems;
  }
  if (templateItems.length > 0) {
    return templateItems;
  }
  return [];
}
