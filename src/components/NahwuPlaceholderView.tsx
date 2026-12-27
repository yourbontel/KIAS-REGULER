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
 * Tampilan placeholder "Segera Hadir" untuk bagian Ilmu Nahwu yang belum dibuka.
 */
export const NahwuPlaceholderView: React.FC<NahwuPlaceholderViewProps> = ({
  sectionLabel,
  isSuperadmin,
  canSwitchSubject = true,
  onSwitchToShorof,
  onBackToSubjectSelect,
  onOpenSharedRoster,
}) => {
  const isReguler2Context = /reguler\s*2/i.test(sectionLabel);

  return (
    <div className="bg-white border border-[#D6D3CD] rounded-xl p-6 sm:p-10 text-center max-w-2xl mx-auto">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] mb-4">
        <Clock className="w-3.5 h-3.5" />
        {isReguler2Context
          ? 'Bagian Ilmu Nahwu · Reguler 2 Segera Hadir'
          : 'Bagian Ilmu Nahwu · Fitur Segera Hadir'}
      </div>

      <div className="w-14 h-14 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center mx-auto mb-4">
        <BookOpen className="w-7 h-7" />
      </div>

      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
        {sectionLabel} — Ilmu Nahwu
      </h2>

      <p className="text-sm text-[#475569] mt-2.5 leading-relaxed">
        {isReguler2Context ? (
          <>
            Saat ini penilaian mata pelajaran <strong className="text-[#0F172A]">Ilmu Nahwu</strong> (
            <span className="font-arabic text-lg leading-[2.0] text-[#92400E]" dir="rtl" lang="ar">
              عِلْمُ النَّحْوِ
            </span>
            ) sudah aktif untuk kelas <strong className="text-[#0F172A]">Reguler 1</strong>. Bagian untuk kelas{' '}
            <strong className="text-[#0F172A]">Reguler 2</strong> akan aktif setelah materi dan komponen penilaian Reguler 2 ditambahkan.
          </>
        ) : (
          <>
            Menu <strong className="text-[#0F172A]">{sectionLabel}</strong> untuk mata pelajaran{' '}
            <strong className="text-[#0F172A]">Ilmu Nahwu</strong> (
            <span className="font-arabic text-lg leading-[2.0] text-[#92400E]" dir="rtl" lang="ar">
              عِلْمُ النَّحْوِ
            </span>
            ) belum tersedia saat ini. Fitur rekap, input nilai, dan peringkat Nahwu aktif untuk kelas{' '}
            <strong className="text-[#0F172A]">Reguler 1</strong>.
          </>
        )}
      </p>

      <div className="mt-6 p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] text-xs text-[#475569] text-left space-y-1.5">
        <div className="font-semibold text-[#0F172A] flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-[#92400E]" />
          Pemisahan Data Terstruktur
        </div>
        <p>
          • Seluruh soal tashrif &amp; nilai ujian tetap tersimpan terpisah di <strong className="text-[#0F172A]">Bagian Shorof</strong>.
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Pilih Mata Pelajaran
          </button>
        )}

        {isSuperadmin && onOpenSharedRoster && (
          <button
            type="button"
            onClick={onOpenSharedRoster}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] hover:bg-[#FDE68A]/70 rounded-lg transition-colors"
          >
            Kelola Data Siswa (Terpadu)
          </button>
        )}

        {canSwitchSubject && (
          <button
            type="button"
            onClick={onSwitchToShorof}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
          >
            Buka Bagian Shorof
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
