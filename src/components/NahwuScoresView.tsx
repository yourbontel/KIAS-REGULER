import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Download,
  RotateCcw,
  Save,
  Search,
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

interface NahwuScoresViewProps {
  students: Student[];
  nahwuScoresMap: Record<string, NahwuScoreRecord>;
  selectedGender?: 'Semua' | StudentGender;
  onSaveNahwuScores: (entries: NahwuScoreInputEntry[]) => Promise<string | null>;
}

type StatusFilter = 'all' | 'has_score' | 'complete' | 'incomplete';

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
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) return { valid: true, value: null };
  const num = Number(trimmed);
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

  const isDraftDirty = useMemo(() => {
    if (!formStudentId) return false;
    return !draftsEqual(draft, recordToDraft(nahwuScoresMap[formStudentId]));
  }, [formStudentId, draft, nahwuScoresMap]);

  const handleSelectStudentForForm = (studentId: string, scrollToForm = false) => {
    if (studentId !== formStudentId && isDraftDirty) {
      if (!window.confirm('Perubahan nilai di form belum disimpan. Ganti siswa?')) {
        return;
      }
    }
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

  const selectedFormStudent = useMemo(
    () => students.find((s) => s.id === formStudentId) || null,
    [students, formStudentId]
  );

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

    return { uts, uas, tugas, quiz1, quiz2, quiz3, quiz4, summary, allValid };
  }, [draft]);

  const updateDraftField = (key: keyof FormDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setFormError(null);
    setFormSuccess(null);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFormStudent) return;
    setFormError(null);
    setFormSuccess(null);

    if (!parsedDraft.allValid) {
      setFormError(
        'Periksa rentang nilai: UTS (0–30), UAS (0–40), Tugas (0–10), Kuis 1–4 (masing-masing 0–5).'
      );
      return;
    }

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
      `Nilai Nahwu Reguler 1 untuk ${selectedFormStudent.name} berhasil disimpan.`
    );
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
  };

  return (
    <div className="space-y-6">
      {/* Grading Formula Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              <Calculator className="w-3.5 h-3.5" />
              Bagian Nahwu · Kelas Reguler 1
            </div>
            <h2 className="text-base font-bold text-slate-900 pt-1">
              Input Manual Nilai Nahwu Reguler 1
            </h2>
            <p className="text-xs text-slate-500">
              Nilai akhir dihitung langsung dari skala poin tiap komponen: <strong>UTS (maks 30) + UAS (maks 40) + Tugas (maks 10) + 4x Kuis (masing-masing maks 5 = 20)</strong>. Total maksimal 100 poin (KKM {PASSING_SCORE}).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-sky-50/70 border border-sky-200 text-center">
              <div className="text-[11px] text-sky-800">UTS (30%)</div>
              <div className="text-sm font-bold text-sky-950 tabular-nums">0 – 30</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-center">
              <div className="text-[11px] text-emerald-800">UAS (40%)</div>
              <div className="text-sm font-bold text-emerald-950 tabular-nums">0 – 40</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-violet-50/80 border border-violet-200 text-center">
              <div className="text-[11px] text-violet-800">Tugas (10%)</div>
              <div className="text-sm font-bold text-violet-950 tabular-nums">0 – 10</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-center">
              <div className="text-[11px] text-amber-800">4x Kuis (20%)</div>
              <div className="text-sm font-bold text-amber-950 tabular-nums">4 × 0–5</div>
            </div>
          </div>
        </div>
      </div>

      {/* Single-Student Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmitForm}
        className="bg-white border border-slate-200 rounded-xl overflow-hidden scroll-mt-24"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Form Input Nilai Nahwu Reguler 1
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih siswa Reguler 1 atau klik langsung pada tabel di bawah untuk mengisi UTS, UAS, Tugas, dan 4x Kuis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 tabular-nums">
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200">
              Terisi Sebagian/Penuh: <strong>{classStats.withAny}/{classStats.total}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
              Lengkap: <strong>{classStats.completeCount}/{classStats.total}</strong>
            </span>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Class + Gender + Student search & selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-2">
              <div className="block text-xs font-semibold text-slate-700 mb-1.5">
                Mata Pelajaran
              </div>
              <div className="w-full px-3 py-2.5 text-xs font-semibold text-amber-900 bg-amber-50/80 border border-amber-200 rounded-lg whitespace-nowrap">
                Nahwu · Reg. 1
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="nahwu-form-gender-filter"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kelompok
              </label>
              <select
                id="nahwu-form-gender-filter"
                value={genderFilter}
                onChange={(e) =>
                  setGenderFilter(e.target.value as 'Semua' | StudentGender)
                }
                className="w-full px-3 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-amber-600"
              >
                <option value="Semua">Ikhwan &amp; Akhwat</option>
                <option value="Ikhwan">Ikhwan</option>
                <option value="Akhwat">Akhwat</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="nahwu-form-student-search"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Cari Siswa
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="nahwu-form-student-search"
                  type="text"
                  value={formStudentSearch}
                  onChange={(e) => setFormStudentSearch(e.target.value)}
                  placeholder="Ketik nama atau kota..."
                  className="w-full pl-8 pr-8 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-amber-600"
                />
                {formStudentSearch && (
                  <button
                    type="button"
                    onClick={() => setFormStudentSearch('')}
                    aria-label="Hapus pencarian siswa"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="nahwu-form-student-select"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Pilih Siswa
                </label>
                {formStudentSearch.trim() && (
                  <span className="text-[11px] font-medium text-amber-700 tabular-nums">
                    {formFilteredStudents.length} cocok
                  </span>
                )}
              </div>
              <select
                id="nahwu-form-student-select"
                value={formStudentId}
                onChange={(e) => handleSelectStudentForForm(e.target.value)}
                disabled={formFilteredStudents.length === 0}
                className="w-full px-3 py-2.5 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-amber-600 disabled:opacity-50"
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
            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-xs text-slate-500">
              Tidak ada siswa yang sesuai dengan kata kunci pencarian. Ubah atau hapus teks pencarian untuk memilih siswa.
            </div>
          )}

          {/* Score Inputs */}
          {selectedFormStudent && (
            <div className="space-y-4">
              {/* Row 1: UTS, UAS, Tugas, Total Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <label
                    htmlFor="nahwu-input-uts"
                    className="block text-[11px] font-semibold text-slate-700 mb-1.5"
                  >
                    UTS — Skala 0–{NAHWU_SCORE_LIMITS.UTS} (30%)
                  </label>
                  <input
                    id="nahwu-input-uts"
                    type="number"
                    min={0}
                    max={NAHWU_SCORE_LIMITS.UTS}
                    step="0.01"
                    value={draft.uts}
                    onChange={(e) => updateDraftField('uts', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.UTS}`}
                    className={`w-full px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border focus:outline-none ${
                      parsedDraft.uts.valid
                        ? 'border-slate-300 bg-[#F8FAFC] focus:bg-white focus:border-amber-600'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                    }`}
                  />
                  <div className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {!parsedDraft.uts.valid ? (
                      <span className="text-rose-600 font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.UTS}
                      </span>
                    ) : parsedDraft.summary.utsScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.utsScore)} / ${NAHWU_SCORE_LIMITS.UTS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <label
                    htmlFor="nahwu-input-uas"
                    className="block text-[11px] font-semibold text-slate-700 mb-1.5"
                  >
                    UAS — Skala 0–{NAHWU_SCORE_LIMITS.UAS} (40%)
                  </label>
                  <input
                    id="nahwu-input-uas"
                    type="number"
                    min={0}
                    max={NAHWU_SCORE_LIMITS.UAS}
                    step="0.01"
                    value={draft.uas}
                    onChange={(e) => updateDraftField('uas', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.UAS}`}
                    className={`w-full px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border focus:outline-none ${
                      parsedDraft.uas.valid
                        ? 'border-slate-300 bg-[#F8FAFC] focus:bg-white focus:border-amber-600'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                    }`}
                  />
                  <div className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {!parsedDraft.uas.valid ? (
                      <span className="text-rose-600 font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.UAS}
                      </span>
                    ) : parsedDraft.summary.uasScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.uasScore)} / ${NAHWU_SCORE_LIMITS.UAS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white border border-slate-200">
                  <label
                    htmlFor="nahwu-input-tugas"
                    className="block text-[11px] font-semibold text-slate-700 mb-1.5"
                  >
                    Tugas — Skala 0–{NAHWU_SCORE_LIMITS.TUGAS} (10%)
                  </label>
                  <input
                    id="nahwu-input-tugas"
                    type="number"
                    min={0}
                    max={NAHWU_SCORE_LIMITS.TUGAS}
                    step="0.01"
                    value={draft.tugas}
                    onChange={(e) => updateDraftField('tugas', e.target.value)}
                    placeholder={`0 - ${NAHWU_SCORE_LIMITS.TUGAS}`}
                    className={`w-full px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border focus:outline-none ${
                      parsedDraft.tugas.valid
                        ? 'border-slate-300 bg-[#F8FAFC] focus:bg-white focus:border-amber-600'
                        : 'border-rose-400 bg-rose-50 text-rose-900'
                    }`}
                  />
                  <div className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                    {!parsedDraft.tugas.valid ? (
                      <span className="text-rose-600 font-medium">
                        Rentang valid: 0–{NAHWU_SCORE_LIMITS.TUGAS}
                      </span>
                    ) : parsedDraft.summary.tugasScore !== null ? (
                      `Poin: ${formatNahwuNumber(parsedDraft.summary.tugasScore)} / ${NAHWU_SCORE_LIMITS.TUGAS}`
                    ) : (
                      'Kosongkan jika belum ada'
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-amber-950">
                        Nilai Akhir
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          parsedDraft.summary.finalScore === null
                            ? 'bg-slate-200 text-slate-600'
                            : !parsedDraft.summary.isComplete
                            ? 'bg-sky-100 text-sky-800'
                            : parsedDraft.summary.passed
                            ? 'bg-emerald-700 text-white'
                            : 'bg-amber-100 text-amber-800'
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
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {formatNahwuNumber(parsedDraft.summary.finalScore)}
                      <span className="text-xs font-medium text-slate-500 ml-1">
                        / 100
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-amber-950/80 mt-2 tabular-nums">
                    Total Kuis: {formatNahwuNumber(parsedDraft.summary.quizTotal)} / 20 ({parsedDraft.summary.quizFilledCount}/4)
                  </div>
                </div>
              </div>

              {/* Row 2: 4x Kuis (masing-masing 0–5 poin) */}
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Komponen Kuis (20% · 4x Kuis @ Maks {NAHWU_SCORE_LIMITS.QUIZ_EACH} Poin)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Isi nilai masing-masing kuis dalam skala 0 sampai 5 poin. Total keempat kuis bernilai maksimal 20 poin.
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 tabular-nums">
                    Total Kuis:{' '}
                    <span className="text-amber-700">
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
                      className="bg-white p-3 rounded-lg border border-slate-200"
                    >
                      <label
                        htmlFor={`nahwu-input-${item.key}`}
                        className="block text-[11px] font-semibold text-slate-700 mb-1"
                      >
                        {item.label} (0–5 poin)
                      </label>
                      <input
                        id={`nahwu-input-${item.key}`}
                        type="number"
                        min={0}
                        max={NAHWU_SCORE_LIMITS.QUIZ_EACH}
                        step="0.01"
                        value={draft[item.key]}
                        onChange={(e) => updateDraftField(item.key, e.target.value)}
                        placeholder="0 - 5"
                        className={`w-full px-2.5 py-1.5 text-sm font-semibold tabular-nums rounded-md border focus:outline-none ${
                          item.parsed.valid
                            ? 'border-slate-300 bg-[#F8FAFC] focus:bg-white focus:border-amber-600'
                            : 'border-rose-400 bg-rose-50 text-rose-900'
                        }`}
                      />
                      {!item.parsed.valid && (
                        <div className="text-[10px] text-rose-600 font-medium mt-1">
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
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              {formError}
            </div>
          )}
          {formSuccess && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{formSuccess}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClearFormInputs}
              disabled={savingForm || !hasAnyDraftInput}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Kosongkan Input
            </button>
            <button
              type="submit"
              disabled={savingForm || !selectedFormStudent}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingForm ? 'Menyimpan...' : 'Simpan Nilai Nahwu'}
            </button>
          </div>
        </div>
      </form>

      {/* Read-only Student Scores Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Daftar Nilai Nahwu (Reguler 1)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik &ldquo;Pilih di Form&rdquo; untuk mengisi atau mengubah nilai UTS, UAS, Tugas, dan 4x Kuis siswa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Status Nilai Nahwu"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
            >
              <option value="all">Semua Siswa</option>
              <option value="has_score">Sudah Ada Nilai</option>
              <option value="complete">Lengkap (Semua Komponen)</option>
              <option value="incomplete">Belum Lengkap</option>
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Cari siswa di daftar nilai Nahwu"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari siswa..."
                className="pl-8 pr-7 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg w-44"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                <th className="py-3 px-4 w-10 tabular-nums">No</th>
                <th className="py-3 px-4 min-w-[200px] sticky left-0 z-10 bg-[#F8FAFC]">
                  Nama Siswa
                </th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">UTS (30)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">UAS (40)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">Tugas (10)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">K1 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">K2 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">K3 (5)</th>
                <th className="py-3 px-2 text-center whitespace-nowrap">K4 (5)</th>
                <th className="py-3 px-2.5 text-center whitespace-nowrap">Kuis (20)</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Nilai Akhir</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">Status</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {filteredTableStudents.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-10 text-center text-slate-500">
                    Tidak ada siswa yang sesuai dengan filter.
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
                        isFocused ? 'bg-amber-50/50' : 'group hover:bg-slate-50/80'
                      }
                    >
                      <td className="py-2.5 px-4 text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td
                        className={`py-2.5 px-4 sticky left-0 z-10 ${
                          isFocused
                            ? 'bg-amber-50/90'
                            : 'bg-white group-hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{st.name}</span>
                          {isFocused && (
                            <UserCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {st.kelas} · {st.gender} · {st.kota}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-slate-800">
                        {formatNahwuNumber(s.utsScore)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-slate-800">
                        {formatNahwuNumber(s.uasScore)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-medium text-slate-800">
                        {formatNahwuNumber(s.tugasScore)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-slate-600">
                        {formatNahwuNumber(s.quiz1Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-slate-600">
                        {formatNahwuNumber(s.quiz2Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-slate-600">
                        {formatNahwuNumber(s.quiz3Score)}
                      </td>
                      <td className="py-2.5 px-2 text-center tabular-nums text-slate-600">
                        {formatNahwuNumber(s.quiz4Score)}
                      </td>
                      <td className="py-2.5 px-2.5 text-center tabular-nums font-semibold text-slate-900">
                        {formatNahwuNumber(s.quizTotal)}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {s.finalScore !== null ? (
                          <span
                            className={`text-sm font-bold ${
                              !s.isComplete
                                ? 'text-slate-700'
                                : s.passed
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {formatNahwuNumber(s.finalScore)}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        {s.finalScore === null ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                            Kosong
                          </span>
                        ) : !s.isComplete ? (
                          <span
                            title="Menunggu seluruh komponen UTS, UAS, Tugas, dan 4x Kuis terisi"
                            className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200"
                          >
                            Sementara
                          </span>
                        ) : s.passed ? (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Lulus
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            Di Bawah KKM
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleSelectStudentForForm(st.id, true)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            isFocused
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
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
    </div>
  );
};
