import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { Pool } from 'pg';
import { createHmac, randomUUID } from 'node:crypto';
import {
  checkRateLimit,
  normalizeDatabaseUrl,
  resolveAdminActor,
  resolveStudentActor,
} from './_adminAuth.js';
import {
  ALL_REGULER2_BAB1_EXAM_QUESTIONS,
  REGULER2_QUESTIONS_PER_FORMAT,
  sampleReguler2Bab1ExamQuestions,
  type Reguler2AssembleQuestion,
  type Reguler2ExamFormat,
  type Reguler2ExamQuestion,
  type Reguler2ExamScope,
  type Reguler2MatchingQuestion,
  type Reguler2McqQuestion,
  type Reguler2TapWordQuestion,
} from '../src/data/reguler2ExamData.js';
import {
  ALL_REGULER2_BAB2_EXAM_QUESTIONS,
  sampleReguler2Bab2ExamQuestions,
} from '../src/data/reguler2Bab2ExamData.js';
import {
  REGULER2_BAB_META,
  REGULER2_TULIS_DURATION_SEC,
  makeReguler2ScoreKey,
  type ClientReguler2AnswerPayload,
  type ClientReguler2ExamQuestion,
  type GradedReguler2Record,
  type Reguler2BabId,
} from '../src/data/reguler2ExamMeta.js';
import { PASSING_SCORE } from '../src/data/students.js';

const rawDatabaseUrl =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL_NON_POOLING;

const databaseUrl = normalizeDatabaseUrl(rawDatabaseUrl);

const VALID_SCOPES = new Set<Reguler2ExamScope>([
  'shahih',
  'mudhaaf',
  'ajwaf_wawi',
  'naqish_wawi',
  'mitsal',
  'ajwaf',
  'naqish',
  'lafif_mafruq',
  'lafif_maqrun',
  'all',
]);
const VALID_SCOPES_BY_BAB: Record<Reguler2BabId, Set<Reguler2ExamScope>> = {
  'r2-bab-1': new Set<Reguler2ExamScope>([
    'shahih',
    'mudhaaf',
    'ajwaf_wawi',
    'naqish_wawi',
    'all',
  ]),
  'r2-bab-2': new Set<Reguler2ExamScope>([
    'shahih',
    'mudhaaf',
    'mitsal',
    'ajwaf',
    'naqish',
    'lafif_mafruq',
    'lafif_maqrun',
    'all',
  ]),
};

function resolveBabId(raw: unknown): Reguler2BabId {
  return raw === 'r2-bab-2' ? 'r2-bab-2' : 'r2-bab-1';
}

function isValidScopeForBab(babId: Reguler2BabId, scope: Reguler2ExamScope): boolean {
  return VALID_SCOPES_BY_BAB[babId].has(scope);
}
const VALID_FORMATS = new Set<Reguler2ExamFormat>([
  'mcq',
  'assemble',
  'matching',
  'tap_word',
]);
const VALID_LISAN_MODES = new Set(['flashcard', 'sambung', 'gundul']);
const ALL_TULIS_FORMAT_LIST: Reguler2ExamFormat[] = ['mcq', 'assemble', 'matching', 'tap_word'];
const ALL_LISAN_MODE_LIST = ['flashcard', 'sambung', 'gundul'] as const;

function buildValidKeysForBab(babId: Reguler2BabId) {
  const scopes: Reguler2ExamScope[] = [...REGULER2_BAB_META[babId].binaIds, 'all'];
  const tulisKeys = new Set<string>();
  const lisanKeys = new Set<string>();
  for (const sc of scopes) {
    for (const fmt of ALL_TULIS_FORMAT_LIST) {
      tulisKeys.add(makeReguler2ScoreKey(babId, sc, fmt));
    }
    for (const mode of ALL_LISAN_MODE_LIST) {
      lisanKeys.add(makeReguler2ScoreKey(babId, sc, mode));
    }
  }
  return { tulisKeys, lisanKeys };
}

const BAB1_VALID_KEYS = buildValidKeysForBab('r2-bab-1');
const BAB2_VALID_KEYS = buildValidKeysForBab('r2-bab-2');
const TOTAL_R2_RANKING_COMPONENTS =
  BAB1_VALID_KEYS.tulisKeys.size +
  BAB1_VALID_KEYS.lisanKeys.size +
  BAB2_VALID_KEYS.tulisKeys.size +
  BAB2_VALID_KEYS.lisanKeys.size;
const VALID_REPORT_CATEGORIES = new Set([
  'typo_harakat',
  'kunci_salah',
  'audio_masalah',
  'soal_membingungkan',
  'lainnya',
]);
const VALID_AUDIO_EXTS = new Set(['webm', 'm4a', 'ogg', 'mp3', 'wav']);
const MAX_LISAN_AUDIO_BYTES = 3 * 1024 * 1024; // 3 MB (~15 menit audio 24kbps)

const LISAN_MODE_LABELS: Record<string, string> = {
  flashcard: 'Flashcard Kilat',
  sambung: 'Sambung Suara',
  gundul: 'Koreksi Tashrif',
};

function resolveGeminiThinkingLevel(raw: string | undefined): ThinkingLevel {
  const normalized = (raw || 'MEDIUM').trim().toUpperCase();
  if (normalized === 'MINIMAL') return ThinkingLevel.MINIMAL;
  if (normalized === 'LOW') return ThinkingLevel.LOW;
  if (normalized === 'HIGH') return ThinkingLevel.HIGH;
  return ThinkingLevel.MEDIUM;
}

function normalizeAudioMimeType(raw: unknown): string {
  const str = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  const base = str.split(';')[0].trim();
  if (base.startsWith('audio/')) return base;
  return 'audio/webm';
}

function buildFallbackLisanRubricPrompt(meta: {
  itemLabel: string;
  bina: string;
  mode: string;
  durationSec: number;
}): string {
  const modeLabel = LISAN_MODE_LABELS[meta.mode] || meta.mode || 'Ujian Lisan';
  const itemText = meta.itemLabel ? `Paket / Materi: ${meta.itemLabel}\n` : '';
  return [
    'Anda adalah penguji Ujian Lisan Ilmu Shorof Reguler 2 Madrasah Shorof Al-Barkah.',
    `Mode Ujian: ${modeLabel}`,
    `Bina': ${meta.bina || '-'}`,
    itemText.trim(),
    `Durasi Rekaman: ${meta.durationSec || 0} detik`,
    '',
    'Tugas Anda:',
    '1. Dengarkan rekaman audio jawaban lisan santri dengan cermat.',
    '2. Evaluasi ketepatan shighat tashrif, harakat (fathah/kasrah/dhammah/sukun/tasydid), makhraj/pelafalan huruf Arab, serta kelancaran bacaan.',
    `3. Berikan skor numerik 0 sampai 100 (batas lulus/KKM adalah ${PASSING_SCORE}).`,
    '4. Jika audio tidak terdengar, kosong, atau hanya berisi suara latar tanpa jawaban yang jelas, beri skor rendah dan nyatakan confidence = "low".',
  ]
    .filter(Boolean)
    .join('\n');
}

function parseJsonResponseText(rawText: string): Record<string, unknown> | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;
  const cleaned = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

const QUESTION_BY_ID = new Map<string, Reguler2ExamQuestion>([
  ...ALL_REGULER2_BAB1_EXAM_QUESTIONS.map((q) => [q.id, q] as const),
  ...ALL_REGULER2_BAB2_EXAM_QUESTIONS.map((q) => [q.id, q] as const),
]);

const TIMER_GRACE_MS = 15_000;

let pool: Pool | null = null;
let tablesReadyPromise: Promise<void> | null = null;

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
      console.error('PostgreSQL idle client error (reguler2-exam):', err.message);
    });
  }
  return pool;
}

function ensureTables(db: Pool): Promise<void> {
  if (!tablesReadyPromise) {
    tablesReadyPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS reguler2_exam_sessions (
          id TEXT PRIMARY KEY,
          actor_id TEXT NOT NULL,
          actor_role TEXT NOT NULL,
          scope TEXT NOT NULL,
          format TEXT NOT NULL,
          question_ids JSONB NOT NULL,
          right_key_maps JSONB NOT NULL DEFAULT '{}'::jsonb,
          started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at TIMESTAMPTZ NOT NULL,
          submitted_at TIMESTAMPTZ,
          score INTEGER,
          correct_count INTEGER,
          total_questions INTEGER,
          verification_code TEXT
        )
      `);
      await db.query(`
        ALTER TABLE reguler2_exam_sessions
        ADD COLUMN IF NOT EXISTS records_json JSONB
      `);
      await db.query(`
        ALTER TABLE reguler2_exam_sessions
        ADD COLUMN IF NOT EXISTS assemble_tile_orders JSONB NOT NULL DEFAULT '{}'::jsonb
      `);
      await db.query(`
        ALTER TABLE reguler2_exam_sessions
        ADD COLUMN IF NOT EXISTS bab_id TEXT NOT NULL DEFAULT 'r2-bab-1'
      `);
      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_r2_sessions_actor
        ON reguler2_exam_sessions (actor_id, started_at DESC)
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS reguler2_scores (
          student_id TEXT NOT NULL,
          score_key TEXT NOT NULL,
          kind TEXT NOT NULL,
          score INTEGER NOT NULL,
          correct_count INTEGER,
          total_questions INTEGER,
          note TEXT,
          item_label TEXT,
          graded_by TEXT,
          verification_code TEXT,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (student_id, score_key)
        )
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS reguler2_lisan_recordings (
          student_id TEXT NOT NULL,
          score_key TEXT NOT NULL,
          student_name TEXT NOT NULL DEFAULT '',
          bina TEXT NOT NULL,
          mode TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          ext TEXT NOT NULL,
          duration_sec INTEGER NOT NULL DEFAULT 0,
          file_name TEXT NOT NULL DEFAULT '',
          item_label TEXT NOT NULL DEFAULT '',
          grading_prompt TEXT NOT NULL DEFAULT '',
          audio_data BYTEA NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (student_id, score_key)
        )
      `);
      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_r2_recordings_updated
        ON reguler2_lisan_recordings (updated_at DESC)
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS reguler2_question_reports (
          id TEXT PRIMARY KEY,
          student_id TEXT NOT NULL,
          student_name TEXT NOT NULL DEFAULT '',
          bab_id TEXT NOT NULL DEFAULT 'r2-bab-1',
          kind TEXT NOT NULL,
          scope TEXT NOT NULL,
          mode_or_format TEXT NOT NULL,
          question_id TEXT NOT NULL,
          question_label TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          status TEXT NOT NULL DEFAULT 'open',
          admin_note TEXT NOT NULL DEFAULT '',
          resolved_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await db.query(`
        ALTER TABLE reguler2_question_reports
        ADD COLUMN IF NOT EXISTS bab_id TEXT NOT NULL DEFAULT 'r2-bab-1'
      `);
      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_r2_reports_status_created
        ON reguler2_question_reports (status, created_at DESC)
      `);
    })().catch((err) => {
      tablesReadyPromise = null;
      throw err;
    });
  }
  return tablesReadyPromise;
}

function getVerificationSecret(): string {
  const base =
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    process.env.DATABASE_URL_POOLED ||
    'dev-only-r2-verify';
  return createHmac('sha256', 'kias-r2-verification-code-v1').update(base).digest('hex');
}

function makeVerificationCode(
  sessionId: string,
  actorId: string,
  scope: string,
  format: string,
  score: number,
  submittedIso: string
): string {
  const digest = createHmac('sha256', getVerificationSecret())
    .update(`${sessionId}|${actorId}|${scope}|${format}|${score}|${submittedIso}`)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  return `R2-${digest.slice(0, 4)}-${digest.slice(4, 8)}`;
}

function formatTimeId(date: Date): string {
  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  });
}

async function isReguler2BabOpen(db: Pool, babId: Reguler2BabId = 'r2-bab-1'): Promise<boolean> {
  try {
    const { rows } = await db.query(
      "SELECT config FROM exam_access_config WHERE id = 'global' LIMIT 1"
    );
    const cfg = rows[0]?.config;
    if (cfg && typeof cfg === 'object' && cfg.babs && typeof cfg.babs === 'object') {
      if (cfg.babs[babId] === false) return false;
    }
    return true;
  } catch {
    return true;
  }
}

async function isReguler2Bab1Open(db: Pool): Promise<boolean> {
  return isReguler2BabOpen(db, 'r2-bab-1');
}

function sanitizeQuestionForClient(
  q: Reguler2ExamQuestion,
  rightKeyMaps: Record<string, Record<string, string>>,
  assembleTileOrders: Record<string, string[]>
): ClientReguler2ExamQuestion {
  const base = {
    id: q.id,
    format: q.format,
    bina: q.bina,
    binaBadge: q.binaBadge,
    halaman: q.halaman,
    shighatTag: q.shighatTag,
    prompt: q.prompt,
  };

  if (q.format === 'mcq') {
    const mcq = q as Reguler2McqQuestion;
    return {
      ...base,
      format: 'mcq',
      arabicCue: mcq.arabicCue,
      options: mcq.options.map((o) => ({
        id: o.id,
        ...(o.labelAr ? { labelAr: o.labelAr } : {}),
        ...(o.labelText ? { labelText: o.labelText } : {}),
      })),
    };
  }

  if (q.format === 'assemble') {
    const asm = q as Reguler2AssembleQuestion;
    const shuffledTiles = [...asm.availableTiles];
    assembleTileOrders[q.id] = shuffledTiles;
    return {
      ...base,
      format: 'assemble',
      rootCue: asm.rootCue,
      wazanCue: asm.wazanCue,
      availableTiles: shuffledTiles,
      joinWithSpace: asm.joinWithSpace,
    };
  }

  if (q.format === 'matching') {
    const mat = q as Reguler2MatchingQuestion;
    const pairById = new Map(mat.pairs.map((p) => [p.id, p]));
    const rightItems: { rightKey: string; rightLabel: string }[] = [];
    const keyMap: Record<string, string> = {};
    mat.rightOrder.forEach((origPairId, idx) => {
      const pair = pairById.get(origPairId);
      if (!pair) return;
      const opaqueKey = `r${idx}`;
      keyMap[opaqueKey] = origPairId;
      rightItems.push({ rightKey: opaqueKey, rightLabel: pair.rightLabel });
    });
    rightKeyMaps[q.id] = keyMap;
    return {
      ...base,
      format: 'matching',
      leftItems: mat.pairs.map((p) => ({ id: p.id, leftAr: p.leftAr })),
      rightItems,
    };
  }

  const tap = q as Reguler2TapWordQuestion;
  return {
    ...base,
    format: 'tap_word',
    tokens: [...tap.tokens],
    sentenceTranslation: '',
  };
}

function formatMcqOptionSummary(opt?: { labelAr?: string; labelText?: string }): string {
  if (!opt) return '-';
  if (opt.labelAr && opt.labelText) return `${opt.labelAr} (${opt.labelText})`;
  return opt.labelAr || opt.labelText || '-';
}

function gradeOneAnswer(
  q: Reguler2ExamQuestion,
  ans: ClientReguler2AnswerPayload | undefined,
  rightKeyMaps: Record<string, Record<string, string>>,
  assembleTileOrders: Record<string, string[]> = {}
): GradedReguler2Record {
  let isCorrect = false;
  let userAnswerSummary = 'Tidak dijawab';
  let correctAnswerSummary = '-';

  if (q.format === 'mcq') {
    const mcq = q as Reguler2McqQuestion;
    const correct = mcq.options.find((o) => o.id === mcq.correctOptionId);
    correctAnswerSummary = formatMcqOptionSummary(correct);
    if (ans && ans.format === 'mcq') {
      const chosen = mcq.options.find((o) => o.id === ans.selectedOptionId);
      isCorrect = ans.selectedOptionId === mcq.correctOptionId;
      userAnswerSummary = formatMcqOptionSummary(chosen);
    }
  } else if (q.format === 'assemble') {
    const asm = q as Reguler2AssembleQuestion;
    correctAnswerSummary = asm.targetAr;
    const sessionTiles = assembleTileOrders[q.id];
    const tilePool =
      Array.isArray(sessionTiles) && sessionTiles.length > 0 ? sessionTiles : asm.availableTiles;
    if (ans && ans.format === 'assemble' && Array.isArray(ans.selectedTileIndices)) {
      const seenIdx = new Set<number>();
      const validIndices: number[] = [];
      for (const idx of ans.selectedTileIndices) {
        if (Number.isInteger(idx) && idx >= 0 && idx < tilePool.length && !seenIdx.has(idx)) {
          seenIdx.add(idx);
          validIndices.push(idx);
        }
      }
      const assembledTiles = validIndices.map((idx) => tilePool[idx]);
      const joined = asm.joinWithSpace ? assembledTiles.join(' ') : assembledTiles.join('');
      userAnswerSummary = joined || 'Tidak dijawab';
      isCorrect =
        assembledTiles.length === asm.correctTiles.length &&
        assembledTiles.every((t, i) => t === asm.correctTiles[i]);
    }
  } else if (q.format === 'matching') {
    const mat = q as Reguler2MatchingQuestion;
    correctAnswerSummary = mat.pairs.map((p) => `${p.leftAr} = ${p.rightLabel}`).join(' · ');
    const keyMap = rightKeyMaps[q.id] || {};
    if (ans && ans.format === 'matching' && ans.matchedPairs && typeof ans.matchedPairs === 'object') {
      const correctPairsCount = mat.pairs.filter((p) => {
        const chosenRightKey = ans.matchedPairs[p.id];
        return typeof chosenRightKey === 'string' && keyMap[chosenRightKey] === p.id;
      }).length;
      isCorrect = correctPairsCount === mat.pairs.length;
      userAnswerSummary = `${correctPairsCount}/${mat.pairs.length} pasangan tepat`;
    }
  } else {
    const tap = q as Reguler2TapWordQuestion;
    correctAnswerSummary = tap.tokens[tap.correctTokenIndex] || '-';
    if (ans && ans.format === 'tap_word' && Number.isInteger(ans.selectedTokenIndex)) {
      isCorrect = ans.selectedTokenIndex === tap.correctTokenIndex;
      userAnswerSummary = tap.tokens[ans.selectedTokenIndex] || '-';
    }
  }

  return {
    questionId: q.id,
    format: q.format,
    binaBadge: q.binaBadge,
    shighatTag: q.shighatTag,
    prompt: q.prompt,
    isCorrect,
    userAnswerSummary,
    correctAnswerSummary,
    explanation: q.explanation,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (!databaseUrl) {
    return res.status(503).json({ error: 'Database belum dikonfigurasi.' });
  }

  let db: Pool;
  try {
    db = getPool();
    await ensureTables(db);
  } catch (err) {
    console.error('reguler2-exam db init error:', err);
    return res.status(503).json({ error: 'Gagal terhubung ke database.' });
  }

  const adminActor = await resolveAdminActor(req, db);
  const studentActor = adminActor ? null : await resolveStudentActor(req, db);
  if (!adminActor && !studentActor) {
    return res.status(401).json({ error: 'Sesi login tidak valid. Silakan login ulang.' });
  }

  const canAdminShorof = Boolean(
    adminActor && (adminActor.scope === 'all' || adminActor.scope === 'shorof')
  );
  const actorId = adminActor ? `admin:${adminActor.username}` : studentActor!.studentId;
  const actorRole = adminActor ? 'admin' : 'student';
  const isDemoStudent = Boolean(studentActor && studentActor.studentId.startsWith('demo-'));

  if (req.method === 'GET') {
    if (req.query.action === 'scores') {
      const rawStudentId = Array.isArray(req.query.studentId)
        ? req.query.studentId[0]
        : req.query.studentId;
      const requestedStudentId =
        canAdminShorof && typeof rawStudentId === 'string' && rawStudentId.trim()
          ? rawStudentId.trim()
          : actorId;
      const { rows } = await db.query(
        'SELECT score_key, kind, score, correct_count, total_questions, note, item_label, verification_code, updated_at FROM reguler2_scores WHERE student_id = $1',
        [requestedStudentId]
      );
      const tulisScores: Record<string, unknown> = {};
      const lisanScores: Record<string, unknown> = {};
      for (const row of rows) {
        const updatedAt = formatTimeId(new Date(row.updated_at));
        if (row.kind === 'tulis') {
          tulisScores[row.score_key] = {
            score: Number(row.score),
            correct: Number(row.correct_count ?? 0),
            total: Number(row.total_questions ?? 0),
            updatedAt,
            verificationCode: row.verification_code || undefined,
          };
        } else if (row.kind === 'lisan') {
          lisanScores[row.score_key] = {
            score: Number(row.score),
            note: String(row.note || ''),
            itemLabel: String(row.item_label || ''),
            updatedAt,
          };
        }
      }
      const recRes = await db.query(
        'SELECT score_key, ext, duration_sec, file_name, item_label, grading_prompt, octet_length(audio_data) AS size_bytes, updated_at FROM reguler2_lisan_recordings WHERE student_id = $1',
        [requestedStudentId]
      );
      const lisanRecordings: Record<string, unknown> = {};
      for (const r of recRes.rows) {
        lisanRecordings[r.score_key] = {
          durationSec: Number(r.duration_sec ?? 0),
          ext: String(r.ext || 'webm'),
          fileName: String(r.file_name || ''),
          itemLabel: String(r.item_label || ''),
          gradingPrompt: String(r.grading_prompt || ''),
          sizeBytes: Number(r.size_bytes ?? 0),
          updatedAt: formatTimeId(new Date(r.updated_at)),
        };
      }
      const rawBabId = Array.isArray(req.query.babId) ? req.query.babId[0] : req.query.babId;
      const requestedBabId = resolveBabId(rawBabId);
      const examOpen = await isReguler2BabOpen(db, requestedBabId);
      return res.status(200).json({
        tulisScores,
        lisanScores,
        lisanRecordings,
        examOpen,
        actorId,
        actorRole,
        canGradeLisan: canAdminShorof,
      });
    }

    if (req.query.action === 'ranking') {
      const { rows } = await db.query(
        `SELECT student_id, score_key, kind, score, updated_at
         FROM reguler2_scores
         WHERE student_id NOT LIKE 'demo-%'
           AND student_id NOT LIKE 'admin:%'`
      );

      const formatDateTimeId = (date: Date) =>
        date.toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        });

      const buckets = new Map<
        string,
        {
          bab1Tulis: number[];
          bab1Lisan: number[];
          bab2Tulis: number[];
          bab2Lisan: number[];
          completedKeys: Set<string>;
          lastIso: string | null;
          lastActivityAt: string | null;
        }
      >();

      for (const row of rows) {
        const sid = String(row.student_id);
        const key = String(row.score_key);
        const kind = String(row.kind);
        const score = Number(row.score);
        if (!Number.isFinite(score)) continue;

        let target: 'bab1Tulis' | 'bab1Lisan' | 'bab2Tulis' | 'bab2Lisan' | null = null;
        if (kind === 'tulis' && BAB1_VALID_KEYS.tulisKeys.has(key)) target = 'bab1Tulis';
        else if (kind === 'lisan' && BAB1_VALID_KEYS.lisanKeys.has(key)) target = 'bab1Lisan';
        else if (kind === 'tulis' && BAB2_VALID_KEYS.tulisKeys.has(key)) target = 'bab2Tulis';
        else if (kind === 'lisan' && BAB2_VALID_KEYS.lisanKeys.has(key)) target = 'bab2Lisan';
        if (!target) continue;

        let bucket = buckets.get(sid);
        if (!bucket) {
          bucket = {
            bab1Tulis: [],
            bab1Lisan: [],
            bab2Tulis: [],
            bab2Lisan: [],
            completedKeys: new Set<string>(),
            lastIso: null,
            lastActivityAt: null,
          };
          buckets.set(sid, bucket);
        }

        bucket[target].push(score);
        bucket.completedKeys.add(`${kind}:${key}`);
        const updatedDate = new Date(row.updated_at);
        const iso = updatedDate.toISOString();
        if (!bucket.lastIso || iso > bucket.lastIso) {
          bucket.lastIso = iso;
          bucket.lastActivityAt = formatDateTimeId(updatedDate);
        }
      }

      const computeBabAvg = (tulis: number[], lisan: number[]): number | null => {
        const tAvg =
          tulis.length > 0
            ? Math.round(tulis.reduce((sum, v) => sum + v, 0) / tulis.length)
            : null;
        const lAvg =
          lisan.length > 0
            ? Math.round(lisan.reduce((sum, v) => sum + v, 0) / lisan.length)
            : null;
        if (tAvg !== null && lAvg !== null) return Math.round((tAvg + lAvg) / 2);
        return tAvg ?? lAvg;
      };

      const rankings = Array.from(buckets.entries())
        .map(([studentId, b]) => {
          const bab1Avg = computeBabAvg(b.bab1Tulis, b.bab1Lisan);
          const bab2Avg = computeBabAvg(b.bab2Tulis, b.bab2Lisan);
          const overallAvg =
            bab1Avg !== null && bab2Avg !== null
              ? Math.round((bab1Avg + bab2Avg) / 2)
              : (bab1Avg ?? bab2Avg);
          return {
            studentId,
            bab1Avg,
            bab2Avg,
            overallAvg,
            completedCount: b.completedKeys.size,
            totalComponents: TOTAL_R2_RANKING_COMPONENTS,
            lastActivityAt: b.lastActivityAt,
          };
        })
        .sort((a, b) => {
          const scoreDiff = (b.overallAvg ?? -1) - (a.overallAvg ?? -1);
          if (scoreDiff !== 0) return scoreDiff;
          const compDiff = b.completedCount - a.completedCount;
          if (compDiff !== 0) return compDiff;
          return a.studentId.localeCompare(b.studentId);
        });

      return res.status(200).json({ rankings });
    }

    if (req.query.action === 'admin-scores') {
      if (!canAdminShorof) {
        return res.status(403).json({
          error: 'Hanya Superadmin atau Admin Shorof yang dapat memantau rekap nilai Reguler 2.',
        });
      }

      const [scoresRes, recRes, sessRes] = await Promise.all([
        db.query(
          `SELECT student_id, score_key, kind, score, correct_count, total_questions, note, item_label, verification_code, updated_at
           FROM reguler2_scores
           ORDER BY updated_at DESC`
        ),
        db.query(
          `SELECT student_id, score_key, updated_at
           FROM reguler2_lisan_recordings`
        ),
        db.query(
          `SELECT actor_id, bab_id, scope, format, score, correct_count, total_questions, verification_code, submitted_at
           FROM reguler2_exam_sessions
           WHERE submitted_at IS NOT NULL
           ORDER BY submitted_at DESC
           LIMIT 300`
        ),
      ]);

      const formatDateTimeId = (date: Date) =>
        date.toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        });

      const scoresByStudent: Record<
        string,
        {
          tulisScores: Record<string, unknown>;
          lisanScores: Record<string, unknown>;
          lisanRecordingKeys: string[];
          lastActivityAt: string | null;
          lastActivityIso: string | null;
        }
      > = {};

      const ensureBucket = (sid: string) => {
        if (!scoresByStudent[sid]) {
          scoresByStudent[sid] = {
            tulisScores: {},
            lisanScores: {},
            lisanRecordingKeys: [],
            lastActivityAt: null,
            lastActivityIso: null,
          };
        }
        return scoresByStudent[sid];
      };

      const bumpActivity = (
        bucket: { lastActivityAt: string | null; lastActivityIso: string | null },
        date: Date
      ) => {
        const iso = date.toISOString();
        if (!bucket.lastActivityIso || iso > bucket.lastActivityIso) {
          bucket.lastActivityIso = iso;
          bucket.lastActivityAt = formatDateTimeId(date);
        }
      };

      for (const row of scoresRes.rows) {
        const sid = String(row.student_id);
        const bucket = ensureBucket(sid);
        const updatedDate = new Date(row.updated_at);
        bumpActivity(bucket, updatedDate);
        const updatedAt = formatDateTimeId(updatedDate);
        if (row.kind === 'tulis') {
          bucket.tulisScores[row.score_key] = {
            score: Number(row.score),
            correct: Number(row.correct_count ?? 0),
            total: Number(row.total_questions ?? 0),
            updatedAt,
            verificationCode: row.verification_code || undefined,
          };
        } else if (row.kind === 'lisan') {
          bucket.lisanScores[row.score_key] = {
            score: Number(row.score),
            note: String(row.note || ''),
            itemLabel: String(row.item_label || ''),
            updatedAt,
          };
        }
      }

      for (const r of recRes.rows) {
        const sid = String(r.student_id);
        const bucket = ensureBucket(sid);
        const key = String(r.score_key);
        if (!bucket.lisanRecordingKeys.includes(key)) {
          bucket.lisanRecordingKeys.push(key);
        }
        bumpActivity(bucket, new Date(r.updated_at));
      }

      const recentTulisSessions = sessRes.rows.map((row) => {
        const submittedDate = new Date(row.submitted_at);
        return {
          studentId: String(row.actor_id),
          babId: resolveBabId(row.bab_id),
          scope: String(row.scope) as Reguler2ExamScope,
          format: String(row.format) as Reguler2ExamFormat,
          score: Number(row.score ?? 0),
          correctCount: Number(row.correct_count ?? 0),
          totalQuestions: Number(row.total_questions ?? 0),
          verificationCode: String(row.verification_code || ''),
          submittedAt: formatDateTimeId(submittedDate),
          submittedIso: submittedDate.toISOString(),
        };
      });

      return res.status(200).json({
        scoresByStudent,
        recentTulisSessions,
      });
    }

    if (req.query.action === 'tulis-review') {
      const babId = resolveBabId(req.query.babId);
      const scope = String(req.query.scope || '').trim() as Reguler2ExamScope;
      const format = String(req.query.format || '').trim() as Reguler2ExamFormat;
      if (!isValidScopeForBab(babId, scope) || !VALID_FORMATS.has(format)) {
        return res.status(400).json({ error: 'Cakupan atau format ujian tidak valid.' });
      }
      const targetActorId =
        canAdminShorof && typeof req.query.studentId === 'string' && req.query.studentId.trim()
          ? req.query.studentId.trim()
          : actorId;
      const { rows } = await db.query(
        `SELECT id, bab_id, scope, format, question_ids, right_key_maps, assemble_tile_orders, submitted_at, score, correct_count, total_questions, verification_code, records_json
         FROM reguler2_exam_sessions
         WHERE actor_id = $1 AND bab_id = $2 AND scope = $3 AND format = $4 AND submitted_at IS NOT NULL
         ORDER BY submitted_at DESC
         LIMIT 1`,
        [targetActorId, babId, scope, format]
      );
      const sess = rows[0];
      if (!sess) {
        return res.status(403).json({
          error:
            targetActorId === actorId
              ? 'Kunci jawaban hanya dapat dibuka setelah Anda mengirimkan jawaban untuk paket ini.'
              : 'Rincian sesi jawaban untuk santri dan paket ini belum tersedia.',
        });
      }
      let records: GradedReguler2Record[] = [];
      if (Array.isArray(sess.records_json) && sess.records_json.length > 0) {
        records = sess.records_json as GradedReguler2Record[];
      } else {
        const questionIds: string[] = Array.isArray(sess.question_ids) ? sess.question_ids : [];
        const rightKeyMaps: Record<string, Record<string, string>> =
          sess.right_key_maps && typeof sess.right_key_maps === 'object' ? sess.right_key_maps : {};
        const assembleTileOrders: Record<string, string[]> =
          sess.assemble_tile_orders && typeof sess.assemble_tile_orders === 'object'
            ? sess.assemble_tile_orders
            : {};
        for (const qid of questionIds) {
          const q = QUESTION_BY_ID.get(qid);
          if (!q) continue;
          const graded = gradeOneAnswer(q, undefined, rightKeyMaps, assembleTileOrders);
          records.push({
            ...graded,
            userAnswerSummary: 'Lihat kunci jawaban resmi di bawah',
          });
        }
      }
      const submittedDate = new Date(sess.submitted_at);
      const score = Number(sess.score ?? 0);
      return res.status(200).json({
        score,
        correctCount: Number(sess.correct_count ?? 0),
        total: Number(sess.total_questions ?? records.length),
        passed: score >= PASSING_SCORE,
        timedOut: false,
        verificationCode: String(sess.verification_code || ''),
        submittedAt: submittedDate.toISOString(),
        updatedAt: formatTimeId(submittedDate),
        records,
      });
    }

    if (req.query.action === 'recordings') {
      if (!canAdminShorof) {
        return res.status(403).json({
          error: 'Hanya Superadmin atau Admin Shorof yang dapat melihat daftar rekaman santri.',
        });
      }
      const { rows } = await db.query(
        `SELECT
          r.student_id,
          COALESCE(NULLIF(sr.name, ''), NULLIF(r.student_name, ''), r.student_id) AS student_name,
          COALESCE(sr.kelas, '') AS student_kelas,
          COALESCE(sr.gender, '') AS student_gender,
          r.score_key,
          r.bina,
          r.mode,
          r.ext,
          r.duration_sec,
          r.file_name,
          r.item_label,
          r.grading_prompt,
          octet_length(r.audio_data) AS size_bytes,
          r.updated_at,
          s.score AS graded_score,
          COALESCE(s.note, '') AS graded_note
        FROM reguler2_lisan_recordings r
        LEFT JOIN student_records sr ON sr.id = r.student_id
        LEFT JOIN reguler2_scores s
          ON s.student_id = r.student_id AND s.score_key = r.score_key AND s.kind = 'lisan'
        ORDER BY r.updated_at DESC
        LIMIT 200`
      );
      const recordings = rows.map((r) => ({
        studentId: String(r.student_id),
        studentName: String(r.student_name || r.student_id),
        studentKelas: String(r.student_kelas || ''),
        studentGender: String(r.student_gender || ''),
        babId: String(r.score_key).startsWith('r2-bab-2:') ? 'r2-bab-2' : 'r2-bab-1',
        scoreKey: String(r.score_key),
        bina: String(r.bina),
        mode: String(r.mode),
        ext: String(r.ext || 'webm'),
        durationSec: Number(r.duration_sec ?? 0),
        fileName: String(r.file_name || ''),
        itemLabel: String(r.item_label || ''),
        gradingPrompt: String(r.grading_prompt || ''),
        sizeBytes: Number(r.size_bytes ?? 0),
        updatedAt: formatTimeId(new Date(r.updated_at)),
        score: r.graded_score !== null && r.graded_score !== undefined ? Number(r.graded_score) : null,
        note: String(r.graded_note || ''),
      }));
      return res.status(200).json({ recordings });
    }

    if (req.query.action === 'recording-audio') {
      const scoreKey = typeof req.query.scoreKey === 'string' ? req.query.scoreKey.trim() : '';
      if (!scoreKey) {
        return res.status(400).json({ error: 'scoreKey wajib diisi.' });
      }
      const targetStudentId =
        canAdminShorof && typeof req.query.studentId === 'string' && req.query.studentId.trim()
          ? req.query.studentId.trim()
          : actorId;
      const { rows } = await db.query(
        'SELECT mime_type, file_name, audio_data FROM reguler2_lisan_recordings WHERE student_id = $1 AND score_key = $2 LIMIT 1',
        [targetStudentId, scoreKey]
      );
      const row = rows[0];
      if (!row || !row.audio_data) {
        return res.status(404).json({ error: 'Rekaman audio tidak ditemukan.' });
      }
      const buf = Buffer.isBuffer(row.audio_data)
        ? row.audio_data
        : Buffer.from(row.audio_data);
      const safeFileName = String(row.file_name || 'rekaman-lisan.webm').replace(/["\r\n\\]/g, '_');
      const disp = req.query.download === '1' ? 'attachment' : 'inline';
      res.setHeader('Content-Type', String(row.mime_type || 'audio/webm'));
      res.setHeader('Content-Length', String(buf.length));
      res.setHeader('Content-Disposition', `${disp}; filename="${safeFileName}"`);
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).send(buf);
    }

    if (req.query.action === 'question-reports') {
      if (!canAdminShorof) {
        return res.status(403).json({
          error: 'Hanya Superadmin atau Admin Shorof yang dapat melihat laporan soal.',
        });
      }
      const { rows } = await db.query(
        `SELECT
          rp.id,
          rp.student_id,
          COALESCE(NULLIF(sr.name, ''), NULLIF(rp.student_name, ''), rp.student_id) AS student_name,
          COALESCE(sr.kelas, '') AS student_kelas,
          rp.bab_id,
          rp.kind,
          rp.scope,
          rp.mode_or_format,
          rp.question_id,
          rp.question_label,
          rp.category,
          rp.description,
          rp.status,
          rp.admin_note,
          rp.resolved_by,
          rp.created_at,
          rp.updated_at
        FROM reguler2_question_reports rp
        LEFT JOIN student_records sr ON sr.id = rp.student_id
        ORDER BY CASE WHEN rp.status = 'open' THEN 0 ELSE 1 END, rp.created_at DESC
        LIMIT 200`
      );
      const reports = rows.map((r) => ({
        id: String(r.id),
        studentId: String(r.student_id),
        studentName: String(r.student_name || r.student_id),
        studentKelas: String(r.student_kelas || ''),
        babId: resolveBabId(r.bab_id),
        kind: String(r.kind) === 'lisan' ? 'lisan' : 'tulis',
        scope: String(r.scope),
        modeOrFormat: String(r.mode_or_format),
        questionId: String(r.question_id),
        questionLabel: String(r.question_label || ''),
        category: String(r.category || 'lainnya'),
        description: String(r.description || ''),
        status: String(r.status) === 'resolved' ? 'resolved' : 'open',
        adminNote: String(r.admin_note || ''),
        resolvedBy: r.resolved_by ? String(r.resolved_by) : null,
        createdAt: new Date(r.created_at).toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Jakarta',
        }),
        updatedAt: formatTimeId(new Date(r.updated_at)),
      }));
      return res.status(200).json({ reports });
    }

    return res.status(400).json({ error: 'Aksi GET tidak dikenal.' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Metode tidak didukung.' });
  }

  const action = req.body?.action;

  if (action === 'start-tulis') {
    if (!checkRateLimit(req, 'r2-start-tulis', 30, 5 * 60 * 1000)) {
      return res.status(429).json({ error: 'Terlalu banyak permintaan mulai ujian. Tunggu sebentar.' });
    }
    const babId = resolveBabId(req.body?.babId);
    const scope = req.body?.scope as Reguler2ExamScope;
    const format = req.body?.format as Reguler2ExamFormat;
    if (!isValidScopeForBab(babId, scope) || !VALID_FORMATS.has(format)) {
      return res.status(400).json({ error: 'Scope atau format ujian tidak valid.' });
    }

    const scoreKey = makeReguler2ScoreKey(babId, scope, format);

    if (actorRole === 'student') {
      const open = await isReguler2BabOpen(db, babId);
      if (!open) {
        return res.status(403).json({
          error: `Akses Ujian Reguler 2 ${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} sedang ditutup oleh pengajar.`,
        });
      }
      if (!isDemoStudent) {
        const existing = await db.query(
          "SELECT score, verification_code FROM reguler2_scores WHERE student_id = $1 AND score_key = $2 AND kind = 'tulis' LIMIT 1",
          [actorId, scoreKey]
        );
        if (existing.rows[0]) {
          return res.status(409).json({
            error:
              'Kamu sudah menyelesaikan format ujian ini (batas 1 kali percobaan). Hubungi pengajar jika perlu reset.',
            locked: true,
            score: Number(existing.rows[0].score),
            verificationCode: existing.rows[0].verification_code || null,
          });
        }
      }
    }

    // Fetch recently seen question IDs from DB for server-side anti-repeat
    const prevRes = await db.query(
      'SELECT question_ids FROM reguler2_exam_sessions WHERE actor_id = $1 AND bab_id = $2 AND scope = $3 AND format = $4 ORDER BY started_at DESC LIMIT 6',
      [actorId, babId, scope, format]
    );
    const seenIds = new Set<string>();
    for (const r of prevRes.rows) {
      if (Array.isArray(r.question_ids)) {
        for (const qid of r.question_ids) seenIds.add(String(qid));
      }
    }

    // Sample questions server-side using per-actor DB history (no shared in-memory state, no scope leak)
    const sampled =
      babId === 'r2-bab-2'
        ? sampleReguler2Bab2ExamQuestions(scope, format, REGULER2_QUESTIONS_PER_FORMAT, seenIds)
        : sampleReguler2Bab1ExamQuestions(scope, format, REGULER2_QUESTIONS_PER_FORMAT, seenIds);

    const rightKeyMaps: Record<string, Record<string, string>> = {};
    const assembleTileOrders: Record<string, string[]> = {};
    const clientQuestions = sampled.map((q) =>
      sanitizeQuestionForClient(q, rightKeyMaps, assembleTileOrders)
    );

    const sessionId = randomUUID();
    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + REGULER2_TULIS_DURATION_SEC * 1000);

    await db.query(
      `INSERT INTO reguler2_exam_sessions
        (id, actor_id, actor_role, bab_id, scope, format, question_ids, right_key_maps, assemble_tile_orders, started_at, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10, $11)`,
      [
        sessionId,
        actorId,
        actorRole,
        babId,
        scope,
        format,
        JSON.stringify(sampled.map((q) => q.id)),
        JSON.stringify(rightKeyMaps),
        JSON.stringify(assembleTileOrders),
        startedAt.toISOString(),
        expiresAt.toISOString(),
      ]
    );

    return res.status(200).json({
      sessionId,
      babId,
      scope,
      format,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      durationSec: REGULER2_TULIS_DURATION_SEC,
      questions: clientQuestions,
    });
  }

  if (action === 'submit-tulis') {
    const sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId.trim() : '';
    const answers = Array.isArray(req.body?.answers)
      ? (req.body.answers as ClientReguler2AnswerPayload[])
      : [];
    if (!sessionId) {
      return res.status(400).json({ error: 'ID sesi ujian tidak valid.' });
    }

    const { rows } = await db.query(
      'SELECT * FROM reguler2_exam_sessions WHERE id = $1 LIMIT 1',
      [sessionId]
    );
    const sess = rows[0];
    if (!sess || sess.actor_id !== actorId) {
      return res.status(404).json({ error: 'Sesi ujian tidak ditemukan.' });
    }
    if (sess.submitted_at) {
      return res.status(409).json({ error: 'Sesi ujian ini sudah pernah dikirim.' });
    }

    const now = new Date();
    const expiresAtMs = new Date(sess.expires_at).getTime();
    const timedOut = now.getTime() > expiresAtMs + TIMER_GRACE_MS;

    const questionIds: string[] = Array.isArray(sess.question_ids) ? sess.question_ids : [];
    const rightKeyMaps: Record<string, Record<string, string>> =
      sess.right_key_maps && typeof sess.right_key_maps === 'object' ? sess.right_key_maps : {};
    const assembleTileOrders: Record<string, string[]> =
      sess.assemble_tile_orders && typeof sess.assemble_tile_orders === 'object'
        ? sess.assemble_tile_orders
        : {};
    const answerById = new Map<string, ClientReguler2AnswerPayload>();
    for (const a of answers) {
      if (a && typeof a === 'object' && typeof a.questionId === 'string') {
        answerById.set(a.questionId, a);
      }
    }

    const records: GradedReguler2Record[] = [];
    for (const qid of questionIds) {
      const q = QUESTION_BY_ID.get(qid);
      if (!q) continue;
      records.push(gradeOneAnswer(q, answerById.get(qid), rightKeyMaps, assembleTileOrders));
    }

    const total = records.length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const submittedIso = now.toISOString();
    const verificationCode = makeVerificationCode(
      sessionId,
      actorId,
      sess.scope,
      sess.format,
      score,
      submittedIso
    );

    await db.query(
      `UPDATE reguler2_exam_sessions
       SET submitted_at = $2, score = $3, correct_count = $4, total_questions = $5, verification_code = $6, records_json = $7::jsonb
       WHERE id = $1`,
      [sessionId, submittedIso, score, correctCount, total, verificationCode, JSON.stringify(records)]
    );

    const sessBabId = resolveBabId(sess.bab_id);
    const submitScoreKey = makeReguler2ScoreKey(sessBabId, sess.scope, sess.format);
    await db.query(
      `INSERT INTO reguler2_scores
        (student_id, score_key, kind, score, correct_count, total_questions, graded_by, verification_code, updated_at)
       VALUES ($1, $2, 'tulis', $3, $4, $5, 'server', $6, $7)
       ON CONFLICT (student_id, score_key) DO UPDATE SET
        score = EXCLUDED.score,
        correct_count = EXCLUDED.correct_count,
        total_questions = EXCLUDED.total_questions,
        graded_by = 'server',
        verification_code = EXCLUDED.verification_code,
        updated_at = EXCLUDED.updated_at`,
      [actorId, submitScoreKey, score, correctCount, total, verificationCode, submittedIso]
    );

    return res.status(200).json({
      score,
      correctCount,
      total,
      passed: score >= PASSING_SCORE,
      timedOut,
      verificationCode,
      submittedAt: submittedIso,
      updatedAt: formatTimeId(now),
      records,
    });
  }

  if (action === 'save-lisan-recording') {
    if (!checkRateLimit(req, 'r2-save-recording', 30, 5 * 60 * 1000)) {
      return res.status(429).json({ error: 'Terlalu banyak unggahan rekaman. Tunggu sebentar.' });
    }
    const babId = resolveBabId(req.body?.babId);
    const bina = req.body?.bina as Reguler2ExamScope;
    const mode = String(req.body?.mode || '');
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim() : 'audio/webm';
    const mimeType = rawMime.startsWith('audio/') ? rawMime.slice(0, 80) : 'audio/webm';
    const rawExt = typeof req.body?.ext === 'string' ? req.body.ext.trim().toLowerCase() : 'webm';
    const ext = VALID_AUDIO_EXTS.has(rawExt) ? rawExt : 'webm';
    const durationSec = Math.max(1, Math.min(3600, Math.round(Number(req.body?.durationSec) || 1)));
    const fileName =
      typeof req.body?.fileName === 'string' && req.body.fileName.trim()
        ? req.body.fileName.trim().slice(0, 160)
        : `UjianLisan_${bina}_${mode}.${ext}`;
    const itemLabel =
      typeof req.body?.itemLabel === 'string' ? req.body.itemLabel.trim().slice(0, 200) : '';
    const gradingPrompt =
      typeof req.body?.gradingPrompt === 'string' ? req.body.gradingPrompt.slice(0, 12000) : '';

    if (!isValidScopeForBab(babId, bina) || !VALID_LISAN_MODES.has(mode) || !audioBase64) {
      return res.status(400).json({ error: 'Data rekaman audio tidak valid.' });
    }

    if (actorRole === 'student') {
      const open = await isReguler2BabOpen(db, babId);
      if (!open) {
        return res.status(403).json({
          error: `Akses Ujian Lisan Reguler 2 ${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} sedang ditutup oleh pengajar.`,
        });
      }
    }

    const audioBuf = Buffer.from(audioBase64, 'base64');
    if (audioBuf.length === 0) {
      return res.status(400).json({ error: 'File rekaman audio kosong.' });
    }
    if (audioBuf.length > MAX_LISAN_AUDIO_BYTES) {
      return res.status(413).json({
        error: 'Ukuran rekaman terlalu besar (maksimal 3 MB). Silakan rekam ulang lebih ringkas.',
      });
    }

    let studentName = adminActor ? `Admin (${adminActor.username})` : actorId;
    if (actorRole === 'student') {
      try {
        const sr = await db.query('SELECT name FROM student_records WHERE id = $1 LIMIT 1', [
          actorId,
        ]);
        if (sr.rows[0]?.name) {
          studentName = String(sr.rows[0].name);
        }
      } catch {
        // fallback to actorId
      }
    }

    const now = new Date();
    const scoreKey = makeReguler2ScoreKey(babId, bina, mode);
    await db.query(
      `INSERT INTO reguler2_lisan_recordings
        (student_id, score_key, student_name, bina, mode, mime_type, ext, duration_sec, file_name, item_label, grading_prompt, audio_data, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (student_id, score_key) DO UPDATE SET
        student_name = EXCLUDED.student_name,
        mime_type = EXCLUDED.mime_type,
        ext = EXCLUDED.ext,
        duration_sec = EXCLUDED.duration_sec,
        file_name = EXCLUDED.file_name,
        item_label = EXCLUDED.item_label,
        grading_prompt = EXCLUDED.grading_prompt,
        audio_data = EXCLUDED.audio_data,
        updated_at = EXCLUDED.updated_at`,
      [
        actorId,
        scoreKey,
        studentName,
        bina,
        mode,
        mimeType,
        ext,
        durationSec,
        fileName,
        itemLabel,
        gradingPrompt,
        audioBuf,
        now.toISOString(),
      ]
    );

    return res.status(200).json({
      ok: true,
      scoreKey,
      recording: {
        durationSec,
        ext,
        fileName,
        itemLabel,
        sizeBytes: audioBuf.length,
        updatedAt: formatTimeId(now),
      },
    });
  }

  if (action === 'delete-lisan-recording') {
    const babId = resolveBabId(req.body?.babId);
    const bina = req.body?.bina as Reguler2ExamScope;
    const mode = String(req.body?.mode || '');
    const targetStudentId =
      canAdminShorof && typeof req.body?.studentId === 'string' && req.body.studentId.trim()
        ? req.body.studentId.trim().slice(0, 128)
        : actorId;
    if (!isValidScopeForBab(babId, bina) || !VALID_LISAN_MODES.has(mode)) {
      return res.status(400).json({ error: 'Parameter rekaman tidak valid.' });
    }
    await db.query(
      'DELETE FROM reguler2_lisan_recordings WHERE student_id = $1 AND score_key = $2',
      [targetStudentId, makeReguler2ScoreKey(babId, bina, mode)]
    );
    return res.status(200).json({ ok: true });
  }

  if (action === 'grade-lisan-ai') {
    if (!canAdminShorof) {
      return res.status(403).json({
        error: 'Hanya Superadmin atau Admin Shorof yang dapat menjalankan koreksi Gemini AI.',
      });
    }
    if (!checkRateLimit(req, 'r2-grade-lisan-ai', 15, 5 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Terlalu banyak permintaan koreksi AI dalam waktu singkat. Tunggu beberapa menit lalu coba lagi.',
      });
    }

    const studentId =
      typeof req.body?.studentId === 'string' ? req.body.studentId.trim().slice(0, 128) : '';
    const scoreKey =
      typeof req.body?.scoreKey === 'string' ? req.body.scoreKey.trim().slice(0, 160) : '';
    if (!studentId || !scoreKey) {
      return res.status(400).json({ error: 'studentId dan scoreKey wajib diisi.' });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(500).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi di server. Setel variabel lingkungan GEMINI_API_KEY terlebih dahulu.',
      });
    }

    const { rows } = await db.query(
      `SELECT audio_data, mime_type, grading_prompt, item_label, bina, mode, duration_sec
       FROM reguler2_lisan_recordings
       WHERE student_id = $1 AND score_key = $2
       LIMIT 1`,
      [studentId, scoreKey]
    );
    const row = rows[0];
    if (!row || !row.audio_data) {
      return res.status(404).json({
        error: 'Rekaman audio santri untuk paket ini tidak ditemukan di database.',
      });
    }

    const audioBuf = Buffer.isBuffer(row.audio_data)
      ? row.audio_data
      : Buffer.from(row.audio_data);
    if (audioBuf.length === 0) {
      return res.status(404).json({ error: 'Data rekaman audio santri kosong.' });
    }

    const mimeType = normalizeAudioMimeType(row.mime_type);
    const itemLabel = String(row.item_label || '').trim();
    const bina = String(row.bina || '').trim();
    const mode = String(row.mode || '').trim();
    const durationSec = Number(row.duration_sec ?? 0);
    const storedPrompt = String(row.grading_prompt || '').trim();

    const baseRubric =
      storedPrompt || buildFallbackLisanRubricPrompt({ itemLabel, bina, mode, durationSec });

    const finalPrompt = [
      baseRubric,
      '',
      '---',
      'INSTRUKSI FORMAT KELUARAN (WAJIB JSON VALID SESUAI SCHEMA):',
      `- Batas lulus (KKM) adalah ${PASSING_SCORE}. Setel "passed" = true jika score >= ${PASSING_SCORE}, else false.`,
      '- "score": bilangan bulat 0 sampai 100.',
      '- "summaryNote": ringkasan penilaian dalam bahasa Indonesia maksimal 450 karakter (padat, jelas, siap disimpan sebagai catatan nilai santri).',
      '- "detailedFeedback": evaluasi terstruktur dalam bahasa Indonesia yang memuat: (1) Skor & status kelulusan, (2) Evaluasi per item/harakat/pelafalan berdasarkan audio, dan (3) 2-3 poin saran perbaikan singkat.',
      '- "confidence": pilih salah satu dari "high", "medium", atau "low" berdasarkan kejernihan audio dan kelengkapan jawaban.',
    ].join('\n');

    const model = process.env.GEMINI_LISAN_MODEL?.trim() || 'gemini-helium';
    const thinkingLevel = resolveGeminiThinkingLevel(process.env.GEMINI_THINKING_LEVEL);

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBuf.toString('base64'),
                },
              },
              { text: finalPrompt },
            ],
          },
        ],
        config: {
          thinkingConfig: {
            thinkingLevel,
          },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: {
                type: Type.INTEGER,
                description: 'Skor penilaian lisan bilangan bulat 0 hingga 100.',
              },
              passed: {
                type: Type.BOOLEAN,
                description: `Status kelulusan (true jika score >= ${PASSING_SCORE}).`,
              },
              summaryNote: {
                type: Type.STRING,
                description:
                  'Ringkasan penilaian singkat dalam bahasa Indonesia maksimal 450 karakter.',
              },
              detailedFeedback: {
                type: Type.STRING,
                description:
                  'Evaluasi terstruktur dalam bahasa Indonesia: skor & status, evaluasi per item/harakat/pelafalan, dan 2-3 poin saran perbaikan singkat.',
              },
              confidence: {
                type: Type.STRING,
                enum: ['high', 'medium', 'low'],
                description: 'Tingkat keyakinan evaluasi berdasarkan kejernihan audio.',
              },
            },
            required: ['score', 'passed', 'summaryNote', 'detailedFeedback', 'confidence'],
          },
        },
      });

      const rawText = typeof response.text === 'string' ? response.text : '';
      const parsed = parseJsonResponseText(rawText);
      if (!parsed) {
        console.error('grade-lisan-ai invalid JSON response from Gemini');
        return res.status(502).json({
          error: 'Respons Gemini AI tidak berformat JSON yang valid. Silakan coba lagi.',
        });
      }

      const rawScore = Number(parsed.score);
      if (!Number.isFinite(rawScore)) {
        return res.status(502).json({
          error: 'Respons Gemini AI tidak menyertakan skor angka yang valid. Silakan coba lagi.',
        });
      }

      const clampedScore = Math.max(0, Math.min(100, Math.round(rawScore)));
      const passed = clampedScore >= PASSING_SCORE;
      const rawSummary =
        typeof parsed.summaryNote === 'string' ? parsed.summaryNote.trim() : '';
      const summaryNote = (
        rawSummary ||
        `Nilai AI ${clampedScore}/100 (${passed ? 'Lulus' : 'Belum Lulus'}).`
      ).slice(0, 450);
      const rawDetailed =
        typeof parsed.detailedFeedback === 'string' ? parsed.detailedFeedback.trim() : '';
      const detailedFeedback = rawDetailed || summaryNote;
      const rawConfidence =
        typeof parsed.confidence === 'string' ? parsed.confidence.trim().toLowerCase() : '';
      const confidence: 'high' | 'medium' | 'low' =
        rawConfidence === 'high' || rawConfidence === 'medium' || rawConfidence === 'low'
          ? rawConfidence
          : 'medium';

      return res.status(200).json({
        score: clampedScore,
        passed,
        summaryNote,
        detailedFeedback,
        confidence,
        model,
        thinkingLevel,
      });
    } catch (err) {
      const errObj = err as { status?: number; code?: number; message?: string };
      const status = Number(errObj?.status ?? errObj?.code ?? 0);
      const msg = String(errObj?.message || '');
      console.error('grade-lisan-ai Gemini API error:', status || 'unknown', msg.slice(0, 240));

      if (status === 429 || /quota|rate.?limit|resource_exhausted/i.test(msg)) {
        return res.status(429).json({
          error: 'Kuota atau batas kecepatan Gemini API sedang penuh. Tunggu sebentar lalu coba lagi.',
        });
      }
      if (status === 401 || status === 403 || /api.?key|permission/i.test(msg)) {
        return res.status(500).json({
          error: 'Kunci API Gemini tidak valid atau tidak memiliki izin akses model yang diminta.',
        });
      }
      if (/timeout|deadline|aborted/i.test(msg)) {
        return res.status(504).json({
          error: 'Analisis Gemini AI melebihi batas waktu. Coba lagi dalam beberapa saat.',
        });
      }
      return res.status(502).json({
        error: 'Gagal menganalisis rekaman dengan Gemini AI. Silakan coba lagi atau gunakan penilaian manual.',
      });
    }
  }

  if (action === 'save-lisan-score') {
    if (!canAdminShorof) {
      return res.status(403).json({
        error: 'Hanya Superadmin atau Admin Shorof yang dapat menyimpan nilai Ujian Lisan.',
      });
    }
    const babId = resolveBabId(req.body?.babId);
    const bina = req.body?.bina as Reguler2ExamScope;
    const mode = String(req.body?.mode || '');
    const scoreNum = Number(req.body?.score);
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 500) : '';
    const itemLabel =
      typeof req.body?.itemLabel === 'string' ? req.body.itemLabel.trim().slice(0, 200) : '';
    const targetStudentId =
      typeof req.body?.studentId === 'string' && req.body.studentId.trim()
        ? req.body.studentId.trim().slice(0, 128)
        : actorId;

    if (
      !isValidScopeForBab(babId, bina) ||
      !VALID_LISAN_MODES.has(mode) ||
      !Number.isFinite(scoreNum) ||
      scoreNum < 0 ||
      scoreNum > 100
    ) {
      return res.status(400).json({ error: 'Data nilai lisan tidak valid.' });
    }

    const rounded = Math.round(scoreNum);
    const now = new Date();
    const scoreKey = makeReguler2ScoreKey(babId, bina, mode);

    await db.query(
      `INSERT INTO reguler2_scores
        (student_id, score_key, kind, score, note, item_label, graded_by, updated_at)
       VALUES ($1, $2, 'lisan', $3, $4, $5, $6, $7)
       ON CONFLICT (student_id, score_key) DO UPDATE SET
        score = EXCLUDED.score,
        note = EXCLUDED.note,
        item_label = EXCLUDED.item_label,
        graded_by = EXCLUDED.graded_by,
        updated_at = EXCLUDED.updated_at`,
      [targetStudentId, scoreKey, rounded, note, itemLabel, adminActor!.username, now.toISOString()]
    );

    return res.status(200).json({
      ok: true,
      scoreKey,
      entry: {
        score: rounded,
        note,
        itemLabel,
        updatedAt: formatTimeId(now),
      },
    });
  }

  if (action === 'delete-lisan-score') {
    if (!canAdminShorof) {
      return res.status(403).json({ error: 'Akses ditolak.' });
    }
    const babId = resolveBabId(req.body?.babId);
    const bina = req.body?.bina as Reguler2ExamScope;
    const mode = String(req.body?.mode || '');
    const targetStudentId =
      typeof req.body?.studentId === 'string' && req.body.studentId.trim()
        ? req.body.studentId.trim().slice(0, 128)
        : actorId;
    if (!isValidScopeForBab(babId, bina) || !VALID_LISAN_MODES.has(mode)) {
      return res.status(400).json({ error: 'Parameter tidak valid.' });
    }
    await db.query(
      "DELETE FROM reguler2_scores WHERE student_id = $1 AND score_key = $2 AND kind = 'lisan'",
      [targetStudentId, makeReguler2ScoreKey(babId, bina, mode)]
    );
    return res.status(200).json({ ok: true });
  }

  if (action === 'reset-tulis-attempt') {
    if (!canAdminShorof) {
      return res.status(403).json({ error: 'Hanya Admin Shorof/Superadmin yang dapat mereset ujian.' });
    }
    const targetStudentId =
      typeof req.body?.studentId === 'string' ? req.body.studentId.trim() : '';
    const babId = req.body?.babId ? resolveBabId(req.body?.babId) : undefined;
    const scope = req.body?.scope as Reguler2ExamScope | undefined;
    const format = req.body?.format as Reguler2ExamFormat | undefined;
    if (!targetStudentId) {
      return res.status(400).json({ error: 'studentId wajib diisi.' });
    }
    if (scope && format && VALID_SCOPES.has(scope) && VALID_FORMATS.has(format)) {
      await db.query(
        "DELETE FROM reguler2_scores WHERE student_id = $1 AND score_key = $2 AND kind = 'tulis'",
        [targetStudentId, makeReguler2ScoreKey(babId ?? 'r2-bab-1', scope, format)]
      );
    } else if (babId === 'r2-bab-2') {
      await db.query(
        "DELETE FROM reguler2_scores WHERE student_id = $1 AND kind = 'tulis' AND score_key LIKE 'r2-bab-2:%'",
        [targetStudentId]
      );
    } else if (babId === 'r2-bab-1') {
      await db.query(
        "DELETE FROM reguler2_scores WHERE student_id = $1 AND kind = 'tulis' AND score_key NOT LIKE 'r2-bab-%:%'",
        [targetStudentId]
      );
    } else {
      await db.query(
        "DELETE FROM reguler2_scores WHERE student_id = $1 AND kind = 'tulis'",
        [targetStudentId]
      );
    }
    return res.status(200).json({ ok: true });
  }

  if (action === 'report-question-issue') {
    if (!checkRateLimit(req, 'r2-report-issue', 20, 10 * 60 * 1000)) {
      return res.status(429).json({
        error: 'Terlalu banyak laporan dalam waktu singkat. Coba lagi beberapa menit lagi.',
      });
    }
    const babId = resolveBabId(req.body?.babId);
    const kind = req.body?.kind === 'lisan' ? 'lisan' : req.body?.kind === 'tulis' ? 'tulis' : '';
    const scope = req.body?.scope as Reguler2ExamScope;
    const modeOrFormat =
      typeof req.body?.modeOrFormat === 'string' ? req.body.modeOrFormat.trim().slice(0, 40) : '';
    const questionId =
      typeof req.body?.questionId === 'string' ? req.body.questionId.trim().slice(0, 120) : '';
    const questionLabel =
      typeof req.body?.questionLabel === 'string'
        ? req.body.questionLabel.trim().slice(0, 400)
        : '';
    const category =
      typeof req.body?.category === 'string' && VALID_REPORT_CATEGORIES.has(req.body.category)
        ? req.body.category
        : 'lainnya';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim().slice(0, 1000) : '';

    if (
      !kind ||
      !isValidScopeForBab(babId, scope) ||
      !modeOrFormat ||
      !questionId ||
      (kind === 'tulis' && !VALID_FORMATS.has(modeOrFormat as Reguler2ExamFormat)) ||
      (kind === 'lisan' && !VALID_LISAN_MODES.has(modeOrFormat))
    ) {
      return res.status(400).json({ error: 'Data laporan soal tidak lengkap atau tidak valid.' });
    }

    if (category === 'lainnya' && description.length < 3) {
      return res.status(400).json({
        error: 'Tuliskan keterangan singkat masalah soal jika memilih kategori Lainnya.',
      });
    }

    let studentName = adminActor ? `Admin (${adminActor.username})` : actorId;
    if (actorRole === 'student') {
      try {
        const sr = await db.query('SELECT name FROM student_records WHERE id = $1 LIMIT 1', [
          actorId,
        ]);
        if (sr.rows[0]?.name) {
          studentName = String(sr.rows[0].name);
        }
      } catch {
        // fallback to actorId
      }
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    await db.query(
      `INSERT INTO reguler2_question_reports
        (id, student_id, student_name, bab_id, kind, scope, mode_or_format, question_id, question_label, category, description, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'open', $12, $12)`,
      [
        id,
        actorId,
        studentName,
        babId,
        kind,
        scope,
        modeOrFormat,
        questionId,
        questionLabel,
        category,
        description,
        now,
      ]
    );

    return res.status(200).json({ ok: true, id });
  }

  if (action === 'update-question-report') {
    if (!canAdminShorof) {
      return res.status(403).json({
        error: 'Hanya Superadmin atau Admin Shorof yang dapat memperbarui status laporan.',
      });
    }
    const reportId =
      typeof req.body?.reportId === 'string' ? req.body.reportId.trim().slice(0, 128) : '';
    const status = req.body?.status === 'resolved' ? 'resolved' : 'open';
    const adminNote =
      typeof req.body?.adminNote === 'string' ? req.body.adminNote.trim().slice(0, 500) : '';
    if (!reportId) {
      return res.status(400).json({ error: 'reportId wajib diisi.' });
    }
    const resolvedBy = status === 'resolved' ? adminActor!.username : null;
    await db.query(
      `UPDATE reguler2_question_reports
       SET status = $2, admin_note = $3, resolved_by = $4, updated_at = NOW()
       WHERE id = $1`,
      [reportId, status, adminNote, resolvedBy]
    );
    return res.status(200).json({ ok: true });
  }

  if (action === 'delete-question-report') {
    if (!canAdminShorof) {
      return res.status(403).json({ error: 'Akses ditolak.' });
    }
    const reportId =
      typeof req.body?.reportId === 'string' ? req.body.reportId.trim().slice(0, 128) : '';
    if (!reportId) {
      return res.status(400).json({ error: 'reportId wajib diisi.' });
    }
    await db.query('DELETE FROM reguler2_question_reports WHERE id = $1', [reportId]);
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'Aksi POST tidak dikenal.' });
}
