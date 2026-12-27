import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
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
  ManualScoreRecord,
  PASSING_SCORE,
  QuizAttempt,
  SetoranRecord,
  Student,
  StudentClass,
  StudentGender,
} from '../data/students';
import { ShorofBab } from '../data/shorofData';
import { SECTION_NUMBERS } from '../utils/babScores';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  getActiveSemesterBabs,
} from '../utils/examAccess';
import { formatGradeNumber } from '../utils/finalGrades';
import { downloadCsv } from '../utils/csv';
import {
  RankedStudentEntry,
  RankingSortMode,
  computeStudentRankings,
  isEntryPassing,
} from '../utils/ranking';

interface RankingViewProps {
  students: Student[];
  attempts: QuizAttempt[];
  setoranMap: Record<string, SetoranRecord>;
  manualScoresMap?: Record<string, ManualScoreRecord>;
  examAccess?: ExamAccessConfig;
  loggedInStudent?: Student;
  isSuperadmin?: boolean;
  selectedClass?: StudentClass;
  selectedGender?: 'Semua' | StudentGender;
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
      <span className="inline-flex items-center justify-center w-9 h-7 rounded bg-[#F4F0EA] border border-[#E7E4DE] text-[#64748B] text-xs font-semibold tabular-nums">
        —
      </span>
    );
  }
  if (rank === 1) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2 h-7 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-xs font-semibold tabular-nums">
        <Crown className="w-3.5 h-3.5 text-[#B45309]" />
        #1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2 h-7 rounded bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD] text-xs font-semibold tabular-nums">
        <Medal className="w-3.5 h-3.5 text-[#475569]" />
        #2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="inline-flex items-center justify-center gap-1 px-2 h-7 rounded bg-white text-[#92400E] border border-[#FDE68A] text-xs font-semibold tabular-nums">
        <Award className="w-3.5 h-3.5 text-[#B45309]" />
        #3
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center w-9 h-7 rounded bg-white text-[#0F172A] border border-[#D6D3CD] text-xs font-semibold tabular-nums">
      #{rank}
    </span>
  );
}

export const RankingView: React.FC<RankingViewProps> = ({
  students,
  attempts,
  setoranMap,
  manualScoresMap = {},
  examAccess = DEFAULT_EXAM_ACCESS,
  loggedInStudent,
  isSuperadmin = false,
  selectedClass,
  selectedGender,
  onChangeClass,
}) => {
  const [kelasFilter, setKelasFilter] = useState<StudentClass>(
    loggedInStudent?.kelas ?? selectedClass ?? 'Reguler 1'
  );
  const [genderFilter, setGenderFilter] = useState<'Semua' | StudentGender>(
    selectedGender ?? 'Semua'
  );
  const [selectedBabId, setSelectedBabId] = useState<'all' | string>('all');
  const [sortMode, setSortMode] = useState<RankingSortMode>('total_score');
  const [searchQuery, setSearchQuery] = useState('');
  const [babMenuOpen, setBabMenuOpen] = useState(false);
  const babDropdownRef = useRef<HTMLDivElement>(null);

  const effectiveKelas: StudentClass =
    !isSuperadmin && loggedInStudent ? loggedInStudent.kelas : kelasFilter;
  const effectiveGender =
    !isSuperadmin && loggedInStudent ? loggedInStudent.gender : genderFilter;
  const showSemester1Cols = selectedBabId === 'all' && effectiveKelas === 'Reguler 1';
  const effectiveSortMode: RankingSortMode =
    effectiveKelas === 'Reguler 1' ? sortMode : 'total_score';
  const isFinalGradeMode = selectedBabId === 'all' && effectiveSortMode === 'final_grade';
  const includeDemo = Boolean(loggedInStudent?.id.startsWith('demo-'));

  useEffect(() => {
    if (!isSuperadmin || !selectedClass || selectedClass === kelasFilter) return;
    setKelasFilter(selectedClass);
    if (selectedBabId !== 'all') {
      const nextBabs = getActiveSemesterBabs(examAccess, selectedClass);
      if (!nextBabs.some((b) => b.id === selectedBabId)) {
        setSelectedBabId('all');
      }
    }
  }, [isSuperadmin, selectedClass, kelasFilter, selectedBabId, examAccess]);

  useEffect(() => {
    if (!isSuperadmin || selectedGender === undefined) return;
    setGenderFilter(selectedGender);
  }, [isSuperadmin, selectedGender]);

  useEffect(() => {
    if (!babMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        babDropdownRef.current &&
        !babDropdownRef.current.contains(e.target as Node)
      ) {
        setBabMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBabMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [babMenuOpen]);

  const availableBabs = useMemo(
    () => getActiveSemesterBabs(examAccess, effectiveKelas),
    [examAccess, effectiveKelas]
  );

  // Reset selectedBabId if semester boundary excludes it
  useEffect(() => {
    if (selectedBabId !== 'all' && !availableBabs.some((b) => b.id === selectedBabId)) {
      setSelectedBabId('all');
    }
  }, [availableBabs, selectedBabId]);

  const groupedAvailableBabs = useMemo(() => {
    const groups: { kategori: ShorofBab['kategori']; items: ShorofBab[] }[] = [];
    availableBabs.forEach((bab) => {
      const existing = groups.find((g) => g.kategori === bab.kategori);
      if (existing) existing.items.push(bab);
      else groups.push({ kategori: bab.kategori, items: [bab] });
    });
    return groups;
  }, [availableBabs]);

  const handleChangeKelas = (nextKelas: StudentClass) => {
    setKelasFilter(nextKelas);
    onChangeClass?.(nextKelas);
    if (selectedBabId !== 'all') {
      const nextBabs = getActiveSemesterBabs(examAccess, nextKelas);
      if (!nextBabs.some((b) => b.id === selectedBabId)) {
        setSelectedBabId('all');
      }
    }
  };

  // Hitung peringkat penuh terlebih dahulu sebelum filter pencarian nama
  const fullRankedList = useMemo(
    () =>
      computeStudentRankings(students, attempts, setoranMap, {
        kelas: effectiveKelas,
        gender: effectiveGender,
        babId: selectedBabId,
        manualScoresMap,
        sortMode: effectiveSortMode,
        examAccess,
        includeDemo,
      }),
    [
      students,
      attempts,
      setoranMap,
      manualScoresMap,
      effectiveKelas,
      effectiveGender,
      selectedBabId,
      effectiveSortMode,
      examAccess,
      includeDemo,
    ]
  );

  const scoredEntries = useMemo(
    () => fullRankedList.filter((e) => e.rank !== null),
    [fullRankedList]
  );

  const visibleRows = useMemo(() => {
    if (!isSuperadmin) {
      return scoredEntries.slice(0, 5);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fullRankedList;
    return fullRankedList.filter(
      (entry) =>
        entry.student.name.toLowerCase().includes(q) ||
        entry.student.kota.toLowerCase().includes(q)
    );
  }, [isSuperadmin, scoredEntries, fullRankedList, searchQuery]);

  const pinnedMyRow = useMemo(() => {
    if (isSuperadmin || !loggedInStudent) return null;
    if (visibleRows.some((e) => e.student.id === loggedInStudent.id)) {
      return null;
    }
    return fullRankedList.find((e) => e.student.id === loggedInStudent.id) || null;
  }, [isSuperadmin, loggedInStudent, visibleRows, fullRankedList]);

  const topThree = useMemo(() => scoredEntries.slice(0, 3), [scoredEntries]);

  const myRankingEntry = useMemo(() => {
    if (!loggedInStudent) return null;
    const classRankings = computeStudentRankings(students, attempts, setoranMap, {
      kelas: loggedInStudent.kelas,
      gender: loggedInStudent.gender,
      babId: selectedBabId,
      manualScoresMap,
      sortMode: effectiveSortMode,
      examAccess,
      includeDemo,
    });
    const entry =
      classRankings.find((e) => e.student.id === loggedInStudent.id) || null;
    const totalInClass = classRankings.length;
    const rankedInClass = classRankings.filter((e) => e.rank !== null).length;
    return { entry, totalInClass, rankedInClass };
  }, [
    loggedInStudent,
    students,
    attempts,
    setoranMap,
    manualScoresMap,
    selectedBabId,
    effectiveSortMode,
    examAccess,
    includeDemo,
  ]);

  const activeBabMeta = useMemo(
    () =>
      selectedBabId === 'all'
        ? null
        : availableBabs.find((b) => b.id === selectedBabId) || null,
    [selectedBabId, availableBabs]
  );

  const handleExportCSV = () => {
    const headers = [
      'Peringkat',
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'Asal Kota',
      selectedBabId === 'all' ? 'Total Skor Bab' : `Nilai ${activeBabMeta?.kode ?? ''}`,
      showSemester1Cols ? 'Rata-rata Web (50%)' : 'Rata-rata',
      ...(showSemester1Cols
        ? ['UTS Sem. 1 (10%)', 'UAS Sem. 1 (40%)', 'Nilai Akhir Sem. 1']
        : []),
      'Bab Selesai',
      'Total Bab Kelas',
      'Bab Lulus',
    ];
    const rows = fullRankedList.map((entry) => [
      entry.rank ?? '-',
      entry.student.name,
      entry.student.kelas,
      entry.student.gender,
      entry.student.kota,
      selectedBabId === 'all'
        ? entry.totalScore
        : entry.selectedBabScore ?? '-',
      entry.avgScore ?? '-',
      ...(showSemester1Cols
        ? [
            entry.utsScore ?? '-',
            entry.uasScore ?? '-',
            entry.finalScore !== null ? formatGradeNumber(entry.finalScore) : '-',
          ]
        : []),
      entry.completedBabsCount,
      entry.totalBabsForClass,
      entry.passedBabsCount,
    ]);
    downloadCsv(
      `Ranking_Shorof_${effectiveKelas.replace(/\s+/g, '_')}.csv`,
      headers,
      rows
    );
  };

  const renderStudentRow = (entry: RankedStudentEntry) => {
    const isMe = loggedInStudent?.id === entry.student.id;
    const passing = isEntryPassing(entry, selectedBabId, effectiveSortMode);
    const hasDisplayedScore =
      selectedBabId === 'all'
        ? effectiveSortMode === 'final_grade'
          ? entry.finalScore !== null
          : entry.completedBabsCount > 0
        : entry.selectedBabScore !== null;

    const rowBg = isMe ? 'bg-[#ECFDF5]' : 'bg-white group-hover:bg-[#FAF8F4]';

    return (
      <tr
        key={entry.student.id}
        className={isMe ? 'bg-[#ECFDF5]' : 'group bg-white hover:bg-[#FAF8F4]'}
      >
        <td className={`py-3 px-3 sm:px-4 w-[76px] min-w-[76px] max-w-[76px] md:sticky md:left-0 md:z-10 ${rowBg}`}>
          {renderRankBadge(entry.rank)}
        </td>
        <td
          className={`py-3 px-3 sm:px-4 min-w-[168px] sm:min-w-[210px] md:sticky md:left-[76px] md:z-10 md:border-r md:border-[#D6D3CD] md:shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)] ${rowBg}`}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 border ${
                entry.student.id.startsWith('demo-')
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : entry.student.gender === 'Ikhwan'
                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                  : 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
              }`}
            >
              {getInitials(entry.student.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#0F172A] truncate">
                  {entry.student.name}
                </span>
                {isMe && (
                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#065F46] text-white shrink-0">
                    Anda
                  </span>
                )}
                {entry.student.id.startsWith('demo-') && (
                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#0F172A] text-white shrink-0">
                    Demo
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                <span
                  className={`text-[11px] font-semibold px-1.5 py-0.5 rounded border ${
                    entry.student.kelas === 'Reguler 1'
                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                      : 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
                  }`}
                >
                  {entry.student.kelas}
                </span>
                <span className="text-[11px] text-[#475569]">
                  {entry.student.gender}
                </span>
                {entry.student.kota && entry.student.kota !== '-' && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] text-[#475569]">
                    <MapPin className="w-3 h-3 shrink-0" />
                    {entry.student.kota}
                  </span>
                )}
              </div>
            </div>
          </div>
        </td>
        <td className="py-3 px-3 sm:px-4 text-center tabular-nums whitespace-nowrap">
          <div className="font-semibold text-[#0F172A]">
            {entry.completedBabsCount} / {entry.totalBabsForClass} Bab
          </div>
          <div className="text-[11px] text-[#475569]">
            {entry.passedBabsCount} lulus
            {entry.setoranCount > 0 ? ` · ${entry.setoranCount} setoran` : ''}
          </div>
        </td>
        <td className="py-3 px-3 sm:px-4 text-right tabular-nums font-semibold text-[#0F172A]">
          {entry.avgScore !== null ? entry.avgScore : <span className="text-[#64748B]">—</span>}
        </td>
        {showSemester1Cols && (
          <>
            <td className="py-3 px-3 text-right tabular-nums text-[#475569]">
              {entry.utsScore !== null ? entry.utsScore : <span className="text-[#64748B]">—</span>}
            </td>
            <td className="py-3 px-3 text-right tabular-nums text-[#475569]">
              {entry.uasScore !== null ? entry.uasScore : <span className="text-[#64748B]">—</span>}
            </td>
            <td className="py-3 px-3 sm:px-4 text-right tabular-nums font-semibold whitespace-nowrap">
              {entry.finalScore !== null ? (
                <span
                  className={
                    !entry.finalGradeComplete
                      ? 'text-[#0F172A]'
                      : entry.finalGradePassed
                      ? 'text-[#065F46]'
                      : 'text-[#991B1B]'
                  }
                >
                  {formatGradeNumber(entry.finalScore)}
                  {!entry.finalGradeComplete && (
                    <span className="ml-0.5 text-[11px] font-medium text-[#92400E]">*</span>
                  )}
                </span>
              ) : (
                <span className="text-[#64748B]">—</span>
              )}
            </td>
          </>
        )}
        <td className="py-3 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
          {selectedBabId === 'all' ? (
            <span
              className={`text-sm font-semibold ${
                entry.completedBabsCount > 0 ? 'text-[#0F172A]' : 'text-[#64748B]'
              }`}
            >
              {entry.completedBabsCount > 0 ? entry.totalScore : '—'}
            </span>
          ) : entry.selectedBabScore !== null ? (
            <span className="text-sm font-semibold text-[#0F172A]">
              {entry.selectedBabScore}
            </span>
          ) : entry.selectedBabPartialSections > 0 ? (
            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
              {entry.selectedBabPartialSections}/{SECTION_NUMBERS.length} Bagian
            </span>
          ) : (
            <span className="text-[#64748B]">—</span>
          )}
        </td>
        <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
          {!hasDisplayedScore ? (
            <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
              Belum Ujian
            </span>
          ) : showSemester1Cols &&
            effectiveSortMode === 'final_grade' &&
            !entry.finalGradeComplete ? (
            <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
              Sementara
            </span>
          ) : passing ? (
            <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
              Lulus (KKM {PASSING_SCORE})
            </span>
          ) : (
            <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
              Di Bawah KKM
            </span>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Personal Standing Banner for Logged-in Student */}
      {!isSuperadmin && loggedInStudent && myRankingEntry?.entry && (
        <div className="bg-white border border-[#A7F3D0] rounded-xl p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
              <Trophy className="w-3.5 h-3.5" />
              Peringkat Anda di {loggedInStudent.kelas}
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#0F172A] pt-1">
              {loggedInStudent.name}
            </h2>
            <p className="text-xs text-[#475569]">
              {myRankingEntry.entry.rank !== null
                ? `Posisi #${myRankingEntry.entry.rank} dari ${myRankingEntry.rankedInClass} siswa yang sudah memiliki nilai (total ${myRankingEntry.totalInClass} siswa).`
                : 'Anda belum memiliki nilai lengkap pada filter ini. Selesaikan ujian untuk masuk papan peringkat.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
            <div className="px-2.5 sm:px-3.5 py-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-center">
              <div className="text-[11px] text-[#065F46]">Peringkat</div>
              <div className="text-base sm:text-lg font-semibold text-[#065F46] tabular-nums">
                {myRankingEntry.entry.rank !== null
                  ? `#${myRankingEntry.entry.rank}`
                  : '—'}
              </div>
            </div>
            <div className="px-2.5 sm:px-3.5 py-2.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">
                {isFinalGradeMode
                  ? 'Nilai Akhir'
                  : selectedBabId === 'all'
                  ? 'Total Skor'
                  : 'Nilai Bab'}
              </div>
              <div className="text-base sm:text-lg font-semibold text-[#0F172A] tabular-nums">
                {isFinalGradeMode
                  ? formatGradeNumber(myRankingEntry.entry.finalScore)
                  : selectedBabId === 'all'
                  ? myRankingEntry.entry.totalScore
                  : myRankingEntry.entry.selectedBabScore ?? '—'}
              </div>
            </div>
            <div className="px-2.5 sm:px-3.5 py-2.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center">
              <div className="text-[11px] text-[#475569]">
                {isFinalGradeMode ? 'Ujian Web' : 'Rata-rata'}
              </div>
              <div className="text-base sm:text-lg font-semibold text-[#0F172A] tabular-nums">
                {myRankingEntry.entry.avgScore ?? '—'}
              </div>
            </div>
          </div>
        </div>
      )}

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
            const mainScoreLabel = isFinalGradeMode
              ? 'Nilai Akhir: '
              : selectedBabId === 'all'
              ? 'Total Skor: '
              : 'Nilai Bab: ';
            const mainScoreValue = isFinalGradeMode
              ? formatGradeNumber(entry.finalScore)
              : selectedBabId === 'all'
              ? entry.totalScore
              : entry.selectedBabScore ?? 0;

            return (
              <div
                key={entry.student.id}
                className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${accentClass}`}
              >
                <div className="flex items-start justify-between gap-3">
                  {renderRankBadge(rankNum)}
                  <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                    {entry.completedBabsCount}/{entry.totalBabsForClass} Bab
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5">
                    <div className="text-base font-semibold text-[#0F172A] truncate">
                      {entry.student.name}
                    </div>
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
                    <span className="text-[#475569]">{mainScoreLabel}</span>
                    <strong className="text-base font-semibold text-[#0F172A] tabular-nums">
                      {mainScoreValue}
                    </strong>
                  </div>
                  <div className="text-[#475569] tabular-nums">
                    {isFinalGradeMode ? 'Ujian Web: ' : 'Rata-rata: '}
                    <strong className="text-[#065F46]">{entry.avgScore ?? '—'}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter Bar & Leaderboard Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] rounded-t-xl space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#065F46] shrink-0" />
                <span>
                  {isSuperadmin
                    ? `Papan Peringkat Siswa ${effectiveKelas}`
                    : `Peringkat Kelas ${effectiveKelas} (5 Besar)`}
                  {activeBabMeta ? ` · ${activeBabMeta.kode}` : ' · Keseluruhan'}
                </span>
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {selectedBabId === 'all'
                  ? showSemester1Cols
                    ? effectiveSortMode === 'final_grade'
                      ? 'Urutan berdasarkan Nilai Akhir Semester 1 Reguler 1 (50% Ujian Web + 10% UTS + 40% UAS).'
                      : 'Urutan berdasarkan Total Skor akumulasi nilai terbaik tiap Bab, disertai komponen Nilai Akhir Semester 1 (50% Web · 10% UTS · 40% UAS).'
                    : 'Urutan berdasarkan Total Skor akumulasi nilai terbaik tiap Bab, diikuti nilai rata-rata dan jumlah Bab lulus.'
                  : (
                    <>
                      Urutan berdasarkan nilai terbaik pada {activeBabMeta?.kode} (
                      <span dir="rtl" lang="ar" className="font-arabic leading-[1.9]">
                        {activeBabMeta?.wazanAr}
                      </span>
                      ).
                    </>
                  )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showSemester1Cols && (
                <div
                  role="group"
                  aria-label="Urutkan Peringkat"
                  className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] w-full sm:w-auto"
                >
                  {(
                    [
                      { value: 'total_score', label: 'Skor Bab' },
                      { value: 'final_grade', label: 'Nilai Akhir Sem. 1' },
                    ] as const
                  ).map((opt) => {
                    const active = effectiveSortMode === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSortMode(opt.value)}
                        className={`min-h-[40px] px-3 rounded text-xs font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#065F46] border border-[#A7F3D0]'
                            : 'text-[#475569] hover:text-[#0F172A] border border-transparent'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
              <span className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-semibold text-[#475569] bg-[#F4F0EA] border border-[#D6D3CD] px-3 rounded-lg tabular-nums">
                <Users className="w-3.5 h-3.5 text-[#475569]" />
                {isSuperadmin
                  ? `${scoredEntries.length} / ${fullRankedList.length} berperingkat`
                  : 'Menampilkan 5 Besar'}
              </span>
              {isSuperadmin && (
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh CSV
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Baris 1: Segmented Pill Filters untuk Kelas & Kelompok + Search */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isSuperadmin && (
                <div
                  role="group"
                  aria-label="Filter Kelas Ranking"
                  className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] w-full sm:w-auto"
                >
                  {(
                    [
                      { value: 'Reguler 1', label: 'Reguler 1' },
                      { value: 'Reguler 2', label: 'Reguler 2' },
                    ] as const
                  ).map((opt) => {
                    const active = kelasFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleChangeKelas(opt.value)}
                        className={`min-h-[40px] px-3 rounded text-xs font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#065F46] border border-[#A7F3D0]'
                            : 'text-[#475569] hover:text-[#0F172A] border border-transparent'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {isSuperadmin && (
                <div
                  role="group"
                  aria-label="Filter Kelompok Ranking"
                  className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] w-full sm:w-auto"
                >
                  {(
                    [
                      { value: 'Semua', label: 'Semua' },
                      { value: 'Ikhwan', label: 'Ikhwan' },
                      { value: 'Akhwat', label: 'Akhwat' },
                    ] as const
                  ).map((opt) => {
                    const active = genderFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGenderFilter(opt.value)}
                        className={`min-h-[40px] px-3 rounded text-xs font-semibold transition-all whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#065F46] border border-[#A7F3D0]'
                            : 'text-[#475569] hover:text-[#0F172A] border border-transparent'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Custom Categorized Bab Picker Dropdown */}
              <div
                ref={babDropdownRef}
                className="relative w-full sm:flex-1 sm:min-w-[240px] sm:max-w-[340px]"
              >
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={babMenuOpen}
                  onClick={() => setBabMenuOpen((v) => !v)}
                  className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 rounded-lg border text-left transition-all ${
                    babMenuOpen
                      ? 'bg-white border-[#065F46] ring-2 ring-[#065F46]/15'
                      : 'bg-[#FAF8F4] border-[#D6D3CD] hover:border-[#065F46]/60 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <BookOpen className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
                    {activeBabMeta ? (
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shrink-0">
                          {activeBabMeta.kode}
                        </span>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-base font-semibold leading-[1.9] text-[#0F172A] shrink-0"
                        >
                          {activeBabMeta.wazanAr}
                        </span>
                        <span className="text-[11px] text-[#475569] truncate hidden sm:inline">
                          {activeBabMeta.wazanLatin}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-[#0F172A] truncate">
                        Peringkat Keseluruhan (Semua Bab)
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#475569] shrink-0 transition-transform ${
                      babMenuOpen ? 'rotate-180 text-[#065F46]' : ''
                    }`}
                  />
                </button>

                {babMenuOpen && (
                  <div
                    role="listbox"
                    aria-label="Pilih cakupan Bab peringkat"
                    className="absolute left-0 mt-1.5 w-full sm:w-[420px] max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl z-30 p-2 space-y-2"
                  >
                    <button
                      type="button"
                      role="option"
                      aria-selected={selectedBabId === 'all'}
                      onClick={() => {
                        setSelectedBabId('all');
                        setBabMenuOpen(false);
                      }}
                      className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                        selectedBabId === 'all'
                          ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                          : 'hover:bg-[#F4F0EA] border border-transparent text-[#0F172A]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-[#065F46] text-white flex items-center justify-center shrink-0">
                          <Trophy className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">
                            Peringkat Keseluruhan (Semua Bab)
                          </div>
                          <div className="text-[11px] text-[#475569]">
                            Akumulasi total skor seluruh Bab pada kelas terpilih
                          </div>
                        </div>
                      </div>
                      {selectedBabId === 'all' && (
                        <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                      )}
                    </button>

                    {groupedAvailableBabs.map((group) => (
                      <div key={group.kategori} className="space-y-1">
                        <div className="px-2.5 pt-1.5 pb-0.5 flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                          <span>{group.kategori}</span>
                          <span>{group.items.length} Bab</span>
                        </div>
                        {group.items.map((bab) => {
                          const isSelected = selectedBabId === bab.id;
                          return (
                            <button
                              key={bab.id}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => {
                                setSelectedBabId(bab.id);
                                setBabMenuOpen(false);
                              }}
                              className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg text-left transition-colors ${
                                isSelected
                                  ? 'bg-[#ECFDF5] border border-[#A7F3D0]'
                                  : 'hover:bg-[#F4F0EA] border border-transparent'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border shrink-0 ${
                                    isSelected
                                      ? 'bg-[#065F46] text-white border-[#065F46]'
                                      : 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
                                  }`}
                                >
                                  {bab.kode}
                                </span>
                                <span
                                  dir="rtl"
                                  lang="ar"
                                  className="font-arabic text-lg font-semibold leading-[1.9] text-[#0F172A] shrink-0"
                                >
                                  {bab.wazanAr}
                                </span>
                                <span className="text-[11px] text-[#475569] truncate">
                                  {bab.wazanLatin}
                                </span>
                              </div>
                              {isSelected && (
                                <Check className="w-4 h-4 text-[#065F46] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pencarian Siswa (Admin) */}
              {isSuperadmin && (
                <div className="relative w-full sm:flex-1 sm:min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    aria-label="Cari nama siswa atau kota"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama siswa atau kota..."
                    className="w-full min-h-[44px] pl-9 pr-11 text-xs bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg text-[#0F172A] placeholder:text-[#64748B] focus-visible:bg-white focus-visible:border-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
          Geser tabel ke kanan untuk melihat semua kolom →
        </div>

        <div className="overflow-x-auto rounded-b-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-[11px] font-semibold text-[#475569]">
                <th className="py-3 px-3 sm:px-4 w-[76px] min-w-[76px] max-w-[76px] md:sticky md:left-0 md:z-10 bg-[#F4F0EA]">
                  Peringkat
                </th>
                <th className="py-3 px-3 sm:px-4 min-w-[168px] sm:min-w-[210px] md:sticky md:left-[76px] md:z-10 bg-[#F4F0EA] md:border-r md:border-[#D6D3CD] md:shadow-[2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                  Nama Siswa
                </th>
                <th className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">Progres Bab</th>
                <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                  {showSemester1Cols ? 'Web (50%)' : 'Rata-rata'}
                </th>
                {showSemester1Cols && (
                  <>
                    <th className="py-3 px-3 text-right whitespace-nowrap">
                      UTS Sem. 1 (10%)
                    </th>
                    <th className="py-3 px-3 text-right whitespace-nowrap">
                      UAS Sem. 1 (40%)
                    </th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                      Nilai Akhir Sem. 1
                    </th>
                  </>
                )}
                <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                  {selectedBabId === 'all' ? 'Total Skor' : 'Nilai Bab'}
                </th>
                <th className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">Status KKM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E4DE] text-xs">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={showSemester1Cols ? 9 : 6}
                    className="py-10 text-center text-[#475569]"
                  >
                    {isSuperadmin
                      ? 'Tidak ada siswa yang sesuai dengan filter pencarian.'
                      : 'Belum ada siswa yang masuk 5 besar peringkat pada filter ini.'}
                  </td>
                </tr>
              ) : (
                visibleRows.map(renderStudentRow)
              )}
              {pinnedMyRow && (
                <>
                  <tr className="bg-[#F4F0EA]">
                    <td
                      colSpan={showSemester1Cols ? 9 : 6}
                      className="py-2 px-4 text-[11px] font-semibold text-[#475569] text-center"
                    >
                      {visibleRows.length > 0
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
