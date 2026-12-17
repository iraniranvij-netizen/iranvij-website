import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import {
  buildSupabaseOrderPayload,
  generateTrackingCode,
  mapPortfolioRowToItem,
  mapTemplateRowToItem,
  normalizeIranianPhone,
  validateConsultationForm,
  validateServiceOrderForm,
  type PortfolioRow,
  type WebsiteTemplateRow,
} from './src/utils/agencyLogic';
import {
  buildSeoMetadata,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
  normalizePathname,
  resolveServicePageByPath,
} from './src/utils/seoLogic';
import {
  insertOrderRecord,
  isValidOrderStatus,
  listOrders,
  markOrderSyncedToSupabase,
  updateOrderStatusById,
} from './server/ordersDb';
import {
  claimFirstRunAdminPasscode,
  createAdminSessionToken,
  getAdminAuthStatus,
  verifyAdminPasscode,
  verifyAdminSessionToken,
} from './server/adminAuth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL?.trim() ||
  'https://lggvvnqbxtiypcueydtp.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  'sb_publishable_EhaWYAbRC_zqowdRqG8nGQ_hRXuGGFi';

const serverSupabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

function getRequestOrigin(req: Request): string {
  const configuredAppUrl = process.env.APP_URL?.trim();
  if (configuredAppUrl) {
    return configuredAppUrl.replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string'
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.get('authorization');
  if (!verifyAdminSessionToken(authHeader)) {
    res.status(401).json({
      error: 'دسترسی غیرمجاز است. لطفاً ابتدا وارد پنل مدیریت شوید.',
    });
    return;
  }
  next();
}

async function trySyncSupabaseOrder(
  trackingCode: string,
  payload: ReturnType<typeof buildSupabaseOrderPayload>,
): Promise<boolean> {
  try {
    const { error } = await serverSupabase.from('orders').insert(payload);
    if (!error) {
      markOrderSyncedToSupabase(trackingCode);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Technical SEO endpoints (served cleanly before SPA middleware)
  app.get('/robots.txt', (req, res) => {
    const origin = getRequestOrigin(req);
    res
      .type('text/plain; charset=utf-8')
      .set('Cache-Control', 'public, max-age=3600')
      .send(generateRobotsTxt(origin));
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = getRequestOrigin(req);
    res
      .type('application/xml; charset=utf-8')
      .set('Cache-Control', 'public, max-age=3600')
      .send(generateSitemapXml(origin));
  });

  // Browser caching for optimized & local public assets
  app.use(
    '/assets/optimized',
    express.static(path.resolve(__dirname, 'public/assets/optimized'), {
      maxAge: '30d',
      immutable: true,
    }),
  );
  app.use(
    '/assets/aistudio',
    express.static(path.resolve(__dirname, 'public/assets/aistudio'), {
      maxAge: '30d',
    }),
  );

  app.get('/api/showcase', async (_req, res) => {
    try {
      const [portfolioRes, templatesRes] = await Promise.all([
        serverSupabase
          .from('portfolio')
          .select(
            'id, title, category, description, cover_image, client_name, sort_order, is_published',
          )
          .eq('is_published', true)
          .order('sort_order', { ascending: true }),
        serverSupabase
          .from('website_templates')
          .select(
            'id, title, category, description, cover_image, demo_url, tags, sort_order, is_active',
          )
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      const portfolioItems =
        !portfolioRes.error && Array.isArray(portfolioRes.data)
          ? (portfolioRes.data as PortfolioRow[])
              .filter((row) => Boolean(row?.title))
              .map((row) => mapPortfolioRowToItem(row, SUPABASE_URL))
          : [];

      const templateItems =
        !templatesRes.error && Array.isArray(templatesRes.data)
          ? (templatesRes.data as WebsiteTemplateRow[])
              .filter((row) => Boolean(row?.title))
              .map((row) => mapTemplateRowToItem(row, SUPABASE_URL))
          : [];

      res.json({
        items: [...portfolioItems, ...templateItems],
      });
    } catch {
      res.json({ items: [] });
    }
  });

  // Dedicated Service Order API (persisted in SQLite + synced to Supabase)
  app.post('/api/orders', async (req, res) => {
    const body = req.body as {
      name?: unknown;
      phone?: unknown;
      businessName?: unknown;
      websiteType?: unknown;
      budget?: unknown;
      notes?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const businessName =
      typeof body.businessName === 'string' ? body.businessName.trim() : '';
    const websiteType =
      typeof body.websiteType === 'string' ? body.websiteType.trim() : '';
    const budget = typeof body.budget === 'string' ? body.budget.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    const validation = validateServiceOrderForm({
      name,
      phone,
      businessName,
      websiteType: websiteType || 'سفارش طراحی سایت',
      budget,
      notes,
    });

    if (!validation.valid || !websiteType) {
      res.status(400).json({
        error:
          validation.errors.name ||
          validation.errors.phone ||
          (!websiteType ? 'نوع سایت مشخص نشده است.' : undefined) ||
          'لطفاً فیلدهای الزامی فرم را به‌درستی تکمیل کنید.',
      });
      return;
    }

    const trackingCode = generateTrackingCode();
    try {
      const created = insertOrderRecord({
        trackingCode,
        customerName: name,
        phone: normalizeIranianPhone(phone),
        businessName: businessName || null,
        websiteType,
        budget: budget || null,
        description: notes || null,
        source: 'service_page',
      });

      const supabasePayload = buildSupabaseOrderPayload({
        name,
        phone,
        plan: websiteType,
        businessName,
        budget,
        notes,
      });
      const synced = await trySyncSupabaseOrder(trackingCode, supabasePayload);

      res.status(201).json({
        success: true,
        trackingCode: created.trackingCode,
        order: { ...created, syncedToSupabase: synced },
      });
    } catch (err) {
      console.error('SQLite order insert failed:', err);
      res.status(500).json({
        error: 'ذخیره سفارش در دیتابیس با خطا مواجه شد. لطفاً دوباره تلاش کنید.',
      });
    }
  });

  // Consultation modal API (persists to SQLite orders DB + syncs to Supabase)
  app.post('/api/consultation', async (req, res) => {
    const body = req.body as {
      name?: unknown;
      phone?: unknown;
      plan?: unknown;
      notes?: unknown;
    };

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const plan =
      typeof body.plan === 'string' && body.plan.trim()
        ? body.plan.trim()
        : 'مشاوره رایگان';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

    const validation = validateConsultationForm({
      name,
      phone,
      plan,
      notes,
    });

    if (!validation.valid) {
      res.status(400).json({
        error:
          validation.errors.name ||
          validation.errors.phone ||
          'لطفاً اطلاعات فرم را به‌درستی تکمیل کنید.',
      });
      return;
    }

    const trackingCode = generateTrackingCode();
    try {
      const created = insertOrderRecord({
        trackingCode,
        customerName: name,
        phone: normalizeIranianPhone(phone),
        businessName: null,
        websiteType: plan,
        budget: null,
        description: notes || null,
        source: 'main_website',
      });

      const supabasePayload = buildSupabaseOrderPayload({
        name,
        phone,
        plan,
        notes,
      });
      const synced = await trySyncSupabaseOrder(trackingCode, supabasePayload);

      res.json({
        success: true,
        requestId: created.trackingCode,
        trackingCode: created.trackingCode,
        syncedToSupabase: synced,
        receivedAt: created.createdAt,
      });
    } catch (err) {
      console.error('SQLite consultation insert failed:', err);
      res.status(500).json({
        error:
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.',
      });
    }
  });

  // Admin authentication & order management routes
  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminAuthStatus());
  });

  app.post('/api/admin/setup', (req, res) => {
    const { passcode } = (req.body ?? {}) as { passcode?: unknown };
    if (typeof passcode !== 'string') {
      res.status(400).json({ error: 'رمز عبور نامعتبر است.' });
      return;
    }

    const result = claimFirstRunAdminPasscode(passcode);
    if (!result.ok) {
      res.status(result.error?.includes('قبلاً') ? 409 : 400).json({
        error: result.error,
      });
      return;
    }

    const token = createAdminSessionToken();
    res.status(201).json({ success: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    const { passcode } = (req.body ?? {}) as { passcode?: unknown };
    if (typeof passcode !== 'string' || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'رمز عبور اشتباه است.' });
      return;
    }

    const token = createAdminSessionToken();
    res.json({ success: true, token });
  });

  app.get('/api/admin/orders', requireAdminAuth, (req, res) => {
    const status =
      typeof req.query.status === 'string' ? req.query.status : 'all';
    const search = typeof req.query.q === 'string' ? req.query.q : '';
    const orders = listOrders({ status, search });
    res.json({ orders });
  });

  app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = (req.body ?? {}) as { status?: unknown };

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({ error: 'شناسه سفارش نامعتبر است.' });
      return;
    }
    if (typeof status !== 'string' || !isValidOrderStatus(status)) {
      res.status(400).json({ error: 'وضعیت سفارش نامعتبر است.' });
      return;
    }

    const updated = updateOrderStatusById(orderId, status);
    if (!updated) {
      res.status(404).json({ error: 'سفارش مورد نظر پیدا نشد.' });
      return;
    }
    res.json({ success: true, order: updated });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const cleanPath = normalizePathname(req.path);
        const aliasedService = resolveServicePageByPath(cleanPath);
        if (aliasedService && aliasedService.path !== cleanPath) {
          res.redirect(301, aliasedService.path);
          return;
        }
        const template = fs.readFileSync(
          path.resolve(__dirname, 'index.html'),
          'utf8',
        );
        const origin = getRequestOrigin(req);
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          template,
        );
        const html = injectSeoIntoHtml(transformed, req.originalUrl, origin);
        const meta = buildSeoMetadata(req.originalUrl, origin);
        res
          .status(meta.isNotFound ? 404 : 200)
          .type('text/html; charset=utf-8')
          .send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
      }),
    );
    app.use(express.static(distDir, { maxAge: '1h', index: false }));

    app.get('*', (req, res) => {
      const cleanPath = normalizePathname(req.path);
      const aliasedService = resolveServicePageByPath(cleanPath);
      if (aliasedService && aliasedService.path !== cleanPath) {
        res.redirect(301, aliasedService.path);
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexFile)) {
        res.status(404).send('Build output not found.');
        return;
      }
      const origin = getRequestOrigin(req);
      const rawHtml = fs.readFileSync(indexFile, 'utf8');
      const html = injectSeoIntoHtml(rawHtml, req.originalUrl, origin);
      const meta = buildSeoMetadata(req.originalUrl, origin);
      res
        .status(meta.isNotFound ? 404 : 200)
        .type('text/html; charset=utf-8')
        .set('Cache-Control', 'public, max-age=300')
        .send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Iranvij server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
