import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Loader2,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  ManualScoreRecord,
  PASSING_SCORE,
  QuizAttempt,
  SetoranRecord,
  Student,
} from '../data/students';
import {
  REGULER2_BAB_META,
  makeReguler2ScoreKey,
  type Reguler2BabId,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';
import {
  computeReguler2Bab1Summary,
  fetchReguler2ScoresFromServer,
  type LisanMode,
  type LisanRecordingMap,
  type LisanScoreMap,
  type TulisScoreMap,
} from '../utils/reguler2Scores';
import { summarizeBabAttempts } from '../utils/babScores';
import {
  computeFinalGradeSummary,
  formatGradeNumber,
} from '../utils/finalGrades';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  getActiveSemesterBabs,
  isExamSectionOpen,
} from '../utils/examAccess';
import { buildReviewUrl } from '../utils/examSession';

interface StudentProgressViewProps {
  student: Student;
  attempts: QuizAttempt[];
  setoran?: SetoranRecord;
  manualScore?: ManualScoreRecord;
  examAccess?: ExamAccessConfig;
  isSuperAdmin?: boolean;
  onStartBabExam: (babId: string) => void;
}

const MODE_LABELS: Record<QuizAttempt['mode'], string> = {
  ujian_bab: 'Ujian Per Bab',
  istilahi: 'Tashrif Istilahi',
  lughawi: 'Tashrif Lughawi',
  tebak_shighat: 'Tebak Shighat',
  susun_tashrif: 'Susun Tabel',
};

const REGULER2_BAB_IDS = Object.keys(REGULER2_BAB_META) as Reguler2BabId[];
const REGULER2_TULIS_FORMATS: readonly Reguler2ExamFormat[] = [
  'mcq',
  'assemble',
  'matching',
  'tap_word',
];
const REGULER2_LISAN_MODES: readonly LisanMode[] = [
  'flashcard',
  'sambung',
  'gundul',
];

export const StudentProgressView: React.FC<StudentProgressViewProps> = ({
  student,
  attempts,
  setoran,
  manualScore,
  examAccess = DEFAULT_EXAM_ACCESS,
  isSuperAdmin = false,
  onStartBabExam,
}) => {
  const isReguler2 = student.kelas === 'Reguler 2';

  const [r2Loading, setR2Loading] = useState(false);
  const [r2Error, setR2Error] = useState<string | null>(null);
  const [r2LoadedOnce, setR2LoadedOnce] = useState(false);
  const [r2TulisScores, setR2TulisScores] = useState<TulisScoreMap>({});
  const [r2LisanScores, setR2LisanScores] = useState<LisanScoreMap>({});
  const [r2LisanRecordings, setR2LisanRecordings] = useState<LisanRecordingMap>({});
  const [r2ExamOpenByBab, setR2ExamOpenByBab] = useState<
    Partial<Record<Reguler2BabId, boolean>>
  >({});
  const r2FetchIdRef = useRef(0);

  const loadReguler2Scores = useCallback(async () => {
    if (!isReguler2) return;
    const reqId = ++r2FetchIdRef.current;
    setR2Loading(true);
    setR2Error(null);
    try {
      const targetStudentId = isSuperAdmin ? student.id : undefined;
      const responses = await Promise.all(
        REGULER2_BAB_IDS.map((babId) =>
          fetchReguler2ScoresFromServer({
            babId,
            studentId: targetStudentId,
          }).then((data) => ({ babId, data }))
        )
      );
      if (reqId !== r2FetchIdRef.current) return;

      const mergedTulis: TulisScoreMap = {};
      const mergedLisan: LisanScoreMap = {};
      const mergedRecs: LisanRecordingMap = {};
      const openMap: Partial<Record<Reguler2BabId, boolean>> = {};

      for (const { babId, data } of responses) {
        Object.assign(mergedTulis, data.tulisScores || {});
        Object.assign(mergedLisan, data.lisanScores || {});
        Object.assign(mergedRecs, data.lisanRecordings || {});
        openMap[babId] = Boolean(data.examOpen);
      }

      setR2TulisScores(mergedTulis);
      setR2LisanScores(mergedLisan);
      setR2LisanRecordings(mergedRecs);
      setR2ExamOpenByBab(openMap);
      setR2LoadedOnce(true);
    } catch (err) {
      if (reqId !== r2FetchIdRef.current) return;
      setR2Error(
        err instanceof Error
          ? err.message
          : 'Gagal memuat nilai resmi Reguler 2 dari server.'
      );
    } finally {
      if (reqId === r2FetchIdRef.current) {
        setR2Loading(false);
      }
    }
  }, [isReguler2, isSuperAdmin, student.id]);

  useEffect(() => {
    if (!isReguler2) return;
    void loadReguler2Scores();
    const handleUpdated = () => {
      void loadReguler2Scores();
    };
    window.addEventListener('reguler2-scores-updated', handleUpdated);
    return () => window.removeEventListener('reguler2-scores-updated', handleUpdated);
  }, [isReguler2, loadReguler2Scores]);

  const reguler2BabSummaries = useMemo(() => {
    if (!isReguler2) return [];
    return REGULER2_BAB_IDS.map((babId) => {
      const meta = REGULER2_BAB_META[babId];
      const scopes: Reguler2ExamScope[] = [...meta.binaIds, 'all'];
      const allTulisValues: number[] = [];
      const allLisanValues: number[] = [];
      let pendingRecsTotal = 0;

      const scopeRows = scopes.map((scope) => {
        const summary = computeReguler2Bab1Summary(
          scope,
          r2TulisScores,
          r2LisanScores,
          babId
        );

        for (const fmt of REGULER2_TULIS_FORMATS) {
          const entry = r2TulisScores[makeReguler2ScoreKey(babId, scope, fmt)];
          if (entry) allTulisValues.push(entry.score);
        }

        let pendingRecs = 0;
        for (const mode of REGULER2_LISAN_MODES) {
          const key = makeReguler2ScoreKey(babId, scope, mode);
          const entry = r2LisanScores[key];
          if (entry) {
            allLisanValues.push(entry.score);
          } else if (r2LisanRecordings[key]) {
            pendingRecs += 1;
          }
        }
        pendingRecsTotal += pendingRecs;

        return {
          scope,
          label: meta.binaLabels[scope] ?? scope,
          verbsAr: meta.binaVerbsAr[scope] ?? '',
          summary,
          pendingRecs,
        };
      });

      const tulisAvg =
        allTulisValues.length > 0
          ? Math.round(
              allTulisValues.reduce((sum, v) => sum + v, 0) / allTulisValues.length
            )
          : null;
      const lisanAvg =
        allLisanValues.length > 0
          ? Math.round(
              allLisanValues.reduce((sum, v) => sum + v, 0) / allLisanValues.length
            )
          : null;

      const completedFinals = scopeRows
        .map((r) => r.summary.finalScore)
        .filter((v): v is number => v !== null);
      const babFinalAvg =
        completedFinals.length > 0
          ? Math.round(
              completedFinals.reduce((sum, v) => sum + v, 0) / completedFinals.length
            )
          : null;

      const passedScopesCount = scopeRows.filter((r) => r.summary.passed).length;
      const tulisMax = scopes.length * REGULER2_TULIS_FORMATS.length;
      const lisanMax = scopes.length * REGULER2_LISAN_MODES.length;
      const hasActivity =
        allTulisValues.length > 0 ||
        allLisanValues.length > 0 ||
        pendingRecsTotal > 0;

      return {
        babId,
        meta,
        scopeRows,
        tulisAvg,
        lisanAvg,
        babFinalAvg,
        tulisCompleted: allTulisValues.length,
        tulisMax,
        lisanCompleted: allLisanValues.length,
        lisanMax,
        pendingRecsTotal,
        completedScopesCount: completedFinals.length,
        passedScopesCount,
        totalScopesCount: scopes.length,
        hasActivity,
        passed: babFinalAvg !== null && babFinalAvg >= PASSING_SCORE,
        examOpen: r2ExamOpenByBab[babId],
      };
    });
  }, [isReguler2, r2TulisScores, r2LisanScores, r2LisanRecordings, r2ExamOpenByBab]);

  const reguler2Overall = useMemo(() => {
    const totalTulisDone = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.tulisCompleted,
      0
    );
    const totalTulisMax = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.tulisMax,
      0
    );
    const totalLisanDone = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.lisanCompleted,
      0
    );
    const totalLisanMax = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.lisanMax,
      0
    );
    const totalPendingRecs = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.pendingRecsTotal,
      0
    );
    const completedScopesTotal = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.completedScopesCount,
      0
    );
    const passedScopesTotal = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.passedScopesCount,
      0
    );
    const totalScopesTotal = reguler2BabSummaries.reduce(
      (sum, b) => sum + b.totalScopesCount,
      0
    );
    const startedBabsCount = reguler2BabSummaries.filter((b) => b.hasActivity).length;
    const babFinals = reguler2BabSummaries
      .map((b) => b.babFinalAvg)
      .filter((v): v is number => v !== null);
    const overallFinalAvg =
      babFinals.length > 0
        ? Math.round(babFinals.reduce((sum, v) => sum + v, 0) / babFinals.length)
        : null;

    return {
      completedComponents: totalTulisDone + totalLisanDone,
      totalComponents: totalTulisMax + totalLisanMax,
      totalTulisDone,
      totalTulisMax,
      totalLisanDone,
      totalLisanMax,
      totalPendingRecs,
      completedScopesTotal,
      passedScopesTotal,
      totalScopesTotal,
      startedBabsCount,
      totalBabs: REGULER2_BAB_IDS.length,
      overallFinalAvg,
    };
  }, [reguler2BabSummaries]);

  const openAttemptReview = (attempt: QuizAttempt) => {
    window.location.assign(
      buildReviewUrl({ attemptId: attempt.id, returnSection: 'my_progress' })
    );
  };

  const myAttempts = useMemo(
    () => attempts.filter((a) => a.studentId === student.id),
    [attempts, student.id]
  );

  const classBabs = useMemo(
    () => getActiveSemesterBabs(examAccess, student.kelas),
    [examAccess, student.kelas]
  );

  const perBabRows = useMemo(() => {
    return classBabs.map((bab) => {
      const summary = summarizeBabAttempts(bab, myAttempts);
      return {
        bab,
        summary,
        attemptCount: summary.attemptCount,
        bestScore: summary.bestScore,
        latestScore: summary.latestScore,
        lastTime: summary.latestTime,
        passed: summary.passed,
      };
    });
  }, [classBabs, myAttempts]);

  const completedBabsCount = perBabRows.filter((r) => r.bestScore !== null).length;
  const passedBabsCount = perBabRows.filter((r) => r.passed).length;
  const avgBestScore =
    completedBabsCount > 0
      ? Math.round(
          perBabRows
            .filter((r) => r.bestScore !== null)
            .reduce((sum, r) => sum + (r.bestScore ?? 0), 0) / completedBabsCount
        )
      : 0;
  const webScoreForFinal = completedBabsCount > 0 ? avgBestScore : null;
  const finalGrade = useMemo(
    () => computeFinalGradeSummary(webScoreForFinal, manualScore),
    [webScoreForFinal, manualScore]
  );
  const oralSetoranBabs = setoran?.completedBabs || [];

  if (isReguler2) {
    return (
      <div className="space-y-5 sm:space-y-6">
        {/* Top Stats Summary — Reguler 2 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
            <div className="text-xs font-medium text-[#475569]">
              Progres Komponen Reguler 2
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
              {reguler2Overall.completedComponents} / {reguler2Overall.totalComponents}
            </div>
            <div className="text-xs text-[#475569] mt-1">
              {student.kelas} · Kelompok {student.gender} ·{' '}
              <span className="tabular-nums">
                {reguler2Overall.startedBabsCount}/{reguler2Overall.totalBabs}
              </span>{' '}
              Bab aktif
            </div>
          </div>

          <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
            <div className="text-xs font-medium text-[#475569]">
              Rata-rata Nilai Akhir
            </div>
            <div
              className={`text-xl sm:text-2xl font-semibold tabular-nums mt-1 ${
                reguler2Overall.overallFinalAvg === null
                  ? 'text-[#475569]'
                  : reguler2Overall.overallFinalAvg >= PASSING_SCORE
                  ? 'text-[#065F46]'
                  : 'text-[#991B1B]'
              }`}
            >
              {reguler2Overall.overallFinalAvg !== null
                ? reguler2Overall.overallFinalAvg
                : '—'}
            </div>
            <div className="text-xs text-[#475569] mt-1">
              <span className="tabular-nums">{reguler2Overall.passedScopesTotal}</span> dari{' '}
              <span className="tabular-nums">{reguler2Overall.totalScopesTotal}</span>{' '}
              cakupan lulus (KKM <span className="tabular-nums">{PASSING_SCORE}</span>)
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
            <div className="text-xs font-medium text-[#475569]">
              Rincian Tulis &amp; Lisan
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
              {reguler2Overall.totalTulisDone} Tulis · {reguler2Overall.totalLisanDone} Lisan
            </div>
            <div className="text-xs text-[#475569] mt-1">
              {reguler2Overall.totalPendingRecs > 0
                ? `${reguler2Overall.totalPendingRecs} rekaman lisan menunggu nilai pengajar`
                : 'Bobot nilai akhir: 50% Tulis + 50% Lisan'}
            </div>
          </div>
        </div>

        {/* Action & Refresh Header */}
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <BookOpenCheck className="w-4 h-4 text-[#065F46] shrink-0" />
              <span>Rekap Nilai Resmi Reguler 2 (Bab 1 &amp; Bab 2)</span>
            </div>
            <p className="text-xs text-[#475569] leading-relaxed">
              Setiap bina&apos; terdiri dari 4 format Ujian Tulis dan 3 mode Ujian Lisan. Nilai akhir per bina&apos; dihitung saat komponen Tulis &amp; Lisan lengkap (KKM {PASSING_SCORE}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadReguler2Scores()}
              disabled={r2Loading}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] disabled:opacity-50 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${r2Loading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={() => onStartBabExam('r2-bab-1')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              Buka Ujian Reguler 2
            </button>
          </div>
        </div>

        {/* Loading State (initial) */}
        {r2Loading && !r2LoadedOnce ? (
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-xs sm:text-sm text-[#475569]">
            <Loader2 className="w-5 h-5 animate-spin text-[#065F46]" />
            <span>Memuat nilai resmi Reguler 2 dari server...</span>
          </div>
        ) : r2Error ? (
          <div
            role="alert"
            className="bg-white border border-[#FDE68A] rounded-xl p-6 text-center space-y-3"
          >
            <div className="w-10 h-10 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="text-sm font-semibold text-[#0F172A]">
              Gagal Memuat Nilai Reguler 2
            </div>
            <p className="text-xs text-[#475569] max-w-md mx-auto leading-relaxed">
              {r2Error}
            </p>
            <button
              type="button"
              onClick={() => void loadReguler2Scores()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-6">
            {reguler2BabSummaries.map((bab) => (
              <div
                key={bab.babId}
                className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden"
              >
                {/* Bab Header */}
                <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] bg-[#FAF8F4] flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                        {bab.meta.badgeText}
                      </span>
                      <span className="text-[11px] font-medium text-[#475569] bg-white border border-[#D6D3CD] px-2.5 py-0.5 rounded">
                        {bab.meta.shighatBadge}
                      </span>
                      {bab.examOpen === false && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                          <Lock className="w-3 h-3" />
                          Akses Ditutup
                        </span>
                      )}
                    </div>
                    <h2 className="text-base sm:text-lg font-semibold text-[#0F172A] flex flex-wrap items-center gap-2 pt-0.5">
                      <span>{bab.meta.title}</span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-2xl font-semibold leading-[2.0] text-[#065F46]"
                      >
                        {bab.meta.wazanAr}
                      </span>
                      <span className="text-xs font-medium text-[#475569]">
                        ({bab.meta.wazanLatin})
                      </span>
                    </h2>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {bab.meta.subtitle}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {bab.babFinalAvg !== null ? (
                      bab.passed ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Lulus (KKM {PASSING_SCORE})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          Di Bawah KKM ({PASSING_SCORE})
                        </span>
                      )
                    ) : bab.hasActivity ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Sedang Dikerjakan
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD]">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        Belum Ujian
                      </span>
                    )}
                  </div>
                </div>

                {/* Bab Summary Metrics */}
                <div className="px-4 sm:px-6 py-4 border-b border-[#E7E4DE] grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
                    <div className="text-[11px] font-medium text-[#475569]">
                      Rata-rata Ujian Tulis (50%)
                    </div>
                    <div className="text-lg font-semibold text-[#0F172A] tabular-nums mt-0.5">
                      {bab.tulisAvg !== null ? bab.tulisAvg : '—'}
                    </div>
                    <div className="text-[11px] text-[#475569] tabular-nums">
                      {bab.tulisCompleted} / {bab.tulisMax} format selesai
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
                    <div className="text-[11px] font-medium text-[#475569]">
                      Rata-rata Ujian Lisan (50%)
                    </div>
                    <div className="text-lg font-semibold text-[#0F172A] tabular-nums mt-0.5">
                      {bab.lisanAvg !== null ? bab.lisanAvg : '—'}
                    </div>
                    <div className="text-[11px] text-[#475569] tabular-nums">
                      {bab.lisanCompleted} / {bab.lisanMax} mode dinilai
                      {bab.pendingRecsTotal > 0
                        ? ` · ${bab.pendingRecsTotal} menunggu nilai`
                        : ''}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
                    <div className="text-[11px] font-semibold text-[#065F46]">
                      Rata-rata Nilai Akhir Bab
                    </div>
                    <div
                      className={`text-lg font-semibold tabular-nums mt-0.5 ${
                        bab.babFinalAvg === null
                          ? 'text-[#475569]'
                          : bab.passed
                          ? 'text-[#065F46]'
                          : 'text-[#991B1B]'
                      }`}
                    >
                      {bab.babFinalAvg !== null ? bab.babFinalAvg : '—'}
                    </div>
                    <div className="text-[11px] text-[#065F46] tabular-nums">
                      {bab.completedScopesCount} / {bab.totalScopesCount} cakupan lengkap ·{' '}
                      {bab.passedScopesCount} lulus
                    </div>
                  </div>
                </div>

                {/* Per-Bina Breakdown Table */}
                <div className="md:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
                  Geser tabel ke kanan untuk melihat semua kolom →
                </div>
                <div className="overflow-x-auto isolate">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#D6D3CD] text-xs font-semibold text-[#475569] bg-[#F4F0EA]">
                        <th className="py-3 px-3 sm:px-5">Bina&apos; / Cakupan</th>
                        <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">
                          Nilai Tulis
                        </th>
                        <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">
                          Nilai Lisan
                        </th>
                        <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">
                          Nilai Akhir
                        </th>
                        <th className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">
                          Status KKM
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E4DE] text-xs">
                      {bab.scopeRows.map((row) => {
                        const hasScopeActivity =
                          row.summary.tulisCompleted > 0 ||
                          row.summary.lisanCompleted > 0 ||
                          row.pendingRecs > 0;
                        return (
                          <tr key={row.scope} className="hover:bg-[#FAF8F4]">
                            <td className="py-3 px-3 sm:px-5 min-w-[180px]">
                              <div className="font-semibold text-[#0F172A]">
                                {row.label}
                              </div>
                              {row.verbsAr && (
                                <div
                                  dir="rtl"
                                  lang="ar"
                                  className="font-arabic text-base leading-[1.9] text-[#475569] text-right mt-0.5"
                                >
                                  {row.verbsAr}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 sm:px-5 text-right tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-[#0F172A]">
                                {row.summary.tulisAvg !== null
                                  ? row.summary.tulisAvg
                                  : '—'}
                              </div>
                              <div className="text-[11px] text-[#475569]">
                                {row.summary.tulisCompleted}/{row.summary.tulisTotal} format
                              </div>
                            </td>
                            <td className="py-3 px-3 sm:px-5 text-right tabular-nums whitespace-nowrap">
                              <div className="font-semibold text-[#0F172A]">
                                {row.summary.lisanAvg !== null
                                  ? row.summary.lisanAvg
                                  : '—'}
                              </div>
                              <div className="text-[11px] text-[#475569]">
                                {row.summary.lisanCompleted}/{row.summary.lisanTotal} mode
                                {row.pendingRecs > 0
                                  ? ` · ${row.pendingRecs} menunggu`
                                  : ''}
                              </div>
                            </td>
                            <td className="py-3 px-3 sm:px-5 text-right tabular-nums whitespace-nowrap">
                              {row.summary.finalScore !== null ? (
                                <span
                                  className={`text-sm font-semibold ${
                                    row.summary.passed
                                      ? 'text-[#065F46]'
                                      : 'text-[#991B1B]'
                                  }`}
                                >
                                  {row.summary.finalScore}
                                </span>
                              ) : (
                                <span className="text-[#475569]">—</span>
                              )}
                            </td>
                            <td className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">
                              {row.summary.finalScore !== null ? (
                                row.summary.passed ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                                    Lulus
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                                    <XCircle className="w-3 h-3 shrink-0" />
                                    Di Bawah KKM
                                  </span>
                                )
                              ) : hasScopeActivity ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  Belum Lengkap
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  Belum Ujian
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Bab Dikerjakan</div>
          <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
            {completedBabsCount} / {classBabs.length} Bab
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {student.kelas} · Kelompok {student.gender}
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">
            {student.kelas === 'Reguler 1'
              ? 'Rata-rata Ujian Web (50%)'
              : 'Rata-rata Ujian Web'}
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#065F46] tabular-nums mt-1">
            {completedBabsCount > 0 ? avgBestScore : '—'}
          </div>
          <div className="text-xs text-[#475569] mt-1">
            <span className="tabular-nums">{passedBabsCount}</span> Bab lulus (KKM <span className="tabular-nums">{PASSING_SCORE}</span>)
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Total Pengerjaan Ujian</div>
          <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
            {myAttempts.length} Kali
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {oralSetoranBabs.length > 0
              ? `Setoran lisan diverifikasi: ${oralSetoranBabs.length} Bab`
              : `Seluruh pengerjaan tercatat otomatis`}
          </div>
        </div>
      </div>

      {/* Weighted Final Score Breakdown Card (Semester 1 Reguler 1: 50% Web + 10% UTS + 40% UAS) */}
      {student.kelas === 'Reguler 1' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Komposisi Nilai Akhir Semester 1 (50% Ujian Web · 10% UTS · 40% UAS)
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Nilai UTS dan UAS Semester 1 diinput oleh pengajar/admin sebagai bagian dari evaluasi akhir Reguler 1.
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border ${
                finalGrade.finalScore === null
                  ? 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                  : !finalGrade.isComplete
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  : finalGrade.passed
                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
              }`}
            >
              {finalGrade.finalScore === null ? (
                <>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  Belum Ada Nilai
                </>
              ) : !finalGrade.isComplete ? (
                <>
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  Nilai Sementara (Belum Lengkap)
                </>
              ) : finalGrade.passed ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Lulus (KKM {PASSING_SCORE})
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5 shrink-0" />
                  Di Bawah KKM ({PASSING_SCORE})
                </>
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Ujian Web (Bobot 50%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.webScore !== null ? finalGrade.webScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.webWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.webWeighted)} poin`
                  : 'Belum ada Bab selesai'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Nilai UTS Sem. 1 (Bobot 10%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.utsScore !== null ? finalGrade.utsScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.utsWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.utsWeighted)} poin`
                  : 'Belum diinput admin'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Nilai UAS Sem. 1 (Bobot 40%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.uasScore !== null ? finalGrade.uasScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.uasWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.uasWeighted)} poin`
                  : 'Belum diinput admin'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
              <div className="text-[11px] font-semibold text-[#065F46]">
                Total Nilai Akhir Sem. 1
              </div>
              <div className="text-2xl font-semibold text-[#065F46] tabular-nums mt-1">
                {formatGradeNumber(finalGrade.finalScore)}
              </div>
              <div className="text-[11px] text-[#065F46] mt-1">
                {finalGrade.isComplete
                  ? 'Akumulasi penuh 100%'
                  : 'Menunggu komponen lengkap'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Per-Bab Score Breakdown Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Rekap Nilai Ujian Per Bab
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Nilai terbaik Anda pada setiap bab (KKM kelulusan: {PASSING_SCORE}).
            </p>
          </div>
        </div>

        {perBabRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569]">
            Belum ada soal ujian yang tersedia untuk kelas {student.kelas}.
          </div>
        ) : (
          <>
            <div className="md:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
              Geser tabel ke kanan untuk melihat semua kolom →
            </div>
            <div className="overflow-x-auto isolate">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] text-xs font-semibold text-[#475569] bg-[#F4F0EA]">
                    <th className="py-3 px-3 sm:px-5">Bab</th>
                    <th className="py-3 px-3 sm:px-5">Wazan &amp; Materi</th>
                    <th className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">Status</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai Terbaik</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai Terakhir</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {perBabRows.map((row) => (
                    <tr key={row.bab.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-3 px-3 sm:px-5 font-semibold text-[#0F172A] whitespace-nowrap">
                        {row.bab.kode}
                      </td>
                      <td className="py-3 px-3 sm:px-5 min-w-[160px]">
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg font-semibold leading-[1.9] py-0.5 text-[#0F172A] text-right"
                        >
                          {row.bab.wazanAr}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          {row.bab.namaBab}
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">
                        {row.attemptCount === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                            <Clock className="w-3 h-3" />
                            Belum Ujian
                          </span>
                        ) : row.bestScore === null ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                            <Clock className="w-3 h-3" />
                            {row.summary.completedSections}/{row.summary.totalSections} Bagian
                          </span>
                        ) : row.passed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                            <CheckCircle2 className="w-3 h-3" />
                            Lulus
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                            <XCircle className="w-3 h-3" />
                            Perlu Mengulang
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums">
                        {row.bestScore !== null ? (
                          <span
                            className={`text-sm font-semibold ${
                              row.passed ? 'text-[#065F46]' : 'text-[#991B1B]'
                            }`}
                          >
                            {row.bestScore}
                          </span>
                        ) : (
                          <span className="text-[#475569]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums text-[#475569]">
                        {row.latestScore !== null ? row.latestScore : '—'}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        {!isExamSectionOpen(examAccess, student.kelas, row.bab.id, null) ? (
                          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-semibold rounded-lg bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] whitespace-nowrap">
                            <Lock className="w-3 h-3" />
                            Ditutup
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onStartBabExam(row.bab.id)}
                            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                              row.attemptCount > 0 && !row.summary.sectioned
                                ? 'bg-white border border-[#D6D3CD] text-[#0F172A] hover:bg-[#F4F0EA]'
                                : 'bg-[#065F46] hover:bg-[#064E3B] text-white'
                            }`}
                          >
                            {row.summary.sectioned ? (
                              <>
                                <Play className="w-3 h-3" />
                                Pilih Bagian
                              </>
                            ) : row.attemptCount > 0 ? (
                              <>
                                <RotateCcw className="w-3 h-3" />
                                Ulangi
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3" />
                                Kerjakan
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Student's Own Chronological Exam History */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-[#065F46] shrink-0" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Riwayat Pengerjaan Ujian Saya
            </h2>
          </div>
          <span className="text-xs text-[#475569] tabular-nums shrink-0">
            {myAttempts.length} Catatan
          </span>
        </div>

        {myAttempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569]">
            Anda belum mengerjakan ujian bab apa pun. Pilih salah satu bab di atas untuk mulai mengerjakan.
          </div>
        ) : (
          <>
            <div className="md:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
              Geser tabel ke kanan untuk melihat semua kolom →
            </div>
            <div className="overflow-x-auto isolate">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] text-xs font-semibold text-[#475569] bg-[#F4F0EA]">
                    <th className="py-3 px-3 sm:px-5 whitespace-nowrap">Waktu</th>
                    <th className="py-3 px-3 sm:px-5">Bab</th>
                    <th className="py-3 px-3 sm:px-5 whitespace-nowrap">Jenis</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Benar</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Tanda</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Jawaban</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {myAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-3 px-3 sm:px-5 text-[#475569] tabular-nums whitespace-nowrap">
                        {att.timestamp}
                      </td>
                      <td className="py-3 px-3 sm:px-5 font-semibold text-[#0F172A] min-w-[140px]">
                        {att.babLabel}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-[#475569] whitespace-nowrap">
                        {MODE_LABELS[att.mode]}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums text-[#0F172A] whitespace-nowrap">
                        {att.correctCount} / {att.totalQuestions}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            att.score >= PASSING_SCORE
                              ? 'text-[#065F46]'
                              : 'text-[#991B1B]'
                          }`}
                        >
                          {att.score}
                        </span>
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        {(() => {
                          const markedCount =
                            att.markedQuestionCount ??
                            att.reviewItems?.filter((item) => item.markedAsProblem).length ??
                            0;
                          return markedCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                              <Flag className="w-3 h-3" />
                              {markedCount}
                            </span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          );
                        })()}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        <button
                          type="button"
                          onClick={() => openAttemptReview(att)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Lihat Jawaban
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
