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
import { SuccessToast } from './SuccessToast';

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
  const [csvToast, setCsvToast] = useState<string | null>(null);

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
    if (filteredStudents.length === 0) return;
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
    setCsvToast(`CSV rekap Nahwu (${rows.length} siswa) berhasil diunduh.`);
  };

  return (
    <div className="space-y-8">
      {/* Cohort Summary Cards */}
      <div>
        <div className="mb-4">
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Ringkasan Nilai Nahwu (Reguler 1 Aktif · Reguler 2 Segera Hadir)
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Komposisi Nahwu Reguler 1: UTS (maks 30) + UAS (maks 40) + Tugas (maks 10) + 4x Kuis (masing-masing maks 5 = 20). KKM {PASSING_SCORE}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {r1Cohorts.map((c) => (
            <div
              key={c.gender}
              className="bg-white border border-[#D6D3CD] rounded-xl p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 rounded">
                    Reguler 1 · {c.gender}
                  </span>
                  <span className="text-xs text-[#475569] tabular-nums">
                    {c.totalStudents} Siswa
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
                    <div className="text-[#475569]">Rata-rata Nilai</div>
                    <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                      {c.avg !== null ? formatNahwuNumber(c.avg) : '—'}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
                    <div className="text-[#475569]">Lengkap / Lulus</div>
                    <div className="text-xl font-bold text-[#065F46] tabular-nums mt-0.5">
                      {c.completeCount} / {c.passedCount}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-[#E7E4DE] text-[11px] text-[#475569] tabular-nums">
                Sudah ada komponen nilai: <strong className="text-[#0F172A]">{c.scoredCount}</strong> dari {c.totalStudents} siswa
              </div>
            </div>
          ))}

          <div className="bg-[#F4F0EA]/60 border border-dashed border-[#D6D3CD] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] bg-white border border-[#D6D3CD] px-2.5 py-0.5 rounded">
                  <Clock className="w-3 h-3" />
                  Reguler 2 · Segera Hadir
                </span>
                <span className="text-xs text-[#475569] tabular-nums">
                  {r2Count} Siswa
                </span>
              </div>
              <p className="text-xs text-[#475569] mt-3 leading-relaxed">
                Penilaian Bagian Ilmu Nahwu untuk kelas <strong className="text-[#0F172A]">Reguler 2</strong> belum dibuka dan akan ditambahkan pada tahap berikutnya.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Matrix Section */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              {selectedClass === 'Reguler 1'
                ? 'Matriks Nilai Nahwu Reguler 1'
                : 'Penilaian Nahwu Reguler 2'}
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              {selectedClass === 'Reguler 1'
                ? `UTS (30) + UAS (40) + Tugas (10) + 4x Kuis (20) = Maks 100 · KKM ${PASSING_SCORE}.`
                : 'Bagian Nahwu untuk kelas Reguler 2 masih berstatus Segera Hadir.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            {selectedClass === 'Reguler 1' && (
              <button
                type="button"
                onClick={onOpenInputScores}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A]/70 border border-[#FDE68A] rounded-lg transition-colors whitespace-nowrap"
              >
                <Calculator className="w-3.5 h-3.5" />
                Input Nilai Reg. 1
              </button>
            )}

            <select
              aria-label="Filter Kelas Rekap Nahwu"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value as StudentClass)}
              className="min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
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
                  className="min-h-[40px] px-3 py-2 text-base sm:text-xs text-[#0F172A] bg-[#FAF8F4] border border-[#8C877D] rounded-lg focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
                >
                  <option value="Semua">Ikhwan &amp; Akhwat</option>
                  <option value="Ikhwan">Ikhwan</option>
                  <option value="Akhwat">Akhwat</option>
                </select>

                <div className="relative w-full sm:w-52">
                  <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    aria-label="Cari siswa di rekap Nahwu"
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
                  disabled={filteredStudents.length === 0}
                  onClick={handleExportCSV}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#B45309] hover:bg-[#92400E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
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
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
              <Clock className="w-3.5 h-3.5" />
              Reguler 2 · Segera Hadir
            </div>
            <p className="text-xs text-[#475569] max-w-md mx-auto">
              Struktur penilaian Nahwu untuk kelas Reguler 2 belum dibuka. Saat ini fitur rekap, input nilai, dan peringkat Nahwu aktif untuk kelas <strong className="text-[#0F172A]">Reguler 1</strong>.
            </p>
          </div>
        ) : (
          <>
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
                    <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UTS (30)</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UAS (40)</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Tugas (10)</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K1 (5)</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K2 (5)</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K3 (5)</th>
                    <th className="py-3 px-2 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">K4 (5)</th>
                    <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Total Kuis (20)</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Nilai Akhir</th>
                    <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-10 text-center text-[#475569]">
                        <div className="space-y-2">
                          <div>Tidak ada siswa yang sesuai dengan pencarian.</div>
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              className="inline-flex items-center justify-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] hover:bg-[#FDE68A]/70 rounded-lg transition-colors"
                            >
                              Reset Pencarian
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((st, idx) => {
                      const s = computeNahwuGradeSummary(nahwuScoresMap[st.id]);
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
                              {st.kelas} · {st.gender} · {st.kota}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-center tabular-nums font-medium text-[#0F172A]">
                            {formatNahwuNumber(s.utsScore)}
                          </td>
                          <td className="py-2.5 px-3 text-center tabular-nums font-medium text-[#0F172A]">
                            {formatNahwuNumber(s.uasScore)}
                          </td>
                          <td className="py-2.5 px-3 text-center tabular-nums font-medium text-[#0F172A]">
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
                          <td className="py-2.5 px-3 text-center tabular-nums font-semibold text-[#0F172A]">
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
                          <td className="py-2.5 px-4 text-center whitespace-nowrap">
                            {s.finalScore === null ? (
                              <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                                Kosong
                              </span>
                            ) : !s.isComplete ? (
                              <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD]">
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
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <SuccessToast
        title="Ekspor CSV Berhasil"
        message={csvToast}
        onClose={() => setCsvToast(null)}
      />
    </div>
  );
};
