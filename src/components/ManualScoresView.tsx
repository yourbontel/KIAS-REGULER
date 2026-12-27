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
  ManualScoreRecord,
  PASSING_SCORE,
  QuizAttempt,
  Student,
  StudentGender,
} from '../data/students';
import {
  GRADE_WEIGHTS,
  computeFinalGradeSummary,
  computeStudentWebAverage,
  formatGradeNumber,
} from '../utils/finalGrades';
import { type ExamAccessConfig } from '../utils/examAccess';
import { downloadCsv } from '../utils/csv';
import type { ManualScoreInputEntry } from '../utils/studentData';

interface ManualScoresViewProps {
  students: Student[];
  attempts: QuizAttempt[];
  manualScoresMap: Record<string, ManualScoreRecord>;
  examAccess?: ExamAccessConfig;
  selectedGender?: 'Semua' | StudentGender;
  onSaveManualScores: (entries: ManualScoreInputEntry[]) => Promise<string | null>;
}

type StatusFilter = 'all' | 'has_manual' | 'complete' | 'incomplete';

function toInputString(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '';
  return String(val);
}

function parseOptionalScoreInput(raw: string): {
  valid: boolean;
  value: number | null;
} {
  const trimmed = raw.trim().replace(',', '.');
  if (!trimmed) return { valid: true, value: null };
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    return { valid: false, value: null };
  }
  return { valid: true, value: Math.round(num * 100) / 100 };
}

export const ManualScoresView: React.FC<ManualScoresViewProps> = ({
  students,
  attempts,
  manualScoresMap,
  examAccess,
  selectedGender,
  onSaveManualScores,
}) => {
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>(
    selectedGender ?? 'Semua'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  // Single-student quick form state
  const formRef = useRef<HTMLFormElement>(null);
  const [formStudentSearch, setFormStudentSearch] = useState<string>('');
  const [formStudentId, setFormStudentId] = useState<string>('');
  const [formUts, setFormUts] = useState<string>('');
  const [formUas, setFormUas] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState(false);

  // Sync with parent cohort selector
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

  // Ensure formStudentId stays valid inside active gender/search filter
  useEffect(() => {
    if (formFilteredStudents.length === 0) {
      setFormStudentId('');
      setFormUts('');
      setFormUas('');
      return;
    }
    if (!formFilteredStudents.some((s) => s.id === formStudentId)) {
      const firstId = formFilteredStudents[0].id;
      setFormStudentId(firstId);
      const rec = manualScoresMap[firstId];
      setFormUts(toInputString(rec?.utsScore));
      setFormUas(toInputString(rec?.uasScore));
      setFormError(null);
      setFormSuccess(null);
    }
  }, [formFilteredStudents, formStudentId, manualScoresMap]);

  // Group attempts per student once
  const attemptsByStudent = useMemo(() => {
    const map: Record<string, QuizAttempt[]> = {};
    attempts.forEach((a) => {
      if (!map[a.studentId]) map[a.studentId] = [];
      map[a.studentId].push(a);
    });
    return map;
  }, [attempts]);

  const webAvgByStudent = useMemo(() => {
    const map: Record<string, number | null> = {};
    classStudents.forEach((st) => {
      map[st.id] = computeStudentWebAverage(
        st,
        attemptsByStudent[st.id] || [],
        examAccess
      );
    });
    return map;
  }, [classStudents, attemptsByStudent, examAccess]);

  const isFormDirty = useMemo(() => {
    if (!formStudentId) return false;
    const saved = manualScoresMap[formStudentId];
    return (
      formUts !== toInputString(saved?.utsScore) ||
      formUas !== toInputString(saved?.uasScore)
    );
  }, [formStudentId, formUts, formUas, manualScoresMap]);

  const handleSelectStudentForForm = (studentId: string, scrollToForm = false) => {
    if (studentId !== formStudentId && isFormDirty) {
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
    const saved = manualScoresMap[studentId];
    setFormUts(toInputString(saved?.utsScore));
    setFormUas(toInputString(saved?.uasScore));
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

  const formParsed = useMemo(() => {
    const uts = parseOptionalScoreInput(formUts);
    const uas = parseOptionalScoreInput(formUas);
    const webScore = selectedFormStudent
      ? webAvgByStudent[selectedFormStudent.id] ?? null
      : null;
    const summary = computeFinalGradeSummary(webScore, {
      utsScore: uts.valid ? uts.value : null,
      uasScore: uas.valid ? uas.value : null,
    });
    return { uts, uas, summary };
  }, [formUts, formUas, selectedFormStudent, webAvgByStudent]);

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFormStudent) return;
    setFormError(null);
    setFormSuccess(null);

    if (!formParsed.uts.valid || !formParsed.uas.valid) {
      setFormError('Nilai UTS dan UAS harus berupa angka antara 0 sampai 100.');
      return;
    }

    setSavingForm(true);
    const error = await onSaveManualScores([
      {
        studentId: selectedFormStudent.id,
        utsScore: formParsed.uts.value,
        uasScore: formParsed.uas.value,
      },
    ]);
    setSavingForm(false);

    if (error) {
      setFormError(error);
      return;
    }

    setFormSuccess(
      `Nilai UTS & UAS untuk ${selectedFormStudent.name} berhasil disimpan.`
    );
  };

  const handleClearFormInputs = () => {
    setFormUts('');
    setFormUas('');
    setFormError(null);
    setFormSuccess(null);
  };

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
      const saved = manualScoresMap[st.id];
      const webAvg = webAvgByStudent[st.id] ?? null;
      const summary = computeFinalGradeSummary(webAvg, saved);
      if (statusFilter === 'has_manual') {
        return summary.utsScore !== null || summary.uasScore !== null;
      }
      if (statusFilter === 'complete') {
        return summary.isComplete;
      }
      if (statusFilter === 'incomplete') {
        return !summary.isComplete;
      }
      return true;
    });
  }, [classStudents, searchQuery, statusFilter, manualScoresMap, webAvgByStudent]);

  const classStats = useMemo(() => {
    let withUts = 0;
    let withUas = 0;
    let completeCount = 0;
    classStudents.forEach((st) => {
      const saved = manualScoresMap[st.id];
      if (saved?.utsScore !== null && saved?.utsScore !== undefined) withUts += 1;
      if (saved?.uasScore !== null && saved?.uasScore !== undefined) withUas += 1;
      const summary = computeFinalGradeSummary(
        webAvgByStudent[st.id] ?? null,
        saved
      );
      if (summary.isComplete) completeCount += 1;
    });
    return {
      total: classStudents.length,
      withUts,
      withUas,
      completeCount,
    };
  }, [classStudents, manualScoresMap, webAvgByStudent]);

  const handleExportCSV = () => {
    const headers = [
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'Semester',
      'Ujian Web (50%)',
      'Nilai UTS Sem. 1 (10%)',
      'Nilai UAS Sem. 1 (40%)',
      'Nilai Akhir Sem. 1',
      'Status Kelengkapan',
      'Status KKM',
    ];
    const rows = filteredTableStudents.map((st) => {
      const webScore = webAvgByStudent[st.id] ?? null;
      const summary = computeFinalGradeSummary(webScore, manualScoresMap[st.id]);
      const statusKkm = !summary.isComplete
        ? 'Belum Lengkap'
        : summary.passed
        ? 'Lulus'
        : 'Di Bawah KKM';
      return [
        st.name,
        st.kelas,
        st.gender,
        'Semester 1',
        summary.webScore ?? '-',
        summary.utsScore ?? '-',
        summary.uasScore ?? '-',
        summary.finalScore !== null ? formatGradeNumber(summary.finalScore) : '-',
        summary.isComplete ? 'Lengkap' : 'Sementara',
        statusKkm,
      ];
    });
    downloadCsv('Nilai_Semester_1_Reguler_1.csv', headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Grading Formula Banner */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
              <Calculator className="w-3.5 h-3.5" />
              Semester 1 · Kelas Reguler 1
            </div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A] pt-1">
              Input Manual Nilai UTS &amp; UAS Semester 1 (Reguler 1)
            </h2>
            <p className="text-xs text-[#475569]">
              Nilai UTS dan UAS Semester 1 Reguler 1 tidak diambil dari ujian website, melainkan diinput langsung oleh Admin. Komposisi nilai akhir: <strong className="text-[#0F172A]">50% Ujian Web + 10% UTS + 40% UAS</strong> (KKM {PASSING_SCORE}).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">Ujian Website</div>
              <div className="text-base font-bold text-[#0F172A] tabular-nums">50%</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">UTS Sem. 1</div>
              <div className="text-base font-bold text-[#0F172A] tabular-nums">10%</div>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-center">
              <div className="text-[11px] text-[#065F46]">UAS Sem. 1</div>
              <div className="text-base font-bold text-[#065F46] tabular-nums">40%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Single-Student Form */}
      <form
        ref={formRef}
        onSubmit={handleSubmitForm}
        className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden scroll-mt-24"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3 bg-[#F4F0EA]">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              Form Input Nilai UTS &amp; UAS Semester 1 (Reguler 1)
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Pilih siswa Reguler 1 atau klik langsung tombol &ldquo;Pilih di Form&rdquo; pada tabel di bawah.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums">
            <span className="px-2.5 py-1 rounded bg-white border border-[#D6D3CD]">
              UTS Terisi: <strong className="text-[#0F172A]">{classStats.withUts}/{classStats.total}</strong>
            </span>
            <span className="px-2.5 py-1 rounded bg-white border border-[#D6D3CD]">
              UAS Terisi: <strong className="text-[#0F172A]">{classStats.withUas}/{classStats.total}</strong>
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
                Kelas &amp; Periode
              </div>
              <div className="w-full min-h-[44px] flex items-center px-3 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg whitespace-nowrap">
                Reguler 1 · Sem. 1
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="form-gender-filter"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Kelompok
              </label>
              <select
                id="form-gender-filter"
                value={genderFilter}
                onChange={(e) =>
                  setGenderFilter(e.target.value as 'Semua' | StudentGender)
                }
                className="w-full min-h-[44px] px-3 py-2 text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
              >
                <option value="Semua">Ikhwan &amp; Akhwat</option>
                <option value="Ikhwan">Ikhwan</option>
                <option value="Akhwat">Akhwat</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="form-student-search"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Cari Siswa
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="form-student-search"
                  type="text"
                  value={formStudentSearch}
                  onChange={(e) => setFormStudentSearch(e.target.value)}
                  placeholder="Ketik nama atau kota..."
                  className="w-full min-h-[44px] pl-9 pr-10 py-2 text-xs text-[#0F172A] placeholder:text-[#64748B] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                />
                {formStudentSearch && (
                  <button
                    type="button"
                    onClick={() => setFormStudentSearch('')}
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
                  htmlFor="form-student-select"
                  className="block text-xs font-semibold text-[#0F172A]"
                >
                  Pilih Siswa
                </label>
                {formStudentSearch.trim() && (
                  <span className="text-[11px] font-medium text-[#065F46] tabular-nums">
                    {formFilteredStudents.length} cocok
                  </span>
                )}
              </div>
              <select
                id="form-student-select"
                value={formStudentId}
                onChange={(e) => handleSelectStudentForForm(e.target.value)}
                disabled={formFilteredStudents.length === 0}
                className="w-full min-h-[44px] px-3 py-2 text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] disabled:opacity-50"
              >
                {formFilteredStudents.length === 0 ? (
                  <option value="">
                    {formStudentSearch.trim()
                      ? `Tidak ada siswa cocok dengan "${formStudentSearch.trim()}"`
                      : 'Tidak ada siswa pada filter ini'}
                  </option>
                ) : (
                  formFilteredStudents.map((st) => {
                    const rec = manualScoresMap[st.id];
                    const hasAny =
                      (rec?.utsScore !== null && rec?.utsScore !== undefined) ||
                      (rec?.uasScore !== null && rec?.uasScore !== undefined);
                    return (
                      <option key={st.id} value={st.id}>
                        {st.name} ({st.gender} · {st.kota})
                        {hasAny
                          ? ` — UTS: ${rec?.utsScore ?? '-'}, UAS: ${rec?.uasScore ?? '-'}`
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

          {/* Score Inputs + Live Weighted Preview */}
          {selectedFormStudent && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
              <div className="p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-[#475569]">
                    Ujian Website (50%)
                  </div>
                  <div className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                    {formParsed.summary.webScore !== null
                      ? formParsed.summary.webScore
                      : '—'}
                  </div>
                </div>
                <div className="text-[11px] text-[#475569] mt-2 tabular-nums">
                  {formParsed.summary.webWeighted !== null
                    ? `Kontribusi: ${formatGradeNumber(formParsed.summary.webWeighted)} poin`
                    : 'Belum ada Bab selesai'}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#D6D3CD]">
                <label
                  htmlFor="input-uts-score"
                  className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                >
                  Nilai UTS (Bobot {GRADE_WEIGHTS.UTS * 100}%)
                </label>
                <input
                  id="input-uts-score"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.01"
                  value={formUts}
                  onChange={(e) => {
                    setFormUts(e.target.value);
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                  placeholder="0 - 100"
                  className={`w-full min-h-[44px] px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    formParsed.uts.valid
                      ? 'border-[#D6D3CD] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus-visible:outline-[#065F46]'
                      : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                  }`}
                />
                <div className="text-[11px] text-[#475569] mt-1.5 tabular-nums">
                  {!formParsed.uts.valid ? (
                    <span className="text-[#991B1B] font-medium">Rentang valid: 0–100</span>
                  ) : formParsed.summary.utsWeighted !== null ? (
                    `Kontribusi: ${formatGradeNumber(formParsed.summary.utsWeighted)} poin`
                  ) : (
                    'Kosongkan jika belum ada'
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#D6D3CD]">
                <label
                  htmlFor="input-uas-score"
                  className="block text-[11px] font-semibold text-[#0F172A] mb-1.5"
                >
                  Nilai UAS (Bobot {GRADE_WEIGHTS.UAS * 100}%)
                </label>
                <input
                  id="input-uas-score"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="0.01"
                  value={formUas}
                  onChange={(e) => {
                    setFormUas(e.target.value);
                    setFormError(null);
                    setFormSuccess(null);
                  }}
                  placeholder="0 - 100"
                  className={`w-full min-h-[44px] px-3 py-2 text-sm font-semibold tabular-nums rounded-lg border focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    formParsed.uas.valid
                      ? 'border-[#D6D3CD] bg-[#FAF8F4] text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus-visible:outline-[#065F46]'
                      : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] focus-visible:outline-[#991B1B]'
                  }`}
                />
                <div className="text-[11px] text-[#475569] mt-1.5 tabular-nums">
                  {!formParsed.uas.valid ? (
                    <span className="text-[#991B1B] font-medium">Rentang valid: 0–100</span>
                  ) : formParsed.summary.uasWeighted !== null ? (
                    `Kontribusi: ${formatGradeNumber(formParsed.summary.uasWeighted)} poin`
                  ) : (
                    'Kosongkan jika belum ada'
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#065F46]">
                      Nilai Akhir
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded border ${
                        formParsed.summary.finalScore === null
                          ? 'bg-white text-[#475569] border-[#D6D3CD]'
                          : !formParsed.summary.isComplete
                          ? 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
                          : formParsed.summary.passed
                          ? 'bg-[#065F46] text-white border-[#065F46]'
                          : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                      }`}
                    >
                      {formParsed.summary.finalScore === null
                        ? 'Kosong'
                        : !formParsed.summary.isComplete
                        ? 'Sementara'
                        : formParsed.summary.passed
                        ? 'Lulus'
                        : 'Di Bawah KKM'}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
                    {formatGradeNumber(formParsed.summary.finalScore)}
                  </div>
                </div>
                <div className="text-[11px] text-[#065F46] mt-2">
                  50% Web + 10% UTS + 40% UAS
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

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleClearFormInputs}
              disabled={savingForm || (!formUts && !formUas)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Kosongkan Input
            </button>
            <button
              type="submit"
              disabled={savingForm || !selectedFormStudent}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {savingForm ? 'Menyimpan...' : 'Simpan Nilai UTS & UAS'}
            </button>
          </div>
        </div>
      </form>

      {/* Read-only Student Scores Table (editing only via Form above) */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Daftar Nilai UTS &amp; UAS (Reguler 1 · Semester 1)
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              Tabel ini bersifat lihat saja. Pengisian atau perubahan nilai UTS &amp; UAS hanya dilakukan melalui Form Input di atas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <select
              aria-label="Filter Status Nilai UTS UAS"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="min-h-[40px] px-3 py-2 text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
            >
              <option value="all">Semua Siswa</option>
              <option value="has_manual">Sudah Ada UTS / UAS</option>
              <option value="complete">Lengkap (Web + UTS + UAS)</option>
              <option value="incomplete">Belum Lengkap</option>
            </select>

            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Cari siswa di daftar nilai"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari siswa..."
                className="w-full min-h-[40px] pl-9 pr-10 py-2 text-xs text-[#0F172A] placeholder:text-[#64748B] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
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
              onClick={handleExportCSV}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Unduh CSV
            </button>
          </div>
        </div>

        <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] md:hidden">
          Geser tabel ke kanan untuk melihat seluruh kolom nilai →
        </div>
        <div className="overflow-auto max-h-[72vh]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                <th className="py-3 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center tabular-nums sticky top-0 z-20 sm:left-0 sm:z-30 bg-[#F4F0EA]">
                  No
                </th>
                <th className="py-3 px-4 min-w-[168px] sm:min-w-[200px] sticky top-0 z-20 sm:left-[44px] sm:z-30 bg-[#F4F0EA] sm:border-r sm:border-[#D6D3CD] sm:shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                  Nama Siswa
                </th>
                <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                  Ujian Web (50%)
                </th>
                <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                  UTS (10%)
                </th>
                <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                  UAS (40%)
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                  Nilai Akhir
                </th>
                <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">
                  Status
                </th>
                <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DE] text-xs">
              {filteredTableStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#475569]">
                    <div className="space-y-2">
                      <div>Tidak ada siswa yang sesuai dengan filter.</div>
                      {(searchQuery || statusFilter !== 'all') && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setStatusFilter('all');
                          }}
                          className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] hover:bg-[#A7F3D0]/50 rounded-lg transition-colors"
                        >
                          Reset Filter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTableStudents.map((st, idx) => {
                  const webScore = webAvgByStudent[st.id] ?? null;
                  const summary = computeFinalGradeSummary(
                    webScore,
                    manualScoresMap[st.id]
                  );
                  const isFocused = formStudentId === st.id;

                  return (
                    <tr
                      key={st.id}
                      className={
                        isFocused ? 'bg-[#ECFDF5]' : 'group hover:bg-[#FAF8F4]'
                      }
                    >
                      <td
                        className={`py-2.5 px-2.5 w-11 min-w-[44px] max-w-[44px] text-center text-[#64748B] tabular-nums sm:sticky sm:left-0 sm:z-10 ${
                          isFocused ? 'bg-[#ECFDF5]' : 'bg-white group-hover:bg-[#FAF8F4]'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td
                        className={`py-2.5 px-4 sm:sticky sm:left-[44px] sm:z-10 sm:border-r sm:border-[#E7E4DE] sm:shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)] ${
                          isFocused
                            ? 'bg-[#ECFDF5]'
                            : 'bg-white group-hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="font-semibold text-[#0F172A] flex items-center gap-1.5">
                          <span>{st.name}</span>
                          {isFocused && (
                            <UserCheck className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          {st.kelas} · {st.gender} · {st.kota}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-center tabular-nums">
                        {webScore !== null ? (
                          <div>
                            <span className="font-semibold text-[#0F172A]">
                              {webScore}
                            </span>
                            <div className="text-[11px] text-[#475569]">
                              +{formatGradeNumber(summary.webWeighted)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-center tabular-nums">
                        {summary.utsScore !== null ? (
                          <div>
                            <span className="font-semibold text-[#0F172A]">
                              {summary.utsScore}
                            </span>
                            <div className="text-[11px] text-[#475569]">
                              +{formatGradeNumber(summary.utsWeighted)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-center tabular-nums">
                        {summary.uasScore !== null ? (
                          <div>
                            <span className="font-semibold text-[#0F172A]">
                              {summary.uasScore}
                            </span>
                            <div className="text-[11px] text-[#475569]">
                              +{formatGradeNumber(summary.uasWeighted)}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right tabular-nums">
                        {summary.finalScore !== null ? (
                          <span
                            className={`text-sm font-bold ${
                              !summary.isComplete
                                ? 'text-[#0F172A]'
                                : summary.passed
                                ? 'text-[#065F46]'
                                : 'text-[#991B1B]'
                            }`}
                          >
                            {formatGradeNumber(summary.finalScore)}
                          </span>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-center whitespace-nowrap">
                        {summary.finalScore === null ? (
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                            Kosong
                          </span>
                        ) : !summary.isComplete ? (
                          <span
                            title="Menunggu komponen Web/UTS/UAS lengkap"
                            className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD]"
                          >
                            Sementara
                          </span>
                        ) : summary.passed ? (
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
                              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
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
    </div>
  );
};
