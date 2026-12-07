import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Layers } from 'lucide-react';

interface NahwuPlaceholderViewProps {
  sectionLabel: string;
  isSuperadmin: boolean;
  canSwitchSubject?: boolean;
  onSwitchToShorof: () => void;
  onBackToSubjectSelect: () => void;
  onOpenSharedRoster?: () => void;
}

/**
 * Tampilan placeholder "Segera Hadir" untuk bagian Ilmu Nahwu yang belum dibuka (mis. Reguler 2).
 */
export const NahwuPlaceholderView: React.FC<NahwuPlaceholderViewProps> = ({
  sectionLabel,
  isSuperadmin,
  canSwitchSubject = true,
  onSwitchToShorof,
  onBackToSubjectSelect,
  onOpenSharedRoster,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-12 text-center max-w-2xl mx-auto">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 mb-4">
        <Clock className="w-3.5 h-3.5" />
        Bagian Ilmu Nahwu · Reguler 2 Segera Hadir
      </div>

      <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
        <BookOpen className="w-7 h-7" />
      </div>

      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
        {sectionLabel} — Ilmu Nahwu
      </h2>

      <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
        Saat ini penilaian mata pelajaran <strong>Ilmu Nahwu</strong> (
        <span className="font-arabic text-base" dir="rtl" lang="ar">
          عِلْمُ النَّحْوِ
        </span>
        ) sudah aktif untuk kelas <strong>Reguler 1</strong>. Bagian untuk kelas{' '}
        <strong>Reguler 2</strong> akan aktif setelah materi dan komponen penilaian Reguler 2 ditambahkan.
      </p>

      <div className="mt-6 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs text-slate-600 text-left space-y-1.5">
        <div className="font-semibold text-slate-800 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-emerald-700" />
          Pemisahan Data Terstruktur
        </div>
        <p>
          • Seluruh soal tashrif &amp; nilai ujian tetap tersimpan terpisah di <strong>Bagian Shorof</strong>.
        </p>
        <p>
          • Data siswa dan password akun berlaku sama untuk Shorof maupun Nahwu tanpa perlu mendaftar ulang.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {canSwitchSubject && (
          <button
            type="button"
            onClick={onBackToSubjectSelect}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Pilih Mata Pelajaran
          </button>
        )}

        {isSuperadmin && onOpenSharedRoster && (
          <button
            type="button"
            onClick={onOpenSharedRoster}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Kelola Data Siswa (Terpadu)
          </button>
        )}

        {canSwitchSubject && (
          <button
            type="button"
            onClick={onSwitchToShorof}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
          >
            Buka Bagian Shorof
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
