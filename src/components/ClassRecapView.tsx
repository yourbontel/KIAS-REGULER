import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Download,
  Eye,
  Flag,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ManualScoreRecord,
  PASSING_SCORE,
  QuizAttempt,
  SetoranRecord,
  Student,
  StudentClass,
  StudentGender,
} from '../data/students';
import { ALL_SHOROF_BABS } from '../data/shorofData';
import {
  REGULER2_BAB_META,
  makeReguler2ScoreKey,
  type Reguler2BabId,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';
import {
  computeReguler2Bab1Summary,
  fetchAdminReguler2AllScores,
  type AdminReguler2StudentScores,
  type LisanMode,
} from '../utils/reguler2Scores';
import {
  buildQuestionTypeOptions,
  matchesResetParams,
  questionTypeToParams,
  type QuestionTypeFilter,
  type ResetAttemptsParams,
} from '../utils/attemptFilter';
import { SECTION_NUMBERS, summarizeBabAttempts } from '../utils/babScores';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  getActiveSemesterBabs,
} from '../utils/examAccess';
import { buildReviewUrl } from '../utils/examSession';
import { computeFinalGradeSummary, formatGradeNumber } from '../utils/finalGrades';
import { downloadCsv } from '../utils/csv';
import { ResetConfirmModal } from './ResetConfirmModal';
import { SuccessToast } from './SuccessToast';

const REGULER2_BAB_IDS = Object.keys(REGULER2_BAB_META) as Reguler2BabId[];
const R2_TULIS_FORMATS: Reguler2ExamFormat[] = ['mcq', 'assemble', 'matching', 'tap_word'];
const R2_LISAN_MODES: LisanMode[] = ['flashcard', 'sambung', 'gundul'];

interface Reguler2BabOverview {
  tulisAvg: number | null;
  lisanAvg: number | null;
  finalAvg: number | null;
  displayScore: number | null;
  tulisCount: number;
  lisanCount: number;
  sessionCount: number;
  maxSessions: number;
  pendingRecordings: number;
  allRawScores: number[];
}

function summarizeReguler2StudentBab(
  data: AdminReguler2StudentScores | undefined,
  babId: Reguler2BabId
): Reguler2BabOverview {
  const meta = REGULER2_BAB_META[babId];
  const scopes: Reguler2ExamScope[] = [...meta.binaIds, 'all'];
  const maxSessions = scopes.length * (R2_TULIS_FORMATS.length + R2_LISAN_MODES.length);
  if (!data) {
    return {
      tulisAvg: null,
      lisanAvg: null,
      finalAvg: null,
      displayScore: null,
      tulisCount: 0,
      lisanCount: 0,
      sessionCount: 0,
      maxSessions,
      pendingRecordings: 0,
      allRawScores: [],
    };
  }

  const tulisValues: number[] = [];
  const lisanValues: number[] = [];
  let pendingRecordings = 0;

  for (const sc of scopes) {
    for (const fmt of R2_TULIS_FORMATS) {
      const entry = data.tulisScores[makeReguler2ScoreKey(babId, sc, fmt)];
      if (entry) tulisValues.push(entry.score);
    }
    for (const mode of R2_LISAN_MODES) {
      const key = makeReguler2ScoreKey(babId, sc, mode);
      const entry = data.lisanScores[key];
      if (entry) {
        lisanValues.push(entry.score);
      } else if (data.lisanRecordingKeys.includes(key)) {
        pendingRecordings += 1;
      }
    }
  }

  const tulisAvg =
    tulisValues.length > 0
      ? Math.round(tulisValues.reduce((s, v) => s + v, 0) / tulisValues.length)
      : null;
  const lisanAvg =
    lisanValues.length > 0
      ? Math.round(lisanValues.reduce((s, v) => s + v, 0) / lisanValues.length)
      : null;

  const scopeFinals = scopes
    .map((sc) =>
      computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babId).finalScore
    )
    .filter((v): v is number => v !== null);

  const finalAvg =
    scopeFinals.length > 0
      ? Math.round(scopeFinals.reduce((s, v) => s + v, 0) / scopeFinals.length)
      : null;

  const displayScore =
    finalAvg !== null
      ? finalAvg
      : tulisAvg !== null && lisanAvg !== null
      ? Math.round((tulisAvg + lisanAvg) / 2)
      : tulisAvg ?? lisanAvg;

  return {
    tulisAvg,
    lisanAvg,
    finalAvg,
    displayScore,
    tulisCount: tulisValues.length,
    lisanCount: lisanValues.length,
    sessionCount: tulisValues.length + lisanValues.length,
    maxSessions,
    pendingRecordings,
    allRawScores: [...tulisValues, ...lisanValues],
  };
}

type PendingResetAction =
  | {
      kind: 'single-attempt';
      attempt: QuizAttempt;
      studentName: string;
    }
  | {
      kind: 'filtered-reset';
      targetLabel: string;
      babLabel: string;
      questionTypeLabel: string;
      sessionCount: number;
      params: ResetAttemptsParams;
    }
  | {
      kind: 'clear-all';
      totalCount: number;
    };

interface ClassRecapViewProps {
  students: Student[];
  attempts: QuizAttempt[];
  setoranMap: Record<string, SetoranRecord>;
  manualScoresMap?: Record<string, ManualScoreRecord>;
  examAccess?: ExamAccessConfig;
  selectedClass?: StudentClass;
  selectedGender?: 'Semua' | StudentGender;
  onOpenManualScores?: () => void;
  onOpenReguler2Scores?: () => void;
  onDeleteAttempt?: (attemptId: string) => Promise<string | null>;
  onResetStudentAttempts?: (params: ResetAttemptsParams) => Promise<string | null>;
  onClearHistory: () => Promise<string | null>;
}

const COHORTS: { kelas: StudentClass; gender: StudentGender; desc: string }[] = [
  {
    kelas: 'Reguler 1',
    gender: 'Ikhwan',
    desc: 'Kelompok Putra Kelas Reguler 1',
  },
  {
    kelas: 'Reguler 1',
    gender: 'Akhwat',
    desc: 'Kelompok Putri Kelas Reguler 1',
  },
  {
    kelas: 'Reguler 2',
    gender: 'Ikhwan',
    desc: 'Kelompok Putra Kelas Reguler 2',
  },
  {
    kelas: 'Reguler 2',
    gender: 'Akhwat',
    desc: 'Kelompok Putri Kelas Reguler 2',
  },
];

const MODE_LABELS: Record<QuizAttempt['mode'], string> = {
  ujian_bab: 'Ujian Per Bab',
  istilahi: 'Tashrif Istilahi',
  lughawi: 'Tashrif Lughawi',
  tebak_shighat: 'Tebak Shighat',
  susun_tashrif: 'Susun Tabel',
};

export const ClassRecapView: React.FC<ClassRecapViewProps> = ({
  students,
  attempts,
  setoranMap,
  manualScoresMap = {},
  examAccess = DEFAULT_EXAM_ACCESS,
  selectedClass: controlledClass,
  selectedGender: controlledGender,
  onOpenManualScores,
  onOpenReguler2Scores,
  onDeleteAttempt,
  onResetStudentAttempts,
  onClearHistory,
}) => {
  const [matrixClass, setMatrixClass] = useState<StudentClass>(
    controlledClass ?? 'Reguler 1'
  );
  const [matrixGender, setMatrixGender] = useState<'Semua' | StudentGender>('Semua');
  const [matrixSearch, setMatrixSearch] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [onlyMarkedHistory, setOnlyMarkedHistory] = useState(false);
  const [resetTarget, setResetTarget] = useState<
    '__all__' | `__class:${StudentClass}__` | string
  >('__all__');
  const [resetBabId, setResetBabId] = useState<'all' | string>('all');
  const [resetQuestionType, setResetQuestionType] =
    useState<QuestionTypeFilter>('all');
  const [resetBusy, setResetBusy] = useState(false);
  const [pendingReset, setPendingReset] = useState<PendingResetAction | null>(null);
  const [clearAllConfirmInput, setClearAllConfirmInput] = useState('');
  const [resetModalError, setResetModalError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [csvToast, setCsvToast] = useState<string | null>(null);
  const [r2ScoresByStudent, setR2ScoresByStudent] = useState<
    Record<string, AdminReguler2StudentScores>
  >({});
  const [r2Loading, setR2Loading] = useState(true);
  const [r2LoadError, setR2LoadError] = useState<string | null>(null);

  const loadReguler2Scores = useCallback(async () => {
    setR2Loading(true);
    setR2LoadError(null);
    try {
      const res = await fetchAdminReguler2AllScores();
      setR2ScoresByStudent(res.scoresByStudent);
    } catch (err) {
      setR2LoadError(
        err instanceof Error ? err.message : 'Gagal memuat rekap nilai Reguler 2.'
      );
    } finally {
      setR2Loading(false);
    }
  }, []);

  useEffect(() => {
    void loadReguler2Scores();
    const onUpdated = () => {
      void loadReguler2Scores();
    };
    window.addEventListener('reguler2-scores-updated', onUpdated);
    return () => window.removeEventListener('reguler2-scores-updated', onUpdated);
  }, [loadReguler2Scores]);

  useEffect(() => {
    if (controlledClass) {
      setMatrixClass(controlledClass);
    }
  }, [controlledClass]);

  useEffect(() => {
    if (controlledGender !== undefined) {
      setMatrixGender(controlledGender);
    }
  }, [controlledGender]);

  const realStudents = useMemo(
    () => students.filter((s) => !s.id.startsWith('demo-')),
    [students]
  );

  const studentsById = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students]
  );

  const reg1ActiveBabs = useMemo(
    () => getActiveSemesterBabs(examAccess, 'Reguler 1'),
    [examAccess]
  );

  const activeBabs = useMemo(
    () => getActiveSemesterBabs(examAccess, matrixClass),
    [examAccess, matrixClass]
  );

  const studentsWithAttempts = useMemo(() => {
    const counts: Record<string, number> = {};
    attempts.forEach((a) => {
      counts[a.studentId] = (counts[a.studentId] || 0) + 1;
    });
    return students
      .filter((s) => (counts[s.id] || 0) > 0)
      .map((s) => ({ student: s, count: counts[s.id] }));
  }, [students, attempts]);

  const classTargetOptions = useMemo(() => {
    const r1Ids = new Set(
      students.filter((s) => s.kelas === 'Reguler 1').map((s) => s.id)
    );
    const r2Ids = new Set(
      students.filter((s) => s.kelas === 'Reguler 2').map((s) => s.id)
    );
    const r1Count = attempts.filter((a) => r1Ids.has(a.studentId)).length;
    const r2Count = attempts.filter((a) => r2Ids.has(a.studentId)).length;
    return [
      ...(r1Count > 0
        ? [
            {
              value: '__class:Reguler 1__' as const,
              label: `Semua Siswa Reguler 1 (${r1Count} sesi)`,
              ids: Array.from(r1Ids),
            },
          ]
        : []),
      ...(r2Count > 0
        ? [
            {
              value: '__class:Reguler 2__' as const,
              label: `Semua Siswa Reguler 2 (${r2Count} sesi)`,
              ids: Array.from(r2Ids),
            },
          ]
        : []),
    ];
  }, [students, attempts]);

  useEffect(() => {
    if (resetTarget === '__all__') return;
    if (resetTarget.startsWith('__class:')) {
      if (!classTargetOptions.some((c) => c.value === resetTarget)) {
        setResetTarget('__all__');
      }
      return;
    }
    if (!studentsWithAttempts.some((item) => item.student.id === resetTarget)) {
      setResetTarget('__all__');
    }
  }, [studentsWithAttempts, classTargetOptions, resetTarget]);

  const resetTargetScope = useMemo<{
    label: string;
    studentId?: string;
    studentIds?: string[];
  }>(() => {
    if (resetTarget === '__all__') {
      return { label: 'Semua Siswa' };
    }
    const clsOpt = classTargetOptions.find((c) => c.value === resetTarget);
    if (clsOpt) {
      const kelasName = resetTarget.replace('__class:', '').replace('__', '');
      return { label: `Semua Siswa ${kelasName}`, studentIds: clsOpt.ids };
    }
    const st = studentsById.get(resetTarget);
    return { label: st?.name || 'Siswa', studentId: resetTarget };
  }, [resetTarget, classTargetOptions, studentsById]);

  const targetScopedAttempts = useMemo(
    () =>
      attempts.filter((a) =>
        matchesResetParams(a, {
          studentId: resetTargetScope.studentId,
          studentIds: resetTargetScope.studentIds,
        })
      ),
    [attempts, resetTargetScope]
  );

  const resetBabOptions = useMemo(() => {
    const counts: Record<string, { kode: string; count: number }> = {};
    targetScopedAttempts.forEach((a) => {
      const babMeta = ALL_SHOROF_BABS.find((b) => b.id === a.babId);
      const kode = babMeta?.kode || a.babId;
      if (!counts[a.babId]) counts[a.babId] = { kode, count: 0 };
      counts[a.babId].count += 1;
    });
    return Object.entries(counts).map(([babId, info]) => ({
      babId,
      kode: info.kode,
      count: info.count,
    }));
  }, [targetScopedAttempts]);

  useEffect(() => {
    if (
      resetBabId !== 'all' &&
      !resetBabOptions.some((b) => b.babId === resetBabId)
    ) {
      setResetBabId('all');
    }
  }, [resetBabOptions, resetBabId]);

  const babScopedAttempts = useMemo(() => {
    if (resetBabId === 'all') return targetScopedAttempts;
    return targetScopedAttempts.filter((a) => a.babId === resetBabId);
  }, [targetScopedAttempts, resetBabId]);

  const resetQuestionTypeOptions = useMemo(
    () => buildQuestionTypeOptions(babScopedAttempts),
    [babScopedAttempts]
  );

  useEffect(() => {
    if (!resetQuestionTypeOptions.some((o) => o.value === resetQuestionType)) {
      setResetQuestionType('all');
    }
  }, [resetQuestionTypeOptions, resetQuestionType]);

  const activeResetParams = useMemo<ResetAttemptsParams>(() => {
    return {
      ...(resetTargetScope.studentId ? { studentId: resetTargetScope.studentId } : {}),
      ...(resetTargetScope.studentIds
        ? { studentIds: resetTargetScope.studentIds }
        : {}),
      ...(resetBabId !== 'all' ? { babId: resetBabId } : {}),
      ...questionTypeToParams(resetQuestionType),
    };
  }, [resetTargetScope, resetBabId, resetQuestionType]);

  const filteredResetCount = useMemo(
    () =>
      targetScopedAttempts.filter((a) => matchesResetParams(a, activeResetParams))
        .length,
    [targetScopedAttempts, activeResetParams]
  );

  const getMarkedCount = (att: QuizAttempt) =>
    att.markedQuestionCount ??
    att.reviewItems?.filter((item) => item.markedAsProblem).length ??
    0;

  const markedAttemptsCount = useMemo(
    () => attempts.filter((att) => getMarkedCount(att) > 0).length,
    [attempts]
  );

  const filteredHistoryAttempts = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return attempts.filter((att) => {
      if (onlyMarkedHistory && getMarkedCount(att) === 0) return false;
      if (!q) return true;
      const st = studentsById.get(att.studentId);
      return (
        att.babLabel.toLowerCase().includes(q) ||
        (st?.name.toLowerCase().includes(q) ?? false) ||
        (st?.kelas.toLowerCase().includes(q) ?? false)
      );
    });
  }, [attempts, studentsById, historySearch, onlyMarkedHistory]);

  const handleOpenResetSelectedStudent = () => {
    if (!onResetStudentAttempts || filteredResetCount === 0) return;
    if (
      resetTarget === '__all__' &&
      resetBabId === 'all' &&
      resetQuestionType === 'all'
    ) {
      handleOpenClearAll();
      return;
    }
    const babLabel =
      resetBabId === 'all'
        ? 'Semua Bab'
        : resetBabOptions.find((b) => b.babId === resetBabId)?.kode || resetBabId;
    const questionTypeLabel =
      resetQuestionTypeOptions.find((o) => o.value === resetQuestionType)
        ?.shortLabel || 'Semua Jenis Soal';
    setResetModalError(null);
    setPendingReset({
      kind: 'filtered-reset',
      targetLabel: resetTargetScope.label,
      babLabel,
      questionTypeLabel,
      sessionCount: filteredResetCount,
      params: activeResetParams,
    });
  };

  const handleOpenResetSingleAttempt = (att: QuizAttempt) => {
    if (!onDeleteAttempt) return;
    const st = studentsById.get(att.studentId);
    setResetModalError(null);
    setPendingReset({
      kind: 'single-attempt',
      attempt: att,
      studentName: st?.name || 'Siswa',
    });
  };

  const handleOpenClearAll = () => {
    setResetModalError(null);
    setClearAllConfirmInput('');
    setPendingReset({
      kind: 'clear-all',
      totalCount: attempts.length,
    });
  };

  const handleConfirmPendingReset = async () => {
    if (!pendingReset) return;
    if (
      pendingReset.kind === 'clear-all' &&
      clearAllConfirmInput.trim().toUpperCase() !== 'RESET SEMUA'
    ) {
      setResetModalError('Ketik RESET SEMUA untuk mengonfirmasi penghapusan seluruh riwayat.');
      return;
    }
    setResetModalError(null);
    setResetNotice(null);
    setResetBusy(true);

    if (pendingReset.kind === 'single-attempt') {
      const error = await onDeleteAttempt?.(pendingReset.attempt.id);
      setResetBusy(false);
      if (error) {
        setResetModalError(error);
        return;
      }
      setResetNotice({
        type: 'success',
        text: `Pengerjaan "${pendingReset.attempt.babLabel}" milik ${pendingReset.studentName} berhasil direset.`,
      });
      setPendingReset(null);
      return;
    }

    if (pendingReset.kind === 'filtered-reset') {
      const error = await onResetStudentAttempts?.(pendingReset.params);
      setResetBusy(false);
      if (error) {
        setResetModalError(error);
        return;
      }
      setResetNotice({
        type: 'success',
        text: `Pengerjaan soal (${pendingReset.babLabel} · ${pendingReset.questionTypeLabel}) untuk ${pendingReset.targetLabel} berhasil direset.`,
      });
      setPendingReset(null);
      return;
    }

    const error = await onClearHistory();
    setResetBusy(false);
    if (error) {
      setResetModalError(error);
      return;
    }
    setPendingReset(null);
    setClearAllConfirmInput('');
    setResetNotice({
      type: 'success',
      text: 'Seluruh riwayat pengerjaan ujian berhasil direset.',
    });
  };

  // Precompute best score per student per bab (Bab per-Bagian = rata-rata 12 Bagian bila lengkap)
  const { bestScoreMap, partialSectionsMap } = useMemo(() => {
    const byStudent: Record<string, QuizAttempt[]> = {};
    attempts.forEach((att) => {
      if (!byStudent[att.studentId]) byStudent[att.studentId] = [];
      byStudent[att.studentId].push(att);
    });

    const map: Record<string, Record<string, number>> = {};
    const partial: Record<string, Record<string, number>> = {};
    Object.entries(byStudent).forEach(([studentId, list]) => {
      map[studentId] = {};
      partial[studentId] = {};
      ALL_SHOROF_BABS.forEach((bab) => {
        const summary = summarizeBabAttempts(bab, list);
        if (summary.bestScore !== null) {
          map[studentId][bab.id] = summary.bestScore;
        } else if (summary.sectioned && summary.completedSections > 0) {
          partial[studentId][bab.id] = summary.completedSections;
        }
      });
    });
    return { bestScoreMap: map, partialSectionsMap: partial };
  }, [attempts]);

  const r2SummaryByStudent = useMemo(() => {
    const map: Record<
      string,
      {
        perBab: Record<Reguler2BabId, Reguler2BabOverview>;
        totalSessions: number;
        totalMaxSessions: number;
        pendingRecordings: number;
        overallAvg: number | null;
        allRawScores: number[];
      }
    > = {};

    realStudents
      .filter((s) => s.kelas === 'Reguler 2')
      .forEach((st) => {
        const data = r2ScoresByStudent[st.id];
        const perBab = {} as Record<Reguler2BabId, Reguler2BabOverview>;
        let totalSessions = 0;
        let totalMaxSessions = 0;
        let pendingRecordings = 0;
        const babDisplayScores: number[] = [];
        const allRawScores: number[] = [];

        REGULER2_BAB_IDS.forEach((babId) => {
          const babSummary = summarizeReguler2StudentBab(data, babId);
          perBab[babId] = babSummary;
          totalSessions += babSummary.sessionCount;
          totalMaxSessions += babSummary.maxSessions;
          pendingRecordings += babSummary.pendingRecordings;
          if (babSummary.displayScore !== null) {
            babDisplayScores.push(babSummary.displayScore);
          }
          allRawScores.push(...babSummary.allRawScores);
        });

        const overallAvg =
          babDisplayScores.length > 0
            ? Math.round(
                babDisplayScores.reduce((sum, v) => sum + v, 0) /
                  babDisplayScores.length
              )
            : null;

        map[st.id] = {
          perBab,
          totalSessions,
          totalMaxSessions,
          pendingRecordings,
          overallAvg,
          allRawScores,
        };
      });

    return map;
  }, [realStudents, r2ScoresByStudent]);

  const filteredMatrixStudents = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    return realStudents.filter((s) => {
      if (s.kelas !== matrixClass) return false;
      if (matrixGender !== 'Semua' && s.gender !== matrixGender) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.kota.toLowerCase().includes(q);
    });
  }, [realStudents, matrixClass, matrixGender, matrixSearch]);

  const isSemester1Reguler1 = matrixClass === 'Reguler 1';

  const handleExportMatrixCSV = () => {
    if (filteredMatrixStudents.length === 0) return;
    if (!isSemester1Reguler1) {
      const headers = [
        'Nama Siswa',
        'Kelas',
        'Kelompok',
        ...REGULER2_BAB_IDS.flatMap((babId) => {
          const label = REGULER2_BAB_META[babId].title;
          return [`${label} (Tulis)`, `${label} (Lisan)`, `${label} (Nilai)`];
        }),
        'Sesi Selesai',
        'Rata-rata',
      ];
      const rows = filteredMatrixStudents.map((st) => {
        const r2 = r2SummaryByStudent[st.id];
        return [
          st.name,
          st.kelas,
          st.gender,
          ...REGULER2_BAB_IDS.flatMap((babId) => {
            const b = r2?.perBab[babId];
            return [
              b?.tulisAvg ?? '-',
              b?.lisanAvg ?? '-',
              b?.displayScore ?? '-',
            ];
          }),
          r2 ? `${r2.totalSessions}/${r2.totalMaxSessions}` : '0',
          r2?.overallAvg ?? '-',
        ];
      });
      downloadCsv('Rekap_Nilai_Per_Bab_Reguler_2.csv', headers, rows);
      setCsvToast(`CSV rekap Reguler 2 (${rows.length} siswa) berhasil diunduh.`);
      return;
    }

    const headers = [
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      ...activeBabs.map((b) => b.kode),
      'Rata-rata Web (50%)',
      'UTS Sem. 1 (10%)',
      'UAS Sem. 1 (40%)',
      'Nilai Akhir Sem. 1',
    ];
    const rows = filteredMatrixStudents.map((st) => {
      const scoresMap = bestScoreMap[st.id] || {};
      const babScores = activeBabs.map((b) => scoresMap[b.id]);
      const validScores = babScores.filter((v): v is number => v !== undefined);
      const avg =
        validScores.length > 0
          ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
          : null;
      const gradeSummary = computeFinalGradeSummary(avg, manualScoresMap[st.id]);
      return [
        st.name,
        st.kelas,
        st.gender,
        ...babScores.map((v) => (v !== undefined ? v : '-')),
        avg !== null ? avg : '-',
        gradeSummary.utsScore !== null ? gradeSummary.utsScore : '-',
        gradeSummary.uasScore !== null ? gradeSummary.uasScore : '-',
        gradeSummary.finalScore !== null
          ? formatGradeNumber(gradeSummary.finalScore)
          : '-',
      ];
    });
    downloadCsv(
      `Rekap_Nilai_Per_Bab_${matrixClass.replace(/\s+/g, '_')}.csv`,
      headers,
      rows
    );
    setCsvToast(`CSV rekap ${matrixClass} (${rows.length} siswa) berhasil diunduh.`);
  };

  return (
    <div className="space-y-8">
      {/* 4 Separated Cohort Cards */}
      <div>
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Ringkasan 4 Kelompok Belajar (Reguler 1 &amp; 2 · Ikhwan / Akhwat)
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Ringkasan jumlah siswa, penyelesaian ujian, dan rata-rata nilai per kelompok (tidak termasuk akun demo).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {COHORTS.map((c) => {
            const cohortStudents = realStudents.filter(
              (s) => s.kelas === c.kelas && s.gender === c.gender
            );
            const isR2Cohort = c.kelas === 'Reguler 2';
            const cohortIds = new Set(cohortStudents.map((s) => s.id));
            const cohortAttempts = attempts.filter((a) =>
              cohortIds.has(a.studentId)
            );

            let completedCount = cohortAttempts.length;
            let avgScore: number | null =
              cohortAttempts.length > 0
                ? Math.round(
                    cohortAttempts.reduce((sum, a) => sum + a.score, 0) /
                      cohortAttempts.length
                  )
                : null;
            let r2ActiveStudents = 0;

            if (isR2Cohort) {
              const allScores: number[] = [];
              let sessions = 0;
              cohortStudents.forEach((st) => {
                const summary = r2SummaryByStudent[st.id];
                if (!summary) return;
                sessions += summary.totalSessions;
                allScores.push(...summary.allRawScores);
                if (summary.totalSessions > 0 || summary.pendingRecordings > 0) {
                  r2ActiveStudents += 1;
                }
              });
              completedCount = sessions;
              avgScore =
                allScores.length > 0
                  ? Math.round(
                      allScores.reduce((sum, v) => sum + v, 0) / allScores.length
                    )
                  : null;
            }

            const totalSetoranBabs = cohortStudents.reduce(
              (acc, st) =>
                acc + (setoranMap[st.id]?.completedBabs?.length || 0),
              0
            );

            return (
              <div
                key={`${c.kelas}-${c.gender}`}
                className="bg-white border border-[#D6D3CD] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-medium text-[#475569]">
                    {c.kelas} · {c.gender}
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-1">
                    {c.kelas} ({c.gender})
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">{c.desc}</p>

                  <div className="mt-5 pt-4 border-t border-[#E7E4DE] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#475569]">Jumlah Siswa:</span>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {cohortStudents.length} Murid
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#475569]">Ujian Diselesaikan:</span>
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {isR2Cohort && r2Loading && completedCount === 0
                          ? 'Memuat...'
                          : `${completedCount} ${isR2Cohort ? 'Sesi' : 'Kali'}`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#475569]">Rata-rata Nilai:</span>
                      <span className="font-semibold text-[#065F46] tabular-nums">
                        {isR2Cohort && r2Loading && avgScore === null
                          ? 'Memuat...'
                          : avgScore !== null
                          ? avgScore
                          : '—'}
                      </span>
                    </div>
                    {isR2Cohort && (
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Santri Aktif (B1/B2):</span>
                        <span className="font-semibold text-[#0F172A] tabular-nums">
                          {r2ActiveStudents} / {cohortStudents.length}
                        </span>
                      </div>
                    )}
                    {totalSetoranBabs > 0 && (
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Setoran Lisan Lulus:</span>
                        <span className="font-semibold text-[#0F172A] tabular-nums">
                          {totalSetoranBabs} Bab
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Per-Bab Score Matrix Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              {isSemester1Reguler1
                ? 'Matriks Nilai Ujian Per Bab & Nilai Akhir Semester 1 (Reguler 1)'
                : 'Matriks Nilai Ujian Siswa Per Bab (Reguler 2)'}
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              {isSemester1Reguler1
                ? `Nilai Akhir Semester 1 = 50% Rata-rata Ujian Web + 10% UTS + 40% UAS (KKM ${PASSING_SCORE}+).`
                : `Ringkasan nilai Ujian Reguler 2 (Bab 1 & Bab 2 · Tulisan 4 format + Lisan 3 mode, KKM ${PASSING_SCORE}+). Buka halaman Pantau Nilai Reguler 2 untuk rincian per bina & lisan.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {!isSemester1Reguler1 && onOpenReguler2Scores && (
              <button
                type="button"
                onClick={onOpenReguler2Scores}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-bold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors whitespace-nowrap"
              >
                Buka Pantau Nilai Reguler 2 →
              </button>
            )}
            {isSemester1Reguler1 && onOpenManualScores && (
              <button
                type="button"
                onClick={onOpenManualScores}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#A7F3D0]/50 border border-[#A7F3D0] rounded-lg transition-colors whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                Input UTS &amp; UAS (Sem. 1)
              </button>
            )}
            <select
              aria-label="Filter Kelas Matriks"
              value={matrixClass}
              onChange={(e) => setMatrixClass(e.target.value as StudentClass)}
              className="min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              <option value="Reguler 1">
                Reguler 1 ({reg1ActiveBabs.length} Bab)
              </option>
              <option value="Reguler 2">Reguler 2 (Bab 1 &amp; Bab 2)</option>
            </select>

            <select
              aria-label="Filter Kelompok Matriks"
              value={matrixGender}
              onChange={(e) =>
                setMatrixGender(e.target.value as 'Semua' | StudentGender)
              }
              className="min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              <option value="Semua">Ikhwan &amp; Akhwat</option>
              <option value="Ikhwan">Ikhwan</option>
              <option value="Akhwat">Akhwat</option>
            </select>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Cari siswa di matriks"
                value={matrixSearch}
                onChange={(e) => setMatrixSearch(e.target.value)}
                placeholder="Cari siswa..."
                className="w-full min-h-[40px] pl-9 pr-10 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              />
              {matrixSearch && (
                <button
                  type="button"
                  onClick={() => setMatrixSearch('')}
                  aria-label="Hapus pencarian matriks"
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={filteredMatrixStudents.length === 0}
              onClick={handleExportMatrixCSV}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        {!isSemester1Reguler1 && r2LoadError && (
          <div
            role="alert"
            className="px-4 sm:px-6 py-2.5 text-xs bg-[#FEF2F2] text-[#991B1B] border-b border-[#FECACA] flex items-center justify-between gap-3"
          >
            <span>{r2LoadError}</span>
            <button
              type="button"
              onClick={() => void loadReguler2Scores()}
              className="min-h-[36px] px-2.5 font-semibold underline shrink-0"
            >
              Muat Ulang
            </button>
          </div>
        )}

        <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] xl:hidden">
          Geser tabel ke kanan untuk melihat seluruh kolom bab &amp; nilai →
        </div>
        <div className="overflow-auto max-h-[72vh] isolate">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                <th className="py-3 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center tabular-nums sticky top-0 z-20 sm:left-0 sm:z-30 bg-[#F4F0EA]">
                  No
                </th>
                <th className="py-3 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[200px] sm:max-w-[220px] sticky top-0 left-0 z-30 sm:left-[44px] bg-[#F4F0EA] border-r border-[#D6D3CD] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                  Nama Siswa
                </th>
                {isSemester1Reguler1 ? (
                  <>
                    {activeBabs.map((bab) => (
                      <th
                        key={bab.id}
                        className="py-3 px-2.5 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]"
                      >
                        {bab.kode}
                      </th>
                    ))}
                    <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      Web (50%)
                    </th>
                    <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      UTS Sem. 1 (10%)
                    </th>
                    <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      UAS Sem. 1 (40%)
                    </th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      Nilai Akhir Sem. 1
                    </th>
                  </>
                ) : (
                  <>
                    {REGULER2_BAB_IDS.map((babId) => {
                      const meta = REGULER2_BAB_META[babId];
                      return (
                        <th
                          key={babId}
                          className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]"
                        >
                          <div>{meta.title.replace('Ujian Utama ', '')}</div>
                          <div className="text-[11px] font-normal text-[#475569]">
                            {meta.wazanLatin}
                          </div>
                        </th>
                      );
                    })}
                    <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      Sesi Selesai
                    </th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      Rata-rata
                    </th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DE] text-xs">
              {filteredMatrixStudents.length === 0 ? (
                <tr>
                  <td
                    colSpan={
                      isSemester1Reguler1
                        ? activeBabs.length + 6
                        : REGULER2_BAB_IDS.length + 4
                    }
                    className="py-10 text-center text-[#475569]"
                  >
                    <div className="space-y-2">
                      <div>
                        Tidak ada siswa yang sesuai dengan filter atau pencarian.
                      </div>
                      {matrixSearch && (
                        <button
                          type="button"
                          onClick={() => setMatrixSearch('')}
                          className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#A7F3D0]/50 rounded-lg transition-colors"
                        >
                          Reset Pencarian
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : !isSemester1Reguler1 ? (
                filteredMatrixStudents.map((st, idx) => {
                  const r2 = r2SummaryByStudent[st.id];
                  return (
                    <tr key={st.id} className="group hover:bg-[#FAF8F4]">
                      <td className="py-2.5 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center text-[#475569] tabular-nums sm:sticky sm:left-0 sm:z-10 bg-white group-hover:bg-[#FAF8F4]">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[200px] sm:max-w-[220px] sticky left-0 z-10 sm:left-[44px] bg-white group-hover:bg-[#FAF8F4] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                        <div
                          className="font-semibold text-[#0F172A] truncate sm:whitespace-normal sm:break-words"
                          title={st.name}
                        >
                          {st.name}
                        </div>
                        <div className="text-[11px] text-[#475569] truncate sm:whitespace-normal">
                          {st.kelas} · {st.gender}
                        </div>
                      </td>
                      {REGULER2_BAB_IDS.map((babId) => {
                        const b = r2?.perBab[babId];
                        if (r2Loading && (!b || b.sessionCount === 0)) {
                          return (
                            <td
                              key={babId}
                              className="py-2.5 px-3 text-center text-[#475569]"
                            >
                              Memuat...
                            </td>
                          );
                        }
                        if (!b || (b.displayScore === null && b.pendingRecordings === 0)) {
                          return (
                            <td
                              key={babId}
                              className="py-2.5 px-3 text-center text-[#475569]"
                            >
                              —
                            </td>
                          );
                        }
                        return (
                          <td
                            key={babId}
                            className="py-2.5 px-3 text-center tabular-nums whitespace-nowrap"
                          >
                            {b.displayScore !== null ? (
                              <div className="inline-flex flex-col items-center gap-0.5">
                                <span
                                  className={`inline-block min-w-[2.5rem] px-2 py-0.5 rounded font-bold text-[11px] border ${
                                    b.displayScore >= PASSING_SCORE
                                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                      : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                  }`}
                                >
                                  {b.displayScore}
                                </span>
                                <span className="text-[11px] text-[#475569]">
                                  T:{b.tulisAvg ?? '—'} · L:{b.lisanAvg ?? '—'}
                                </span>
                              </div>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                                {b.pendingRecordings} rekaman
                              </span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-center tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-[#0F172A]">
                          {r2?.totalSessions ?? 0}
                        </span>
                        <span className="text-[#475569]">
                          /{r2?.totalMaxSessions ?? 0}
                        </span>
                        {r2 && r2.pendingRecordings > 0 && (
                          <div className="text-[11px] font-medium text-[#92400E]">
                            +{r2.pendingRecordings} tunggu nilai
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums font-bold">
                        {r2?.overallAvg !== null && r2?.overallAvg !== undefined ? (
                          <span
                            className={
                              r2.overallAvg >= PASSING_SCORE
                                ? 'text-[#065F46]'
                                : 'text-[#991B1B]'
                            }
                          >
                            {r2.overallAvg}
                          </span>
                        ) : (
                          <span className="text-[#475569]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                filteredMatrixStudents.map((st, idx) => {
                  const stScores = bestScoreMap[st.id] || {};
                  const validScores = activeBabs
                    .map((b) => stScores[b.id])
                    .filter((v): v is number => v !== undefined);
                  const avg =
                    validScores.length > 0
                      ? Math.round(
                          validScores.reduce((a, b) => a + b, 0) /
                            validScores.length
                        )
                      : null;
                  const gradeSummary = computeFinalGradeSummary(
                    avg,
                    manualScoresMap[st.id]
                  );

                  return (
                    <tr key={st.id} className="group hover:bg-[#FAF8F4]">
                      <td className="py-2.5 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center text-[#475569] tabular-nums sm:sticky sm:left-0 sm:z-10 bg-white group-hover:bg-[#FAF8F4]">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[200px] sm:max-w-[220px] sticky left-0 z-10 sm:left-[44px] bg-white group-hover:bg-[#FAF8F4] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                        <div
                          className="font-semibold text-[#0F172A] truncate sm:whitespace-normal sm:break-words"
                          title={st.name}
                        >
                          {st.name}
                        </div>
                        <div className="text-[11px] text-[#475569] truncate sm:whitespace-normal">
                          {st.kelas} · {st.gender}
                        </div>
                      </td>
                      {activeBabs.map((bab) => {
                        const val = stScores[bab.id];
                        return (
                          <td
                            key={bab.id}
                            className="py-2.5 px-2.5 text-center tabular-nums"
                          >
                            {val !== undefined ? (
                              <span
                                className={`inline-block min-w-[2.5rem] px-1.5 py-0.5 rounded font-bold text-[11px] border ${
                                  val >= PASSING_SCORE
                                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                    : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                }`}
                              >
                                {val}
                              </span>
                            ) : partialSectionsMap[st.id]?.[bab.id] ? (
                              <span
                                title="Bagian yang sudah dikerjakan"
                                className="inline-block min-w-[2.5rem] px-1.5 py-0.5 rounded font-semibold text-[11px] bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD]"
                              >
                                {partialSectionsMap[st.id][bab.id]}/
                                {SECTION_NUMBERS.length}
                              </span>
                            ) : (
                              <span className="text-[#475569]">—</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-[#0F172A]">
                        {avg !== null ? avg : '—'}
                      </td>
                      {isSemester1Reguler1 && (
                        <>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                            {gradeSummary.utsScore !== null
                              ? gradeSummary.utsScore
                              : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-right tabular-nums text-[#0F172A]">
                            {gradeSummary.uasScore !== null
                              ? gradeSummary.uasScore
                              : '—'}
                          </td>
                          <td className="py-2.5 px-4 text-right tabular-nums font-bold">
                            {gradeSummary.finalScore !== null ? (
                              <span
                                title={
                                  gradeSummary.isComplete
                                    ? 'Nilai Akhir Semester 1 (50% Web + 10% UTS + 40% UAS)'
                                    : 'Nilai Sementara (menunggu komponen Web/UTS/UAS lengkap)'
                                }
                                className={
                                  !gradeSummary.isComplete
                                    ? 'text-[#0F172A]'
                                    : gradeSummary.passed
                                    ? 'text-[#065F46]'
                                    : 'text-[#991B1B]'
                                }
                              >
                                {formatGradeNumber(gradeSummary.finalScore)}
                                {!gradeSummary.isComplete && (
                                  <span className="ml-1 text-[11px] font-medium text-[#475569]">
                                    *
                                  </span>
                                )}
                              </span>
                            ) : (
                              <span className="text-[#475569]">—</span>
                            )}
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Exam Attempts Log + Reset Controls */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Riwayat, Tinjau Jawaban &amp; Reset Pengerjaan Soal Siswa
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Tinjau jawaban siswa, pantau soal yang ditandai bermasalah, atau reset pengerjaan bila siswa perlu mengulang.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {attempts.length > 0 && markedAttemptsCount > 0 && (
              <button
                type="button"
                aria-pressed={onlyMarkedHistory}
                onClick={() => setOnlyMarkedHistory((v) => !v)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  onlyMarkedHistory
                    ? 'bg-[#991B1B] text-white border-[#991B1B]'
                    : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] hover:bg-[#FECACA]/60'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                Soal Bermasalah ({markedAttemptsCount})
              </button>
            )}
            {attempts.length > 0 && (
              <div className="relative w-full sm:w-52">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Cari riwayat siswa atau bab"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder="Cari riwayat siswa / bab..."
                  className="w-full min-h-[40px] pl-9 pr-10 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch('')}
                    aria-label="Hapus pencarian riwayat"
                    className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
            {attempts.length > 0 && (
              <button
                type="button"
                onClick={handleOpenClearAll}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-[#991B1B] bg-white hover:bg-[#FEF2F2] border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Reset Semua Riwayat
              </button>
            )}
          </div>
        </div>

        {/* Targeted Reset Pengerjaan Panel */}
        {attempts.length > 0 && onResetStudentAttempts && (
          <div className="px-4 sm:px-6 py-3.5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-[#991B1B]" />
              Reset Soal per Target / Jenis Soal:
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
              <select
                aria-label="Pilih Target Siswa untuk Reset Pengerjaan"
                value={resetTarget}
                onChange={(e) => setResetTarget(e.target.value)}
                className="w-full sm:w-auto sm:max-w-[220px] min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-white border border-[#8C877D] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              >
                <option value="__all__">
                  Semua Siswa ({attempts.length} sesi)
                </option>
                {classTargetOptions.map((clsOpt) => (
                  <option key={clsOpt.value} value={clsOpt.value}>
                    {clsOpt.label}
                  </option>
                ))}
                {studentsWithAttempts.map(({ student, count }) => (
                  <option key={student.id} value={student.id}>
                    {student.name} ({student.kelas} · {count} sesi)
                  </option>
                ))}
              </select>

              <select
                aria-label="Pilih Bab untuk Reset Pengerjaan"
                value={resetBabId}
                onChange={(e) => setResetBabId(e.target.value)}
                className="w-full sm:w-auto min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-white border border-[#8C877D] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              >
                <option value="all">
                  Semua Bab ({targetScopedAttempts.length} sesi)
                </option>
                {resetBabOptions.map((opt) => (
                  <option key={opt.babId} value={opt.babId}>
                    {opt.kode} ({opt.count} sesi)
                  </option>
                ))}
              </select>

              <select
                aria-label="Pilih Jenis Soal untuk Reset Pengerjaan"
                value={resetQuestionType}
                onChange={(e) =>
                  setResetQuestionType(e.target.value as QuestionTypeFilter)
                }
                className="w-full sm:w-auto sm:max-w-[280px] min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-white border border-[#8C877D] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              >
                {resetQuestionTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleOpenResetSelectedStudent}
                disabled={filteredResetCount === 0 || resetBusy}
                className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Pengerjaan
              </button>
            </div>
          </div>
        )}

        {resetNotice?.type === 'error' && (
          <div
            role="alert"
            className="px-6 py-2.5 text-xs border-b bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]"
          >
            {resetNotice.text}
          </div>
        )}

        {attempts.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#475569]">
            Belum ada ujian yang diselesaikan. Siswa dapat memulai ujian pada halaman Ujian Per Bab.
          </div>
        ) : filteredHistoryAttempts.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#475569] space-y-2">
            <div>Tidak ada riwayat pengerjaan yang cocok dengan filter.</div>
            {(historySearch || onlyMarkedHistory) && (
              <button
                type="button"
                onClick={() => {
                  setHistorySearch('');
                  setOnlyMarkedHistory(false);
                }}
                className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#A7F3D0]/50 rounded-lg transition-colors"
              >
                Reset Filter Riwayat
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] xl:hidden">
              Geser tabel ke kanan untuk melihat seluruh kolom &amp; aksi →
            </div>
            <div className="overflow-auto max-h-[72vh] isolate">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                    <th className="py-3 px-4 whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Waktu</th>
                    <th className="py-3 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[180px] sm:max-w-[220px] sticky top-0 left-0 z-30 bg-[#F4F0EA] border-r border-[#D6D3CD] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                      Nama Siswa
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Kelas &amp; Kelompok</th>
                    <th className="py-3 px-4 whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Bab &amp; Jenis</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Benar / Soal</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Nilai</th>
                    <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Tanda</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {filteredHistoryAttempts.map((att) => {
                    const st = studentsById.get(att.studentId);
                    const markedCount = getMarkedCount(att);
                    const reviewUrl = buildReviewUrl({
                      attemptId: att.id,
                      studentId: att.studentId,
                      returnSection: 'recap',
                    });
                    return (
                      <tr key={att.id} className="group hover:bg-[#FAF8F4]">
                        <td className="py-3 px-4 text-[#475569] tabular-nums whitespace-nowrap">
                          {att.timestamp}
                        </td>
                        <td className="py-3 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[180px] sm:max-w-[220px] sticky left-0 z-10 bg-white group-hover:bg-[#FAF8F4] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)] font-semibold text-[#0F172A]">
                          <div
                            className="truncate sm:whitespace-normal sm:break-words"
                            title={st?.name || 'Siswa'}
                          >
                            {st?.name || 'Siswa'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#475569] whitespace-nowrap">
                          {st?.kelas} · {st?.gender}
                        </td>
                        <td className="py-3 px-4 text-[#0F172A] whitespace-nowrap">
                          {att.babLabel} · {MODE_LABELS[att.mode]}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums text-[#0F172A] whitespace-nowrap">
                          {att.correctCount} / {att.totalQuestions}
                        </td>
                        <td className="py-3 px-4 text-right tabular-nums font-bold whitespace-nowrap">
                          <span
                            className={
                              att.score >= PASSING_SCORE
                                ? 'text-[#065F46]'
                                : 'text-[#991B1B]'
                            }
                          >
                            {att.score}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          {markedCount > 0 ? (
                            <span
                              title={`${markedCount} soal ditandai bermasalah`}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 rounded tabular-nums"
                            >
                              <Flag className="w-3 h-3" />
                              {markedCount}
                            </span>
                          ) : (
                            <span className="text-[#475569]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <a
                              href={reviewUrl}
                              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white hover:bg-[#F4F0EA] border border-[#D6D3CD] rounded-lg transition-colors whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Lihat Jawaban
                            </a>
                            {onDeleteAttempt && (
                              <button
                                type="button"
                                onClick={() => handleOpenResetSingleAttempt(att)}
                                disabled={resetBusy}
                                title={`Reset pengerjaan "${att.babLabel}" untuk ${st?.name || 'Siswa'}`}
                                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/60 border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Reset
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ResetConfirmModal
        isOpen={Boolean(pendingReset)}
        title={
          pendingReset?.kind === 'clear-all'
            ? 'Reset Semua Riwayat Ujian?'
            : 'Reset Pengerjaan Soal?'
        }
        subtitle="Konfirmasi apakah soal ini ingin direset atau tidak"
        targetLabel={
          pendingReset?.kind === 'single-attempt'
            ? pendingReset.studentName
            : pendingReset?.kind === 'filtered-reset'
            ? pendingReset.targetLabel
            : 'Seluruh Siswa'
        }
        detailText={
          pendingReset?.kind === 'single-attempt'
            ? `${pendingReset.attempt.babLabel} · Nilai sebelumnya: ${pendingReset.attempt.score}`
            : pendingReset?.kind === 'filtered-reset'
            ? `${pendingReset.babLabel} · ${pendingReset.questionTypeLabel} (${pendingReset.sessionCount} sesi pengerjaan)`
            : pendingReset
            ? `${pendingReset.totalCount} riwayat pengerjaan ujian akan dihapus`
            : ''
        }
        warningText={
          pendingReset?.kind === 'clear-all'
            ? 'Apakah Anda yakin ingin mereset seluruh riwayat ujian semua siswa? Tindakan ini menghapus semua nilai ujian web dan tidak dapat dibatalkan.'
            : 'Apakah soal yang sudah dikerjakan ini ingin direset? Data riwayat sebelumnya akan dihapus sehingga siswa dapat mengerjakan soal tersebut kembali.'
        }
        confirmLabel={
          pendingReset?.kind === 'clear-all' ? 'Ya, Reset Semua' : 'Ya, Reset Soal'
        }
        confirmDisabled={
          pendingReset?.kind === 'clear-all' &&
          clearAllConfirmInput.trim().toUpperCase() !== 'RESET SEMUA'
        }
        loading={resetBusy}
        error={resetModalError}
        onCancel={() => {
          if (!resetBusy) {
            setPendingReset(null);
            setClearAllConfirmInput('');
          }
        }}
        onConfirm={() => void handleConfirmPendingReset()}
      >
        {pendingReset?.kind === 'clear-all' && (
          <div className="space-y-1.5">
            <label
              htmlFor="confirm-clear-all-input"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Ketik <span className="font-mono text-[#991B1B]">RESET SEMUA</span> untuk melanjutkan:
            </label>
            <input
              id="confirm-clear-all-input"
              type="text"
              value={clearAllConfirmInput}
              onChange={(e) => {
                setClearAllConfirmInput(e.target.value);
                setResetModalError(null);
              }}
              placeholder="RESET SEMUA"
              className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs font-mono text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#991B1B]"
            />
          </div>
        )}
      </ResetConfirmModal>

      <SuccessToast
        title={csvToast ? 'Ekspor CSV Berhasil' : 'Reset Soal Berhasil'}
        message={
          csvToast ?? (resetNotice?.type === 'success' ? resetNotice.text : null)
        }
        onClose={() => {
          setCsvToast(null);
          setResetNotice(null);
        }}
      />
    </div>
  );
};
