import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Clock,
  Crown,
  Download,
  MapPin,
  Medal,
  Search,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  NahwuScoreRecord,
  PASSING_SCORE,
  Student,
  StudentClass,
  StudentGender,
} from '../data/students';
import {
  RankedNahwuEntry,
  computeNahwuRankings,
  formatNahwuNumber,
} from '../utils/nahwuGrades';
import { downloadCsv } from '../utils/csv';

interface NahwuRankingViewProps {
  students: Student[];
  nahwuScoresMap: Record<string, NahwuScoreRecord>;
  loggedInStudent?: Student;
  isSuperadmin?: boolean;
  selectedClass?: StudentClass;
  onChangeClass?: (kelas: StudentClass) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderRankBadge(rank: number | null) {
  if (rank === null) {
    return (
      <span className="inline-flex items-center justify-center w-8 h-7 rounded-lg bg-slate-100 text-slate-400 text-xs font-semibold tabular-nums">
        —
      </span>
    );
  }
  if (rank === 1) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold tabular-nums">
        <Crown className="w-3.5 h-3.5 text-amber-600" />
        #1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded-lg bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold tabular-nums">
        <Medal className="w-3.5 h-3.5 text-slate-500" />
        #2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded-lg bg-orange-100 text-orange-900 border border-orange-300 text-xs font-bold tabular-nums">
        <Award className="w-3.5 h-3.5 text-orange-600" />
        #3
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-8 h-7 rounded-lg bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold tabular-nums">
      #{rank}
    </span>
  );
}

export const NahwuRankingView: React.FC<NahwuRankingViewProps> = ({
  students,
  nahwuScoresMap,
  loggedInStudent,
  isSuperadmin = false,
  selectedClass,
  onChangeClass,
}) => {
  const [kelasFilter, setKelasFilter] = useState<StudentClass>(
    loggedInStudent?.kelas ?? selectedClass ?? 'Reguler 1'
  );
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const effectiveKelas: StudentClass =
    !isSuperadmin && loggedInStudent ? loggedInStudent.kelas : kelasFilter;
  const effectiveGender: 'Semua' | StudentGender =
    !isSuperadmin && loggedInStudent ? loggedInStudent.gender : genderFilter;
  const includeDemo = Boolean(loggedInStudent?.id.startsWith('demo-'));

  useEffect(() => {
    if (!isSuperadmin || !selectedClass || selectedClass === kelasFilter) return;
    setKelasFilter(selectedClass);
  }, [isSuperadmin, selectedClass, kelasFilter]);

  const fullRankedList = useMemo(
    () =>
      computeNahwuRankings(students, nahwuScoresMap, {
        gender: effectiveGender,
        includeDemo,
      }),
    [students, nahwuScoresMap, effectiveGender, includeDemo]
  );

  const scoredEntries = useMemo(
    () => fullRankedList.filter((e) => e.rank !== null),
    [fullRankedList]
  );

  const visibleList = useMemo(() => {
    if (!isSuperadmin) {
      return scoredEntries.slice(0, 5);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fullRankedList;
    return fullRankedList.filter(
      (e) =>
        e.student.name.toLowerCase().includes(q) ||
        e.student.kota.toLowerCase().includes(q)
    );
  }, [isSuperadmin, scoredEntries, fullRankedList, searchQuery]);

  const pinnedMyRow = useMemo(() => {
    if (isSuperadmin || !loggedInStudent) return null;
    if (visibleList.some((e) => e.student.id === loggedInStudent.id)) {
      return null;
    }
    return fullRankedList.find((e) => e.student.id === loggedInStudent.id) || null;
  }, [isSuperadmin, loggedInStudent, visibleList, fullRankedList]);

  const stats = useMemo(() => {
    const scored = fullRankedList.filter((e) => e.rank !== null);
    const complete = fullRankedList.filter((e) => e.summary.isComplete);
    const passed = fullRankedList.filter((e) => e.summary.passed);
    const topEntry = scored[0] || null;
    return {
      totalStudents: fullRankedList.length,
      scoredCount: scored.length,
      completeCount: complete.length,
      passedCount: passed.length,
      topEntry,
    };
  }, [fullRankedList]);

  const myRankInfo = useMemo(() => {
    if (!loggedInStudent || loggedInStudent.kelas !== 'Reguler 1') return null;
    const classRankings = computeNahwuRankings(students, nahwuScoresMap, {
      gender: loggedInStudent.gender,
      includeDemo,
    });
    const entry =
      classRankings.find((e) => e.student.id === loggedInStudent.id) || null;
    return {
      entry,
      totalInClass: classRankings.length,
      rankedInClass: classRankings.filter((e) => e.rank !== null).length,
    };
  }, [loggedInStudent, students, nahwuScoresMap, includeDemo]);

  const handleExportCSV = () => {
    const headers = [
      'Peringkat',
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'Asal Kota',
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
    const rows = fullRankedList.map((entry) => {
      const s = entry.summary;
      const status =
        s.finalScore === null
          ? 'Kosong'
          : !s.isComplete
          ? 'Sementara'
          : s.passed
          ? 'Lulus'
          : 'Di Bawah KKM';
      return [
        entry.rank ?? '-',
        entry.student.name,
        entry.student.kelas,
        entry.student.gender,
        entry.student.kota,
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
    downloadCsv('Ranking_Nahwu_Reguler_1.csv', headers, rows);
  };

  if (effectiveKelas === 'Reguler 2') {
    return (
      <div className="space-y-6">
        {isSuperadmin && (
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-3">
            <div className="text-xs text-slate-600">
              Pilih kelas untuk melihat papan peringkat Nahwu:
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-1">
              {(['Reguler 1', 'Reguler 2'] as StudentClass[]).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setKelasFilter(cls);
                    onChangeClass?.(cls);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    effectiveKelas === cls
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 mb-3">
            <Clock className="w-3.5 h-3.5" />
            Nahwu Reguler 2 · Segera Hadir
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Peringkat Nahwu Reguler 2 Belum Dibuka
          </h2>
          <p className="text-xs text-slate-500 mt-2">
            Saat ini penilaian dan peringkat Bagian Nahwu aktif untuk kelas <strong>Reguler 1</strong> (UTS 30%, UAS 40%, Tugas 10%, dan 4x Kuis 20%).
          </p>
        </div>
      </div>
    );
  }

  const renderStudentRow = (entry: RankedNahwuEntry) => {
    const isMe = loggedInStudent?.id === entry.student.id;
    const s = entry.summary;

    return (
      <tr
        key={entry.student.id}
        className={isMe ? 'bg-amber-50/70' : 'group hover:bg-slate-50/80'}
      >
        <td className="py-3 px-4">{renderRankBadge(entry.rank)}</td>
        <td
          className={`py-3 px-4 sticky left-0 z-10 ${
            isMe ? 'bg-amber-50/90' : 'bg-white group-hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 border ${
                entry.student.id.startsWith('demo-')
                  ? 'bg-slate-900 text-white border-slate-900'
                  : entry.student.gender === 'Ikhwan'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-teal-50 text-teal-800 border-teal-200'
              }`}
            >
              {getInitials(entry.student.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-slate-900 truncate">
                  {entry.student.name}
                </span>
                {isMe && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-600 text-white shrink-0">
                    Anda
                  </span>
                )}
                {entry.student.id.startsWith('demo-') && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-white shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800">
                  {entry.student.kelas}
                </span>
                <span className="text-[11px] text-slate-500">
                  {entry.student.gender}
                </span>
                {entry.student.kota && entry.student.kota !== '-' && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-slate-400">
                    <MapPin className="w-2.5 h-2.5" />
                    {entry.student.kota}
                  </span>
                )}
              </div>
            </div>
          </div>
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-slate-700">
          {formatNahwuNumber(s.utsScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-slate-700">
          {formatNahwuNumber(s.uasScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-slate-700">
          {formatNahwuNumber(s.tugasScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-slate-700">
          <div>{formatNahwuNumber(s.quizTotal)}</div>
          <div className="text-[10px] text-slate-400">{s.quizFilledCount}/4 kuis</div>
        </td>
        <td className="py-3 px-4 text-right tabular-nums font-bold">
          {s.finalScore !== null ? (
            <span
              className={
                !s.isComplete
                  ? 'text-slate-700'
                  : s.passed
                  ? 'text-emerald-700'
                  : 'text-amber-700'
              }
            >
              {formatNahwuNumber(s.finalScore)}
              {!s.isComplete && (
                <span className="ml-0.5 text-[10px] font-medium text-sky-700">*</span>
              )}
            </span>
          ) : (
            <span className="text-slate-300">—</span>
          )}
        </td>
        <td className="py-3 px-4 text-center">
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
  };

  return (
    <div className="space-y-6">
      {/* My Rank Banner */}
      {myRankInfo && myRankInfo.entry && (
        <div className="bg-white border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">
                Peringkat Nahwu Anda · {loggedInStudent?.kelas} ({loggedInStudent?.gender})
              </div>
              <div className="text-lg font-bold text-slate-900">
                {myRankInfo.entry.rank !== null ? (
                  <>
                    Peringkat #{myRankInfo.entry.rank}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      dari {myRankInfo.rankedInClass} siswa bernilai (total {myRankInfo.totalInClass} siswa)
                    </span>
                  </>
                ) : (
                  'Belum ada nilai Nahwu yang diinput'
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 tabular-nums">
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Nilai Akhir</div>
              <div className="text-xl font-bold text-amber-700">
                {formatNahwuNumber(myRankInfo.entry.summary.finalScore)}
              </div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Total Kuis</div>
              <div className="text-sm font-bold text-slate-900">
                {formatNahwuNumber(myRankInfo.entry.summary.quizTotal)} / 20
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            Siswa Reguler 1 ({effectiveGender === 'Semua' ? 'Ikhwan & Akhwat' : effectiveGender})
          </div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {stats.scoredCount} / {stats.totalStudents}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Sudah memiliki komponen nilai Nahwu
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">
            Kelulusan (KKM {PASSING_SCORE})
          </div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {stats.passedCount} Siswa
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {stats.completeCount} siswa berstatus nilai lengkap
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Peringkat #1 Saat Ini</div>
          <div className="text-base font-bold text-slate-900 truncate mt-1">
            {stats.topEntry ? stats.topEntry.student.name : '—'}
          </div>
          <div className="text-xs text-amber-700 font-semibold tabular-nums mt-1">
            {stats.topEntry
              ? `Nilai Akhir: ${formatNahwuNumber(stats.topEntry.summary.finalScore)}`
              : 'Belum ada nilai masuk'}
          </div>
        </div>
      </div>

      {/* Filters & Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Papan Peringkat Nahwu Reguler 1
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Diurutkan berdasarkan Nilai Akhir (30% UTS + 40% UAS + 10% Tugas + 20% Kuis). Tanda * menandakan komponen belum lengkap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg tabular-nums">
              <Users className="w-3.5 h-3.5 text-slate-500" />
              {isSuperadmin
                ? `${scoredEntries.length} / ${fullRankedList.length} berperingkat`
                : 'Menampilkan 5 Besar'}
            </span>

            {isSuperadmin && (
              <>
                <select
                  aria-label="Filter Kelas Peringkat Nahwu"
                  value={effectiveKelas}
                  onChange={(e) => {
                    const nextCls = e.target.value as StudentClass;
                    setKelasFilter(nextCls);
                    onChangeClass?.(nextCls);
                  }}
                  className="px-3 py-2 text-xs bg-[#F8FAFC] border border-slate-200 rounded-lg"
                >
                  <option value="Reguler 1">Reguler 1 (Aktif)</option>
                  <option value="Reguler 2">Reguler 2 (Segera Hadir)</option>
                </select>

                <select
                  aria-label="Filter Kelompok Peringkat Nahwu"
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
                    aria-label="Cari siswa di peringkat Nahwu"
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
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] font-semibold text-slate-600">
                <th className="py-3 px-4 w-20">Peringkat</th>
                <th className="py-3 px-4 min-w-[220px] sticky left-0 z-10 bg-[#F8FAFC]">
                  Siswa
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">UTS (30)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">UAS (40)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Tugas (10)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Kuis (20)</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Nilai Akhir</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {visibleList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    {isSuperadmin
                      ? 'Tidak ada siswa yang sesuai dengan pencarian.'
                      : 'Belum ada siswa yang masuk 5 besar peringkat Nahwu.'}
                  </td>
                </tr>
              ) : (
                visibleList.map(renderStudentRow)
              )}
              {pinnedMyRow && (
                <>
                  <tr className="bg-slate-50/90">
                    <td
                      colSpan={8}
                      className="py-2 px-4 text-[11px] font-semibold text-slate-500 text-center"
                    >
                      {visibleList.length > 0
                        ? 'Peringkat Anda Saat Ini (di luar 5 besar)'
                        : 'Peringkat Anda Saat Ini'}
                    </td>
                  </tr>
                  {renderStudentRow(pinnedMyRow)}
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
