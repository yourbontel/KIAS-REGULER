import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Search,
  Undo2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  NahwuScoreRecord,
  PASSING_SCORE,
  Student,
  StudentGender,
} from '../data/students';
import {
  NAHWU_SCORE_LIMITS,
  computeNahwuGradeSummary,
  formatNahwuNumber,
} from '../utils/nahwuGrades';
import { downloadCsv } from '../utils/csv';
import type { NahwuScoreInputEntry } from '../utils/studentData';
import { SuccessToast } from './SuccessToast';

interface NahwuScoresViewProps {
  students: Student[];
  nahwuScoresMap: Record<string, NahwuScoreRecord>;
  selectedGender?: 'Semua' | StudentGender;
  onSaveNahwuScores: (entries: NahwuScoreInputEntry[]) => Promise<string | null>;
}

type StatusFilter = 'all' | 'has_score' | 'complete' | 'incomplete';

type PendingGuardAction =
  | { kind: 'student'; studentId: string; scrollToForm: boolean }
  | { kind: 'gender'; nextGender: 'Semua' | StudentGender }
  | { kind: 'search'; nextSearch: string }
  | { kind: 'confirm-clear-save' };

interface FormDraft {
  uts: string;
  uas: string;
  tugas: string;
  quiz1: string;
  quiz2: string;
  quiz3: string;
  quiz4: string;
}

const EMPTY_DRAFT: FormDraft = {
  uts: '',
  uas: '',
  tugas: '',
  quiz1: '',
  quiz2: '',
  quiz3: '',
  quiz4: '',
};

const DECIMAL_SCORE_RE = /^\d+(?:[.,]\d+)?$/;

function toInputString(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '';
  return String(val);
}

function recordToDraft(rec?: NahwuScoreRecord): FormDraft {
  if (!rec) return EMPTY_DRAFT;
  return {
    uts: toInputString(rec.utsScore),
    uas: toInputString(rec.uasScore),
    tugas: toInputString(rec.tugasScore),
    quiz1: toInputString(rec.quiz1Score),
    quiz2: toInputString(rec.quiz2Score),
    quiz3: toInputString(rec.quiz3Score),
    quiz4: toInputString(rec.quiz4Score),
  };
}

function draftsEqual(a: FormDraft, b: FormDraft): boolean {
  return (
    a.uts === b.uts &&
    a.uas === b.uas &&
    a.tugas === b.tugas &&
    a.quiz1 === b.quiz1 &&
    a.quiz2 === b.quiz2 &&
    a.quiz3 === b.quiz3 &&
    a.quiz4 === b.quiz4
  );
}

function parseBoundedScoreInput(
  raw: string,
  max: number
): { valid: boolean; value: number | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { valid: true, value: null };
  if (!DECIMAL_SCORE_RE.test(trimmed)) {
    return { valid: false, value: null };
  }
  const num = Number(trimmed.replace(',', '.'));
  if (!Number.isFinite(num) || num < 0 || num > max) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Math.round(num * 100) / 100 };
}

export const NahwuScoresView: React.FC<NahwuScoresViewProps> = ({
  students,
  nahwuScoresMap,
  selectedGender,
  onSaveNahwuScores,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>(
    selectedGender ?? 'Semua'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const [formStudentSearch, setFormStudentSearch] = useState('');
  const [formStudentId, setFormStudentId] = useState('');
  const [draft, setDraft] = useState<FormDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState(false);
  const [pendingGuard, setPendingGuard] = useState<PendingGuardAction | null>(null);
  const [csvToast, setCsvToast] = useState<string | null>(null);

  useEffect(() => {
    if (selectedGender !== undefined) {
      setGenderFilter(selectedGender);
    }
  }, [selectedGender]);

  const classStudents = useMemo(
    () =>
      students.filter((s) => {
        if (s.id.startsWith('demo-')) return false;
        if (s.kelas !== 'Reguler 1') return false;
        if (genderFilter !== 'Semua' && s.gender !== genderFilter) return false;
        return true;
      }),
    [students, genderFilter]
  );

  const formFilteredStudents = useMemo(() => {
    const q = formStudentSearch.trim().toLowerCase();
    if (!q) return classStudents;
    return classStudents.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.kota.toLowerCase().includes(q)
    );
  }, [classStudents, formStudentSearch]);

  useEffect(() => {
    if (formFilteredStudents.length === 0) {
      setFormStudentId('');
      setDraft(EMPTY_DRAFT);
      return;
    }
    if (!formFilteredStudents.some((s) => s.id === formStudentId)) {
      const firstId = formFilteredStudents[0].id;
      setFormStudentId(firstId);
      setDraft(recordToDraft(nahwuScoresMap[firstId]));
      setFormError(null);
      setFormSuccess(null);
    }
  }, [formFilteredStudents, formStudentId, nahwuScoresMap]);

  // Modal focus trap + Escape + body scroll lock
  const isModalOpen = Boolean(pendingGuard);
  const savingFormRef = useRef(savingForm);
  savingFormRef.current = savingForm;
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previouslyFocused = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !savingFormRef.current) {
        setPendingGuard(null);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === modalRef.current)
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
  }, [isModalOpen]);

  const isDraftDirty = useMemo(() => {
    if (!formStudentId) return false;
    return !draftsEqual(draft, recordToDraft(nahwuScoresMap[formStudentId]));
  }, [formStudentId, draft, nahwuScoresMap]);

  const selectedFormStudent = useMemo(
    () => students.find((s) => s.id === formStudentId) || null,
    [students, formStudentId]
  );

  const applyStudentSelection = (studentId: string, scrollToForm = false) => {
    if (
      formStudentSearch.trim() &&
      !formFilteredStudents.some((s) => s.id === studentId)
    ) {
      setFormStudentSearch('');
    }
    setFormStudentId(studentId);
    setDraft(recordToDraft(nahwuScoresMap[studentId]));
    setFormError(null);
    setFormSuccess(null);
    if (scrollToForm) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectStudentForForm = (studentId: string, scrollToForm = false) => {
    if (studentId !== formStudentId && isDraftDirty) {
      setPendingGuard({ kind: 'student', studentId, scrollToForm });
      return;
    }
    applyStudentSelection(studentId, scrollToForm);
  };

  const handleFormGenderChange = (nextGender: 'Semua' | StudentGender) => {
    if (
      isDraftDirty &&
      selectedFormStudent &&
      nextGender !== 'Semua' &&
      selectedFormStudent.gender !== nextGender
    ) {
      setPendingGuard({ kind: 'gender', nextGender });
      return;
    }
    setGenderFilter(nextGender);
  };

  const handleFormSearchChange = (nextSearch: string) => {
    if (isDraftDirty && selectedFormStudent) {
      const q = nextSearch.trim().toLowerCase();
      const stillMatches =
        !q ||
        selectedFormStudent.name.toLowerCase().includes(q) ||
        selectedFormStudent.kota.toLowerCase().includes(q);
      if (!stillMatches) {
        setPendingGuard({ kind: 'search', nextSearch });
        return;
      }
    }
    setFormStudentSearch(nextSearch);
  };

  const handleRevertDraft = () => {
    if (!formStudentId) return;
    setDraft(recordToDraft(nahwuScoresMap[formStudentId]));
    setFormError(null);
    setFormSuccess(null);
  };

  const parsedDraft = useMemo(() => {
    const uts = parseBoundedScoreInput(draft.uts, NAHWU_SCORE_LIMITS.UTS);
    const uas = parseBoundedScoreInput(draft.uas, NAHWU_SCORE_LIMITS.UAS);
    const tugas = parseBoundedScoreInput(draft.tugas, NAHWU_SCORE_LIMITS.TUGAS);
    const quiz1 = parseBoundedScoreInput(draft.quiz1, NAHWU_SCORE_LIMITS.QUIZ_EACH);
    const quiz2 = parseBoundedScoreInput(draft.quiz2, NAHWU_SCORE_LIMITS.QUIZ_EACH);
    const quiz3 = parseBoundedScoreInput(draft.quiz3, NAHWU_SCORE_LIMITS.QUIZ_EACH);
    const quiz4 = parseBoundedScoreInput(draft.quiz4, NAHWU_SCORE_LIMITS.QUIZ_EACH);

    const summary = computeNahwuGradeSummary({
      utsScore: uts.valid ? uts.value : null,
      uasScore: uas.valid ? uas.value : null,
      tugasScore: tugas.valid ? tugas.value : null,
      quiz1Score: quiz1.valid ? quiz1.value : null,
      quiz2Score: quiz2.valid ? quiz2.value : null,
      quiz3Score: quiz3.valid ? quiz3.value : null,
      quiz4Score: quiz4.valid ? quiz4.value : null,
    });

    const allValid =
      uts.valid &&
      uas.valid &&
      tugas.valid &&
      quiz1.valid &&
      quiz2.valid &&
      quiz3.valid &&
      quiz4.valid;

    const allNull =
      uts.value === null &&
      uas.value === null &&
      tugas.value === null &&
      quiz1.value === null &&
      quiz2.value === null &&
      quiz3.value === null &&
      quiz4.value === null;

    return { uts, uas, tugas, quiz1, quiz2, quiz3, quiz4, summary, allValid, allNull };
  }, [draft]);

  const updateDraftField = (key: keyof FormDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setFormError(null);
    setFormSuccess(null);
  };

  const executeSaveForm = async () => {
    if (!selectedFormStudent) return;
    setFormError(null);
    setFormSuccess(null);

    setSavingForm(true);
    const error = await onSaveNahwuScores([
      {
        studentId: selectedFormStudent.id,
        utsScore: parsedDraft.uts.value,
        uasScore: parsedDraft.uas.value,
        tugasScore: parsedDraft.tugas.value,
        quiz1Score: parsedDraft.quiz1.value,
        quiz2Score: parsedDraft.quiz2.value,
        quiz3Score: parsedDraft.quiz3.value,
        quiz4Score: parsedDraft.quiz4.value,
      },
    ]);
    setSavingForm(false);

    if (error) {
      setFormError(error);
      return;
    }

    setFormSuccess(
      parsedDraft.allNull
        ? `Seluruh nilai Nahwu Reguler 1 untuk ${selectedFormStudent.name} berhasil dikosongkan.`
        : `Nilai Nahwu Reguler 1 untuk ${selectedFormStudent.name} berhasil disimpan.`
    );
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFormStudent) return;
    setFormError(null);
    setFormSuccess(null);

    if (!parsedDraft.allValid) {
      setFormError(
        'Periksa rentang nilai: UTS (0–30), UAS (0–40), Tugas (0–10), Kuis 1–4 (masing-masing 0–5). Boleh memakai koma atau titik desimal.'
      );
      return;
    }

    if (parsedDraft.allNull) {
      setPendingGuard({ kind: 'confirm-clear-save' });
      return;
    }

    await executeSaveForm();
  };

  const handleConfirmGuardAction = async () => {
    if (!pendingGuard) return;
    if (pendingGuard.kind === 'student') {
      const { studentId, scrollToForm } = pendingGuard;
      setPendingGuard(null);
      applyStudentSelection(studentId, scrollToForm);
      return;
    }
    if (pendingGuard.kind === 'gender') {
      const { nextGender } = pendingGuard;
      setPendingGuard(null);
      setGenderFilter(nextGender);
      return;
    }
    if (pendingGuard.kind === 'search') {
      const { nextSearch } = pendingGuard;
      setPendingGuard(null);
      setFormStudentSearch(nextSearch);
      return;
    }
    if (pendingGuard.kind === 'confirm-clear-save') {
      await executeSaveForm();
      setPendingGuard(null);
    }
  };

  const handleClearFormInputs = () => {
    setDraft(EMPTY_DRAFT);
    setFormError(null);
    setFormSuccess(null);
  };

  const hasAnyDraftInput = Object.values(draft).some((v) => v !== '');

  const filteredTableStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return classStudents.filter((st) => {
      if (
        q &&
        !st.name.toLowerCase().includes(q) &&
        !st.kota.toLowerCase().includes(q)
      ) {
        return false;
      }
      const summary = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
      if (statusFilter === 'has_score') return summary.finalScore !== null;
      if (statusFilter === 'complete') return summary.isComplete;
      if (statusFilter === 'incomplete') return !summary.isComplete;
      return true;
    });
  }, [classStudents, searchQuery, statusFilter, nahwuScoresMap]);

  const classStats = useMemo(() => {
    let withAny = 0;
    let completeCount = 0;
    let passedCount = 0;
    classStudents.forEach((st) => {
      const summary = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
      if (summary.finalScore !== null) withAny += 1;
      if (summary.isComplete) completeCount += 1;
      if (summary.passed) passedCount += 1;
    });
    return {
      total: classStudents.length,
      withAny,
      completeCount,
      passedCount,
    };
  }, [classStudents, nahwuScoresMap]);

  const handleExportCSV = () => {
    if (filteredTableStudents.length === 0) return;
    const headers = [
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'UTS (Maks 30)',
      'UAS (Maks 40)',
      'Tugas (Maks 10)',
      'Kuis 1 (Maks 5)',
      'Kuis 2 (Maks 5)',
      'Kuis 3 (Maks 5)',
      'Kuis 4 (Maks 5)',
      'Total Kuis (Maks 20)',
      'Nilai Akhir (Maks 100)',
      'Kelengkapan',
      'Status KKM',
    ];
    const rows = filteredTableStudents.map((st) => {
      const s = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
      const statusKkm = !s.isComplete
        ? 'Belum Lengkap'
        : s.passed
        ? 'Lulus'
        : 'Di Bawah KKM';
      return [
        st.name,
        st.kelas,
        st.gender,
        s.utsScore ?? '-',
        s.uasScore ?? '-',
        s.tugasScore ?? '-',
        s.quiz1Score ?? '-',
        s.quiz2Score ?? '-',
        s.quiz3Score ?? '-',
        s.quiz4Score ?? '-',
        s.quizTotal ?? '-',
        s.finalScore !== null ? formatNahwuNumber(s.finalScore) : '-',
        s.isComplete ? 'Lengkap' : 'Sementara',
        statusKkm,
      ];
    });
    downloadCsv('Nilai_Nahwu_Reguler_1.csv', headers, rows);
    setCsvToast(`CSV nilai Nahwu (${rows.length} siswa) berhasil diunduh.`);
  };

  return (
    <div className="space-y-6">
      {/* Grading Formula Banner */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 rounded">
              <Calculator className="w-3.5 h-3.5" />
              Bagian Nahwu · Kelas Reguler 1
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A] pt-1">
              Input Manual Nilai Nahwu Reguler 1
            </h2>
            <p className="text-xs text-[#475569]">
              Nilai akhir dihitung langsung dari skala poin tiap komponen: <strong className="text-[#0F172A]">UTS (maks 30) + UAS (maks 40) + Tugas (maks 10) + 4x Kuis (masing-masing maks 5 = 20)</strong>. Total maksimal 100 poin (KKM {PASSING_SCORE}).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">UTS (30%)</div>
              <div className="text-sm font-bold text-[#0F172A] tabular-nums">0 – 30</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">UAS (40%)</div>
              <div className="text-sm font-bold text-[#0F172A] tabular-nums">0 – 40</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">Tugas (10%)</div>
              <div className="text-sm font-bold text-[#0F172A] tabular-nums">0 – 10</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-center">
              <div className="text-[11px] text-[#92400E]">4x Kuis (20%)</div>
              <div className="text-sm font-bold text-[#92400E] tabular-nums">4 × 0–5</div>
            </div>
          </div>
        </div>
      </div>

      {/* Single-Student Form */}
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmitForm}
        className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden scroll-mt-24"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3 bg-[#F4F0EA]">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Form Input Nilai Nahwu Reguler 1
              </h3>
              {isDraftDirty && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                  Perubahan belum disimpan
                </span>
              )}
            </div>
            <p className="text-xs text-[#475569]">
              Pilih siswa Reguler 1 atau klik langsung pada tabel di bawah untuk mengisi UTS, UAS, Tugas, dan 4x Kuis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums">
            <span className="px-2.5 py-1 rounded bg-white border border-[#D6D3CD]">
              Terisi Sebagian/Penuh: <strong className="text-[#0F172A]">{classStats.withAny}/{classStats.total}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
              Lengkap: <strong>{classStats.completeCount}/{classStats.total}</strong>
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5">
          {/* Class + Gender + Student search & selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-2">
              <div className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Mata Pelajaran
              </div>
              <div className="w-full min-h-[44px] flex items-center px-3 py-2 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg whitespace-nowrap">
                Nahwu · Reg. 1
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="nahwu-form-gender-filter"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Kelompok
              </label>
              <select
                id="nahwu-form-gender-filter"
                value={genderFilter}
                onChange={(e) =>
                  handleFormGenderChange(e.target.value as 'Semua' | StudentGender)
                }
                className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
              >
                <option value="Semua">Ikhwan &amp; Akhwat</option>
                <option value="Ikhwan">Ikhwan</option>
                <option value="Akhwat">Akhwat</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="nahwu-form-student-search"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Cari Siswa
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="nahwu-form-student-search"
                  type="text"
                  value={formStudentSearch}
                  onChange={(e) => handleFormSearchChange(e.target.value)}
                  placeholder="Ketik nama atau kota..."
                  className="w-full min-h-[44px] pl-9 pr-10 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
                />
                {formStudentSearch && (
                  <button
                    type="button"
                    onClick={() => handleFormSearchChange('')}
                    aria-label="Hapus pencarian siswa"
                    className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[44px] flex items-center justify-center text-[#475569] hover:text-[#0F172A] rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="nahwu-form-student-select"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  Pilih Siswa
                </label>
                {formStudentSearch.trim() && (
                  <span className="text-[11px] font-medium text-[#92400E] tabular-nums">
                    {formFilteredStudents.length} cocok
                  </span>
                )}
              </div>
              <select
                id="nahwu-form-student-select"
                value={formStudentId}
                onChange={(e) => handleSelectStudentForForm(e.target.value)}
                disabled={formFilteredStudents.length === 0}
                className="w-full min-h-[44px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309] disabled:opacity-50"
              >
                {formFilteredStudents.length === 0 ? (
                  <option value="">
                    {formStudentSearch.trim()
                      ? `Tidak ada siswa cocok dengan "${formStudentSearch.trim()}"`
                      : 'Tidak ada siswa pada filter ini'}
                  </option>
                ) : (
                  formFilteredStudents.map((st) => {
                    const summary = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
                    return (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.gender} · {st.kota})
                        {summary.finalScore !== null
                          ? ` — Total: ${formatNahwuNumber(summary.finalScore)}/100`
                          : ''}
                      </option>
                    );
                  })
                )}
              </select>
            </div>
          </div>

          {!selectedFormStudent && (
            <div className="rounded-lg border border-[#D6D3CD] bg-[#F4F0EA] px-4 py-3 text-xs text-[#475569]">
              Tidak ada siswa yang sesuai dengan kata kunci pencarian. Ubah atau hapus teks pencarian untuk memilih siswa.
            </div>
          )}

          {/* Score Inputs */}
          {selectedFormStudent && (
            <div className="space-y-4">
              {/* Row 1: UTS, UAS, Tugas, Total Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                <div className="p-4 rounded-xl bg-white border border-[#D6D3CD]">
                  <label
                    htmlFor="nahwu-input-uts"
                    className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                  >
                    UTS — Skala 0–{NAHWU_SCORE_LIMITS.UTS} (30%)
                  </label>
                  <input
                    id="nahwu-input-uts"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft.uts}
                    onChange={(e) => updateDraftField('uts', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.UTS} (cth: 25,5)`}
                    className={`w-full min-h-[44px] px-3 py-2 text-base sm:text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      parsedDraft.uts.valid
                        ? 'border-[#8C877D] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus-visible:outline-[#B45309]'
                        : 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                    }`}
                  />
                  <div className="text-[11px] text-[#475569] mt-1.5 tabular-nums">
                    {!parsedDraft.uts.valid ? (
                      <span className="text-[#991B1B] font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.UTS}
                      </span>
                    ) : parsedDraft.summary.utsScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.utsScore)} / ${NAHWU_SCORE_LIMITS.UTS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#D6D3CD]">
                  <label
                    htmlFor="nahwu-input-uas"
                    className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                  >
                    UAS — Skala 0–{NAHWU_SCORE_LIMITS.UAS} (40%)
                  </label>
                  <input
                    id="nahwu-input-uas"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft.uas}
                    onChange={(e) => updateDraftField('uas', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.UAS} (cth: 34,5)`}
                    className={`w-full min-h-[44px] px-3 py-2 text-base sm:text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      parsedDraft.uas.valid
                        ? 'border-[#8C877D] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus-visible:outline-[#B45309]'
                        : 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                    }`}
                  />
                  <div className="text-[11px] text-[#475569] mt-1.5 tabular-nums">
                    {!parsedDraft.uas.valid ? (
                      <span className="text-[#991B1B] font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.UAS}
                      </span>
                    ) : parsedDraft.summary.uasScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.uasScore)} / ${NAHWU_SCORE_LIMITS.UAS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white border border-[#D6D3CD]">
                  <label
                    htmlFor="nahwu-input-tugas"
                    className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                  >
                    Tugas — Skala 0–{NAHWU_SCORE_LIMITS.TUGAS} (10%)
                  </label>
                  <input
                    id="nahwu-input-tugas"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={draft.tugas}
                    onChange={(e) => updateDraftField('tugas', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.TUGAS} (cth: 8,5)`}
                    className={`w-full min-h-[44px] px-3 py-2 text-base sm:text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                      parsedDraft.tugas.valid
                        ? 'border-[#8C877D] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus-visible:outline-[#B45309]'
                        : 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                    }`}
                  />
                  <div className="text-[11px] text-[#475569] mt-1.5 tabular-nums">
                    {!parsedDraft.tugas.valid ? (
                      <span className="text-[#991B1B] font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.TUGAS}
                      </span>
                    ) : parsedDraft.summary.tugasScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.tugasScore)} / ${NAHWU_SCORE_LIMITS.TUGAS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#92400E]">
                        Nilai Akhir
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                          parsedDraft.summary.finalScore === null
                            ? 'bg-white text-[#475569] border-[#D6D3CD]'
                            : !parsedDraft.summary.isComplete
                            ? 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
                            : parsedDraft.summary.passed
                            ? 'bg-[#065F46] text-white border-[#065F46]'
                            : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                        }`}
                      >
                        {parsedDraft.summary.finalScore === null
                          ? 'Kosong'
                          : !parsedDraft.summary.isComplete
                          ? 'Sementara'
                          : parsedDraft.summary.passed
                          ? 'Lulus'
                          : 'Di Bawah KKM'}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                      {formatNahwuNumber(parsedDraft.summary.finalScore)}
                      <span className="text-xs font-medium text-[#475569] ml-1">
                        / 100
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#92400E] mt-2 tabular-nums">
                    Total Kuis: {formatNahwuNumber(parsedDraft.summary.quizTotal)} / 20 ({parsedDraft.summary.quizFilledCount}/4)
                  </div>
                </div>
              </div>

              {/* Row 2: 4x Kuis (masing-masing 0–5 poin) */}
              <div className="p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="text-xs font-bold text-[#0F172A]">
                      Komponen Kuis (20% · 4x Kuis @ Maks {NAHWU_SCORE_LIMITS.QUIZ_EACH} Poin)
                    </div>
                    <div className="text-[11px] text-[#475569]">
                      Isi nilai masing-masing kuis dalam skala 0 sampai 5 poin. Total keempat kuis bernilai maksimal 20 poin.
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded bg-white border border-[#D6D3CD] text-xs font-semibold text-[#0F172A] tabular-nums">
                    Total Kuis:{' '}
                    <span className="text-[#92400E]">
                      {formatNahwuNumber(parsedDraft.summary.quizTotal)}
                    </span>{' '}
                    / 20
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(
                    [
                      { key: 'quiz1', label: 'Kuis 1', parsed: parsedDraft.quiz1 },
                      { key: 'quiz2', label: 'Kuis 2', parsed: parsedDraft.quiz2 },
                      { key: 'quiz3', label: 'Kuis 3', parsed: parsedDraft.quiz3 },
                      { key: 'quiz4', label: 'Kuis 4', parsed: parsedDraft.quiz4 },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.key}
                      className="bg-white p-3 rounded-lg border border-[#D6D3CD]"
                    >
                      <label
                        htmlFor={`nahwu-input-${item.key}`}
                        className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                      >
                        {item.label} (0–5 poin)
                      </label>
                      <input
                        id={`nahwu-input-${item.key}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={draft[item.key]}
                        onChange={(e) => updateDraftField(item.key, e.target.value)}
                        placeholder="0 - 5"
                        className={`w-full min-h-[44px] px-2.5 py-2 text-base sm:text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          item.parsed.valid
                            ? 'border-[#8C877D] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus-visible:outline-[#B45309]'
                            : 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                        }`}
                      />
                      {!item.parsed.valid && (
                        <div className="text-[11px] text-[#991B1B] font-medium mt-1">
                          Maks {NAHWU_SCORE_LIMITS.QUIZ_EACH} poin
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B]"
            >
              {formError}
            </div>
          )}
          {formSuccess && (
            <div
              role="status"
              className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#065F46] flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-[#065F46] shrink-0" />
              <span>{formSuccess}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div>
              {isDraftDirty && (
                <button
                  type="button"
                  onClick={handleRevertDraft}
                  disabled={savingForm}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A]/70 border border-[#FDE68A] rounded-lg transition-colors disabled:opacity-50"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                  Batalkan
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleClearFormInputs}
                disabled={savingForm || !hasAnyDraftInput}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#8C877D] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:bg-[#F4F0EA] disabled:text-[#475569] disabled:border-[#D6D3CD] disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Kosongkan Input
              </button>
              <button
                type="submit"
                disabled={savingForm || !selectedFormStudent}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-lg transition-colors disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {savingForm ? 'Menyimpan...' : 'Simpan Nilai Nahwu'}
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Read-only Student Scores Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Nilai Nahwu (Reguler 1)
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Klik &ldquo;Pilih di Form&rdquo; untuk mengisi atau mengubah nilai UTS, UAS, Tugas, dan 4x Kuis siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <select
              aria-label="Filter Status Nilai Nahwu"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
            >
              <option value="all">Semua Siswa</option>
              <option value="has_score">Sudah Ada Nilai</option>
              <option value="complete">Lengkap (Semua Komponen)</option>
              <option value="incomplete">Belum Lengkap</option>
            </select>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Cari siswa di daftar nilai Nahwu"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari siswa..."
                className="w-full min-h-[40px] pl-9 pr-10 py-2 text-base sm:text-xs text-[#0F172A] placeholder:text-[#475569] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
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
              disabled={filteredTableStudents.length === 0}
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] xl:hidden">
          Geser tabel ke kanan untuk melihat seluruh kolom nilai →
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
                <th className="py-3 px-2.5 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UTS (30)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UAS (40)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Tugas (10)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K1 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K2 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K3 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K4 (5)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Kuis (20)</th>
                <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Nilai Akhir</th>
                <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DE] text-xs">
              {filteredTableStudents.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-10 text-center text-[#475569]">
                    <div className="space-y-2">
                      <div>Tidak ada siswa yang sesuai dengan filter.</div>
                      {(searchQuery || statusFilter !== 'all') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('all');
                          }}
                          className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] hover:bg-[#FDE68A]/70 rounded-lg transition-colors"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTableStudents.map((st, idx) => {
                  const s = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
                  const isFocused = formStudentId === st.id;

                  return (
                    <tr
                      key={st.id}
                      className={
                        isFocused ? 'bg-[#FEF3C7]' : 'group hover:bg-[#FAF8F4]'
                      }
                    >
                      <td
                        className={`py-2.5 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center text-[#475569] tabular-nums sm:sticky sm:left-0 sm:z-10 ${
                          isFocused ? 'bg-[#FEF3C7]' : 'bg-white group-hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td
                        className={`py-2.5 px-3 sm:px-4 min-w-[136px] max-w-[136px] sm:min-w-[200px] sm:max-w-[220px] sticky left-0 z-10 sm:left-[44px] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)] ${
                          isFocused
                            ? 'bg-[#FEF3C7]'
                            : 'bg-white group-hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="font-semibold text-[#0F172A] flex items-center gap-1.5 min-w-0">
                          <span
                            className="truncate sm:whitespace-normal sm:break-words"
                            title={st.name}
                          >
                            {st.name}
                          </span>
                          {isFocused && (
                            <UserCheck className="w-3.5 h-3.5 text-[#92400E] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#475569] truncate sm:whitespace-normal">
                          {st.kelas} · {st.gender} · {st.kota}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-[#0F172A]">
                        {formatNahwuNumber(s.utsScore)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-[#0F172A]">
                        {formatNahwuNumber(s.uasScore)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-[#0F172A]">
                        {formatNahwuNumber(s.tugasScore)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-[#475569]">
                        {formatNahwuNumber(s.quiz1Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-[#475569]">
                        {formatNahwuNumber(s.quiz2Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-[#475569]">
                        {formatNahwuNumber(s.quiz3Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-[#475569]">
                        {formatNahwuNumber(s.quiz4Score)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-semibold text-[#0F172A]">
                        {formatNahwuNumber(s.quizTotal)}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {s.finalScore !== null ? (
                          <span
                            className={`text-sm font-bold ${
                              !s.isComplete
                                ? 'text-[#0F172A]'
                                : s.passed
                                ? 'text-[#065F46]'
                                : 'text-[#991B1B]'
                            }`}
                          >
                            {formatNahwuNumber(s.finalScore)}
                          </span>
                        ) : (
                          <span className="text-[#475569]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        {s.finalScore === null ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                            Kosong
                          </span>
                        ) : !s.isComplete ? (
                          <span
                            title="Menunggu seluruh komponen UTS, UAS, Tugas, dan 4x Kuis terisi"
                            className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD]"
                          >
                            Sementara
                          </span>
                        ) : s.passed ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                            Lulus
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                            Di Bawah KKM
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSelectStudentForForm(st.id, true)}
                          className={`inline-flex items-center justify-center gap-1 min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap border ${
                            isFocused
                              ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                              : 'bg-[#F4F0EA] hover:bg-[#E7E4DE] text-[#0F172A] border-[#D6D3CD]'
                          }`}
                        >
                          {isFocused ? 'Dipilih' : 'Pilih di Form'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Kitab-Cetak Dirty Guard / Clear-All-Scores Confirmation Modal */}
      {pendingGuard && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => {
            if (!savingForm) setPendingGuard(null);
          }}
        >
          <div
            ref={modalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="nahwu-scores-guard-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl text-left outline-none"
          >
            <div
              className={`px-5 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-3 ${
                pendingGuard.kind === 'confirm-clear-save'
                  ? 'bg-[#FEF2F2]'
                  : 'bg-[#FEF3C7]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    pendingGuard.kind === 'confirm-clear-save'
                      ? 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]'
                      : 'bg-white text-[#92400E] border-[#FDE68A]'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="nahwu-scores-guard-title"
                    className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
                  >
                    {pendingGuard.kind === 'confirm-clear-save'
                      ? 'Kosongkan Seluruh Nilai Nahwu?'
                      : 'Perubahan Nilai Belum Disimpan'}
                  </h2>
                  <p className="text-[11px] text-[#475569]">
                    {selectedFormStudent?.name || 'Siswa terpilih'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingGuard(null)}
                disabled={savingForm}
                aria-label="Tutup dialog konfirmasi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-black/5 disabled:opacity-50 shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div
                className={`text-xs rounded-lg px-3.5 py-2.5 leading-relaxed border ${
                  pendingGuard.kind === 'confirm-clear-save'
                    ? 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]'
                    : 'text-[#92400E] bg-[#FEF3C7] border-[#FDE68A]'
                }`}
              >
                {pendingGuard.kind === 'confirm-clear-save' ? (
                  <>
                    <strong>Perhatian:</strong> Seluruh komponen nilai Nahwu (UTS, UAS, Tugas, dan Kuis 1–4) untuk{' '}
                    <strong>{selectedFormStudent?.name}</strong> dikosongkan. Menyimpan ini akan menghapus catatan nilai Nahwu siswa dari database.
                  </>
                ) : (
                  <>
                    <strong>Perhatian:</strong> Perubahan nilai Nahwu untuk{' '}
                    <strong>{selectedFormStudent?.name}</strong> belum disimpan. Jika Anda melanjutkan, perubahan yang belum disimpan akan dibuang.
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingGuard(null)}
                  disabled={savingForm}
                  className="flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#8C877D] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:opacity-50"
                >
                  Kembali ke Form
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmGuardAction()}
                  disabled={savingForm}
                  className={`flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-white rounded-lg transition-colors disabled:opacity-50 ${
                    pendingGuard.kind === 'confirm-clear-save'
                      ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                      : 'bg-[#B45309] hover:bg-[#92400E]'
                  }`}
                >
                  {pendingGuard.kind === 'confirm-clear-save'
                    ? savingForm
                      ? 'Menyimpan...'
                      : 'Ya, Kosongkan Nilai'
                    : 'Buang & Lanjutkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <SuccessToast
        title="Ekspor CSV Berhasil"
        message={csvToast}
        onClose={() => setCsvToast(null)}
      />
    </div>
  );
};
