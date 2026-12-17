import crypto from 'crypto';
import { getAdminSetting, setAdminSettingIfAbsent } from './ordersDb';

const ADMIN_PASSCODE_SETTING_KEY = 'admin_passcode_hash';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const FALLBACK_SESSION_SECRET = crypto.randomBytes(32);

function getSessionSecret(): Buffer {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return FALLBACK_SESSION_SECRET;
}

export type AdminAuthMode = 'env' | 'claimed' | 'unclaimed';

export function getAdminAuthStatus(): { mode: AdminAuthMode } {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return { mode: 'env' };
  }
  const claimedHash = getAdminSetting(ADMIN_PASSCODE_SETTING_KEY);
  if (claimedHash) {
    return { mode: 'claimed' };
  }
  return { mode: 'unclaimed' };
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':');
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function claimFirstRunAdminPasscode(passcode: string): {
  ok: boolean;
  error?: string;
} {
  const clean = passcode.trim();
  if (clean.length < 6) {
    return {
      ok: false,
      error: 'رمز عبور مدیر باید حداقل ۶ کاراکتر باشد.',
    };
  }

  const { mode } = getAdminAuthStatus();
  if (mode !== 'unclaimed') {
    return {
      ok: false,
      error: 'رمز عبور مدیر قبلاً تنظیم شده است.',
    };
  }

  const hashed = hashPasswordScrypt(clean);
  const inserted = setAdminSettingIfAbsent(ADMIN_PASSCODE_SETTING_KEY, hashed);
  if (!inserted) {
    return {
      ok: false,
      error: 'رمز عبور مدیر قبلاً تنظیم شده است.',
    };
  }

  return { ok: true };
}

export function verifyAdminPasscode(passcode: string): boolean {
  const clean = passcode.trim();
  if (!clean) return false;

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode && envPasscode.length > 0) {
    return safeEqualStrings(clean, envPasscode);
  }

  const storedHash = getAdminSetting(ADMIN_PASSCODE_SETTING_KEY);
  if (!storedHash) return false;
  return verifyScryptHash(clean, storedHash);
}

export function createAdminSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    }),
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payload)
    .digest('base64url');

  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(payloadB64)
    .digest('base64url');

  if (!safeEqualStrings(sigB64, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8'),
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}
