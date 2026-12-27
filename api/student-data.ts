import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
import {
  checkRateLimit,
  normalizeDatabaseUrl,
  resolveAdminActor,
  resolveStudentActor,
} from './_adminAuth.js';
import { SHOROF_BABS_REGULER_1 } from '../src/data/babs/reguler1.js';
import { SHOROF_BABS_REGULER_2 } from '../src/data/babs/reguler2.js';
import { INITIAL_STUDENTS } from '../src/data/students.js';
import { CURATED_EXAM_QUESTIONS } from '../src/data/babExamBank.js';

const rawDatabaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const databaseUrl = normalizeDatabaseUrl(rawDatabaseUrl);

const REGULER_1_BAB_ID_SET = new Set(SHOROF_BABS_REGULER_1.map((b) => b.id));
const CURATED_CORRECT_BY_ID = new Map(
  CURATED_EXAM_QUESTIONS.map((q) => [q.id, q.correctOptionId])
);

let pool: Pool | null = null;

function initializePool(): Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: databaseUrl,
      max: 5,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 10000,
      allowExitOnIdle: true,
    });
    pool.on('error', (err) => {
      console.error('PostgreSQL idle client error (student-data):', err.message);
    });
  }
  return pool;
}

const VALID_MODES = new Set([
  'ujian_bab',
  'istilahi',
  'lughawi',
  'tebak_shighat',
  'susun_tashrif',
]);

const VALID_CLASSES = new Set(['Reguler 1', 'Reguler 2']);
const VALID_GENDERS = new Set(['Ikhwan', 'Akhwat']);
const VALID_SUBJECTS = new Set(['shorof', 'nahwu']);

let tablesReadyPromise: Promise<void> | null = null;

function ensureTables(db: Pool): Promise<void> {
  if (!tablesReadyPromise) {
    tablesReadyPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id TEXT PRIMARY KEY,
          student_id TEXT NOT NULL,
          timestamp TEXT NOT NULL,
          bab_id TEXT NOT NULL,
          bab_label TEXT NOT NULL,
          section_number INTEGER,
          mode TEXT NOT NULL,
          score INTEGER NOT NULL,
          correct_count INTEGER NOT NULL,
          total_questions INTEGER NOT NULL,
          review_items JSONB,
          subject TEXT NOT NULL DEFAULT 'shorof',
          marked_question_count INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        ALTER TABLE quiz_attempts
        ADD COLUMN IF NOT EXISTS review_items JSONB
      `);
      await db.query(`
        ALTER TABLE quiz_attempts
        ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'shorof'
      `);
      await db.query(`
        ALTER TABLE quiz_attempts
        ADD COLUMN IF NOT EXISTS marked_question_count INTEGER
      `);
      // One-time backfill for historical rows lacking precomputed marked_question_count
      await db.query(`
        UPDATE quiz_attempts
        SET marked_question_count = COALESCE((
          SELECT COUNT(*)
          FROM jsonb_array_elements(
            CASE
              WHEN jsonb_typeof(review_items) = 'array' THEN review_items
              ELSE '[]'::jsonb
            END
          ) AS review_item
          WHERE review_item->>'markedAsProblem' = 'true'
        ), 0)
        WHERE marked_question_count IS NULL
      `);
      await db.query(`
        ALTER TABLE quiz_attempts
        ALTER COLUMN marked_question_count SET DEFAULT 0
      `);
      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_quiz_attempts_created_at
        ON quiz_attempts (created_at DESC)
      `);
      try {
        await db.query(`
          CREATE UNIQUE INDEX IF NOT EXISTS idx_quiz_attempts_unique_section
          ON quiz_attempts (student_id, bab_id, section_number)
          WHERE section_number IS NOT NULL
        `);
      } catch (error) {
        if ((error as { code?: string })?.code !== '23505') throw error;
        console.error('Skipped unique quiz-attempt index because duplicate historical rows exist.');
      }
      await db.query(`
        CREATE TABLE IF NOT EXISTS student_setoran (
          student_id TEXT PRIMARY KEY,
          completed_babs JSONB NOT NULL DEFAULT '[]'::jsonb,
          last_updated TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          notes TEXT
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS student_records (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          kelas TEXT NOT NULL,
          gender TEXT NOT NULL,
          kota TEXT NOT NULL,
          catatan TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS exam_access_config (
          id TEXT PRIMARY KEY,
          config JSONB NOT NULL DEFAULT '{"babs":{},"sections":{}}'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS student_manual_scores (
          student_id TEXT PRIMARY KEY,
          uts_score DOUBLE PRECISION,
          uas_score DOUBLE PRECISION,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS nahwu_manual_scores (
          student_id TEXT PRIMARY KEY,
          uts_score DOUBLE PRECISION,
          uas_score DOUBLE PRECISION,
          tugas_score DOUBLE PRECISION,
          quiz_1_score DOUBLE PRECISION,
          quiz_2_score DOUBLE PRECISION,
          quiz_3_score DOUBLE PRECISION,
          quiz_4_score DOUBLE PRECISION,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS question_issues (
          question_id TEXT PRIMARY KEY,
          bab_id TEXT NOT NULL,
          bab_kode TEXT NOT NULL,
          prompt_id TEXT NOT NULL,
          note TEXT,
          marked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          marked_by TEXT NOT NULL
        )
      `);
    })().catch((err) => {
      tablesReadyPromise = null;
      throw err;
    });
  }
  return tablesReadyPromise;
}

function validateStudentPayload(raw: unknown) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const candidate = raw as Record<string, unknown>;
  const { id, name, kelas, gender, kota, catatan } = candidate;
  if (
    typeof id !== 'string' ||
    !id ||
    id.length > 128 ||
    typeof name !== 'string' ||
    !name.trim() ||
    name.length > 200 ||
    typeof kelas !== 'string' ||
    !VALID_CLASSES.has(kelas) ||
    typeof gender !== 'string' ||
    !VALID_GENDERS.has(gender) ||
    typeof kota !== 'string' ||
    kota.length > 120
  ) {
    return null;
  }
  return {
    id,
    name: name.trim(),
    kelas,
    gender,
    kota: kota.trim() || '-',
    catatan:
      typeof catatan === 'string' && catatan.trim()
        ? catatan.trim().slice(0, 1000)
        : null,
  };
}

function sanitizeExamAccess(raw: unknown) {
  const babs: Record<string, boolean> = {};
  const sections: Record<string, boolean> = {};
  const tashrifTypes: Record<string, boolean> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { babs, sections, tashrifTypes };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.babs && typeof obj.babs === 'object' && !Array.isArray(obj.babs)) {
    for (const [k, v] of Object.entries(obj.babs)) {
      if (typeof k === 'string' && k.length <= 128 && typeof v === 'boolean') {
        babs[k] = v;
      }
    }
  }
  if (obj.sections && typeof obj.sections === 'object' && !Array.isArray(obj.sections)) {
    for (const [k, v] of Object.entries(obj.sections)) {
      if (typeof k === 'string' && k.length <= 140 && typeof v === 'boolean') {
        sections[k] = v;
      }
    }
  }
  if (obj.tashrifTypes && typeof obj.tashrifTypes === 'object' && !Array.isArray(obj.tashrifTypes)) {
    for (const [key, value] of Object.entries(obj.tashrifTypes)) {
      if (
        ['Reguler 1:istilahi', 'Reguler 1:lughawi', 'Reguler 2:istilahi', 'Reguler 2:lughawi'].includes(key) &&
        typeof value === 'boolean'
      ) {
        tashrifTypes[key] = value;
      }
    }
  }
  const semester1EndBabId =
    typeof obj.semester1EndBabId === 'string' && REGULER_1_BAB_ID_SET.has(obj.semester1EndBabId)
      ? obj.semester1EndBabId
      : undefined;
  return { babs, sections, tashrifTypes, semester1EndBabId };
}

function isExamOpenServer(
  access: {
    babs: Record<string, boolean>;
    sections: Record<string, boolean>;
    tashrifTypes: Record<string, boolean>;
    semester1EndBabId?: string;
  },
  babId: string,
  sectionNumber: number | null,
  studentClass?: string
): boolean {
  if (access.babs[babId] === false) return false;
  if (studentClass === 'Reguler 1' && access.semester1EndBabId) {
    const endIndex = SHOROF_BABS_REGULER_1.findIndex((bab) => bab.id === access.semester1EndBabId);
    const babIndex = SHOROF_BABS_REGULER_1.findIndex((bab) => bab.id === babId);
    if (endIndex >= 0 && (babIndex < 0 || babIndex > endIndex)) return false;
  }
  if (sectionNumber !== null && access.sections[`${babId}:${sectionNumber}`] === false) {
    return false;
  }
  if (sectionNumber !== null && studentClass && sectionNumber >= 1 && sectionNumber <= 12) {
    const type = sectionNumber <= 6 ? 'istilahi' : 'lughawi';
    if (access.tashrifTypes[`${studentClass}:${type}`] === false) return false;
  }
  return true;
}

function sanitizeOptionalManualScore(raw: unknown, max = 100): number | null | 'invalid' {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0 || raw > max) {
    return 'invalid';
  }
  return Math.round(raw * 100) / 100;
}

function sanitizeManualScoreEntries(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 500) return null;
  const result: { studentId: string; utsScore: number | null; uasScore: number | null }[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const obj = item as Record<string, unknown>;
    if (typeof obj.studentId !== 'string' || !obj.studentId.trim() || obj.studentId.length > 128) {
      return null;
    }
    const utsScore = sanitizeOptionalManualScore(obj.utsScore);
    const uasScore = sanitizeOptionalManualScore(obj.uasScore);
    if (utsScore === 'invalid' || uasScore === 'invalid') return null;
    result.push({
      studentId: obj.studentId.trim(),
      utsScore,
      uasScore,
    });
  }
  return result;
}

function sanitizeNahwuScoreEntries(raw: unknown) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 500) return null;
  const result: {
    studentId: string;
    utsScore: number | null;
    uasScore: number | null;
    tugasScore: number | null;
    quiz1Score: number | null;
    quiz2Score: number | null;
    quiz3Score: number | null;
    quiz4Score: number | null;
  }[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const obj = item as Record<string, unknown>;
    if (typeof obj.studentId !== 'string' || !obj.studentId.trim() || obj.studentId.length > 128) {
      return null;
    }
    const utsScore = sanitizeOptionalManualScore(obj.utsScore, 30);
    const uasScore = sanitizeOptionalManualScore(obj.uasScore, 40);
    const tugasScore = sanitizeOptionalManualScore(obj.tugasScore, 10);
    const quiz1Score = sanitizeOptionalManualScore(obj.quiz1Score, 5);
    const quiz2Score = sanitizeOptionalManualScore(obj.quiz2Score, 5);
    const quiz3Score = sanitizeOptionalManualScore(obj.quiz3Score, 5);
    const quiz4Score = sanitizeOptionalManualScore(obj.quiz4Score, 5);
    if (
      utsScore === 'invalid' ||
      uasScore === 'invalid' ||
      tugasScore === 'invalid' ||
      quiz1Score === 'invalid' ||
      quiz2Score === 'invalid' ||
      quiz3Score === 'invalid' ||
      quiz4Score === 'invalid'
    ) {
      return null;
    }
    result.push({
      studentId: obj.studentId.trim(),
      utsScore,
      uasScore,
      tugasScore,
      quiz1Score,
      quiz2Score,
      quiz3Score,
      quiz4Score,
    });
  }
  return result;
}

interface SanitizedReviewItem {
  questionId: string;
  sectionNumber?: number;
  sectionTitle?: string;
  babKode: string;
  promptId: string;
  arabicHighlight: string;
  arabicSubtext?: string;
  options: { id: string; textAr: string; displaySub?: string; textSub?: string }[];
  selectedOptionId: string;
  correctOptionId: string;
  explanation: string;
  markedAsProblem?: boolean;
}

function sanitizeReviewItems(raw: unknown): SanitizedReviewItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return null;
  const sanitized: SanitizedReviewItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.questionId !== 'string' ||
      !obj.questionId ||
      obj.questionId.length > 128 ||
      typeof obj.babKode !== 'string' ||
      obj.babKode.length > 128 ||
      typeof obj.promptId !== 'string' ||
      obj.promptId.length > 1000 ||
      typeof obj.arabicHighlight !== 'string' ||
      obj.arabicHighlight.length > 1000 ||
      typeof obj.selectedOptionId !== 'string' ||
      obj.selectedOptionId.length > 128 ||
      typeof obj.correctOptionId !== 'string' ||
      obj.correctOptionId.length > 128 ||
      typeof obj.explanation !== 'string' ||
      obj.explanation.length > 1500 ||
      !Array.isArray(obj.options) ||
      obj.options.length === 0 ||
      obj.options.length > 8
    ) {
      return null;
    }
    const options: { id: string; textAr: string; displaySub?: string; textSub?: string }[] = [];
    for (const opt of obj.options) {
      if (!opt || typeof opt !== 'object' || Array.isArray(opt)) return null;
      const o = opt as Record<string, unknown>;
      if (
        typeof o.id !== 'string' ||
        o.id.length > 128 ||
        typeof o.textAr !== 'string' ||
        o.textAr.length > 500
      ) {
        return null;
      }
      options.push({
        id: o.id,
        textAr: o.textAr,
        ...(typeof o.displaySub === 'string' && o.displaySub
          ? { displaySub: o.displaySub.slice(0, 300) }
          : {}),
        ...(typeof o.textSub === 'string' && o.textSub
          ? { textSub: o.textSub.slice(0, 500) }
          : {}),
      });
    }
    // Enforce canonical server answer key for curated exam questions (Sections 4, 5, 6)
    const canonicalCorrectId = CURATED_CORRECT_BY_ID.get(obj.questionId);
    const resolvedCorrectOptionId = canonicalCorrectId ?? obj.correctOptionId;

    sanitized.push({
      questionId: obj.questionId,
      ...(typeof obj.sectionNumber === 'number' &&
      Number.isInteger(obj.sectionNumber) &&
      obj.sectionNumber >= 1 &&
      obj.sectionNumber <= 12
        ? { sectionNumber: obj.sectionNumber }
        : {}),
      ...(typeof obj.sectionTitle === 'string' && obj.sectionTitle
        ? { sectionTitle: obj.sectionTitle.slice(0, 200) }
        : {}),
      babKode: obj.babKode,
      promptId: obj.promptId,
      arabicHighlight: obj.arabicHighlight,
      ...(typeof obj.arabicSubtext === 'string' && obj.arabicSubtext
        ? { arabicSubtext: obj.arabicSubtext.slice(0, 600) }
        : {}),
      options,
      selectedOptionId: obj.selectedOptionId,
      correctOptionId: resolvedCorrectOptionId,
      explanation: obj.explanation,
      ...(typeof obj.markedAsProblem === 'boolean'
        ? { markedAsProblem: obj.markedAsProblem }
        : {}),
    });
  }
  return sanitized;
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
    db = initializePool();
  } catch (error) {
    console.error('Failed to initialize PostgreSQL pool', {
      message: error instanceof Error ? error.message : String(error),
    });
    return res.status(503).json({
      error: 'Konfigurasi koneksi PostgreSQL di Vercel tidak valid. Periksa DATABASE_URL_POOLED atau DATABASE_URL.',
    });
  }

  if (req.method === 'GET') {
    try {
      await ensureTables(db);
      const adminActor = await resolveAdminActor(req, db);
      const studentActor = adminActor ? null : await resolveStudentActor(req, db);

      const requestedAttemptId =
        typeof req.query?.attemptId === 'string' ? req.query.attemptId.trim() : '';
      if (requestedAttemptId) {
        if (!adminActor && !studentActor) {
          return res.status(401).json({
            error: 'Silakan login terlebih dahulu untuk melihat rincian jawaban ujian.',
          });
        }
        if (adminActor && adminActor.scope === 'nahwu') {
          return res.status(403).json({
            error: 'Akun Admin Nahwu tidak memiliki akses ke rincian jawaban ujian Shorof.',
          });
        }
        if (requestedAttemptId.length > 128) {
          return res.status(400).json({ error: 'ID riwayat ujian tidak valid.' });
        }
        const detailResult = await db.query(
          'SELECT id, student_id, review_items FROM quiz_attempts WHERE id = $1 LIMIT 1',
          [requestedAttemptId]
        );
        if (!detailResult.rows[0]) {
          return res.status(404).json({ error: 'Riwayat pengerjaan ujian tidak ditemukan.' });
        }
        const row = detailResult.rows[0];
        if (!adminActor && studentActor && String(row.student_id) !== studentActor.studentId) {
          return res.status(403).json({
            error: 'Anda hanya dapat melihat rincian jawaban ujian milik akun Anda sendiri.',
          });
        }
        return res.status(200).json({
          id: row.id,
          reviewItems: Array.isArray(row.review_items) ? row.review_items : null,
        });
      }

      // Unauthenticated requests (e.g. LoginView roster lookup) only receive public roster metadata
      if (!adminActor && !studentActor) {
        const studentResult = await db.query(`
          SELECT id, name, kelas, gender, kota
          FROM student_records
          ORDER BY updated_at ASC, id ASC
        `);
        const studentRecords = studentResult.rows.map((row) => ({
          id: row.id,
          name: row.name,
          kelas: row.kelas,
          gender: row.gender,
          kota: row.kota,
        }));
        return res.status(200).json({
          attempts: [],
          setoranMap: {},
          studentRecords,
          examAccess: { babs: {}, sections: {}, tashrifTypes: {} },
          manualScoresMap: {},
          nahwuScoresMap: {},
          questionIssues: {},
          authenticated: false,
        });
      }

      const includePrivateNotes = Boolean(adminActor);
      const includeAdminOnlyMeta = Boolean(adminActor && adminActor.scope !== 'nahwu');
      const includeNahwuScores = !adminActor || adminActor.scope !== 'shorof';

      const [
        attemptResult,
        setoranResult,
        studentResult,
        accessResult,
        manualScoresResult,
        nahwuScoresResult,
        issueResult,
      ] = await Promise.all([
        db.query(`
          SELECT
            id, student_id, timestamp, bab_id, bab_label, section_number,
            mode, score, correct_count, total_questions, subject,
            COALESCE(marked_question_count, 0) AS marked_question_count,
            (review_items IS NOT NULL) AS has_review
          FROM quiz_attempts
          ORDER BY created_at DESC, id DESC
        `),
        includeAdminOnlyMeta
          ? db.query('SELECT student_id, completed_babs, last_updated, notes FROM student_setoran')
          : Promise.resolve({ rows: [] }),
        includePrivateNotes
          ? db.query('SELECT id, name, kelas, gender, kota, catatan FROM student_records ORDER BY updated_at ASC, id ASC')
          : db.query('SELECT id, name, kelas, gender, kota FROM student_records ORDER BY updated_at ASC, id ASC'),
        db.query("SELECT config FROM exam_access_config WHERE id = 'global' LIMIT 1"),
        db.query('SELECT student_id, uts_score, uas_score, updated_at FROM student_manual_scores'),
        includeNahwuScores
          ? db.query(
              'SELECT student_id, uts_score, uas_score, tugas_score, quiz_1_score, quiz_2_score, quiz_3_score, quiz_4_score, updated_at FROM nahwu_manual_scores'
            )
          : Promise.resolve({ rows: [] }),
        includeAdminOnlyMeta
          ? db.query('SELECT question_id, bab_id, bab_kode, prompt_id, note, marked_at, marked_by FROM question_issues')
          : Promise.resolve({ rows: [] }),
      ]);

      const attempts = attemptResult.rows.map((row) => {
        const isOwnOrAdmin = Boolean(adminActor) || (studentActor && row.student_id === studentActor.studentId);
        return {
          id: isOwnOrAdmin ? row.id : `summary-${row.student_id}-${row.bab_id}-${row.section_number ?? 'all'}`,
          studentId: row.student_id,
          timestamp: row.timestamp,
          babId: row.bab_id,
          babLabel: row.bab_label,
          ...(row.section_number !== null && row.section_number !== undefined
            ? { sectionNumber: Number(row.section_number) }
            : {}),
          mode: row.mode,
          score: Number(row.score),
          correctCount: Number(row.correct_count),
          totalQuestions: Number(row.total_questions),
          subject: row.subject === 'nahwu' ? 'nahwu' : 'shorof',
          markedQuestionCount: isOwnOrAdmin ? Number(row.marked_question_count) : 0,
          hasReview: isOwnOrAdmin ? Boolean(row.has_review) : false,
        };
      });

      const setoranMap: Record<
        string,
        { studentId: string; completedBabs: string[]; lastUpdated?: string; notes?: string }
      > = {};
      for (const row of setoranResult.rows) {
        const babs = Array.isArray(row.completed_babs)
          ? row.completed_babs.filter((b: unknown): b is string => typeof b === 'string')
          : [];
        setoranMap[row.student_id] = {
          studentId: row.student_id,
          completedBabs: babs,
          ...(row.last_updated ? { lastUpdated: new Date(row.last_updated).toISOString() } : {}),
          ...(row.notes ? { notes: row.notes } : {}),
        };
      }

      const studentRecords = studentResult.rows.map((row) => ({
        id: row.id,
        name: row.name,
        kelas: row.kelas,
        gender: row.gender,
        kota: row.kota,
        ...(includePrivateNotes && row.catatan ? { catatan: row.catatan } : {}),
      }));

      const examAccess = sanitizeExamAccess(accessResult.rows[0]?.config);

      const manualScoresMap: Record<
        string,
        { studentId: string; utsScore: number | null; uasScore: number | null; updatedAt?: string }
      > = {};
      for (const row of manualScoresResult.rows) {
        const utsScore =
          row.uts_score !== null && row.uts_score !== undefined ? Number(row.uts_score) : null;
        const uasScore =
          row.uas_score !== null && row.uas_score !== undefined ? Number(row.uas_score) : null;
        manualScoresMap[row.student_id] = {
          studentId: row.student_id,
          utsScore,
          uasScore,
          ...(row.updated_at ? { updatedAt: new Date(row.updated_at).toISOString() } : {}),
        };
      }

      const nahwuScoresMap: Record<
        string,
        {
          studentId: string;
          utsScore: number | null;
          uasScore: number | null;
          tugasScore: number | null;
          quiz1Score: number | null;
          quiz2Score: number | null;
          quiz3Score: number | null;
          quiz4Score: number | null;
          updatedAt?: string;
        }
      > = {};
      for (const row of nahwuScoresResult.rows) {
        const toOpt = (v: unknown) => (v !== null && v !== undefined ? Number(v) : null);
        nahwuScoresMap[row.student_id] = {
          studentId: row.student_id,
          utsScore: toOpt(row.uts_score),
          uasScore: toOpt(row.uas_score),
          tugasScore: toOpt(row.tugas_score),
          quiz1Score: toOpt(row.quiz_1_score),
          quiz2Score: toOpt(row.quiz_2_score),
          quiz3Score: toOpt(row.quiz_3_score),
          quiz4Score: toOpt(row.quiz_4_score),
          ...(row.updated_at ? { updatedAt: new Date(row.updated_at).toISOString() } : {}),
        };
      }

      const questionIssues: Record<string, object> = {};
      for (const row of issueResult.rows) {
        questionIssues[row.question_id] = {
          questionId: row.question_id,
          babId: row.bab_id,
          babKode: row.bab_kode,
          promptId: row.prompt_id,
          ...(row.note ? { note: row.note } : {}),
          markedAt: new Date(row.marked_at).toISOString(),
          markedBy: row.marked_by,
        };
      }

      return res.status(200).json({
        attempts,
        setoranMap,
        studentRecords,
        examAccess,
        manualScoresMap,
        nahwuScoresMap,
        questionIssues,
        authenticated: true,
      });
    } catch (error) {
      console.error('Failed to load student data', {
        message: error instanceof Error ? error.message : String(error),
        code: (error as { code?: string })?.code,
        detail: (error as { detail?: string })?.detail,
      });
      return res.status(503).json({
        error: 'Database tidak dapat diakses. Periksa environment variable koneksi PostgreSQL di Vercel dan lihat Function Logs untuk detailnya.',
        code: (error as { code?: string })?.code || undefined,
      });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Metode tidak didukung.' });
  }

  const body = req.body ?? {};
  const action = body.action;

  try {
    await ensureTables(db);

    if (action === 'register-unlisted-student') {
      if (!checkRateLimit(req, 'register-unlisted', 10, 10 * 60 * 1000)) {
        return res.status(429).json({
          error: 'Terlalu banyak pendaftaran dari perangkat ini. Tunggu beberapa menit lalu coba lagi.',
        });
      }
      const raw = body.student;
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        return res.status(400).json({ error: 'Data siswa tidak valid.' });
      }
      const input = raw as Record<string, unknown>;
      const name = typeof input.name === 'string' ? input.name.trim() : '';
      const kelas = input.kelas;
      const gender = input.gender;
      const kota = typeof input.kota === 'string' ? input.kota.trim() : '';
      if (
        !name ||
        name.length > 200 ||
        (kelas !== 'Reguler 1' && kelas !== 'Reguler 2') ||
        (gender !== 'Ikhwan' && gender !== 'Akhwat') ||
        kota.length > 120
      ) {
        return res.status(400).json({ error: 'Nama, kelas, kelompok, atau kota tidak valid.' });
      }
      const normalizedName = name.toLowerCase();
      const existsInSeed = INITIAL_STUDENTS.some(
        (s) => s.kelas === kelas && s.name.trim().toLowerCase() === normalizedName
      );
      if (existsInSeed) {
        return res.status(409).json({
          error: 'Nama tersebut sudah terdaftar. Silakan cari di daftar siswa.',
        });
      }
      const duplicate = await db.query(
        'SELECT id FROM student_records WHERE LOWER(TRIM(name)) = LOWER($1) AND kelas = $2 LIMIT 1',
        [name, kelas]
      );
      if (duplicate.rows[0]) {
        return res.status(409).json({
          error: 'Nama tersebut sudah terdaftar. Silakan cari di daftar siswa.',
        });
      }
      const student = {
        id: `reg-${randomUUID()}`,
        name,
        kelas,
        gender,
        kota: kota || '-',
      };
      await db.query(
        'INSERT INTO student_records (id, name, kelas, gender, kota, updated_at) VALUES ($1, $2, $3, $4, $5, NOW())',
        [student.id, student.name, student.kelas, student.gender, student.kota]
      );
      return res.status(201).json({ ok: true, student });
    }

    if (action === 'save-attempt') {
      const adminActor = await resolveAdminActor(req, db);
      const studentActor = adminActor ? null : await resolveStudentActor(req, db);
      if (!adminActor && !studentActor) {
        return res.status(401).json({
          error: 'Sesi login Anda telah berakhir. Silakan login kembali untuk menyimpan jawaban.',
        });
      }
      if (adminActor && adminActor.scope === 'nahwu') {
        return res.status(403).json({
          error: 'Akun Admin Nahwu tidak memiliki akses menyimpan ujian Shorof.',
        });
      }

      const attempt = body.attempt;
      if (!attempt || typeof attempt !== 'object' || Array.isArray(attempt)) {
        return res.status(400).json({ error: 'Data hasil ujian tidak valid.' });
      }
      const {
        id,
        studentId,
        timestamp,
        babId,
        babLabel,
        sectionNumber,
        mode,
        score,
        correctCount,
        totalQuestions,
        reviewItems,
        subject,
      } = attempt as Record<string, unknown>;

      if (
        typeof id !== 'string' ||
        !id ||
        id.length > 128 ||
        typeof studentId !== 'string' ||
        !studentId ||
        studentId.length > 128 ||
        typeof timestamp !== 'string' ||
        !timestamp ||
        timestamp.length > 80 ||
        typeof babId !== 'string' ||
        !babId ||
        babId.length > 128 ||
        typeof babLabel !== 'string' ||
        !babLabel ||
        babLabel.length > 200 ||
        typeof mode !== 'string' ||
        !VALID_MODES.has(mode) ||
        typeof score !== 'number' ||
        !Number.isFinite(score) ||
        typeof correctCount !== 'number' ||
        !Number.isFinite(correctCount) ||
        typeof totalQuestions !== 'number' ||
        !Number.isFinite(totalQuestions)
      ) {
        return res.status(400).json({ error: 'Format hasil ujian tidak valid.' });
      }

      if (!adminActor && studentActor && studentActor.studentId !== studentId) {
        return res.status(403).json({
          error: 'Anda hanya dapat menyimpan hasil ujian untuk akun Anda sendiri.',
        });
      }

      const cleanSection =
        typeof sectionNumber === 'number' && Number.isInteger(sectionNumber)
          ? sectionNumber
          : null;
      if (cleanSection !== null && (cleanSection < 1 || cleanSection > 12)) {
        return res.status(400).json({ error: 'Nomor bagian ujian tidak valid (harus 1–12).' });
      }

      const cleanSubject =
        typeof subject === 'string' && VALID_SUBJECTS.has(subject) ? subject : 'shorof';

      const accessRow = await db.query(
        "SELECT config FROM exam_access_config WHERE id = 'global' LIMIT 1"
      );
      const currentAccess = sanitizeExamAccess(accessRow.rows[0]?.config);
      const studentRow = await db.query('SELECT kelas FROM student_records WHERE id = $1 LIMIT 1', [
        studentId,
      ]);
      const studentClass =
        studentRow.rows[0]?.kelas ||
        INITIAL_STUDENTS.find((student) => student.id === studentId)?.kelas ||
        null;

      if (!studentClass) {
        return res.status(403).json({
          error: 'Kelas siswa tidak dapat diverifikasi. Hubungi Admin.',
        });
      }

      const classBabs =
        studentClass === 'Reguler 1' ? SHOROF_BABS_REGULER_1 : SHOROF_BABS_REGULER_2;
      const targetBab = classBabs.find((b) => b.id === babId);
      if (!targetBab) {
        return res.status(400).json({
          error: 'Bab ujian tidak valid untuk kelas siswa ini.',
        });
      }
      if (targetBab.sectionedExam && cleanSection === null) {
        return res.status(400).json({
          error: 'Bab ini wajib dikerjakan per bagian (Bagian 1–12).',
        });
      }

      if (!isExamOpenServer(currentAccess, babId, cleanSection, studentClass)) {
        return res.status(403).json({
          error: 'Akses soal ini sedang ditutup oleh Admin.',
        });
      }

      if (cleanSection !== null) {
        const existing = await db.query(
          'SELECT 1 FROM quiz_attempts WHERE student_id = $1 AND bab_id = $2 AND section_number = $3 LIMIT 1',
          [studentId, babId, cleanSection]
        );
        if (existing.rows[0]) {
          return res.status(409).json({
            error: 'Bagian ini sudah pernah dikerjakan dan hanya boleh dikerjakan satu kali.',
          });
        }
      }

      let cleanReviewItems: SanitizedReviewItem[] | null = null;
      if (reviewItems !== undefined && reviewItems !== null) {
        cleanReviewItems = sanitizeReviewItems(reviewItems);
        if (!cleanReviewItems) {
          return res.status(400).json({ error: 'Format rincian jawaban ujian tidak valid.' });
        }
      }

      // Compute canonical counts and score server-side when reviewItems are present
      let verifiedTotal = Math.round(totalQuestions);
      let verifiedCorrect = Math.round(correctCount);
      let verifiedScore = Math.round(score);
      let markedQuestionCount = 0;

      if (cleanReviewItems && cleanReviewItems.length > 0) {
        verifiedTotal = cleanReviewItems.length;
        verifiedCorrect = cleanReviewItems.filter(
          (item) => item.selectedOptionId && item.selectedOptionId === item.correctOptionId
        ).length;
        verifiedScore = Math.round((verifiedCorrect / verifiedTotal) * 100);
        markedQuestionCount = cleanReviewItems.filter((item) => item.markedAsProblem === true).length;
      }

      if (
        verifiedTotal < 1 ||
        verifiedTotal > 200 ||
        verifiedCorrect < 0 ||
        verifiedCorrect > verifiedTotal ||
        verifiedScore < 0 ||
        verifiedScore > 100
      ) {
        return res.status(400).json({ error: 'Rentang nilai atau jumlah soal tidak valid.' });
      }

      try {
        await db.query(
          `
          INSERT INTO quiz_attempts (
            id, student_id, timestamp, bab_id, bab_label, section_number,
            mode, score, correct_count, total_questions, review_items,
            subject, marked_question_count
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12, $13)
          ON CONFLICT (id) DO NOTHING
          `,
          [
            id,
            studentId,
            timestamp,
            babId,
            babLabel,
            cleanSection,
            mode,
            verifiedScore,
            verifiedCorrect,
            verifiedTotal,
            cleanReviewItems ? JSON.stringify(cleanReviewItems) : null,
            cleanSubject,
            markedQuestionCount,
          ]
        );
      } catch (err) {
        if ((err as { code?: string })?.code === '23505') {
          return res.status(409).json({
            error: 'Bagian ini sudah pernah dikerjakan dan hanya boleh dikerjakan satu kali.',
          });
        }
        throw err;
      }

      return res.status(200).json({
        ok: true,
        score: verifiedScore,
        correctCount: verifiedCorrect,
        totalQuestions: verifiedTotal,
      });
    }

    const adminActor = await resolveAdminActor(req, db);
    if (!adminActor) {
      return res.status(401).json({
        error: 'Sesi admin tidak valid atau telah berakhir. Silakan login kembali.',
      });
    }

    const shorofOnlyActions = new Set([
      'toggle-setoran',
      'clear-attempts',
      'delete-attempt',
      'reset-student-attempts',
      'update-exam-access',
      'save-manual-scores',
      'upsert-question-issue',
      'delete-question-issue',
    ]);
    const nahwuOnlyActions = new Set(['save-nahwu-scores']);

    if (typeof action === 'string' && shorofOnlyActions.has(action) && adminActor.scope === 'nahwu') {
      return res.status(403).json({
        error: 'Akun Admin Nahwu hanya memiliki akses ke Bagian Nahwu dan Data Siswa.',
      });
    }
    if (typeof action === 'string' && nahwuOnlyActions.has(action) && adminActor.scope === 'shorof') {
      return res.status(403).json({
        error: 'Akun Admin Shorof hanya memiliki akses ke Bagian Shorof dan Data Siswa.',
      });
    }

    if (action === 'sync-seed-students') {
      const values: unknown[] = [];
      const placeholders = INITIAL_STUDENTS.map((student, index) => {
        const offset = index * 6;
        values.push(student.id, student.name, student.kelas, student.gender, student.kota, student.catatan ?? null);
        return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, NOW())`;
      });
      if (placeholders.length > 0) {
        await db.query(
          `INSERT INTO student_records (id, name, kelas, gender, kota, catatan, updated_at)
           VALUES ${placeholders.join(', ')}
           ON CONFLICT (id) DO NOTHING`,
          values
        );
      }
      return res.status(200).json({ ok: true });
    }

    if (action === 'toggle-setoran') {
      const { studentId, babCode } = body;
      if (
        typeof studentId !== 'string' ||
        !studentId ||
        studentId.length > 128 ||
        typeof babCode !== 'string' ||
        !babCode ||
        babCode.length > 128
      ) {
        return res.status(400).json({ error: 'Data setoran tidak valid.' });
      }

      const client = await db.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO student_setoran (student_id, completed_babs, last_updated)
           VALUES ($1, '[]'::jsonb, NOW())
           ON CONFLICT (student_id) DO NOTHING`,
          [studentId]
        );
        const { rows } = await client.query(
          'SELECT completed_babs, notes FROM student_setoran WHERE student_id = $1 FOR UPDATE',
          [studentId]
        );
        const existing: string[] = Array.isArray(rows[0]?.completed_babs)
          ? rows[0].completed_babs.filter((b: unknown): b is string => typeof b === 'string')
          : [];
        const updated = existing.includes(babCode)
          ? existing.filter((b) => b !== babCode)
          : [...existing, babCode];

        const upsertRes = await client.query(
          `
          UPDATE student_setoran
          SET completed_babs = $2::jsonb, last_updated = NOW()
          WHERE student_id = $1
          RETURNING last_updated, notes
          `,
          [studentId, JSON.stringify(updated)]
        );
        await client.query('COMMIT');
        return res.status(200).json({
          ok: true,
          record: {
            studentId,
            completedBabs: updated,
            lastUpdated: new Date(upsertRes.rows[0].last_updated).toISOString(),
            ...(upsertRes.rows[0].notes ? { notes: upsertRes.rows[0].notes } : {}),
          },
        });
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    }

    if (action === 'upsert-student') {
      const student = validateStudentPayload(body.student);
      if (!student) {
        return res.status(400).json({ error: 'Data siswa tidak valid.' });
      }
      await db.query(
        `
        INSERT INTO student_records (id, name, kelas, gender, kota, catatan, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
        ON CONFLICT (id)
        DO UPDATE SET
          name = EXCLUDED.name,
          kelas = EXCLUDED.kelas,
          gender = EXCLUDED.gender,
          kota = EXCLUDED.kota,
          catatan = EXCLUDED.catatan,
          updated_at = NOW()
        `,
        [student.id, student.name, student.kelas, student.gender, student.kota, student.catatan]
      );
      return res.status(200).json({ ok: true });
    }

    if (action === 'clear-attempts') {
      await db.query(
        "DELETE FROM quiz_attempts WHERE COALESCE(subject, 'shorof') = 'shorof'"
      );
      return res.status(200).json({ ok: true });
    }

    if (action === 'delete-attempt') {
      const attemptId = typeof body.attemptId === 'string' ? body.attemptId.trim() : '';
      if (!attemptId || attemptId.length > 128) {
        return res.status(400).json({ error: 'ID pengerjaan soal tidak valid.' });
      }
      const { rows } = await db.query(
        'DELETE FROM quiz_attempts WHERE id = $1 RETURNING id',
        [attemptId]
      );
      return res.status(200).json({
        ok: true,
        deletedIds: rows.map((r) => String(r.id)),
      });
    }

    if (action === 'reset-student-attempts') {
      const rawStudentId = typeof body.studentId === 'string' ? body.studentId.trim() : '';
      const studentId = rawStudentId && rawStudentId !== 'all' ? rawStudentId : '';
      const studentIds = Array.isArray(body.studentIds)
        ? body.studentIds
            .filter(
              (id: unknown): id is string =>
                typeof id === 'string' && id.trim().length > 0 && id.trim().length <= 128
            )
            .map((id: string) => id.trim())
        : [];
      const babId = typeof body.babId === 'string' ? body.babId.trim() : '';
      const hasNullSection = body.sectionNumber === null;
      const sectionNumber =
        typeof body.sectionNumber === 'number' &&
        Number.isInteger(body.sectionNumber) &&
        body.sectionNumber >= 1 &&
        body.sectionNumber <= 12
          ? body.sectionNumber
          : null;
      const tashrifType =
        body.tashrifType === 'istilahi' || body.tashrifType === 'lughawi'
          ? body.tashrifType
          : '';
      const mode =
        typeof body.mode === 'string' && VALID_MODES.has(body.mode.trim())
          ? body.mode.trim()
          : '';

      if (studentId.length > 128) {
        return res.status(400).json({ error: 'ID siswa tidak valid.' });
      }
      if (studentIds.length > 500) {
        return res.status(400).json({ error: 'Daftar ID siswa melebihi batas.' });
      }
      if (babId.length > 128) {
        return res.status(400).json({ error: 'ID Bab tidak valid.' });
      }
      if (
        body.sectionNumber !== undefined &&
        body.sectionNumber !== null &&
        sectionNumber === null
      ) {
        return res.status(400).json({ error: 'Nomor bagian tidak valid.' });
      }
      if (body.tashrifType !== undefined && !tashrifType) {
        return res.status(400).json({ error: 'Jenis tashrif tidak valid.' });
      }
      if (body.mode !== undefined && !mode) {
        return res.status(400).json({ error: 'Mode soal tidak valid.' });
      }

      const conditions: string[] = [];
      const values: unknown[] = [];

      if (studentId) {
        values.push(studentId);
        conditions.push(`student_id = $${values.length}`);
      } else if (studentIds.length > 0) {
        values.push(studentIds);
        conditions.push(`student_id = ANY($${values.length}::text[])`);
      }
      if (babId) {
        values.push(babId);
        conditions.push(`bab_id = $${values.length}`);
      }
      if (hasNullSection) {
        conditions.push('section_number IS NULL');
      } else if (sectionNumber !== null) {
        values.push(sectionNumber);
        conditions.push(`section_number = $${values.length}`);
      }
      if (tashrifType === 'istilahi') {
        conditions.push("((section_number BETWEEN 1 AND 6) OR mode = 'istilahi')");
      } else if (tashrifType === 'lughawi') {
        conditions.push("((section_number BETWEEN 7 AND 12) OR mode = 'lughawi')");
      }
      if (mode) {
        values.push(mode);
        conditions.push(`mode = $${values.length}`);
      }

      if (conditions.length === 0) {
        return res.status(400).json({
          error: 'Pilih minimal satu target siswa, bab, atau jenis soal untuk direset.',
        });
      }

      const result = await db.query(
        `DELETE FROM quiz_attempts WHERE ${conditions.join(' AND ')} AND COALESCE(subject, 'shorof') = 'shorof' RETURNING id`,
        values
      );

      return res.status(200).json({
        ok: true,
        deletedIds: result.rows.map((r) => String(r.id)),
      });
    }

    if (action === 'update-exam-access') {
      const nextAccess = sanitizeExamAccess(body.config);
      await db.query(
        `
        INSERT INTO exam_access_config (id, config, updated_at)
        VALUES ('global', $1::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET config = EXCLUDED.config, updated_at = NOW()
        `,
        [JSON.stringify(nextAccess)]
      );
      return res.status(200).json({ ok: true, examAccess: nextAccess });
    }

    if (action === 'save-manual-scores') {
      const entries = sanitizeManualScoreEntries(body.entries);
      if (!entries) {
        return res.status(400).json({
          error: 'Format nilai UTS/UAS tidak valid. Nilai harus berupa angka 0 sampai 100 atau dikosongkan.',
        });
      }

      const toDeleteIds: string[] = [];
      const toUpsert: typeof entries = [];
      for (const item of entries) {
        if (item.utsScore === null && item.uasScore === null) {
          toDeleteIds.push(item.studentId);
        } else {
          toUpsert.push(item);
        }
      }

      const client = await db.connect();
      const saved: Record<
        string,
        { studentId: string; utsScore: number | null; uasScore: number | null; updatedAt?: string } | null
      > = {};
      try {
        await client.query('BEGIN');
        if (toDeleteIds.length > 0) {
          await client.query(
            'DELETE FROM student_manual_scores WHERE student_id = ANY($1::text[])',
            [toDeleteIds]
          );
          for (const id of toDeleteIds) {
            saved[id] = null;
          }
        }
        if (toUpsert.length > 0) {
          const upsertRes = await client.query(
            `
            INSERT INTO student_manual_scores (student_id, uts_score, uas_score, updated_at)
            SELECT s_id, uts, uas, NOW()
            FROM UNNEST($1::text[], $2::double precision[], $3::double precision[]) AS t(s_id, uts, uas)
            ON CONFLICT (student_id)
            DO UPDATE SET
              uts_score = EXCLUDED.uts_score,
              uas_score = EXCLUDED.uas_score,
              updated_at = NOW()
            RETURNING student_id, uts_score, uas_score, updated_at
            `,
            [
              toUpsert.map((e) => e.studentId),
              toUpsert.map((e) => e.utsScore),
              toUpsert.map((e) => e.uasScore),
            ]
          );
          for (const row of upsertRes.rows) {
            saved[row.student_id] = {
              studentId: row.student_id,
              utsScore: row.uts_score !== null ? Number(row.uts_score) : null,
              uasScore: row.uas_score !== null ? Number(row.uas_score) : null,
              updatedAt: new Date(row.updated_at).toISOString(),
            };
          }
        }
        await client.query('COMMIT');
        return res.status(200).json({ ok: true, saved });
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    }

    if (action === 'save-nahwu-scores') {
      const entries = sanitizeNahwuScoreEntries(body.entries);
      if (!entries) {
        return res.status(400).json({
          error: 'Format nilai Nahwu tidak valid. Periksa batas skala: UTS (0–30), UAS (0–40), Tugas (0–10), Kuis 1–4 (masing-masing 0–5).',
        });
      }

      const toDeleteIds: string[] = [];
      const toUpsert: typeof entries = [];
      for (const item of entries) {
        const allEmpty =
          item.utsScore === null &&
          item.uasScore === null &&
          item.tugasScore === null &&
          item.quiz1Score === null &&
          item.quiz2Score === null &&
          item.quiz3Score === null &&
          item.quiz4Score === null;
        if (allEmpty) {
          toDeleteIds.push(item.studentId);
        } else {
          toUpsert.push(item);
        }
      }

      const client = await db.connect();
      const saved: Record<
        string,
        {
          studentId: string;
          utsScore: number | null;
          uasScore: number | null;
          tugasScore: number | null;
          quiz1Score: number | null;
          quiz2Score: number | null;
          quiz3Score: number | null;
          quiz4Score: number | null;
          updatedAt?: string;
        } | null
      > = {};
      try {
        await client.query('BEGIN');
        if (toDeleteIds.length > 0) {
          await client.query(
            'DELETE FROM nahwu_manual_scores WHERE student_id = ANY($1::text[])',
            [toDeleteIds]
          );
          for (const id of toDeleteIds) {
            saved[id] = null;
          }
        }
        if (toUpsert.length > 0) {
          const upsertRes = await client.query(
            `
            INSERT INTO nahwu_manual_scores (
              student_id, uts_score, uas_score, tugas_score,
              quiz_1_score, quiz_2_score, quiz_3_score, quiz_4_score, updated_at
            )
            SELECT s_id, uts, uas, tugas, q1, q2, q3, q4, NOW()
            FROM UNNEST(
              $1::text[],
              $2::double precision[],
              $3::double precision[],
              $4::double precision[],
              $5::double precision[],
              $6::double precision[],
              $7::double precision[],
              $8::double precision[]
            ) AS t(s_id, uts, uas, tugas, q1, q2, q3, q4)
            ON CONFLICT (student_id)
            DO UPDATE SET
              uts_score = EXCLUDED.uts_score,
              uas_score = EXCLUDED.uas_score,
              tugas_score = EXCLUDED.tugas_score,
              quiz_1_score = EXCLUDED.quiz_1_score,
              quiz_2_score = EXCLUDED.quiz_2_score,
              quiz_3_score = EXCLUDED.quiz_3_score,
              quiz_4_score = EXCLUDED.quiz_4_score,
              updated_at = NOW()
            RETURNING student_id, uts_score, uas_score, tugas_score, quiz_1_score, quiz_2_score, quiz_3_score, quiz_4_score, updated_at
            `,
            [
              toUpsert.map((e) => e.studentId),
              toUpsert.map((e) => e.utsScore),
              toUpsert.map((e) => e.uasScore),
              toUpsert.map((e) => e.tugasScore),
              toUpsert.map((e) => e.quiz1Score),
              toUpsert.map((e) => e.quiz2Score),
              toUpsert.map((e) => e.quiz3Score),
              toUpsert.map((e) => e.quiz4Score),
            ]
          );
          const toOpt = (v: unknown) => (v !== null && v !== undefined ? Number(v) : null);
          for (const row of upsertRes.rows) {
            saved[row.student_id] = {
              studentId: row.student_id,
              utsScore: toOpt(row.uts_score),
              uasScore: toOpt(row.uas_score),
              tugasScore: toOpt(row.tugas_score),
              quiz1Score: toOpt(row.quiz_1_score),
              quiz2Score: toOpt(row.quiz_2_score),
              quiz3Score: toOpt(row.quiz_3_score),
              quiz4Score: toOpt(row.quiz_4_score),
              updatedAt: new Date(row.updated_at).toISOString(),
            };
          }
        }
        await client.query('COMMIT');
        return res.status(200).json({ ok: true, saved });
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    }

    if (action === 'upsert-question-issue') {
      const issue = body.issue;
      if (!issue || typeof issue !== 'object' || Array.isArray(issue)) {
        return res.status(400).json({ error: 'Data penandaan soal tidak valid.' });
      }
      const item = issue as Record<string, unknown>;
      const questionId = typeof item.questionId === 'string' ? item.questionId.trim() : '';
      const babId = typeof item.babId === 'string' ? item.babId.trim() : '';
      const babKode = typeof item.babKode === 'string' ? item.babKode.trim() : '';
      const promptId = typeof item.promptId === 'string' ? item.promptId.trim() : '';
      const note = typeof item.note === 'string' ? item.note.trim().slice(0, 1000) || null : null;

      if (
        !questionId ||
        questionId.length > 200 ||
        !babId ||
        babId.length > 128 ||
        !babKode ||
        babKode.length > 128 ||
        !promptId ||
        promptId.length > 1000
      ) {
        return res.status(400).json({ error: 'Identitas soal tidak valid.' });
      }

      const result = await db.query(
        `INSERT INTO question_issues (question_id, bab_id, bab_kode, prompt_id, note, marked_by, marked_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         ON CONFLICT (question_id) DO UPDATE SET
           bab_id = EXCLUDED.bab_id,
           bab_kode = EXCLUDED.bab_kode,
           prompt_id = EXCLUDED.prompt_id,
           note = EXCLUDED.note,
           marked_by = EXCLUDED.marked_by,
           marked_at = NOW()
         RETURNING question_id, bab_id, bab_kode, prompt_id, note, marked_at, marked_by`,
        [questionId, babId, babKode, promptId, note, adminActor.username]
      );
      const row = result.rows[0];
      return res.status(200).json({
        ok: true,
        issue: {
          questionId: row.question_id,
          babId: row.bab_id,
          babKode: row.bab_kode,
          promptId: row.prompt_id,
          note: row.note || undefined,
          markedAt: new Date(row.marked_at).toISOString(),
          markedBy: row.marked_by,
        },
      });
    }

    if (action === 'delete-question-issue') {
      const questionId = typeof body.questionId === 'string' ? body.questionId.trim() : '';
      if (!questionId || questionId.length > 200) {
        return res.status(400).json({ error: 'ID soal tidak valid.' });
      }
      await db.query('DELETE FROM question_issues WHERE question_id = $1', [questionId]);
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  } catch (error) {
    console.error('Student data operation failed', error);
    return res.status(500).json({ error: 'Gagal menyimpan data ke database.' });
  }
}
