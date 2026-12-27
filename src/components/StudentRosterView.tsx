import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Search,
  Download,
  UserPlus,
  ArrowLeftRight,
  KeyRound,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  NahwuScoreRecord,
  Student,
  StudentClass,
  StudentGender,
  QuizAttempt,
} from '../data/students';
import { StudentPasswordMap } from '../utils/auth';
import {
  buildQuestionTypeOptions,
  matchesResetParams,
  questionTypeToParams,
  type QuestionTypeFilter,
  type ResetAttemptsParams,
} from '../utils/attemptFilter';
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
import { computeNahwuGradeSummary, formatNahwuNumber } from '../utils/nahwuGrades';
import { downloadCsv } from '../utils/csv';
import { ResetConfirmModal } from './ResetConfirmModal';
import { SuccessToast } from './SuccessToast';

const REGULER2_BAB_IDS = Object.keys(REGULER2_BAB_META) as Reguler2BabId[];
const R2_TULIS_FORMATS: Reguler2ExamFormat[] = ['mcq', 'assemble', 'matching', 'tap_word'];
const R2_LISAN_MODES: LisanMode[] = ['flashcard', 'sambung', 'gundul'];

interface Reguler2RosterStats {
  avgScore: number | null;
  sessionCount: number;
  pendingRecordings: number;
}

function summarizeReguler2ForRoster(
  data: AdminReguler2StudentScores | undefined
): Reguler2RosterStats {
  if (!data) {
    return { avgScore: null, sessionCount: 0, pendingRecordings: 0 };
  }
  const rawScores: number[] = [];
  const babDisplayScores: number[] = [];
  let pendingRecordings = 0;

  for (const babId of REGULER2_BAB_IDS) {
    const meta = REGULER2_BAB_META[babId];
    const scopes: Reguler2ExamScope[] = [...meta.binaIds, 'all'];
    const tulisVals: number[] = [];
    const lisanVals: number[] = [];

    for (const sc of scopes) {
      for (const fmt of R2_TULIS_FORMATS) {
        const entry = data.tulisScores[makeReguler2ScoreKey(babId, sc, fmt)];
        if (entry) {
          tulisVals.push(entry.score);
          rawScores.push(entry.score);
        }
      }
      for (const mode of R2_LISAN_MODES) {
        const key = makeReguler2ScoreKey(babId, sc, mode);
        const entry = data.lisanScores[key];
        if (entry) {
          lisanVals.push(entry.score);
          rawScores.push(entry.score);
        } else if (data.lisanRecordingKeys.includes(key)) {
          pendingRecordings += 1;
        }
      }
    }

    const finals = scopes
      .map((sc) =>
        computeReguler2Bab1Summary(sc, data.tulisScores, data.lisanScores, babId).finalScore
      )
      .filter((v): v is number => v !== null);
    if (finals.length > 0) {
      babDisplayScores.push(
        Math.round(finals.reduce((s, v) => s + v, 0) / finals.length)
      );
    } else if (tulisVals.length > 0 || lisanVals.length > 0) {
      const tAvg =
        tulisVals.length > 0
          ? Math.round(tulisVals.reduce((s, v) => s + v, 0) / tulisVals.length)
          : null;
      const lAvg =
        lisanVals.length > 0
          ? Math.round(lisanVals.reduce((s, v) => s + v, 0) / lisanVals.length)
          : null;
      const partial =
        tAvg !== null && lAvg !== null ? Math.round((tAvg + lAvg) / 2) : tAvg ?? lAvg;
      if (partial !== null) babDisplayScores.push(partial);
    }
  }

  const avgScore =
    babDisplayScores.length > 0
      ? Math.round(
          babDisplayScores.reduce((s, v) => s + v, 0) / babDisplayScores.length
        )
      : null;

  return {
    avgScore,
    sessionCount: rawScores.length,
    pendingRecordings,
  };
}

type PendingRosterAction =
  | { kind: 'swap-gender'; student: Student; nextGender: StudentGender }
  | { kind: 'reset-password'; student: Student };

interface StudentRosterViewProps {
  students: Student[];
  attempts: QuizAttempt[];
  nahwuScoresMap?: Record<string, NahwuScoreRecord>;
  subject?: 'shorof' | 'nahwu';
  selectedClass?: StudentClass;
  selectedGender?: 'Semua' | StudentGender;
  onChangeClass?: (kelas: StudentClass) => void;
  onAddStudent: (newStudent: Omit<Student, 'id'>) => Promise<string | null>;
  onUpdateStudentGroup: (
    studentId: string,
    kelas: StudentClass,
    gender: StudentGender
  ) => Promise<string | null>;
  studentPasswords?: StudentPasswordMap;
  onResetStudentPassword?: (studentId: string) => Promise<string | null>;
  onResetStudentAttempts?: (params: ResetAttemptsParams) => Promise<string | null>;
}

export const StudentRosterView: React.FC<StudentRosterViewProps> = ({
  students,
  attempts,
  nahwuScoresMap = {},
  subject = 'shorof',
  selectedClass: controlledClass,
  selectedGender: controlledGender,
  onChangeClass,
  onAddStudent,
  onUpdateStudentGroup,
  studentPasswords = {},
  onResetStudentPassword,
  onResetStudentAttempts,
}) => {
  const [selectedClass, setSelectedClass] = useState<StudentClass>(
    controlledClass ?? 'Reguler 1'
  );
  const [genderFilter, setGenderFilter] = useState<'Split' | StudentGender>('Split');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Sync with parent cohort selector when changed
  useEffect(() => {
    if (controlledClass) {
      setSelectedClass(controlledClass);
    }
  }, [controlledClass]);

  useEffect(() => {
    if (controlledGender === undefined) return;
    setGenderFilter(controlledGender === 'Semua' ? 'Split' : controlledGender);
  }, [controlledGender]);

  // New student form state — synced with selectedClass
  const [newName, setNewName] = useState('');
  const [newKelas, setNewKelas] = useState<StudentClass>(controlledClass ?? 'Reguler 1');
  const [newGender, setNewGender] = useState<StudentGender>('Ikhwan');
  const [newKota, setNewKota] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);

  useEffect(() => {
    setNewKelas(selectedClass);
  }, [selectedClass]);

  // Action feedback & busy state
  const [actionError, setActionError] = useState<string | null>(null);
  const [toastTitle, setToastTitle] = useState('Berhasil');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingRosterAction, setPendingRosterAction] =
    useState<PendingRosterAction | null>(null);
  const [rosterActionBusy, setRosterActionBusy] = useState(false);
  const [rosterActionModalError, setRosterActionModalError] = useState<string | null>(
    null
  );
  const confirmModalRef = useRef<HTMLDivElement>(null);

  // Reguler 2 official scores (Shorof only)
  const [r2ScoresByStudent, setR2ScoresByStudent] = useState<
    Record<string, AdminReguler2StudentScores>
  >({});
  const [r2Loading, setR2Loading] = useState(false);

  const loadReguler2Scores = useCallback(async () => {
    if (subject !== 'shorof') return;
    setR2Loading(true);
    try {
      const res = await fetchAdminReguler2AllScores();
      setR2ScoresByStudent(res.scoresByStudent);
    } catch {
      // Keep graceful fallback when endpoint unavailable
    } finally {
      setR2Loading(false);
    }
  }, [subject]);

  useEffect(() => {
    if (subject !== 'shorof') return;
    void loadReguler2Scores();
    const onUpdated = () => {
      void loadReguler2Scores();
    };
    window.addEventListener('reguler2-scores-updated', onUpdated);
    return () => window.removeEventListener('reguler2-scores-updated', onUpdated);
  }, [subject, loadReguler2Scores]);

  // Confirmation modal keyboard trap + Escape + body scroll lock
  const isRosterConfirmOpen = Boolean(pendingRosterAction);
  const rosterActionBusyRef = useRef(rosterActionBusy);
  rosterActionBusyRef.current = rosterActionBusy;
  useEffect(() => {
    if (!isRosterConfirmOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previouslyFocused = document.activeElement as HTMLElement | null;
    confirmModalRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !rosterActionBusyRef.current) {
        setPendingRosterAction(null);
        setRosterActionModalError(null);
        return;
      }
      if (e.key === 'Tab' && confirmModalRef.current) {
        const focusable = confirmModalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === confirmModalRef.current)
        ) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [isRosterConfirmOpen]);

  // Reset confirmation popup state
  const [pendingResetStudent, setPendingResetStudent] = useState<{
    student: Student;
    attemptCount: number;
  } | null>(null);
  const [modalBabFilter, setModalBabFilter] = useState<'all' | string>('all');
  const [modalQuestionType, setModalQuestionType] = useState<QuestionTypeFilter>('all');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  // Pre-group attempts by studentId once (O(N))
  const attemptsByStudent = useMemo(() => {
    const map = new Map<string, QuizAttempt[]>();
    attempts.forEach((a) => {
      const list = map.get(a.studentId);
      if (list) list.push(a);
      else map.set(a.studentId, [a]);
    });
    return map;
  }, [attempts]);

  const r2StatsByStudent = useMemo(() => {
    const map = new Map<string, Reguler2RosterStats>();
    students
      .filter((s) => s.kelas === 'Reguler 2')
      .forEach((st) => {
        map.set(st.id, summarizeReguler2ForRoster(r2ScoresByStudent[st.id]));
      });
    return map;
  }, [students, r2ScoresByStudent]);

  const pendingStudentAttempts = useMemo(() => {
    if (!pendingResetStudent) return [];
    return attemptsByStudent.get(pendingResetStudent.student.id) || [];
  }, [attemptsByStudent, pendingResetStudent]);

  const modalBabOptions = useMemo(() => {
    const counts = new Map<string, { kode: string; count: number }>();
    pendingStudentAttempts.forEach((a) => {
      const meta = ALL_SHOROF_BABS.find((b) => b.id === a.babId);
      const prev = counts.get(a.babId);
      counts.set(a.babId, {
        kode: meta?.kode || a.babId,
        count: (prev?.count || 0) + 1,
      });
    });
    return Array.from(counts.entries()).map(([babId, info]) => ({
      babId,
      kode: info.kode,
      count: info.count,
    }));
  }, [pendingStudentAttempts]);

  const modalBabScopedAttempts = useMemo(() => {
    if (modalBabFilter === 'all') return pendingStudentAttempts;
    return pendingStudentAttempts.filter((a) => a.babId === modalBabFilter);
  }, [pendingStudentAttempts, modalBabFilter]);

  const modalQuestionTypeOptions = useMemo(
    () => buildQuestionTypeOptions(modalBabScopedAttempts),
    [modalBabScopedAttempts]
  );

  const activeModalResetParams = useMemo<ResetAttemptsParams | null>(() => {
    if (!pendingResetStudent) return null;
    return {
      studentId: pendingResetStudent.student.id,
      ...(modalBabFilter !== 'all' ? { babId: modalBabFilter } : {}),
      ...questionTypeToParams(modalQuestionType),
    };
  }, [pendingResetStudent, modalBabFilter, modalQuestionType]);

  const modalMatchingCount = useMemo(() => {
    if (!activeModalResetParams) return 0;
    return pendingStudentAttempts.filter((a) =>
      matchesResetParams(a, activeModalResetParams)
    ).length;
  }, [pendingStudentAttempts, activeModalResetParams]);

  const handleConfirmResetStudent = async () => {
    if (!onResetStudentAttempts || !pendingResetStudent || !activeModalResetParams) return;
    setResetLoading(true);
    setResetError(null);
    const err = await onResetStudentAttempts(activeModalResetParams);
    setResetLoading(false);
    if (err) {
      setResetError(err);
      return;
    }
    const babLabel =
      modalBabFilter === 'all'
        ? 'Semua Bab'
        : modalBabOptions.find((b) => b.babId === modalBabFilter)?.kode || modalBabFilter;
    const typeLabel =
      modalQuestionTypeOptions.find((o) => o.value === modalQuestionType)?.shortLabel ||
      'Semua Jenis Soal';
    setToastTitle('Reset Soal Berhasil');
    setToastMessage(
      `Pengerjaan soal (${babLabel} · ${typeLabel}, ${modalMatchingCount} sesi) milik ${pendingResetStudent.student.name} berhasil direset.`
    );
    setPendingResetStudent(null);
  };

  const classStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (s.kelas !== selectedClass) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.kota.toLowerCase().includes(q)
      );
    });
  }, [students, selectedClass, searchQuery]);

  const ikhwanStudents = useMemo(
    () => classStudents.filter((s) => s.gender === 'Ikhwan'),
    [classStudents]
  );

  const akhwatStudents = useMemo(
    () => classStudents.filter((s) => s.gender === 'Akhwat'),
    [classStudents]
  );

  const realIkhwanCount = useMemo(
    () => ikhwanStudents.filter((s) => !s.id.startsWith('demo-')).length,
    [ikhwanStudents]
  );

  const realAkhwatCount = useMemo(
    () => akhwatStudents.filter((s) => !s.id.startsWith('demo-')).length,
    [akhwatStudents]
  );

  const exportableRealStudents = useMemo(() => {
    const rawList =
      genderFilter === 'Ikhwan'
        ? ikhwanStudents
        : genderFilter === 'Akhwat'
        ? akhwatStudents
        : classStudents;
    return rawList.filter((s) => !s.id.startsWith('demo-'));
  }, [genderFilter, ikhwanStudents, akhwatStudents, classStudents]);

  const getStudentStats = (studentId: string) => {
    const stAttempts = attemptsByStudent.get(studentId) || [];
    const avgScore =
      stAttempts.length > 0
        ? Math.round(
            stAttempts.reduce((sum, a) => sum + a.score, 0) / stAttempts.length
          )
        : null;
    return {
      attemptCount: stAttempts.length,
      avgScore,
    };
  };

  const handleExportCSV = () => {
    if (exportableRealStudents.length === 0) return;

    if (subject === 'nahwu') {
      const headers = [
        'Nama Siswa',
        'Kelas',
        'Kelompok (Ikhwan/Akhwat)',
        'Kota',
        'UTS (30)',
        'UAS (40)',
        'Tugas (10)',
        'Total Kuis (20)',
        'Nilai Akhir Nahwu',
      ];
      const rows = exportableRealStudents.map((s) => {
        const n = computeNahwuGradeSummary(nahwuScoresMap[s.id]);
        return [
          s.name,
          s.kelas,
          s.gender,
          s.kota,
          n.utsScore ?? '-',
          n.uasScore ?? '-',
          n.tugasScore ?? '-',
          n.quizTotal ?? '-',
          n.finalScore !== null ? formatNahwuNumber(n.finalScore) : '-',
        ];
      });
      downloadCsv(
        `Rekap_Nahwu_${selectedClass.replace(/\s+/g, '_')}.csv`,
        headers,
        rows
      );
      setToastTitle('Ekspor CSV Berhasil');
      setToastMessage(
        `Daftar siswa Nahwu ${selectedClass} (${rows.length} siswa non-demo) berhasil diunduh.`
      );
      return;
    }

    const headers = [
      'Nama Siswa',
      'Kelas',
      'Kelompok (Ikhwan/Akhwat)',
      'Kota',
      'Jumlah Sesi Ujian',
      'Rata-rata Skor',
    ];
    const rows = exportableRealStudents.map((s) => {
      if (s.kelas === 'Reguler 2') {
        const r2 = r2StatsByStudent.get(s.id);
        return [
          s.name,
          s.kelas,
          s.gender,
          s.kota,
          r2?.sessionCount ?? 0,
          r2?.avgScore !== null && r2?.avgScore !== undefined ? r2.avgScore : '-',
        ];
      }
      const stats = getStudentStats(s.id);
      return [
        s.name,
        s.kelas,
        s.gender,
        s.kota,
        stats.attemptCount,
        stats.avgScore !== null ? stats.avgScore : '-',
      ];
    });
    downloadCsv(
      `Rekap_Shorof_${selectedClass.replace(/\s+/g, '_')}.csv`,
      headers,
      rows
    );
    setToastTitle('Ekspor CSV Berhasil');
    setToastMessage(
      `Daftar siswa Shorof ${selectedClass} (${rows.length} siswa non-demo) berhasil diunduh.`
    );
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || addingStudent) return;
    setActionError(null);
    setAddingStudent(true);
    const err = await onAddStudent({
      name: newName.trim(),
      kelas: newKelas,
      gender: newGender,
      kota: newKota.trim() || 'Indonesia',
    });
    setAddingStudent(false);
    if (err) {
      setActionError(err);
      return;
    }
    setToastTitle('Siswa Ditambahkan');
    setToastMessage(`${newName.trim()} (${newKelas} · ${newGender}) berhasil ditambahkan.`);
    setNewName('');
    setNewKota('');
    setShowAddForm(false);
  };

  const handleRequestSwapGender = (st: Student) => {
    if (st.id.startsWith('demo-') || rosterActionBusy) return;
    const nextGender: StudentGender = st.gender === 'Ikhwan' ? 'Akhwat' : 'Ikhwan';
    setRosterActionModalError(null);
    setPendingRosterAction({ kind: 'swap-gender', student: st, nextGender });
  };

  const handleRequestResetPassword = (st: Student) => {
    if (!onResetStudentPassword || rosterActionBusy) return;
    setRosterActionModalError(null);
    setPendingRosterAction({ kind: 'reset-password', student: st });
  };

  const handleConfirmRosterAction = async () => {
    if (!pendingRosterAction || rosterActionBusy) return;
    setActionError(null);
    setRosterActionModalError(null);
    setRosterActionBusy(true);

    if (pendingRosterAction.kind === 'swap-gender') {
      const { student, nextGender } = pendingRosterAction;
      const err = await onUpdateStudentGroup(student.id, student.kelas, nextGender);
      setRosterActionBusy(false);
      if (err) {
        setRosterActionModalError(err);
        return;
      }
      setToastTitle('Kelompok Diperbarui');
      setToastMessage(`${student.name} dipindahkan ke kelompok ${nextGender}.`);
      setPendingRosterAction(null);
      return;
    }

    if (pendingRosterAction.kind === 'reset-password' && onResetStudentPassword) {
      const { student } = pendingRosterAction;
      const err = await onResetStudentPassword(student.id);
      setRosterActionBusy(false);
      if (err) {
        setRosterActionModalError(err);
        return;
      }
      setToastTitle('Password Direset');
      setToastMessage(`Password akun ${student.name} berhasil direset.`);
      setPendingRosterAction(null);
      return;
    }

    setRosterActionBusy(false);
  };

  const handleSelectClassTab = (cls: StudentClass) => {
    setSelectedClass(cls);
    onChangeClass?.(cls);
  };

  const isNahwu = subject === 'nahwu';
  const accentPrimaryBg = isNahwu ? 'bg-[#B45309] hover:bg-[#92400E]' : 'bg-[#065F46] hover:bg-[#064E3B]';
  const accentActiveTab = isNahwu ? 'bg-[#B45309] text-white' : 'bg-[#065F46] text-white';
  const accentGenderActive = isNahwu ? 'bg-white text-[#92400E] border border-[#FDE68A]' : 'bg-white text-[#065F46] border border-[#A7F3D0]';
  const accentFocus = isNahwu ? 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]' : 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]';

  const renderGroupCard = (title: string, groupGender: StudentGender, list: Student[]) => {
    const realCount = list.filter((s) => !s.id.startsWith('demo-')).length;
    const demoCount = list.length - realCount;

    return (
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2 bg-[#F4F0EA]">
          <div>
            <div className="text-xs text-[#475569]">
              {selectedClass} · Kelompok {groupGender}
            </div>
            <h2 className="text-base font-bold text-[#0F172A] mt-0.5">{title}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
            <span>Total: {realCount} Siswa</span>
            {demoCount > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569]">
                +{demoCount} Demo
              </span>
            )}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] space-y-2">
            <div>Tidak ada data siswa {groupGender} yang sesuai pencarian.</div>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className={`inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  isNahwu
                    ? 'text-[#92400E] bg-[#FEF3C7] border-[#FDE68A] hover:bg-[#FDE68A]/70'
                    : 'text-[#065F46] bg-[#ECFDF5] border-[#A7F3D0] hover:bg-[#A7F3D0]/50'
                }`}
              >
                Reset Pencarian
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] xl:hidden">
              Geser tabel ke kanan untuk melihat nilai &amp; tombol aksi →
            </div>
            <div className="overflow-auto max-h-[72vh] isolate">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                    <th className="py-3 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center tabular-nums sticky top-0 z-20 sm:left-0 sm:z-30 bg-[#F4F0EA]">
                      No
                    </th>
                    <th className="py-3 px-3 sm:px-4 min-w-[144px] max-w-[144px] sm:min-w-[180px] sm:max-w-[220px] sticky top-0 left-0 z-30 sm:left-[44px] bg-[#F4F0EA] border-r border-[#D6D3CD] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                      Nama Siswa
                    </th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      {subject === 'nahwu' ? 'Nilai Nahwu' : 'Nilai Kuis'}
                    </th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {list.map((st, idx) => {
                    const stats = getStudentStats(st.id);
                    const r2Stats =
                      subject === 'shorof' && st.kelas === 'Reguler 2'
                        ? r2StatsByStudent.get(st.id)
                        : undefined;
                    const nahwuSummary =
                      subject === 'nahwu'
                        ? computeNahwuGradeSummary(nahwuScoresMap[st.id])
                        : null;
                    const hasPassword = Boolean(studentPasswords[st.id]);
                    const isDemo = st.id.startsWith('demo-');
                    const nextGender = st.gender === 'Ikhwan' ? 'Akhwat' : 'Ikhwan';
                    const rowActionsDisabled = rosterActionBusy || resetLoading;

                    return (
                      <tr
                        key={st.id}
                        className="group hover:bg-[#FAF8F4] transition-colors"
                      >
                        <td className="py-3 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center text-[#475569] tabular-nums sm:sticky sm:left-0 sm:z-10 bg-white group-hover:bg-[#FAF8F4]">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-3 sm:px-4 min-w-[144px] max-w-[144px] sm:min-w-[180px] sm:max-w-[220px] sticky left-0 z-10 sm:left-[44px] bg-white group-hover:bg-[#FAF8F4] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span
                              className="font-semibold text-[#0F172A] text-sm truncate sm:whitespace-normal sm:break-words"
                              title={st.name}
                            >
                              {st.name}
                            </span>
                            {isDemo && (
                              <span className="text-[11px] font-bold tracking-wide px-1.5 py-0.5 rounded bg-[#0F172A] text-white shrink-0">
                                DEMO
                              </span>
                            )}
                            <span
                              className={`text-[11px] font-semibold px-1.5 py-0.5 rounded border shrink-0 ${
                                hasPassword
                                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                  : 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                              }`}
                            >
                              {hasPassword ? 'Akun Aktif' : 'Belum Password'}
                            </span>
                          </div>
                          {(st.kota || st.catatan) && (
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#475569] mt-0.5 truncate sm:whitespace-normal">
                              {st.kota && st.kota !== '-' && <span>{st.kota}</span>}
                              {st.kota && st.kota !== '-' && st.catatan && (
                                <span aria-hidden="true">·</span>
                              )}
                              {st.catatan && (
                                <span className="text-[#475569]">{st.catatan}</span>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
                          {subject === 'nahwu' ? (
                            st.kelas !== 'Reguler 1' ? (
                              <span className="text-[#475569]">Segera hadir</span>
                            ) : nahwuSummary && nahwuSummary.finalScore !== null ? (
                              <div>
                                <span className="font-bold text-[#0F172A] text-sm">
                                  {formatNahwuNumber(nahwuSummary.finalScore)}
                                </span>
                                <div className="text-[11px] text-[#475569]">
                                  {nahwuSummary.isComplete ? 'Lengkap' : 'Sementara'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#475569]">Belum dinilai</span>
                            )
                          ) : st.kelas === 'Reguler 2' ? (
                            r2Loading && (!r2Stats || r2Stats.sessionCount === 0) ? (
                              <span className="text-[#475569]">Memuat...</span>
                            ) : r2Stats && r2Stats.avgScore !== null ? (
                              <div>
                                <span className="font-bold text-[#0F172A] text-sm">
                                  {r2Stats.avgScore}
                                </span>
                                <div className="text-[11px] text-[#475569]">
                                  {r2Stats.sessionCount} sesi (B1/B2)
                                  {r2Stats.pendingRecordings > 0
                                    ? ` · +${r2Stats.pendingRecordings} lisan`
                                    : ''}
                                </div>
                              </div>
                            ) : r2Stats && r2Stats.pendingRecordings > 0 ? (
                              <div>
                                <span className="font-semibold text-[#92400E] text-xs">
                                  Menunggu nilai
                                </span>
                                <div className="text-[11px] text-[#475569]">
                                  {r2Stats.pendingRecordings} rekaman
                                </div>
                              </div>
                            ) : (
                              <span className="text-[#475569]">Belum ujian</span>
                            )
                          ) : stats.avgScore !== null ? (
                            <div>
                              <span className="font-bold text-[#0F172A] text-sm">
                                {stats.avgScore}
                              </span>
                              <div className="text-[11px] text-[#475569]">
                                {stats.attemptCount} sesi
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#475569]">Belum kuis</span>
                          )}
                        </td>
                        <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-2">
                            {stats.attemptCount > 0 && onResetStudentAttempts && (
                              <button
                                type="button"
                                disabled={rowActionsDisabled}
                                onClick={() => {
                                  setResetError(null);
                                  setModalBabFilter('all');
                                  setModalQuestionType('all');
                                  setPendingResetStudent({
                                    student: st,
                                    attemptCount: stats.attemptCount,
                                  });
                                }}
                                title="Reset pengerjaan soal siswa"
                                aria-label={`Reset pengerjaan soal ${st.name}`}
                                className="min-h-[40px] px-2.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/60 border border-[#FECACA] rounded-lg transition-colors disabled:opacity-50"
                              >
                                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                                <span>Reset Soal</span>
                              </button>
                            )}
                            {hasPassword && onResetStudentPassword && (
                              <button
                                type="button"
                                disabled={rowActionsDisabled}
                                onClick={() => handleRequestResetPassword(st)}
                                title="Reset password siswa"
                                aria-label={`Reset password ${st.name}`}
                                className="min-h-[40px] px-2.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A]/70 border border-[#FDE68A] rounded-lg transition-colors disabled:opacity-50"
                              >
                                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                                <span>Reset Sandi</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isDemo || rowActionsDisabled}
                              onClick={() => handleRequestSwapGender(st)}
                              title={
                                isDemo
                                  ? 'Akun demo tidak dapat dipindah kelompok'
                                  : `Pindahkan ke ${nextGender}`
                              }
                              aria-label={
                                isDemo
                                  ? `Pindah kelompok nonaktif untuk akun demo ${st.name}`
                                  : `Pindahkan ${st.name} ke ${nextGender}`
                              }
                              className="min-h-[40px] px-2.5 py-2 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0F172A] bg-[#F4F0EA] hover:bg-[#E7E4DE] border border-[#D6D3CD] rounded-lg transition-colors disabled:bg-[#F4F0EA] disabled:text-[#475569] disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                              <span>Pindah</span>
                            </button>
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
    );
  };

  const realStudents = useMemo(
    () => students.filter((s) => !s.id.startsWith('demo-')),
    [students]
  );
  const reg1Count = realStudents.filter((s) => s.kelas === 'Reguler 1').length;
  const reg2Count = realStudents.filter((s) => s.kelas === 'Reguler 2').length;
  const demoCountInSelectedClass = classStudents.filter((s) =>
    s.id.startsWith('demo-')
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] px-4 py-3 text-xs text-[#0F172A] flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Data Siswa &amp; Akun Terpadu:</strong> Daftar siswa, kelas, kelompok, dan password akun berlaku bersama untuk Bagian <strong>Shorof</strong> dan <strong>Nahwu</strong>.
          {demoCountInSelectedClass > 0 && (
            <span className="text-[#475569]">
              {' '}
              ({demoCountInSelectedClass} akun demo ditampilkan terpisah &amp; dikecualikan dari hitungan utama serta ekspor CSV.)
            </span>
          )}
        </span>
        <span className="text-[11px] font-semibold text-[#475569]">
          Statistik nilai di tabel ini menampilkan data {subject === 'nahwu' ? 'Nahwu' : 'Shorof'}
        </span>
      </div>

      {/* Control Toolbar: Separation of Reguler 1 vs Reguler 2 and Ikhwan vs Akhwat */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Class Switcher & Gender Separation Mode */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            {/* Reguler 1 vs Reguler 2 Tabs */}
            <div
              role="group"
              aria-label="Pilih Kelas Daftar Siswa"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F0EA] border border-[#D6D3CD] rounded-lg max-w-full"
            >
              <button
                type="button"
                aria-pressed={selectedClass === 'Reguler 1'}
                onClick={() => handleSelectClassTab('Reguler 1')}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  selectedClass === 'Reguler 1'
                    ? accentActiveTab
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                Reguler 1 ({reg1Count})
              </button>
              <button
                type="button"
                aria-pressed={selectedClass === 'Reguler 2'}
                onClick={() => handleSelectClassTab('Reguler 2')}
                className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  selectedClass === 'Reguler 2'
                    ? accentActiveTab
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                Reguler 2 ({reg2Count})
              </button>
            </div>

            {/* Ikhwan vs Akhwat Separation Mode */}
            <div
              role="group"
              aria-label="Filter Kelompok Ikhwan atau Akhwat"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F0EA] border border-[#D6D3CD] rounded-lg max-w-full"
            >
              <button
                type="button"
                aria-pressed={genderFilter === 'Split'}
                onClick={() => setGenderFilter('Split')}
                className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  genderFilter === 'Split'
                    ? 'bg-white text-[#0F172A] border border-[#D6D3CD]'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                <span className="hidden sm:inline">Pisah 2 Kolom (Ikhwan | Akhwat)</span>
                <span className="sm:hidden">Pisah 2 Kolom</span>
              </button>
              <button
                type="button"
                aria-pressed={genderFilter === 'Ikhwan'}
                onClick={() => setGenderFilter('Ikhwan')}
                className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  genderFilter === 'Ikhwan'
                    ? accentGenderActive
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                Ikhwan ({realIkhwanCount})
              </button>
              <button
                type="button"
                aria-pressed={genderFilter === 'Akhwat'}
                onClick={() => setGenderFilter('Akhwat')}
                className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                  genderFilter === 'Akhwat'
                    ? accentGenderActive
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                }`}
              >
                Akhwat ({realAkhwatCount})
              </button>
            </div>
          </div>

          {/* Right: Search, Add Student, Export CSV */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Cari nama atau asal kota"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau asal kota..."
                className={`w-full min-h-[40px] pl-9 pr-10 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white ${accentFocus}`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              aria-expanded={showAddForm}
              aria-controls="roster-add-student-form"
              onClick={() => {
                setShowAddForm((prev) => {
                  const next = !prev;
                  if (next) setNewKelas(selectedClass);
                  return next;
                });
                setActionError(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F4F0EA] hover:bg-[#E7E4DE] border border-[#D6D3CD] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Tambah Siswa
            </button>

            <button
              type="button"
              disabled={exportableRealStudents.length === 0}
              onClick={handleExportCSV}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 ${accentPrimaryBg}`}
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        {/* Collapsible Add Student Form */}
        {showAddForm && (
          <form
            id="roster-add-student-form"
            onSubmit={handleCreateStudent}
            className="mt-4 pt-4 border-t border-[#D6D3CD] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
          >
            <div className="sm:col-span-2 lg:col-span-2">
              <label
                htmlFor="roster-new-name"
                className="block text-xs font-medium text-[#475569] mb-1"
              >
                Nama Lengkap Siswa
              </label>
              <input
                id="roster-new-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Masukkan nama siswa..."
                className={`w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white ${accentFocus}`}
              />
            </div>
            <div>
              <label
                htmlFor="roster-new-city"
                className="block text-xs font-medium text-[#475569] mb-1"
              >
                Asal Kota
              </label>
              <input
                id="roster-new-city"
                type="text"
                value={newKota}
                onChange={(e) => setNewKota(e.target.value)}
                placeholder="Contoh: Jakarta"
                className={`w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white ${accentFocus}`}
              />
            </div>
            <div>
              <label
                htmlFor="roster-new-class"
                className="block text-xs font-medium text-[#475569] mb-1"
              >
                Kelas
              </label>
              <select
                id="roster-new-class"
                value={newKelas}
                onChange={(e) => setNewKelas(e.target.value as StudentClass)}
                className={`w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white ${accentFocus}`}
              >
                <option value="Reguler 1">Reguler 1</option>
                <option value="Reguler 2">Reguler 2</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="roster-new-gender"
                className="block text-xs font-medium text-[#475569] mb-1"
              >
                Kelompok
              </label>
              <select
                id="roster-new-gender"
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as StudentGender)}
                className={`w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white ${accentFocus}`}
              >
                <option value="Ikhwan">Ikhwan (Laki-laki)</option>
                <option value="Akhwat">Akhwat (Perempuan)</option>
              </select>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <button
                type="submit"
                disabled={addingStudent || !newName.trim()}
                className={`w-full min-h-[40px] py-2 px-4 text-xs font-semibold text-white disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 ${accentPrimaryBg}`}
              >
                {addingStudent ? 'Menyimpan...' : 'Simpan Siswa'}
              </button>
            </div>
          </form>
        )}
      </div>

      {actionError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-[#991B1B] shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="min-h-[40px] px-2 text-[#991B1B] hover:underline font-semibold shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Separated Roster View: Split 2-Column (Ikhwan | Akhwat) or Focused Single Group */}
      {genderFilter === 'Split' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {renderGroupCard(
            `Daftar Ikhwan — ${selectedClass}`,
            'Ikhwan',
            ikhwanStudents
          )}
          {renderGroupCard(
            `Daftar Akhwat — ${selectedClass}`,
            'Akhwat',
            akhwatStudents
          )}
        </div>
      ) : genderFilter === 'Ikhwan' ? (
        renderGroupCard(
          `Daftar Ikhwan — ${selectedClass}`,
          'Ikhwan',
          ikhwanStudents
        )
      ) : (
        renderGroupCard(
          `Daftar Akhwat — ${selectedClass}`,
          'Akhwat',
          akhwatStudents
        )
      )}

      {/* Kitab-Cetak Confirmation Modal for Swap Gender & Reset Password */}
      {pendingRosterAction && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => {
            if (!rosterActionBusy) {
              setPendingRosterAction(null);
              setRosterActionModalError(null);
            }
          }}
        >
          <div
            ref={confirmModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="roster-action-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl text-left outline-none"
          >
            <div
              className={`px-5 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-3 ${
                pendingRosterAction.kind === 'reset-password'
                  ? 'bg-[#FEF3C7]'
                  : 'bg-[#F4F0EA]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    pendingRosterAction.kind === 'reset-password'
                      ? 'bg-white text-[#92400E] border-[#FDE68A]'
                      : 'bg-white text-[#0F172A] border-[#D6D3CD]'
                  }`}
                >
                  {pendingRosterAction.kind === 'reset-password' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <ArrowLeftRight className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="roster-action-confirm-title"
                    className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
                  >
                    {pendingRosterAction.kind === 'reset-password'
                      ? 'Reset Password Akun Siswa?'
                      : 'Pindahkan Kelompok Siswa?'}
                  </h2>
                  <p className="text-[11px] text-[#475569]">
                    {pendingRosterAction.student.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingRosterAction(null);
                  setRosterActionModalError(null);
                }}
                disabled={rosterActionBusy}
                aria-label="Tutup dialog konfirmasi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-black/5 disabled:opacity-50 shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1">
                <div className="text-[11px] font-semibold text-[#475569]">
                  Siswa Terpilih
                </div>
                <div className="text-sm font-semibold text-[#0F172A]">
                  {pendingRosterAction.student.name}
                </div>
                <div className="text-xs text-[#475569]">
                  {pendingRosterAction.student.kelas} · Kelompok{' '}
                  {pendingRosterAction.student.gender}
                  {pendingRosterAction.kind === 'swap-gender'
                    ? ` → ${pendingRosterAction.nextGender}`
                    : ''}
                </div>
              </div>

              <div className="text-xs text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 leading-relaxed">
                {pendingRosterAction.kind === 'reset-password' ? (
                  <>
                    <strong>Perhatian:</strong> Password lama milik{' '}
                    <strong>{pendingRosterAction.student.name}</strong> akan dihapus. Siswa perlu membuat password baru saat masuk kembali (berlaku untuk Shorof &amp; Nahwu).
                  </>
                ) : (
                  <>
                    <strong>Perhatian:</strong> Data{' '}
                    <strong>{pendingRosterAction.student.name}</strong> akan dipindahkan dari kelompok{' '}
                    <strong>{pendingRosterAction.student.gender}</strong> ke kelompok{' '}
                    <strong>{pendingRosterAction.nextGender}</strong> untuk Shorof &amp; Nahwu.
                  </>
                )}
              </div>

              {rosterActionModalError && (
                <div
                  role="alert"
                  className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5"
                >
                  {rosterActionModalError}
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPendingRosterAction(null);
                    setRosterActionModalError(null);
                  }}
                  disabled={rosterActionBusy}
                  className="flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#8C877D] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmRosterAction()}
                  disabled={rosterActionBusy}
                  className={`flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-white rounded-lg transition-colors disabled:opacity-50 ${
                    pendingRosterAction.kind === 'reset-password'
                      ? 'bg-[#B45309] hover:bg-[#92400E]'
                      : isNahwu
                      ? 'bg-[#B45309] hover:bg-[#92400E]'
                      : 'bg-[#065F46] hover:bg-[#064E3B]'
                  }`}
                >
                  {rosterActionBusy
                    ? 'Memproses...'
                    : pendingRosterAction.kind === 'reset-password'
                    ? 'Ya, Reset Sandi'
                    : `Ya, Pindah ke ${pendingRosterAction.nextGender}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ResetConfirmModal
        isOpen={Boolean(pendingResetStudent)}
        title="Reset Pengerjaan Soal?"
        subtitle="Pilih cakupan bab/jenis soal lalu konfirmasi sebelum menghapus riwayat siswa"
        targetLabel={pendingResetStudent?.student.name || ''}
        detailText={
          pendingResetStudent
            ? `${pendingResetStudent.student.kelas} · ${pendingResetStudent.student.gender} · ${modalMatchingCount} sesi akan direset`
            : ''
        }
        warningText={
          modalBabFilter === 'all' && modalQuestionType === 'all'
            ? 'Apakah Anda yakin ingin mereset seluruh pengerjaan soal milik siswa ini? Data nilai ujian sebelumnya akan dihapus dan siswa dapat mengerjakan ulang soal.'
            : 'Apakah Anda yakin ingin mereset pengerjaan soal sesuai jenis soal yang dipilih? Data nilai sebelumnya pada cakupan tersebut akan dihapus agar siswa dapat mengerjakan ulang.'
        }
        confirmLabel="Ya, Reset Soal"
        confirmDisabled={modalMatchingCount === 0}
        loading={resetLoading}
        error={resetError}
        onCancel={() => {
          if (!resetLoading) setPendingResetStudent(null);
        }}
        onConfirm={() => void handleConfirmResetStudent()}
      >
        {pendingResetStudent && (
          <div className="space-y-2.5 p-3.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
            <div>
              <label
                htmlFor="roster-reset-bab-select"
                className="block text-[11px] font-semibold text-[#475569] mb-1"
              >
                Pilih Bab
              </label>
              <select
                id="roster-reset-bab-select"
                value={modalBabFilter}
                onChange={(e) => {
                  setModalBabFilter(e.target.value);
                  setModalQuestionType('all');
                }}
                disabled={resetLoading}
                className="w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-white border border-[#8C877D] rounded-lg"
              >
                <option value="all">
                  Semua Bab ({pendingStudentAttempts.length} sesi)
                </option>
                {modalBabOptions.map((opt) => (
                  <option key={opt.babId} value={opt.babId}>
                    {opt.kode} ({opt.count} sesi)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="roster-reset-type-select"
                className="block text-[11px] font-semibold text-[#475569] mb-1"
              >
                Pilih Jenis Soal
              </label>
              <select
                id="roster-reset-type-select"
                value={modalQuestionType}
                onChange={(e) =>
                  setModalQuestionType(e.target.value as QuestionTypeFilter)
                }
                disabled={resetLoading}
                className="w-full min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-white border border-[#8C877D] rounded-lg"
              >
                {modalQuestionTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </ResetConfirmModal>

      <SuccessToast
        title={toastTitle}
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
};
