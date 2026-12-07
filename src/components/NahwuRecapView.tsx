import React, { useMemo, useState } from 'react';
import { Calculator, Clock, Download, Search, X } from 'lucide-react';
import {
  NahwuScoreRecord,
  PASSING_SCORE,
  Student,
  StudentClass,
  StudentGender,
} from '../data/students';
import {
  computeNahwuGradeSummary,
  formatNahwuNumber,
} from '../utils/nahwuGrades';
import { downloadCsv } from '../utils/csv';

interface NahwuRecapViewProps {
  students: Student[];
  nahwuScoresMap: Record<string, NahwuScoreRecord>;
  onOpenInputScores: () => void;
}

export const NahwuRecapView: React.FC<NahwuRecapViewProps> = ({
  students,
  nahwuScoresMap,
  onOpenInputScores,
}) => {
  const [selectedClass, setSelectedClass] = useState<StudentClass>('Reguler 1');
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const realStudents = useMemo(
    () => students.filter((s) => !s.id.startsWith('demo-')),
    [students]
  );

  const r1Cohorts = useMemo(() => {
    return (['Ikhwan', 'Akhwat'] as StudentGender[]).map((gender) => {
      const cohortStudents = realStudents.filter(
        (s) => s.kelas === 'Reguler 1' && s.gender === gender
      );
      const summaries = cohortStudents.map((st) =>
        computeNahwuGradeSummary(nahwuScoresMap[st.id])
      );
      const scored = summaries.filter((s) => s.finalScore !== null);
      const complete = summaries.filter((s) => s.isComplete);
      const passed = summaries.filter((s) => s.passed);
      const avg =
        scored.length > 0
          ? Math.round(
              (scored.reduce((acc, s) => acc + (s.finalScore ?? 0), 0) /
                scored.length) *
                10
            ) / 10
          : null;
      return {
        gender,
        totalStudents: cohortStudents.length,
        scoredCount: scored.length,
        completeCount: complete.length,
        passedCount: passed.length,
        avg,
      };
    });
  }, [realStudents, nahwuScoresMap]);

  const r2Count = useMemo(
    () => realStudents.filter((s) => s.kelas === 'Reguler 2').length,
    [realStudents]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return realStudents.filter((s) => {
      if (s.kelas !== 'Reguler 1') return false;
      if (genderFilter !== 'Semua' && s.gender !== genderFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.kota.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [realStudents, genderFilter, searchQuery]);

  const handleExportCSV = () => {
    const headers = [
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'UTS (30)',
      'UAS (40)',
      'Tugas (10)',
      'Kuis 1 (5)',
      'Kuis 2 (5)',
      'Kuis 3 (5)',
      'Kuis 4 (5)',
      'Total Kuis (20)',
      'Nilai Akhir (100)',
      'Status',
    ];
    const rows = filteredStudents.map((st) => {
      const s = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
      const status =
        s.finalScore === null
          ? 'Kosong'
          : !s.isComplete
          ? 'Sementara'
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
        status,
      ];
    });
    downloadCsv('Rekap_Nilai_Nahwu_Reguler_1.csv', headers, rows);
  };

  return (
    <div className="space-y-8">
      {/* Cohort Summary Cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Ringkasan Nilai Nahwu (Reguler 1 Aktif · Reguler 2 Segera Hadir)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Komposisi Nahwu Reguler 1: UTS (maks 30) + UAS (maks 40) + Tugas (maks 10) + 4x Kuis (masing-masing maks 5 = 20). KKM {PASSING_SCORE}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {r1Cohorts.map((c) => (
            <div
              key={c.gender}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    Reguler 1 · {c.gender}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {c.totalStudents} Siswa
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200">
                    <div className="text-slate-500">Rata-rata Nilai</div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                      {c.avg !== null ? formatNahwuNumber(c.avg) : '—'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200">
                    <div className="text-slate-500">Lengkap / Lulus</div>
                    <div className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                      {c.completeCount} / {c.passedCount}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 tabular-nums">
                Sudah ada komponen nilai: <strong>{c.scoredCount}</strong> dari {c.totalStudents} siswa
              </div>
            </div>
          ))}

          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  <Clock className="w-3 h-3" />
                  Reguler 2 · Segera Hadir
                </span>
                <span className="text-xs text-slate-500 tabular-nums">
                  {r2Count} Siswa
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                Penilaian Bagian Ilmu Nahwu untuk kelas <strong>Reguler 2</strong> belum dibuka dan akan ditambahkan pada tahap berikutnya.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Matrix Section */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {selectedClass === 'Reguler 1'
                ? 'Matriks Nilai Nahwu Reguler 1'
                : 'Penilaian Nahwu Reguler 2'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {selectedClass === 'Reguler 1'
                ? `UTS (30) + UAS (40) + Tugas (10) + 4x Kuis (20) = Maks 100 · KKM ${PASSING_SCORE}.`
                : 'Bagian Nahwu untuk kelas Reguler 2 masih berstatus Segera Hadir.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedClass === 'Reguler 1' && (
              <button
                type="button"
                onClick={onOpenInputScores}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
              >
                <Calculator className="w-3.5 h-3.5" />
                Input Nilai Reg. 1
              </button>
            )}

            <select
              aria-label="Filter Kelas Rekap Nahwu"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value as StudentClass)}
              className="px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
            >
              <option value="Reguler 1">Reguler 1 (Aktif)</option>
              <option value="Reguler 2">Reguler 2 (Segera Hadir)</option>
            </select>

            {selectedClass === 'Reguler 1' && (
              <>
                <select
                  aria-label="Filter Kelompok Rekap Nahwu"
                  value={genderFilter}
                  onChange={(e) =>
                    setGenderFilter(e.target.value as 'Semua' | StudentGender)
                  }
                  className="px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
                >
                  <option value="Semua">Ikhwan &amp; Akhwat</option>
                  <option value="Ikhwan">Ikhwan</option>
                  <option value="Akhwat">Akhwat</option>
                </select>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    aria-label="Cari siswa di rekap Nahwu"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari siswa..."
                    className="pl-8 pr-7 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg w-40 sm:w-48"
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
              </>
            )}
          </div>
        </div>

        {selectedClass === 'Reguler 2' ? (
          <div className="p-10 text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              <Clock className="w-3.5 h-3.5" />
              Reguler 2 · Segera Hadir
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Struktur penilaian Nahwu untuk kelas Reguler 2 belum dibuka. Saat ini fitur rekap, input nilai, dan peringkat Nahwu aktif untuk kelas <strong>Reguler 1</strong>.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                  <th className="py-3 px-4 w-10 tabular-nums">No</th>
                  <th className="py-3 px-4 min-w-[200px] sticky left-0 z-10 bg-[#F8FAFC]">
                    Nama Siswa
                  </th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">UTS (30)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">UAS (40)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Tugas (10)</th>
                  <th className="py-3 px-2 text-center whitespace-nowrap">K1 (5)</th>
                  <th className="py-3 px-2 text-center whitespace-nowrap">K2 (5)</th>
                  <th className="py-3 px-2 text-center whitespace-nowrap">K3 (5)</th>
                  <th className="py-3 px-2 text-center whitespace-nowrap">K4 (5)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Total Kuis (20)</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Nilai Akhir</th>
                  <th className="py-3 px-4 text-center whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="py-10 text-center text-slate-500">
                      Tidak ada siswa yang sesuai dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st, idx) => {
                    const s = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
                    return (
                      <tr key={st.id} className="group hover:bg-slate-50/80">
                        <td className="py-2.5 px-4 text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-4 sticky left-0 z-10 bg-white group-hover:bg-slate-50">
                          <div className="font-semibold text-slate-900">{st.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {st.kelas} · {st.gender} · {st.kota}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums font-medium text-slate-800">
                          {formatNahwuNumber(s.utsScore)}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums font-medium text-slate-800">
                          {formatNahwuNumber(s.uasScore)}
                        </td>
                        <td className="py-2.5 px-3 text-center tabular-nums font-medium text-slate-800">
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
                        <td className="py-2.5 px-3 text-center tabular-nums font-semibold text-slate-900">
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
                        <td className="py-2.5 px-4 text-center">
                          {s.finalScore === null ? (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                              Kosong
                            </span>
                          ) : !s.isComplete ? (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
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
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
