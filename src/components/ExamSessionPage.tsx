import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Lock,
  Flag,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  INITIAL_STUDENTS,
  PASSING_SCORE,
  QuizAttempt,
  QuizAttemptReviewItem,
  Student,
} from '../data/students';
import { ALL_SHOROF_BABS, getBabsForClass, ShorofBab } from '../data/shorofData';
import {
  EXAM_SECTIONS,
  QuizQuestion,
  generateBabExamQuestions,
} from '../utils/quizGenerator';
import { canAdminAccessSubject, getInitialSession, getShortAdminLabel } from '../utils/auth';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  isExamSectionOpen,
} from '../utils/examAccess';
import {
  clearExamDraft,
  loadExamDraft,
  loadLocalAttempts,
  loadLocalStudents,
  mergeStudentRecords,
  saveExamDraft,
  saveLocalAttempts,
} from '../utils/examSession';
import {
  loadAttemptReviewFromDb,
  loadStudentData,
  saveQuizAttemptToDb,
} from '../utils/studentData';
import { ExamResultReview } from './ExamResultReview';
import { ArabicInlineText } from './ArabicInlineText';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function hasArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function sectionLabel(sectionNumber?: number | null): string {
  if (!sectionNumber) return '';
  const meta = EXAM_SECTIONS.find((s) => s.number === sectionNumber);
  return meta ? `${meta.groupName} Bagian ${meta.localNumber}` : `Bagian ${sectionNumber}`;
}

interface ExamResultSummary {
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  reviewItems: QuizAttemptReviewItem[];
}

export const ExamSessionPage: React.FC = () => {
  const [session] = useState(() => getInitialSession());
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const babId = urlParams.get('bab') || '';
  const bagianParam = urlParams.get('bagian');
  const parsedBagian =
    bagianParam && /^\d+$/.test(bagianParam) ? Number(bagianParam) : null;
  const requestedSection =
    parsedBagian !== null && parsedBagian >= 1 && parsedBagian <= 12 ? parsedBagian : null;
  const requestedStudentId = urlParams.get('student') || '';

  const [students, setStudents] = useState<Student[]>(() => loadLocalStudents());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadLocalAttempts());
  const [examAccess, setExamAccess] = useState<ExamAccessConfig>(DEFAULT_EXAM_ACCESS);
  const [loadingRemote, setLoadingRemote] = useState(true);
  const [remoteLoadError, setRemoteLoadError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [examInitialized, setExamInitialized] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [markedQuestions, setMarkedQuestions] = useState<number[]>([]);
  const [submittedResult, setSubmittedResult] = useState<ExamResultSummary | null>(null);
  const [pendingAttempt, setPendingAttempt] = useState<QuizAttempt | null>(null);
  const [existingReviewItems, setExistingReviewItems] = useState<QuizAttemptReviewItem[] | null>(
    null
  );
  const [existingReviewLoading, setExistingReviewLoading] = useState(false);
  const [existingReviewError, setExistingReviewError] = useState<string | null>(null);

  const [submitWarning, setSubmitWarning] = useState<string | null>(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isSavingSubmit, setIsSavingSubmit] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const submittingRef = useRef(false);
  const allowUnloadRef = useRef(false);

  const targetBab: ShorofBab | undefined = useMemo(
    () => ALL_SHOROF_BABS.find((b) => b.id === babId),
    [babId]
  );

  const activeSectionNumber =
    targetBab?.sectionedExam && requestedSection ? requestedSection : null;

  const missingRequiredSection = Boolean(targetBab?.sectionedExam && !activeSectionNumber);

  const activeStudent: Student | undefined = useMemo(() => {
    if (!session) return undefined;
    if (session.role === 'student') {
      return students.find((s) => s.id === session.studentId);
    }
    if (requestedStudentId) {
      return students.find((s) => s.id === requestedStudentId);
    }
    return undefined;
  }, [session, students, requestedStudentId]);

  const isBabValidForStudentClass = useMemo(() => {
    if (!targetBab || !activeStudent) return false;
    return getBabsForClass(activeStudent.kelas).some((b) => b.id === targetBab.id);
  }, [targetBab, activeStudent]);

  const fetchRemoteData = useCallback(async () => {
    setLoadingRemote(true);
    setRemoteLoadError(null);
    try {
      const data = await loadStudentData();
      if (data.authenticated === false) {
        setRemoteLoadError(
          'Sesi login Anda telah berakhir. Silakan login kembali di halaman utama sebelum mengerjakan ujian.'
        );
        return;
      }
      setAttempts(data.attempts);
      setStudents(mergeStudentRecords(INITIAL_STUDENTS, data.studentRecords));
      if (data.examAccess) {
        setExamAccess(data.examAccess);
      }
      saveLocalAttempts(data.attempts);
    } catch (err) {
      setRemoteLoadError(
        err instanceof Error
          ? err.message
          : 'Gagal memverifikasi status akses ujian dari server. Periksa koneksi internet lalu coba lagi.'
      );
    } finally {
      setLoadingRemote(false);
    }
  }, []);

  useEffect(() => {
    void fetchRemoteData();
  }, [fetchRemoteData]);

  const existingSectionAttempt = useMemo(() => {
    if (!activeStudent || !targetBab?.sectionedExam || !activeSectionNumber) {
      return undefined;
    }
    return attempts.find(
      (a) =>
        a.studentId === activeStudent.id &&
        a.babId === targetBab.id &&
        a.sectionNumber === activeSectionNumber
    );
  }, [attempts, activeStudent, targetBab, activeSectionNumber]);

  const isTargetExamOpen = useMemo(() => {
    if (!targetBab || !activeStudent || !isBabValidForStudentClass || missingRequiredSection) {
      return false;
    }
    return isExamSectionOpen(
      examAccess,
      activeStudent.kelas,
      targetBab.id,
      activeSectionNumber
    );
  }, [examAccess, targetBab, activeSectionNumber, activeStudent, isBabValidForStudentClass, missingRequiredSection]);

  // Initialize or restore draft once remote check completes cleanly
  useEffect(() => {
    if (loadingRemote || remoteLoadError || !targetBab || !activeStudent || missingRequiredSection || !isBabValidForStudentClass) {
      return;
    }
    if (existingSectionAttempt) {
      clearExamDraft(activeStudent.id, targetBab.id, activeSectionNumber);
      setExamInitialized(true);
      return;
    }
    if (!isTargetExamOpen) {
      clearExamDraft(activeStudent.id, targetBab.id, activeSectionNumber);
      setExamInitialized(true);
      return;
    }
    if (submittedResult || pendingAttempt || questions.length > 0) {
      setExamInitialized(true);
      return;
    }

    const draft = loadExamDraft(activeStudent.id, targetBab.id, activeSectionNumber);
    if (draft) {
      startedAtRef.current = draft.startedAt || new Date().toISOString();
      setQuestions(draft.questions);
      setAnswers(draft.answers);
      setMarkedQuestions(draft.markedQuestions ?? []);
      setCurrentIdx(
        Math.min(Math.max(0, draft.currentIdx || 0), draft.questions.length - 1)
      );
      setExamInitialized(true);
      return;
    }

    const allQuestions = generateBabExamQuestions(targetBab.id);
    const generated =
      targetBab.sectionedExam && activeSectionNumber
        ? allQuestions.filter((q) => q.sectionNumber === activeSectionNumber)
        : allQuestions;
    const nowIso = new Date().toISOString();
    startedAtRef.current = nowIso;
    setQuestions(generated);
    setAnswers({});
    setMarkedQuestions([]);
    setCurrentIdx(0);
    setExamInitialized(true);
    if (generated.length > 0) {
      saveExamDraft({
        studentId: activeStudent.id,
        babId: targetBab.id,
        sectionNumber: activeSectionNumber,
        questions: generated,
        answers: {},
        markedQuestions: [],
        currentIdx: 0,
        startedAt: nowIso,
      });
    }
  }, [
    loadingRemote,
    remoteLoadError,
    targetBab,
    activeStudent,
    activeSectionNumber,
    missingRequiredSection,
    isBabValidForStudentClass,
    existingSectionAttempt,
    isTargetExamOpen,
    submittedResult,
    pendingAttempt,
    questions.length,
  ]);

  // Persist in-progress answers & currentIdx without overwriting startedAt
  useEffect(() => {
    if (
      loadingRemote ||
      remoteLoadError ||
      !targetBab ||
      !activeStudent ||
      questions.length === 0 ||
      submittedResult ||
      existingSectionAttempt
    ) {
      return;
    }
    saveExamDraft({
      studentId: activeStudent.id,
      babId: targetBab.id,
      sectionNumber: activeSectionNumber,
      questions,
      answers,
      markedQuestions,
      currentIdx,
      startedAt: startedAtRef.current,
    });
  }, [
    loadingRemote,
    remoteLoadError,
    targetBab,
    activeStudent,
    activeSectionNumber,
    questions,
    answers,
    markedQuestions,
    currentIdx,
    submittedResult,
    existingSectionAttempt,
  ]);

  // Warn user on browser close/reload while exam is actively in progress
  useEffect(() => {
    const isInProgress =
      !submittedResult && !existingSectionAttempt && questions.length > 0 && !remoteLoadError;
    if (!isInProgress) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (allowUnloadRef.current) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [submittedResult, existingSectionAttempt, questions.length, remoteLoadError]);

  // Escape key closes open confirmation modals or mobile navigator drawer
  useEffect(() => {
    if (!showSubmitConfirm && !showExitConfirm && !mobileNavOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSubmitConfirm(false);
        setShowExitConfirm(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSubmitConfirm, showExitConfirm, mobileNavOpen]);

  // Load review items if a sectioned attempt was already completed prior to refresh
  useEffect(() => {
    if (!existingSectionAttempt || submittedResult) return;
    if (existingSectionAttempt.reviewItems?.length) {
      setExistingReviewItems(existingSectionAttempt.reviewItems);
      return;
    }
    if (existingSectionAttempt.hasReview === false) {
      setExistingReviewItems(null);
      return;
    }
    let cancelled = false;
    setExistingReviewLoading(true);
    setExistingReviewError(null);
    void loadAttemptReviewFromDb(existingSectionAttempt.id)
      .then((items) => {
        if (!cancelled) {
          setExistingReviewItems(items);
          setExistingReviewLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setExistingReviewLoading(false);
          setExistingReviewError(
            err instanceof Error ? err.message : 'Gagal memuat rincian jawaban ujian.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [existingSectionAttempt, submittedResult]);

  const navigateBackToHome = () => {
    window.location.assign('/');
  };

  const answeredCount = Object.keys(answers).length;
  const activeSectionMeta = activeSectionNumber
    ? EXAM_SECTIONS.find((s) => s.number === activeSectionNumber)
    : undefined;

  const questionGenerationError =
    examInitialized && !existingSectionAttempt && !submittedResult && !pendingAttempt && questions.length === 0;

  const handleSelectAnswer = (questionIndex: number, optionId: string) => {
    if (submittedResult || pendingAttempt || isSavingSubmit) return;
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionId }));
    setSubmitWarning(null);
  };

  const handleToggleQuestionMark = (questionIndex: number) => {
    if (submittedResult || pendingAttempt || isSavingSubmit) return;
    setMarkedQuestions((prev) =>
      prev.includes(questionIndex)
        ? prev.filter((index) => index !== questionIndex)
        : [...prev, questionIndex].sort((a, b) => a - b)
    );
  };

  const handleRequestSubmitExam = () => {
    if (!targetBab || !activeStudent || isSavingSubmit || submittingRef.current) return;
    if (answeredCount < questions.length) {
      const unansweredNums = questions
        .map((_, idx) => (answers[idx] ? null : idx + 1))
        .filter((n): n is number => n !== null);
      setSubmitWarning(
        `Masih ada ${unansweredNums.length} soal belum dijawab (Nomor: ${unansweredNums.join(', ')}). Silakan lengkapi semua soal sebelum mengumpulkan.`
      );
      return;
    }
    setSubmitWarning(null);
    setShowSubmitConfirm(true);
  };

  const submitEntryToServer = async (entry: QuizAttempt) => {
    if (!targetBab || !activeStudent || submittingRef.current) return;
    submittingRef.current = true;
    setIsSavingSubmit(true);
    setSaveError(null);

    try {
      const result = await saveQuizAttemptToDb(entry);
      if (result.error) {
        setPendingAttempt(entry);
        setSaveError(result.error);
        return;
      }

      const finalScore = result.score ?? entry.score;
      const finalCorrect = result.correctCount ?? entry.correctCount;
      const finalTotal = result.totalQuestions ?? entry.totalQuestions;
      const savedEntry: QuizAttempt = {
        ...entry,
        score: finalScore,
        correctCount: finalCorrect,
        totalQuestions: finalTotal,
      };

      const nextAttempts = [savedEntry, ...attempts];
      setAttempts(nextAttempts);
      saveLocalAttempts(nextAttempts);
      clearExamDraft(activeStudent.id, targetBab.id, activeSectionNumber);
      setPendingAttempt(null);
      setSubmittedResult({
        score: finalScore,
        correctCount: finalCorrect,
        totalQuestions: finalTotal,
        passed: finalScore >= PASSING_SCORE,
        reviewItems: savedEntry.reviewItems || [],
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      submittingRef.current = false;
      setIsSavingSubmit(false);
    }
  };

  const confirmSubmitExam = async () => {
    if (!targetBab || !activeStudent || isSavingSubmit || submittingRef.current) return;
    if (answeredCount < questions.length) {
      setShowSubmitConfirm(false);
      handleRequestSubmitExam();
      return;
    }
    setShowSubmitConfirm(false);

    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctOptionId) {
        correctCount += 1;
      }
    });

    const totalQuestions = Math.max(1, questions.length);
    const score = Math.round((correctCount / totalQuestions) * 100);
    const reviewItems: QuizAttemptReviewItem[] = questions.map((q, idx) => ({
      questionId: q.id,
      sectionNumber: q.sectionNumber,
      sectionTitle: q.sectionTitle,
      babKode: q.babKode,
      promptId: q.promptId,
      arabicHighlight: q.arabicHighlight,
      arabicSubtext: q.arabicSubtext,
      options: q.options.map((o) => ({
        id: o.id,
        textAr: o.textAr,
        ...(o.displaySub ? { displaySub: o.displaySub } : {}),
        ...(o.textSub ? { textSub: o.textSub } : {}),
      })),
      selectedOptionId: answers[idx] || '',
      correctOptionId: q.correctOptionId,
      explanation: q.explanation,
      markedAsProblem: markedQuestions.includes(idx),
    }));

    const now = new Date();
    const formattedTime = now.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const entry: QuizAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      studentId: activeStudent.id,
      timestamp: formattedTime,
      subject: 'shorof',
      babId: targetBab.id,
      babLabel: activeSectionNumber
        ? `${targetBab.kode} · ${sectionLabel(activeSectionNumber)}`
        : targetBab.kode,
      sectionNumber: activeSectionNumber ?? undefined,
      mode: 'ujian_bab',
      score,
      correctCount,
      totalQuestions,
      hasReview: true,
      reviewItems,
    };

    await submitEntryToServer(entry);
  };

  const handleRetryNonSectionedExam = () => {
    if (!targetBab || !activeStudent || activeSectionNumber || targetBab.sectionedExam) return;
    const generated = generateBabExamQuestions(targetBab.id);
    const nowIso = new Date().toISOString();
    startedAtRef.current = nowIso;
    setSubmittedResult(null);
    setPendingAttempt(null);
    setSaveError(null);
    setSubmitWarning(null);
    setQuestions(generated);
    setAnswers({});
    setMarkedQuestions([]);
    setCurrentIdx(0);
    saveExamDraft({
      studentId: activeStudent.id,
      babId: targetBab.id,
      sectionNumber: null,
      questions: generated,
      answers: {},
      markedQuestions: [],
      currentIdx: 0,
      startedAt: nowIso,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderHeader = () => (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#D6D3CD]">
      <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <a
          href="/"
          onClick={(e) => {
            if (!submittedResult && !existingSectionAttempt && questions.length > 0) {
              e.preventDefault();
              setShowExitConfirm(true);
            }
          }}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap min-h-[40px] inline-flex items-center"
        >
          KIAS Reguler
        </a>

        {activeStudent && session && (
          <div className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold border bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] max-w-[220px] sm:max-w-[260px]">
            {session.role === 'superadmin' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">
              {session.role === 'superadmin'
                ? `${getShortAdminLabel(session)} (${activeStudent.name})`
                : activeStudent.name}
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
                ? 'Akun Admin Nahwu tidak memiliki akses ke halaman ujian Bagian Shorof.'
                : 'Silakan masuk terlebih dahulu melalui halaman utama untuk mengerjakan ujian.'}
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

  if (loadingRemote) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-16 flex items-center justify-center">
          <div className="bg-white border border-[#D6D3CD] rounded-xl px-6 py-5 text-xs sm:text-sm text-[#475569]">
            Memuat data ujian...
          </div>
        </main>
      </div>
    );
  }

  if (remoteLoadError) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#FDE68A] rounded-xl p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Tidak Dapat Memverifikasi Ujian</h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{remoteLoadError}</p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => void fetchRemoteData()}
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

  if (!activeStudent) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#D6D3CD] rounded-xl p-6 text-center space-y-4">
            <h1 className="text-lg font-semibold text-[#0F172A]">Data Peserta Tidak Ditemukan</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {session.role === 'superadmin'
                ? 'Sertakan parameter peserta yang valid untuk membuka pratinjau ujian.'
                : 'Akun siswa tidak ditemukan di daftar terdaftar. Silakan login kembali melalui halaman utama.'}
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

  if (!targetBab || !isBabValidForStudentClass) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#D6D3CD] rounded-xl p-6 text-center space-y-4">
            <h1 className="text-lg font-semibold text-[#0F172A]">Bab Ujian Tidak Tersedia</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              Data bab ujian yang diminta tidak tersedia untuk kelas {activeStudent.kelas}. Silakan pilih bab dari halaman daftar ujian.
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              Kembali ke Daftar Bab
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (missingRequiredSection) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#FDE68A] rounded-xl p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Pilih Bagian Ujian Terlebih Dahulu</h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Ujian <strong>{targetBab.kode}</strong> wajib dikerjakan per bagian (Bagian 1–12). Silakan pilih bagian ujian dari halaman Daftar Bab.
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Kembali ke Daftar Bab
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!existingSectionAttempt && !isTargetExamOpen) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
        {renderHeader()}
        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-white border border-[#FECACA] rounded-xl p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-lg bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-semibold text-[#0F172A]">Akses Soal Ditutup</h1>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              Akses soal untuk <strong>{targetBab.kode}</strong>
              {activeSectionNumber ? ` (${sectionLabel(activeSectionNumber)})` : ''} sedang
              ditutup oleh Admin. Silakan hubungi pengajar atau kembali ke daftar bab.
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Kembali ke Daftar Bab
            </button>
          </div>
        </main>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];
  const isExamActive =
    !pendingAttempt &&
    !existingSectionAttempt &&
    !submittedResult &&
    !questionGenerationError &&
    Boolean(currentQuestion);

  const renderNavigatorGrid = (onJump?: () => void) => (
    <div className="space-y-3">
      {EXAM_SECTIONS.map((sec) => {
        const secQuestions = questions
          .map((q, idx) => ({ q, idx }))
          .filter((item) => item.q.sectionNumber === sec.number);
        if (secQuestions.length === 0) return null;

        return (
          <div key={sec.number} className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#0F172A] truncate">
                {sec.title}
              </span>
              <span className="text-[#475569] tabular-nums shrink-0 ml-2">
                {secQuestions.length} soal
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {secQuestions.map(({ idx }) => {
                const isAnswered = Boolean(answers[idx]);
                const isCurrent = idx === currentIdx;
                const isMarked = markedQuestions.includes(idx);
                const statusText = [
                  `Soal ${idx + 1}`,
                  isCurrent ? 'sedang dibuka' : '',
                  isAnswered ? 'sudah dijawab' : 'belum dijawab',
                  isMarked ? 'ditandai bermasalah' : '',
                ]
                  .filter(Boolean)
                  .join(', ');
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={statusText}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      setCurrentIdx(idx);
                      onJump?.();
                    }}
                    className={`min-h-[44px] rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      isCurrent
                        ? 'border-[#065F46] bg-[#065F46] text-white'
                        : isMarked
                        ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E] hover:border-[#B45309]'
                        : isAnswered
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[#D6D3CD] bg-white text-[#0F172A] hover:bg-[#F4F0EA]'
                    }`}
                  >
                    <span className="inline-flex items-center justify-center gap-0.5">
                      {idx + 1}
                      {isMarked && <Flag className="w-3 h-3" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderNavigatorLegend = () => (
    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#475569]">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
        <span className="w-2 h-2 rounded-full bg-[#065F46]" aria-hidden="true" />
        Aktif
      </span>
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white text-[#065F46] border border-[#A7F3D0]">
        <span className="w-2 h-2 rounded-full bg-[#A7F3D0]" aria-hidden="true" />
        Dijawab
      </span>
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
        <span className="w-2 h-2 rounded-full bg-[#B45309]" aria-hidden="true" />
        Ditandai ({markedQuestions.length})
      </span>
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD]">
        <span className="w-2 h-2 rounded-full bg-[#475569]" aria-hidden="true" />
        Belum
      </span>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
      {renderHeader()}

      <main className={`flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-7 ${isExamActive ? 'pb-4 lg:pb-8' : 'pb-8'} space-y-4 sm:space-y-6`}>
        {/* Top Exam Header Bar */}
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
              <span className="font-semibold text-[#065F46]">{targetBab.kode}</span>
              <span aria-hidden="true">·</span>
              <span>{targetBab.kategori}</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span className="hidden sm:inline font-medium text-[#0F172A]">
                Peserta: {activeStudent.name}
              </span>
            </div>
            <h1 className="text-base sm:text-xl font-semibold text-[#0F172A] mt-0.5 flex flex-wrap items-center gap-2">
              <span>Ujian {targetBab.kode}:</span>
              <span dir="rtl" lang="ar" className="font-arabic text-xl sm:text-2xl leading-[1.9] py-0.5 text-[#065F46]">
                {targetBab.wazanAr}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#475569]">
                ({targetBab.wazanLatin})
              </span>
            </h1>
            {activeSectionMeta && (
              <div className="mt-1 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                {activeSectionMeta.title}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            {!submittedResult && !existingSectionAttempt && !pendingAttempt && (
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg tabular-nums"
              >
                {answeredCount}/{questions.length} · Daftar Soal
              </button>
            )}
            {!submittedResult && !existingSectionAttempt && !pendingAttempt && (
              <div className="hidden lg:inline-flex items-center text-xs font-semibold text-[#0F172A] bg-[#F4F0EA] border border-[#D6D3CD] px-3 min-h-[40px] rounded-lg tabular-nums">
                Terjawab: {answeredCount} / {questions.length}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                if (!submittedResult && !existingSectionAttempt && questions.length > 0) {
                  setShowExitConfirm(true);
                  return;
                }
                navigateBackToHome();
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Daftar Bab
            </button>
          </div>
        </div>

        {/* Blocking Save Failure Panel (does NOT reveal answer key until saved) */}
        {pendingAttempt && saveError && !submittedResult ? (
          <div className="bg-white border border-[#FECACA] rounded-xl p-5 sm:p-8 max-w-xl mx-auto text-center space-y-4">
            <div className="w-12 h-12 rounded-lg bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Jawaban Belum Tersimpan ke Server
            </h2>
            <p className="text-xs sm:text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3 leading-relaxed">
              {saveError}
            </p>
            <p className="text-xs text-[#475569] leading-relaxed">
              Jangan tutup halaman ini. Seluruh {pendingAttempt.totalQuestions} jawaban Anda masih
              tersimpan sementara. Tekan tombol di bawah untuk mengirim ulang ke server.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                disabled={isSavingSubmit}
                onClick={() => void submitEntryToServer(pendingAttempt)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSavingSubmit ? 'animate-spin' : ''}`} />
                {isSavingSubmit ? 'Mengirim Ulang...' : 'Kirim Ulang Jawaban'}
              </button>
              <button
                type="button"
                disabled={isSavingSubmit}
                onClick={() => {
                  setPendingAttempt(null);
                  setSaveError(null);
                }}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
              >
                Kembali ke Lembar Soal
              </button>
            </div>
          </div>
        ) : existingSectionAttempt && !submittedResult ? (
          <ExamResultReview
            title={`Hasil ${targetBab.kode}${
              activeSectionMeta
                ? ` · ${activeSectionMeta.groupName} Bagian ${activeSectionMeta.localNumber}`
                : ''
            }`}
            studentName={activeStudent.name}
            timestamp={existingSectionAttempt.timestamp}
            score={existingSectionAttempt.score}
            correctCount={existingSectionAttempt.correctCount}
            totalQuestions={existingSectionAttempt.totalQuestions}
            passed={existingSectionAttempt.score >= PASSING_SCORE}
            reviewItems={existingReviewItems}
            loadingReview={existingReviewLoading}
            reviewError={existingReviewError}
            savedNotice="Bagian ini sudah selesai dikerjakan (maksimal 1 kali)."
            onBack={navigateBackToHome}
            backLabel="Kembali ke Daftar Bab"
          />
        ) : submittedResult ? (
          <ExamResultReview
            title={`Nilai ${targetBab.kode}${
              activeSectionMeta
                ? ` · ${activeSectionMeta.groupName} Bagian ${activeSectionMeta.localNumber}`
                : ''
            }`}
            studentName={activeStudent.name}
            score={submittedResult.score}
            correctCount={submittedResult.correctCount}
            totalQuestions={submittedResult.totalQuestions}
            passed={submittedResult.passed}
            reviewItems={submittedResult.reviewItems}
            savedNotice={`Nilai sudah otomatis tersimpan pada profil ${activeStudent.name}.`}
            onRetryExam={
              !targetBab.sectionedExam && !activeSectionNumber
                ? handleRetryNonSectionedExam
                : undefined
            }
            retryLabel="Ujian Ulang Bab Ini"
            onBack={navigateBackToHome}
            backLabel={activeSectionNumber ? 'Pilih Bagian Lain' : 'Pilih Bab Lain'}
          />
        ) : questionGenerationError ? (
          <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-5 py-4 text-sm text-[#92400E]">
            <h2 className="font-semibold">Soal belum tersedia</h2>
            <p className="mt-1 text-xs leading-relaxed">
              Soal untuk {targetBab.kode}
              {activeSectionMeta
                ? ` · ${activeSectionMeta.groupName} Bagian ${activeSectionMeta.localNumber}`
                : ''}{' '}
              belum berhasil dibuat. Silakan kembali ke daftar bab dan coba lagi.
            </p>
            <button
              type="button"
              onClick={navigateBackToHome}
              className="mt-3 inline-flex items-center gap-1.5 min-h-[40px] rounded-lg bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-[#1E293B]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar Bab
            </button>
          </div>
        ) : (
          currentQuestion && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Left: Question Stage */}
              <div className="lg:col-span-8 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-7 space-y-5 sm:space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#E7E4DE]">
                  <span className="text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded">
                    {currentQuestion.sectionTitle}
                  </span>
                  <span className="text-xs font-semibold text-[#475569] tabular-nums">
                    Soal {currentIdx + 1} dari {questions.length}
                  </span>
                </div>

                <div>
                  <p className="text-sm sm:text-base font-semibold text-[#0F172A] mb-3.5 leading-relaxed">
                    <ArabicInlineText text={currentQuestion.promptId} />
                  </p>

                  <div className="p-4 sm:p-6 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
                    <div
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-3xl sm:text-4xl font-semibold leading-[2.1] py-1 text-[#0F172A] text-right"
                    >
                      {currentQuestion.arabicHighlight}
                    </div>
                    {currentQuestion.arabicSubtext && (
                      <div className="text-xs text-[#475569] mt-2 leading-relaxed">
                        <ArabicInlineText text={currentQuestion.arabicSubtext} />
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleQuestionMark(currentIdx)}
                  aria-pressed={markedQuestions.includes(currentIdx)}
                  className={`inline-flex items-center gap-2 min-h-[40px] px-3 text-xs font-semibold rounded-lg border transition-colors ${
                    markedQuestions.includes(currentIdx)
                      ? 'text-[#92400E] bg-[#FEF3C7] border-[#FDE68A] hover:bg-[#FDE68A]/70'
                      : 'text-[#475569] bg-white border-[#D6D3CD] hover:bg-[#F4F0EA] hover:text-[#0F172A]'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {markedQuestions.includes(currentIdx)
                    ? 'Hapus tanda soal bermasalah'
                    : 'Tandai soal bermasalah'}
                </button>

                {/* 4 Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Pilihan jawaban">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const isSelected = answers[currentIdx] === opt.id;
                    const optHasArabic = hasArabicText(opt.textAr);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectAnswer(currentIdx, opt.id)}
                        className={`min-h-[56px] p-3.5 sm:p-4 rounded-lg border text-left transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'bg-[#ECFDF5] border-[#065F46] ring-1 ring-[#065F46]'
                            : 'bg-white border-[#D6D3CD] hover:border-[#065F46]/60 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded text-xs font-semibold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-[#065F46] text-white'
                              : 'bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569]'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            dir={optHasArabic ? 'rtl' : undefined}
                            lang={optHasArabic ? 'ar' : undefined}
                            className={`font-semibold text-[#0F172A] ${
                              optHasArabic
                                ? 'font-arabic text-xl sm:text-2xl leading-[2.0] text-right'
                                : 'text-sm sm:text-base leading-relaxed'
                            }`}
                          >
                            {opt.textAr}
                          </div>
                          {opt.displaySub && (
                            <div className="text-xs text-[#475569] mt-0.5">
                              {opt.displaySub}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {submitWarning && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed"
                  >
                    {submitWarning}
                  </div>
                )}

                {/* Desktop Prev / Next / Submit */}
                <div className="hidden lg:flex pt-4 border-t border-[#E7E4DE] items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-[#F4F0EA] border border-[#D6D3CD] hover:bg-[#E7E4DE] disabled:opacity-40 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Sebelumnya
                  </button>

                  {currentIdx + 1 < questions.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                    >
                      Soal Berikutnya
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isSavingSubmit}
                      onClick={handleRequestSubmitExam}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
                    >
                      {isSavingSubmit ? 'Menyimpan...' : 'Kumpulkan Ujian'}
                    </button>
                  )}
                </div>
              </div>

              {/* Right: Desktop Sticky Section-grouped Question Navigator */}
              <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 bg-white border border-[#D6D3CD] rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A]">
                    Navigasi Bagian Soal (Istilahi &amp; Lughawi)
                  </h2>
                  <p className="text-[11px] text-[#475569] mt-0.5">
                    Klik nomor untuk berpindah soal sebelum mengumpulkan.
                  </p>
                </div>

                <div className="max-h-[420px] overflow-y-auto pr-1">
                  {renderNavigatorGrid()}
                </div>

                <div className="pt-3 border-t border-[#E7E4DE] space-y-3">
                  {renderNavigatorLegend()}
                  <button
                    type="button"
                    disabled={isSavingSubmit}
                    onClick={handleRequestSubmitExam}
                    className="w-full min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
                  >
                    {isSavingSubmit
                      ? 'Menyimpan...'
                      : `Kumpulkan Ujian (${answeredCount}/${questions.length})`}
                  </button>
                </div>
              </aside>
            </div>
          )
        )}
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      {isExamActive && (
        <div className="lg:hidden sticky bottom-0 z-20 bg-white/95 backdrop-blur-xs border-t border-[#D6D3CD] shadow-[0_-2px_10px_rgba(15,23,42,0.06)] px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-2 max-w-[1360px] mx-auto">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] disabled:opacity-40 rounded-lg transition-colors shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              Kembali
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label={`Buka daftar soal, saat ini soal ${currentIdx + 1} dari ${questions.length}`}
              className="min-h-[44px] px-3 text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] rounded-lg tabular-nums transition-colors"
            >
              {currentIdx + 1}/{questions.length}
            </button>

            {currentIdx + 1 < questions.length ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors shrink-0"
              >
                Lanjut
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSavingSubmit}
                onClick={handleRequestSubmitExam}
                className="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors shrink-0"
              >
                {isSavingSubmit ? 'Menyimpan...' : 'Kumpulkan'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Mobile Navigator Drawer Sheet */}
      {isExamActive && mobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end justify-center"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[85dvh] bg-white border-t border-[#D6D3CD] rounded-t-xl shadow-xl flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 border-b border-[#D6D3CD] flex items-center justify-between gap-3 bg-[#FAF8F4]">
              <div>
                <h2 id="mobile-nav-title" className="text-sm font-semibold text-[#0F172A]">
                  Daftar Soal ({answeredCount}/{questions.length} terjawab)
                </h2>
                <p className="text-[11px] text-[#475569]">
                  Ketuk nomor untuk berpindah soal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Tutup daftar soal"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4">
              {renderNavigatorGrid(() => setMobileNavOpen(false))}
            </div>

            <div className="p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-[#D6D3CD] bg-[#FAF8F4] space-y-3">
              {renderNavigatorLegend()}
              <button
                type="button"
                disabled={isSavingSubmit}
                onClick={() => {
                  setMobileNavOpen(false);
                  handleRequestSubmitExam();
                }}
                className="w-full min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
              >
                {isSavingSubmit
                  ? 'Menyimpan...'
                  : `Kumpulkan Ujian (${answeredCount}/${questions.length})`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup Konfirmasi Kumpulkan Ujian */}
      {showSubmitConfirm && !submittedResult && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShowSubmitConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-exam-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl"
          >
            <div className="px-5 py-4 border-b border-[#FDE68A] flex items-center justify-between gap-3 bg-[#FEF3C7]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white text-[#92400E] border border-[#FDE68A] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="submit-exam-confirm-title"
                    className="text-sm font-semibold text-[#0F172A]"
                  >
                    Konfirmasi Kumpulkan Ujian
                  </h2>
                  <p className="text-[11px] text-[#92400E]">
                    Pastikan seluruh jawaban Anda sudah benar
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                aria-label="Tutup konfirmasi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/70 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1.5">
                <div className="text-[11px] font-semibold text-[#065F46]">
                  {targetBab.kode}
                  {activeSectionMeta
                    ? ` · ${activeSectionMeta.groupName} Bagian ${activeSectionMeta.localNumber}`
                    : ''}
                </div>
                {activeSectionMeta && (
                  <div className="text-sm font-semibold text-[#0F172A]">
                    {activeSectionMeta.title.replace(/^Bagian \d+:\s*/, '')}
                  </div>
                )}
                <div className="text-xs text-[#475569]">
                  Terjawab: <span className="tabular-nums">{answeredCount} / {questions.length}</span> soal · Siswa:{' '}
                  {activeStudent.name}
                </div>
              </div>

              <div className="text-xs text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 leading-relaxed">
                <strong>Peringatan:</strong> Ujian ini hanya dapat dikumpulkan{' '}
                <strong>1 (satu) kali</strong> dan <strong>tidak dapat diulang</strong>{' '}
                setelah dikumpulkan. Apakah Anda yakin ingin mengumpulkan jawaban sekarang?
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
                >
                  Periksa Kembali
                </button>
                <button
                  type="button"
                  disabled={isSavingSubmit}
                  onClick={() => void confirmSubmitExam()}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ya, Kumpulkan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Popup Peringatan Keluar Sebelum Mengumpulkan Ujian */}
      {showExitConfirm && !submittedResult && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exit-exam-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl"
          >
            <div className="px-5 py-4 border-b border-[#FECACA] flex items-center justify-between gap-3 bg-[#FEF2F2]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white text-[#991B1B] border border-[#FECACA] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="exit-exam-confirm-title"
                    className="text-sm font-semibold text-[#0F172A]"
                  >
                    Ujian Belum Disimpan
                  </h2>
                  <p className="text-[11px] text-[#991B1B]">
                    Anda belum menyelesaikan dan mengirim ujian ini
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                aria-label="Tutup peringatan keluar"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/70 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1.5">
                <div className="text-[11px] font-semibold text-[#065F46]">
                  {targetBab.kode}
                  {activeSectionMeta
                    ? ` · ${activeSectionMeta.groupName} Bagian ${activeSectionMeta.localNumber}`
                    : ''}
                </div>
                {activeSectionMeta && (
                  <div className="text-sm font-semibold text-[#0F172A]">
                    {activeSectionMeta.title.replace(/^Bagian \d+:\s*/, '')}
                  </div>
                )}
                <div className="text-xs text-[#475569]">
                  Terjawab: <span className="tabular-nums">{answeredCount} / {questions.length}</span> soal · Siswa:{' '}
                  {activeStudent.name}
                </div>
              </div>

              <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 leading-relaxed">
                <strong>Perhatian:</strong> Jawaban ujian ini{' '}
                <strong>belum disimpan</strong> karena Anda belum menekan tombol{' '}
                <strong>Kumpulkan Ujian</strong>. Semua jawaban yang sudah dipilih{' '}
                <strong>akan terhapus</strong> jika Anda keluar sebelum mengirim.
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                >
                  Lanjutkan Ujian
                </button>
                <button
                  type="button"
                  onClick={() => {
                    allowUnloadRef.current = true;
                    clearExamDraft(activeStudent.id, targetBab.id, activeSectionNumber);
                    setShowExitConfirm(false);
                    navigateBackToHome();
                  }}
                  className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-lg transition-colors"
                >
                  Keluar &amp; Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
