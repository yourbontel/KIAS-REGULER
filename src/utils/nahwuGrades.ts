import {
  NahwuScoreRecord,
  PASSING_SCORE,
  Student,
  StudentGender,
} from '../data/students';

export const NAHWU_SCORE_LIMITS = {
  UTS: 30,
  UAS: 40,
  TUGAS: 10,
  QUIZ_EACH: 5,
  QUIZ_COUNT: 4,
  QUIZ_TOTAL: 20,
  TOTAL: 100,
} as const;

export interface NahwuGradeSummary {
  utsScore: number | null;
  uasScore: number | null;
  tugasScore: number | null;
  quiz1Score: number | null;
  quiz2Score: number | null;
  quiz3Score: number | null;
  quiz4Score: number | null;
  quizFilledCount: number;
  quizTotal: number | null;
  quizComplete: boolean;
  /** Akumulasi nilai: UTS (maks 30) + UAS (maks 40) + Tugas (maks 10) + 4x Kuis (maks 20) */
  finalScore: number | null;
  /** True hanya bila UTS, UAS, Tugas, dan keempat Kuis sudah terisi semua */
  isComplete: boolean;
  /** True bila semua komponen lengkap dan finalScore >= PASSING_SCORE */
  passed: boolean;
}

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

function normalizeComponent(
  value: number | null | undefined,
  max: number
): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  if (value < 0 || value > max) return null;
  return roundTwoDecimals(value);
}

/** Format nilai angka Nahwu: bilangan bulat tanpa desimal, pecahan maksimal 2 desimal tanpa nol berlebih. */
export function formatNahwuNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  return String(roundTwoDecimals(value));
}

/** Hitung rincian dan total Nilai Akhir Nahwu Reguler 1 (maks 100 poin). */
export function computeNahwuGradeSummary(
  record?: Partial<NahwuScoreRecord> | null
): NahwuGradeSummary {
  const utsScore = normalizeComponent(record?.utsScore, NAHWU_SCORE_LIMITS.UTS);
  const uasScore = normalizeComponent(record?.uasScore, NAHWU_SCORE_LIMITS.UAS);
  const tugasScore = normalizeComponent(record?.tugasScore, NAHWU_SCORE_LIMITS.TUGAS);
  const quiz1Score = normalizeComponent(record?.quiz1Score, NAHWU_SCORE_LIMITS.QUIZ_EACH);
  const quiz2Score = normalizeComponent(record?.quiz2Score, NAHWU_SCORE_LIMITS.QUIZ_EACH);
  const quiz3Score = normalizeComponent(record?.quiz3Score, NAHWU_SCORE_LIMITS.QUIZ_EACH);
  const quiz4Score = normalizeComponent(record?.quiz4Score, NAHWU_SCORE_LIMITS.QUIZ_EACH);

  const quizzes = [quiz1Score, quiz2Score, quiz3Score, quiz4Score];
  const filledQuizzes = quizzes.filter((q): q is number => q !== null);
  const quizFilledCount = filledQuizzes.length;
  const quizTotal =
    quizFilledCount > 0
      ? roundTwoDecimals(filledQuizzes.reduce((sum, q) => sum + q, 0))
      : null;
  const quizComplete = quizFilledCount === NAHWU_SCORE_LIMITS.QUIZ_COUNT;

  const hasAny =
    utsScore !== null ||
    uasScore !== null ||
    tugasScore !== null ||
    quizFilledCount > 0;

  const isComplete =
    utsScore !== null &&
    uasScore !== null &&
    tugasScore !== null &&
    quizComplete;

  const finalScore = hasAny
    ? roundTwoDecimals(
        (utsScore ?? 0) +
          (uasScore ?? 0) +
          (tugasScore ?? 0) +
          (quizTotal ?? 0)
      )
    : null;

  return {
    utsScore,
    uasScore,
    tugasScore,
    quiz1Score,
    quiz2Score,
    quiz3Score,
    quiz4Score,
    quizFilledCount,
    quizTotal,
    quizComplete,
    finalScore,
    isComplete,
    passed: isComplete && finalScore !== null && finalScore >= PASSING_SCORE,
  };
}

export interface RankedNahwuEntry {
  student: Student;
  rank: number | null;
  summary: NahwuGradeSummary;
}

export interface NahwuRankingFilterOptions {
  gender?: 'Semua' | StudentGender;
  search?: string;
  includeDemo?: boolean;
}

export function computeNahwuRankings(
  students: Student[],
  nahwuScoresMap: Record<string, NahwuScoreRecord> = {},
  options: NahwuRankingFilterOptions = {}
): RankedNahwuEntry[] {
  const { gender = 'Semua', search = '', includeDemo = false } = options;
  const q = search.trim().toLowerCase();

  // Filter cohort first (excluding demo accounts by default); apply search AFTER ranking
  const cohort = students.filter((s) => {
    if (!includeDemo && s.id.startsWith('demo-')) return false;
    if (s.kelas !== 'Reguler 1') return false;
    if (gender !== 'Semua' && s.gender !== gender) return false;
    return true;
  });

  const entries: RankedNahwuEntry[] = cohort.map((student) => ({
    student,
    rank: null,
    summary: computeNahwuGradeSummary(nahwuScoresMap[student.id]),
  }));

  entries.sort((a, b) => {
    const aHas = a.summary.finalScore !== null;
    const bHas = b.summary.finalScore !== null;
    if (aHas !== bHas) return aHas ? -1 : 1;
    if ((a.summary.finalScore ?? 0) !== (b.summary.finalScore ?? 0)) {
      return (b.summary.finalScore ?? 0) - (a.summary.finalScore ?? 0);
    }
    if (a.summary.isComplete !== b.summary.isComplete) {
      return a.summary.isComplete ? -1 : 1;
    }
    if ((a.summary.uasScore ?? 0) !== (b.summary.uasScore ?? 0)) {
      return (b.summary.uasScore ?? 0) - (a.summary.uasScore ?? 0);
    }
    return a.student.name.localeCompare(b.student.name, 'id');
  });

  let lastScoreKey: string | null = null;
  let lastRank = 0;
  let scoredCount = 0;

  entries.forEach((entry) => {
    if (entry.summary.finalScore === null) {
      entry.rank = null;
      return;
    }
    scoredCount += 1;
    const scoreKey = `${entry.summary.finalScore}-${entry.summary.isComplete ? 1 : 0}`;
    if (scoreKey === lastScoreKey) {
      entry.rank = lastRank;
    } else {
      entry.rank = scoredCount;
      lastRank = scoredCount;
      lastScoreKey = scoreKey;
    }
  });

  if (!q) return entries;
  return entries.filter(
    (entry) =>
      entry.student.name.toLowerCase().includes(q) ||
      entry.student.kota.toLowerCase().includes(q)
  );
}
