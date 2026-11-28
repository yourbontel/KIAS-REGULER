import type { VercelRequest } from '@vercel/node';
import type { Pool } from 'pg';
import { createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

export type AdminScope = 'all' | 'shorof' | 'nahwu';

export interface AdminActor {
  username: string;
  scope: AdminScope;
  displayName: string;
}

interface DefaultAdminSeed {
  username: string;
  password: string;
  scope: AdminScope;
  displayName: string;
}

export function hashAdminPassword(password: string, username: string): string {
  if (/^v1_[a-f0-9]{16}$/i.test(password)) return password;
  return scryptSync(password, username, 64).toString('hex');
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
  if (scope === 'shorof') return 'Admin Sorof Al-Barkah';
  if (scope === 'nahwu') return 'Admin Nahwu Al-Barkah';
  return 'Superadmin Al-Barkah';
}

function getDefaultAdminSeeds(): DefaultAdminSeed[] {
  return [
    {
      username: process.env.SUPERADMIN_USERNAME || 'superadmin',
      password: process.env.SUPERADMIN_PASSWORD || 'albarkah2026',
      scope: 'all',
      displayName: 'Superadmin Al-Barkah',
    },
    {
      username: process.env.ADMIN_SHOROF_USERNAME || 'adminsorof',
      password: process.env.ADMIN_SHOROF_PASSWORD || 'albarkah2026',
      scope: 'shorof',
      displayName: 'Admin Sorof Al-Barkah',
    },
    {
      username: process.env.ADMIN_NAHWU_USERNAME || 'adminnahwu',
      password: process.env.ADMIN_NAHWU_PASSWORD || 'albarkah2026',
      scope: 'nahwu',
      displayName: 'Admin Nahwu Al-Barkah',
    },
  ];
}

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || process.env.DATABASE_URL || 'local-session-key';
}

export function signAdminSession(username: string, scope: AdminScope = 'all'): string {
  const sig = createHmac('sha256', getSessionSecret())
    .update(`${username}:${scope}`)
    .digest('hex');
  return `${username}.${sig}`;
}

function signLegacyAdminSession(username: string): string {
  return createHmac('sha256', getSessionSecret()).update(username).digest('hex');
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
      const hasSuperadminRow = rows.some(
        (row) => normalizeAdminScope(row.role_scope, row.username) === 'all'
      );

      for (const seed of getDefaultAdminSeeds()) {
        // Keep any custom superadmin account untouched when a role_scope='all' row already exists
        if (seed.scope === 'all' && hasSuperadminRow) {
          continue;
        }
        await pool.query(
          `
          INSERT INTO superadmin_credentials (username, password_hash, role_scope, display_name)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (username) DO NOTHING
          `,
          [seed.username, hashAdminPassword(seed.password, seed.username), seed.scope, seed.displayName]
        );
      }

      // Backfill display_name on older rows without touching password hashes
      for (const row of rows) {
        const scope = normalizeAdminScope(row.role_scope, row.username);
        if (!row.display_name || row.role_scope !== scope) {
          await pool.query(
            `
            UPDATE superadmin_credentials
            SET
              role_scope = $2,
              display_name = COALESCE(display_name, $3)
            WHERE username = $1
            `,
            [row.username, scope, defaultDisplayNameForScope(scope)]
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

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function resolveAdminActor(
  req: VercelRequest,
  pool: Pool
): Promise<AdminActor | null> {
  await ensureAdminCredentialsTable(pool);
  const provided = req.headers.authorization?.replace(/^Bearer\s+/i, '').trim() || '';
  if (!provided) return null;

  const { rows } = await pool.query(
    'SELECT username, role_scope, display_name FROM superadmin_credentials'
  );

  for (const row of rows) {
    const username = String(row.username);
    const scope = normalizeAdminScope(row.role_scope, username);
    const expectedToken = signAdminSession(username, scope);
    if (safeEqualString(provided, expectedToken)) {
      return {
        username,
        scope,
        displayName: String(row.display_name || defaultDisplayNameForScope(scope)),
      };
    }
    if (scope === 'all' && safeEqualString(provided, signLegacyAdminSession(username))) {
      return {
        username,
        scope,
        displayName: String(row.display_name || defaultDisplayNameForScope(scope)),
      };
    }
  }

  return null;
}
