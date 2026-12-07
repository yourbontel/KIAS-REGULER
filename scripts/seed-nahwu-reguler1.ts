import dotenv from 'dotenv';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { Pool } from 'pg';
import { INITIAL_STUDENTS } from '../src/data/students.ts';
import { NAHWU_SCORE_LIMITS } from '../src/utils/nahwuGrades.ts';

dotenv.config({ path: '.env.local' });
dotenv.config();

interface NahwuReguler1SeedEntry {
  studentId: string;
  quiz1Score: number | null;
  utsScore: number | null;
}

/**
 * Data nilai Nahwu Reguler 1 (Kuis 1 skala 0–5, UTS skala 0–30).
 * Sumber: rekap NIM 1–59 (dengan penggabungan duplikat Khodijah Siti -> Siti Khodijah r1-51)
 * ditambah UTS Aisyah Hawa (r1-09) dari daftar UTS.
 */
export const NAHWU_REGULER_1_SEED: NahwuReguler1SeedEntry[] = [
  { studentId: 'r1-01', quiz1Score: 5, utsScore: 28 }, // Adhitya Sayyid Fuqaha
  { studentId: 'r1-02', quiz1Score: 5, utsScore: 30 }, // Andry Desmawanto
  { studentId: 'r1-03', quiz1Score: 5, utsScore: 30 }, // Azzahra Katyenka Aqilah Maylia Difya Magenda
  { studentId: 'r1-04', quiz1Score: 5, utsScore: 30 }, // Abdul Karim Al Jabbar
  { studentId: 'r1-05', quiz1Score: 5, utsScore: 30 }, // Abdur Rahim
  { studentId: 'r1-06', quiz1Score: 5, utsScore: 28 }, // Abdurrahman
  { studentId: 'r1-07', quiz1Score: 5, utsScore: 30 }, // Abyaz Fazli Shahzada
  { studentId: 'r1-08', quiz1Score: 5, utsScore: 30 }, // Afriyani
  { studentId: 'r1-09', quiz1Score: null, utsScore: 22 }, // Aisyah Hawa
  { studentId: 'r1-10', quiz1Score: 5, utsScore: 30 }, // Anggi Renaldy Pratama
  { studentId: 'r1-12', quiz1Score: 5, utsScore: 26 }, // Balqis Alhumaira
  { studentId: 'r1-13', quiz1Score: 5, utsScore: 30 }, // Bayu Priyanto
  { studentId: 'r1-14', quiz1Score: 5, utsScore: 30 }, // Bilqis Feiha Banafsaj
  { studentId: 'r1-15', quiz1Score: 4, utsScore: 30 }, // Dany Wildan
  { studentId: 'r1-16', quiz1Score: 5, utsScore: 28 }, // Dede Maulana
  { studentId: 'r1-17', quiz1Score: 5, utsScore: null }, // Dedi Purnomo
  { studentId: 'r1-18', quiz1Score: 5, utsScore: 30 }, // Desriwarni
  { studentId: 'r1-19', quiz1Score: 5, utsScore: 30 }, // Dian Martini
  { studentId: 'r1-20', quiz1Score: 3, utsScore: 20 }, // Fera Afrianty Farid
  { studentId: 'r1-21', quiz1Score: 5, utsScore: 30 }, // Forma Pandu Kharisma
  { studentId: 'r1-22', quiz1Score: 3, utsScore: 30 }, // Gigih Andi Wiguna
  { studentId: 'r1-23', quiz1Score: 5, utsScore: 26 }, // Gunawan Suhari
  { studentId: 'r1-24', quiz1Score: 5, utsScore: null }, // Gusmalik
  { studentId: 'r1-26', quiz1Score: 5, utsScore: 28 }, // Haura Adhwiya
  { studentId: 'r1-27', quiz1Score: 5, utsScore: null }, // Henra Syaputra
  { studentId: 'r1-28', quiz1Score: 5, utsScore: null }, // Islamiyah
  { studentId: 'r1-29', quiz1Score: 5, utsScore: 30 }, // Inayah Lathifa Fitrah
  { studentId: 'r1-30', quiz1Score: 5, utsScore: 30 }, // Jihad Jamlatul Akbar
  { studentId: 'r1-31', quiz1Score: 5, utsScore: 30 }, // Kasmawati
  { studentId: 'r1-32', quiz1Score: 5, utsScore: 28 }, // Kamalludin
  { studentId: 'r1-33', quiz1Score: 4, utsScore: 28 }, // Kasirin
  { studentId: 'r1-34', quiz1Score: 5, utsScore: 30 }, // Kayla Amalia Putri
  { studentId: 'r1-35', quiz1Score: 5, utsScore: 26 }, // Khoirunnisa
  { studentId: 'r1-37', quiz1Score: 5, utsScore: 30 }, // Mainggi Kasmianto
  { studentId: 'r1-39', quiz1Score: 3, utsScore: 30 }, // Muhammad Umar Firas
  { studentId: 'r1-40', quiz1Score: 5, utsScore: 30 }, // Nashira Salsabila Pasjchal
  { studentId: 'r1-41', quiz1Score: 5, utsScore: 28 }, // Naswaa Dheniar Ghinannafsy
  { studentId: 'r1-42', quiz1Score: 5, utsScore: 28 }, // Nike Viviet Juandhini
  { studentId: 'r1-43', quiz1Score: 5, utsScore: 24 }, // Nuhan Yahya Kamil
  { studentId: 'r1-45', quiz1Score: 5, utsScore: 24 }, // Prio Prabowo
  { studentId: 'r1-46', quiz1Score: null, utsScore: 28 }, // Pancaningtyas Agustina
  { studentId: 'r1-47', quiz1Score: 5, utsScore: null }, // Patimah Azzahra
  { studentId: 'r1-48', quiz1Score: 5, utsScore: 28 }, // Ratih Essa Dewi
  { studentId: 'r1-50', quiz1Score: 5, utsScore: 22 }, // Roslinda
  { studentId: 'r1-51', quiz1Score: 5, utsScore: 26 }, // Siti Khodijah
  { studentId: 'r1-53', quiz1Score: 5, utsScore: 30 }, // Shania Chintya Dewi
  { studentId: 'r1-54', quiz1Score: 5, utsScore: 26 }, // Siti Adira Maharani
  { studentId: 'r1-56', quiz1Score: 5, utsScore: 30 }, // Sulthan Muhammad AlFatih
  { studentId: 'r1-57', quiz1Score: 3, utsScore: 24 }, // Sutarno
  { studentId: 'r1-58', quiz1Score: 4, utsScore: 24 }, // Syabil Athar Zaidan Irmasnyah
  { studentId: 'r1-59', quiz1Score: 5, utsScore: null }, // Teten Haryanto
  { studentId: 'r1-60', quiz1Score: 5, utsScore: 30 }, // Tina Fauzi Putri Tewali
  { studentId: 'r1-61', quiz1Score: 5, utsScore: 30 }, // Tonny Marlin
  { studentId: 'r1-62', quiz1Score: 5, utsScore: 30 }, // Yeni Muryani
  { studentId: 'r1-63', quiz1Score: 4, utsScore: 26 }, // Yeni Dwi Puji
  { studentId: 'r1-64', quiz1Score: 5, utsScore: 30 }, // Zul Arsyad Pasaribu
  { studentId: 'r1-65', quiz1Score: 4, utsScore: 22 }, // Tomy Suprayitno
  { studentId: 'r1-66', quiz1Score: 5, utsScore: null }, // Cut Zahara Mutia
  { studentId: 'r1-67', quiz1Score: 5, utsScore: null }, // Pardini Raharja
];

function validateSeedEntries(entries: NahwuReguler1SeedEntry[]) {
  const studentMap = new Map(INITIAL_STUDENTS.map((s) => [s.id, s]));
  const seen = new Set<string>();

  for (const entry of entries) {
    if (seen.has(entry.studentId)) {
      throw new Error(`Duplikat studentId pada seed: ${entry.studentId}`);
    }
    seen.add(entry.studentId);

    const student = studentMap.get(entry.studentId);
    if (!student || student.kelas !== 'Reguler 1' || student.id.startsWith('demo-')) {
      throw new Error(`Siswa tidak valid untuk Nahwu Reguler 1: ${entry.studentId}`);
    }

    if (
      entry.quiz1Score !== null &&
      (!Number.isFinite(entry.quiz1Score) ||
        entry.quiz1Score < 0 ||
        entry.quiz1Score > NAHWU_SCORE_LIMITS.QUIZ_EACH)
    ) {
      throw new Error(`Nilai Kuis 1 tidak valid untuk ${entry.studentId}: ${entry.quiz1Score}`);
    }

    if (
      entry.utsScore !== null &&
      (!Number.isFinite(entry.utsScore) ||
        entry.utsScore < 0 ||
        entry.utsScore > NAHWU_SCORE_LIMITS.UTS)
    ) {
      throw new Error(`Nilai UTS tidak valid untuk ${entry.studentId}: ${entry.utsScore}`);
    }

    if (entry.quiz1Score === null && entry.utsScore === null) {
      throw new Error(`Baris seed kosong seluruhnya untuk ${entry.studentId}`);
    }
  }
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  validateSeedEntries(NAHWU_REGULER_1_SEED);

  const withQuiz1 = NAHWU_REGULER_1_SEED.filter((e) => e.quiz1Score !== null).length;
  const withUts = NAHWU_REGULER_1_SEED.filter((e) => e.utsScore !== null).length;
  const r1Students = INITIAL_STUDENTS.filter(
    (s) => s.kelas === 'Reguler 1' && !s.id.startsWith('demo-')
  );

  console.log(
    `[seed-nahwu-reguler1] Tervalidasi ${NAHWU_REGULER_1_SEED.length} entri nilai (${withQuiz1} Kuis 1, ${withUts} UTS) dari ${r1Students.length} siswa Reguler 1.`
  );

  if (isDryRun) {
    console.log('[seed-nahwu-reguler1] Mode --dry-run aktif: tidak ada perubahan ke database.');
    return;
  }

  const databaseUrl =
    process.env.DATABASE_URL_POOLED ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING;

  if (!databaseUrl) {
    throw new Error(
      'Koneksi database tidak ditemukan. Pastikan DATABASE_URL_POOLED atau DATABASE_URL tersedia di .env.local.'
    );
  }

  const normalizedUrl = (() => {
    try {
      const parsed = new URL(databaseUrl);
      if (!['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
        const mode = parsed.searchParams.get('sslmode');
        if (!mode || ['require', 'prefer', 'verify-ca'].includes(mode)) {
          parsed.searchParams.set('sslmode', 'verify-full');
        }
      }
      return parsed.toString();
    } catch {
      return databaseUrl;
    }
  })();

  const pool = new Pool({
    connectionString: normalizedUrl,
    max: 1,
  });

  const client = await pool.connect();
  try {
    await client.query(`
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
    await client.query(`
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

    await client.query('BEGIN');

    const studentValues: unknown[] = [];
    const studentPlaceholders = INITIAL_STUDENTS.map((student, index) => {
      const offset = index * 6;
      studentValues.push(
        student.id,
        student.name,
        student.kelas,
        student.gender,
        student.kota,
        student.catatan ?? null
      );
      return `($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, NOW())`;
    });

    const insertedStudents = await client.query(
      `INSERT INTO student_records (id, name, kelas, gender, kota, catatan, updated_at)
       VALUES ${studentPlaceholders.join(', ')}
       ON CONFLICT (id) DO NOTHING
       RETURNING id, name`,
      studentValues
    );

    for (const entry of NAHWU_REGULER_1_SEED) {
      await client.query(
        `
        INSERT INTO nahwu_manual_scores (
          student_id, uts_score, uas_score, tugas_score,
          quiz_1_score, quiz_2_score, quiz_3_score, quiz_4_score, updated_at
        )
        VALUES ($1, $2, NULL, NULL, $3, NULL, NULL, NULL, NOW())
        ON CONFLICT (student_id)
        DO UPDATE SET
          uts_score = COALESCE(EXCLUDED.uts_score, nahwu_manual_scores.uts_score),
          quiz_1_score = COALESCE(EXCLUDED.quiz_1_score, nahwu_manual_scores.quiz_1_score),
          updated_at = NOW()
        `,
        [entry.studentId, entry.utsScore, entry.quiz1Score]
      );
    }

    await client.query('COMMIT');

    const countRes = await client.query(
      `SELECT
        COUNT(*)::int AS total_nahwu,
        COUNT(uts_score)::int AS total_uts,
        COUNT(quiz_1_score)::int AS total_q1
       FROM nahwu_manual_scores`
    );
    const r1Res = await client.query(
      `SELECT COUNT(*)::int AS total_r1
       FROM student_records
       WHERE kelas = 'Reguler 1' AND id NOT LIKE 'demo-%'`
    );

    console.log(
      `[seed-nahwu-reguler1] Siswa baru ditambahkan ke student_records: ${insertedStudents.rowCount ?? 0}`
    );
    if (insertedStudents.rows.length > 0) {
      console.log(
        '  -> Ditambahkan:',
        insertedStudents.rows.map((r) => `${r.id} (${r.name})`).join(', ')
      );
    }
    console.log('[seed-nahwu-reguler1] Ringkasan database setelah commit:', {
      totalReguler1NonDemo: r1Res.rows[0].total_r1,
      ...countRes.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  main().catch((error) => {
    console.error('[seed-nahwu-reguler1] Gagal:', error);
    process.exit(1);
  });
}
