import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { Pool } from 'pg';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

export type AdminScope = 'all' | 'shorof' | 'nahwu';

export interface AdminActor {
  username: string;
  scope: AdminScope;
  displayName: string;
}

export interface StudentActor {
  studentId: string;
}

interface DefaultAdminSeed {
  username: string;
  password: string;
  scope: AdminScope;
  displayName: string;
}

export const ADMIN_SESSION_COOKIE = 'albarkah_admin_session';
export const STUDENT_SESSION_COOKIE = 'albarkah_student_session';

const ADMIN_SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const STUDENT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const SCRYPT_HEX_REGEX = /^[a-f0-9]{128}$/i;
const LEGACY_HASH_REGEX = /^v1_[a-f0-9]{16}$/i;

let warnedMissingSessionSecret = false;

export function normalizeDatabaseUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    const isLocalHost =
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '::1';
    if (!isLocalHost) {
      const currentMode = parsed.searchParams.get('sslmode');
      if (!currentMode || currentMode === 'require' || currentMode === 'prefer' || currentMode === 'verify-ca') {
        parsed.searchParams.set('sslmode', 'verify-full');
      }
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

export function hashAdminPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex');
}

export function verifyScryptPassword(password: string, salt: string, storedHash: string): boolean {
  if (!SCRYPT_HEX_REGEX.test(storedHash)) return false;
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(storedHash, 'hex');
  return actual.length === 64 && expected.length === 64 && timingSafeEqual(actual, expected);
}

export function legacyHashPassword(password: string): string {
  const input = `albarkah_shorof_2026:${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `v1_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

export function verifyLegacyPassword(password: string, storedHash: string): boolean {
  if (!LEGACY_HASH_REGEX.test(storedHash)) return false;
  const actual = Buffer.from(legacyHashPassword(password), 'utf8');
  const expected = Buffer.from(storedHash, 'utf8');
  return actual.length === expected.length && actual.length > 0 && timingSafeEqual(actual, expected);
}

export function normalizeAdminScope(
  rawScope?: string | null,
  username?: string | null
): AdminScope {
  if (rawScope === 'shorof' || rawScope === 'nahwu' || rawScope === 'all') {
    return rawScope;
  }
  const lower = (username || '').trim().toLowerCase();
  if (lower === 'adminsorof' || lower === 'adminshorof') return 'shorof';
  if (lower === 'adminnahwu') return 'nahwu';
  return 'all';
}

export function defaultDisplayNameForScope(scope: AdminScope): string {
  if (scope === 'shorof') return 'Admin Shorof KIAS Reguler';
  if (scope === 'nahwu') return 'Admin Nahwu KIAS Reguler';
  return 'Superadmin KIAS Reguler';
}

function getDefaultAdminSeeds(): DefaultAdminSeed[] {
  const seeds: DefaultAdminSeed[] = [];
  const superPwd = process.env.SUPERADMIN_PASSWORD;
  const shorofPwd = process.env.ADMIN_SHOROF_PASSWORD;
  const nahwuPwd = process.env.ADMIN_NAHWU_PASSWORD;
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

  if (superPwd || !isProd) {
    seeds.push({
      username: process.env.SUPERADMIN_USERNAME || 'superadmin',
      password: superPwd || 'albarkah2026',
      scope: 'all',
      displayName: 'Superadmin KIAS Reguler',
    });
  }
  if (shorofPwd || !isProd) {
    seeds.push({
      username: process.env.ADMIN_SHOROF_USERNAME || 'adminsorof',
      password: shorofPwd || 'albarkah2026',
      scope: 'shorof',
      displayName: 'Admin Shorof KIAS Reguler',
    });
  }
  if (nahwuPwd || !isProd) {
    seeds.push({
      username: process.env.ADMIN_NAHWU_USERNAME || 'adminnahwu',
      password: nahwuPwd || 'albarkah2026',
      scope: 'nahwu',
      displayName: 'Admin Nahwu KIAS Reguler',
    });
  }
  return seeds;
}

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) {
    return process.env.SESSION_SECRET;
  }
  const fallback =
    process.env.DATABASE_URL ||
    process.env.DATABASE_URL_POOLED ||
    process.env.POSTGRES_URL;
  if (fallback) {
    if (!warnedMissingSessionSecret) {
      warnedMissingSessionSecret = true;
      console.warn(
        '[security] SESSION_SECRET is not set. Set a dedicated random SESSION_SECRET env var in Vercel.'
      );
    }
    return createHmac('sha256', 'kias-reguler-session-key-derivation-v2')
      .update(fallback)
      .digest('hex');
  }
  const isProd = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
  if (isProd) {
    throw new Error('SESSION_SECRET is required in production.');
  }
  return 'dev-only-local-session-secret';
}

function passwordVersionTag(passwordHash: string): string {
  return createHmac('sha256', getSessionSecret())
    .update(`pwdv:${passwordHash}`)
    .digest('hex')
    .slice(0, 16);
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length && bufA.length > 0 && timingSafeEqual(bufA, bufB);
}

export function signAdminSession(
  username: string,
  scope: AdminScope = 'all',
  passwordHash: string,
  ttlMs = ADMIN_SESSION_TTL_MS
): string {
  const userB64 = Buffer.from(username, 'utf8').toString('base64url');
  const expMs = Date.now() + ttlMs;
  const pwdTag = passwordVersionTag(passwordHash);
  const payload = `adm.${userB64}.${scope}.${expMs}.${pwdTag}`;
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function signStudentSession(
  studentId: string,
  passwordHash: string,
  ttlMs = STUDENT_SESSION_TTL_MS
): string {
  const idB64 = Buffer.from(studentId, 'utf8').toString('base64url');
  const expMs = Date.now() + ttlMs;
  const pwdTag = passwordVersionTag(passwordHash);
  const payload = `stu.${idB64}.${expMs}.${pwdTag}`;
  const sig = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function parseCookies(req: VercelRequest): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const map: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        map[key] = decodeURIComponent(val);
      } catch {
        map[key] = val;
      }
    }
  }
  return map;
}

function isSecureRequest(req: VercelRequest): boolean {
  return (
    process.env.VERCEL === '1' ||
    req.headers['x-forwarded-proto'] === 'https'
  );
}

function appendSetCookie(res: VercelResponse, cookie: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookie]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookie]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookie]);
  }
}

export function setSessionCookie(
  req: VercelRequest,
  res: VercelResponse,
  name: string,
  value: string,
  maxAgeSeconds: number
): void {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  appendSetCookie(res, parts.join('; '));
}

export function clearSessionCookies(req: VercelRequest, res: VercelResponse): void {
  setSessionCookie(req, res, ADMIN_SESSION_COOKIE, '', 0);
  setSessionCookie(req, res, STUDENT_SESSION_COOKIE, '', 0);
}

// Simple per-instance sliding-window rate limiter to mitigate brute-force bursts
const rateLimitBuckets = new Map<string, number[]>();

export function checkRateLimit(
  req: VercelRequest,
  bucketPrefix: string,
  maxRequests = 25,
  windowMs = 5 * 60 * 1000
): boolean {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (
    Array.isArray(forwarded)
      ? forwarded[0]
      : typeof forwarded === 'string'
        ? forwarded.split(',')[0]
        : req.socket?.remoteAddress || 'unknown'
  ).trim();
  const key = `${bucketPrefix}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateLimitBuckets.get(key) || []).filter((t) => t > cutoff);
  if (timestamps.length >= maxRequests) {
    rateLimitBuckets.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitBuckets.set(key, timestamps);
  if (rateLimitBuckets.size > 1000) {
    for (const [k, list] of rateLimitBuckets.entries()) {
      if (list.every((t) => t <= cutoff)) rateLimitBuckets.delete(k);
    }
  }
  return true;
}

let adminTableReadyPromise: Promise<void> | null = null;

export function ensureAdminCredentialsTable(pool: Pool): Promise<void> {
  if (!adminTableReadyPromise) {
    adminTableReadyPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS superadmin_credentials (
          username TEXT PRIMARY KEY,
          password_hash TEXT NOT NULL,
          role_scope TEXT NOT NULL DEFAULT 'all',
          display_name TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        ALTER TABLE superadmin_credentials
        ADD COLUMN IF NOT EXISTS role_scope TEXT NOT NULL DEFAULT 'all'
      `);
      await pool.query(`
        ALTER TABLE superadmin_credentials
        ADD COLUMN IF NOT EXISTS display_name TEXT
      `);

      const { rows } = await pool.query(
        'SELECT username, role_scope, display_name FROM superadmin_credentials'
      );

      // Only seed default admin rows when no accounts exist yet so deleted/renamed admins are not silently recreated
      if (rows.length === 0) {
        for (const seed of getDefaultAdminSeeds()) {
          await pool.query(
            `
            INSERT INTO superadmin_credentials (username, password_hash, role_scope, display_name)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (username) DO NOTHING
            `,
            [seed.username, hashAdminPassword(seed.password, seed.username), seed.scope, seed.displayName]
          );
        }
      }

      const legacyDefaultNames = new Set([
        'Superadmin Al-Barkah',
        'Admin Sorof Al-Barkah',
        'Admin Shorof Al-Barkah',
        'Admin Nahwu Al-Barkah',
      ]);
      for (const row of rows) {
        const scope = normalizeAdminScope(row.role_scope, row.username);
        const needsNameMigration = !row.display_name || legacyDefaultNames.has(String(row.display_name));
        if (needsNameMigration || row.role_scope !== scope) {
          await pool.query(
            `
            UPDATE superadmin_credentials
            SET
              role_scope = $2,
              display_name = $3
            WHERE username = $1
            `,
            [
              row.username,
              scope,
              needsNameMigration ? defaultDisplayNameForScope(scope) : row.display_name,
            ]
          );
        }
      }
    })().catch((err) => {
      adminTableReadyPromise = null;
      throw err;
    });
  }
  return adminTableReadyPromise;
}

function extractAdminToken(req: VercelRequest): string {
  const auth = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim() || '';
  if (auth && auth.startsWith('adm.')) return auth;
  const cookies = parseCookies(req);
  if (cookies[ADMIN_SESSION_COOKIE]) return cookies[ADMIN_SESSION_COOKIE];
  return '';
}

function extractStudentToken(req: VercelRequest): string {
  const customHeader = req.headers['x-student-token'];
  if (typeof customHeader === 'string' && customHeader.startsWith('stu.')) {
    return customHeader.trim();
  }
  const auth = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim() || '';
  if (auth && auth.startsWith('stu.')) return auth;
  const cookies = parseCookies(req);
  if (cookies[STUDENT_SESSION_COOKIE]) return cookies[STUDENT_SESSION_COOKIE];
  return '';
}

export async function resolveAdminActor(
  req: VercelRequest,
  pool: Pool
): Promise<AdminActor | null> {
  await ensureAdminCredentialsTable(pool);
  const provided = extractAdminToken(req);
  if (!provided) return null;

  const parts = provided.split('.');
  if (parts.length !== 6 || parts[0] !== 'adm') return null;

  const [, userB64, tokenScope, expStr, pwdTag, sig] = parts;
  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || Date.now() >= expMs) return null;

  let username: string;
  try {
    username = Buffer.from(userB64, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  if (!username) return null;

  const { rows } = await pool.query(
    'SELECT username, password_hash, role_scope, display_name FROM superadmin_credentials WHERE username = $1 LIMIT 1',
    [username]
  );
  const row = rows[0];
  if (!row) return null;

  const dbScope = normalizeAdminScope(row.role_scope, username);
  if (tokenScope !== dbScope) return null;

  const expectedTag = passwordVersionTag(String(row.password_hash));
  if (!safeEqualString(pwdTag, expectedTag)) return null;

  const payload = `adm.${userB64}.${dbScope}.${expStr}.${expectedTag}`;
  const expectedSig = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  if (!safeEqualString(sig, expectedSig)) return null;

  return {
    username,
    scope: dbScope,
    displayName: String(row.display_name || defaultDisplayNameForScope(dbScope)),
  };
}

export async function resolveStudentActor(
  req: VercelRequest,
  pool: Pool
): Promise<StudentActor | null> {
  const provided = extractStudentToken(req);
  if (!provided) return null;

  const parts = provided.split('.');
  if (parts.length !== 5 || parts[0] !== 'stu') return null;

  const [, idB64, expStr, pwdTag, sig] = parts;
  const expMs = Number(expStr);
  if (!Number.isFinite(expMs) || Date.now() >= expMs) return null;

  let studentId: string;
  try {
    studentId = Buffer.from(idB64, 'base64url').toString('utf8');
  } catch {
    return null;
  }
  if (!studentId || studentId.length > 128) return null;

  const { rows } = await pool.query(
    'SELECT password_hash FROM student_credentials WHERE student_id = $1 LIMIT 1',
    [studentId]
  );
  const row = rows[0];
  if (!row) return null;

  const expectedTag = passwordVersionTag(String(row.password_hash));
  if (!safeEqualString(pwdTag, expectedTag)) return null;

  const payload = `stu.${idB64}.${expStr}.${expectedTag}`;
  const expectedSig = createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  if (!safeEqualString(sig, expectedSig)) return null;

  return { studentId };
}
