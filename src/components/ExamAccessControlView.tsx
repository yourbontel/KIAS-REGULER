import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  Check,
  Lock,
  LockOpen,
  ShieldCheck,
} from 'lucide-react';
import type { StudentClass } from '../data/students';
import { getBabsForClass, type ShorofBab } from '../data/shorofData';
import {
  ISTILAHI_SECTIONS,
  LUGHAWI_SECTIONS,
} from '../utils/quizGenerator';
import { SECTION_NUMBERS as SECTION_NUMBERS_LIST } from '../utils/babScores';
import {
  ExamAccessConfig,
  isBabOpen,
  isExamSectionOpen,
  isSectionOpen,
  isTashrifTypeOpen,
  sectionAccessKey,
  tashrifAccessKey,
  isBabWithinSemester1,
  type TashrifType,
} from '../utils/examAccess';

interface ExamAccessControlViewProps {
  examAccess: ExamAccessConfig;
  selectedClass?: StudentClass;
  onChangeClass?: (kelas: StudentClass) => void;
  onUpdateExamAccess: (nextConfig: ExamAccessConfig) => Promise<void>;
  saving?: boolean;
}

export const ExamAccessControlView: React.FC<ExamAccessControlViewProps> = ({
  examAccess,
  selectedClass: controlledClass,
  onChangeClass,
  onUpdateExamAccess,
  saving = false,
}) => {
  const [selectedClass, setSelectedClass] = useState<StudentClass>(
    controlledClass ?? 'Reguler 1'
  );
  const [expandedBabId, setExpandedBabId] = useState<string | null>(null);
  const [isSemesterBabMenuOpen, setIsSemesterBabMenuOpen] = useState(false);
  const [activeOptionIndex, setActiveOptionIndex] = useState<number>(0);

  useEffect(() => {
    if (controlledClass) {
      setSelectedClass(controlledClass);
    }
  }, [controlledClass]);

  useEffect(() => {
    if (!isSemesterBabMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSemesterBabMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSemesterBabMenuOpen]);

  const handleSelectClass = (kelas: StudentClass) => {
    setSelectedClass(kelas);
    onChangeClass?.(kelas);
  };

  const classBabs = useMemo(() => getBabsForClass(selectedClass), [selectedClass]);

  const semesterDropdownOptions = useMemo(
    () => [
      { id: '', label: 'Semua bab' },
      ...classBabs.map((b) => ({ id: b.id, label: b.kode })),
    ],
    [classBabs]
  );

  useEffect(() => {
    if (!isSemesterBabMenuOpen) return;
    const selectedIdx = semesterDropdownOptions.findIndex(
      (opt) => opt.id === (examAccess.semester1EndBabId || '')
    );
    setActiveOptionIndex(selectedIdx >= 0 ? selectedIdx : 0);
  }, [isSemesterBabMenuOpen, semesterDropdownOptions, examAccess.semester1EndBabId]);

  const handleSemesterMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isSemesterBabMenuOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveOptionIndex((prev) =>
        Math.min(prev + 1, semesterDropdownOptions.length - 1)
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveOptionIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveOptionIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveOptionIndex(semesterDropdownOptions.length - 1);
    } else if (e.key === 'Enter' && e.currentTarget === e.target) {
      e.preventDefault();
    } else if (
      e.key === 'Enter' &&
      (e.target as HTMLElement)?.id === 'semester1-end-bab'
    ) {
      const picked = semesterDropdownOptions[activeOptionIndex];
      if (picked) {
        e.preventDefault();
        handleSemester1EndBabChange(picked.id);
        setIsSemesterBabMenuOpen(false);
      }
    }
  };

  const groupedBabs = useMemo(() => {
    const groups: { kategori: ShorofBab['kategori']; items: ShorofBab[] }[] = [];
    classBabs.forEach((bab) => {
      const existing = groups.find((g) => g.kategori === bab.kategori);
      if (existing) existing.items.push(bab);
      else groups.push({ kategori: bab.kategori, items: [bab] });
    });
    return groups;
  }, [classBabs]);

  const openBabsCount = classBabs.filter(
    (b) => isBabOpen(examAccess, b.id) && isBabWithinSemester1(examAccess, selectedClass, b.id)
  ).length;

  const handleSemester1EndBabChange = (babId: string) => {
    void onUpdateExamAccess({
      ...examAccess,
      semester1EndBabId: babId || undefined,
    });
  };

  const handleToggleTashrifType = (type: TashrifType) => {
    const key = tashrifAccessKey(selectedClass, type);
    void onUpdateExamAccess({
      babs: { ...examAccess.babs },
      sections: { ...examAccess.sections },
      tashrifTypes: {
        ...examAccess.tashrifTypes,
        [key]: examAccess.tashrifTypes[key] === false,
      },
      semester1EndBabId: examAccess.semester1EndBabId,
    });
  };

  const handleToggleBab = (bab: ShorofBab) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, bab.id)) return;
    const currentlyOpen = isBabOpen(examAccess, bab.id);
    const nextBabs = { ...examAccess.babs, [bab.id]: !currentlyOpen };
    void onUpdateExamAccess({
      babs: nextBabs,
      sections: { ...examAccess.sections },
      tashrifTypes: { ...examAccess.tashrifTypes },
      semester1EndBabId: examAccess.semester1EndBabId,
    });
  };

  const handleToggleAllBabsInClass = (open: boolean) => {
    const nextBabs = { ...examAccess.babs };
    const nextSections = { ...examAccess.sections };
    classBabs.forEach((bab) => {
      if (open && !isBabWithinSemester1(examAccess, selectedClass, bab.id)) return;
      nextBabs[bab.id] = open;
      if (bab.sectionedExam) {
        SECTION_NUMBERS_LIST.forEach((n) => {
          nextSections[sectionAccessKey(bab.id, n)] = open;
        });
      }
    });
    void onUpdateExamAccess({
      babs: nextBabs,
      sections: nextSections,
      tashrifTypes: { ...examAccess.tashrifTypes },
      semester1EndBabId: examAccess.semester1EndBabId,
    });
  };

  const handleToggleSection = (babId: string, sectionNumber: number) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, babId)) return;
    if (!isTashrifTypeOpen(examAccess, selectedClass, sectionNumber)) return;
    const currentlyOpen = isSectionOpen(examAccess, babId, sectionNumber);
    const nextBabs = { ...examAccess.babs };
    if (!currentlyOpen && !isBabOpen(examAccess, babId)) {
      nextBabs[babId] = true;
    }
    const nextSections = {
      ...examAccess.sections,
      [sectionAccessKey(babId, sectionNumber)]: !currentlyOpen,
    };
    void onUpdateExamAccess({
      babs: nextBabs,
      sections: nextSections,
      tashrifTypes: { ...examAccess.tashrifTypes },
      semester1EndBabId: examAccess.semester1EndBabId,
    });
  };

  const handleToggleAllSectionsForBab = (babId: string, open: boolean) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, babId)) return;
    const nextBabs = { ...examAccess.babs, [babId]: open };
    const nextSections = { ...examAccess.sections };
    SECTION_NUMBERS_LIST.forEach((n) => {
      nextSections[sectionAccessKey(babId, n)] = open;
    });
    void onUpdateExamAccess({
      babs: nextBabs,
      sections: nextSections,
      tashrifTypes: { ...examAccess.tashrifTypes },
      semester1EndBabId: examAccess.semester1EndBabId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Control Header Card + Single Class Switcher */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
            <ShieldCheck className="w-3.5 h-3.5" />
            Kontrol Akses Ujian
          </div>
          <h2 className="font-display text-lg font-semibold text-[#0F172A]">
            Pengaturan Buka &amp; Tutup Soal ({selectedClass})
          </h2>
          <p className="text-xs text-[#475569]">
            Soal yang ditutup tidak dapat dibuka maupun dikerjakan oleh peserta. Bagian yang sudah selesai tetap dapat dilihat pembahasannya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Pilih Kelas Kontrol Akses"
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]"
          >
            {(['Reguler 1', 'Reguler 2'] as const).map((kelas) => {
              const active = selectedClass === kelas;
              return (
                <button
                  key={kelas}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectClass(kelas)}
                  className={`min-h-[40px] py-2 px-3.5 rounded text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[#065F46] text-white'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-white/70'
                  }`}
                >
                  {kelas}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={saving || classBabs.length === 0}
            onClick={() => handleToggleAllBabsInClass(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <LockOpen className="w-3.5 h-3.5" />
            Buka Semua {selectedClass}
          </button>

          <button
            type="button"
            disabled={saving || classBabs.length === 0}
            onClick={() => handleToggleAllBabsInClass(false)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/60 border border-[#FECACA] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Tutup Semua {selectedClass}
          </button>
        </div>
      </div>

      {/* Global Tashrif Type Switches */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Akses Tasrif Ujian Per Bab ({selectedClass})
          </h2>
          <p className="text-xs text-[#475569] mt-1">
            Pengaturan global ini berlaku untuk seluruh bab di kelas terpilih. Jika suatu jenis tashrif dikunci global, semua bagian terkait otomatis tertutup.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(
            [
              { type: 'istilahi', label: 'Tashrif Istilahi', sections: 'Bagian 1–6' },
              { type: 'lughawi', label: 'Tashrif Lughawi', sections: 'Bagian 7–12' },
            ] as const
          ).map(({ type, label, sections }) => {
            const open = isTashrifTypeOpen(
              examAccess,
              selectedClass,
              type === 'istilahi' ? 1 : 7
            );
            return (
              <div
                key={type}
                className={`flex flex-wrap items-center justify-between gap-3 border rounded-xl p-4 ${
                  open
                    ? 'border-[#D6D3CD] bg-white'
                    : 'border-[#FECACA] bg-[#FEF2F2]/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#0F172A]">{label}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded border ${
                        open
                          ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                          : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                      }`}
                    >
                      {open ? <LockOpen className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                      {open ? 'Terbuka' : 'Tertutup (Global)'}
                    </span>
                  </div>
                  <div className="text-xs text-[#475569]">{sections}</div>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleToggleTashrifType(type)}
                  aria-pressed={open}
                  aria-label={`${label}: saat ini ${open ? 'terbuka, klik untuk mengunci' : 'tertutup, klik untuk membuka'}`}
                  className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 whitespace-nowrap ${
                    open
                      ? 'text-[#0F172A] bg-white border-[#D6D3CD] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA]'
                      : 'text-white bg-[#065F46] border-[#065F46] hover:bg-[#064E3B]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                      open
                        ? 'bg-[#065F46] border-[#065F46]'
                        : 'bg-[#E7E4DE] border-[#D6D3CD]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                        open ? 'translate-x-4' : 'translate-x-0.5'
                      }`}
                    />
                  </span>
                  <span>{open ? 'Kunci' : 'Buka'}</span>
                </button>
              </div>
            );
          })}
        </div>
        {saving && (
          <div className="text-xs text-[#065F46] font-semibold">
            Menyimpan perubahan...
          </div>
        )}
      </div>

      {selectedClass === 'Reguler 1' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5 sm:p-6">
          <label htmlFor="semester1-end-bab" className="block text-sm font-bold text-[#0F172A]">
            Batas Bab Ujian Semester 1
          </label>
          <p className="text-xs text-[#475569] mt-1 mb-3">
            Peserta hanya dapat mengerjakan ujian sampai bab yang dipilih, termasuk bab tersebut. Bab setelah batas ini otomatis terkunci.
          </p>
          <div
            className="relative w-full sm:max-w-md"
            onKeyDown={handleSemesterMenuKeyDown}
          >
            <button
              id="semester1-end-bab"
              type="button"
              disabled={saving}
              aria-haspopup="listbox"
              aria-expanded={isSemesterBabMenuOpen}
              aria-activedescendant={
                isSemesterBabMenuOpen ? `semester-opt-${activeOptionIndex}` : undefined
              }
              onClick={() => setIsSemesterBabMenuOpen((open) => !open)}
              className="flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg border border-[#D6D3CD] bg-white px-3.5 py-2.5 text-left transition hover:border-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] disabled:opacity-50"
            >
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#475569]">
                  Batas materi
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold text-[#0F172A]">
                  {examAccess.semester1EndBabId
                    ? (() => {
                        const selectedBab = classBabs.find(
                          (bab) => bab.id === examAccess.semester1EndBabId
                        );
                        return selectedBab
                          ? `${selectedBab.kode} · ${selectedBab.wazanLatin}`
                          : 'Semua bab (tanpa batas)';
                      })()
                    : 'Semua bab (tanpa batas)'}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#475569] transition-transform ${
                  isSemesterBabMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isSemesterBabMenuOpen && (
              <>
                <div
                  aria-hidden="true"
                  className="fixed inset-0 z-10"
                  onClick={() => setIsSemesterBabMenuOpen(false)}
                />
                <div
                  role="listbox"
                  aria-labelledby="semester1-end-bab"
                  className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-[#D6D3CD] bg-white p-1.5 shadow-xl shadow-[#0F172A]/10"
                >
                  <button
                    id="semester-opt-0"
                    type="button"
                    role="option"
                    aria-selected={!examAccess.semester1EndBabId}
                    onMouseEnter={() => setActiveOptionIndex(0)}
                    onClick={() => {
                      handleSemester1EndBabChange('');
                      setIsSemesterBabMenuOpen(false);
                    }}
                    className={`flex w-full min-h-[44px] items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      !examAccess.semester1EndBabId
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : activeOptionIndex === 0
                        ? 'bg-[#F4F0EA] text-[#0F172A]'
                        : 'text-[#0F172A] hover:bg-[#F4F0EA]'
                    }`}
                  >
                    <span>
                      <span className="block font-semibold">Semua bab</span>
                      <span className="mt-0.5 block text-xs text-[#475569]">
                        Tanpa batas materi
                      </span>
                    </span>
                    {!examAccess.semester1EndBabId && (
                      <Check className="h-4 w-4 text-[#065F46]" />
                    )}
                  </button>
                  <div className="my-1.5 border-t border-[#E7E4DE]" />
                  {classBabs.map((bab, idx) => {
                    const selected = examAccess.semester1EndBabId === bab.id;
                    const optIdx = idx + 1;
                    return (
                      <button
                        id={`semester-opt-${optIdx}`}
                        key={bab.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onMouseEnter={() => setActiveOptionIndex(optIdx)}
                        onClick={() => {
                          handleSemester1EndBabChange(bab.id);
                          setIsSemesterBabMenuOpen(false);
                        }}
                        className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition ${
                          selected
                            ? 'bg-[#ECFDF5] text-[#065F46]'
                            : activeOptionIndex === optIdx
                            ? 'bg-[#F4F0EA] text-[#0F172A]'
                            : 'text-[#0F172A] hover:bg-[#F4F0EA]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-7 w-12 shrink-0 items-center justify-center rounded text-[11px] font-bold border ${
                              selected
                                ? 'bg-white text-[#065F46] border-[#A7F3D0]'
                                : 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                            }`}
                          >
                            {bab.kode}
                          </span>
                          <span className="truncate text-sm font-medium">
                            {bab.wazanLatin}
                          </span>
                        </span>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-[#065F46]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-[#475569] px-1">
        <span>
          Status aktif <strong className="text-[#0F172A]">{selectedClass}</strong>:{' '}
          <strong className="text-[#065F46] tabular-nums">
            {openBabsCount} / {classBabs.length} Bab terbuka
          </strong>
        </span>
        {saving && (
          <span className="text-[#065F46] font-semibold">Menyimpan perubahan...</span>
        )}
      </div>

      {/* Bab Groups */}
      <div className="space-y-8">
        {groupedBabs.length === 0 ? (
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-8 text-center space-y-1.5">
            <div className="text-sm font-bold text-[#0F172A]">
              Belum Ada Soal Ujian untuk {selectedClass}
            </div>
            <p className="text-xs text-[#475569]">
              Soal ujian saat ini hanya tersedia untuk kelas Reguler 1.
            </p>
          </div>
        ) : (
          groupedBabs.map((group) => (
            <div key={group.kategori} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#D6D3CD] pb-2">
                <h3 className="text-sm font-bold text-[#0F172A]">{group.kategori}</h3>
                <span className="text-[11px] text-[#475569] tabular-nums">
                  {group.items.length} Bab
                </span>
              </div>

              <div className="space-y-3">
                {group.items.map((bab) => {
                  const withinSemester = isBabWithinSemester1(
                    examAccess,
                    selectedClass,
                    bab.id
                  );
                  const babOpen = isBabOpen(examAccess, bab.id) && withinSemester;
                  const openSectionCount = bab.sectionedExam
                    ? SECTION_NUMBERS_LIST.filter((n) =>
                        isExamSectionOpen(examAccess, selectedClass, bab.id, n)
                      ).length
                    : 0;
                  const isExpanded = expandedBabId === bab.id;

                  return (
                    <div
                      key={bab.id}
                      className={`bg-white border rounded-xl p-5 transition-colors ${
                        !withinSemester
                          ? 'border-[#FDE68A] bg-[#FEF3C7]/25'
                          : babOpen
                          ? 'border-[#D6D3CD]'
                          : 'border-[#FECACA] bg-[#FEF2F2]/30'
                      }`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                              {bab.kode}
                            </span>
                            {!withinSemester ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]">
                                <Lock className="w-3 h-3" />
                                Di luar batas Semester 1
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border ${
                                  babOpen
                                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                    : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                }`}
                              >
                                {babOpen ? (
                                  <>
                                    <LockOpen className="w-3 h-3" />
                                    Terbuka
                                  </>
                                ) : (
                                  <>
                                    <Lock className="w-3 h-3" />
                                    Tertutup
                                  </>
                                )}
                              </span>
                            )}
                            {bab.sectionedExam && (
                              <span className="text-[11px] font-medium text-[#475569] tabular-nums">
                                {openSectionCount} / {SECTION_NUMBERS_LIST.length} Bagian efektif terbuka
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                            <span
                              dir="rtl"
                              lang="ar"
                              className="font-arabic text-2xl leading-[2.0] font-bold text-[#0F172A]"
                            >
                              {bab.wazanAr}
                            </span>
                            <span className="text-sm font-semibold text-[#0F172A]">
                              {bab.namaBab}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {bab.sectionedExam && (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedBabId((prev) =>
                                  prev === bab.id ? null : bab.id
                                )
                              }
                              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#0F172A] bg-[#F4F0EA] hover:bg-[#E7E4DE] border border-[#D6D3CD] rounded-lg transition-colors whitespace-nowrap"
                            >
                              <span>Atur 12 Bagian</span>
                              <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={saving || !withinSemester}
                            aria-pressed={babOpen}
                            aria-label={`${bab.kode} ${bab.namaBab}: saat ini ${babOpen ? 'terbuka, klik untuk menutup' : 'tertutup, klik untuk membuka'}`}
                            title={
                              !withinSemester
                                ? 'Ubah Batas Bab Semester 1 di atas untuk membuka bab ini'
                                : undefined
                            }
                            onClick={() => handleToggleBab(bab)}
                            className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                              babOpen
                                ? 'text-[#0F172A] bg-white border-[#D6D3CD] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA]'
                                : 'text-white bg-[#065F46] border-[#065F46] hover:bg-[#064E3B]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                                babOpen
                                  ? 'bg-[#065F46] border-[#065F46]'
                                  : 'bg-[#E7E4DE] border-[#D6D3CD]'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                                  babOpen ? 'translate-x-4' : 'translate-x-0.5'
                                }`}
                              />
                            </span>
                            <span>{babOpen ? 'Tutup Akses' : 'Buka Akses'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Section-level controls */}
                      {bab.sectionedExam && isExpanded && (
                        <div className="mt-5 pt-4 border-t border-[#E7E4DE] space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F172A]">
                              Kontrol Akses Per Bagian (12 Bagian)
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={saving || !withinSemester}
                                onClick={() => handleToggleAllSectionsForBab(bab.id, true)}
                                className="min-h-[40px] px-3 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#A7F3D0]/50 border border-[#A7F3D0] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                Buka Semua Bagian
                              </button>
                              <button
                                type="button"
                                disabled={saving || !withinSemester}
                                onClick={() => handleToggleAllSectionsForBab(bab.id, false)}
                                className="min-h-[40px] px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/60 border border-[#FECACA] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                Tutup Semua Bagian
                              </button>
                            </div>
                          </div>

                          {(
                            [
                              {
                                key: 'istilahi' as const,
                                label: 'A. Tashrif Istilahi (Bagian 1–6)',
                                sections: ISTILAHI_SECTIONS,
                              },
                              {
                                key: 'lughawi' as const,
                                label: 'B. Tashrif Lughawi (Bagian 1–6)',
                                sections: LUGHAWI_SECTIONS,
                              },
                            ] as const
                          ).map((secGroup) => {
                            const typeOpen = isTashrifTypeOpen(
                              examAccess,
                              selectedClass,
                              secGroup.key === 'istilahi' ? 1 : 7
                            );
                            return (
                              <div key={secGroup.key} className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="text-xs font-bold text-[#065F46]">
                                    {secGroup.label}
                                  </div>
                                  {!typeOpen && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                                      <Lock className="w-3 h-3" />
                                      Tashrif dikunci global
                                    </span>
                                  )}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                  {secGroup.sections.map((sec) => {
                                    const open = isExamSectionOpen(
                                      examAccess,
                                      selectedClass,
                                      bab.id,
                                      sec.number
                                    );
                                    const blockedByParent = !withinSemester || !typeOpen;
                                    return (
                                      <button
                                        key={sec.number}
                                        type="button"
                                        disabled={saving || blockedByParent}
                                        aria-pressed={open}
                                        aria-label={`${bab.kode} ${sec.title}: saat ini ${open ? 'terbuka, klik untuk menutup' : 'tertutup, klik untuk membuka'}`}
                                        title={
                                          !withinSemester
                                            ? 'Di luar batas Bab Semester 1'
                                            : !typeOpen
                                            ? 'Buka akses Tashrif global di atas untuk mengatur bagian ini'
                                            : open
                                            ? 'Status: Terbuka · Klik untuk menutup bagian'
                                            : 'Status: Tertutup · Klik untuk membuka bagian'
                                        }
                                        onClick={() =>
                                          handleToggleSection(bab.id, sec.number)
                                        }
                                        className={`min-h-[56px] p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-3 disabled:opacity-60 disabled:cursor-not-allowed ${
                                          open
                                            ? 'bg-white border-[#D6D3CD] hover:border-[#065F46]'
                                            : 'bg-[#FEF2F2]/60 border-[#FECACA] hover:border-[#991B1B]'
                                        }`}
                                      >
                                        <div className="min-w-0">
                                          <div className="flex items-center gap-1.5">
                                            <span className="text-[11px] font-bold text-[#0F172A]">
                                              Bagian {sec.localNumber}
                                            </span>
                                            <span
                                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-semibold border ${
                                                open
                                                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                              }`}
                                            >
                                              {open ? 'Terbuka' : 'Tertutup'}
                                            </span>
                                          </div>
                                          <div className="text-xs font-medium text-[#475569] truncate mt-0.5">
                                            {sec.title.replace(/^Bagian \d+:\s*/, '')}
                                          </div>
                                        </div>
                                        <span
                                          aria-hidden="true"
                                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                                            open
                                              ? 'bg-[#065F46] border-[#065F46]'
                                              : 'bg-[#E7E4DE] border-[#D6D3CD]'
                                          }`}
                                        >
                                          <span
                                            className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                                              open ? 'translate-x-4' : 'translate-x-0.5'
                                            }`}
                                          />
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
