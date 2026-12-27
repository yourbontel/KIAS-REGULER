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
import { SuccessToast } from './SuccessToast';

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
      <span className="inline-flex items-center justify-center w-9 h-7 rounded bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE] text-xs font-semibold tabular-nums">
        —
      </span>
    );
  }
  if (rank === 1) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-xs font-bold tabular-nums">
        <Crown className="w-3.5 h-3.5 text-[#92400E]" />
        #1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD] text-xs font-bold tabular-nums">
        <Medal className="w-3.5 h-3.5 text-[#475569]" />
        #2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2.5 h-7 rounded bg-[#FEF3C7]/60 text-[#92400E] border border-[#FDE68A] text-xs font-bold tabular-nums">
        <Award className="w-3.5 h-3.5 text-[#92400E]" />
        #3
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-9 h-7 rounded bg-[#FAF8F4] text-[#0F172A] border border-[#D6D3CD] text-xs font-bold tabular-nums">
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
  const [csvToast, setCsvToast] = useState<string | null>(null);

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

  const topThree = useMemo(() => scoredEntries.slice(0, 3), [scoredEntries]);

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
    const exportList = isSuperadmin ? visibleList : fullRankedList;
    if (exportList.length === 0) return;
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
    const rows = exportList.map((entry) => {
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
    setCsvToast(`CSV peringkat Nahwu (${rows.length} siswa) berhasil diunduh.`);
  };

  const handleSelectClass = (cls: StudentClass) => {
    setKelasFilter(cls);
    onChangeClass?.(cls);
  };

  const renderClassSegmentedControl = () => (
    <div
      role="group"
      aria-label="Pilih Kelas Peringkat Nahwu"
      className="inline-flex rounded-lg border border-[#D6D3CD] bg-[#F4F0EA] p-1"
    >
      {(['Reguler 1', 'Reguler 2'] as StudentClass[]).map((cls) => {
        const active = effectiveKelas === cls;
        return (
          <button
            key={cls}
            type="button"
            aria-pressed={active}
            onClick={() => handleSelectClass(cls)}
            className={`min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
              active
                ? 'bg-[#B45309] text-white'
                : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
            }`}
          >
            {cls}
          </button>
        );
      })}
    </div>
  );

  if (effectiveKelas === 'Reguler 2') {
    return (
      <div className="space-y-6">
        {isSuperadmin && (
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#475569]">
              Pilih kelas untuk melihat papan peringkat Nahwu:
            </div>
            {renderClassSegmentedControl()}
          </div>
        )}

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-8 sm:p-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] mb-3">
            <Clock className="w-3.5 h-3.5" />
            Nahwu Reguler 2 · Segera Hadir
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Peringkat Nahwu Reguler 2 Belum Dibuka
          </h2>
          <p className="text-xs text-[#475569] mt-2 leading-relaxed">
            Saat ini penilaian dan peringkat Bagian Nahwu aktif untuk kelas <strong className="text-[#0F172A]">Reguler 1</strong> (UTS 30%, UAS 40%, Tugas 10%, dan 4x Kuis 20%).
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
        className={isMe ? 'bg-[#FEF3C7]' : 'group hover:bg-[#FAF8F4]'}
      >
        <td
          className={`py-3 px-3 w-[88px] min-w-[88px] max-w-[88px] sm:sticky sm:left-0 sm:z-10 ${
            isMe ? 'bg-[#FEF3C7]' : 'bg-white group-hover:bg-[#FAF8F4]'
          }`}
        >
          {renderRankBadge(entry.rank)}
        </td>
        <td
          className={`py-3 px-3 sm:px-4 min-w-[144px] max-w-[144px] sm:min-w-[200px] sm:max-w-[220px] sticky left-0 z-10 sm:left-[88px] border-r border-[#E7E4DE] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)] ${
            isMe ? 'bg-[#FEF3C7]' : 'bg-white group-hover:bg-[#FAF8F4]'
          }`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`hidden sm:flex w-8 h-8 rounded-full items-center justify-center text-[11px] font-bold shrink-0 border ${
                entry.student.id.startsWith('demo-')
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : entry.student.gender === 'Ikhwan'
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  : 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
              }`}
            >
              {getInitials(entry.student.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="font-semibold text-[#0F172A] truncate sm:whitespace-normal sm:break-words"
                  title={entry.student.name}
                >
                  {entry.student.name}
                </span>
                {isMe && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#B45309] text-white shrink-0">
                    Anda
                  </span>
                )}
                {entry.student.id.startsWith('demo-') && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#0F172A] text-white shrink-0">
                    DEMO
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                  {entry.student.kelas}
                </span>
                <span className="text-[11px] text-[#475569]">
                  {entry.student.gender}
                </span>
                {entry.student.kota && entry.student.kota !== '-' && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-[#475569]">
                    <MapPin className="w-3 h-3" />
                    {entry.student.kota}
                  </span>
                )}
              </div>
            </div>
          </div>
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
          {formatNahwuNumber(s.utsScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
          {formatNahwuNumber(s.uasScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
          {formatNahwuNumber(s.tugasScore)}
        </td>
        <td className="py-3 px-3 text-right tabular-nums text-[#0F172A]">
          <div>{formatNahwuNumber(s.quizTotal)}</div>
          <div className="text-[11px] text-[#475569]">{s.quizFilledCount}/4 kuis</div>
        </td>
        <td className="py-3 px-4 text-right tabular-nums font-bold">
          {s.finalScore !== null ? (
            <span
              className={
                !s.isComplete
                  ? 'text-[#0F172A]'
                  : s.passed
                  ? 'text-[#065F46]'
                  : 'text-[#991B1B]'
              }
            >
              {formatNahwuNumber(s.finalScore)}
              {!s.isComplete && (
                <span className="ml-0.5 text-[11px] font-medium text-[#92400E]">*</span>
              )}
            </span>
          ) : (
            <span className="text-[#475569]">—</span>
          )}
        </td>
        <td className="py-3 px-4 text-center whitespace-nowrap">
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
  };

  return (
    <div className="space-y-6">
      {/* My Rank Banner */}
      {myRankInfo && myRankInfo.entry && (
        <div className="bg-white border border-[#FDE68A] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#475569]">
                Peringkat Nahwu Anda · {loggedInStudent?.kelas} ({loggedInStudent?.gender})
              </div>
              <div className="text-lg font-bold text-[#0F172A]">
                {myRankInfo.entry.rank !== null ? (
                  <>
                    Peringkat #{myRankInfo.entry.rank}{' '}
                    <span className="text-xs font-normal text-[#475569]">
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
              <div className="text-[11px] text-[#475569]">Nilai Akhir</div>
              <div className="text-xl font-bold text-[#92400E]">
                {formatNahwuNumber(myRankInfo.entry.summary.finalScore)}
              </div>
            </div>
            <div className="h-8 w-px bg-[#D6D3CD]" />
            <div className="text-right">
              <div className="text-[11px] text-[#475569]">Total Kuis</div>
              <div className="text-sm font-bold text-[#0F172A]">
                {formatNahwuNumber(myRankInfo.entry.summary.quizTotal)} / 20
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5">
          <div className="text-xs font-medium text-[#475569] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#475569]" />
            Siswa Reguler 1 ({effectiveGender === 'Semua' ? 'Ikhwan & Akhwat' : effectiveGender})
          </div>
          <div className="text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            {stats.scoredCount} / {stats.totalStudents}
          </div>
          <div className="text-xs text-[#475569] mt-1">
            Sudah memiliki komponen nilai Nahwu
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5">
          <div className="text-xs font-medium text-[#475569]">
            Kelulusan (KKM {PASSING_SCORE})
          </div>
          <div className="text-2xl font-bold text-[#065F46] tabular-nums mt-1">
            {stats.passedCount} Siswa
          </div>
          <div className="text-xs text-[#475569] mt-1 tabular-nums">
            {stats.completeCount} siswa berstatus nilai lengkap
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5">
          <div className="text-xs font-medium text-[#475569]">Peringkat #1 Saat Ini</div>
          <div className="text-base font-bold text-[#0F172A] truncate mt-1">
            {stats.topEntry ? stats.topEntry.student.name : '—'}
          </div>
          <div className="text-xs text-[#92400E] font-semibold tabular-nums mt-1">
            {stats.topEntry
              ? `Nilai Akhir: ${formatNahwuNumber(stats.topEntry.summary.finalScore)}`
              : 'Belum ada nilai masuk'}
          </div>
        </div>
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {topThree.map((entry, idx) => {
            const rankNum = entry.rank ?? idx + 1;
            const isFirst = rankNum === 1;
            const isSecond = rankNum === 2;
            const accentClass = isFirst
              ? 'border-[#FDE68A] bg-[#FEF3C7]/45'
              : isSecond
              ? 'border-[#D6D3CD] bg-[#F4F0EA]/70'
              : 'border-[#D6D3CD] bg-white';
            const isMe = loggedInStudent?.id === entry.student.id;

            return (
              <div
                key={entry.student.id}
                className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${accentClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  {renderRankBadge(rankNum)}
                  <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                    {entry.summary.isComplete
                      ? 'Komponen Lengkap'
                      : `${entry.summary.quizFilledCount}/4 Kuis`}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-base font-semibold text-[#0F172A] truncate">
                      {entry.student.name}
                    </div>
                    {isMe && (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#B45309] text-white shrink-0">
                        Anda
                      </span>
                    )}
                    {entry.student.id.startsWith('demo-') && (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#0F172A] text-white shrink-0">
                        Demo
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#475569] mt-0.5">
                    {entry.student.kelas} · {entry.student.gender}
                    {entry.student.kota && entry.student.kota !== '-'
                      ? ` · ${entry.student.kota}`
                      : ''}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#D6D3CD] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-[#475569]">Nilai Akhir: </span>
                    <strong className="text-base font-semibold text-[#0F172A] tabular-nums">
                      {formatNahwuNumber(entry.summary.finalScore)}
                    </strong>
                  </div>
                  <div className="text-[#475569] tabular-nums">
                    Kuis:{' '}
                    <strong className="text-[#92400E]">
                      {formatNahwuNumber(entry.summary.quizTotal)}/20
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filters & Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Papan Peringkat Nahwu Reguler 1
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Diurutkan berdasarkan Nilai Akhir (30% UTS + 40% UAS + 10% Tugas + 20% Kuis). Tanda * menandakan komponen belum lengkap.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <span className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-semibold text-[#475569] bg-[#F4F0EA] border border-[#D6D3CD] px-3 py-1.5 rounded-lg tabular-nums">
              <Users className="w-3.5 h-3.5 text-[#475569]" />
              {isSuperadmin
                ? `${scoredEntries.length} / ${fullRankedList.length} berperingkat`
                : 'Menampilkan 5 Besar'}
            </span>

            {isSuperadmin && (
              <>
                {renderClassSegmentedControl()}

                <select
                  aria-label="Filter Kelompok Peringkat Nahwu"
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
                    aria-label="Cari siswa di peringkat Nahwu"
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
                  disabled={visibleList.length === 0}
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

        <div className="px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border-b border-[#E7E4DE] xl:hidden">
          Geser tabel ke kanan untuk melihat seluruh kolom nilai →
        </div>
        <div className="overflow-auto max-h-[72vh] isolate">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                <th className="py-3 px-3 w-[88px] min-w-[88px] max-w-[88px] sticky top-0 z-20 sm:left-0 sm:z-30 bg-[#F4F0EA]">
                  Peringkat
                </th>
                <th className="py-3 px-3 sm:px-4 min-w-[144px] max-w-[144px] sm:min-w-[200px] sm:max-w-[220px] sticky top-0 left-0 z-30 sm:left-[88px] bg-[#F4F0EA] border-r border-[#D6D3CD] shadow-[4px_0_8px_-4px_rgba(15,23,42,0.08)]">
                  Siswa
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UTS (30)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">UAS (40)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Tugas (10)</th>
                <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Kuis (20)</th>
                <th className="py-3 px-4 text-right whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Nilai Akhir</th>
                <th className="py-3 px-4 text-center whitespace-nowrap sticky top-0 z-20 bg-[#F4F0EA]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DE] text-xs">
              {visibleList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-[#475569]">
                    <div className="space-y-2">
                      <div>
                        {isSuperadmin
                          ? 'Tidak ada siswa yang sesuai dengan pencarian.'
                          : 'Belum ada siswa yang masuk 5 besar peringkat Nahwu.'}
                      </div>
                      {isSuperadmin && searchQuery && (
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
                visibleList.map(renderStudentRow)
              )}
              {pinnedMyRow && (
                <>
                  <tr className="bg-[#F4F0EA]">
                    <td
                      colSpan={8}
                      className="py-2 px-4 text-[11px] font-semibold text-[#475569] text-center"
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

      <SuccessToast
        title="Ekspor CSV Berhasil"
        message={csvToast}
        onClose={() => setCsvToast(null)}
      />
    </div>
  );
};
