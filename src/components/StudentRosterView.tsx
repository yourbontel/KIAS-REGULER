import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Search,
  Download,
  UserPlus,
  ArrowLeftRight,
  KeyRound,
  RotateCcw,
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
import { computeNahwuGradeSummary, formatNahwuNumber } from '../utils/nahwuGrades';
import { downloadCsv } from '../utils/csv';
import { ResetConfirmModal } from './ResetConfirmModal';
import { SuccessToast } from './SuccessToast';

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

  // New student form state
  const [newName, setNewName] = useState('');
  const [newKelas, setNewKelas] = useState<StudentClass>('Reguler 1');
  const [newGender, setNewGender] = useState<StudentGender>('Ikhwan');
  const [newKota, setNewKota] = useState('');
  const [addingStudent, setAddingStudent] = useState(false);

  // Action feedback state
  const [actionError, setActionError] = useState<string | null>(null);
  const [toastTitle, setToastTitle] = useState('Berhasil');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
    const exportList =
      genderFilter === 'Ikhwan'
        ? ikhwanStudents
        : genderFilter === 'Akhwat'
        ? akhwatStudents
        : classStudents;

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
      const rows = exportList.map((s) => {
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
    const rows = exportList.map((s) => {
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

  const handleSwapGender = async (st: Student) => {
    const nextGender: StudentGender = st.gender === 'Ikhwan' ? 'Akhwat' : 'Ikhwan';
    if (
      !window.confirm(
        `Pindahkan ${st.name} dari kelompok ${st.gender} ke kelompok ${nextGender}?`
      )
    ) {
      return;
    }
    setActionError(null);
    const err = await onUpdateStudentGroup(st.id, st.kelas, nextGender);
    if (err) {
      setActionError(err);
      return;
    }
    setToastTitle('Kelompok Diperbarui');
    setToastMessage(`${st.name} dipindahkan ke kelompok ${nextGender}.`);
  };

  const handleResetPassword = async (st: Student) => {
    if (!onResetStudentPassword) return;
    if (
      !window.confirm(
        `Reset password untuk ${st.name}? Siswa perlu membuat password baru saat login berikutnya.`
      )
    ) {
      return;
    }
    setActionError(null);
    const err = await onResetStudentPassword(st.id);
    if (err) {
      setActionError(err);
      return;
    }
    setToastTitle('Password Direset');
    setToastMessage(`Password akun ${st.name} berhasil direset.`);
  };

  const handleSelectClassTab = (cls: StudentClass) => {
    setSelectedClass(cls);
    onChangeClass?.(cls);
  };

  const renderGroupCard = (title: string, groupGender: StudentGender, list: Student[]) => (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4 bg-[#F8FAFC]">
        <div>
          <div className="text-xs text-slate-500">
            {selectedClass} · Kelompok {groupGender}
          </div>
          <h3 className="text-base font-bold text-slate-900 mt-0.5">{title}</h3>
        </div>
        <div className="text-xs font-semibold text-slate-700 tabular-nums">
          Total: {list.length} Siswa
        </div>
      </div>

      {list.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          Tidak ada data siswa {groupGender} yang sesuai pencarian.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 px-4 w-10 tabular-nums">No</th>
                <th className="py-3 px-4">Nama Siswa</th>
                <th className="py-3 px-4 text-right">
                  {subject === 'nahwu' ? 'Nilai Nahwu' : 'Nilai Kuis'}
                </th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {list.map((st, idx) => {
                const stats = getStudentStats(st.id);
                const nahwuSummary =
                  subject === 'nahwu'
                    ? computeNahwuGradeSummary(nahwuScoresMap[st.id])
                    : null;
                const hasPassword = Boolean(studentPasswords[st.id]);
                const isDemo = st.id.startsWith('demo-');
                const nextGender = st.gender === 'Ikhwan' ? 'Akhwat' : 'Ikhwan';
                return (
                  <tr
                    key={st.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-4 text-slate-400 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-900 text-sm">
                          {st.name}
                        </span>
                        {isDemo && (
                          <span className="text-[9px] font-bold tracking-wide px-1.5 py-0.5 rounded bg-slate-900 text-white">
                            DEMO
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                            hasPassword
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border-slate-200'
                          }`}
                        >
                          {hasPassword ? 'Akun Aktif' : 'Belum Password'}
                        </span>
                      </div>
                      {(st.kota || st.catatan) && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                          {st.kota && st.kota !== '-' && <span>{st.kota}</span>}
                          {st.kota && st.kota !== '-' && st.catatan && (
                            <span aria-hidden="true">·</span>
                          )}
                          {st.catatan && (
                            <span className="text-slate-600">{st.catatan}</span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {subject === 'nahwu' ? (
                        st.kelas !== 'Reguler 1' ? (
                          <span className="text-slate-400">Segera hadir</span>
                        ) : nahwuSummary && nahwuSummary.finalScore !== null ? (
                          <div>
                            <span className="font-bold text-slate-900 text-sm">
                              {formatNahwuNumber(nahwuSummary.finalScore)}
                            </span>
                            <div className="text-[11px] text-slate-500">
                              {nahwuSummary.isComplete ? 'Lengkap' : 'Sementara'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">Belum dinilai</span>
                        )
                      ) : stats.avgScore !== null ? (
                        <div>
                          <span className="font-bold text-slate-900 text-sm">
                            {stats.avgScore}
                          </span>
                          <div className="text-[11px] text-slate-500">
                            {stats.attemptCount} sesi
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">Belum kuis</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {stats.attemptCount > 0 && onResetStudentAttempts && (
                          <button
                            type="button"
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
                            className="p-2 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {hasPassword && onResetStudentPassword && (
                          <button
                            type="button"
                            onClick={() => void handleResetPassword(st)}
                            title="Reset password siswa"
                            aria-label={`Reset password ${st.name}`}
                            className="p-2 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleSwapGender(st)}
                          title={`Pindahkan ke ${nextGender}`}
                          aria-label={`Pindahkan ${st.name} ke ${nextGender}`}
                          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  const reg1Count = students.filter((s) => s.kelas === 'Reguler 1').length;
  const reg2Count = students.filter((s) => s.kelas === 'Reguler 2').length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-slate-100/90 border border-slate-200 px-4 py-2.5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Data Siswa &amp; Akun Terpadu:</strong> Daftar siswa, kelas, kelompok, dan password akun berlaku bersama untuk Bagian <strong>Shorof</strong> dan <strong>Nahwu</strong>.
        </span>
        <span className="text-[11px] font-semibold text-slate-500">
          Statistik nilai di tabel ini menampilkan data {subject === 'nahwu' ? 'Nahwu' : 'Shorof'}
        </span>
      </div>

      {/* Control Toolbar: Separation of Reguler 1 vs Reguler 2 and Ikhwan vs Akhwat */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Class Switcher & Gender Separation Mode */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Reguler 1 vs Reguler 2 Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => handleSelectClassTab('Reguler 1')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedClass === 'Reguler 1'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kelas Reguler 1 ({reg1Count} Siswa)
              </button>
              <button
                type="button"
                onClick={() => handleSelectClassTab('Reguler 2')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedClass === 'Reguler 2'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kelas Reguler 2 ({reg2Count} Siswa)
              </button>
            </div>

            {/* Ikhwan vs Akhwat Separation Mode */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setGenderFilter('Split')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  genderFilter === 'Split'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pisah 2 Kolom (Ikhwan | Akhwat)
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('Ikhwan')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  genderFilter === 'Ikhwan'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Khusus Ikhwan ({ikhwanStudents.length})
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('Akhwat')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  genderFilter === 'Akhwat'
                    ? 'bg-white text-emerald-800 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Khusus Akhwat ({akhwatStudents.length})
              </button>
            </div>
          </div>

          {/* Right: Search, Add Student, Export CSV */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Cari nama atau asal kota"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau asal kota..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAddForm((prev) => !prev);
                setActionError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Tambah Siswa
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        {/* Collapsible Add Student Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateStudent}
            className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
          >
            <div className="sm:col-span-2">
              <label
                htmlFor="roster-new-name"
                className="block text-xs font-medium text-slate-600 mb-1"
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
                className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="roster-new-city"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Asal Kota
              </label>
              <input
                id="roster-new-city"
                type="text"
                value={newKota}
                onChange={(e) => setNewKota(e.target.value)}
                placeholder="Contoh: Jakarta"
                className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="roster-new-class"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Kelas
              </label>
              <select
                id="roster-new-class"
                value={newKelas}
                onChange={(e) => setNewKelas(e.target.value as StudentClass)}
                className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
              >
                <option value="Reguler 1">Reguler 1</option>
                <option value="Reguler 2">Reguler 2</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="roster-new-gender"
                className="block text-xs font-medium text-slate-600 mb-1"
              >
                Kelompok
              </label>
              <select
                id="roster-new-gender"
                value={newGender}
                onChange={(e) => setNewGender(e.target.value as StudentGender)}
                className="w-full px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
              >
                <option value="Ikhwan">Ikhwan (Laki-laki)</option>
                <option value="Akhwat">Akhwat (Perempuan)</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={addingStudent || !newName.trim()}
                className="w-full py-2 px-4 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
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
          className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-rose-700 hover:text-rose-900 font-semibold shrink-0"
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
          <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <label
                htmlFor="roster-reset-bab-select"
                className="block text-[11px] font-semibold text-slate-600 mb-1"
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
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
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
                className="block text-[11px] font-semibold text-slate-600 mb-1"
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
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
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
