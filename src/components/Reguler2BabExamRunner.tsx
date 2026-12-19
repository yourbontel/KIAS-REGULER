import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Layers,
  Lock,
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
  Reguler2AssembleQuestion,
  Reguler2ExamFormat,
  Reguler2ExamQuestion,
  Reguler2ExamScope,
  Reguler2MatchingQuestion,
  Reguler2McqQuestion,
  Reguler2TapWordQuestion,
  getReguler2Bab1ExamQuestions,
} from '../data/reguler2ExamData';
import {
  computeReguler2Bab1Summary,
  loadLisanScores,
  loadTulisScores,
  saveTulisScores,
  type LisanScoreMap,
  type TulisScoreMap,
} from '../utils/reguler2Scores';

const SCOPE_LABELS: Record<Reguler2ExamScope, string> = {
  shahih: "Fi'il Shahih",
  mudhaaf: "Fi'il Mudha'af",
  ajwaf_wawi: 'Ajwaf Wawi',
  naqish_wawi: 'Naqish Wawi',
  all: "Semua Bina' Hal. 12–13",
};

interface AnsweredRecord {
  question: Reguler2ExamQuestion;
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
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
  onOpenLisan?: () => void;
}

export const Reguler2BabExamRunner: React.FC<Reguler2BabExamRunnerProps> = ({
  onOpenLisan,
}) => {
  const [scope, setScope] = useState<Reguler2ExamScope>('shahih');
  const [formatFilter, setFormatFilter] = useState<Reguler2ExamFormat>('mcq');
  const [showRefTable, setShowRefTable] = useState(false);

  // Persisted scores: Ujian Tulis (per bina:format) + Ujian Lisan (per bina:mode)
  const [tulisScores, setTulisScores] = useState<TulisScoreMap>(() => loadTulisScores());
  const [lisanScores, setLisanScores] = useState<LisanScoreMap>(() => loadLisanScores());

  useEffect(() => {
    const syncScores = () => {
      setTulisScores(loadTulisScores());
      setLisanScores(loadLisanScores());
    };
    window.addEventListener('focus', syncScores);
    window.addEventListener('storage', syncScores);
    return () => {
      window.removeEventListener('focus', syncScores);
      window.removeEventListener('storage', syncScores);
    };
  }, []);

  const combinedSummary = useMemo(
    () => computeReguler2Bab1Summary(scope, tulisScores, lisanScores),
    [scope, tulisScores, lisanScores]
  );

  // Active exam state
  const [phase, setPhase] = useState<'lobby' | 'exam' | 'result'>('lobby');
  const [activeQuestions, setActiveQuestions] = useState<Reguler2ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [records, setRecords] = useState<AnsweredRecord[]>([]);

  // Per-question draft states
  const [selectedMcqId, setSelectedMcqId] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [selectedTapIndex, setSelectedTapIndex] = useState<number | null>(null);
  const [currentResult, setCurrentResult] = useState<AnsweredRecord | null>(null);

  const scopeCounts = useMemo(
    () => ({
      shahih: getReguler2Bab1ExamQuestions('shahih', 'all').length,
      mudhaaf: getReguler2Bab1ExamQuestions('mudhaaf', 'all').length,
      ajwaf_wawi: getReguler2Bab1ExamQuestions('ajwaf_wawi', 'all').length,
      naqish_wawi: getReguler2Bab1ExamQuestions('naqish_wawi', 'all').length,
      all: getReguler2Bab1ExamQuestions('all', 'all').length,
    }),
    []
  );

  const previewQuestions = useMemo(
    () => getReguler2Bab1ExamQuestions(scope, formatFilter),
    [scope, formatFilter]
  );

  const formatCounts = useMemo(() => {
    const allInScope = getReguler2Bab1ExamQuestions(scope, 'all');
    return {
      mcq: allInScope.filter((q) => q.format === 'mcq').length,
      assemble: allInScope.filter((q) => q.format === 'assemble').length,
      matching: allInScope.filter((q) => q.format === 'matching').length,
      tap_word: allInScope.filter((q) => q.format === 'tap_word').length,
    };
  }, [scope]);

  const resetQuestionDraft = () => {
    setSelectedMcqId(null);
    setSelectedTileIndices([]);
    setSelectedLeftPairId(null);
    setMatchedPairs({});
    setSelectedTapIndex(null);
    setCurrentResult(null);
  };

  const handleStartExam = () => {
    if (previewQuestions.length === 0) return;
    setActiveQuestions(previewQuestions);
    setCurrentIndex(0);
    setRecords([]);
    resetQuestionDraft();
    setPhase('exam');
  };

  const handleExitToLobby = () => {
    setPhase('lobby');
    setActiveQuestions([]);
    setCurrentIndex(0);
    setRecords([]);
    resetQuestionDraft();
  };

  const currentQuestion = activeQuestions[currentIndex];

  const handleSubmitCurrent = () => {
    if (!currentQuestion || currentResult) return;

    let record: AnsweredRecord;

    if (currentQuestion.format === 'mcq') {
      const q = currentQuestion as Reguler2McqQuestion;
      if (!selectedMcqId) return;
      const chosen = q.options.find((o) => o.id === selectedMcqId);
      const correct = q.options.find((o) => o.id === q.correctOptionId);
      record = {
        question: q,
        isCorrect: selectedMcqId === q.correctOptionId,
        userAnswerSummary: chosen?.labelAr
          ? `${chosen.labelAr} (${chosen.labelText})`
          : chosen?.labelText || '-',
        correctAnswerSummary: correct?.labelAr
          ? `${correct.labelAr} (${correct.labelText})`
          : correct?.labelText || '-',
      };
    } else if (currentQuestion.format === 'assemble') {
      const q = currentQuestion as Reguler2AssembleQuestion;
      if (selectedTileIndices.length === 0) return;
      const assembledTiles = selectedTileIndices.map((idx) => q.availableTiles[idx]);
      const joined = q.joinWithSpace ? assembledTiles.join(' ') : assembledTiles.join('');
      const isCorrect =
        assembledTiles.length === q.correctTiles.length &&
        assembledTiles.every((t, i) => t === q.correctTiles[i]);
      record = {
        question: q,
        isCorrect,
        userAnswerSummary: joined,
        correctAnswerSummary: q.targetAr,
      };
    } else if (currentQuestion.format === 'matching') {
      const q = currentQuestion as Reguler2MatchingQuestion;
      if (Object.keys(matchedPairs).length < q.pairs.length) return;
      const correctPairsCount = q.pairs.filter((p) => matchedPairs[p.id] === p.id).length;
      const isCorrect = correctPairsCount === q.pairs.length;
      record = {
        question: q,
        isCorrect,
        userAnswerSummary: `${correctPairsCount}/${q.pairs.length} pasangan tepat`,
        correctAnswerSummary: q.pairs
          .map((p) => `${p.leftAr} = ${p.rightLabel}`)
          .join(' · '),
      };
    } else {
      const q = currentQuestion as Reguler2TapWordQuestion;
      if (selectedTapIndex === null) return;
      record = {
        question: q,
        isCorrect: selectedTapIndex === q.correctTokenIndex,
        userAnswerSummary: q.tokens[selectedTapIndex] || '-',
        correctAnswerSummary: q.tokens[q.correctTokenIndex] || '-',
      };
    }

    setCurrentResult(record);
    setRecords((prev) => [...prev, record]);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= activeQuestions.length) {
      const total = records.length;
      const correctCount = records.filter((r) => r.isCorrect).length;
      const sessionScore = total > 0 ? Math.round((correctCount / total) * 100) : 0;
      const updatedTulis: TulisScoreMap = {
        ...tulisScores,
        [`${scope}:${formatFilter}`]: {
          score: sessionScore,
          correct: correctCount,
          total,
          updatedAt: new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      };
      setTulisScores(updatedTulis);
      saveTulisScores(updatedTulis);
      setLisanScores(loadLisanScores());
      setPhase('result');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetQuestionDraft();
  };

  const canSubmitCurrent = (() => {
    if (!currentQuestion || currentResult) return false;
    if (currentQuestion.format === 'mcq') return selectedMcqId !== null;
    if (currentQuestion.format === 'assemble') return selectedTileIndices.length > 0;
    if (currentQuestion.format === 'matching') {
      return Object.keys(matchedPairs).length === currentQuestion.pairs.length;
    }
    return selectedTapIndex !== null;
  })();

  // =========================================================================
  // RENDER: LOBBY / CARD DI DAFTAR UJIAN BAB REGULER 2
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-5">
        {/* Admin-only visibility notice */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <strong>Pratinjau Khusus Admin &amp; Akun Demo Reguler 2:</strong> Ujian Utama
              Reguler 2 ini baru ditampilkan untuk Superadmin, Admin Shorof, dan akun{' '}
              <strong>Demo Siswa Reguler 2</strong> (masih tersembunyi dari santri Reguler 2
              lainnya).
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
            <Lock className="w-3 h-3" />
            Tersembunyi dari Santri
          </span>
        </div>

        {/* Category Header matching BabExamView style */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-2">
          <h4 className="text-sm font-bold text-slate-800">
            Tsulatsi Mujarrad · Reguler 2 (Tashrif Istilahi)
          </h4>
          <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
            1 Bab Aktif (Draft Admin)
          </span>
        </div>

        {/* Bab 1 Main Exam Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Bab 1 · Hal. 12–13
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  Murni Tashrif Istilahi (9 Shighat)
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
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
                <span className="text-sm font-semibold text-slate-600">
                  Ujian Utama Bab 1 (Shahih · Mudha&apos;af · Ajwaf Wawi · Naqish Wawi)
                </span>
              </div>
              <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
                Kerjakan satu per satu per format: <strong>Pilihan Ganda</strong> (analisis shighat
                &amp; alasan i&apos;lal), <strong>Rakit Kata</strong>,{' '}
                <strong>Matching Bina&apos;</strong>, dan <strong>Tap-the-Word</strong>. Dinilai
                otomatis dengan pembahasan lengkap berdasarkan tabel Kitab Halaman 12–13.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowRefTable((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors"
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
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <table className="w-full text-right border-collapse" dir="rtl" lang="ar">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] text-slate-600">
                    <th className="py-2 px-2.5 font-bold">البناء</th>
                    {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                      <th key={col.key} className="py-2 px-2 font-bold whitespace-nowrap">
                        {col.labelAr}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-sm font-arabic">
                  {[REGULER2_BAB1_WAZAN, ...REGULER2_BAB1_ENTRIES].map((row) => (
                    <tr
                      key={row.id}
                      className={row.id === 'wazan' ? 'bg-emerald-50/70 font-bold' : 'bg-white'}
                    >
                      <td className="py-2 px-2.5 text-xs font-sans font-semibold text-slate-700 whitespace-nowrap">
                        {row.id === 'wazan' ? 'الميزان (Wazan)' : row.binaAr}
                      </td>
                      {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                        <td
                          key={col.key}
                          className="py-2 px-2 text-base text-slate-900 whitespace-nowrap"
                        >
                          {row[col.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Scope & Format Picker */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* Scope: Individual Bina' or All 4 Bina' */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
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
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                          {item.count} Soal
                        </span>
                      </div>
                      <div className="font-arabic text-sm text-slate-800 mt-1 leading-relaxed">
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
                    <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white border border-slate-200 shrink-0">
                      {scopeCounts.all} Soal
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Paket ringkas lintas 4 bina&apos; (Shahih, Mudha&apos;af, Ajwaf Wawi &amp;
                    Naqish Wawi — 5 soal per format)
                  </div>
                </button>
              </div>
            </div>

            {/* Format Filter — 1 format per session */}
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2.5">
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
                      className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span>{item.label}</span>
                      {savedFmt && (
                        <span
                          className={`text-[11px] font-bold px-1.5 py-0.5 rounded tabular-nums ${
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
              <p className="text-[11px] text-slate-500">
                {REGULER2_EXAM_FORMAT_META[formatFilter].description}
              </p>
            </div>
          </div>

          {/* Rekap Nilai Gabungan Ujian Utama Bab 1 (Tulis + Ujian Lisan) */}
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-700" />
                <span className="text-xs font-bold text-slate-900">
                  Rekap Nilai Ujian Utama · {SCOPE_LABELS[scope]} (50% Tulis + 50% Ujian Lisan)
                </span>
              </div>
              {combinedSummary.finalScore !== null ? (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    combinedSummary.passed
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  Nilai Akhir: {combinedSummary.finalScore} (
                  {combinedSummary.passed ? 'Lulus KKM' : 'Belum Lulus'})
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">
                  Kerjakan format tulis &amp; Ujian Lisan untuk membentuk Nilai Akhir
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Ujian Tulis / Interaktif
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {combinedSummary.tulisCompleted}/{combinedSummary.tulisTotal} format selesai
                  </div>
                </div>
                <span className="text-base font-extrabold text-slate-900 tabular-nums">
                  {combinedSummary.tulisAvg ?? '—'}
                </span>
              </div>
              <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">Ujian Lisan</div>
                  <div className="text-[11px] text-slate-400">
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
                    ? 'bg-white border-slate-200'
                    : combinedSummary.passed
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-amber-50 border-amber-200'
                }`}
              >
                <div>
                  <div className="text-[11px] font-bold text-slate-700">Nilai Akhir Bab 1</div>
                  <div className="text-[11px] text-slate-500">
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
                      ? 'text-slate-400'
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

          {/* Launch Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span>
                Paket terpilih:{' '}
                <strong className="text-slate-900">{previewQuestions.length} Soal</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                KKM: <strong className="text-emerald-800">{PASSING_SCORE}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Mode Uji Coba (tidak masuk rekap nilai santri)</span>
            </div>

            <button
              type="button"
              onClick={handleStartExam}
              disabled={previewQuestions.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white px-5 py-2.5 text-sm font-bold shadow-xs transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Mulai Ujian Utama Bab 1
            </button>
          </div>
        </div>

        {/* Kartu Ujian Lisan Terpisah di Bawah Kartu Ujian Utama */}
        {onOpenLisan && (
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  Ujian Lisan · Bab 1 · Hal. 12–13
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  3 Jenis Lisan + Rekam Audio
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                    combinedSummary.lisanAvg !== null
                      ? combinedSummary.lisanAvg >= PASSING_SCORE
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {combinedSummary.lisanAvg !== null
                    ? `Nilai Lisan (${SCOPE_LABELS[scope]}): ${combinedSummary.lisanAvg}`
                    : `Nilai Lisan (${SCOPE_LABELS[scope]}): Belum dinilai`}
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h5
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl font-bold text-slate-900"
                >
                  فَعَلَ — يَفْعُلُ
                </h5>
                <span className="text-sm font-semibold text-slate-700">
                  Ujian Lisan Bab 1 (Flashcard Kilat · Sambung Suara · Kalimat Gundul)
                </span>
              </div>
              <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">
                Kerjakan satu per satu per bina&apos; dengan rekaman audio terpisah per jenis soal.
                Nilai Ujian Lisan otomatis digabung (50%) dengan Ujian Tulis (50%) menjadi{' '}
                <strong>Nilai Akhir Ujian Utama Bab 1</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenLisan}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-sm font-bold shadow-xs transition-colors shrink-0"
            >
              <span>Buka Ujian Lisan Bab 1</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: RESULT & PEMBAHASAN SCREEN
  // =========================================================================
  if (phase === 'result') {
    const total = records.length;
    const correctCount = records.filter((r) => r.isCorrect).length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = score >= PASSING_SCORE;

    const breakdownByFormat = (['mcq', 'assemble', 'matching', 'tap_word'] as Reguler2ExamFormat[])
      .map((fmt) => {
        const subset = records.filter((r) => r.question.format === fmt);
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
                Benar {correctCount} dari {total} soal · KKM {PASSING_SCORE} · Mode Uji Coba Admin
              </p>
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
            <button
              type="button"
              onClick={handleStartExam}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 text-xs font-bold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulangi Paket Ini
            </button>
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
              key={rec.question.id}
              className={`rounded-xl border p-4 space-y-2 bg-white ${
                rec.isCorrect ? 'border-emerald-200' : 'border-rose-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-slate-800">Soal {idx + 1}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                    {REGULER2_EXAM_FORMAT_META[rec.question.format].shortLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-medium">
                    {rec.question.binaBadge}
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
              <p className="text-sm font-medium text-slate-800">{rec.question.prompt}</p>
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
              <p className="text-xs text-slate-600 leading-relaxed pt-1">
                {rec.question.explanation}
              </p>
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
    <div className="space-y-5">
      {/* Top Runner Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExitToLobby}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Keluar Ujian
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 text-white font-semibold">
              {getFormatIcon(currentQuestion.format)}
              {REGULER2_EXAM_FORMAT_META[currentQuestion.format].label}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold">
              {currentQuestion.binaBadge}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-medium">
              {currentQuestion.halaman}
            </span>
          </div>

          <div className="text-xs font-bold text-slate-700 tabular-nums">
            Soal {currentIndex + 1} / {activeQuestions.length}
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
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedMcqId === opt.id;
                const isCorrectOpt = opt.id === currentQuestion.correctOptionId;
                let stateClass =
                  'border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30';
                if (currentResult) {
                  if (isCorrectOpt) {
                    stateClass = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500/30';
                  } else if (isSelected) {
                    stateClass = 'border-rose-400 bg-rose-50 ring-1 ring-rose-400/30';
                  } else {
                    stateClass = 'border-slate-200 bg-slate-50 opacity-60';
                  }
                } else if (isSelected) {
                  stateClass = 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/20';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(currentResult)}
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
            <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-4 min-h-[84px] flex flex-col items-center justify-center gap-2">
              {selectedTileIndices.length === 0 ? (
                <span className="text-xs text-slate-400">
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
                  <div className="flex flex-wrap items-center justify-center gap-1.5" dir="rtl">
                    {selectedTileIndices.map((tileIdx, pos) => (
                      <button
                        key={`${tileIdx}-${pos}`}
                        type="button"
                        disabled={Boolean(currentResult)}
                        onClick={() =>
                          setSelectedTileIndices((prev) => prev.filter((_, i) => i !== pos))
                        }
                        className="px-2.5 py-1 rounded-lg bg-emerald-100 border border-emerald-300 font-arabic text-lg font-bold text-emerald-950 hover:bg-rose-50 hover:border-rose-300 transition-colors"
                        title="Klik untuk melepas potongan ini"
                      >
                        {currentQuestion.availableTiles[tileIdx]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Tile Bank */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Potongan tersedia (ada pengecoh):</span>
                {selectedTileIndices.length > 0 && !currentResult && (
                  <button
                    type="button"
                    onClick={() => setSelectedTileIndices([])}
                    className="font-semibold text-rose-600 hover:text-rose-800"
                  >
                    Reset Susunan
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5" dir="rtl">
                {currentQuestion.availableTiles.map((tile, idx) => {
                  const used = selectedTileIndices.includes(idx);
                  return (
                    <button
                      key={`${tile}-${idx}`}
                      type="button"
                      disabled={used || Boolean(currentResult)}
                      onClick={() => setSelectedTileIndices((prev) => [...prev, idx])}
                      className={`min-w-[64px] px-4 py-2.5 rounded-xl border font-arabic text-2xl font-bold transition-all ${
                        used
                          ? 'border-slate-200 bg-slate-100 text-slate-300 cursor-not-allowed'
                          : 'border-slate-300 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50 shadow-xs'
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
        {currentQuestion.format === 'matching' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Klik 1 kata Arab di kiri, lalu klik pasangannya di kanan ({Object.keys(matchedPairs).length}/
                {currentQuestion.pairs.length} terpasang).
              </span>
              {Object.keys(matchedPairs).length > 0 && !currentResult && (
                <button
                  type="button"
                  onClick={() => {
                    setMatchedPairs({});
                    setSelectedLeftPairId(null);
                  }}
                  className="font-semibold text-rose-600 hover:text-rose-800"
                >
                  Reset Pasangan
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Left Column (Arabic Words) */}
              <div className="space-y-2.5">
                {currentQuestion.pairs.map((pair, idx) => {
                  const assignedRightId = matchedPairs[pair.id];
                  const isActiveLeft = selectedLeftPairId === pair.id;
                  const color = PAIR_COLORS[idx % PAIR_COLORS.length];

                  let cls = 'border-slate-200 bg-white hover:border-emerald-400';
                  if (currentResult) {
                    cls =
                      assignedRightId === pair.id
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-rose-400 bg-rose-50';
                  } else if (isActiveLeft) {
                    cls = 'border-slate-900 bg-slate-900 text-white ring-2 ring-slate-900/20';
                  } else if (assignedRightId) {
                    cls = color.chip;
                  }

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={Boolean(currentResult)}
                      onClick={() => {
                        if (assignedRightId) {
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
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-all ${cls}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold inline-flex items-center justify-center shrink-0 ${
                          isActiveLeft
                            ? 'bg-white text-slate-900'
                            : assignedRightId
                            ? color.badge
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-2xl font-bold flex-1 text-right"
                      >
                        {pair.leftAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Column (Shighat / Bina' Labels) */}
              <div className="space-y-2.5">
                {currentQuestion.rightOrder.map((rightId) => {
                  const rightItem = currentQuestion.pairs.find((p) => p.id === rightId);
                  if (!rightItem) return null;

                  const linkedLeftEntry = Object.entries(matchedPairs).find(
                    ([, rId]) => rId === rightId
                  );
                  const linkedLeftId = linkedLeftEntry?.[0];
                  const linkedLeftIdx = linkedLeftId
                    ? currentQuestion.pairs.findIndex((p) => p.id === linkedLeftId)
                    : -1;
                  const color =
                    linkedLeftIdx >= 0
                      ? PAIR_COLORS[linkedLeftIdx % PAIR_COLORS.length]
                      : null;

                  let cls = 'border-slate-200 bg-white hover:border-emerald-400';
                  if (currentResult) {
                    cls =
                      linkedLeftId === rightId
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-rose-400 bg-rose-50';
                  } else if (color) {
                    cls = color.chip;
                  } else if (selectedLeftPairId) {
                    cls = 'border-emerald-300 bg-emerald-50/30 hover:bg-emerald-50';
                  }

                  return (
                    <button
                      key={rightId}
                      type="button"
                      disabled={Boolean(currentResult)}
                      onClick={() => {
                        if (!selectedLeftPairId) return;
                        setMatchedPairs((prev) => {
                          const next = { ...prev };
                          // Remove any existing link to this rightId
                          Object.keys(next).forEach((k) => {
                            if (next[k] === rightId) delete next[k];
                          });
                          next[selectedLeftPairId] = rightId;
                          return next;
                        });
                        setSelectedLeftPairId(null);
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${cls}`}
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-800">
                        {rightItem.rightLabel}
                      </span>
                      {linkedLeftIdx >= 0 && color && (
                        <span
                          className={`w-6 h-6 rounded-full text-xs font-bold inline-flex items-center justify-center shrink-0 ${color.badge}`}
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
        )}

        {/* FORMAT 4: TAP-THE-WORD */}
        {currentQuestion.format === 'tap_word' && (
          <div className="space-y-4">
            <div
              dir="rtl"
              lang="ar"
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 flex flex-wrap items-center justify-center gap-3"
            >
              {currentQuestion.tokens.map((token, idx) => {
                const isSelected = selectedTapIndex === idx;
                const isCorrectTok = idx === currentQuestion.correctTokenIndex;

                let cls =
                  'border-slate-300 bg-white text-slate-900 hover:border-emerald-500 hover:bg-emerald-50';
                if (currentResult) {
                  if (isCorrectTok) {
                    cls = 'border-emerald-600 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-500/30';
                  } else if (isSelected) {
                    cls = 'border-rose-500 bg-rose-100 text-rose-950';
                  } else {
                    cls = 'border-slate-200 bg-white text-slate-400';
                  }
                } else if (isSelected) {
                  cls = 'border-emerald-600 bg-emerald-600 text-white shadow-sm';
                }

                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    disabled={Boolean(currentResult)}
                    onClick={() => setSelectedTapIndex(idx)}
                    className={`px-4 py-2.5 rounded-xl border font-arabic text-2xl sm:text-3xl font-bold transition-all ${cls}`}
                  >
                    {token}
                  </button>
                );
              })}
            </div>

            {currentResult && (
              <div className="text-xs text-slate-600 text-center italic">
                Arti kalimat: &ldquo;{currentQuestion.sentenceTranslation}&rdquo;
              </div>
            )}
          </div>
        )}

        {/* Instant Feedback Panel */}
        {currentResult && (
          <div
            className={`rounded-xl border p-4 space-y-1.5 ${
              currentResult.isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {currentResult.isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Jawaban Tepat!
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-700" />
                  Belum Tepat — Kunci: {currentResult.correctAnswerSummary}
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          {!currentResult ? (
            <button
              type="button"
              disabled={!canSubmitCurrent}
              onClick={handleSubmitCurrent}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors"
            >
              Periksa Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2.5 text-xs sm:text-sm font-bold transition-colors"
            >
              <span>
                {currentIndex + 1 >= activeQuestions.length
                  ? 'Lihat Skor & Pembahasan'
                  : 'Soal Berikutnya'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
