import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type OrderStatus = 'new' | 'reviewing' | 'contacted' | 'completed';

export interface StoredOrderRecord {
  id: number;
  trackingCode: string;
  customerName: string;
  phone: string;
  businessName: string | null;
  websiteType: string;
  budget: string | null;
  description: string | null;
  source: string;
  status: OrderStatus;
  syncedToSupabase: boolean;
  createdAt: string;
}

export interface CreateOrderInput {
  trackingCode: string;
  customerName: string;
  phone: string;
  businessName?: string | null;
  websiteType: string;
  budget?: string | null;
  description?: string | null;
  source?: string;
}

const DATA_DIR = path.resolve(__dirname, '..', '.data');
const DB_FILE = path.join(DATA_DIR, 'iranvij.db');

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new DatabaseSync(DB_FILE);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_code TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      business_name TEXT,
      website_type TEXT NOT NULL,
      budget TEXT,
      description TEXT,
      source TEXT NOT NULL DEFAULT 'service_page',
      status TEXT NOT NULL DEFAULT 'new',
      synced_to_supabase INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

    CREATE TABLE IF NOT EXISTS admin_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return dbInstance;
}

interface RawOrderRow {
  id: number;
  tracking_code: string;
  customer_name: string;
  phone: string;
  business_name: string | null;
  website_type: string;
  budget: string | null;
  description: string | null;
  source: string;
  status: string;
  synced_to_supabase: number;
  created_at: string;
}

const VALID_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'new',
  'reviewing',
  'contacted',
  'completed',
]);

export function isValidOrderStatus(status: string): status is OrderStatus {
  return VALID_STATUSES.has(status as OrderStatus);
}

function mapRawRow(row: RawOrderRow): StoredOrderRecord {
  return {
    id: row.id,
    trackingCode: row.tracking_code,
    customerName: row.customer_name,
    phone: row.phone,
    businessName: row.business_name,
    websiteType: row.website_type,
    budget: row.budget,
    description: row.description,
    source: row.source,
    status: isValidOrderStatus(row.status) ? row.status : 'new',
    syncedToSupabase: Boolean(row.synced_to_supabase),
    createdAt: row.created_at,
  };
}

export function insertOrderRecord(input: CreateOrderInput): StoredOrderRecord {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO orders (
      tracking_code,
      customer_name,
      phone,
      business_name,
      website_type,
      budget,
      description,
      source,
      status,
      synced_to_supabase,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', 0, ?)
  `);

  const info = stmt.run(
    input.trackingCode,
    input.customerName,
    input.phone,
    input.businessName || null,
    input.websiteType,
    input.budget || null,
    input.description || null,
    input.source || 'service_page',
    createdAt,
  );

  const inserted = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(Number(info.lastInsertRowid)) as unknown as RawOrderRow;

  return mapRawRow(inserted);
}

export function markOrderSyncedToSupabase(trackingCode: string): void {
  const db = getDb();
  db.prepare(
    'UPDATE orders SET synced_to_supabase = 1 WHERE tracking_code = ?',
  ).run(trackingCode);
}

export function listOrders(options?: {
  status?: string;
  search?: string;
}): StoredOrderRecord[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: Array<string> = [];

  if (options?.status && options.status !== 'all' && isValidOrderStatus(options.status)) {
    conditions.push('status = ?');
    params.push(options.status);
  }

  if (options?.search && options.search.trim().length > 0) {
    const term = `%${options.search.trim()}%`;
    conditions.push(
      '(tracking_code LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR business_name LIKE ? OR website_type LIKE ?)',
    );
    params.push(term, term, term, term, term);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const query = `SELECT * FROM orders ${whereClause} ORDER BY id DESC LIMIT 250`;
  const rows = db.prepare(query).all(...params) as unknown as RawOrderRow[];
  return rows.map(mapRawRow);
}

export function updateOrderStatusById(
  id: number,
  status: OrderStatus,
): StoredOrderRecord | null {
  const db = getDb();
  if (!Number.isInteger(id) || id <= 0) return null;
  if (!isValidOrderStatus(status)) return null;

  const info = db
    .prepare('UPDATE orders SET status = ? WHERE id = ?')
    .run(status, id);
  if (info.changes === 0) return null;

  const row = db
    .prepare('SELECT * FROM orders WHERE id = ?')
    .get(id) as unknown as RawOrderRow | undefined;
  return row ? mapRawRow(row) : null;
}

export function deleteOrderById(id: number): boolean {
  const db = getDb();
  if (!Number.isInteger(id) || id <= 0) return false;
  const info = db.prepare('DELETE FROM orders WHERE id = ?').run(id);
  return info.changes > 0;
}

export function getAdminSetting(key: string): string | null {
  const db = getDb();
  const row = db
    .prepare('SELECT value FROM admin_settings WHERE key = ?')
    .get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setAdminSettingIfAbsent(key: string, value: string): boolean {
  const db = getDb();
  const info = db
    .prepare(
      'INSERT OR IGNORE INTO admin_settings (key, value, updated_at) VALUES (?, ?, ?)',
    )
    .run(key, value, new Date().toISOString());
  return info.changes > 0;
}
