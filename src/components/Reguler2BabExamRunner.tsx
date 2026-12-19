import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Lock,
  Mic,
  MousePointerClick,
  Play,
  Puzzle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PASSING_SCORE } from '../data/students';
import {
  REGULER2_BAB1_ENTRIES,
  REGULER2_BAB1_WAZAN,
  REGULER2_SHIGHAT_COLUMNS,
} from '../data/reguler2LisanData';
import {
  REGULER2_EXAM_FORMAT_META,
  REGULER2_QUESTIONS_PER_FORMAT,
  REGULER2_TULIS_DURATION_SEC,
  type ClientReguler2AnswerPayload,
  type ClientReguler2AssembleQuestion,
  type ClientReguler2ExamQuestion,
  type ClientReguler2MatchingQuestion,
  type ClientReguler2McqQuestion,
  type ClientReguler2TapWordQuestion,
  type GradedReguler2Record,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';
import {
  clearLegacyLocalReguler2Scores,
  computeReguler2Bab1Summary,
  fetchReguler2ScoresFromServer,
  startReguler2TulisSession,
  submitReguler2TulisSession,
  type LisanScoreMap,
  type SubmitReguler2TulisResponse,
  type TulisScoreMap,
} from '../utils/reguler2Scores';
import { Reguler2LisanView } from './Reguler2LisanView';

const SCOPE_LABELS: Record<Reguler2ExamScope, string> = {
  shahih: "Fi'il Shahih",
  mudhaaf: "Fi'il Mudha'af",
  ajwaf_wawi: 'Ajwaf Wawi',
  naqish_wawi: 'Naqish Wawi',
  all: "Semua Bina' Hal. 12–13",
};

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const PAIR_COLORS = [
  {
    chip: 'bg-emerald-50 border-emerald-400 text-emerald-900',
    badge: 'bg-emerald-600 text-white',
  },
  {
    chip: 'bg-sky-50 border-sky-400 text-sky-900',
    badge: 'bg-sky-600 text-white',
  },
  {
    chip: 'bg-amber-50 border-amber-400 text-amber-900',
    badge: 'bg-amber-600 text-white',
  },
  {
    chip: 'bg-violet-50 border-violet-400 text-violet-900',
    badge: 'bg-violet-600 text-white',
  },
];

function getFormatIcon(format: Reguler2ExamFormat) {
  switch (format) {
    case 'mcq':
      return <BookOpen className="w-3.5 h-3.5" />;
    case 'assemble':
      return <Puzzle className="w-3.5 h-3.5" />;
    case 'matching':
      return <Layers className="w-3.5 h-3.5" />;
    case 'tap_word':
      return <MousePointerClick className="w-3.5 h-3.5" />;
  }
}

interface Reguler2BabExamRunnerProps {
  canGradeLisan?: boolean;
}

export const Reguler2BabExamRunner: React.FC<Reguler2BabExamRunnerProps> = ({
  canGradeLisan = false,
}) => {
  const [scope, setScope] = useState<Reguler2ExamScope>('shahih');
  const [formatFilter, setFormatFilter] = useState<Reguler2ExamFormat>('mcq');
  const [showRefTable, setShowRefTable] = useState(false);
  const [lobbyTab, setLobbyTab] = useState<'tulis' | 'lisan'>('tulis');
  const [lisanSessionActive, setLisanSessionActive] = useState(false);

  // Persisted scores from PostgreSQL server (per bina:format & bina:mode)
  const [tulisScores, setTulisScores] = useState<TulisScoreMap>({});
  const [lisanScores, setLisanScores] = useState<LisanScoreMap>({});
  const [examOpen, setExamOpen] = useState(true);
  const [actorRole, setActorRole] = useState<'admin' | 'student'>('student');
  const [actorId, setActorId] = useState<string>('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const syncScoresFromServer = async () => {
    try {
      const data = await fetchReguler2ScoresFromServer();
      setTulisScores(data.tulisScores || {});
      setLisanScores(data.lisanScores || {});
      setExamOpen(data.examOpen !== false);
      setActorRole(data.actorRole);
      setActorId(data.actorId || '');
    } catch {
      // Abaikan sementara jika offline; aksi mulai/kirim ujian tetap membutuhkan server
    }
  };

  useEffect(() => {
    clearLegacyLocalReguler2Scores();
    void syncScoresFromServer();
    const onSync = () => {
      void syncScoresFromServer();
    };
    window.addEventListener('focus', onSync);
    window.addEventListener('reguler2-scores-updated', onSync);
    return () => {
      window.removeEventListener('focus', onSync);
      window.removeEventListener('reguler2-scores-updated', onSync);
    };
  }, []);

  const combinedSummary = useMemo(
    () => computeReguler2Bab1Summary(scope, tulisScores, lisanScores),
    [scope, tulisScores, lisanScores]
  );

  // Active exam state (soal bersih tanpa kunci dari server)
  const [phase, setPhase] = useState<'lobby' | 'exam' | 'result'>('lobby');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(REGULER2_TULIS_DURATION_SEC);
  const [activeQuestions, setActiveQuestions] = useState<ClientReguler2ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [collectedAnswers, setCollectedAnswers] = useState<ClientReguler2AnswerPayload[]>([]);
  const [gradedResult, setGradedResult] = useState<SubmitReguler2TulisResponse | null>(null);
  const autoSubmitTriggeredRef = useRef(false);

  // Per-question draft states
  const [selectedMcqId, setSelectedMcqId] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [selectedTapIndex, setSelectedTapIndex] = useState<number | null>(null);

  const scopeCounts = useMemo(
    () => ({
      shahih: REGULER2_QUESTIONS_PER_FORMAT * 4,
      mudhaaf: REGULER2_QUESTIONS_PER_FORMAT * 4,
      ajwaf_wawi: REGULER2_QUESTIONS_PER_FORMAT * 4,
      naqish_wawi: REGULER2_QUESTIONS_PER_FORMAT * 4,
      all: REGULER2_QUESTIONS_PER_FORMAT * 4,
    }),
    []
  );

  const formatCounts = useMemo(
    () => ({
      mcq: REGULER2_QUESTIONS_PER_FORMAT,
      assemble: REGULER2_QUESTIONS_PER_FORMAT,
      matching: REGULER2_QUESTIONS_PER_FORMAT,
      tap_word: REGULER2_QUESTIONS_PER_FORMAT,
    }),
    []
  );

  const resetQuestionDraft = () => {
    setSelectedMcqId(null);
    setSelectedTileIndices([]);
    setSelectedLeftPairId(null);
    setMatchedPairs({});
    setSelectedTapIndex(null);
  };

  const buildCurrentAnswerPayload = (): ClientReguler2AnswerPayload | null => {
    if (!currentQuestion) return null;
    if (currentQuestion.format === 'mcq') {
      if (!selectedMcqId) return null;
      return { questionId: currentQuestion.id, format: 'mcq', selectedOptionId: selectedMcqId };
    }
    if (currentQuestion.format === 'assemble') {
      if (selectedTileIndices.length === 0) return null;
      return {
        questionId: currentQuestion.id,
        format: 'assemble',
        selectedTileIndices: [...selectedTileIndices],
      };
    }
    if (currentQuestion.format === 'matching') {
      if (Object.keys(matchedPairs).length < currentQuestion.leftItems.length) return null;
      return {
        questionId: currentQuestion.id,
        format: 'matching',
        matchedPairs: { ...matchedPairs },
      };
    }
    if (selectedTapIndex === null) return null;
    return {
      questionId: currentQuestion.id,
      format: 'tap_word',
      selectedTokenIndex: selectedTapIndex,
    };
  };

  const finalizeSessionWithServer = async (finalAnswers: ClientReguler2AnswerPayload[]) => {
    if (!activeSessionId || isSubmitting) return;
    setIsSubmitting(true);
    setApiError(null);
    try {
      const result = await submitReguler2TulisSession(activeSessionId, finalAnswers);
      setGradedResult(result);
      setTulisScores((prev) => ({
        ...prev,
        [`${scope}:${formatFilter}`]: {
          score: result.score,
          correct: result.correctCount,
          total: result.total,
          updatedAt: result.updatedAt,
          verificationCode: result.verificationCode,
        },
      }));
      window.dispatchEvent(new Event('reguler2-scores-updated'));
      setActiveSessionId(null);
      setExpiresAtMs(null);
      setPhase('result');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Gagal mengirim jawaban ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartExam = async () => {
    if (isStarting) return;
    setIsStarting(true);
    setApiError(null);
    try {
      const data = await startReguler2TulisSession(scope, formatFilter);
      if (!data.questions || data.questions.length === 0) {
        setApiError('Soal ujian belum tersedia.');
        return;
      }
      autoSubmitTriggeredRef.current = false;
      setActiveSessionId(data.sessionId);
      const expMs = new Date(data.expiresAt).getTime();
      setExpiresAtMs(expMs);
      setSecondsLeft(Math.max(1, Math.ceil((expMs - Date.now()) / 1000)));
      setActiveQuestions(data.questions);
      setCurrentIndex(0);
      setCollectedAnswers([]);
      setGradedResult(null);
      resetQuestionDraft();
      setShowRefTable(false);
      setPhase('exam');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Gagal memulai sesi ujian.');
    } finally {
      setIsStarting(false);
    }
  };

  const handleExitToLobby = () => {
    if (phase === 'exam' && activeSessionId) {
      const ok = window.confirm(
        'Keluar sekarang akan membatalkan sesi ujian ini tanpa mengirim jawaban. Yakin ingin keluar?'
      );
      if (!ok) return;
    }
    setPhase('lobby');
    setActiveSessionId(null);
    setExpiresAtMs(null);
    setActiveQuestions([]);
    setCurrentIndex(0);
    setCollectedAnswers([]);
    setGradedResult(null);
    setApiError(null);
    resetQuestionDraft();
    void syncScoresFromServer();
  };

  const currentQuestion = activeQuestions[currentIndex];

  // Countdown timer tersinkronisasi dengan expiresAt dari server
  useEffect(() => {
    if (phase !== 'exam' || !expiresAtMs) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0 && !autoSubmitTriggeredRef.current) {
        autoSubmitTriggeredRef.current = true;
        const currentPayload = buildCurrentAnswerPayload();
        const allAnswers = currentPayload
          ? [...collectedAnswers, currentPayload]
          : [...collectedAnswers];
        void finalizeSessionWithServer(allAnswers);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, expiresAtMs, collectedAnswers, selectedMcqId, selectedTileIndices, matchedPairs, selectedTapIndex]);

  const handleCommitAndAdvance = () => {
    const payload = buildCurrentAnswerPayload();
    if (!payload || isSubmitting) return;
    const nextAnswers = [...collectedAnswers, payload];
    setCollectedAnswers(nextAnswers);
    if (currentIndex + 1 >= activeQuestions.length) {
      void finalizeSessionWithServer(nextAnswers);
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetQuestionDraft();
  };

  const canSubmitCurrent = (() => {
    if (!currentQuestion || isSubmitting) return false;
    if (currentQuestion.format === 'mcq') return selectedMcqId !== null;
    if (currentQuestion.format === 'assemble') return selectedTileIndices.length > 0;
    if (currentQuestion.format === 'matching') {
      return Object.keys(matchedPairs).length === currentQuestion.leftItems.length;
    }
    return selectedTapIndex !== null;
  })();

  // =========================================================================
  // RENDER: LOBBY / CARD DI DAFTAR UJIAN BAB REGULER 2
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-4">
        {!lisanSessionActive && (
          <>
            {/* Admin-only visibility notice */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Pratinjau Khusus Admin &amp; Akun Demo Reguler 2:</strong> Ujian Utama
                  Reguler 2 ini baru ditampilkan untuk Superadmin, Admin Shorof, dan akun{' '}
                  <strong>Demo Siswa Reguler 2</strong> (masih tersembunyi dari santri Reguler 2
                  lainnya).
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                <Lock className="w-3 h-3" />
                Tersembunyi dari Santri
              </span>
            </div>

            {/* Category Header matching BabExamView style */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
              <h4 className="text-sm font-bold text-slate-800">
                Tsulatsi Mujarrad · Reguler 2 (Tashrif Istilahi)
              </h4>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                1 Bab Aktif (Draft Admin)
              </span>
            </div>

            {/* Rekap Nilai Gabungan Ujian Utama Bab 1 (50% Tulis + 50% Ujian Lisan) */}
            <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="text-xs font-bold text-slate-900">
                    Rekap Nilai Ujian Utama · {SCOPE_LABELS[scope]} (50% Tulis + 50% Ujian Lisan)
                  </span>
                </div>
                {combinedSummary.finalScore !== null ? (
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                      combinedSummary.passed
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    Nilai Akhir: {combinedSummary.finalScore} (
                    {combinedSummary.passed ? 'Lulus KKM' : 'Belum Lulus'})
                  </span>
                ) : (
                  <span className="text-xs text-slate-600">
                    Kerjakan Ujian Tulis &amp; Ujian Lisan untuk membentuk Nilai Akhir
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-lg bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-700">
                      Ujian Tulis / Interaktif
                    </div>
                    <div className="text-xs text-slate-500">
                      {combinedSummary.tulisCompleted}/{combinedSummary.tulisTotal} format selesai
                    </div>
                  </div>
                  <span className="text-base font-extrabold text-slate-900 tabular-nums">
                    {combinedSummary.tulisAvg ?? '—'}
                  </span>
                </div>
                <div className="rounded-lg bg-[#F8FAFC] border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-slate-700">Ujian Lisan</div>
                    <div className="text-xs text-slate-500">
                      {combinedSummary.lisanCompleted}/{combinedSummary.lisanTotal} mode dinilai
                    </div>
                  </div>
                  <span className="text-base font-extrabold text-slate-900 tabular-nums">
                    {combinedSummary.lisanAvg ?? '—'}
                  </span>
                </div>
                <div
                  className={`rounded-lg border px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                    combinedSummary.finalScore === null
                      ? 'bg-[#F8FAFC] border-slate-200'
                      : combinedSummary.passed
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">Nilai Akhir Bab 1</div>
                    <div className="text-xs text-slate-600">
                      {combinedSummary.hasBothComponents
                        ? '50% Tulis + 50% Lisan'
                        : combinedSummary.tulisAvg !== null
                        ? 'Menunggu Ujian Lisan'
                        : combinedSummary.lisanAvg !== null
                        ? 'Menunggu Ujian Tulis'
                        : `KKM ${PASSING_SCORE}`}
                    </div>
                  </div>
                  <span
                    className={`text-lg font-extrabold tabular-nums ${
                      combinedSummary.finalScore === null
                        ? 'text-slate-500'
                        : combinedSummary.passed
                        ? 'text-emerald-800'
                        : 'text-amber-800'
                    }`}
                  >
                    {combinedSummary.finalScore ?? '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tab Switcher: Ujian Tulisan vs Ujian Lisan */}
            <div
              role="tablist"
              aria-label="Pilih Jenis Ujian Reguler 2 Bab 1"
              className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-100/80 p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={lobbyTab === 'tulis'}
                onClick={() => setLobbyTab('tulis')}
                className={`min-h-[44px] flex flex-wrap items-center justify-center gap-2 rounded-md px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                  lobbyTab === 'tulis'
                    ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Ujian Tulisan</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 tabular-nums">
                  {combinedSummary.tulisAvg !== null
                    ? `Skor ${combinedSummary.tulisAvg}`
                    : `${combinedSummary.tulisCompleted}/${combinedSummary.tulisTotal}`}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lobbyTab === 'lisan'}
                onClick={() => setLobbyTab('lisan')}
                className={`min-h-[44px] flex flex-wrap items-center justify-center gap-2 rounded-md px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                  lobbyTab === 'lisan'
                    ? 'bg-white text-slate-900 border border-slate-200 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Mic className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Ujian Lisan</span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 tabular-nums">
                  {combinedSummary.lisanAvg !== null
                    ? `Skor ${combinedSummary.lisanAvg}`
                    : `${combinedSummary.lisanCompleted}/${combinedSummary.lisanTotal}`}
                </span>
              </button>
            </div>
          </>
        )}

        {/* Bab 1 Main Written Exam Card */}
        {!lisanSessionActive && lobbyTab === 'tulis' && (
          <div className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    Bab 1 · Hal. 12–13
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                    Murni Tashrif Istilahi (9 Shighat)
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
                    4 Format Interaktif Otomatis
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h5
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900"
                  >
                    فَعَلَ — يَفْعُلُ
                  </h5>
                  <span className="text-sm font-semibold text-slate-700">
                    Ujian Tulisan Bab 1 (Shahih · Mudha&apos;af · Ajwaf Wawi · Naqish Wawi)
                  </span>
                </div>
                <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                  Kerjakan satu per satu per format: <strong>Pilihan Ganda</strong> (analisis shighat
                  &amp; alasan i&apos;lal), <strong>Rakit Kata</strong>,{' '}
                  <strong>Matching Bina&apos;</strong>, dan <strong>Tap-the-Word</strong>. Setiap sesi
                  diacak otomatis di server (penilaian server-side dengan timer 10 menit &amp; kode
                  verifikasi) agar tiap santri mendapat paket soal berbeda.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRefTable((v) => !v)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>Tabel Kitab Hal. 12–13</span>
                {showRefTable ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Collapsible Reference Table */}
            {showRefTable && (
              <div className="space-y-1.5">
                <div className="sm:hidden text-xs font-medium text-emerald-800 bg-emerald-50/80 border border-emerald-200 rounded-md px-2.5 py-1.5 text-center">
                  ← Geser tabel ke kiri/kanan untuk melihat semua 9 kolom →
                </div>
                <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
                  <table className="w-full text-right border-collapse" dir="rtl" lang="ar">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs text-slate-700">
                        <th className="sticky right-0 z-10 bg-slate-100 py-2 px-2.5 font-bold border-l border-slate-200">
                          البناء
                        </th>
                        {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                          <th key={col.key} className="py-2 px-2.5 font-bold whitespace-nowrap">
                            {col.labelAr}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 text-sm font-arabic">
                      {[REGULER2_BAB1_WAZAN, ...REGULER2_BAB1_ENTRIES].map((row) => (
                        <tr
                          key={row.id}
                          className={row.id === 'wazan' ? 'bg-emerald-50/80 font-bold' : 'bg-white'}
                        >
                          <td
                            className={`sticky right-0 z-10 py-2 px-2.5 text-xs font-sans font-semibold text-slate-700 whitespace-nowrap border-l border-slate-200 ${
                              row.id === 'wazan' ? 'bg-emerald-50' : 'bg-white'
                            }`}
                          >
                            {row.id === 'wazan' ? 'الميزان (Wazan)' : row.binaAr}
                          </td>
                          {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                            <td
                              key={col.key}
                              className="py-2 px-2.5 text-base sm:text-lg text-slate-900 whitespace-nowrap"
                            >
                              {row[col.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Scope & Format Picker */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
              {/* Scope: Individual Bina' or All 4 Bina' */}
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  1. Pilih Cakupan Bina&apos;
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'shahih' as Reguler2ExamScope,
                        title: "Fi'il Shahih",
                        count: scopeCounts.shahih,
                        verbs: 'نَصَرَ · قَتَلَ · رَزَقَ · كَتَبَ · دَخَلَ · خَرَجَ · دَرَسَ',
                      },
                      {
                        id: 'mudhaaf' as Reguler2ExamScope,
                        title: "Fi'il Mudha'af",
                        count: scopeCounts.mudhaaf,
                        verbs: 'مَدَّ · رَدَّ · دَقَّ · تَبَّ · جَرَّ · دَلَّ · مَرَّ',
                      },
                      {
                        id: 'ajwaf_wawi' as Reguler2ExamScope,
                        title: 'Ajwaf Wawi',
                        count: scopeCounts.ajwaf_wawi,
                        verbs: 'صَانَ · قَالَ · صَامَ · تَابَ · زَارَ · عَادَ',
                      },
                      {
                        id: 'naqish_wawi' as Reguler2ExamScope,
                        title: 'Naqish Wawi',
                        count: scopeCounts.naqish_wawi,
                        verbs: 'غَزَا · دَعَا · تَلَا · رَجَا · نَجَا',
                      },
                    ] as const
                  ).map((item) => {
                    const active = scope === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setScope(item.id)}
                        className={`rounded-lg border p-3 text-left transition-all ${
                          active
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">{item.title}</span>
                          <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 shrink-0 tabular-nums">
                            {item.count} Soal
                          </span>
                        </div>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-base sm:text-lg text-slate-800 mt-1.5 text-right leading-[2]"
                        >
                          {item.verbs}
                        </div>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setScope('all')}
                    className={`sm:col-span-2 rounded-lg border p-3 text-left transition-all ${
                      scope === 'all'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-600/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">Semua Bina&apos; Hal. 12–13</span>
                      <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 shrink-0 tabular-nums">
                        {scopeCounts.all} Soal
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Paket ringkas lintas 4 bina&apos; (Shahih, Mudha&apos;af, Ajwaf Wawi &amp;
                      Naqish Wawi — 5 soal per format)
                    </div>
                  </button>
                </div>
              </div>

              {/* Format Filter — 1 format per session */}
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  2. Pilih Format Soal (Kerjakan Satu per Satu)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'mcq', label: `Pilihan Ganda (${formatCounts.mcq})` },
                      { id: 'assemble', label: `Rakit Kata (${formatCounts.assemble})` },
                      { id: 'matching', label: `Matching Bina' (${formatCounts.matching})` },
                      { id: 'tap_word', label: `Tap-the-Word (${formatCounts.tap_word})` },
                    ] as const
                  ).map((item) => {
                    const active = formatFilter === item.id;
                    const savedFmt = tulisScores[`${scope}:${item.id}`];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFormatFilter(item.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <span>{item.label}</span>
                        {savedFmt && (
                          <span
                            className={`text-xs font-bold px-1.5 py-0.5 rounded tabular-nums ${
                              active
                                ? 'bg-white/15 text-emerald-200'
                                : savedFmt.score >= PASSING_SCORE
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {savedFmt.score}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {REGULER2_EXAM_FORMAT_META[formatFilter].description}
                </p>
              </div>
            </div>

            {apiError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                {apiError}
              </div>
            )}

            {!examOpen && actorRole === 'student' && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Akses Ujian Reguler 2 Bab 1 sedang ditutup oleh pengajar.</span>
              </div>
            )}

            {/* Launch Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span>
                  Paket terpilih:{' '}
                  <strong className="text-slate-900">
                    {REGULER2_QUESTIONS_PER_FORMAT} Soal
                  </strong>{' '}
                  <span className="text-slate-500">
                    (waktu {Math.round(REGULER2_TULIS_DURATION_SEC / 60)} menit)
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  KKM: <strong className="text-emerald-800">{PASSING_SCORE}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>Nilai terverifikasi server</span>
              </div>

              <button
                type="button"
                onClick={() => void handleStartExam()}
                disabled={isStarting || (!examOpen && actorRole === 'student')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white px-5 py-2.5 text-sm font-bold transition-colors"
              >
                <Play className="w-4 h-4 fill-current" />
                {isStarting ? 'Menyiapkan Soal...' : 'Mulai Ujian Tulisan Bab 1'}
              </button>
            </div>
          </div>
        )}

        {/* Tab Ujian Lisan (atau saat sesi lisan sedang aktif) */}
        {(lobbyTab === 'lisan' || lisanSessionActive) && (
          <Reguler2LisanView
            canGradeLisan={canGradeLisan}
            embedded
            onSessionChange={setLisanSessionActive}
          />
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: RESULT & PEMBAHASAN SCREEN
  // =========================================================================
  if (phase === 'result' && gradedResult) {
    const records: GradedReguler2Record[] = gradedResult.records || [];
    const total = gradedResult.total;
    const correctCount = gradedResult.correctCount;
    const score = gradedResult.score;
    const passed = gradedResult.passed;

    const breakdownByFormat = (['mcq', 'assemble', 'matching', 'tap_word'] as Reguler2ExamFormat[])
      .map((fmt) => {
        const subset = records.filter((r) => r.format === fmt);
        if (subset.length === 0) return null;
        return {
          format: fmt,
          label: REGULER2_EXAM_FORMAT_META[fmt].label,
          correct: subset.filter((r) => r.isCorrect).length,
          total: subset.length,
        };
      })
      .filter(Boolean) as {
      format: Reguler2ExamFormat;
      label: string;
      correct: number;
      total: number;
    }[];

    return (
      <div className="space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                <Award className="w-3.5 h-3.5" />
                Hasil Ujian Utama Reguler 2 · Bab 1 (فَعَلَ - يَفْعُلُ)
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                {passed ? 'Lulus Standar KKM!' : 'Perlu Latihan Lagi'}
              </h3>
              <p className="text-xs text-slate-500">
                Benar {correctCount} dari {total} soal · KKM {PASSING_SCORE} · Tersimpan di server
                pukul {gradedResult.updatedAt}
                {gradedResult.timedOut ? ' · Waktu habis (auto-kirim)' : ''}
              </p>
              <div className="inline-flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-mono font-bold">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Kode Verifikasi: {gradedResult.verificationCode}
                </span>
                {actorId && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                    Akun: {actorId}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`rounded-2xl border px-6 py-4 text-center ${
                passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                Skor Akhir
              </div>
              <div className="text-3xl font-extrabold tabular-nums">{score}</div>
            </div>
          </div>

          {/* Breakdown per format + Ujian Lisan + Nilai Akhir Gabungan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {breakdownByFormat.map((item) => (
              <div
                key={item.format}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  {getFormatIcon(item.format)}
                  <span>{item.label} (Sesi Ini)</span>
                </div>
                <div className="mt-1.5 text-lg font-bold text-slate-900 tabular-nums">
                  {item.correct} / {item.total} ({score})
                </div>
              </div>
            ))}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
              <div className="text-xs font-semibold text-slate-700">
                Ujian Lisan ({SCOPE_LABELS[scope]})
              </div>
              <div className="mt-1.5 text-lg font-bold text-slate-900 tabular-nums">
                {combinedSummary.lisanAvg !== null
                  ? `${combinedSummary.lisanAvg} (${combinedSummary.lisanCompleted}/${combinedSummary.lisanTotal} mode)`
                  : 'Belum dinilai'}
              </div>
            </div>
            <div
              className={`rounded-xl border p-3.5 ${
                combinedSummary.passed
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                  : 'border-amber-200 bg-amber-50 text-amber-950'
              }`}
            >
              <div className="text-xs font-semibold">
                Nilai Akhir Ujian Utama ({SCOPE_LABELS[scope]})
              </div>
              <div className="mt-1.5 text-lg font-extrabold tabular-nums">
                {combinedSummary.finalScore ?? score}{' '}
                <span className="text-xs font-semibold opacity-80">
                  {combinedSummary.hasBothComponents
                    ? '(50% Tulis + 50% Lisan)'
                    : '(Menunggu Ujian Lisan)'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            {(actorRole === 'admin' || actorId.startsWith('demo-')) && (
              <button
                type="button"
                onClick={() => void handleStartExam()}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 text-xs font-bold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi Paket Ini
              </button>
            )}
            <button
              type="button"
              onClick={handleExitToLobby}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Pilihan Paket Bab 1
            </button>
          </div>
        </div>

        {/* Full Pembahasan */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-900">
            Pembahasan &amp; Kunci Jawaban ({records.length} Soal)
          </h4>
          {records.map((rec, idx) => (
            <div
              key={rec.questionId}
              className={`rounded-xl border p-4 space-y-2 bg-white ${
                rec.isCorrect ? 'border-emerald-200' : 'border-rose-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-800">Soal {idx + 1}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {REGULER2_EXAM_FORMAT_META[rec.format].shortLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-medium">
                    {rec.binaBadge}
                  </span>
                </div>
                {rec.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Benar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                    <XCircle className="w-4 h-4" />
                    Kurang Tepat
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-800">{rec.prompt}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
                  <span className="text-slate-500">Jawaban Anda: </span>
                  <span className="font-semibold text-slate-900">{rec.userAnswerSummary}</span>
                </div>
                <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 px-3 py-2">
                  <span className="text-emerald-700">Kunci Jawaban: </span>
                  <span className="font-semibold text-emerald-950">
                    {rec.correctAnswerSummary}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pt-1">{rec.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: ACTIVE EXAM RUNNER
  // =========================================================================
  if (!currentQuestion) return null;

  const progressPercent = Math.round(((currentIndex + 1) / activeQuestions.length) * 100);

  return (
    <div className="space-y-4">
      {/* Top Runner Header — Sticky agar timer 10 menit selalu terlihat saat scroll di HP */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-3.5 sm:p-4 space-y-2.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handleExitToLobby}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Keluar Ujian
          </button>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white font-semibold">
              {getFormatIcon(currentQuestion.format)}
              {REGULER2_EXAM_FORMAT_META[currentQuestion.format].label}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
              {currentQuestion.binaBadge}
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
              {currentQuestion.halaman}
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-bold tabular-nums">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border ${
                secondsLeft <= 60
                  ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                  : 'bg-slate-50 text-slate-800 border-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatCountdown(secondsLeft)}
            </span>
            <span className="text-slate-700">
              Soal {currentIndex + 1} / {activeQuestions.length}
            </span>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
            <Sparkles className="w-3 h-3" />
            Target Shighat: {currentQuestion.shighatTag}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {currentQuestion.prompt}
          </h3>
        </div>

        {/* FORMAT 1: PILIHAN GANDA */}
        {currentQuestion.format === 'mcq' && (
          <div className="space-y-4">
            {currentQuestion.arabicCue && (
              <div
                dir="rtl"
                lang="ar"
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-center font-arabic text-2xl font-bold text-slate-900"
              >
                {currentQuestion.arabicCue}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(currentQuestion as ClientReguler2McqQuestion).options.map((opt) => {
                const isSelected = selectedMcqId === opt.id;
                const stateClass = isSelected
                  ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20'
                  : 'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setSelectedMcqId(opt.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${stateClass}`}
                  >
                    {opt.labelAr && (
                      <div
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-2xl font-bold text-slate-900 mb-1"
                      >
                        {opt.labelAr}
                      </div>
                    )}
                    <div className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                      {opt.labelText}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* FORMAT 2: RAKIT KATA */}
        {currentQuestion.format === 'assemble' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3">
              <div className="text-center">
                <div className="text-[11px] text-slate-500">Asal Fi&apos;il</div>
                <div dir="rtl" lang="ar" className="font-arabic text-xl font-bold text-slate-900">
                  {currentQuestion.rootCue}
                </div>
              </div>
              <span className="text-slate-300">|</span>
              <div className="text-center">
                <div className="text-[11px] text-slate-500">Wazan Target</div>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-xl font-bold text-emerald-800"
                >
                  {currentQuestion.wazanCue}
                </div>
              </div>
            </div>

            {/* Assembly Tray */}
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 min-h-[84px] flex flex-col items-center justify-center gap-2">
              {selectedTileIndices.length === 0 ? (
                <span className="text-xs text-slate-600 text-center">
                  Ketuk potongan huruf di bawah secara berurutan untuk merakit kata...
                </span>
              ) : (
                <>
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-3xl font-bold text-slate-900 tracking-wide"
                  >
                    {currentQuestion.joinWithSpace
                      ? selectedTileIndices
                          .map((idx) => currentQuestion.availableTiles[idx])
                          .join(' ')
                      : selectedTileIndices
                          .map((idx) => currentQuestion.availableTiles[idx])
                          .join('')}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2" dir="rtl" lang="ar">
                    {selectedTileIndices.map((tileIdx, pos) => (
                      <button
                        key={`${tileIdx}-${pos}`}
                        type="button"
                        lang="ar"
                        disabled={isSubmitting}
                        onClick={() =>
                          setSelectedTileIndices((prev) => prev.filter((_, i) => i !== pos))
                        }
                        className="min-h-[42px] min-w-[44px] px-3 py-1.5 rounded-lg bg-emerald-100 border border-emerald-300 font-arabic text-xl font-bold text-emerald-950 hover:bg-rose-50 hover:border-rose-300 transition-colors"
                        title="Klik untuk melepas potongan ini"
                      >
                        {(currentQuestion as ClientReguler2AssembleQuestion).availableTiles[tileIdx]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Tile Bank */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Potongan tersedia (ada pengecoh):</span>
                {selectedTileIndices.length > 0 && !isSubmitting && (
                  <button
                    type="button"
                    onClick={() => setSelectedTileIndices([])}
                    className="min-h-[36px] px-2 font-semibold text-rose-700 hover:text-rose-900"
                  >
                    Reset Susunan
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5" dir="rtl" lang="ar">
                {(currentQuestion as ClientReguler2AssembleQuestion).availableTiles.map((tile, idx) => {
                  const used = selectedTileIndices.includes(idx);
                  return (
                    <button
                      key={`${tile}-${idx}`}
                      type="button"
                      lang="ar"
                      disabled={used || isSubmitting}
                      onClick={() => setSelectedTileIndices((prev) => [...prev, idx])}
                      className={`min-h-[48px] min-w-[64px] px-4 py-2.5 rounded-lg border font-arabic text-2xl font-bold transition-all ${
                        used
                          ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50'
                      }`}
                    >
                      {tile}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* FORMAT 3: MATCHING BINA' / SHIGHAT */}
        {currentQuestion.format === 'matching' && (() => {
          const matQ = currentQuestion as ClientReguler2MatchingQuestion;
          const activeLeftItem = selectedLeftPairId
            ? matQ.leftItems.find((p) => p.id === selectedLeftPairId)
            : null;
          return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Ketuk 1 kata Arab di kiri, lalu ketuk pasangannya di kanan ({Object.keys(matchedPairs).length}/
                {matQ.leftItems.length} terpasang).
              </span>
              {Object.keys(matchedPairs).length > 0 && !isSubmitting && (
                <button
                  type="button"
                  onClick={() => {
                    setMatchedPairs({});
                    setSelectedLeftPairId(null);
                  }}
                  className="min-h-[36px] px-2 font-semibold text-rose-700 hover:text-rose-900"
                >
                  Reset Pasangan
                </button>
              )}
            </div>

            {activeLeftItem && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
                <span>Pilih pasangan di kolom kanan untuk:</span>
                <span dir="rtl" lang="ar" className="font-arabic text-xl font-bold text-emerald-900">
                  {activeLeftItem.leftAr}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              {/* Left Column (Arabic Words) */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600 px-1">Kata Arab</div>
                {matQ.leftItems.map((pair, idx) => {
                  const assignedRightKey = matchedPairs[pair.id];
                  const isActiveLeft = selectedLeftPairId === pair.id;
                  const color = PAIR_COLORS[idx % PAIR_COLORS.length];

                  let cls = 'border-slate-200 bg-white hover:border-emerald-400';
                  if (isActiveLeft) {
                    cls = 'border-slate-900 bg-slate-900 text-white ring-2 ring-slate-900/20';
                  } else if (assignedRightKey) {
                    cls = color.chip;
                  }

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        if (assignedRightKey) {
                          setMatchedPairs((prev) => {
                            const next = { ...prev };
                            delete next[pair.id];
                            return next;
                          });
                          setSelectedLeftPairId(pair.id);
                        } else {
                          setSelectedLeftPairId(isActiveLeft ? null : pair.id);
                        }
                      }}
                      className={`w-full min-h-[52px] flex items-center justify-between gap-1.5 sm:gap-3 rounded-lg border px-2.5 sm:px-4 py-2.5 transition-all ${cls}`}
                    >
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${
                          isActiveLeft
                            ? 'bg-white text-slate-900'
                            : assignedRightKey
                            ? color.badge
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-2xl font-bold flex-1 text-right"
                      >
                        {pair.leftAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Column (Shighat / Bina' Labels — opaque keys) */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600 px-1">Pasangan Bina&apos; / Shighat</div>
                {matQ.rightItems.map((rightItem) => {
                  const linkedLeftEntry = Object.entries(matchedPairs).find(
                    ([, rKey]) => rKey === rightItem.rightKey
                  );
                  const linkedLeftId = linkedLeftEntry?.[0];
                  const linkedLeftIdx = linkedLeftId
                    ? matQ.leftItems.findIndex((p) => p.id === linkedLeftId)
                    : -1;
                  const color =
                    linkedLeftIdx >= 0
                      ? PAIR_COLORS[linkedLeftIdx % PAIR_COLORS.length]
                      : null;

                  let cls = 'border-slate-200 bg-white hover:border-emerald-400';
                  if (color) {
                    cls = color.chip;
                  } else if (selectedLeftPairId) {
                    cls = 'border-emerald-400 bg-emerald-50/40 hover:bg-emerald-50';
                  }

                  return (
                    <button
                      key={rightItem.rightKey}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => {
                        if (!selectedLeftPairId) return;
                        setMatchedPairs((prev) => {
                          const next = { ...prev };
                          Object.keys(next).forEach((k) => {
                            if (next[k] === rightItem.rightKey) delete next[k];
                          });
                          next[selectedLeftPairId] = rightItem.rightKey;
                          return next;
                        });
                        setSelectedLeftPairId(null);
                      }}
                      className={`w-full min-h-[52px] flex items-center justify-between gap-1.5 sm:gap-3 rounded-lg border px-2.5 sm:px-4 py-2.5 text-left transition-all ${cls}`}
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug">
                        {rightItem.rightLabel}
                      </span>
                      {linkedLeftIdx >= 0 && color && (
                        <span
                          className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${color.badge}`}
                        >
                          {linkedLeftIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          );
        })()}

        {/* FORMAT 4: TAP-THE-WORD */}
        {currentQuestion.format === 'tap_word' && (
          <div className="space-y-4">
            <div
              dir="rtl"
              lang="ar"
              className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-5 flex flex-wrap items-center justify-center gap-3"
            >
              {(currentQuestion as ClientReguler2TapWordQuestion).tokens.map((token, idx) => {
                const isSelected = selectedTapIndex === idx;
                const cls = isSelected
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-300 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50';

                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    lang="ar"
                    disabled={isSubmitting}
                    onClick={() => setSelectedTapIndex(idx)}
                    className={`min-h-[48px] px-4 py-2.5 rounded-lg border font-arabic text-2xl sm:text-3xl font-bold transition-all ${cls}`}
                  >
                    {token}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {apiError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {apiError}
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={!canSubmitCurrent}
            onClick={handleCommitAndAdvance}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors"
          >
            <span>
              {isSubmitting
                ? 'Menilai di Server...'
                : currentIndex + 1 >= activeQuestions.length
                ? 'Kirim Jawaban & Lihat Nilai'
                : 'Simpan & Soal Berikutnya'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
