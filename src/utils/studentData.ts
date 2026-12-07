import type {
  ManualScoreRecord,
  NahwuScoreRecord,
  QuizAttempt,
  QuizAttemptReviewItem,
  SetoranRecord,
  Student,
  QuestionIssue,
} from '../data/students';
import type { ExamAccessConfig } from './examAccess';
import type { ResetAttemptsParams } from './attemptFilter';
import { getActiveAuthToken } from './auth';

export interface StudentDataSnapshot {
  attempts: QuizAttempt[];
  setoranMap: Record<string, SetoranRecord>;
  studentRecords: Student[];
  examAccess?: ExamAccessConfig;
  manualScoresMap?: Record<string, ManualScoreRecord>;
  nahwuScoresMap?: Record<string, NahwuScoreRecord>;
  questionIssues?: Record<string, QuestionIssue>;
  authenticated?: boolean;
}

function buildAuthHeaders(explicitToken?: string | null): Record<string, string> {
  const token = explicitToken !== undefined ? explicitToken : getActiveAuthToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export async function loadStudentData(
  authToken?: string | null
): Promise<StudentDataSnapshot> {
  const response = await fetch('/api/student-data', {
    cache: 'no-store',
    credentials: 'same-origin',
    headers: buildAuthHeaders(authToken),
  });
  if (!response.ok) {
    const rawBody = await response.text().catch(() => '');
    let result: { error?: string; code?: string } | null = null;
    try {
      result = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      // Vercel can return an HTML/plain-text platform error before the handler runs.
    }
    const platformMessage = rawBody
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 240);
    throw new Error(
      result?.error ||
        (platformMessage
          ? `Server mengembalikan HTTP ${response.status}: ${platformMessage}`
          : `Gagal memuat data nilai siswa dari server (HTTP ${response.status}).`)
    );
  }
  return response.json();
}

export async function registerUnlistedStudent(
  student: Omit<Student, 'id'>
): Promise<{ student: Student | null; error: string | null }> {
  const { data, error } = await postStudentData<{ ok: boolean; student: Student }>(
    { action: 'register-unlisted-student', student },
    null
  );
  return { student: data?.student ?? null, error };
}

export async function loadAttemptReviewFromDb(
  attemptId: string,
  authToken?: string | null
): Promise<QuizAttemptReviewItem[] | null> {
  const response = await fetch(
    `/api/student-data?attemptId=${encodeURIComponent(attemptId)}`,
    {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(authToken),
    }
  );
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.error || 'Gagal memuat rincian jawaban ujian dari server.');
  }
  const data = (await response.json()) as {
    id: string;
    reviewItems: QuizAttemptReviewItem[] | null;
  };
  return Array.isArray(data.reviewItems) ? data.reviewItems : null;
}

async function postStudentData<T = { ok: boolean }>(
  payload: Record<string, unknown>,
  authToken?: string | null
): Promise<{ data: T | null; error: string | null; status?: number }> {
  try {
    const response = await fetch('/api/student-data', {
      method: 'POST',
      credentials: 'same-origin',
      signal: AbortSignal.timeout(15000),
      headers: {
        'Content-Type': 'application/json',
        ...buildAuthHeaders(authToken),
      },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => null);
    if (response.ok) {
      return { data: result as T, error: null, status: response.status };
    }
    return {
      data: null,
      error: result?.error || 'Gagal menyimpan data ke database.',
      status: response.status,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return {
        data: null,
        error: 'Server terlalu lama merespons. Periksa koneksi database lalu coba lagi.',
      };
    }
    return {
      data: null,
      error: 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.',
    };
  }
}

export async function saveQuizAttemptToDb(
  attempt: QuizAttempt,
  authToken?: string | null
): Promise<{
  error: string | null;
  score?: number;
  correctCount?: number;
  totalQuestions?: number;
}> {
  const { data, error } = await postStudentData<{
    ok: boolean;
    score?: number;
    correctCount?: number;
    totalQuestions?: number;
  }>({ action: 'save-attempt', attempt }, authToken);
  return {
    error,
    score: data?.score,
    correctCount: data?.correctCount,
    totalQuestions: data?.totalQuestions,
  };
}

export async function upsertStudentInDb(
  student: Student,
  adminToken: string | null
): Promise<string | null> {
  const { error } = await postStudentData({ action: 'upsert-student', student }, adminToken);
  return error;
}

export async function clearAttemptsInDb(adminToken: string | null): Promise<string | null> {
  const { error } = await postStudentData({ action: 'clear-attempts' }, adminToken);
  return error;
}

export async function deleteAttemptInDb(
  attemptId: string,
  adminToken: string | null
): Promise<{ deletedIds: string[]; error: string | null }> {
  const { data, error } = await postStudentData<{
    ok: boolean;
    deletedIds?: string[];
  }>({ action: 'delete-attempt', attemptId }, adminToken);
  return { deletedIds: data?.deletedIds ?? [], error };
}

export async function resetStudentAttemptsInDb(
  params: ResetAttemptsParams,
  adminToken: string | null
): Promise<{ deletedIds: string[]; error: string | null }> {
  const payload: Record<string, unknown> = {
    action: 'reset-student-attempts',
  };
  if (params.studentId && params.studentId !== 'all') {
    payload.studentId = params.studentId;
  }
  if (params.studentIds && params.studentIds.length > 0) {
    payload.studentIds = params.studentIds;
  }
  if (params.babId) {
    payload.babId = params.babId;
  }
  if (params.sectionNumber === null) {
    payload.sectionNumber = null;
  } else if (typeof params.sectionNumber === 'number') {
    payload.sectionNumber = params.sectionNumber;
  }
  if (params.tashrifType) {
    payload.tashrifType = params.tashrifType;
  }
  if (params.mode) {
    payload.mode = params.mode;
  }

  const { data, error } = await postStudentData<{
    ok: boolean;
    deletedIds?: string[];
  }>(payload, adminToken);
  return { deletedIds: data?.deletedIds ?? [], error };
}

export async function updateExamAccessInDb(
  config: ExamAccessConfig,
  adminToken: string | null
): Promise<{ examAccess: ExamAccessConfig | null; error: string | null }> {
  const { data, error } = await postStudentData<{
    ok: boolean;
    examAccess: ExamAccessConfig;
  }>({ action: 'update-exam-access', config }, adminToken);
  return { examAccess: data?.examAccess ?? null, error };
}

export interface ManualScoreInputEntry {
  studentId: string;
  utsScore: number | null;
  uasScore: number | null;
}

export async function saveManualScoresInDb(
  entries: ManualScoreInputEntry[],
  adminToken: string | null
): Promise<{ saved: Record<string, ManualScoreRecord | null> | null; error: string | null }> {
  const { data, error } = await postStudentData<{
    ok: boolean;
    saved: Record<string, ManualScoreRecord | null>;
  }>({ action: 'save-manual-scores', entries }, adminToken);
  return { saved: data?.saved ?? null, error };
}

export interface NahwuScoreInputEntry {
  studentId: string;
  utsScore: number | null;
  uasScore: number | null;
  tugasScore: number | null;
  quiz1Score: number | null;
  quiz2Score: number | null;
  quiz3Score: number | null;
  quiz4Score: number | null;
}

export async function saveNahwuScoresInDb(
  entries: NahwuScoreInputEntry[],
  adminToken: string | null
): Promise<{ saved: Record<string, NahwuScoreRecord | null> | null; error: string | null }> {
  const { data, error } = await postStudentData<{
    ok: boolean;
    saved: Record<string, NahwuScoreRecord | null>;
  }>({ action: 'save-nahwu-scores', entries }, adminToken);
  return { saved: data?.saved ?? null, error };
}

export async function saveQuestionIssueInDb(issue: QuestionIssue, adminToken: string | null) {
  return postStudentData<{ ok: boolean; issue: QuestionIssue }>(
    { action: 'upsert-question-issue', issue },
    adminToken
  );
}

export async function deleteQuestionIssueInDb(questionId: string, adminToken: string | null) {
  return postStudentData({ action: 'delete-question-issue', questionId }, adminToken);
}
