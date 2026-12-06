import 'dotenv/config';
import express, { type Request } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import {
  buildSupabaseOrderPayload,
  isSupabaseNetworkError,
  mapPortfolioRowToItem,
  mapTemplateRowToItem,
  validateConsultationForm,
  type PortfolioRow,
  type WebsiteTemplateRow,
} from './src/utils/agencyLogic';
import {
  buildSeoMetadata,
  generateRobotsTxt,
  generateSitemapXml,
  injectSeoIntoHtml,
} from './src/utils/seoLogic';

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

const BACKUP_DIR = path.resolve(__dirname, '.data');
const BACKUP_ORDERS_FILE = path.join(BACKUP_DIR, 'consultations-backup.json');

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

function saveConsultationBackup(record: Record<string, unknown>) {
  try {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    let existing: unknown[] = [];
    if (fs.existsSync(BACKUP_ORDERS_FILE)) {
      const raw = fs.readFileSync(BACKUP_ORDERS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    }
    existing.push(record);
    fs.writeFileSync(
      BACKUP_ORDERS_FILE,
      JSON.stringify(existing, null, 2),
      'utf8',
    );
  } catch (err) {
    console.warn('Could not write local consultation backup:', err);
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

  app.post('/api/consultation', async (req, res) => {
    const { name, phone, plan, notes } = req.body as {
      name?: string;
      phone?: string;
      plan?: string;
      notes?: string;
    };

    const validation = validateConsultationForm({
      name: typeof name === 'string' ? name : '',
      phone: typeof phone === 'string' ? phone : '',
      plan: typeof plan === 'string' ? plan : 'مشاوره رایگان',
      notes: typeof notes === 'string' ? notes : '',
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

    const payload = buildSupabaseOrderPayload({
      name: name ?? '',
      phone: phone ?? '',
      plan: typeof plan === 'string' ? plan : 'مشاوره رایگان',
      notes: typeof notes === 'string' ? notes : '',
    });
    const trackingCode = `IRV-${Date.now().toString(36).toUpperCase()}`;

    try {
      const { error } = await serverSupabase.from('orders').insert(payload);

      if (!error) {
        res.json({
          success: true,
          requestId: trackingCode,
          trackingCode,
          syncedToSupabase: true,
          receivedAt: new Date().toISOString(),
        });
        return;
      }

      if (isSupabaseNetworkError(error.message)) {
        saveConsultationBackup({
          ...payload,
          trackingCode,
          receivedAt: new Date().toISOString(),
        });
        res.json({
          success: true,
          requestId: trackingCode,
          trackingCode,
          syncedToSupabase: false,
          storedLocally: true,
          receivedAt: new Date().toISOString(),
        });
        return;
      }

      console.warn('Supabase order insert rejected:', error.code, error.message);
      res.status(502).json({
        error:
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (isSupabaseNetworkError(message)) {
        saveConsultationBackup({
          ...payload,
          trackingCode,
          receivedAt: new Date().toISOString(),
        });
        res.json({
          success: true,
          requestId: trackingCode,
          trackingCode,
          syncedToSupabase: false,
          storedLocally: true,
          receivedAt: new Date().toISOString(),
        });
        return;
      }

      res.status(500).json({
        error:
          'ثبت سفارش در سرور با خطا مواجه شد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید.',
      });
    }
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
