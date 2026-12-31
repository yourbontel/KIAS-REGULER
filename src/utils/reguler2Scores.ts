import { PASSING_SCORE } from '../data/students';
import {
  makeReguler2ScoreKey,
  type ClientReguler2AnswerPayload,
  type ClientReguler2ExamQuestion,
  type GradedReguler2Record,
  type Reguler2BabId,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';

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
  verificationCode?: string;
}

export type TulisScoreMap = Record<string, TulisScoreEntry>;

export interface LisanRecordingMeta {
  durationSec: number;
  ext: string;
  fileName: string;
  itemLabel: string;
  gradingPrompt?: string;
  sizeBytes: number;
  updatedAt: string;
}

export type LisanRecordingMap = Record<string, LisanRecordingMeta>;

export interface AdminLisanRecordingItem {
  studentId: string;
  studentName: string;
  studentKelas: string;
  studentGender: string;
  babId?: Reguler2BabId;
  scoreKey: string;
  bina: Reguler2ExamScope;
  mode: LisanMode;
  ext: string;
  durationSec: number;
  fileName: string;
  itemLabel: string;
  gradingPrompt: string;
  sizeBytes: number;
  updatedAt: string;
  score: number | null;
  note: string;
}

export type LisanAiConfidence = 'high' | 'medium' | 'low';

export interface GradeLisanAiResponse {
  score: number;
  passed: boolean;
  summaryNote: string;
  detailedFeedback: string;
  confidence: LisanAiConfidence;
  model: string;
  thinkingLevel: string;
}

export interface ServerReguler2ScoresResponse {
  tulisScores: TulisScoreMap;
  lisanScores: LisanScoreMap;
  lisanRecordings?: LisanRecordingMap;
  examOpen: boolean;
  actorId: string;
  actorRole: 'admin' | 'student';
  canGradeLisan: boolean;
}

export interface StartReguler2TulisResponse {
  sessionId: string;
  scope: Reguler2ExamScope;
  format: Reguler2ExamFormat;
  startedAt: string;
  expiresAt: string;
  durationSec: number;
  questions: ClientReguler2ExamQuestion[];
}

export interface SubmitReguler2TulisResponse {
  score: number;
  correctCount: number;
  total: number;
  passed: boolean;
  timedOut: boolean;
  verificationCode: string;
  submittedAt: string;
  updatedAt: string;
  records: GradedReguler2Record[];
}

export const LISAN_SCORES_STORAGE_KEY = 'albarkah_r2_lisan_scores_v2';
export const TULIS_SCORES_STORAGE_KEY = 'albarkah_r2_tulis_scores_v1';

/** Bersihkan cache skor lokal lama agar tidak menimpa data resmi dari server */
export function clearLegacyLocalReguler2Scores(): void {
  try {
    localStorage.removeItem(LISAN_SCORES_STORAGE_KEY);
    localStorage.removeItem(TULIS_SCORES_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export interface FetchReguler2ScoresOptions {
  babId?: Reguler2BabId;
  studentId?: string;
}

export interface Reguler2RankingRow {
  studentId: string;
  bab1Avg: number | null;
  bab2Avg: number | null;
  overallAvg: number | null;
  completedCount: number;
  totalComponents: number;
  lastActivityAt: string | null;
}

export async function fetchReguler2ScoresFromServer(
  options?: FetchReguler2ScoresOptions
): Promise<ServerReguler2ScoresResponse> {
  const params = new URLSearchParams({ action: 'scores' });
  if (options?.babId) params.set('babId', options.babId);
  if (options?.studentId) params.set('studentId', options.studentId);
  const res = await fetch(`/api/reguler2-exam?${params.toString()}`, {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat nilai Reguler 2 (HTTP ${res.status}).`);
  }
  return data as ServerReguler2ScoresResponse;
}

export async function fetchReguler2RankingFromServer(): Promise<{
  rankings: Reguler2RankingRow[];
}> {
  const res = await fetch('/api/reguler2-exam?action=ranking', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat peringkat Reguler 2 (HTTP ${res.status}).`);
  }
  return {
    rankings: Array.isArray(data?.rankings) ? (data.rankings as Reguler2RankingRow[]) : [],
  };
}

export async function startReguler2TulisSession(
  scope: Reguler2ExamScope,
  format: Reguler2ExamFormat,
  babId: Reguler2BabId = 'r2-bab-1'
): Promise<StartReguler2TulisResponse> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'start-tulis', babId, scope, format }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memulai sesi ujian (HTTP ${res.status}).`);
  }
  return data as StartReguler2TulisResponse;
}

export async function submitReguler2TulisSession(
  sessionId: string,
  answers: ClientReguler2AnswerPayload[]
): Promise<SubmitReguler2TulisResponse> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'submit-tulis', sessionId, answers }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal mengirim jawaban ujian (HTTP ${res.status}).`);
  }
  return data as SubmitReguler2TulisResponse;
}

export interface AdminReguler2StudentScores {
  tulisScores: TulisScoreMap;
  lisanScores: LisanScoreMap;
  lisanRecordingKeys: string[];
  lastActivityAt: string | null;
  lastActivityIso: string | null;
}

export interface AdminReguler2RecentSession {
  studentId: string;
  babId?: Reguler2BabId;
  scope: Reguler2ExamScope;
  format: Reguler2ExamFormat;
  score: number;
  correctCount: number;
  totalQuestions: number;
  verificationCode: string;
  submittedAt: string;
  submittedIso: string;
}

export interface AdminReguler2OverviewResponse {
  scoresByStudent: Record<string, AdminReguler2StudentScores>;
  recentTulisSessions: AdminReguler2RecentSession[];
}

export async function fetchAdminReguler2AllScores(): Promise<AdminReguler2OverviewResponse> {
  const res = await fetch('/api/reguler2-exam?action=admin-scores', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat rekap nilai Reguler 2 (HTTP ${res.status}).`);
  }
  return {
    scoresByStudent: (data?.scoresByStudent || {}) as Record<string, AdminReguler2StudentScores>,
    recentTulisSessions: Array.isArray(data?.recentTulisSessions)
      ? (data.recentTulisSessions as AdminReguler2RecentSession[])
      : [],
  };
}

export async function resetAdminReguler2TulisAttempt(params: {
  studentId: string;
  babId?: Reguler2BabId;
  scope?: Reguler2ExamScope;
  format?: Reguler2ExamFormat;
}): Promise<void> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'reset-tulis-attempt', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal mereset ujian tulisan santri (HTTP ${res.status}).`);
  }
}

export async function fetchReguler2TulisReviewFromServer(
  scope: Reguler2ExamScope,
  format: Reguler2ExamFormat,
  studentId?: string,
  babId: Reguler2BabId = 'r2-bab-1'
): Promise<SubmitReguler2TulisResponse> {
  const qs = new URLSearchParams({ action: 'tulis-review', babId, scope, format });
  if (studentId) qs.set('studentId', studentId);
  const res = await fetch(`/api/reguler2-exam?${qs.toString()}`, {
    method: 'GET',
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat kunci jawaban (HTTP ${res.status}).`);
  }
  return data as SubmitReguler2TulisResponse;
}

export async function saveReguler2LisanScoreToServer(params: {
  babId?: Reguler2BabId;
  bina: Reguler2ExamScope;
  mode: LisanMode;
  score: number;
  note: string;
  itemLabel: string;
  studentId?: string;
}): Promise<{ scoreKey: string; entry: LisanScoreEntry }> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'save-lisan-score', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal menyimpan nilai lisan (HTTP ${res.status}).`);
  }
  return data as { scoreKey: string; entry: LisanScoreEntry };
}

export async function gradeReguler2LisanWithAi(params: {
  studentId: string;
  scoreKey: string;
}): Promise<GradeLisanAiResponse> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'grade-lisan-ai',
      studentId: params.studentId,
      scoreKey: params.scoreKey,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal mengoreksi rekaman dengan Gemini AI (HTTP ${res.status}).`);
  }
  return data as GradeLisanAiResponse;
}

export function getLisanRecordingAudioUrl(
  scoreKey: string,
  studentId?: string,
  download = false
): string {
  const params = new URLSearchParams({ action: 'recording-audio', scoreKey });
  if (studentId) params.set('studentId', studentId);
  if (download) params.set('download', '1');
  return `/api/reguler2-exam?${params.toString()}`;
}

export async function saveReguler2LisanRecordingToServer(params: {
  babId?: Reguler2BabId;
  bina: Reguler2ExamScope;
  mode: LisanMode;
  audioBase64: string;
  mimeType: string;
  ext: string;
  durationSec: number;
  fileName: string;
  itemLabel: string;
  gradingPrompt: string;
}): Promise<{ scoreKey: string; recording: LisanRecordingMeta }> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'save-lisan-recording', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal menyimpan rekaman ke database (HTTP ${res.status}).`);
  }
  return data as { scoreKey: string; recording: LisanRecordingMeta };
}

export async function deleteReguler2LisanRecordingFromServer(params: {
  babId?: Reguler2BabId;
  bina: Reguler2ExamScope;
  mode: LisanMode;
  studentId?: string;
}): Promise<void> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete-lisan-recording', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal menghapus rekaman dari database (HTTP ${res.status}).`);
  }
}

export async function fetchAdminLisanRecordings(): Promise<AdminLisanRecordingItem[]> {
  const res = await fetch('/api/reguler2-exam?action=recordings', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat daftar rekaman santri (HTTP ${res.status}).`);
  }
  return Array.isArray(data?.recordings) ? (data.recordings as AdminLisanRecordingItem[]) : [];
}

export async function deleteReguler2LisanScoreFromServer(params: {
  babId?: Reguler2BabId;
  bina: Reguler2ExamScope;
  mode: LisanMode;
  studentId?: string;
}): Promise<void> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete-lisan-score', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal menghapus nilai lisan (HTTP ${res.status}).`);
  }
}

export type Reguler2QuestionReportCategory =
  | 'typo_harakat'
  | 'kunci_salah'
  | 'audio_masalah'
  | 'soal_membingungkan'
  | 'lainnya';

export interface Reguler2ReportTarget {
  babId?: Reguler2BabId;
  kind: 'tulis' | 'lisan';
  scope: Reguler2ExamScope;
  modeOrFormat: Reguler2ExamFormat | LisanMode;
  questionId: string;
  questionLabel: string;
  scopeLabel?: string;
  modeLabel?: string;
}

export interface Reguler2QuestionReportItem {
  id: string;
  studentId: string;
  studentName: string;
  studentKelas: string;
  babId?: Reguler2BabId;
  kind: 'tulis' | 'lisan';
  scope: Reguler2ExamScope;
  modeOrFormat: string;
  questionId: string;
  questionLabel: string;
  category: Reguler2QuestionReportCategory;
  description: string;
  status: 'open' | 'resolved';
  adminNote: string;
  resolvedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function submitReguler2QuestionReport(params: {
  babId?: Reguler2BabId;
  kind: 'tulis' | 'lisan';
  scope: Reguler2ExamScope;
  modeOrFormat: Reguler2ExamFormat | LisanMode;
  questionId: string;
  questionLabel: string;
  category: Reguler2QuestionReportCategory;
  description: string;
}): Promise<{ id: string }> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'report-question-issue', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal mengirim laporan soal (HTTP ${res.status}).`);
  }
  return { id: String(data?.id || '') };
}

export async function fetchAdminReguler2QuestionReports(): Promise<Reguler2QuestionReportItem[]> {
  const res = await fetch('/api/reguler2-exam?action=question-reports', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memuat laporan soal (HTTP ${res.status}).`);
  }
  return Array.isArray(data?.reports) ? (data.reports as Reguler2QuestionReportItem[]) : [];
}

export async function updateAdminReguler2QuestionReport(params: {
  reportId: string;
  status: 'open' | 'resolved';
  adminNote?: string;
}): Promise<void> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'update-question-report', ...params }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal memperbarui laporan soal (HTTP ${res.status}).`);
  }
}

export async function deleteAdminReguler2QuestionReport(reportId: string): Promise<void> {
  const res = await fetch('/api/reguler2-exam', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'delete-question-report', reportId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Gagal menghapus laporan soal (HTTP ${res.status}).`);
  }
}

export interface Reguler2Bab1ScoreSummary {
  tulisAvg: number | null;
  tulisCompleted: number;
  tulisTotal: number;
  tulisComplete: boolean;
  lisanAvg: number | null;
  lisanCompleted: number;
  lisanTotal: number;
  lisanComplete: boolean;
  finalScore: number | null;
  passed: boolean;
  hasBothComponents: boolean;
}

const ALL_TULIS_FORMATS: Reguler2ExamFormat[] = ['mcq', 'assemble', 'matching', 'tap_word'];
const ALL_LISAN_MODES: LisanMode[] = ['flashcard', 'sambung', 'gundul'];

export function computeReguler2Bab1Summary(
  bina: Reguler2ExamScope,
  tulisScores: TulisScoreMap,
  lisanScores: LisanScoreMap,
  babId: Reguler2BabId = 'r2-bab-1'
): Reguler2Bab1ScoreSummary {
  const tulisEntries = ALL_TULIS_FORMATS.map(
    (f) => tulisScores[makeReguler2ScoreKey(babId, bina, f)]
  ).filter(Boolean) as TulisScoreEntry[];
  const lisanEntries = ALL_LISAN_MODES.map(
    (m) => lisanScores[makeReguler2ScoreKey(babId, bina, m)]
  ).filter(Boolean) as LisanScoreEntry[];

  const tulisAvg =
    tulisEntries.length > 0
      ? Math.round(tulisEntries.reduce((s, e) => s + e.score, 0) / tulisEntries.length)
      : null;

  const lisanAvg =
    lisanEntries.length > 0
      ? Math.round(lisanEntries.reduce((s, e) => s + e.score, 0) / lisanEntries.length)
      : null;

  const tulisComplete = tulisEntries.length === ALL_TULIS_FORMATS.length;
  const lisanComplete = lisanEntries.length === ALL_LISAN_MODES.length;
  const hasBothComponents = tulisComplete && lisanComplete;
  const finalScore =
    hasBothComponents && tulisAvg !== null && lisanAvg !== null
      ? Math.round((tulisAvg + lisanAvg) / 2)
      : null;

  return {
    tulisAvg,
    tulisCompleted: tulisEntries.length,
    tulisTotal: ALL_TULIS_FORMATS.length,
    tulisComplete,
    lisanAvg,
    lisanCompleted: lisanEntries.length,
    lisanTotal: ALL_LISAN_MODES.length,
    lisanComplete,
    finalScore,
    passed: finalScore !== null && finalScore >= PASSING_SCORE,
    hasBothComponents,
  };
}
