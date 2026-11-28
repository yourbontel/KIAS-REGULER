import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Pool } from 'pg';
import { scryptSync, timingSafeEqual } from 'node:crypto';
import {
  defaultDisplayNameForScope,
  ensureAdminCredentialsTable,
  hashAdminPassword,
  normalizeAdminScope,
  resolveAdminActor,
  signAdminSession,
} from './_adminAuth.js';

const databaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
  max: 1,
});

pool.on('error', (err) => {
  console.error('PostgreSQL idle client error (student-auth):', err.message);
});

const legacyHashPassword = (password: string) => {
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
  const candidate = `v1_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
  return candidate;
};

const ensureTable = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS student_credentials (
      student_id TEXT PRIMARY KEY,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

function verifyAdminPassword(password: string, username: string, storedHash: string): boolean {
  const actual = Buffer.from(hashAdminPassword(password, username), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (!databaseUrl) {
    console.error('Database connection is not configured. Set DATABASE_URL_POOLED or DATABASE_URL in Vercel.');
    return res.status(503).json({
      error: 'Database belum dikonfigurasi di deployment. Tambahkan DATABASE_URL_POOLED atau DATABASE_URL di Vercel Project Settings.',
    });
  }

  if (req.method === 'POST' && (req.query?.action === 'admin-login' || req.body?.action === 'admin-login')) {
    try {
      await ensureTable();
      await ensureAdminCredentialsTable(pool);
      const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
      const password = req.body?.password;
      if (!rawUsername || typeof password !== 'string') {
        return res.status(401).json({ error: 'Username atau password admin salah.' });
      }

      const { rows } = await pool.query(
        'SELECT username, password_hash, role_scope, display_name FROM superadmin_credentials WHERE LOWER(username) = LOWER($1) LIMIT 1',
        [rawUsername]
      );
      const adminRow = rows[0];
      if (!adminRow) {
        return res.status(401).json({ error: 'Username admin tidak ditemukan.' });
      }

      const username = String(adminRow.username);
      if (!verifyAdminPassword(password, username, String(adminRow.password_hash))) {
        return res.status(401).json({ error: 'Username atau password admin salah.' });
      }

      const scope = normalizeAdminScope(adminRow.role_scope, username);
      const displayName = String(adminRow.display_name || defaultDisplayNameForScope(scope));
      return res.status(200).json({
        ok: true,
        token: signAdminSession(username, scope),
        admin: {
          username,
          displayName,
          scope,
        },
      });
    } catch (error) {
      console.error('Admin authentication failed', error);
      return res.status(500).json({ error: 'Layanan akun sedang bermasalah. Silakan coba lagi.' });
    }
  }

  if (req.method === 'GET') {
    try {
      await ensureTable();
      if (req.query.action === 'login') {
        const studentId = req.query.studentId;
        if (typeof studentId !== 'string' || !studentId) return res.status(400).json({ error: 'Data siswa tidak valid.' });
        const { rows } = await pool.query('SELECT 1 FROM student_credentials WHERE student_id = $1', [studentId]);
        return res.status(200).json({ hasPassword: Boolean(rows[0]) });
      }
      if (req.query.action === 'admin') {
        await ensureAdminCredentialsTable(pool);
        const { rows } = await pool.query(
          'SELECT username, role_scope, display_name FROM superadmin_credentials ORDER BY username ASC'
        );
        const admins = rows.map((row) => {
          const scope = normalizeAdminScope(row.role_scope, row.username);
          return {
            username: String(row.username),
            scope,
            displayName: String(row.display_name || defaultDisplayNameForScope(scope)),
          };
        });
        const primary = admins.find((a) => a.scope === 'all') || admins[0];
        return res.status(200).json({
          username: primary?.username || process.env.SUPERADMIN_USERNAME || 'superadmin',
          admins,
        });
      }
      const { rows } = await pool.query('SELECT student_id FROM student_credentials');
      return res.status(200).json({ activeStudentIds: rows.map((row) => row.student_id) });
    } catch (error) {
      console.error('Failed to load student credentials', error);
      return res.status(500).json({ error: 'Gagal memuat status akun siswa.' });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Metode tidak didukung.' });
  }

  const { action, studentId, password, newPassword } = req.body ?? {};
  if (action === 'import-legacy') {
    try {
      const actor = await resolveAdminActor(req, pool);
      if (!actor) {
        return res.status(401).json({ error: 'Sesi admin tidak valid.' });
      }
      const hashes = req.body.passwordHashes;
      if (!hashes || typeof hashes !== 'object' || Array.isArray(hashes)) return res.status(400).json({ error: 'Data migrasi tidak valid.' });
      for (const [id, legacyHash] of Object.entries(hashes)) {
        if (typeof legacyHash !== 'string' || !/^v1_[a-f0-9]{16}$/i.test(legacyHash) || id.length > 128) continue;
        await pool.query('INSERT INTO student_credentials (student_id, password_hash) VALUES ($1, $2) ON CONFLICT (student_id) DO NOTHING', [id, legacyHash]);
      }
      return res.status(200).json({ ok: true });
    } catch (error) {
      console.error('Legacy credential import failed', error);
      return res.status(500).json({ error: 'Migrasi akun lama gagal.' });
    }
  }

  if (typeof studentId !== 'string' || !studentId || studentId.length > 128) {
    return res.status(400).json({ error: 'Data siswa tidak valid.' });
  }

  try {
    await ensureTable();
    if (action === 'register') {
      if (typeof newPassword !== 'string' || newPassword.length < 4 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Password minimal 4 karakter.' });
      }
      const legacyHash = legacyHashPassword(newPassword);
      const result = await pool.query(
        'INSERT INTO student_credentials (student_id, password_hash) VALUES ($1, $2) ON CONFLICT (student_id) DO NOTHING RETURNING student_id',
        [studentId, legacyHash]
      );
      if (result.rowCount === 0) {
        return res.status(409).json({ error: 'Siswa ini sudah memiliki password. Silakan login menggunakan password Anda.' });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'login') {
      if (typeof password !== 'string') return res.status(400).json({ error: 'Masukkan password Anda.' });
      await ensureAdminCredentialsTable(pool);
      const { rows: adminRows } = await pool.query(
        'SELECT username, password_hash FROM superadmin_credentials WHERE LOWER(username) = LOWER($1) LIMIT 1',
        [studentId]
      );
      const admin = adminRows[0];
      if (admin) {
        if (!verifyAdminPassword(password, String(admin.username), String(admin.password_hash))) {
          return res.status(401).json({ error: 'Password admin salah.' });
        }
        return res.status(200).json({ ok: true });
      }
      const { rows } = await pool.query(
        'SELECT password_hash FROM student_credentials WHERE student_id = $1',
        [studentId]
      );
      if (!rows[0]) return res.status(404).json({ error: 'Akun belum memiliki password. Silakan buat password baru.' });
      const actual = Buffer.from(hashAdminPassword(password, studentId), 'hex');
      const expected = Buffer.from(rows[0].password_hash, 'hex');
      const legacyActual = Buffer.from(legacyHashPassword(password));
      const legacyExpected = Buffer.from(rows[0].password_hash);
      const validLegacy = rows[0].password_hash.startsWith('v1_') && legacyActual.length === legacyExpected.length && timingSafeEqual(legacyActual, legacyExpected);
      const validModern = actual.length === expected.length && timingSafeEqual(actual, expected);
      if (!validLegacy && !validModern) {
        return res.status(401).json({ error: 'Password salah. Silakan coba lagi atau hubungi Admin untuk reset.' });
      }
      if (validLegacy) await pool.query('UPDATE student_credentials SET password_hash = $2, updated_at = NOW() WHERE student_id = $1', [studentId, scryptSync(password, studentId, 64).toString('hex')]);
      return res.status(200).json({ ok: true });
    }

    if (action === 'change') {
      if (typeof password !== 'string' || typeof newPassword !== 'string' || newPassword.length < 4 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
      }
      const { rows } = await pool.query(
        'SELECT password_hash FROM student_credentials WHERE student_id = $1',
        [studentId]
      );
      if (!rows[0]) return res.status(404).json({ error: 'Akun belum memiliki password.' });
      const actual = Buffer.from(hashAdminPassword(password, studentId), 'hex');
      const expected = Buffer.from(rows[0].password_hash, 'hex');
      if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
        return res.status(401).json({ error: 'Password saat ini salah.' });
      }
      await pool.query(
        'UPDATE student_credentials SET password_hash = $2, updated_at = NOW() WHERE student_id = $1',
        [studentId, scryptSync(newPassword, studentId, 64).toString('hex')]
      );
      return res.status(200).json({ ok: true });
    }

    if (action === 'reset') {
      const actor = await resolveAdminActor(req, pool);
      if (!actor) {
        return res.status(401).json({ error: 'Sesi admin tidak valid. Silakan login kembali.' });
      }
      await pool.query('DELETE FROM student_credentials WHERE student_id = $1', [studentId]);
      return res.status(200).json({ ok: true });
    }

    if (action === 'change-admin-password') {
      const actor = await resolveAdminActor(req, pool);
      if (!actor) {
        return res.status(401).json({ error: 'Sesi admin tidak valid. Silakan login kembali.' });
      }
      const requestedAdminUsername =
        typeof req.body?.adminUsername === 'string' ? req.body.adminUsername.trim() : '';
      if (requestedAdminUsername.toLowerCase() !== actor.username.toLowerCase()) {
        return res.status(403).json({ error: 'Anda hanya dapat mengubah password akun sendiri.' });
      }
      const { rows } = await pool.query(
        'SELECT password_hash FROM superadmin_credentials WHERE username = $1 LIMIT 1',
        [actor.username]
      );
      const storedHash = rows[0]?.password_hash;
      if (!storedHash || !verifyAdminPassword(password || '', actor.username, String(storedHash))) {
        return res.status(401).json({ error: 'Password saat ini salah.' });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 4 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
      }
      await pool.query(
        'UPDATE superadmin_credentials SET password_hash = $2, updated_at = NOW() WHERE username = $1',
        [actor.username, hashAdminPassword(newPassword, actor.username)]
      );
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  } catch (error) {
    console.error('Student credential operation failed', error);
    return res.status(500).json({ error: 'Layanan akun siswa sedang bermasalah. Silakan coba lagi.' });
  }
}
