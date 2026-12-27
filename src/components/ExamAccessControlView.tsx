import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Lock,
  LockOpen,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { StudentClass } from '../data/students';
import { getBabsForClass, type ShorofBab } from '../data/shorofData';
import {
  REGULER2_BAB_META,
  type Reguler2BabId,
} from '../data/reguler2ExamMeta';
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

const REGULER2_BAB_IDS = Object.keys(REGULER2_BAB_META) as Reguler2BabId[];

interface ExamAccessControlViewProps {
  examAccess: ExamAccessConfig;
  selectedClass?: StudentClass;
  onChangeClass?: (kelas: StudentClass) => void;
  onUpdateExamAccess: (nextConfig: ExamAccessConfig) => Promise<void>;
  saving?: boolean;
}

interface PendingConfirmAction {
  title: string;
  subtitle: string;
  targetLabel: string;
  detailText: string;
  warningText: string;
  confirmLabel: string;
  danger: boolean;
  onConfirm: () => Promise<void>;
}

interface PendingVerification {
  label: string;
  check: (cfg: ExamAccessConfig) => boolean;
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

  // Local mutation feedback + confirm dialog state
  const [localBusy, setLocalBusy] = useState(false);
  const [awaitingVerify, setAwaitingVerify] = useState(false);
  const pendingVerificationRef = useRef<PendingVerification | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction | null>(
    null
  );
  const confirmDialogRef = useRef<HTMLDivElement>(null);
  const semesterTriggerRef = useRef<HTMLButtonElement>(null);

  const isBusy = saving || localBusy;

  useEffect(() => {
    if (controlledClass) {
      setSelectedClass(controlledClass);
    }
  }, [controlledClass]);

  // Verify persisted result once parent saving + localBusy settle
  useEffect(() => {
    if (!awaitingVerify || isBusy) return;
    const verification = pendingVerificationRef.current;
    pendingVerificationRef.current = null;
    setAwaitingVerify(false);
    if (!verification) return;
    if (verification.check(examAccess)) {
      setStatusFeedback({
        type: 'success',
        text: `${verification.label} berhasil disimpan.`,
      });
    } else {
      setStatusFeedback({
        type: 'error',
        text: `Gagal menyimpan perubahan (${verification.label}). Pengaturan dikembalikan ke kondisi sebelumnya.`,
      });
    }
  }, [awaitingVerify, isBusy, examAccess]);

  // Auto-dismiss success banner after 5.5s
  useEffect(() => {
    if (statusFeedback?.type !== 'success') return;
    const timer = window.setTimeout(() => setStatusFeedback(null), 5500);
    return () => window.clearTimeout(timer);
  }, [statusFeedback]);

  // Confirmation modal keyboard trap + body scroll lock
  const isConfirmOpen = Boolean(pendingConfirm);
  const isBusyRef = useRef(isBusy);
  isBusyRef.current = isBusy;
  useEffect(() => {
    if (!isConfirmOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const previouslyFocused = document.activeElement as HTMLElement | null;
    confirmDialogRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusyRef.current) {
        setPendingConfirm(null);
        return;
      }
      if (e.key === 'Tab' && confirmDialogRef.current) {
        const focusable = confirmDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === confirmDialogRef.current)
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
  }, [isConfirmOpen]);

  useEffect(() => {
    if (!isSemesterBabMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSemesterBabMenuOpen(false);
        semesterTriggerRef.current?.focus();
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
  const isReguler2 = selectedClass === 'Reguler 2';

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

  // Keep active listbox option scrolled into view
  useEffect(() => {
    if (!isSemesterBabMenuOpen) return;
    const el = document.getElementById(`semester-opt-${activeOptionIndex}`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [isSemesterBabMenuOpen, activeOptionIndex]);

  const commitExamAccessChange = async (
    nextConfig: ExamAccessConfig,
    label: string,
    check: (cfg: ExamAccessConfig) => boolean
  ) => {
    setStatusFeedback(null);
    pendingVerificationRef.current = { label, check };
    setLocalBusy(true);
    try {
      await onUpdateExamAccess(nextConfig);
      setAwaitingVerify(true);
    } catch (err) {
      pendingVerificationRef.current = null;
      setAwaitingVerify(false);
      setStatusFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : `Gagal menyimpan perubahan (${label}).`,
      });
    } finally {
      setLocalBusy(false);
    }
  };

  const handleSemester1EndBabChange = (babId: string) => {
    const expectedId = babId || undefined;
    const label = expectedId
      ? `Batas Semester 1 (${classBabs.find((b) => b.id === expectedId)?.kode || expectedId})`
      : 'Batas Semester 1 (Semua bab)';
    void commitExamAccessChange(
      {
        ...examAccess,
        semester1EndBabId: expectedId,
      },
      label,
      (cfg) => cfg.semester1EndBabId === expectedId
    );
  };

  const handleSemesterMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isSemesterBabMenuOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ') {
        e.preventDefault();
        setIsSemesterBabMenuOpen(true);
      }
      return;
    }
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
    } else if (e.key === 'Enter' || e.key === ' ') {
      const targetId = (e.target as HTMLElement)?.id;
      if (targetId === 'semester1-end-bab' || e.currentTarget === e.target) {
        const picked = semesterDropdownOptions[activeOptionIndex];
        if (picked) {
          e.preventDefault();
          handleSemester1EndBabChange(picked.id);
          setIsSemesterBabMenuOpen(false);
          semesterTriggerRef.current?.focus();
        }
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

  const totalBabsCount = isReguler2 ? REGULER2_BAB_IDS.length : classBabs.length;

  const openBabsCount = isReguler2
    ? REGULER2_BAB_IDS.filter((babId) => isBabOpen(examAccess, babId)).length
    : classBabs.filter((b) => {
        if (!isBabOpen(examAccess, b.id) || !isBabWithinSemester1(examAccess, selectedClass, b.id)) {
          return false;
        }
        if (!b.sectionedExam) return true;
        return SECTION_NUMBERS_LIST.some((n) =>
          isExamSectionOpen(examAccess, selectedClass, b.id, n)
        );
      }).length;

  const requestToggleTashrifType = (type: TashrifType) => {
    const key = tashrifAccessKey(selectedClass, type);
    const currentlyOpen = examAccess.tashrifTypes[key] !== false;
    const nextOpen = !currentlyOpen;
    const typeLabel = type === 'istilahi' ? 'Tashrif Istilahi (Bagian 1–6)' : 'Tashrif Lughawi (Bagian 7–12)';
    setPendingConfirm({
      title: nextOpen ? `Buka Global ${typeLabel}?` : `Kunci Global ${typeLabel}?`,
      subtitle: `Konfirmasi perubahan akses global ${selectedClass}`,
      targetLabel: `${typeLabel} — ${selectedClass}`,
      detailText: nextOpen
        ? 'Seluruh bagian pada jenis tashrif ini dapat kembali diakses sesuai pengaturan masing-masing bab.'
        : 'Seluruh bagian pada jenis tashrif ini akan langsung terkunci di semua bab Reguler 1.',
      warningText: nextOpen
        ? 'Peserta Reguler 1 akan langsung dapat membuka soal bagian terkait yang berstatus terbuka.'
        : 'Peserta yang sedang mengerjakan bagian pada jenis tashrif ini tidak akan bisa mengirim jawaban selama akses dikunci.',
      confirmLabel: nextOpen ? 'Ya, Buka Global' : 'Ya, Kunci Global',
      danger: !nextOpen,
      onConfirm: async () => {
        await commitExamAccessChange(
          {
            babs: { ...examAccess.babs },
            sections: { ...examAccess.sections },
            tashrifTypes: {
              ...examAccess.tashrifTypes,
              [key]: nextOpen,
            },
            semester1EndBabId: examAccess.semester1EndBabId,
          },
          `${typeLabel} (${nextOpen ? 'dibuka' : 'dikunci'})`,
          (cfg) => (cfg.tashrifTypes[key] !== false) === nextOpen
        );
        setPendingConfirm(null);
      },
    });
  };

  const handleToggleBab = (bab: ShorofBab) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, bab.id)) return;
    const currentlyOpen = isBabOpen(examAccess, bab.id);
    const nextOpen = !currentlyOpen;
    const nextBabs = { ...examAccess.babs, [bab.id]: nextOpen };
    // Preserve per-section config untouched when toggling bab level
    void commitExamAccessChange(
      {
        babs: nextBabs,
        sections: { ...examAccess.sections },
        tashrifTypes: { ...examAccess.tashrifTypes },
        semester1EndBabId: examAccess.semester1EndBabId,
      },
      `${bab.kode} (${nextOpen ? 'dibuka' : 'ditutup'})`,
      (cfg) => isBabOpen(cfg, bab.id) === nextOpen
    );
  };

  const handleToggleReguler2Bab = (babId: Reguler2BabId) => {
    const meta = REGULER2_BAB_META[babId];
    const currentlyOpen = isBabOpen(examAccess, babId);
    const nextOpen = !currentlyOpen;
    const nextBabs = { ...examAccess.babs, [babId]: nextOpen };
    void commitExamAccessChange(
      {
        babs: nextBabs,
        sections: { ...examAccess.sections },
        tashrifTypes: { ...examAccess.tashrifTypes },
        semester1EndBabId: examAccess.semester1EndBabId,
      },
      `${meta.title} Reguler 2 (${nextOpen ? 'dibuka' : 'ditutup'})`,
      (cfg) => isBabOpen(cfg, babId) === nextOpen
    );
  };

  const requestToggleAllBabsInClass = (open: boolean) => {
    if (isReguler2) {
      setPendingConfirm({
        title: open ? 'Buka Semua Ujian Reguler 2?' : 'Tutup Semua Ujian Reguler 2?',
        subtitle: 'Konfirmasi perubahan akses massal kelas Reguler 2',
        targetLabel: `Semua Bab Reguler 2 (${REGULER2_BAB_IDS.map((id) => REGULER2_BAB_META[id].title).join(' & ')})`,
        detailText: open
          ? 'Membuka akses ujian tulisan dan lisan untuk Bab 1 dan Bab 2 Reguler 2.'
          : 'Mengunci akses ujian tulisan dan lisan untuk Bab 1 dan Bab 2 Reguler 2.',
        warningText: open
          ? 'Seluruh santri Reguler 2 dapat langsung mengakses ujian Bab 1 & Bab 2.'
          : 'Santri Reguler 2 yang sedang mengerjakan ujian atau mengirim rekaman lisan tidak dapat mengirim jawaban saat akses ditutup.',
        confirmLabel: open ? 'Ya, Buka Semua' : 'Ya, Tutup Semua',
        danger: !open,
        onConfirm: async () => {
          const nextBabs = { ...examAccess.babs };
          REGULER2_BAB_IDS.forEach((babId) => {
            nextBabs[babId] = open;
          });
          await commitExamAccessChange(
            {
              babs: nextBabs,
              sections: { ...examAccess.sections },
              tashrifTypes: { ...examAccess.tashrifTypes },
              semester1EndBabId: examAccess.semester1EndBabId,
            },
            `${open ? 'Buka' : 'Tutup'} semua bab Reguler 2`,
            (cfg) => REGULER2_BAB_IDS.every((id) => isBabOpen(cfg, id) === open)
          );
          setPendingConfirm(null);
        },
      });
      return;
    }

    const affectedBabs = classBabs.filter(
      (bab) => !open || isBabWithinSemester1(examAccess, selectedClass, bab.id)
    );
    setPendingConfirm({
      title: open ? 'Buka Semua Bab Reguler 1?' : 'Tutup Semua Bab Reguler 1?',
      subtitle: 'Konfirmasi perubahan akses massal kelas Reguler 1',
      targetLabel: `${affectedBabs.length} Bab Reguler 1 (beserta seluruh 12 Bagian per bab)`,
      detailText: open
        ? 'Aksi massal ini akan membuka seluruh bab aktif Reguler 1 sekaligus menyetel ulang seluruh konfigurasi per-bagian (Bagian 1–12) menjadi terbuka.'
        : 'Aksi massal ini akan menutup seluruh bab Reguler 1 sekaligus menyetel seluruh konfigurasi per-bagian (Bagian 1–12) menjadi tertutup.',
      warningText: open
        ? 'Pengaturan khusus per-bagian (1–12) yang sebelumnya dikunci satu per satu akan ikut dibuka. Jika ingin mempertahankan pengaturan per-bagian, gunakan saklar per bab.'
        : 'Pengaturan khusus per-bagian (1–12) yang sebelumnya dibuka akan ditimpa menjadi tertutup, dan peserta yang sedang ujian tidak bisa mengirim jawaban.',
      confirmLabel: open ? 'Ya, Buka Semua' : 'Ya, Tutup Semua',
      danger: !open,
      onConfirm: async () => {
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
        await commitExamAccessChange(
          {
            babs: nextBabs,
            sections: nextSections,
            tashrifTypes: { ...examAccess.tashrifTypes },
            semester1EndBabId: examAccess.semester1EndBabId,
          },
          `${open ? 'Buka' : 'Tutup'} semua bab Reguler 1`,
          (cfg) => affectedBabs.every((bab) => isBabOpen(cfg, bab.id) === open)
        );
        setPendingConfirm(null);
      },
    });
  };

  const handleToggleSection = (babId: string, sectionNumber: number) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, babId)) return;
    if (!isTashrifTypeOpen(examAccess, selectedClass, sectionNumber)) return;
    const currentlyOpen = isSectionOpen(examAccess, babId, sectionNumber);
    const nextOpen = !currentlyOpen;
    const nextBabs = { ...examAccess.babs };
    if (nextOpen && !isBabOpen(examAccess, babId)) {
      nextBabs[babId] = true;
    }
    const secKey = sectionAccessKey(babId, sectionNumber);
    const nextSections = {
      ...examAccess.sections,
      [secKey]: nextOpen,
    };
    const babMeta = classBabs.find((b) => b.id === babId);
    void commitExamAccessChange(
      {
        babs: nextBabs,
        sections: nextSections,
        tashrifTypes: { ...examAccess.tashrifTypes },
        semester1EndBabId: examAccess.semester1EndBabId,
      },
      `${babMeta?.kode || babId} Bagian ${sectionNumber} (${nextOpen ? 'dibuka' : 'ditutup'})`,
      (cfg) => (cfg.sections[secKey] !== false) === nextOpen
    );
  };

  const requestToggleAllSectionsForBab = (bab: ShorofBab, open: boolean) => {
    if (!isBabWithinSemester1(examAccess, selectedClass, bab.id)) return;
    setPendingConfirm({
      title: open
        ? `Buka Semua 12 Bagian (${bab.kode})?`
        : `Tutup Semua 12 Bagian (${bab.kode})?`,
      subtitle: 'Konfirmasi perubahan massal per-bagian',
      targetLabel: `${bab.kode} · ${bab.namaBab}`,
      detailText: open
        ? 'Membuka bab ini beserta seluruh Bagian 1–12 (Tashrif Istilahi & Lughawi).'
        : 'Menutup bab ini beserta seluruh Bagian 1–12 sehingga tidak dapat dikerjakan peserta.',
      warningText: open
        ? 'Pengaturan khusus tiap bagian pada bab ini akan disetel terbuka semua.'
        : 'Pengaturan khusus tiap bagian pada bab ini akan disetel tertutup semua.',
      confirmLabel: open ? 'Ya, Buka 12 Bagian' : 'Ya, Tutup 12 Bagian',
      danger: !open,
      onConfirm: async () => {
        const nextBabs = { ...examAccess.babs, [bab.id]: open };
        const nextSections = { ...examAccess.sections };
        SECTION_NUMBERS_LIST.forEach((n) => {
          nextSections[sectionAccessKey(bab.id, n)] = open;
        });
        await commitExamAccessChange(
          {
            babs: nextBabs,
            sections: nextSections,
            tashrifTypes: { ...examAccess.tashrifTypes },
            semester1EndBabId: examAccess.semester1EndBabId,
          },
          `${open ? 'Buka' : 'Tutup'} semua 12 bagian ${bab.kode}`,
          (cfg) =>
            isBabOpen(cfg, bab.id) === open &&
            SECTION_NUMBERS_LIST.every(
              (n) => (cfg.sections[sectionAccessKey(bab.id, n)] !== false) === open
            )
        );
        setPendingConfirm(null);
      },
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
            disabled={isBusy || totalBabsCount === 0}
            onClick={() => requestToggleAllBabsInClass(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
          >
            <LockOpen className="w-3.5 h-3.5" />
            Buka Semua {selectedClass}
          </button>

          <button
            type="button"
            disabled={isBusy || totalBabsCount === 0}
            onClick={() => requestToggleAllBabsInClass(false)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/60 border border-[#FECACA] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Tutup Semua {selectedClass}
          </button>
        </div>
      </div>

      {/* Local Inline Status Banner */}
      {statusFeedback && (
        <div
          role={statusFeedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
            statusFeedback.type === 'success'
              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {statusFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusFeedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            aria-label="Tutup pesan status"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-black/5 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Global Tashrif Type Switches — Reguler 1 ONLY */}
      {!isReguler2 && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Akses Tasrif Ujian Per Bab (Reguler 1)
            </h2>
            <p className="text-xs text-[#475569] mt-1">
              Pengaturan global ini berlaku untuk seluruh bab di kelas Reguler 1. Jika suatu jenis tashrif dikunci global, semua bagian terkait otomatis tertutup.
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
                    disabled={isBusy}
                    onClick={() => requestToggleTashrifType(type)}
                    aria-pressed={open}
                    aria-label={`${label}: saat ini ${open ? 'terbuka, klik untuk mengunci' : 'tertutup, klik untuk membuka'}`}
                    className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 whitespace-nowrap ${
                      open
                        ? 'text-[#0F172A] bg-white border-[#8C877D] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA]'
                        : 'text-white bg-[#065F46] border-[#065F46] hover:bg-[#064E3B]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                        open
                          ? 'bg-[#065F46] border-[#065F46]'
                          : 'bg-[#CBD5E1] border-[#94A3B8]'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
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
          {isBusy && (
            <div className="text-xs text-[#065F46] font-semibold">
              Menyimpan perubahan...
            </div>
          )}
        </div>
      )}

      {!isReguler2 && (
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
              ref={semesterTriggerRef}
              id="semester1-end-bab"
              type="button"
              disabled={isBusy}
              aria-haspopup="listbox"
              aria-expanded={isSemesterBabMenuOpen}
              aria-activedescendant={
                isSemesterBabMenuOpen ? `semester-opt-${activeOptionIndex}` : undefined
              }
              onClick={() => setIsSemesterBabMenuOpen((open) => !open)}
              className="flex w-full min-h-[44px] items-center justify-between gap-3 rounded-lg border border-[#8C877D] bg-white px-3.5 py-2.5 text-left transition hover:border-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46] disabled:opacity-50"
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
                  className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-[#8C877D] bg-white p-1.5 shadow-xl shadow-[#0F172A]/10"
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
                      semesterTriggerRef.current?.focus();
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
                          semesterTriggerRef.current?.focus();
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
            {openBabsCount} / {totalBabsCount} Bab terbuka
          </strong>
        </span>
        {isBusy && (
          <span className="text-[#065F46] font-semibold">Menyimpan perubahan...</span>
        )}
      </div>

      {/* Bab Groups */}
      <div className="space-y-8">
        {isReguler2 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#D6D3CD] pb-2">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Ujian Utama Reguler 2 (Tulisan &amp; Lisan)
              </h3>
              <span className="text-[11px] text-[#475569] tabular-nums">
                {REGULER2_BAB_IDS.length} Bab
              </span>
            </div>

            <div className="space-y-3">
              {REGULER2_BAB_IDS.map((babId) => {
                const meta = REGULER2_BAB_META[babId];
                const babOpen = isBabOpen(examAccess, babId);

                return (
                  <div
                    key={babId}
                    className={`bg-white border rounded-xl p-5 transition-colors ${
                      babOpen
                        ? 'border-[#D6D3CD]'
                        : 'border-[#FECACA] bg-[#FEF2F2]/30'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                            {meta.badgeText}
                          </span>
                          <span className="text-[11px] font-semibold text-[#475569] bg-[#F4F0EA] border border-[#D6D3CD] px-2 py-0.5 rounded">
                            {meta.shighatBadge}
                          </span>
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
                        </div>
                        <div className="flex flex-wrap items-baseline gap-2.5 pt-1">
                          <span
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-2xl leading-[2.0] font-bold text-[#0F172A]"
                          >
                            {meta.wazanAr}
                          </span>
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {meta.title} ({meta.wazanLatin})
                          </span>
                        </div>
                        <p className="text-xs text-[#475569]">{meta.subtitle}</p>
                        <p className="text-[11px] text-[#475569]">
                          Mengatur akses Ujian Tulisan (4 format) &amp; Ujian Lisan (3 mode) lintas {meta.binaIds.length} bina&apos; + Semua Bina&apos;.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-pressed={babOpen}
                          aria-label={`${meta.title} Reguler 2: saat ini ${babOpen ? 'terbuka, klik untuk menutup' : 'tertutup, klik untuk membuka'}`}
                          onClick={() => handleToggleReguler2Bab(babId)}
                          className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                            babOpen
                              ? 'text-[#0F172A] bg-white border-[#8C877D] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA]'
                              : 'text-white bg-[#065F46] border-[#065F46] hover:bg-[#064E3B]'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                              babOpen
                                ? 'bg-[#065F46] border-[#065F46]'
                                : 'bg-[#CBD5E1] border-[#94A3B8]'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                                babOpen ? 'translate-x-4' : 'translate-x-0.5'
                              }`}
                            />
                          </span>
                          <span>{babOpen ? 'Tutup Akses' : 'Buka Akses'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : groupedBabs.length === 0 ? (
          <div className="bg-white border border-[#D6D3CD] rounded-xl p-8 text-center space-y-1.5">
            <div className="text-sm font-bold text-[#0F172A]">
              Belum Ada Soal Ujian untuk {selectedClass}
            </div>
            <p className="text-xs text-[#475569]">
              Belum ada bab ujian yang terdaftar untuk kelas ini.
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
                  const zeroEffectiveSections =
                    bab.sectionedExam && babOpen && openSectionCount === 0;
                  const effectivelyOpen = babOpen && !zeroEffectiveSections;
                  const isExpanded = expandedBabId === bab.id;

                  return (
                    <div
                      key={bab.id}
                      className={`bg-white border rounded-xl p-5 transition-colors ${
                        !withinSemester
                          ? 'border-[#FDE68A] bg-[#FEF3C7]/25'
                          : effectivelyOpen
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
                            ) : zeroEffectiveSections ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded border bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]">
                                <Lock className="w-3 h-3" />
                                Terkunci (0/{SECTION_NUMBERS_LIST.length})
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
                            disabled={isBusy || !withinSemester}
                            aria-pressed={babOpen}
                            aria-label={`${bab.kode} ${bab.namaBab}: saat ini ${babOpen ? 'terbuka, klik untuk menutup' : 'tertutup, klik untuk membuka'}`}
                            title={
                              !withinSemester
                                ? 'Ubah Batas Bab Semester 1 di atas untuk membuka bab ini'
                                : 'Mengubah akses level bab tanpa menghapus pengaturan per-bagian'
                            }
                            onClick={() => handleToggleBab(bab)}
                            className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${
                              babOpen
                                ? 'text-[#0F172A] bg-white border-[#8C877D] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA]'
                                : 'text-white bg-[#065F46] border-[#065F46] hover:bg-[#064E3B]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                                babOpen
                                  ? 'bg-[#065F46] border-[#065F46]'
                                  : 'bg-[#CBD5E1] border-[#94A3B8]'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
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
                                disabled={isBusy || !withinSemester}
                                onClick={() => requestToggleAllSectionsForBab(bab, true)}
                                className="min-h-[40px] px-3 py-2 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#A7F3D0]/50 border border-[#A7F3D0] rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                              >
                                Buka Semua Bagian
                              </button>
                              <button
                                type="button"
                                disabled={isBusy || !withinSemester}
                                onClick={() => requestToggleAllSectionsForBab(bab, false)}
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
                                        disabled={isBusy || blockedByParent}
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
                                              : 'bg-[#CBD5E1] border-[#94A3B8]'
                                          }`}
                                        >
                                          <span
                                            className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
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

      {/* Kitab-Cetak Confirmation Modal for Bulk / Global Toggles */}
      {pendingConfirm && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => {
            if (!isBusy) setPendingConfirm(null);
          }}
        >
          <div
            ref={confirmDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="access-confirm-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl text-left outline-none"
          >
            <div
              className={`px-5 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-3 ${
                pendingConfirm.danger ? 'bg-[#FEF2F2]' : 'bg-[#ECFDF5]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                    pendingConfirm.danger
                      ? 'bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]'
                      : 'bg-white text-[#065F46] border-[#A7F3D0]'
                  }`}
                >
                  {pendingConfirm.danger ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <h2
                    id="access-confirm-modal-title"
                    className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
                  >
                    {pendingConfirm.title}
                  </h2>
                  <p className="text-[11px] text-[#475569]">
                    {pendingConfirm.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                disabled={isBusy}
                aria-label="Tutup dialog konfirmasi"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-black/5 disabled:opacity-50 shrink-0 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1">
                <div className="text-[11px] font-semibold text-[#475569]">
                  Cakupan Perubahan
                </div>
                <div className="text-sm font-semibold text-[#0F172A]">
                  {pendingConfirm.targetLabel}
                </div>
                <div className="text-xs text-[#475569] leading-relaxed">
                  {pendingConfirm.detailText}
                </div>
              </div>

              <div
                className={`text-xs rounded-lg px-3.5 py-2.5 leading-relaxed border ${
                  pendingConfirm.danger
                    ? 'text-[#991B1B] bg-[#FEF2F2] border-[#FECACA]'
                    : 'text-[#92400E] bg-[#FEF3C7] border-[#FDE68A]'
                }`}
              >
                <strong>Perhatian:</strong> {pendingConfirm.warningText}
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingConfirm(null)}
                  disabled={isBusy}
                  className="flex-1 min-h-[44px] py-2.5 px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#8C877D] hover:bg-[#F4F0EA] rounded-lg transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void pendingConfirm.onConfirm()}
                  disabled={isBusy}
                  className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-xs font-semibold text-white disabled:opacity-50 rounded-lg transition-colors ${
                    pendingConfirm.danger
                      ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                      : 'bg-[#065F46] hover:bg-[#064E3B]'
                  }`}
                >
                  {pendingConfirm.danger ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <LockOpen className="w-3.5 h-3.5" />
                  )}
                  {isBusy ? 'Menyimpan...' : pendingConfirm.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
