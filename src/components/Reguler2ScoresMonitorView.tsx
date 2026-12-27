import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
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

const BAB_TABS: { id: Reguler2BabId; label: string; wazanAr: string }[] = [
  { id: 'r2-bab-1', label: 'Bab 1', wazanAr: 'فَعَلَ — يَفْعُلُ' },
  { id: 'r2-bab-2', label: 'Bab 2', wazanAr: 'فَعَّلَ — يُفَعِّلُ' },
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
    : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
}

const HAS_ARABIC_RE = /[\u0600-\u06FF]/;
const HAS_LATIN_RE = /[A-Za-z]/;
const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g;

function renderArabicAwareText(text: string): React.ReactNode {
  if (!HAS_ARABIC_RE.test(text)) return text;
  if (!HAS_LATIN_RE.test(text)) {
    return (
      <span dir="rtl" lang="ar" className="font-arabic text-base leading-[2.0] inline-block">
        {text}
      </span>
    );
  }
  const parts = text.split(ARABIC_RUN_RE);
  return parts.map((part, idx) =>
    HAS_ARABIC_RE.test(part) ? (
      <bdi
        key={idx}
        dir="rtl"
        lang="ar"
        className="font-arabic text-base leading-[2.0] inline-block px-0.5"
      >
        {part}
      </bdi>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function renderScoreStatusIcon(score: number, sizeClass = 'w-3 h-3') {
  return score >= PASSING_SCORE ? (
    <CheckCircle2 className={`${sizeClass} shrink-0`} aria-hidden="true" />
  ) : (
    <AlertTriangle className={`${sizeClass} shrink-0`} aria-hidden="true" />
  );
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
  const [pendingResetTarget, setPendingResetTarget] = useState<{
    studentId: string;
    studentName: string;
    babId: Reguler2BabId;
    scope?: Reguler2ExamScope;
    format?: Reguler2ExamFormat;
    label: string;
  } | null>(null);
  const resetDialogRef = useRef<HTMLDivElement | null>(null);
  const resetTriggerRef = useRef<HTMLElement | null>(null);
  const isResetConfirmBusy = Boolean(
    pendingResetTarget &&
      resetBusyKey ===
        `${pendingResetTarget.studentId}:${pendingResetTarget.scope || 'all'}:${
          pendingResetTarget.format || 'all'
        }`
  );
  const isResetConfirmBusyRef = useRef(isResetConfirmBusy);
  isResetConfirmBusyRef.current = isResetConfirmBusy;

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
    if (!detailStudentId && !reviewModal && !pendingResetTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingResetTarget) {
          if (!isResetConfirmBusyRef.current) setPendingResetTarget(null);
        } else if (reviewModal) {
          setReviewModal(null);
        } else {
          setDetailStudentId(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailStudentId, reviewModal, pendingResetTarget]);

  useEffect(() => {
    if (!pendingResetTarget) return;
    resetTriggerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetDialogRef.current?.focus();
    return () => {
      resetTriggerRef.current?.focus();
    };
  }, [pendingResetTarget]);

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

  const handleResetTulis = (params: {
    studentId: string;
    studentName: string;
    babId?: Reguler2BabId;
    scope?: Reguler2ExamScope;
    format?: Reguler2ExamFormat;
  }) => {
    if (resetBusyKey) return;
    const targetBab = params.babId ?? babTab;
    const label =
      params.scope && params.format
        ? `${getScopeLabel(params.scope)} · ${REGULER2_EXAM_FORMAT_META[params.format].label}`
        : `SEMUA nilai Ujian Tulisan (${REGULER2_BAB_META[targetBab].title})`;
    setPendingResetTarget({
      studentId: params.studentId,
      studentName: params.studentName,
      babId: targetBab,
      scope: params.scope,
      format: params.format,
      label,
    });
  };

  const handleConfirmResetTulis = async () => {
    const target = pendingResetTarget;
    if (!target) return;
    const busyKey = `${target.studentId}:${target.scope || 'all'}:${target.format || 'all'}`;
    if (resetBusyKey === busyKey) return;
    setResetBusyKey(busyKey);
    setNotice(null);
    try {
      await resetAdminReguler2TulisAttempt({
        babId: target.babId,
        studentId: target.studentId,
        scope: target.scope,
        format: target.format,
      });
      setPendingResetTarget(null);
      setNotice({
        type: 'success',
        text: `Berhasil mereset ${target.label} untuk ${target.studentName}.`,
      });
      if (
        reviewModal &&
        reviewModal.studentId === target.studentId &&
        (!target.scope || reviewModal.scope === target.scope) &&
        (!target.format || reviewModal.format === target.format)
      ) {
        setReviewModal(null);
      }
      await loadOverview();
      window.dispatchEvent(new Event('reguler2-scores-updated'));
    } catch (err) {
      setPendingResetTarget(null);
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
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Santri Reguler 2</span>
            <Users className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-semibold text-[#0F172A] tabular-nums">
            {kpiStats.totalStudents}
          </div>
          <div className="text-[11px] text-[#475569] tabular-nums leading-snug">
            {kpiStats.ikhwanCount} Ikhwan · {kpiStats.akhwatCount} Akhwat
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Sudah Mulai Ujian</span>
            <CheckCircle2 className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-semibold text-[#0F172A] tabular-nums">
            {kpiStats.startedStudents}{' '}
            <span className="text-sm font-sans font-semibold text-[#475569]">
              / {kpiStats.totalStudents}
            </span>
          </div>
          <div className="text-[11px] text-[#065F46] font-semibold leading-snug">
            <span className="tabular-nums">{kpiStats.startedPct}%</span> partisipasi aktif
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Rata-rata Tulisan</span>
            <BookOpen className="w-4 h-4 text-[#065F46]" />
          </div>
          <div className="font-display text-2xl font-semibold text-[#0F172A] tabular-nums">
            {kpiStats.avgTulis ?? '—'}
          </div>
          <div className="text-[11px] text-[#475569] leading-snug">
            <span className="tabular-nums">{kpiStats.totalTulisSubmitted}</span> paket terkumpul
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
            <span>Rata-rata Lisan</span>
            <Mic className="w-4 h-4 text-[#92400E]" />
          </div>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-2xl font-semibold text-[#0F172A] tabular-nums">
              {kpiStats.avgLisan ?? '—'}
            </span>
            {kpiStats.pendingRecordingsTotal > 0 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] tabular-nums">
                {kpiStats.pendingRecordingsTotal} antri
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569] leading-snug">
            <span><span className="tabular-nums">{kpiStats.totalLisanGraded}</span> mode dinilai</span>
            {onOpenLisanResults && (
              <button
                type="button"
                onClick={() => onOpenLisanResults(babTab)}
                className="min-h-[40px] inline-flex items-center px-2.5 rounded-lg text-xs font-semibold text-[#065F46] hover:bg-[#ECFDF5] hover:underline transition-colors"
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
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B] flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-[#FECACA] text-[#991B1B] font-semibold hover:bg-[#FEF2F2] shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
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
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Monitoring Card */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        {/* Header Bar: Sub-view tabs + Scope tabs */}
        <div className="px-4 sm:px-5 pt-4 pb-3 bg-[#F4F0EA] border-b border-[#D6D3CD] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-nowrap overflow-x-auto w-full sm:w-auto sm:inline-flex rounded-lg border border-[#D6D3CD] bg-white p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSubView('matrix')}
                className={`min-h-[40px] flex-1 sm:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  subView === 'matrix'
                    ? 'bg-[#065F46] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                Matriks Nilai Santri
              </button>
              <button
                type="button"
                onClick={() => setSubView('history')}
                className={`min-h-[40px] flex-1 sm:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  subView === 'history'
                    ? 'bg-[#065F46] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <History className="w-3.5 h-3.5 shrink-0" />
                Riwayat Tulisan (<span className="tabular-nums">{visibleRecentSessions.length}</span>)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="min-h-[40px] inline-flex items-center gap-2 text-xs font-medium text-[#475569] bg-white border border-[#8C877D] rounded-lg px-3 py-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showDemo}
                  onChange={(e) => setShowDemo(e.target.checked)}
                  className="w-4 h-4 rounded border-[#8C877D] text-[#065F46] focus:ring-[#065F46]"
                />
                Akun Demo
              </label>

              <button
                type="button"
                onClick={() => void loadOverview()}
                disabled={loading}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Muat Ulang
              </button>

              {subView === 'matrix' && (
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={visibleStudents.length === 0}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh CSV
                </button>
              )}
            </div>
          </div>

          {/* Bab Switcher Pills */}
          <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-1.5 pb-2 border-b border-[#D6D3CD]">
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
                  className={`min-h-[40px] shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : 'bg-white text-[#475569] border-[#D6D3CD] hover:border-[#065F46] hover:text-[#0F172A]'
                  }`}
                >
                  <span>{bt.label}</span>
                  <span aria-hidden="true">·</span>
                  <span dir="rtl" lang="ar" className="font-arabic text-sm font-bold leading-[2.0]">
                    {bt.wazanAr}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Scope Bina' Pills */}
          <div className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-1.5 pb-1">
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
                  className={`min-h-[40px] shrink-0 whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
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
        <div className="px-4 sm:px-5 py-3 border-b border-[#E7E4DE] bg-[#FAF8F4] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              aria-label="Filter Kelompok"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value as 'Semua' | StudentGender)}
              className="min-h-[40px] px-3 py-1.5 text-base sm:text-xs font-medium bg-white border border-[#8C877D] rounded-lg text-[#0F172A]"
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
                className="min-h-[40px] px-3 py-1.5 text-base sm:text-xs font-medium bg-white border border-[#8C877D] rounded-lg text-[#0F172A]"
              >
                <option value="all">Semua Status</option>
                <option value="started">Sudah Ada Nilai / Rekaman</option>
                <option value="not_started">Belum Mengerjakan</option>
                <option value="passed">Rata-rata ≥ KKM ({PASSING_SCORE})</option>
                <option value="not_passed">Rata-rata &lt; KKM ({PASSING_SCORE})</option>
              </select>
            )}

            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  subView === 'history' ? 'Cari nama / kode verifikasi...' : 'Cari nama / kota...'
                }
                className="min-h-[40px] pl-9 pr-3 py-1.5 text-base sm:text-xs bg-white border border-[#8C877D] rounded-lg w-full text-[#0F172A] placeholder:text-[#475569]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#475569]">
            {subView === 'matrix' ? (
              <>
                <span>
                  Menampilkan <strong className="text-[#0F172A] tabular-nums">{visibleStudents.length}</strong>{' '}
                  santri · KKM <strong className="text-[#065F46] tabular-nums">{PASSING_SCORE}</strong>
                  {scopeTab !== 'overview' && ' · Klik angka Tulis untuk tinjau jawaban'}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] font-semibold">
                  <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                  Lulus (≥{PASSING_SCORE})
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] font-semibold">
                  <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                  &lt;KKM
                </span>
              </>
            ) : (
              <span>
                Menampilkan <strong className="text-[#0F172A] tabular-nums">{visibleRecentSessions.length}</strong>{' '}
                sesi tulisan terbaru
              </span>
            )}
          </div>
        </div>

        {/* BODY: MATRIX VIEW */}
        {subView === 'matrix' && (
          <div>
            {!loading && visibleStudents.length > 0 && (
              <div className="xl:hidden px-4 py-2 bg-[#FAF8F4] border-b border-[#E7E4DE] text-[11px] font-medium text-[#065F46] text-center">
                ← Geser tabel ke kiri/kanan untuk melihat semua kolom →
              </div>
            )}
            <div className="overflow-x-auto isolate">
            {loading && Object.keys(scoresByStudent).length === 0 ? (
              <div className="py-14 flex items-center justify-center gap-2 text-xs text-[#475569]">
                <RefreshCw className="w-4 h-4 animate-spin text-[#065F46]" />
                <span>Memuat rekap nilai santri Reguler 2...</span>
              </div>
            ) : visibleStudents.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#475569]">
                Tidak ada santri yang sesuai dengan filter saat ini.
              </div>
            ) : scopeTab === 'overview' ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-semibold text-[#475569]">
                    <th className="py-3 px-3 w-10 tabular-nums">No</th>
                    <th className="py-3 px-3 min-w-[140px] sm:min-w-[190px] sticky left-0 z-10 bg-[#FAF8F4] border-r border-[#D6D3CD] shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                      Nama Santri
                    </th>
                    {activeScopes.map((sc) => (
                      <th key={sc} className="py-3 px-2.5 text-center whitespace-nowrap">
                        <div>{getScopeShortLabel(sc)}</div>
                        <div className="text-[11px] font-normal text-[#475569]">Tulis · Lisan</div>
                      </th>
                    ))}
                    <th className="py-3 px-3 text-center whitespace-nowrap">Progres</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Rata² Tulis</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Rata² Lisan</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {visibleStudents.map((st, idx) => {
                    const data = getStudentScores(st.id);
                    const overall = computeOverallStudentStats(st.id);
                    return (
                      <tr key={st.id} className="group hover:bg-[#FAF8F4]">
                        <td className="py-2.5 px-3 text-[#475569] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3 min-w-[140px] sm:min-w-[190px] sticky left-0 z-10 bg-white group-hover:bg-[#FAF8F4] border-r border-[#D6D3CD] shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                          <div className="font-semibold text-[#0F172A]">{st.name}</div>
                          <div className="text-[11px] text-[#475569] flex flex-wrap items-center gap-1.5">
                            <span>{st.gender}</span>
                            {st.kota && st.kota !== '-' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="truncate max-w-[110px]">{st.kota}</span>
                              </>
                            )}
                            {overall.pendingRecordings > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[11px] font-semibold">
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
                                className="min-h-[40px] px-1.5 rounded-lg inline-flex items-center gap-1 hover:bg-[#F4F0EA] transition-colors"
                              >
                                {sum.tulisAvg !== null ? (
                                  <span
                                    aria-label={`Tulis ${sum.tulisAvg} (${
                                      sum.tulisAvg >= PASSING_SCORE ? 'Lulus' : 'Di bawah KKM'
                                    })`}
                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[11px] font-semibold ${scoreBadgeClass(
                                      sum.tulisAvg
                                    )}`}
                                  >
                                    {renderScoreStatusIcon(sum.tulisAvg, 'w-2.5 h-2.5')}
                                    <span>T:{sum.tulisAvg}</span>
                                  </span>
                                ) : (
                                  <span className="text-[#475569] text-[11px]">—</span>
                                )}
                                <span className="text-[#475569]">/</span>
                                {sum.lisanAvg !== null ? (
                                  <span
                                    aria-label={`Lisan ${sum.lisanAvg} (${
                                      sum.lisanAvg >= PASSING_SCORE ? 'Lulus' : 'Di bawah KKM'
                                    })`}
                                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[11px] font-semibold ${scoreBadgeClass(
                                      sum.lisanAvg
                                    )}`}
                                  >
                                    {renderScoreStatusIcon(sum.lisanAvg, 'w-2.5 h-2.5')}
                                    <span>L:{sum.lisanAvg}</span>
                                  </span>
                                ) : hasPendingRec ? (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[11px] font-semibold">
                                    Rec
                                  </span>
                                ) : (
                                  <span className="text-[#475569] text-[11px]">—</span>
                                )}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-center whitespace-nowrap tabular-nums">
                          <div className="text-[11px] font-semibold text-[#0F172A]">
                            T {overall.tulisCount}/{overall.tulisMax}
                          </div>
                          <div className="text-[11px] text-[#475569]">
                            L {overall.lisanCount}/{overall.lisanMax}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {overall.tulisAvg !== null ? (
                            <span
                              className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded border font-semibold text-xs whitespace-nowrap ${scoreBadgeClass(
                                overall.tulisAvg
                              )}`}
                            >
                              {renderScoreStatusIcon(overall.tulisAvg)}
                              <span>{overall.tulisAvg}</span>
                              <span className="text-[11px] font-medium">
                                {overall.tulisAvg >= PASSING_SCORE ? 'Lulus' : '<KKM'}
                              </span>
                            </span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {overall.lisanAvg !== null ? (
                            <span
                              className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded border font-semibold text-xs whitespace-nowrap ${scoreBadgeClass(
                                overall.lisanAvg
                              )}`}
                            >
                              {renderScoreStatusIcon(overall.lisanAvg)}
                              <span>{overall.lisanAvg}</span>
                              <span className="text-[11px] font-medium">
                                {overall.lisanAvg >= PASSING_SCORE ? 'Lulus' : '<KKM'}
                              </span>
                            </span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailStudentId(st.id)}
                            className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-xs font-semibold text-[#0F172A] transition-colors"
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
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-semibold text-[#475569]">
                    <th className="py-3 px-3 w-10 tabular-nums">No</th>
                    <th className="py-3 px-3 min-w-[140px] sm:min-w-[190px] sticky left-0 z-10 bg-[#FAF8F4] border-r border-[#D6D3CD] shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)]">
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
                    <th className="py-3 px-2.5 text-center whitespace-nowrap bg-[#ECFDF5] text-[#065F46] border-x border-[#E7E4DE]">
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
                    <th className="py-3 px-2.5 text-center whitespace-nowrap bg-[#FEF3C7] text-[#92400E] border-x border-[#E7E4DE]">
                      Rata² Lisan
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">Nilai Akhir</th>
                    <th className="py-3 px-3.5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {visibleStudents.map((st, idx) => {
                    const data = getStudentScores(st.id);
                    const sum = computeReguler2Bab1Summary(
                      scopeTab,
                      data.tulisScores,
                      data.lisanScores,
                      babTab
                    );
                    return (
                      <tr key={st.id} className="group hover:bg-[#FAF8F4]">
                        <td className="py-2.5 px-3 text-[#475569] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-3 min-w-[140px] sm:min-w-[190px] sticky left-0 z-10 bg-white group-hover:bg-[#FAF8F4] border-r border-[#D6D3CD] shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                          <div className="font-semibold text-[#0F172A]">{st.name}</div>
                          <div className="text-[11px] text-[#475569]">
                            {st.gender}
                            {st.kota && st.kota !== '-' ? ` · ${st.kota}` : ''}
                          </div>
                        </td>
                        {TULIS_FORMATS.map((fmt) => {
                          const entry = data.tulisScores[makeReguler2ScoreKey(babTab, scopeTab, fmt.id)];
                          return (
                            <td key={fmt.id} className="py-2.5 px-1.5 text-center tabular-nums">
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
                                  aria-label={`${fmt.label}: ${entry.score} (${
                                    entry.score >= PASSING_SCORE ? 'Lulus' : 'Di bawah KKM'
                                  })`}
                                  className={`min-h-[40px] min-w-[40px] inline-flex items-center justify-center gap-0.5 px-2 py-1 rounded-lg border font-semibold text-xs hover:ring-2 hover:ring-[#065F46]/30 transition-all ${scoreBadgeClass(
                                    entry.score
                                  )}`}
                                >
                                  {renderScoreStatusIcon(entry.score, 'w-2.5 h-2.5')}
                                  <span>{entry.score}</span>
                                </button>
                              ) : (
                                <span className="text-[#475569]">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2.5 text-center tabular-nums bg-[#ECFDF5]/60 border-x border-[#E7E4DE]">
                          {sum.tulisAvg !== null ? (
                            <div className="space-y-0.5">
                              <span
                                className={`inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded border font-semibold text-xs whitespace-nowrap ${scoreBadgeClass(
                                  sum.tulisAvg
                                )}`}
                              >
                                {renderScoreStatusIcon(sum.tulisAvg)}
                                <span>{sum.tulisAvg}</span>
                              </span>
                              <div className="text-[11px] text-[#475569]">
                                {sum.tulisCompleted}/{sum.tulisTotal} ·{' '}
                                {sum.tulisAvg >= PASSING_SCORE ? 'Lulus' : '<KKM'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        {LISAN_MODES.map((mode) => {
                          const key = makeReguler2ScoreKey(babTab, scopeTab, mode.id);
                          const entry = data.lisanScores[key];
                          const hasRecording = data.lisanRecordingKeys.includes(key);
                          return (
                            <td key={mode.id} className="py-2.5 px-1.5 text-center tabular-nums">
                              {entry ? (
                                <span
                                  title={entry.note || `Dinilai ${entry.updatedAt}`}
                                  aria-label={`${mode.label}: ${entry.score} (${
                                    entry.score >= PASSING_SCORE ? 'Lulus' : 'Di bawah KKM'
                                  })`}
                                  className={`inline-flex items-center justify-center gap-0.5 px-1.5 py-0.5 rounded border font-semibold text-xs ${scoreBadgeClass(
                                    entry.score
                                  )}`}
                                >
                                  {renderScoreStatusIcon(entry.score, 'w-2.5 h-2.5')}
                                  <span>{entry.score}</span>
                                </span>
                              ) : hasRecording ? (
                                <button
                                  type="button"
                                  onClick={() => onOpenLisanResults?.(babTab)}
                                  title="Santri sudah mengirim rekaman audio — klik untuk menilai di Hasil Ujian Lisan"
                                  className="min-h-[40px] inline-flex items-center px-2 py-1 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[11px] font-semibold hover:bg-[#FDE68A] transition-colors"
                                >
                                  Rekaman
                                </button>
                              ) : (
                                <span className="text-[#475569]">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-2.5 text-center tabular-nums bg-[#FEF3C7]/45 border-x border-[#E7E4DE]">
                          {sum.lisanAvg !== null ? (
                            <div className="space-y-0.5">
                              <span
                                className={`inline-flex items-center justify-center gap-1 px-1.5 py-0.5 rounded border font-semibold text-xs whitespace-nowrap ${scoreBadgeClass(
                                  sum.lisanAvg
                                )}`}
                              >
                                {renderScoreStatusIcon(sum.lisanAvg)}
                                <span>{sum.lisanAvg}</span>
                              </span>
                              <div className="text-[11px] text-[#475569]">
                                {sum.lisanCompleted}/{sum.lisanTotal} ·{' '}
                                {sum.lisanAvg >= PASSING_SCORE ? 'Lulus' : '<KKM'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums">
                          {sum.finalScore !== null ? (
                            <span
                              className={`inline-flex items-center justify-center gap-1 px-2 py-0.5 rounded border font-semibold text-xs whitespace-nowrap ${scoreBadgeClass(
                                sum.finalScore
                              )}`}
                            >
                              {renderScoreStatusIcon(sum.finalScore)}
                              <span>{sum.finalScore}</span>
                              <span className="text-[11px] font-medium">
                                {sum.finalScore >= PASSING_SCORE ? 'Lulus' : '<KKM'}
                              </span>
                            </span>
                          ) : (
                            <span className="text-xs text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setDetailStudentId(st.id)}
                            className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-xs font-semibold text-[#0F172A] transition-colors"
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
          </div>
        )}

        {/* BODY: RECENT TULIS SESSIONS HISTORY */}
        {subView === 'history' && (
          <div>
            {visibleRecentSessions.length > 0 && (
              <div className="lg:hidden px-4 py-2 bg-[#FAF8F4] border-b border-[#E7E4DE] text-[11px] font-medium text-[#065F46] text-center">
                ← Geser tabel ke kiri/kanan untuk melihat semua kolom →
              </div>
            )}
            <div className="overflow-x-auto isolate">
            {visibleRecentSessions.length === 0 ? (
              <div className="py-14 text-center text-xs text-[#475569]">
                Belum ada riwayat pengerjaan Ujian Tulisan pada filter ini.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#FAF8F4] text-[11px] font-semibold text-[#475569]">
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Nama Santri</th>
                    <th className="py-3 px-4">Bab &amp; Bina&apos;</th>
                    <th className="py-3 px-4">Format Soal</th>
                    <th className="py-3 px-4 text-center">Skor</th>
                    <th className="py-3 px-4">Kode Verifikasi</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {visibleRecentSessions.map((sess, i) => {
                    const st = studentsById.get(sess.studentId);
                    const name = st?.name || sess.studentId;
                    const sessBabId = sess.babId || 'r2-bab-1';
                    return (
                      <tr
                        key={`${sessBabId}-${sess.studentId}-${sess.scope}-${sess.format}-${sess.submittedIso}-${i}`}
                        className="hover:bg-[#FAF8F4]"
                      >
                        <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#475569]" />
                            {sess.submittedAt}
                          </span>
                        </td>
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-[#0F172A]">{name}</div>
                          {st && (
                            <div className="text-[11px] text-[#475569]">
                              {st.kelas} · {st.gender}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[11px] font-semibold border ${
                                sessBabId === 'r2-bab-2'
                                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                                  : 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                              }`}
                            >
                              {sessBabId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
                            </span>
                            <span className="font-semibold text-[#0F172A]">
                              {FALLBACK_SCOPE_LABELS[sess.scope] || sess.scope}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap">
                          {REGULER2_EXAM_FORMAT_META[sess.format]?.label || sess.format}
                        </td>
                        <td className="py-2.5 px-4 text-center whitespace-nowrap tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-semibold ${scoreBadgeClass(
                              sess.score
                            )}`}
                          >
                            {renderScoreStatusIcon(sess.score)}
                            <span>{sess.score}</span>
                            <span className="text-[11px] font-medium">
                              ({sess.correctCount}/{sess.totalQuestions} ·{' '}
                              {sess.score >= PASSING_SCORE ? 'Lulus' : '<KKM'})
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
                                sessBabId
                              )
                            }
                            className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-xs font-semibold text-[#0F172A] transition-colors"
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
          </div>
        )}
      </div>

      {/* MODAL 1: DETAIL NILAI PER SANTRI (SEMUA CAKUPAN BINA' BAB AKTIF) */}
      {detailStudent && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-student-detail-title"
          onClick={() => setDetailStudentId(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-xl bg-white border border-[#D6D3CD] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="r2-student-detail-title"
                  className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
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
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Semua Tulis
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDetailStudentId(null)}
                  aria-label="Tutup detail"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[#E7E4DE] text-[#475569]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {activeScopes.map((sc) => {
                const data = getStudentScores(detailStudent.id);
                const sum = computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babTab);
                return (
                  <div
                    key={sc}
                    className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] overflow-hidden"
                  >
                    <div className="px-4 py-2.5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-[#0F172A]">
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
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-semibold ${
                            sum.finalScore === null
                              ? 'bg-white border-[#D6D3CD] text-[#475569]'
                              : scoreBadgeClass(sum.finalScore)
                          }`}
                        >
                          {sum.finalScore !== null && renderScoreStatusIcon(sum.finalScore)}
                          <span>
                            Akhir: {sum.finalScore ?? '—'}
                            {sum.finalScore !== null
                              ? sum.finalScore >= PASSING_SCORE
                                ? ' · Lulus'
                                : ' · <KKM'
                              : ''}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 bg-white">
                      {/* Ujian Tulisan (4 Format) */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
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
                                className="flex items-center justify-between gap-2 rounded-lg border border-[#E7E4DE] bg-[#FAF8F4] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#0F172A]">{fmt.label}</div>
                                  {entry && (
                                    <div className="text-[11px] text-[#475569] tabular-nums">
                                      Benar {entry.correct}/{entry.total} · {entry.updatedAt}
                                    </div>
                                  )}
                                </div>
                                {entry ? (
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-semibold tabular-nums ${scoreBadgeClass(
                                        entry.score
                                      )}`}
                                    >
                                      {renderScoreStatusIcon(entry.score)}
                                      <span>{entry.score}</span>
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
                                      aria-label={`Lihat rincian jawaban ${fmt.label}`}
                                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[#475569]"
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
                                      aria-label={`Reset ${fmt.label}`}
                                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#991B1B] disabled:opacity-50"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[11px] text-[#475569]">Belum</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ujian Lisan (3 Mode) */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#92400E]">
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
                                className="flex items-center justify-between gap-2 rounded-lg border border-[#E7E4DE] bg-[#FAF8F4] px-3 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-[#0F172A]">{mode.label}</div>
                                  {entry?.note ? (
                                    <div className="text-[11px] text-[#475569] truncate max-w-[220px]">
                                      Catatan: {entry.note}
                                    </div>
                                  ) : entry ? (
                                    <div className="text-[11px] text-[#475569]">
                                      Dinilai · {entry.updatedAt}
                                    </div>
                                  ) : hasRec ? (
                                    <div className="text-[11px] text-[#92400E] font-medium">
                                      Rekaman sudah masuk, menunggu nilai pengajar
                                    </div>
                                  ) : null}
                                </div>
                                {entry ? (
                                  <span
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-semibold tabular-nums shrink-0 ${scoreBadgeClass(
                                      entry.score
                                    )}`}
                                  >
                                    {renderScoreStatusIcon(entry.score)}
                                    <span>{entry.score}</span>
                                  </span>
                                ) : hasRec ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDetailStudentId(null);
                                      onOpenLisanResults?.(babTab);
                                    }}
                                    className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[11px] font-semibold hover:bg-[#FDE68A] shrink-0"
                                  >
                                    Nilai Audio →
                                  </button>
                                ) : (
                                  <span className="text-[11px] text-[#475569]">Belum</span>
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
          className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-tulis-review-title"
          onClick={() => setReviewModal(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-xl bg-white border border-[#D6D3CD] shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="r2-tulis-review-title"
                  className="font-display text-base font-semibold text-[#0F172A]"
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
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Paket Ini
                </button>
                <button
                  type="button"
                  onClick={() => setReviewModal(null)}
                  aria-label="Tutup rincian jawaban"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[#E7E4DE] text-[#475569]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              {reviewModal.loading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-xs text-[#475569]">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#065F46]" />
                  <span>Memuat rincian jawaban dari server...</span>
                </div>
              ) : reviewModal.error ? (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]"
                >
                  {reviewModal.error}
                </div>
              ) : reviewModal.data ? (
                <>
                  <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <div className="font-semibold text-[#0F172A]">
                        Benar <span className="tabular-nums">{reviewModal.data.correctCount}</span> dari{' '}
                        <span className="tabular-nums">{reviewModal.data.total}</span> soal ·
                        Dikirim pukul <span className="tabular-nums">{reviewModal.data.updatedAt}</span>
                      </div>
                      {reviewModal.data.verificationCode && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#065F46] text-white font-mono text-[11px] font-semibold">
                          <ShieldCheck className="w-3 h-3 text-[#A7F3D0]" />
                          {reviewModal.data.verificationCode}
                        </span>
                      )}
                    </div>
                    <div
                      className={`px-4 py-2 rounded-lg border text-center tabular-nums ${scoreBadgeClass(
                        reviewModal.data.score
                      )}`}
                    >
                      <div className="text-[11px] font-semibold uppercase">Skor</div>
                      <div className="font-display text-2xl font-semibold">
                        {reviewModal.data.score}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {reviewModal.data.records.map((rec, idx) => (
                      <div
                        key={`${rec.questionId}-${idx}`}
                        className={`rounded-xl border border-l-4 p-3.5 space-y-2 bg-white ${
                          rec.isCorrect
                            ? 'border-[#A7F3D0] border-l-[#065F46]'
                            : 'border-[#FECACA] border-l-[#991B1B]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#0F172A] tabular-nums">Soal {idx + 1}</span>
                            <span className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-medium">
                              {rec.binaBadge}
                            </span>
                            <span className="text-[11px] font-mono text-[#475569]">
                              {rec.questionId}
                            </span>
                          </div>
                          {rec.isCorrect ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#065F46]">
                              <CheckCircle2 className="w-4 h-4" />
                              Benar
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-[#991B1B]">
                              <XCircle className="w-4 h-4" />
                              Kurang Tepat
                            </span>
                          )}
                        </div>

                        <p
                          dir="auto"
                          className={`text-xs sm:text-sm font-medium text-[#0F172A] ${
                            HAS_ARABIC_RE.test(rec.prompt) ? 'leading-[1.9]' : 'leading-relaxed'
                          }`}
                        >
                          {renderArabicAwareText(rec.prompt)}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] px-3 py-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-[#475569] shrink-0">Jawaban Santri:</span>
                            <span className="font-semibold text-[#0F172A]">
                              {renderArabicAwareText(rec.userAnswerSummary)}
                            </span>
                          </div>
                          <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2 flex flex-wrap items-baseline gap-1.5">
                            <span className="text-[#065F46] shrink-0">Kunci Jawaban:</span>
                            <span className="font-semibold text-[#0F172A]">
                              {renderArabicAwareText(rec.correctAnswerSummary)}
                            </span>
                          </div>
                        </div>

                        <p
                          dir="auto"
                          className={`text-xs text-[#475569] ${
                            HAS_ARABIC_RE.test(rec.explanation) ? 'leading-[1.9]' : 'leading-relaxed'
                          }`}
                        >
                          {renderArabicAwareText(rec.explanation)}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      )}
      {/* MODAL 3: KONFIRMASI RESET NILAI TULISAN (Kitab-Cetak) */}
      {pendingResetTarget && (
        <div
          className="fixed inset-0 z-[60] bg-[#0F172A]/60 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-reset-tulis-confirm-title"
          onClick={() => {
            if (!isResetConfirmBusy) setPendingResetTarget(null);
          }}
        >
          <div
            ref={resetDialogRef}
            tabIndex={-1}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white border border-[#D6D3CD] shadow-xl outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-10 h-10 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <h2
                    id="r2-reset-tulis-confirm-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
                  >
                    Reset Nilai Ujian Tulisan?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Anda akan mereset{' '}
                    <strong className="text-[#0F172A]">{pendingResetTarget.label}</strong> untuk{' '}
                    <strong className="text-[#0F172A]">{pendingResetTarget.studentName}</strong>.
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Santri akan dapat mengerjakan ulang format ujian yang di-reset.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#E7E4DE]">
                <button
                  type="button"
                  disabled={isResetConfirmBusy}
                  onClick={() => setPendingResetTarget(null)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isResetConfirmBusy}
                  onClick={() => void handleConfirmResetTulis()}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isResetConfirmBusy ? 'Mereset...' : 'Ya, Reset Nilai'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
