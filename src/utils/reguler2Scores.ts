import { PASSING_SCORE } from '../data/students';
import type { Reguler2ExamFormat, Reguler2ExamScope } from '../data/reguler2ExamData';

export type LisanMode = 'flashcard' | 'sambung' | 'gundul';

export interface LisanScoreEntry {
  score: number;
  note: string;
  itemLabel: string;
  updatedAt: string;
}

export type LisanScoreMap = Record<string, LisanScoreEntry>;

export interface TulisScoreEntry {
  score: number;
  correct: number;
  total: number;
  updatedAt: string;
}

export type TulisScoreMap = Record<string, TulisScoreEntry>;

export const LISAN_SCORES_STORAGE_KEY = 'albarkah_r2_lisan_scores_v2';
export const TULIS_SCORES_STORAGE_KEY = 'albarkah_r2_tulis_scores_v1';

export function loadLisanScores(): LisanScoreMap {
  try {
    const raw = localStorage.getItem(LISAN_SCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as LisanScoreMap) : {};
  } catch {
    return {};
  }
}

export function saveLisanScores(map: LisanScoreMap): void {
  try {
    localStorage.setItem(LISAN_SCORES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function loadTulisScores(): TulisScoreMap {
  try {
    const raw = localStorage.getItem(TULIS_SCORES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as TulisScoreMap) : {};
  } catch {
    return {};
  }
}

export function saveTulisScores(map: TulisScoreMap): void {
  try {
    localStorage.setItem(TULIS_SCORES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export interface Reguler2Bab1ScoreSummary {
  tulisAvg: number | null;
  tulisCompleted: number;
  tulisTotal: number;
  lisanAvg: number | null;
  lisanCompleted: number;
  lisanTotal: number;
  finalScore: number | null;
  passed: boolean;
  hasBothComponents: boolean;
}

const ALL_TULIS_FORMATS: Reguler2ExamFormat[] = ['mcq', 'assemble', 'matching', 'tap_word'];
const ALL_LISAN_MODES: LisanMode[] = ['flashcard', 'sambung', 'gundul'];

/**
 * Menghitung rekap Nilai Akhir Ujian Utama Bab 1 per bina' dengan menggabungkan:
 * - Ujian Tulis / Interaktif (rata-rata 4 format: Pilihan Ganda, Rakit Kata, Matching, Tap-the-Word)
 * - Ujian Lisan (rata-rata 3 mode: Flashcard Kilat, Sambung Suara, Kalimat Gundul)
 * Bobot gabungan: 50% Ujian Tulis + 50% Ujian Lisan.
 */
export function computeReguler2Bab1Summary(
  bina: Reguler2ExamScope,
  tulisScores: TulisScoreMap,
  lisanScores: LisanScoreMap
): Reguler2Bab1ScoreSummary {
  const tulisEntries = ALL_TULIS_FORMATS.map((f) => tulisScores[`${bina}:${f}`]).filter(
    Boolean
  ) as TulisScoreEntry[];
  const lisanEntries = ALL_LISAN_MODES.map((m) => lisanScores[`${bina}:${m}`]).filter(
    Boolean
  ) as LisanScoreEntry[];

  const tulisAvg =
    tulisEntries.length > 0
      ? Math.round(tulisEntries.reduce((s, e) => s + e.score, 0) / tulisEntries.length)
      : null;

  const lisanAvg =
    lisanEntries.length > 0
      ? Math.round(lisanEntries.reduce((s, e) => s + e.score, 0) / lisanEntries.length)
      : null;

  const hasBothComponents = tulisAvg !== null && lisanAvg !== null;
  let finalScore: number | null = null;
  if (hasBothComponents) {
    finalScore = Math.round((tulisAvg + lisanAvg) / 2);
  } else if (tulisAvg !== null) {
    finalScore = tulisAvg;
  } else if (lisanAvg !== null) {
    finalScore = lisanAvg;
  }

  return {
    tulisAvg,
    tulisCompleted: tulisEntries.length,
    tulisTotal: ALL_TULIS_FORMATS.length,
    lisanAvg,
    lisanCompleted: lisanEntries.length,
    lisanTotal: ALL_LISAN_MODES.length,
    finalScore,
    passed: finalScore !== null && finalScore >= PASSING_SCORE,
    hasBothComponents,
  };
}
