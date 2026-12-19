import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Pool } from 'pg';
import {
  ADMIN_SESSION_COOKIE,
  STUDENT_SESSION_COOKIE,
  checkRateLimit,
  clearSessionCookies,
  defaultDisplayNameForScope,
  ensureAdminCredentialsTable,
  hashAdminPassword,
  normalizeAdminScope,
  normalizeDatabaseUrl,
  resolveAdminActor,
  resolveStudentActor,
  setSessionCookie,
  signAdminSession,
  signStudentSession,
  verifyLegacyPassword,
  verifyScryptPassword,
} from './_adminAuth.js';
import { INITIAL_STUDENTS } from '../src/data/students.js';

const rawDatabaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const databaseUrl = normalizeDatabaseUrl(rawDatabaseUrl);

const KNOWN_SEED_STUDENT_IDS = new Set(INITIAL_STUDENTS.map((s) => s.id));

let pool: Pool | null = null;
let tableReadyPromise: Promise<void> | null = null;

function getPool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 10000,
      allowExitOnIdle: true,
    });
    pool.on('error', (err) => {
      console.error('PostgreSQL idle client error (student-auth):', err.message);
    });
  }
  return pool;
}

function ensureTable(db: Pool): Promise<void> {
  if (!tableReadyPromise) {
    tableReadyPromise = db
      .query(`
        CREATE TABLE IF NOT EXISTS student_credentials (
          student_id TEXT PRIMARY KEY,
          password_hash TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `)
      .then(() => undefined)
      .catch((err) => {
        tableReadyPromise = null;
        throw err;
      });
  }
  return tableReadyPromise;
}

async function studentExists(db: Pool, studentId: string): Promise<boolean> {
  if (KNOWN_SEED_STUDENT_IDS.has(studentId)) return true;
  try {
    const { rows } = await db.query(
      'SELECT 1 FROM student_records WHERE id = $1 LIMIT 1',
      [studentId]
    );
    return Boolean(rows[0]);
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (!databaseUrl) {
    console.error('Database connection is not configured. Set DATABASE_URL_POOLED or DATABASE_URL in Vercel.');
    return res.status(503).json({
      error: 'Database belum dikonfigurasi di deployment. Tambahkan DATABASE_URL_POOLED atau DATABASE_URL di Vercel Project Settings.',
    });
  }

  let db: Pool;
  try {
    db = getPool();
  } catch (error) {
    console.error('Failed to initialize PostgreSQL pool (student-auth):', error);
    return res.status(503).json({ error: 'Konfigurasi koneksi PostgreSQL tidak valid.' });
  }

  if (req.method === 'POST' && req.body?.action === 'logout') {
    clearSessionCookies(req, res);
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'POST' && (req.query?.action === 'admin-login' || req.body?.action === 'admin-login')) {
    if (!checkRateLimit(req, 'admin-login', 15, 5 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Terlalu banyak percobaan login. Tunggu beberapa menit lalu coba lagi.',
      });
    }
    try {
      await ensureTable(db);
      await ensureAdminCredentialsTable(db);
      const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
      const password = req.body?.password;
      if (!rawUsername || typeof password !== 'string') {
        return res.status(401).json({ error: 'Username atau password admin salah.' });
      }

      const { rows } = await db.query(
        'SELECT username, password_hash, role_scope, display_name FROM superadmin_credentials WHERE LOWER(username) = LOWER($1) LIMIT 1',
        [rawUsername]
      );
      const adminRow = rows[0];
      if (!adminRow) {
        return res.status(401).json({ error: 'Username atau password admin salah.' });
      }

      const username = String(adminRow.username);
      const storedHash = String(adminRow.password_hash);
      const validScrypt = verifyScryptPassword(password, username, storedHash);
      const validLegacy = verifyLegacyPassword(password, storedHash);
      if (!validScrypt && !validLegacy) {
        return res.status(401).json({ error: 'Username atau password admin salah.' });
      }

      let activeHash = storedHash;
      if (validLegacy) {
        activeHash = hashAdminPassword(password, username);
        await db.query(
          'UPDATE superadmin_credentials SET password_hash = $2, updated_at = NOW() WHERE username = $1',
          [username, activeHash]
        );
      }

      const scope = normalizeAdminScope(adminRow.role_scope, username);
      const displayName = String(adminRow.display_name || defaultDisplayNameForScope(scope));
      const token = signAdminSession(username, scope, activeHash);
      setSessionCookie(req, res, ADMIN_SESSION_COOKIE, token, 24 * 60 * 60);

      return res.status(200).json({
        ok: true,
        token,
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
      await ensureTable(db);
      if (req.query.action === 'me') {
        const adminActor = await resolveAdminActor(req, db);
        if (adminActor) {
          return res.status(200).json({
            authenticated: true,
            role: 'superadmin',
            admin: {
              username: adminActor.username,
              displayName: adminActor.displayName,
              scope: adminActor.scope,
            },
          });
        }
        const studentActor = await resolveStudentActor(req, db);
        if (studentActor) {
          return res.status(200).json({
            authenticated: true,
            role: 'student',
            studentId: studentActor.studentId,
          });
        }
        return res.status(200).json({ authenticated: false });
      }
      if (req.query.action === 'login' || req.query.action === 'status') {
        if (!checkRateLimit(req, 'student-status', 60, 60 * 1000)) {
          return res.status(429).json({ error: 'Terlalu banyak permintaan. Tunggu sebentar.' });
        }
        const studentId = req.query.studentId;
        if (typeof studentId !== 'string' || !studentId || studentId.length > 128) {
          return res.status(400).json({ error: 'Data siswa tidak valid.' });
        }
        const { rows } = await db.query(
          'SELECT 1 FROM student_credentials WHERE student_id = $1 LIMIT 1',
          [studentId]
        );
        return res.status(200).json({ hasPassword: Boolean(rows[0]) });
      }

      // Full credential status and admin list require an authenticated admin session
      const actor = await resolveAdminActor(req, db);
      if (!actor) {
        return res.status(401).json({ error: 'Akses ini memerlukan login admin.' });
      }

      if (req.query.action === 'admin') {
        const { rows } = await db.query(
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
          username: primary?.username || actor.username,
          admins,
        });
      }

      const { rows } = await db.query('SELECT student_id FROM student_credentials');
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

  try {
    await ensureTable(db);

    if (action === 'import-legacy') {
      const actor = await resolveAdminActor(req, db);
      if (!actor || actor.scope !== 'all') {
        return res.status(403).json({ error: 'Hanya Superadmin yang dapat mengimpor akun lama.' });
      }
      const hashes = req.body.passwordHashes;
      if (!hashes || typeof hashes !== 'object' || Array.isArray(hashes)) {
        return res.status(400).json({ error: 'Data migrasi tidak valid.' });
      }
      for (const [id, legacyHash] of Object.entries(hashes)) {
        if (typeof legacyHash !== 'string' || !/^v1_[a-f0-9]{16}$/i.test(legacyHash) || id.length > 128) continue;
        await db.query(
          'INSERT INTO student_credentials (student_id, password_hash) VALUES ($1, $2) ON CONFLICT (student_id) DO NOTHING',
          [id, legacyHash]
        );
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'change-admin-password') {
      const actor = await resolveAdminActor(req, db);
      if (!actor) {
        return res.status(401).json({ error: 'Sesi admin tidak valid. Silakan login kembali.' });
      }
      const targetUsername =
        typeof req.body?.adminUsername === 'string' && req.body.adminUsername.trim()
          ? req.body.adminUsername.trim()
          : actor.username;
      if (targetUsername.toLowerCase() !== actor.username.toLowerCase()) {
        return res.status(403).json({ error: 'Anda hanya dapat mengubah password akun admin yang sedang digunakan.' });
      }
      const { rows } = await db.query(
        'SELECT username, password_hash, role_scope FROM superadmin_credentials WHERE LOWER(username) = LOWER($1) LIMIT 1',
        [actor.username]
      );
      const adminRow = rows[0];
      if (!adminRow) {
        return res.status(404).json({ error: 'Akun admin tidak ditemukan.' });
      }
      if (typeof password !== 'string') {
        return res.status(400).json({ error: 'Password saat ini wajib diisi.' });
      }
      const storedHash = String(adminRow.password_hash);
      const validCurrent =
        verifyScryptPassword(password, String(adminRow.username), storedHash) ||
        verifyLegacyPassword(password, storedHash);
      if (!validCurrent) {
        return res.status(401).json({ error: 'Password saat ini salah.' });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Password admin baru minimal 8 karakter.' });
      }
      const nextHash = hashAdminPassword(newPassword, String(adminRow.username));
      await db.query(
        'UPDATE superadmin_credentials SET password_hash = $2, updated_at = NOW() WHERE username = $1',
        [adminRow.username, nextHash]
      );
      const scope = normalizeAdminScope(adminRow.role_scope, String(adminRow.username));
      const freshToken = signAdminSession(String(adminRow.username), scope, nextHash);
      setSessionCookie(req, res, ADMIN_SESSION_COOKIE, freshToken, 24 * 60 * 60);
      return res.status(200).json({ ok: true, token: freshToken });
    }

    if (typeof studentId !== 'string' || !studentId || studentId.length > 128) {
      return res.status(400).json({ error: 'Data siswa tidak valid.' });
    }

    if (action === 'register') {
      if (!checkRateLimit(req, 'student-register', 15, 5 * 60 * 1000)) {
        return res.status(429).json({ error: 'Terlalu banyak percobaan pendaftaran. Tunggu beberapa menit.' });
      }
      if (typeof newPassword !== 'string' || newPassword.length < 4 || newPassword.length > 256) {
        return res.status(400).json({ error: 'Password minimal 4 karakter.' });
      }
      const validStudent = await studentExists(db, studentId);
      if (!validStudent) {
        return res.status(404).json({ error: 'Data siswa tidak ditemukan di daftar terdaftar.' });
      }
      const scryptHash = hashAdminPassword(newPassword, studentId);
      const result = await db.query(
        'INSERT INTO student_credentials (student_id, password_hash) VALUES ($1, $2) ON CONFLICT (student_id) DO NOTHING RETURNING student_id',
        [studentId, scryptHash]
      );
      if (result.rowCount === 0) {
        return res.status(409).json({
          error: 'Siswa ini sudah memiliki password. Silakan login menggunakan password Anda.',
        });
      }
      const token = signStudentSession(studentId, scryptHash);
      setSessionCookie(req, res, STUDENT_SESSION_COOKIE, token, 7 * 24 * 60 * 60);
      return res.status(200).json({ ok: true, token });
    }

    if (action === 'login') {
      if (!checkRateLimit(req, 'student-login', 20, 5 * 60 * 1000)) {
        return res.status(429).json({
          error: 'Terlalu banyak percobaan login. Tunggu beberapa menit lalu coba lagi.',
        });
      }
      if (typeof password !== 'string') {
        return res.status(400).json({ error: 'Masukkan password Anda.' });
      }
      const { rows } = await db.query(
        'SELECT password_hash FROM student_credentials WHERE student_id = $1 LIMIT 1',
        [studentId]
      );
      if (!rows[0]) {
        return res.status(404).json({
          error: 'Akun belum memiliki password. Silakan buat password baru.',
        });
      }
      const storedHash = String(rows[0].password_hash);
      const validLegacy = verifyLegacyPassword(password, storedHash);
      const validModern = verifyScryptPassword(password, studentId, storedHash);
      if (!validLegacy && !validModern) {
        return res.status(401).json({
          error: 'Password salah. Silakan coba lagi atau hubungi Admin untuk reset.',
        });
      }

      let activeHash = storedHash;
      if (validLegacy) {
        activeHash = hashAdminPassword(password, studentId);
        await db.query(
          'UPDATE student_credentials SET password_hash = $2, updated_at = NOW() WHERE student_id = $1',
          [studentId, activeHash]
        );
      }

      const token = signStudentSession(studentId, activeHash);
      setSessionCookie(req, res, STUDENT_SESSION_COOKIE, token, 7 * 24 * 60 * 60);
      return res.status(200).json({ ok: true, token });
    }

    if (action === 'change') {
      if (!checkRateLimit(req, 'student-change', 15, 5 * 60 * 1000)) {
        return res.status(429).json({ error: 'Terlalu banyak percobaan. Tunggu beberapa menit.' });
      }
      if (
        typeof password !== 'string' ||
        typeof newPassword !== 'string' ||
        newPassword.length < 4 ||
        newPassword.length > 256
      ) {
        return res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
      }
      const { rows } = await db.query(
        'SELECT password_hash FROM student_credentials WHERE student_id = $1 LIMIT 1',
        [studentId]
      );
      if (!rows[0]) {
        return res.status(404).json({ error: 'Akun belum memiliki password.' });
      }
      const storedHash = String(rows[0].password_hash);
      const validLegacy = verifyLegacyPassword(password, storedHash);
      const validModern = verifyScryptPassword(password, studentId, storedHash);
      if (!validLegacy && !validModern) {
        return res.status(401).json({ error: 'Password saat ini salah.' });
      }
      const nextHash = hashAdminPassword(newPassword, studentId);
      await db.query(
        'UPDATE student_credentials SET password_hash = $2, updated_at = NOW() WHERE student_id = $1',
        [studentId, nextHash]
      );
      const token = signStudentSession(studentId, nextHash);
      setSessionCookie(req, res, STUDENT_SESSION_COOKIE, token, 7 * 24 * 60 * 60);
      return res.status(200).json({ ok: true, token });
    }

    if (action === 'reset') {
      const actor = await resolveAdminActor(req, db);
      if (!actor) {
        return res.status(401).json({ error: 'Sesi admin tidak valid. Silakan login kembali.' });
      }
      await db.query('DELETE FROM student_credentials WHERE student_id = $1', [studentId]);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Aksi akun tidak dikenal.' });
  } catch (error) {
    console.error('Student credential operation failed', error);
    return res.status(500).json({ error: 'Gagal menyimpan password akun. Coba lagi.' });
  }
}
