import type { QuizAttempt } from '../data/students';

export type SubjectId = 'shorof' | 'nahwu';

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  fullName: string;
  arabicTitle: string;
  subtitle: string;
  description: string;
  statusBadge: string;
  isAvailable: boolean;
}

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'shorof',
    label: 'Shorof',
    fullName: 'Ilmu Shorof',
    arabicTitle: 'عِلْمُ الصَّرْفِ',
    subtitle: 'Tashrif Istilahi & Lughawi · Wazan, Shighat & Mauzun',
    description:
      'Ujian per bab Reguler 1 & 2, tashrif istilahi & lughawi, rekap nilai, UTS/UAS Sem. 1, kontrol akses, dan peringkat Shorof.',
    statusBadge: 'Tersedia',
    isAvailable: true,
  },
  {
    id: 'nahwu',
    label: 'Nahwu',
    fullName: 'Ilmu Nahwu',
    arabicTitle: 'عِلْمُ النَّحْوِ',
    subtitle: 'UTS (30%) · UAS (40%) · Tugas (10%) · 4x Kuis (20%)',
    description:
      'Penilaian Nahwu Reguler 1 aktif (UTS 30, UAS 40, Tugas 10, dan 4x Kuis @ 5 poin). Bagian Reguler 2 menyusul.',
    statusBadge: 'Reguler 1 Aktif',
    isAvailable: true,
  },
];

export const SUBJECT_STORAGE_KEY = 'albarkah_active_subject_v1';

/**
 * Mengambil mata pelajaran aktif terakhir yang tersimpan di browser (jika ada).
 */
export function loadSavedSubject(): SubjectId | null {
  try {
    const raw = localStorage.getItem(SUBJECT_STORAGE_KEY);
    if (raw === 'shorof' || raw === 'nahwu') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

/**
 * Menyimpan atau menghapus pilihan mata pelajaran aktif di browser.
 */
export function saveSubjectChoice(subject: SubjectId | null): void {
  try {
    if (!subject) {
      localStorage.removeItem(SUBJECT_STORAGE_KEY);
    } else {
      localStorage.setItem(SUBJECT_STORAGE_KEY, subject);
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Menentukan mata pelajaran dari sebuah riwayat pengerjaan ujian (default Shorof untuk data lama).
 */
export function getAttemptSubject(
  attempt: Pick<QuizAttempt, 'babId' | 'subject'>
): SubjectId {
  if (attempt.subject === 'nahwu' || attempt.babId.startsWith('nahwu-')) {
    return 'nahwu';
  }
  return 'shorof';
}

export function getSubjectMeta(subject: SubjectId): SubjectMeta {
  return SUBJECTS.find((s) => s.id === subject) ?? SUBJECTS[0];
}
