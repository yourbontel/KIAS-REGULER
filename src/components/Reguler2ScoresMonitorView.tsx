import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  History,
  Mic,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { PASSING_SCORE, Student, StudentGender } from '../data/students';
import {
  REGULER2_BAB_META,
  REGULER2_EXAM_FORMAT_META,
  makeReguler2ScoreKey,
  type Reguler2BabId,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';
import {
  computeReguler2Bab1Summary,
  fetchAdminReguler2AllScores,
  fetchReguler2TulisReviewFromServer,
  resetAdminReguler2TulisAttempt,
  type AdminReguler2RecentSession,
  type AdminReguler2StudentScores,
  type LisanMode,
  type SubmitReguler2TulisResponse,
} from '../utils/reguler2Scores';
import { downloadCsv } from '../utils/csv';

type MonitorScopeTab = 'overview' | Reguler2ExamScope;
type MonitorSubView = 'matrix' | 'history';
type StatusFilter = 'all' | 'started' | 'not_started' | 'passed' | 'not_passed';

const BAB_TABS: { id: Reguler2BabId; label: string }[] = [
  { id: 'r2-bab-1', label: 'Bab 1 · فَعَلَ — يَفْعُلُ' },
  { id: 'r2-bab-2', label: 'Bab 2 · فَعَّلَ — يُفَعِّلُ' },
];

const FALLBACK_SCOPE_LABELS: Record<string, string> = {
  shahih: "Fi'il Shahih",
  mudhaaf: "Fi'il Mudha'af",
  ajwaf_wawi: 'Ajwaf Wawi',
  naqish_wawi: 'Naqish Wawi',
  mitsal: "Fi'il Mitsal",
  ajwaf: "Fi'il Ajwaf",
  naqish: "Fi'il Naqish",
  lafif_mafruq: 'Lafif Mafruq',
  lafif_maqrun: 'Lafif Maqrun',
  all: "Semua Bina'",
};

const TULIS_FORMATS: { id: Reguler2ExamFormat; short: string; label: string }[] = [
  { id: 'mcq', short: 'PG', label: 'Pilihan Ganda' },
  { id: 'assemble', short: 'Rakit', label: 'Rakit Kata' },
  { id: 'matching', short: 'Cocok', label: "Cocokkan Bina'" },
  { id: 'tap_word', short: 'Ketuk', label: 'Ketuk Kata' },
];

const LISAN_MODES: { id: LisanMode; short: string; label: string }[] = [
  { id: 'flashcard', short: 'Flashcard', label: 'Flashcard Kilat' },
  { id: 'sambung', short: 'Sambung', label: 'Sambung Suara' },
  { id: 'gundul', short: 'Koreksi', label: 'Koreksi Tashrif' },
];

const EMPTY_SCORES: AdminReguler2StudentScores = {
  tulisScores: {},
  lisanScores: {},
  lisanRecordingKeys: [],
  lastActivityAt: null,
  lastActivityIso: null,
};

function scoreBadgeClass(score: number): string {
  return score >= PASSING_SCORE
    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
    : 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]';
}

interface ReviewModalState {
  studentId: string;
  studentName: string;
  babId: Reguler2BabId;
  scope: Reguler2ExamScope;
  format: Reguler2ExamFormat;
  loading: boolean;
  error: string | null;
  data: SubmitReguler2TulisResponse | null;
}

interface Reguler2ScoresMonitorViewProps {
  students: Student[];
  selectedGender?: 'Semua' | StudentGender;
  onOpenLisanResults?: (babId?: Reguler2BabId) => void;
}

export const Reguler2ScoresMonitorView: React.FC<Reguler2ScoresMonitorViewProps> = ({
  students,
  selectedGender: controlledGender,
  onOpenLisanResults,
}) => {
  const [scoresByStudent, setScoresByStudent] = useState<
    Record<string, AdminReguler2StudentScores>
  >({});
  const [recentSessions, setRecentSessions] = useState<AdminReguler2RecentSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [babTab, setBabTab] = useState<Reguler2BabId>('r2-bab-1');
  const [subView, setSubView] = useState<MonitorSubView>('matrix');
  const [scopeTab, setScopeTab] = useState<MonitorScopeTab>('overview');

  const activeBabMeta = REGULER2_BAB_META[babTab];
  const activeScopes = useMemo<Reguler2ExamScope[]>(
    () => [...activeBabMeta.binaIds, 'all'],
    [activeBabMeta]
  );
  const getScopeLabel = useCallback(
    (sc: Reguler2ExamScope) => activeBabMeta.binaLabels[sc] ?? FALLBACK_SCOPE_LABELS[sc] ?? sc,
    [activeBabMeta]
  );
  const getScopeShortLabel = useCallback(
    (sc: Reguler2ExamScope) => activeBabMeta.binaShortLabels[sc] ?? FALLBACK_SCOPE_LABELS[sc] ?? sc,
    [activeBabMeta]
  );
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>(
    controlledGender ?? 'Semua'
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showDemo, setShowDemo] = useState(false);

  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [reviewModal, setReviewModal] = useState<ReviewModalState | null>(null);
  const [resetBusyKey, setResetBusyKey] = useState<string | null>(null);

  useEffect(() => {
    if (controlledGender !== undefined) {
      setGenderFilter(controlledGender);
    }
  }, [controlledGender]);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminReguler2AllScores();
      setScoresByStudent(res.scoresByStudent);
      setRecentSessions(res.recentTulisSessions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data nilai Reguler 2.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
    const onUpdated = () => {
      void loadOverview();
    };
    window.addEventListener('reguler2-scores-updated', onUpdated);
    return () => window.removeEventListener('reguler2-scores-updated', onUpdated);
  }, [loadOverview]);

  useEffect(() => {
    if (!detailStudentId && !reviewModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (reviewModal) setReviewModal(null);
        else setDetailStudentId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [detailStudentId, reviewModal]);

  const studentsById = useMemo(
    () => new Map(students.map((st) => [st.id, st])),
    [students]
  );

  const reguler2Students = useMemo(() => {
    return students.filter((st) => {
      if (st.kelas !== 'Reguler 2') return false;
      if (!showDemo && st.id.startsWith('demo-')) return false;
      return true;
    });
  }, [students, showDemo]);

  const genderFilteredStudents = useMemo(() => {
    return reguler2Students.filter((st) =>
      genderFilter === 'Semua' ? true : st.gender === genderFilter
    );
  }, [reguler2Students, genderFilter]);

  const getStudentScores = useCallback(
    (studentId: string): AdminReguler2StudentScores =>
      scoresByStudent[studentId] || EMPTY_SCORES,
    [scoresByStudent]
  );

  const computeOverallStudentStats = useCallback(
    (studentId: string) => {
      const data = getStudentScores(studentId);
      const allTulisValues: number[] = [];
      const allLisanValues: number[] = [];
      let pendingRecordings = 0;

      for (const sc of activeScopes) {
        for (const fmt of TULIS_FORMATS) {
          const entry = data.tulisScores[makeReguler2ScoreKey(babTab, sc, fmt.id)];
          if (entry) allTulisValues.push(entry.score);
        }
        for (const mode of LISAN_MODES) {
          const key = makeReguler2ScoreKey(babTab, sc, mode.id);
          const entry = data.lisanScores[key];
          if (entry) {
            allLisanValues.push(entry.score);
          } else if (data.lisanRecordingKeys.includes(key)) {
            pendingRecordings += 1;
          }
        }
      }

      const tulisAvg =
        allTulisValues.length > 0
          ? Math.round(
              allTulisValues.reduce((sum, val) => sum + val, 0) / allTulisValues.length
            )
          : null;
      const lisanAvg =
        allLisanValues.length > 0
          ? Math.round(
              allLisanValues.reduce((sum, val) => sum + val, 0) / allLisanValues.length
            )
          : null;

      const completedFinalScores = activeScopes.map((sc) =>
        computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babTab).finalScore
      ).filter((v): v is number => v !== null);

      const overallFinalAvg =
        completedFinalScores.length > 0
          ? Math.round(
              completedFinalScores.reduce((sum, val) => sum + val, 0) /
                completedFinalScores.length
            )
          : null;

      return {
        tulisCount: allTulisValues.length,
        tulisMax: activeScopes.length * TULIS_FORMATS.length,
        lisanCount: allLisanValues.length,
        lisanMax: activeScopes.length * LISAN_MODES.length,
        tulisAvg,
        lisanAvg,
        overallFinalAvg,
        pendingRecordings,
        hasAnyActivity:
          allTulisValues.length > 0 ||
          allLisanValues.length > 0 ||
          pendingRecordings > 0,
      };
    },
    [getStudentScores, activeScopes, babTab]
  );

  // KPI metrics for current gender filter & scope tab
  const kpiStats = useMemo(() => {
    const totalStudents = genderFilteredStudents.length;
    const ikhwanCount = genderFilteredStudents.filter((s) => s.gender === 'Ikhwan').length;
    const akhwatCount = genderFilteredStudents.filter((s) => s.gender === 'Akhwat').length;

    let startedStudents = 0;
    let totalTulisSubmitted = 0;
    let totalLisanGraded = 0;
    let pendingRecordingsTotal = 0;
    const tulisAvgs: number[] = [];
    const lisanAvgs: number[] = [];

    for (const st of genderFilteredStudents) {
      const data = getStudentScores(st.id);
      if (scopeTab === 'overview') {
        const overall = computeOverallStudentStats(st.id);
        if (overall.hasAnyActivity) startedStudents += 1;
        totalTulisSubmitted += overall.tulisCount;
        totalLisanGraded += overall.lisanCount;
        pendingRecordingsTotal += overall.pendingRecordings;
        if (overall.tulisAvg !== null) tulisAvgs.push(overall.tulisAvg);
        if (overall.lisanAvg !== null) lisanAvgs.push(overall.lisanAvg);
      } else {
        const summary = computeReguler2Bab1Summary(
          scopeTab,
          data.tulisScores,
          data.lisanScores,
          babTab
        );
        const scopeRecCount = LISAN_MODES.filter((m) =>
          data.lisanRecordingKeys.includes(makeReguler2ScoreKey(babTab, scopeTab, m.id))
        ).length;
        const scopePending = LISAN_MODES.filter((m) => {
          const k = makeReguler2ScoreKey(babTab, scopeTab, m.id);
          return data.lisanRecordingKeys.includes(k) && !data.lisanScores[k];
        }).length;

        if (summary.tulisCompleted > 0 || summary.lisanCompleted > 0 || scopeRecCount > 0) {
          startedStudents += 1;
        }
        totalTulisSubmitted += summary.tulisCompleted;
        totalLisanGraded += summary.lisanCompleted;
        pendingRecordingsTotal += scopePending;
        if (summary.tulisAvg !== null) tulisAvgs.push(summary.tulisAvg);
        if (summary.lisanAvg !== null) lisanAvgs.push(summary.lisanAvg);
      }
    }

    const avgTulis =
      tulisAvgs.length > 0
        ? Math.round(tulisAvgs.reduce((a, b) => a + b, 0) / tulisAvgs.length)
        : null;
    const avgLisan =
      lisanAvgs.length > 0
        ? Math.round(lisanAvgs.reduce((a, b) => a + b, 0) / lisanAvgs.length)
        : null;

    return {
      totalStudents,
      ikhwanCount,
      akhwatCount,
      startedStudents,
      startedPct: totalStudents > 0 ? Math.round((startedStudents / totalStudents) * 100) : 0,
      totalTulisSubmitted,
      totalLisanGraded,
      pendingRecordingsTotal,
      avgTulis,
      avgLisan,
    };
  }, [genderFilteredStudents, scopeTab, babTab, getStudentScores, computeOverallStudentStats]);

  // Filtered student rows for matrix table
  const visibleStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return genderFilteredStudents.filter((st) => {
      if (q && !st.name.toLowerCase().includes(q) && !st.kota.toLowerCase().includes(q)) {
        return false;
      }
      if (statusFilter === 'all') return true;

      const data = getStudentScores(st.id);
      if (scopeTab === 'overview') {
        const overall = computeOverallStudentStats(st.id);
        const refScore = overall.overallFinalAvg ?? overall.tulisAvg ?? overall.lisanAvg;
        if (statusFilter === 'started') return overall.hasAnyActivity;
        if (statusFilter === 'not_started') return !overall.hasAnyActivity;
        if (statusFilter === 'passed') return refScore !== null && refScore >= PASSING_SCORE;
        if (statusFilter === 'not_passed') return refScore !== null && refScore < PASSING_SCORE;
        return true;
      }

      const summary = computeReguler2Bab1Summary(
        scopeTab,
        data.tulisScores,
        data.lisanScores,
        babTab
      );
      const hasRec = LISAN_MODES.some((m) =>
        data.lisanRecordingKeys.includes(makeReguler2ScoreKey(babTab, scopeTab, m.id))
      );
      const hasActivity =
        summary.tulisCompleted > 0 || summary.lisanCompleted > 0 || hasRec;
      const refScore = summary.finalScore ?? summary.tulisAvg ?? summary.lisanAvg;
      if (statusFilter === 'started') return hasActivity;
      if (statusFilter === 'not_started') return !hasActivity;
      if (statusFilter === 'passed') return refScore !== null && refScore >= PASSING_SCORE;
      if (statusFilter === 'not_passed') return refScore !== null && refScore < PASSING_SCORE;
      return true;
    });
  }, [
    genderFilteredStudents,
    searchQuery,
    statusFilter,
    scopeTab,
    babTab,
    getStudentScores,
    computeOverallStudentStats,
  ]);

  // Filtered recent Tulis sessions
  const visibleRecentSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recentSessions.filter((sess) => {
      if ((sess.babId || 'r2-bab-1') !== babTab) {
        return false;
      }
      if (!showDemo && (sess.studentId.startsWith('demo-') || sess.studentId.startsWith('admin:'))) {
        return false;
      }
      const st = studentsById.get(sess.studentId);
      if (genderFilter !== 'Semua' && st && st.gender !== genderFilter) {
        return false;
      }
      if (scopeTab !== 'overview' && sess.scope !== scopeTab) {
        return false;
      }
      if (q) {
        const name = (st?.name || sess.studentId).toLowerCase();
        const code = sess.verificationCode.toLowerCase();
        if (!name.includes(q) && !code.includes(q)) return false;
      }
      return true;
    });
  }, [recentSessions, babTab, showDemo, studentsById, genderFilter, scopeTab, searchQuery]);

  const handleOpenTulisReview = async (
    studentId: string,
    studentName: string,
    scope: Reguler2ExamScope,
    format: Reguler2ExamFormat,
    sessionBabId: Reguler2BabId = babTab
  ) => {
    setReviewModal({
      studentId,
      studentName,
      babId: sessionBabId,
      scope,
      format,
      loading: true,
      error: null,
      data: null,
    });
    try {
      const data = await fetchReguler2TulisReviewFromServer(scope, format, studentId, sessionBabId);
      setReviewModal((prev) =>
        prev ? { ...prev, loading: false, data } : null
      );
    } catch (err) {
      setReviewModal((prev) =>
        prev
          ? {
              ...prev,
              loading: false,
              error: err instanceof Error ? err.message : 'Gagal memuat rincian jawaban.',
            }
          : null
      );
    }
  };

  const handleResetTulis = async (params: {
    studentId: string;
    studentName: string;
    babId?: Reguler2BabId;
    scope?: Reguler2ExamScope;
    format?: Reguler2ExamFormat;
  }) => {
    const targetBab = params.babId ?? babTab;
    const label =
      params.scope && params.format
        ? `${getScopeLabel(params.scope)} · ${REGULER2_EXAM_FORMAT_META[params.format].label}`
        : `SEMUA nilai Ujian Tulisan (${REGULER2_BAB_META[targetBab].title})`;
    const confirmed = window.confirm(
      `Reset ${label} untuk ${params.studentName}?\n\nSantri akan dapat mengerjakan ulang format yang di-reset.`
    );
    if (!confirmed) return;

    const busyKey = `${params.studentId}:${params.scope || 'all'}:${params.format || 'all'}`;
    setResetBusyKey(busyKey);
    setNotice(null);
    try {
      await resetAdminReguler2TulisAttempt({
        babId: targetBab,
        studentId: params.studentId,
        scope: params.scope,
        format: params.format,
      });
      setNotice({
        type: 'success',
        text: `Berhasil mereset ${label} untuk ${params.studentName}.`,
      });
      if (
        reviewModal &&
        reviewModal.studentId === params.studentId &&
        (!params.scope || reviewModal.scope === params.scope) &&
        (!params.format || reviewModal.format === params.format)
      ) {
        setReviewModal(null);
      }
      await loadOverview();
      window.dispatchEvent(new Event('reguler2-scores-updated'));
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mereset nilai tulisan.',
      });
    } finally {
      setResetBusyKey(null);
    }
  };

  const handleExportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (scopeTab === 'overview') {
      const headers = [
        'No',
        'Nama Santri',
        'Kelompok',
        'Kota',
        ...activeScopes.flatMap((sc) => [
          `${getScopeShortLabel(sc)} - Tulis`,
          `${getScopeShortLabel(sc)} - Lisan`,
          `${getScopeShortLabel(sc)} - Akhir`,
        ]),
        'Paket Tulis Selesai',
        'Mode Lisan Dinilai',
        'Rata-rata Tulis',
        'Rata-rata Lisan',
      ];
      const rows = visibleStudents.map((st, idx) => {
        const data = getStudentScores(st.id);
        const overall = computeOverallStudentStats(st.id);
        const perScopeCells = activeScopes.flatMap((sc) => {
          const sum = computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babTab);
          return [sum.tulisAvg ?? '', sum.lisanAvg ?? '', sum.finalScore ?? ''];
        });
        return [
          idx + 1,
          st.name,
          st.gender,
          st.kota,
          ...perScopeCells,
          `${overall.tulisCount}/${overall.tulisMax}`,
          `${overall.lisanCount}/${overall.lisanMax}`,
          overall.tulisAvg ?? '',
          overall.lisanAvg ?? '',
        ];
      });
      downloadCsv(`rekap-nilai-reguler2-${babTab}-ringkasan-${stamp}.csv`, headers, rows);
      return;
    }

    const headers = [
      'No',
      'Nama Santri',
      'Kelompok',
      'Kota',
      'Pilihan Ganda',
      'Rakit Kata',
      "Cocokkan Bina'",
      'Ketuk Kata',
      'Rata-rata Tulis',
      'Flashcard Kilat',
      'Sambung Suara',
      'Koreksi Tashrif',
      'Rata-rata Lisan',
      'Nilai Akhir (50/50)',
      'Status KKM',
    ];
    const rows = visibleStudents.map((st, idx) => {
      const data = getStudentScores(st.id);
      const sum = computeReguler2Bab1Summary(scopeTab, data.tulisScores, data.lisanScores, babTab);
      return [
        idx + 1,
        st.name,
        st.gender,
        st.kota,
        data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, 'mcq')]?.score ?? '',
        data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, 'assemble')]?.score ?? '',
        data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, 'matching')]?.score ?? '',
        data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, 'tap_word')]?.score ?? '',
        sum.tulisAvg ?? '',
        data.lisanScores[makeReguler2ScoreKey(babTab, scopeTab, 'flashcard')]?.score ?? '',
        data.lisanScores[makeReguler2ScoreKey(babTab, scopeTab, 'sambung')]?.score ?? '',
        data.lisanScores[makeReguler2ScoreKey(babTab, scopeTab, 'gundul')]?.score ?? '',
        sum.lisanAvg ?? '',
        sum.finalScore ?? '',
        sum.finalScore === null
          ? 'Belum Lengkap'
          : sum.passed
          ? 'Lulus'
          : 'Belum Lulus',
      ];
    });
    downloadCsv(`rekap-nilai-reguler2-${babTab}-${scopeTab}-${stamp}.csv`, headers, rows);
  };

  const detailStudent = detailStudentId ? studentsById.get(detailStudentId) || null : null;

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-[#D6D3CD] rounded-md p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Santri Reguler 2</span>
            <Users className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
            {kpiStats.totalStudents}
          </div>
          <div className="text-[11px] text-[#475569] tabular-nums">
            {kpiStats.ikhwanCount} Ikhwan · {kpiStats.akhwatCount} Akhwat
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-md p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Sudah Mulai Ujian</span>
            <CheckCircle2 className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
            {kpiStats.startedStudents}{' '}
            <span className="text-sm font-sans font-semibold text-[#475569]">
              / {kpiStats.totalStudents}
            </span>
          </div>
          <div className="text-[11px] text-[#065F46] font-semibold tabular-nums">
            {kpiStats.startedPct}% partisipasi pada tampilan aktif
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-md p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Rata-rata Tulisan</span>
            <BookOpen className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
            {kpiStats.avgTulis ?? '—'}
          </div>
          <div className="text-[11px] text-[#475569] tabular-nums">
            {kpiStats.totalTulisSubmitted} paket tulisan terkumpul
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-md p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Rata-rata Lisan</span>
            <Mic className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
              {kpiStats.avgLisan ?? '—'}
            </span>
            {kpiStats.pendingRecordingsTotal > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] tabular-nums">
                {kpiStats.pendingRecordingsTotal} belum dinilai
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#475569] tabular-nums">
            <span>{kpiStats.totalLisanGraded} mode dinilai</span>
            {onOpenLisanResults && (
              <button
                type="button"
                onClick={() => onOpenLisanResults(babTab)}
                className="font-bold text-[#065F46] hover:underline"
              >
                Nilai Lisan →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notices & Errors */}
      {error && (
        <div
          role="alert"
          className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B] flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="px-3 py-1 rounded bg-white border border-[#FECACA] text-[#991B1B] font-bold hover:bg-rose-50 shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-md border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
            notice.type === 'success'
              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
              : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="p-1 rounded hover:bg-black/5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Monitoring Card */}
      <div className="bg-white border border-[#D6D3CD] rounded-md overflow-hidden">
        {/* Header Bar: Sub-view tabs + Scope tabs */}
        <div className="px-4 sm:px-5 pt-4 pb-3 bg-[#F4F0EA] border-b border-[#D6D3CD] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-md border border-[#D6D3CD] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSubView('matrix')}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-bold transition-colors ${
                  subView === 'matrix'
                    ? 'bg-[#065F46] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                Matriks Nilai Santri
              </button>
              <button
                type="button"
                onClick={() => setSubView('history')}
                className={`min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-bold transition-colors ${
                  subView === 'history'
                    ? 'bg-[#065F46] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                Riwayat Tulisan ({visibleRecentSessions.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] bg-white border border-[#D6D3CD] rounded px-2.5 py-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showDemo}
                  onChange={(e) => setShowDemo(e.target.checked)}
                  className="rounded border-slate-300 text-[#065F46] focus:ring-[#065F46]"
                />
                Akun Demo
              </label>

              <button
                type="button"
                onClick={() => void loadOverview()}
                disabled={loading}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#FAF8F4] border border-[#D6D3CD] rounded transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Muat Ulang
              </button>

              {subView === 'matrix' && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={visibleStudents.length === 0}
                  className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-[#065F46] hover:bg-[#004532] disabled:bg-slate-300 rounded transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh CSV
                </button>
              )}
            </div>
          </div>

          {/* Bab Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-[#D6D3CD]/70">
            {BAB_TABS.map((bt) => {
              const active = babTab === bt.id;
              return (
                <button
                  key={bt.id}
                  type="button"
                  onClick={() => {
                    setBabTab(bt.id);
                    setScopeTab('overview');
                  }}
                  className={`min-h-[34px] px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : 'bg-white text-[#475569] border-[#D6D3CD] hover:border-[#065F46] hover:text-[#0F172A]'
                  }`}
                >
                  {bt.label}
                </button>
              );
            })}
          </div>

          {/* Scope Bina' Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'overview' as MonitorScopeTab, label: "Ringkasan Semua Bina'" },
                ...activeScopes.map((sc) => ({
                  id: sc as MonitorScopeTab,
                  label: getScopeLabel(sc),
                })),
              ]
            ).map((tab) => {
              const active = scopeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScopeTab(tab.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : 'bg-white text-[#475569] border-[#D6D3CD] hover:border-[#065F46] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter Row */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E5E2DC] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Kelompok"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'Semua' | StudentGender)}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-white border border-[#D6D3CD] rounded text-[#0F172A]"
            >
              <option value="Semua">Ikhwan &amp; Akhwat</option>
              <option value="Ikhwan">Ikhwan</option>
              <option value="Akhwat">Akhwat</option>
            </select>

            {subView === 'matrix' && (
              <select
                aria-label="Filter Status Pengerjaan"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-white border border-[#D6D3CD] rounded text-[#0F172A]"
              >
                <option value="all">Semua Status</option>
                <option value="started">Sudah Ada Nilai / Rekaman</option>
                <option value="not_started">Belum Mengerjakan</option>
                <option value="passed">Rata-rata ≥ KKM ({PASSING_SCORE})</option>
                <option value="not_passed">Rata-rata &lt; KKM ({PASSING_SCORE})</option>
              </select>
            )}

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  subView === 'history' ? 'Cari nama / kode verifikasi...' : 'Cari nama / kota...'
                }
                className="min-h-[36px] pl-8 pr-3 py-1.5 text-xs bg-white border border-[#D6D3CD] rounded w-48 sm:w-56 text-[#0F172A] placeholder:text-[#94A3B8]"
              />
            </div>
          </div>

          <div className="text-[11px] text-[#475569]">
            {subView === 'matrix' ? (
              <span>
                Menampilkan <strong className="text-[#0F172A]">{visibleStudents.length}</strong>{' '}
                santri · KKM <strong className="text-[#065F46]">{PASSING_SCORE}</strong>
                {scopeTab !== 'overview' && ' · Klik angka Tulis untuk tinjau jawaban'}
              </span>
            ) : (
              <span>
                Menampilkan <strong className="text-[#0F172A]">{visibleRecentSessions.length}</strong>{' '}
                sesi tulisan terbaru
              </span>
            )}
          </div>
        </div>

        {/* BODY: MATRIX VIEW */}
        {subView === 'matrix' && (
          <div className="overflow-x-auto">
            {loading && Object.keys(scoresByStudent).length === 0 ? (
              <div className="py-14 text-center text-xs text-[#64748B]">
                Memuat rekap nilai santri Reguler 2...
              </div>
            ) : visibleStudents.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#64748B]">
                Tidak ada santri yang sesuai dengan filter saat ini.
              </div>
            ) : scopeTab === 'overview' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-bold text-[#475569]">
                    <th className="py-3 px-3.5 w-10 tabular-nums">No</th>
                    <th className="py-3 px-3.5 min-w-[190px] sticky left-0 z-10 bg-[#FAF8F4] border-r border-[#E5E2DC]">
                      Nama Santri
                    </th>
                    {activeScopes.map((sc) => (
                      <th key={sc} className="py-3 px-2.5 text-center whitespace-nowrap">
                        <div>{getScopeShortLabel(sc)}</div>
                        <div className="text-[10px] font-normal text-[#64748B]">Tulis · Lisan</div>
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center whitespace-nowrap">Progres</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Rata² Tulis</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Rata² Lisan</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC] text-xs">
                  {visibleStudents.map((st, idx) => {
                    const data = getStudentScores(st.id);
                    const overall = computeOverallStudentStats(st.id);
                    return (
                      <tr key={st.id} className="group hover:bg-[#FAF8F4]/80">
                        <td className="py-2.5 px-3.5 text-[#64748B] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3.5 sticky left-0 z-10 bg-white group-hover:bg-[#FAF8F4] border-r border-[#E5E2DC]">
                          <div className="font-bold text-[#0F172A]">{st.name}</div>
                          <div className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                            <span>{st.gender}</span>
                            {st.kota && st.kota !== '-' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate max-w-[110px]">{st.kota}</span>
                              </>
                            )}
                            {overall.pendingRecordings > 0 && (
                              <span className="px-1.5 py-0.2 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] text-[10px] font-bold">
                                {overall.pendingRecordings} rekaman
                              </span>
                            )}
                          </div>
                        </td>
                        {activeScopes.map((sc) => {
                          const sum = computeReguler2Bab1Summary(
                            sc,
                            data.tulisScores,
                            data.lisanScores,
                            babTab
                          );
                          const hasPendingRec = LISAN_MODES.some((m) => {
                            const k = makeReguler2ScoreKey(babTab, sc, m.id);
                            return data.lisanRecordingKeys.includes(k) && !data.lisanScores[k];
                          });
                          return (
                            <td key={sc} className="py-2.5 px-2 text-center whitespace-nowrap tabular-nums">
                              <button
                                type="button"
                                onClick={() => setScopeTab(sc)}
                                title={`Lihat rincian ${getScopeLabel(sc)} untuk semua santri`}
                                className="inline-flex items-center gap-1 hover:opacity-80 transition-opacity"
                              >
                                {sum.tulisAvg !== null ? (
                                  <span
                                    className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[11px] font-bold ${scoreBadgeClass(
                                      sum.tulisAvg
                                    )}`}
                                  >
                                    T:{sum.tulisAvg}
                                  </span>
                                ) : (
                                  <span className="text-[#CBD5E1] text-[11px]">—</span>
                                )}
                                <span className="text-[#CBD5E1]">/</span>
                                {sum.lisanAvg !== null ? (
                                  <span
                                    className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[11px] font-bold ${scoreBadgeClass(
                                      sum.lisanAvg
                                    )}`}
                                  >
                                    L:{sum.lisanAvg}
                                  </span>
                                ) : hasPendingRec ? (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] text-[10px] font-bold">
                                    Rec
                                  </span>
                                ) : (
                                  <span className="text-[#CBD5E1] text-[11px]">—</span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap tabular-nums">
                          <div className="text-[11px] font-semibold text-[#0F172A]">
                            T {overall.tulisCount}/{overall.tulisMax}
                          </div>
                          <div className="text-[10px] text-[#64748B]">
                            L {overall.lisanCount}/{overall.lisanMax}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {overall.tulisAvg !== null ? (
                            <span
                              className={`inline-block min-w-[2.4rem] px-2 py-0.5 rounded border font-bold text-xs ${scoreBadgeClass(
                                overall.tulisAvg
                              )}`}
                            >
                              {overall.tulisAvg}
                            </span>
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {overall.lisanAvg !== null ? (
                            <span
                              className={`inline-block min-w-[2.4rem] px-2 py-0.5 rounded border font-bold text-xs ${scoreBadgeClass(
                                overall.lisanAvg
                              )}`}
                            >
                              {overall.lisanAvg}
                            </span>
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailStudentId(st.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[11px] font-bold text-[#0F172A] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              /* DETAILED PER-BINA' TABLE */
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-bold text-[#475569]">
                    <th className="py-3 px-3.5 w-10 tabular-nums">No</th>
                    <th className="py-3 px-3.5 min-w-[190px] sticky left-0 z-10 bg-[#FAF8F4] border-r border-[#E5E2DC]">
                      Nama Santri
                    </th>
                    {TULIS_FORMATS.map((f) => (
                      <th
                        key={f.id}
                        title={f.label}
                        className="py-3 px-2 text-center whitespace-nowrap"
                      >
                        {f.short}
                      </th>
                    ))}
                    <th className="py-3 px-2.5 text-center whitespace-nowrap bg-[#ECFDF5]/60 text-[#065F46] border-x border-[#E5E2DC]">
                      Rata² Tulis
                    </th>
                    {LISAN_MODES.map((m) => (
                      <th
                        key={m.id}
                        title={m.label}
                        className="py-3 px-2 text-center whitespace-nowrap"
                      >
                        {m.short}
                      </th>
                    ))}
                    <th className="py-3 px-2.5 text-center whitespace-nowrap bg-[#FEF3C7]/45 text-[#B45309] border-x border-[#E5E2DC]">
                      Rata² Lisan
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Nilai Akhir</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC] text-xs">
                  {visibleStudents.map((st, idx) => {
                    const data = getStudentScores(st.id);
                    const sum = computeReguler2Bab1Summary(
                      scopeTab,
                      data.tulisScores,
                      data.lisanScores,
                      babTab
                    );
                    return (
                      <tr key={st.id} className="group hover:bg-[#FAF8F4]/80">
                        <td className="py-2.5 px-3.5 text-[#64748B] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3.5 sticky left-0 z-10 bg-white group-hover:bg-[#FAF8F4] border-r border-[#E5E2DC]">
                          <div className="font-bold text-[#0F172A]">{st.name}</div>
                          <div className="text-[11px] text-[#64748B]">
                            {st.gender}
                            {st.kota && st.kota !== '-' ? ` · ${st.kota}` : ''}
                          </div>
                        </td>
                        {TULIS_FORMATS.map((fmt) => {
                          const entry = data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, fmt.id)];
                          return (
                            <td key={fmt.id} className="py-2.5 px-2 text-center tabular-nums">
                              {entry ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleOpenTulisReview(
                                      st.id,
                                      st.name,
                                      scopeTab,
                                      fmt.id
                                    )
                                  }
                                  title={`Klik untuk lihat jawaban ${fmt.label} (${entry.correct}/${entry.total} · ${entry.updatedAt})`}
                                  className={`inline-block min-w-[2.3rem] px-1.5 py-0.5 rounded border font-bold text-[11px] hover:ring-2 hover:ring-[#065F46]/30 transition-all ${scoreBadgeClass(
                                    entry.score
                                  )}`}
                                >
                                  {entry.score}
                                </button>
                              ) : (
                                <span className="text-[#CBD5E1]">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2.5 text-center tabular-nums bg-[#ECFDF5]/35 border-x border-[#E5E2DC]">
                          {sum.tulisAvg !== null ? (
                            <div className="space-y-0.5">
                              <span
                                className={`inline-block min-w-[2.4rem] px-1.5 py-0.5 rounded border font-bold text-xs ${scoreBadgeClass(
                                  sum.tulisAvg
                                )}`}
                              >
                                {sum.tulisAvg}
                              </span>
                              <div className="text-[10px] text-[#64748B]">
                                {sum.tulisCompleted}/{sum.tulisTotal}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                        {LISAN_MODES.map((mode) => {
                          const key = makeReguler2ScoreKey(babTab, scopeTab, mode.id);
                          const entry = data.lisanScores[key];
                          const hasRecording = data.lisanRecordingKeys.includes(key);
                          return (
                            <td key={mode.id} className="py-2.5 px-2 text-center tabular-nums">
                              {entry ? (
                                <span
                                  title={entry.note || `Dinilai ${entry.updatedAt}`}
                                  className={`inline-block min-w-[2.3rem] px-1.5 py-0.5 rounded border font-bold text-[11px] ${scoreBadgeClass(
                                    entry.score
                                  )}`}
                                >
                                  {entry.score}
                                </span>
                              ) : hasRecording ? (
                                <button
                                  type="button"
                                  onClick={() => onOpenLisanResults?.(babTab)}
                                  title="Santri sudah mengirim rekaman audio — klik untuk menilai di Hasil Ujian Lisan"
                                  className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] text-[10px] font-bold hover:bg-amber-200/70 transition-colors"
                                >
                                  Rekaman
                                </button>
                              ) : (
                                <span className="text-[#CBD5E1]">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2.5 text-center tabular-nums bg-[#FEF3C7]/25 border-x border-[#E5E2DC]">
                          {sum.lisanAvg !== null ? (
                            <div className="space-y-0.5">
                              <span
                                className={`inline-block min-w-[2.4rem] px-1.5 py-0.5 rounded border font-bold text-xs ${scoreBadgeClass(
                                  sum.lisanAvg
                                )}`}
                              >
                                {sum.lisanAvg}
                              </span>
                              <div className="text-[10px] text-[#64748B]">
                                {sum.lisanCompleted}/{sum.lisanTotal}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#CBD5E1]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {sum.finalScore !== null ? (
                            <span
                              className={`inline-block min-w-[2.6rem] px-2 py-0.5 rounded border font-extrabold text-xs ${scoreBadgeClass(
                                sum.finalScore
                              )}`}
                            >
                              {sum.finalScore}
                            </span>
                          ) : (
                            <span className="text-[11px] text-[#94A3B8]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailStudentId(st.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[11px] font-bold text-[#0F172A] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* BODY: RECENT TULIS SESSIONS HISTORY */}
        {subView === 'history' && (
          <div className="overflow-x-auto">
            {visibleRecentSessions.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#64748B]">
                Belum ada riwayat pengerjaan Ujian Tulisan pada filter ini.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-bold text-[#475569]">
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Nama Santri</th>
                    <th className="py-3 px-4">Cakupan Bina&apos;</th>
                    <th className="py-3 px-4">Format Soal</th>
                    <th className="py-3 px-4 text-center">Skor</th>
                    <th className="py-3 px-4">Kode Verifikasi</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC] text-xs">
                  {visibleRecentSessions.map((sess, i) => {
                    const st = studentsById.get(sess.studentId);
                    const name = st?.name || sess.studentId;
                    return (
                      <tr
                        key={`${sess.babId || 'r2-bab-1'}-${sess.studentId}-${sess.scope}-${sess.format}-${sess.submittedIso}-${i}`}
                        className="hover:bg-[#FAF8F4]/80"
                      >
                        <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#94A3B8]" />
                            {sess.submittedAt}
                          </span>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-[#0F172A]">{name}</div>
                          {st && (
                            <div className="text-[11px] text-[#64748B]">
                              {st.kelas} · {st.gender}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-semibold text-[#0F172A] whitespace-nowrap">
                          {FALLBACK_SCOPE_LABELS[sess.scope] || sess.scope}
                        </td>
                        <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap">
                          {REGULER2_EXAM_FORMAT_META[sess.format]?.label || sess.format}
                        </td>
                        <td className="py-2.5 px-4 text-center whitespace-nowrap tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-bold ${scoreBadgeClass(
                              sess.score
                            )}`}
                          >
                            {sess.score}
                            <span className="text-[10px] font-medium opacity-80">
                              ({sess.correctCount}/{sess.totalQuestions})
                            </span>
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-[#475569] whitespace-nowrap">
                          {sess.verificationCode || '—'}
                        </td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              void handleOpenTulisReview(
                                sess.studentId,
                                name,
                                sess.scope,
                                sess.format,
                                sess.babId || babTab
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[11px] font-bold text-[#0F172A] transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Lihat Jawaban
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: DETAIL NILAI PER SANTRI (SEMUA CAKUPAN BINA' BAB AKTIF) */}
      {detailStudent && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-student-detail-title"
          onClick={() => setDetailStudentId(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-md bg-white border border-[#D6D3CD] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="r2-student-detail-title"
                  className="font-display text-base sm:text-lg font-bold text-[#0F172A]"
                >
                  Rincian Nilai {activeBabMeta.title} · {detailStudent.name}
                </h2>
                <p className="text-xs text-[#475569]">
                  {detailStudent.kelas} · Kelompok {detailStudent.gender}
                  {detailStudent.kota && detailStudent.kota !== '-'
                    ? ` · ${detailStudent.kota}`
                    : ''}
                  {getStudentScores(detailStudent.id).lastActivityAt
                    ? ` · Aktivitas terakhir: ${getStudentScores(detailStudent.id).lastActivityAt}`
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {computeOverallStudentStats(detailStudent.id).tulisCount > 0 && (
                  <button
                    type="button"
                    disabled={resetBusyKey === `${detailStudent.id}:all:all`}
                    onClick={() =>
                      void handleResetTulis({
                        studentId: detailStudent.id,
                        studentName: detailStudent.name,
                      })
                    }
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-rose-100 text-[#991B1B] text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Semua Tulis
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDetailStudentId(null)}
                  aria-label="Tutup detail"
                  className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded hover:bg-[#E7E2D9] text-[#475569]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {activeScopes.map((sc) => {
                const data = getStudentScores(detailStudent.id);
                const sum = computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babTab);
                return (
                  <div
                    key={sc}
                    className="rounded-md border border-[#D6D3CD] bg-[#FAF8F4]/60 overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                        {getScopeLabel(sc)}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                        <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569] font-semibold">
                          Tulis: <strong className="text-[#0F172A]">{sum.tulisAvg ?? '—'}</strong> (
                          {sum.tulisCompleted}/4)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569] font-semibold">
                          Lisan: <strong className="text-[#0F172A]">{sum.lisanAvg ?? '—'}</strong> (
                          {sum.lisanCompleted}/3)
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border font-bold ${
                            sum.finalScore === null
                              ? 'bg-white border-[#D6D3CD] text-[#64748B]'
                              : scoreBadgeClass(sum.finalScore)
                          }`}
                        >
                          Akhir: {sum.finalScore ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 bg-white">
                      {/* Ujian Tulisan (4 Format) */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                          Ujian Tulisan (4 Format)
                        </div>
                        <div className="space-y-1.5">
                          {TULIS_FORMATS.map((fmt) => {
                            const entry = data.tulisScores[makeReguler2ScoreKey(babTab, sc, fmt.id)];
                            const busy =
                              resetBusyKey === `${detailStudent.id}:${sc}:${fmt.id}`;
                            return (
                              <div
                                key={fmt.id}
                                className="flex items-center justify-between gap-2 rounded border border-[#E5E2DC] bg-[#FAF8F4] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#0F172A]">{fmt.label}</div>
                                  {entry && (
                                    <div className="text-[10px] text-[#64748B] tabular-nums">
                                      Benar {entry.correct}/{entry.total} · {entry.updatedAt}
                                    </div>
                                  )}
                                </div>
                                {entry ? (
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`px-2 py-0.5 rounded border font-bold tabular-nums ${scoreBadgeClass(
                                        entry.score
                                      )}`}
                                    >
                                      {entry.score}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleOpenTulisReview(
                                          detailStudent.id,
                                          detailStudent.name,
                                          sc,
                                          fmt.id
                                        )
                                      }
                                      title="Lihat rincian jawaban"
                                      className="p-1.5 rounded border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[#475569]"
                                    >
                                      <Eye className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busy}
                                      onClick={() =>
                                        void handleResetTulis({
                                          studentId: detailStudent.id,
                                          studentName: detailStudent.name,
                                          scope: sc,
                                          format: fmt.id,
                                        })
                                      }
                                      title="Reset format ini agar santri bisa mengulang"
                                      className="p-1.5 rounded border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#B91C1C] disabled:opacity-50"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-[#94A3B8]">Belum</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ujian Lisan (3 Mode) */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                          Ujian Lisan (3 Mode)
                        </div>
                        <div className="space-y-1.5">
                          {LISAN_MODES.map((mode) => {
                            const key = makeReguler2ScoreKey(babTab, sc, mode.id);
                            const entry = data.lisanScores[key];
                            const hasRec = data.lisanRecordingKeys.includes(key);
                            return (
                              <div
                                key={mode.id}
                                className="flex items-center justify-between gap-2 rounded border border-[#E5E2DC] bg-[#FAF8F4] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#0F172A]">{mode.label}</div>
                                  {entry?.note ? (
                                    <div className="text-[10px] text-[#475569] truncate max-w-[220px]">
                                      Catatan: {entry.note}
                                    </div>
                                  ) : entry ? (
                                    <div className="text-[10px] text-[#64748B]">
                                      Dinilai · {entry.updatedAt}
                                    </div>
                                  ) : hasRec ? (
                                    <div className="text-[10px] text-[#B45309] font-medium">
                                      Rekaman sudah masuk, menunggu nilai pengajar
                                    </div>
                                  ) : null}
                                </div>
                                {entry ? (
                                  <span
                                    className={`px-2 py-0.5 rounded border font-bold tabular-nums shrink-0 ${scoreBadgeClass(
                                      entry.score
                                    )}`}
                                  >
                                    {entry.score}
                                  </span>
                                ) : hasRec ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDetailStudentId(null);
                                      onOpenLisanResults?.(babTab);
                                    }}
                                    className="px-2 py-1 rounded bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] text-[10px] font-bold hover:bg-amber-200/70 shrink-0"
                                  >
                                    Nilai Audio →
                                  </button>
                                ) : (
                                  <span className="text-[11px] text-[#94A3B8]">Belum</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: TINJAU JAWABAN UJIAN TULISAN PER SANTRI */}
      {reviewModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-tulis-review-title"
          onClick={() => setReviewModal(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-md bg-white border border-[#D6D3CD] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="r2-tulis-review-title"
                  className="font-display text-base font-bold text-[#0F172A]"
                >
                  Rincian Jawaban · {reviewModal.studentName}
                </h2>
                <p className="text-xs text-[#475569]">
                  {getScopeLabel(reviewModal.scope)} ·{' '}
                  {REGULER2_EXAM_FORMAT_META[reviewModal.format].label}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={
                    resetBusyKey ===
                    `${reviewModal.studentId}:${reviewModal.scope}:${reviewModal.format}`
                  }
                  onClick={() =>
                    void handleResetTulis({
                      studentId: reviewModal.studentId,
                      studentName: reviewModal.studentName,
                      babId: reviewModal.babId,
                      scope: reviewModal.scope,
                      format: reviewModal.format,
                    })
                  }
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#FECACA] bg-[#FEF2F2] hover:bg-rose-100 text-[#991B1B] text-xs font-bold transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Paket Ini
                </button>
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  aria-label="Tutup rincian jawaban"
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded hover:bg-[#E7E2D9] text-[#475569]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {reviewModal.loading ? (
                <div className="py-10 text-center text-xs text-[#64748B]">
                  Memuat rincian jawaban dari server...
                </div>
              ) : reviewModal.error ? (
                <div className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
                  {reviewModal.error}
                </div>
              ) : reviewModal.data ? (
                <>
                  <div className="rounded-md border border-[#D6D3CD] bg-[#FAF8F4] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-bold text-[#0F172A]">
                        Benar {reviewModal.data.correctCount} dari {reviewModal.data.total} soal ·
                        Dikirim pukul {reviewModal.data.updatedAt}
                      </div>
                      {reviewModal.data.verificationCode && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#065F46] text-white font-mono text-[11px] font-bold">
                          <ShieldCheck className="w-3 h-3 text-[#A7F3D0]" />
                          {reviewModal.data.verificationCode}
                        </span>
                      )}
                    </div>
                    <div
                      className={`px-4 py-2 rounded border text-center tabular-nums ${scoreBadgeClass(
                        reviewModal.data.score
                      )}`}
                    >
                      <div className="text-[10px] font-bold uppercase">Skor</div>
                      <div className="font-display text-2xl font-extrabold">
                        {reviewModal.data.score}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {reviewModal.data.records.map((rec, idx) => (
                      <div
                        key={`${rec.questionId}-${idx}`}
                        className={`rounded-md border p-3.5 space-y-2 bg-white ${
                          rec.isCorrect ? 'border-[#A7F3D0]' : 'border-[#FECACA]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#0F172A]">Soal {idx + 1}</span>
                            <span className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-medium">
                              {rec.binaBadge}
                            </span>
                            <span className="text-[11px] font-mono text-[#64748B]">
                              {rec.questionId}
                            </span>
                          </div>
                          {rec.isCorrect ? (
                            <span className="inline-flex items-center gap-1 font-bold text-[#065F46]">
                              <CheckCircle2 className="w-4 h-4" />
                              Benar
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-[#B91C1C]">
                              <XCircle className="w-4 h-4" />
                              Kurang Tepat
                            </span>
                          )}
                        </div>

                        <p className="text-xs sm:text-sm font-medium text-[#0F172A]">{rec.prompt}</p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="rounded bg-[#FAF8F4] border border-[#D6D3CD] px-3 py-2">
                            <span className="text-[#475569]">Jawaban Santri: </span>
                            <span className="font-semibold text-[#0F172A]">
                              {rec.userAnswerSummary}
                            </span>
                          </div>
                          <div className="rounded bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2">
                            <span className="text-[#065F46]">Kunci Jawaban: </span>
                            <span className="font-semibold text-[#0F172A]">
                              {rec.correctAnswerSummary}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-[#475569] leading-relaxed">{rec.explanation}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
