import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  RefreshCw,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteAdminReguler2QuestionReport,
  fetchAdminReguler2QuestionReports,
  submitReguler2QuestionReport,
  updateAdminReguler2QuestionReport,
  type Reguler2QuestionReportCategory,
  type Reguler2QuestionReportItem,
  type Reguler2ReportTarget,
} from '../utils/reguler2Scores';

const CATEGORY_OPTIONS: {
  id: Reguler2QuestionReportCategory;
  label: string;
  hint: string;
}[] = [
  {
    id: 'typo_harakat',
    label: 'Salah ketik / harakat',
    hint: 'Huruf Arab, harakat, atau teks soal keliru',
  },
  {
    id: 'kunci_salah',
    label: 'Kunci jawaban keliru',
    hint: 'Kunci jawaban atau pembahasan tidak sesuai kaidah',
  },
  {
    id: 'audio_masalah',
    label: 'Audio bermasalah',
    hint: 'Pelafalan tidak tepat, putus, atau tidak berbunyi',
  },
  {
    id: 'soal_membingungkan',
    label: 'Soal membingungkan',
    hint: 'Instruksi atau pilihan jawaban ambigu',
  },
  {
    id: 'lainnya',
    label: 'Lainnya',
    hint: 'Masalah teknis atau kendala lain',
  },
];

export const REPORT_CATEGORY_LABEL: Record<Reguler2QuestionReportCategory, string> = {
  typo_harakat: 'Salah ketik / harakat',
  kunci_salah: 'Kunci jawaban keliru',
  audio_masalah: 'Audio bermasalah',
  soal_membingungkan: 'Soal membingungkan',
  lainnya: 'Lainnya',
};

const SCOPE_SHORT_LABEL: Record<string, string> = {
  shahih: "Fi'il Shahih",
  mudhaaf: "Fi'il Mudha'af",
  ajwaf_wawi: 'Ajwaf Wawi',
  naqish_wawi: 'Naqish Wawi',
  mitsal: "Fi'il Mitsal",
  ajwaf: "Fi'il Ajwaf",
  naqish: "Fi'il Naqish",
  lafif_mafruq: 'Lafif Mafruq',
  lafif_maqrun: 'Lafif Maqrun',
  all: "Semua Bina'",
};

const MODE_SHORT_LABEL: Record<string, string> = {
  mcq: 'Pilihan Ganda',
  assemble: 'Rakit Kata',
  matching: 'Cocokkan',
  tap_word: 'Ketuk Kata',
  flashcard: 'Flashcard Kilat',
  sambung: 'Sambung Suara',
  gundul: 'Koreksi Tashrif',
};

interface Reguler2ReportIssueModalProps {
  target: Reguler2ReportTarget | null;
  onClose: () => void;
}

export const Reguler2ReportIssueModal: React.FC<Reguler2ReportIssueModalProps> = ({
  target,
  onClose,
}) => {
  const [category, setCategory] = useState<Reguler2QuestionReportCategory>('typo_harakat');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!target) return;
    setCategory(target.kind === 'lisan' ? 'audio_masalah' : 'typo_harakat');
    setDescription('');
    setErrorMsg(null);
    setSubmitted(false);
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, isSubmitting, onClose]);

  if (!target) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (category === 'lainnya' && description.trim().length < 3) {
      setErrorMsg('Tuliskan keterangan singkat masalah soal jika memilih kategori Lainnya.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      await submitReguler2QuestionReport({
        babId: target.babId,
        kind: target.kind,
        scope: target.scope,
        modeOrFormat: target.modeOrFormat,
        questionId: target.questionId,
        questionLabel: target.questionLabel,
        category,
        description: description.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengirim laporan masalah.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white border border-[#D6D3CD] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#92400E] shrink-0" />
            <h2
              id="report-issue-modal-title"
              className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
            >
              Laporkan Masalah Soal
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg hover:bg-[#E7E4DE] text-[#475569] transition-colors disabled:opacity-50"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="text-base font-semibold text-[#0F172A]">Laporan Terkirim</div>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Jazakallahu khairan. Laporan untuk soal ini sudah masuk ke panel pengajar untuk
                segera diperiksa dan diperbaiki.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] w-full rounded-lg bg-[#065F46] hover:bg-[#004532] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Tutup &amp; Lanjutkan
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] px-3.5 py-2.5 space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#065F46]">
                  {target.kind === 'lisan' ? 'Ujian Lisan' : 'Ujian Tulisan'}
                </span>
                <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569]">
                  {target.modeLabel || MODE_SHORT_LABEL[target.modeOrFormat] || target.modeOrFormat}
                </span>
                <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569]">
                  {target.scopeLabel || SCOPE_SHORT_LABEL[target.scope] || target.scope}
                </span>
              </div>
              <p dir="auto" className="text-xs text-[#0F172A] font-medium line-clamp-2 leading-relaxed">
                {target.questionLabel || target.questionId}
              </p>
            </div>

            <div className="space-y-2">
              <div className="block text-xs font-semibold text-[#0F172A]" id="report-category-label">
                Jenis Masalah
              </div>
              <div
                role="group"
                aria-labelledby="report-category-label"
                className="flex flex-wrap gap-2"
              >
                {CATEGORY_OPTIONS.map((opt) => {
                  const active = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setCategory(opt.id);
                        setErrorMsg(null);
                      }}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#FEF3C7] border-[#B45309] text-[#92400E]'
                          : 'bg-white border-[#D6D3CD] text-[#475569] hover:border-[#065F46] hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {CATEGORY_OPTIONS.find((opt) => opt.id === category)?.hint && (
                <p className="text-[11px] text-[#475569] leading-relaxed">
                  {CATEGORY_OPTIONS.find((opt) => opt.id === category)?.hint}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="report-issue-desc"
                className="block text-xs font-semibold text-[#0F172A]"
              >
                Keterangan Tambahan{' '}
                <span className="font-normal text-[#475569]">
                  {category === 'lainnya' ? '(wajib)' : '(opsional)'}
                </span>
              </label>
              <textarea
                id="report-issue-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1000}
                placeholder="Contoh: harakat dhammah pada kata يَنْصُرُ tertulis fathah, atau audio soal no 3 terpotong..."
                className="w-full min-h-[88px] rounded-lg border border-[#D6D3CD] bg-white px-3 py-2 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#065F46] focus:ring-2 focus:ring-[#065F46]/20 focus-visible:outline-2 focus-visible:outline-[#065F46]"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#E7E4DE]">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#B45309] hover:bg-[#92400E] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white text-xs sm:text-sm font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface Reguler2AdminReportsPanelProps {
  onOpenCountChange?: (count: number) => void;
}

export const Reguler2AdminReportsPanel: React.FC<Reguler2AdminReportsPanelProps> = ({
  onOpenCountChange,
}) => {
  const [reports, setReports] = useState<Reguler2QuestionReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'resolved'>('open');
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReports = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminReguler2QuestionReports();
      setReports(list);
      onOpenCountChange?.(list.filter((r) => r.status === 'open').length);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat laporan soal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadReports();
  }, []);

  const openCount = reports.filter((r) => r.status === 'open').length;
  const resolvedCount = reports.length - openCount;
  const visible = reports.filter((r) => (filter === 'all' ? true : r.status === filter));

  const handleToggleStatus = async (item: Reguler2QuestionReportItem) => {
    setBusyId(item.id);
    try {
      const nextStatus = item.status === 'open' ? 'resolved' : 'open';
      await updateAdminReguler2QuestionReport({
        reportId: item.id,
        status: nextStatus,
        adminNote: item.adminNote,
      });
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui status laporan.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: Reguler2QuestionReportItem) => {
    if (!window.confirm('Hapus laporan soal ini dari database?')) return;
    setBusyId(item.id);
    try {
      await deleteAdminReguler2QuestionReport(item.id);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus laporan.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Flag className="w-4 h-4 text-[#92400E] shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">Laporan Masalah Soal Reguler 2</h3>
            <p className="text-xs text-[#475569]">
              <span className="tabular-nums">{openCount}</span> menunggu pemeriksaan ·{' '}
              <span className="tabular-nums">{resolvedCount}</span> selesai
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex flex-nowrap overflow-x-auto sm:inline-flex w-full sm:w-auto rounded-lg border border-[#D6D3CD] bg-white p-0.5 text-xs">
            {(
              [
                { id: 'open', label: `Menunggu (${openCount})` },
                { id: 'resolved', label: `Selesai (${resolvedCount})` },
                { id: 'all', label: `Semua (${reports.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] flex-1 sm:flex-none whitespace-nowrap px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#065F46] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => void loadReports()}
            disabled={loading}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-[#0F172A] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-3">
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
          >
            {error}
          </div>
        )}

        {loading && reports.length === 0 ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#475569]">
            <RefreshCw className="w-4 h-4 animate-spin text-[#065F46]" />
            <span>Memuat daftar laporan...</span>
          </div>
        ) : visible.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#475569]">
            {filter === 'open'
              ? 'Belum ada laporan masalah soal yang menunggu pemeriksaan.'
              : 'Belum ada data laporan pada filter ini.'}
          </div>
        ) : (
          visible.map((item) => {
            const isBusy = busyId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  item.status === 'open'
                    ? 'border-[#FDE68A] bg-[#FAF8F4]'
                    : 'border-[#E7E4DE] bg-[#FAF8F4]/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span
                      className={`px-2 py-0.5 rounded border ${
                        item.status === 'open'
                          ? 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
                          : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                      }`}
                    >
                      {item.status === 'open' ? 'Menunggu' : 'Selesai'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#92400E]">
                      {REPORT_CATEGORY_LABEL[item.category] || item.category}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#0F172A]">
                      {item.babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#065F46]">
                      {item.kind === 'lisan' ? 'Lisan' : 'Tulisan'} ·{' '}
                      {MODE_SHORT_LABEL[item.modeOrFormat] || item.modeOrFormat}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#475569]">
                      {SCOPE_SHORT_LABEL[item.scope] || item.scope}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#475569] tabular-nums">{item.createdAt}</span>
                </div>

                <div className="rounded-lg bg-white border border-[#E7E4DE] px-3 py-2 space-y-0.5">
                  <div className="text-[11px] font-mono text-[#475569]">ID: {item.questionId}</div>
                  {item.questionLabel && (
                    <div dir="auto" className="text-xs font-medium text-[#0F172A] leading-relaxed">
                      {item.questionLabel}
                    </div>
                  )}
                </div>

                {item.description && (
                  <p dir="auto" className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">
                    &ldquo;{item.description}&rdquo;
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E7E4DE]">
                  <div className="text-[11px] text-[#475569]">
                    Pelapor: <strong className="text-[#0F172A]">{item.studentName}</strong>
                    {item.studentKelas ? ` (${item.studentKelas})` : ''}
                    {item.resolvedBy ? ` · Ditandai selesai oleh ${item.resolvedBy}` : ''}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleStatus(item)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-50 ${
                        item.status === 'open'
                          ? 'bg-[#065F46] border-[#065F46] text-white hover:bg-[#004532]'
                          : 'bg-white border-[#D6D3CD] text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      {item.status === 'open' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tandai Selesai
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          Buka Kembali
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(item)}
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-[#991B1B] text-xs font-semibold transition-colors disabled:opacity-50"
                      title="Hapus laporan"
                      aria-label={`Hapus laporan ${item.questionId}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
