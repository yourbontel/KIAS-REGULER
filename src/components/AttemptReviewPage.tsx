import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ChevronLeft, GraduationCap, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  INITIAL_STUDENTS,
  PASSING_SCORE,
  QuizAttempt,
  QuizAttemptReviewItem,
  Student,
} from '../data/students';
import { ALL_SHOROF_BABS } from '../data/shorofData';
import { EXAM_SECTIONS } from '../utils/quizGenerator';
import { canAdminAccessSubject, getInitialSession, getShortAdminLabel } from '../utils/auth';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  isExamSectionOpen,
} from '../utils/examAccess';
import {
  buildExamUrl,
  loadLocalAttempts,
  loadLocalStudents,
  mergeStudentRecords,
} from '../utils/examSession';
import { loadAttemptReviewFromDb, loadStudentData } from '../utils/studentData';
import { ExamResultReview } from './ExamResultReview';

export const AttemptReviewPage: React.FC = () => {
  const [session] = useState(() => getInitialSession());
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const attemptId = urlParams.get('id') || '';
  const returnSection = urlParams.get('from') || '';

  const [students, setStudents] = useState<Student[]>(() => loadLocalStudents());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadLocalAttempts());
  const [examAccess, setExamAccess] = useState<ExamAccessConfig>(DEFAULT_EXAM_ACCESS);
  const [loadingData, setLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [reviewItems, setReviewItems] = useState<QuizAttemptReviewItem[] | null>(null);
  const [loadingReview, setLoadingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchedReviewForIdRef = useRef<string | null>(null);

  const fetchSnapshot = useCallback(async () => {
    setLoadingData(true);
    setLoadError(null);
    try {
      const data = await loadStudentData();
      if (data.authenticated === false) {
        setLoadError('Sesi login Anda telah berakhir. Silakan login kembali di halaman utama.');
        return;
      }
      // Preserve locally cached reviewItems when refreshing attempt summaries
      setAttempts((prev) => {
        const cachedById = new Map(
          prev.filter((a) => a.reviewItems?.length).map((a) => [a.id, a.reviewItems])
        );
        return data.attempts.map((a) => {
          const cached = cachedById.get(a.id);
          return cached ? { ...a, reviewItems: cached } : a;
        });
      });
      setStudents(mergeStudentRecords(INITIAL_STUDENTS, data.studentRecords));
      if (data.examAccess) {
        setExamAccess(data.examAccess);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal memuat data riwayat ujian dari server.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void fetchSnapshot();
  }, [fetchSnapshot]);

  const targetAttempt = useMemo(() => {
    if (!session || !attemptId) return undefined;
    const found = attempts.find((a) => a.id === attemptId);
    if (!found) return undefined;
    if (session.role === 'student' && found.studentId !== session.studentId) {
      return undefined;
    }
    return found;
  }, [session, attempts, attemptId]);

  const targetStudent = useMemo(() => {
    if (!targetAttempt) return undefined;
    return students.find((s) => s.id === targetAttempt.studentId);
  }, [students, targetAttempt]);

  const targetBab = useMemo(() => {
    if (!targetAttempt) return undefined;
    return ALL_SHOROF_BABS.find((b) => b.id === targetAttempt.babId);
  }, [targetAttempt]);

  const fetchReview = useCallback(async (attempt: QuizAttempt, force = false) => {
    if (!force && fetchedReviewForIdRef.current === attempt.id) return;
    fetchedReviewForIdRef.current = attempt.id;

    if (attempt.reviewItems && attempt.reviewItems.length > 0) {
      setReviewItems(attempt.reviewItems);
      setLoadingReview(false);
      setReviewError(null);
      return;
    }
    if (attempt.hasReview === false) {
      setReviewItems(null);
      setLoadingReview(false);
      setReviewError(null);
      return;
    }

    setLoadingReview(true);
    setReviewError(null);
    try {
      const loaded = await loadAttemptReviewFromDb(attempt.id);
      setReviewItems(loaded);
    } catch (err) {
      fetchedReviewForIdRef.current = null;
      setReviewError(
        err instanceof Error ? err.message : 'Gagal memuat rincian jawaban ujian.'
      );
    } finally {
      setLoadingReview(false);
    }
  }, []);

  useEffect(() => {
    if (!targetAttempt) return;
    void fetchReview(targetAttempt);
  }, [targetAttempt, fetchReview]);

  const navigateBackToHome = () => {
    if (returnSection && /^[a-z0-9_]+$/i.test(returnSection)) {
      window.location.assign(`/?section=${encodeURIComponent(returnSection)}`);
      return;
    }
    window.location.assign('/');
  };

  const renderHeader = () => (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#D6D3CD]">
      <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <a
          href="/"
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap min-h-[40px] inline-flex items-center"
        >
          KIAS Reguler
        </a>

        {session && (
          <div className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold border bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] max-w-[260px]">
            {session.role === 'superadmin' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">
              {session.role === 'superadmin'
                ? targetStudent
                  ? `${getShortAdminLabel(session)} (${targetStudent.name})`
                  : getShortAdminLabel(session)
                : targetStudent?.name || 'Siswa'}
            </span>
          </div>
        )}
      </div>
    </header>
  );

  if (!session || !canAdminAccessSubject(session, 'shorof')) {
    const isRestrictedNahwuAdmin = session?.role === 'superadmin';
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#D6D3CD] rounded-xl p-6 text-center space-y-4">
            <h1 className="text-lg font-semibold text-[#0F172A]">
              {isRestrictedNahwuAdmin ? 'Akses Terbatas (Khusus Shorof)' : 'Sesi Login Tidak Ditemukan'}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {isRestrictedNahwuAdmin
                ? 'Akun Admin Nahwu tidak memiliki akses ke rincian soal maupun jawaban ujian Bagian Shorof.'
                : 'Silakan masuk terlebih dahulu melalui halaman utama untuk melihat jawaban ujian.'}
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              Kembali ke Halaman Utama
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (loadingData && !targetAttempt) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-16 flex items-center justify-center">
          <div className="bg-white border border-[#D6D3CD] rounded-xl px-6 py-5 text-xs sm:text-sm text-[#475569]">
            Memuat rincian jawaban ujian...
          </div>
        </main>
      </div>
    );
  }

  if (loadError && !targetAttempt) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#FDE68A] rounded-xl p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Gagal Memuat Data Ujian</h1>
            <p className="text-xs sm:text-sm text-[#475569]">{loadError}</p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void fetchSnapshot()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Coba Lagi
              </button>
              <button
                type="button"
                onClick={navigateBackToHome}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
              >
                Halaman Utama
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!targetAttempt) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#D6D3CD] rounded-xl p-6 text-center space-y-4">
            <h1 className="text-lg font-semibold text-[#0F172A]">Data Jawaban Tidak Ditemukan</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              Riwayat ujian tidak tersedia atau tidak dapat diakses dari akun ini.
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              Kembali ke Halaman Utama
            </button>
          </div>
        </main>
      </div>
    );
  }

  const sectionMeta = targetAttempt.sectionNumber
    ? EXAM_SECTIONS.find((s) => s.number === targetAttempt.sectionNumber)
    : undefined;

  const canRetryNonSectioned =
    Boolean(targetBab && !targetBab.sectionedExam && targetStudent) &&
    isExamSectionOpen(examAccess, targetStudent!.kelas, targetBab!.id, null);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
      {renderHeader()}

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
              <span className="font-semibold text-[#065F46]">
                {targetBab?.kode || targetAttempt.babLabel}
              </span>
              {targetBab && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{targetBab.kategori}</span>
                </>
              )}
              {targetStudent && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#0F172A]">
                    Peserta: {targetStudent.name}
                  </span>
                </>
              )}
            </div>
            <h1 className="text-lg sm:text-xl font-semibold text-[#0F172A] mt-1 flex flex-wrap items-center gap-2">
              <span>Hasil Ujian {targetBab?.kode || targetAttempt.babLabel}</span>
              {targetBab && (
                <>
                  <span dir="rtl" lang="ar" className="font-arabic text-2xl leading-[1.9] py-0.5 text-[#065F46]">
                    {targetBab.wazanAr}
                  </span>
                  <span className="text-sm font-medium text-[#475569]">
                    ({targetBab.wazanLatin})
                  </span>
                </>
              )}
            </h1>
            {sectionMeta && (
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded">
                {sectionMeta.groupName} · {sectionMeta.title}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={navigateBackToHome}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Kembali
          </button>
        </div>

        <ExamResultReview
          title={`Nilai ${targetBab?.kode || targetAttempt.babLabel}${
            sectionMeta
              ? ` · ${sectionMeta.groupName} Bagian ${sectionMeta.localNumber}`
              : ''
          }`}
          studentName={targetStudent?.name}
          timestamp={targetAttempt.timestamp}
          score={targetAttempt.score}
          correctCount={targetAttempt.correctCount}
          totalQuestions={targetAttempt.totalQuestions}
          passed={targetAttempt.score >= PASSING_SCORE}
          reviewItems={reviewItems}
          loadingReview={loadingReview}
          reviewError={reviewError}
          onRetryLoadReview={() => void fetchReview(targetAttempt, true)}
          onRetryExam={
            canRetryNonSectioned && targetBab
              ? () =>
                  window.location.assign(
                    buildExamUrl({
                      babId: targetBab.id,
                      studentId:
                        session.role === 'superadmin' ? targetAttempt.studentId : null,
                    })
                  )
              : undefined
          }
          retryLabel="Ujian Ulang Bab Ini"
          onBack={navigateBackToHome}
          backLabel="Kembali"
        />
      </main>
    </div>
  );
};
