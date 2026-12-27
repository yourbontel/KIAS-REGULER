import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  Check,
  ChevronDown,
  Eye,
  Lock,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  PASSING_SCORE,
  QuizAttempt,
  Student,
  StudentClass,
  StudentGender,
} from '../data/students';
import { ALL_SHOROF_BABS, ShorofBab, getBabsForClass } from '../data/shorofData';
import {
  ISTILAHI_SECTIONS,
  LUGHAWI_SECTIONS,
  getExamQuestionCount,
} from '../utils/quizGenerator';
import { BabScoreSummary, summarizeBabAttempts } from '../utils/babScores';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  isBabOpen,
  isExamSectionOpen,
  isBabWithinSemester1,
} from '../utils/examAccess';
import { buildExamUrl, buildReviewUrl } from '../utils/examSession';
import { Reguler2BabExamRunner } from './Reguler2BabExamRunner';

const CLASS_OPTIONS: StudentClass[] = ['Reguler 1', 'Reguler 2'];

const ClassDropdown = ({
  value,
  onChange,
}: {
  value: StudentClass;
  onChange: (value: StudentClass) => void;
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Kelas"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full min-h-[40px] items-center justify-between gap-2 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] px-3 text-left text-xs font-semibold text-[#0F172A] transition hover:border-[#065F46] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]"
      >
        <span>{value}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#475569] transition-transform ${
            open ? 'rotate-180 text-[#065F46]' : ''
          }`}
        />
      </button>
      {open && (
        <div
          role="listbox"
          aria-label="Pilih kelas"
          className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-xl border border-[#D6D3CD] bg-white p-1.5 shadow-lg shadow-[#0F172A]/10"
        >
          {CLASS_OPTIONS.map((option) => {
            const selected = option === value;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`flex w-full min-h-[40px] items-center justify-between rounded-lg px-3 text-left text-xs transition ${
                  selected
                    ? 'bg-[#ECFDF5] font-semibold text-[#065F46]'
                    : 'text-[#475569] hover:bg-[#F4F0EA] hover:text-[#0F172A]'
                }`}
              >
                {option}
                {selected && <Check className="h-3.5 w-3.5 text-[#065F46]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface BabExamViewProps {
  students: Student[];
  selectedStudentId: string;
  onSelectStudent: (id: string) => void;
  filterClass: StudentClass;
  onChangeClass: (c: StudentClass) => void;
  filterGender: StudentGender;
  onChangeGender: (g: StudentGender) => void;
  attempts: QuizAttempt[];
  examAccess?: ExamAccessConfig;
  lockedStudent?: Student;
  requestedBabId?: string | null;
  onClearRequestedBab?: () => void;
  canAccessReguler2Exam?: boolean;
  canGradeReguler2Lisan?: boolean;
  onActiveExamChange?: (active: boolean) => void;
}

export const BabExamView: React.FC<BabExamViewProps> = ({
  students,
  selectedStudentId,
  onSelectStudent,
  filterClass,
  onChangeClass,
  filterGender,
  onChangeGender,
  attempts,
  examAccess = DEFAULT_EXAM_ACCESS,
  lockedStudent,
  requestedBabId,
  onClearRequestedBab,
  canAccessReguler2Exam = false,
  canGradeReguler2Lisan = false,
  onActiveExamChange,
}) => {
  const [studentSearch, setStudentSearch] = useState('');
  const [openSectionDropdown, setOpenSectionDropdown] = useState<string | null>(null);
  const [pendingStartSection, setPendingStartSection] = useState<{
    bab: ShorofBab;
    sectionNumber: number;
    sectionTitle: string;
    groupName: string;
    localNumber: number;
    questionCount: number;
  } | null>(null);

  const filteredGroupStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (s.kelas !== filterClass || s.gender !== filterGender) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.kota.toLowerCase().includes(q);
    });
  }, [students, filterClass, filterGender, studentSearch]);

  const activeStudent = useMemo(
    () =>
      lockedStudent ||
      students.find((s) => s.id === selectedStudentId) ||
      filteredGroupStudents[0] ||
      students[0],
    [lockedStudent, students, selectedStudentId, filteredGroupStudents]
  );

  const activeClass: StudentClass = activeStudent?.kelas || filterClass;
  const activeBabs = useMemo(
    () =>
      getBabsForClass(activeClass).filter((bab) =>
        isBabWithinSemester1(examAccess, activeClass, bab.id)
      ),
    [activeClass, examAccess]
  );

  const groupedBabs = useMemo(() => {
    const groups: { kategori: ShorofBab['kategori']; items: ShorofBab[] }[] = [];
    activeBabs.forEach((bab) => {
      const existing = groups.find((g) => g.kategori === bab.kategori);
      if (existing) {
        existing.items.push(bab);
      } else {
        groups.push({ kategori: bab.kategori, items: [bab] });
      }
    });
    return groups;
  }, [activeBabs]);

  // Sync selected student in admin mode if cohort changes
  useEffect(() => {
    if (lockedStudent) return;
    if (
      activeStudent &&
      (activeStudent.kelas !== filterClass || activeStudent.gender !== filterGender)
    ) {
      const first = students.find(
        (s) => s.kelas === filterClass && s.gender === filterGender
      );
      if (first) onSelectStudent(first.id);
    }
  }, [
    lockedStudent,
    filterClass,
    filterGender,
    activeStudent,
    students,
    onSelectStudent,
  ]);

  const startExamForBab = (bab: ShorofBab, sectionNumber?: number) => {
    if (!isExamSectionOpen(examAccess, activeClass, bab.id, sectionNumber ?? null)) {
      return;
    }
    if (!isBabWithinSemester1(examAccess, activeClass, bab.id)) return;
    if (
      bab.sectionedExam &&
      sectionNumber &&
      activeStudent &&
      attempts.some(
        (a) =>
          a.studentId === activeStudent.id &&
          a.babId === bab.id &&
          a.sectionNumber === sectionNumber
      )
    ) {
      return;
    }
    const targetUrl = buildExamUrl({
      babId: bab.id,
      sectionNumber: bab.sectionedExam && sectionNumber ? sectionNumber : null,
      studentId: !lockedStudent ? activeStudent?.id : null,
    });
    window.location.assign(targetUrl);
  };

  const openAttemptReview = (attempt: QuizAttempt) => {
    const targetUrl = buildReviewUrl({
      attemptId: attempt.id,
      studentId: !lockedStudent ? activeStudent?.id : null,
      returnSection: 'practice',
    });
    window.location.assign(targetUrl);
  };

  // Escape closes start-section verification modal
  useEffect(() => {
    if (!pendingStartSection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPendingStartSection(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingStartSection]);

  // Jump to a specific bab from another tab (e.g. Nilai Saya):
  // Expand the 12-section picker instead of bypassing the 1-attempt verification modal.
  useEffect(() => {
    if (!requestedBabId) return;
    const targetBab =
      activeBabs.find((b) => b.id === requestedBabId) ||
      ALL_SHOROF_BABS.find((b) => b.id === requestedBabId);
    if (targetBab) {
      if (targetBab.sectionedExam) {
        setOpenSectionDropdown(targetBab.id);
        window.requestAnimationFrame(() => {
          document
            .getElementById(`bab-card-${targetBab.id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else if (isExamSectionOpen(examAccess, activeClass, targetBab.id, null)) {
        startExamForBab(targetBab);
      }
    }
    onClearRequestedBab?.();
  }, [requestedBabId, activeBabs, activeClass, examAccess, onClearRequestedBab]);

  const studentAttempts = useMemo(
    () => attempts.filter((a) => a.studentId === activeStudent?.id),
    [attempts, activeStudent]
  );

  const babStatsMap = useMemo(() => {
    const map: Record<string, BabScoreSummary> = {};
    activeBabs.forEach((bab) => {
      map[bab.id] = summarizeBabAttempts(bab, studentAttempts);
    });
    return map;
  }, [activeBabs, studentAttempts]);

  const overallSummary = useMemo(() => {
    const completedBabs = activeBabs.filter(
      (b) => babStatsMap[b.id]?.bestScore != null
    );
    const passedBabs = activeBabs.filter((b) => babStatsMap[b.id]?.passed);
    const avgBest =
      completedBabs.length > 0
        ? Math.round(
            completedBabs.reduce(
              (sum, b) => sum + (babStatsMap[b.id]?.bestScore ?? 0),
              0
            ) / completedBabs.length
          )
        : 0;
    return {
      completedCount: completedBabs.length,
      passedCount: passedBabs.length,
      totalBabs: activeBabs.length,
      avgBest,
    };
  }, [activeBabs, babStatsMap]);

  const isReguler2Unified = activeClass === 'Reguler 2' && canAccessReguler2Exam;

  return (
    <div className={isReguler2Unified ? 'space-y-5' : 'space-y-8'}>
      {/* Top Student Context & Score Summary */}
      {isReguler2Unified ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div
            className={`${
              lockedStudent ? 'lg:col-span-12' : 'lg:col-span-8'
            } bg-white border border-[#D6D3CD] rounded-xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3`}
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-semibold text-[#0F172A] text-sm">{activeStudent?.name}</span>
              <span className="text-[#D6D3CD]" aria-hidden="true">|</span>
              <span className="font-semibold text-[#065F46]">{activeStudent?.kelas}</span>
              <span className="text-[#475569]">· Kelompok {activeStudent?.gender}</span>
              {activeStudent?.kota && activeStudent.kota !== '-' && (
                <span className="text-[#475569]">· {activeStudent.kota}</span>
              )}
            </div>
            {!lockedStudent || activeStudent?.id.startsWith('demo-') ? (
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-[11px] font-semibold">
                Pratinjau Admin &amp; Demo Reguler 2
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-[11px] font-semibold">
                Ujian Resmi Reguler 2
              </span>
            )}
          </div>

          {!lockedStudent && (
            <div className="lg:col-span-4 bg-white border border-[#D6D3CD] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-[#0F172A]">Pilih Peserta Ujian (Admin)</h3>
                <span className="text-[11px] text-[#475569] tabular-nums">
                  {filteredGroupStudents.length} Siswa
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <ClassDropdown value={filterClass} onChange={onChangeClass} />
                <select
                  aria-label="Kelompok"
                  value={filterGender}
                  onChange={(e) => onChangeGender(e.target.value as StudentGender)}
                  className="min-h-[40px] px-2.5 text-base sm:text-xs bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A]"
                >
                  <option value="Ikhwan">Ikhwan</option>
                  <option value="Akhwat">Akhwat</option>
                </select>
              </div>
              <select
                aria-label="Pilih Siswa"
                value={activeStudent?.id || ''}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="w-full min-h-[44px] px-2.5 text-base sm:text-xs font-medium bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A]"
              >
                {filteredGroupStudents.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        <div
          className={`${
            lockedStudent ? 'lg:col-span-12' : 'lg:col-span-8'
          } bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-6 flex flex-col justify-between gap-5`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] mb-1">
                <span className="font-semibold text-[#065F46]">
                  {activeStudent?.kelas}
                </span>
                <span aria-hidden="true">·</span>
                <span>Kelompok {activeStudent?.gender}</span>
                {activeStudent?.kota && activeStudent.kota !== '-' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeStudent.kota}</span>
                  </>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#0F172A]">
                {activeStudent?.name}
              </h2>
              <p className="text-xs text-[#475569] mt-1">
                {activeClass === 'Reguler 2' && canAccessReguler2Exam
                  ? `Ujian Utama Shorof Reguler 2 (Tashrif Istilahi Bab 1 & Bab 2 · 4 Format Tulis + 3 Mode Lisan, KKM ${PASSING_SCORE}).`
                  : `Pilih salah satu Bab di bawah ini untuk mengerjakan ujian (12 Bagian: 6 Tashrif Istilahi + 6 Tashrif Lughawi, KKM ${PASSING_SCORE}).`}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto sm:flex sm:items-center sm:gap-3">
              <div className="px-2.5 sm:px-4 py-2.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center">
                <div className="text-[11px] text-[#475569]">Bab Selesai</div>
                <div className="text-sm sm:text-base font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {overallSummary.completedCount} / {overallSummary.totalBabs}
                </div>
              </div>
              <div className="px-2.5 sm:px-4 py-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-center">
                <div className="text-[11px] text-[#065F46]">Bab Lulus</div>
                <div className="text-sm sm:text-base font-semibold text-[#065F46] tabular-nums mt-0.5">
                  {overallSummary.passedCount} Bab
                </div>
              </div>
              <div className="px-2.5 sm:px-4 py-2.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center">
                <div className="text-[11px] text-[#475569]">Rata-rata</div>
                <div className="text-sm sm:text-base font-semibold text-[#0F172A] tabular-nums mt-0.5">
                  {overallSummary.completedCount > 0
                    ? overallSummary.avgBest
                    : '—'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Admin-only Student Switcher */}
        {!lockedStudent && (
          <div className="lg:col-span-4 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Pilih Peserta Ujian (Admin)
              </h3>
              <span className="text-[11px] text-[#475569] tabular-nums">
                {filteredGroupStudents.length} Siswa
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <ClassDropdown value={filterClass} onChange={onChangeClass} />
              <select
                aria-label="Kelompok"
                value={filterGender}
                onChange={(e) => onChangeGender(e.target.value as StudentGender)}
                className="min-h-[40px] px-2.5 text-base sm:text-xs bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A]"
              >
                <option value="Ikhwan">Ikhwan</option>
                <option value="Akhwat">Akhwat</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Cari nama siswa..."
                className="w-full min-h-[40px] pl-9 pr-3 text-base sm:text-xs bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569]"
              />
            </div>

            <select
              aria-label="Pilih Siswa"
              value={activeStudent?.id || ''}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="w-full min-h-[44px] px-2.5 text-base sm:text-xs font-medium bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A]"
            >
              {filteredGroupStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      )}

      {/* Grid of All Babs grouped by Kategori */}
      <div className="space-y-6">
        {!isReguler2Unified && (
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <BookOpenCheck className="w-4 h-4 text-[#065F46] shrink-0" />
              <h3 className="text-base font-semibold text-[#0F172A]">
                {`Daftar Ujian Per Bab ${activeClass} (${activeBabs.length} Bab)`}
              </h3>
            </div>
            {canAccessReguler2Exam && activeClass !== 'Reguler 2' && (
              <button
                type="button"
                onClick={() => onChangeClass('Reguler 2')}
                className="inline-flex items-center gap-1 min-h-[40px] rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] px-3 text-xs font-semibold text-[#065F46] transition-colors"
              >
                Buka Ujian Utama Reguler 2 →
              </button>
            )}
          </div>
          <p className="text-xs text-[#475569]">
            12 Bagian per Bab: 6 Tashrif Istilahi + 6 Tashrif Lughawi (KKM {PASSING_SCORE}).
          </p>
        </div>
        )}

        {activeClass === 'Reguler 2' && canAccessReguler2Exam ? (
          <Reguler2BabExamRunner
            canGradeLisan={canGradeReguler2Lisan}
            onActiveExamChange={onActiveExamChange}
          />
        ) : groupedBabs.length === 0 ? (
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-8 text-center space-y-1.5">
            <div className="text-sm font-semibold text-[#0F172A]">
              Belum Ada Soal Ujian untuk {activeClass}
            </div>
            <p className="text-xs text-[#475569]">
              Soal ujian yang tersedia saat ini dikhususkan untuk kelas Reguler 1. Soal untuk {activeClass} belum ditambahkan.
            </p>
          </div>
        ) : (
          groupedBabs.map((group) => (
            <div key={group.kategori} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#D6D3CD] pb-2">
                <h4 className="text-sm font-semibold text-[#0F172A]">{group.kategori}</h4>
                <span className="text-[11px] font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                  {group.items.length} Bab
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {group.items.map((bab) => {
                  const stat: BabScoreSummary = babStatsMap[bab.id] ?? {
                    attemptCount: 0,
                    bestScore: null,
                    latestScore: null,
                    latestTime: null,
                    passed: false,
                    sectioned: false,
                    completedSections: 0,
                    totalSections: 0,
                    sectionBest: {},
                    sectionAttemptCount: {},
                  };
                  const hasAttempt = stat.attemptCount > 0;

                  // Bab dengan 12 Bagian yang dikerjakan satu per satu
                  if (bab.sectionedExam) {
                    const perSection = bab.questionsPerSection ?? 10;
                    return (
                      <div
                        key={bab.id}
                        id={`bab-card-${bab.id}`}
                        className="md:col-span-2 xl:col-span-3 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 space-y-5 scroll-mt-24"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-2 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                                {bab.kode}
                              </span>
                              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                                Dikerjakan per Bagian
                              </span>
                              {stat.bestScore !== null ? (
                                <span
                                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${
                                    stat.passed
                                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                      : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                  }`}
                                >
                                  {stat.passed ? 'Lulus' : 'Belum Lulus'}
                                </span>
                              ) : (
                                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                                  {stat.completedSections === 0
                                    ? 'Belum Ujian'
                                    : `${stat.completedSections}/${stat.totalSections} Bagian selesai`}
                                </span>
                              )}
                              {!isBabOpen(examAccess, bab.id) && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                                  <Lock className="w-3 h-3" />
                                  Akses Ditutup
                                </span>
                              )}
                            </div>
                            <div>
                              <div
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-2xl font-semibold leading-[2.0] py-0.5 text-[#0F172A] text-right"
                              >
                                {bab.wazanAr}
                              </div>
                              <div className="text-xs font-semibold text-[#0F172A] mt-0.5">
                                {bab.namaBab}
                              </div>
                              <div className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                                {bab.kaidahAinFiil}
                              </div>
                            </div>
                          </div>

                          <div className="px-4 py-2.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center shrink-0">
                            <div className="text-[11px] text-[#475569]">
                              Nilai Bab (Rata-rata 12 Bagian)
                            </div>
                            <div
                              className={`text-xl font-semibold tabular-nums mt-0.5 ${
                                stat.bestScore === null
                                  ? 'text-[#475569]'
                                  : stat.passed
                                  ? 'text-[#065F46]'
                                  : 'text-[#991B1B]'
                              }`}
                            >
                              {stat.bestScore ?? '—'}
                            </div>
                            <div className="text-[11px] text-[#475569]">
                              {stat.bestScore === null
                                ? 'Selesaikan ke-12 Bagian'
                                : `KKM ${PASSING_SCORE}`}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <button
                            type="button"
                            aria-expanded={openSectionDropdown === bab.id}
                            onClick={() =>
                              setOpenSectionDropdown((prev) =>
                                prev === bab.id ? null : bab.id
                              )
                            }
                            className={`w-full min-h-[44px] flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
                              openSectionDropdown === bab.id
                                ? 'bg-white border-[#065F46] ring-2 ring-[#065F46]/15'
                                : 'bg-[#F4F0EA] border-[#D6D3CD] hover:border-[#065F46]/60 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-lg bg-[#065F46] text-white flex items-center justify-center shrink-0">
                                <BookOpenCheck className="w-3.5 h-3.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[#0F172A]">
                                  Daftar 12 Bagian (Istilahi &amp; Lughawi)
                                </div>
                                <div className="text-[11px] text-[#475569]">
                                  Buka untuk memilih Bagian yang ingin dikerjakan
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[11px] font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] px-2.5 py-0.5 rounded tabular-nums">
                                {stat.completedSections}/{stat.totalSections} Bagian selesai
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 text-[#475569] shrink-0 transition-transform ${
                                  openSectionDropdown === bab.id
                                    ? 'rotate-180 text-[#065F46]'
                                    : ''
                                }`}
                              />
                            </div>
                          </button>

                          {openSectionDropdown === bab.id && (
                            <div className="space-y-4">
                              {[
                                {
                                  key: 'istilahi',
                                  label: 'Tashrif Istilahi (Bagian 1–6)',
                                  sections: ISTILAHI_SECTIONS,
                                },
                                {
                                  key: 'lughawi',
                                  label: 'Tashrif Lughawi (Bagian 1–6)',
                                  sections: LUGHAWI_SECTIONS,
                                },
                              ].map((secGroup) => (
                                <div key={secGroup.key} className="space-y-2">
                                  <div className="text-[11px] font-semibold text-[#065F46]">
                                    {secGroup.label}
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                    {secGroup.sections.map((sec) => {
                                      const sectionNo = sec.number;
                                      const best = stat.sectionBest[sectionNo];
                                      const tries = stat.sectionAttemptCount[sectionNo] ?? 0;
                                      const done = best !== undefined;
                                      const sectionPassed = done && best >= PASSING_SCORE;
                                      const sectionAttempt = studentAttempts.find(
                                        (a) =>
                                          a.babId === bab.id &&
                                          a.sectionNumber === sectionNo
                                      );
                                      return (
                                        <div
                                          key={sectionNo}
                                          className="border border-[#D6D3CD] rounded-lg p-4 flex flex-col justify-between gap-3 bg-[#FAF8F4]"
                                        >
                                          <div className="space-y-1.5">
                                            <div className="flex items-center justify-between gap-2">
                                              <span className="text-[11px] font-semibold text-[#0F172A]">
                                                Bagian {sec.localNumber}
                                              </span>
                                              {done ? (
                                                <span
                                                  className={`text-[11px] font-semibold px-2 py-0.5 rounded border tabular-nums ${
                                                    sectionPassed
                                                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                                      : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                                  }`}
                                                >
                                                  Nilai {best}
                                                </span>
                                              ) : (
                                                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-white text-[#475569] border border-[#E7E4DE]">
                                                  Belum dikerjakan
                                                </span>
                                              )}
                                            </div>
                                            <div className="text-xs font-semibold text-[#0F172A] leading-snug">
                                              {sec.title.replace(/^Bagian \d+:\s*/, '')}
                                            </div>
                                            <div className="text-[11px] text-[#475569]">
                                              <span className="tabular-nums">{perSection}</span> soal
                                              {tries > 0 ? ' · Sudah dikerjakan' : ''}
                                            </div>
                                          </div>
                                          {done ? (
                                            <button
                                              type="button"
                                              disabled={!sectionAttempt}
                                              onClick={() =>
                                                sectionAttempt &&
                                                openAttemptReview(sectionAttempt)
                                              }
                                              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 text-white transition-colors"
                                            >
                                              <Eye className="w-3.5 h-3.5" />
                                              Lihat Jawaban
                                            </button>
                                          ) : !isExamSectionOpen(
                                              examAccess,
                                              activeClass,
                                              bab.id,
                                              sectionNo
                                            ) ? (
                                            <button
                                              type="button"
                                              disabled
                                              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3 text-xs font-semibold rounded-lg bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] cursor-not-allowed"
                                            >
                                              <Lock className="w-3.5 h-3.5" />
                                              Soal Ditutup
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setPendingStartSection({
                                                  bab,
                                                  sectionNumber: sectionNo,
                                                  sectionTitle: sec.title.replace(
                                                    /^Bagian \d+:\s*/,
                                                    ''
                                                  ),
                                                  groupName: sec.groupName,
                                                  localNumber: sec.localNumber,
                                                  questionCount: perSection,
                                                })
                                              }
                                              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3 text-xs font-semibold rounded-lg transition-colors bg-[#065F46] hover:bg-[#064E3B] text-white"
                                            >
                                              <Play className="w-3.5 h-3.5" />
                                              Mulai Bagian {sec.localNumber}
                                            </button>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={bab.id}
                      id={`bab-card-${bab.id}`}
                      className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-5 hover:border-[#065F46]/50 transition-colors scroll-mt-24"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                            {bab.kode}
                          </span>
                          {hasAttempt ? (
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${
                                stat.passed
                                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                              }`}
                            >
                              {stat.passed ? 'Lulus' : 'Belum Lulus'}
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                              Belum Ujian
                            </span>
                          )}
                        </div>

                        <div>
                          <div
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-2xl font-semibold leading-[2.0] py-0.5 text-[#0F172A] text-right"
                          >
                            {bab.wazanAr}
                          </div>
                          <div className="text-xs font-semibold text-[#0F172A] mt-0.5">
                            {bab.namaBab}
                          </div>
                          <div className="text-[11px] text-[#475569] mt-1 leading-relaxed">
                            {bab.kaidahAinFiil}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#E7E4DE] space-y-3">
                        {hasAttempt ? (
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <span className="text-[#475569]">Nilai Terbaik: </span>
                              <strong
                                className={`text-sm tabular-nums ${
                                  stat.passed ? 'text-[#065F46]' : 'text-[#991B1B]'
                                }`}
                              >
                                {stat.bestScore}
                              </strong>
                              <span className="text-[#475569]"> / 100</span>
                            </div>
                            <div className="text-[11px] text-[#475569] tabular-nums">
                              {stat.attemptCount}x ujian
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-[11px] text-[#475569]">
                            <span>{getExamQuestionCount(bab.id)} Soal Pilihan Ganda</span>
                            <span className="inline-flex items-center gap-1">
                              <Award className="w-3.5 h-3.5 text-[#475569]" />
                              KKM {PASSING_SCORE}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-col gap-2">
                          {!isExamSectionOpen(examAccess, activeClass, bab.id, null) ? (
                            <button
                              type="button"
                              disabled
                              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-xs font-semibold rounded-lg bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] cursor-not-allowed"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              Soal Ditutup Admin
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => startExamForBab(bab)}
                              className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 text-xs font-semibold rounded-lg transition-colors ${
                                hasAttempt
                                  ? 'bg-[#0F172A] hover:bg-[#1E293B] text-white'
                                  : 'bg-[#065F46] hover:bg-[#064E3B] text-white'
                              }`}
                            >
                              {hasAttempt ? (
                                <>
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Ujian Ulang {bab.kode}
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  Mulai Ujian {bab.kode}
                                </>
                              )}
                            </button>
                          )}
                          {hasAttempt &&
                            (() => {
                              const latestAttempt = studentAttempts.find(
                                (a) => a.babId === bab.id
                              );
                              if (!latestAttempt) return null;
                              return (
                                <button
                                  type="button"
                                  onClick={() => openAttemptReview(latestAttempt)}
                                  className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Lihat Jawaban Terakhir
                                </button>
                              );
                            })()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Popup Verifikasi Mulai Ujian Bagian */}
      {pendingStartSection && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setPendingStartSection(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-section-confirm-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl"
          >
            <div className="px-5 py-4 border-b border-[#FDE68A] flex items-center justify-between gap-3 bg-[#FEF3C7]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-white text-[#92400E] border border-[#FDE68A] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="start-section-confirm-title"
                    className="text-sm font-semibold text-[#0F172A]"
                  >
                    Verifikasi Mulai Ujian Bagian
                  </h2>
                  <p className="text-[11px] text-[#92400E]">
                    Pastikan Anda siap sebelum memulai ujian
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingStartSection(null)}
                aria-label="Tutup verifikasi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/70 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1.5">
                <div className="text-[11px] font-semibold text-[#065F46]">
                  {pendingStartSection.bab.kode} · {pendingStartSection.groupName} Bagian{' '}
                  {pendingStartSection.localNumber}
                </div>
                <div className="text-sm font-semibold text-[#0F172A]">
                  {pendingStartSection.sectionTitle}
                </div>
                <div className="text-xs text-[#475569]">
                  <span className="tabular-nums">{pendingStartSection.questionCount}</span> soal pilihan ganda
                  {activeStudent ? ` · Siswa: ${activeStudent.name}` : ''}
                </div>
              </div>

              <div className="text-xs text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-3.5 py-2.5 leading-relaxed">
                <strong>Perhatian:</strong> Setiap bagian hanya boleh dikerjakan{' '}
                <strong>1 (satu) kali</strong> dan tidak dapat diulang. Pastikan Anda sudah
                siap mengerjakan seluruh soal hingga selesai.
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingStartSection(null)}
                  className="flex-1 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = pendingStartSection;
                    setPendingStartSection(null);
                    startExamForBab(target.bab, target.sectionNumber);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  Ya, Mulai Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
