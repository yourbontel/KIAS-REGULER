import React, { useMemo } from 'react';
import { Award, CheckCircle2, Clock, Info } from 'lucide-react';
import {
  NahwuScoreRecord,
  PASSING_SCORE,
  Student,
} from '../data/students';
import {
  NAHWU_SCORE_LIMITS,
  computeNahwuGradeSummary,
  formatNahwuNumber,
} from '../utils/nahwuGrades';

interface NahwuStudentProgressViewProps {
  student: Student;
  nahwuScore?: NahwuScoreRecord;
}

function formatUpdatedAt(iso?: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(parsed);
  } catch {
    return iso;
  }
}

export const NahwuStudentProgressView: React.FC<NahwuStudentProgressViewProps> = ({
  student,
  nahwuScore,
}) => {
  const summary = useMemo(
    () => computeNahwuGradeSummary(nahwuScore),
    [nahwuScore]
  );

  const formattedUpdatedAt = useMemo(
    () => formatUpdatedAt(nahwuScore?.updatedAt),
    [nahwuScore?.updatedAt]
  );

  const filledCoreCount =
    (summary.utsScore !== null ? 1 : 0) +
    (summary.uasScore !== null ? 1 : 0) +
    (summary.tugasScore !== null ? 1 : 0) +
    summary.quizFilledCount;

  const quizzes = [
    { label: 'Kuis 1', score: summary.quiz1Score },
    { label: 'Kuis 2', score: summary.quiz2Score },
    { label: 'Kuis 3', score: summary.quiz3Score },
    { label: 'Kuis 4', score: summary.quiz4Score },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Total Nilai Nahwu</div>
          <div className="text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            {formatNahwuNumber(summary.finalScore)}
            <span className="text-xs font-medium text-[#475569] ml-1">/ 100</span>
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {student.kelas} · Kelompok {student.gender}
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Total Kuis (4×5 Poin)</div>
          <div className="text-xl sm:text-2xl font-bold text-[#92400E] tabular-nums mt-1">
            {formatNahwuNumber(summary.quizTotal)}
            <span className="text-xs font-medium text-[#475569] ml-1">/ 20</span>
          </div>
          <div className="text-xs text-[#475569] mt-1 tabular-nums">
            {summary.quizFilledCount} dari {NAHWU_SCORE_LIMITS.QUIZ_COUNT} kuis sudah dinilai
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Kelengkapan Komponen</div>
          <div className="text-xl sm:text-2xl font-bold text-[#0F172A] tabular-nums mt-1">
            {filledCoreCount} / 7
          </div>
          <div className="text-xs text-[#475569] mt-1">
            UTS, UAS, Tugas &amp; Kuis 1–4 (KKM {PASSING_SCORE})
          </div>
        </div>
      </div>

      {/* Empty State Banner when no scores entered yet */}
      {summary.finalScore === null && (
        <div
          role="status"
          className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7]/60 p-4 sm:p-5 flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="space-y-1 text-xs">
            <div className="font-bold text-[#0F172A] text-sm">
              Nilai Ilmu Nahwu Belum Diinput Pengajar
            </div>
            <p className="text-[#475569] leading-relaxed">
              Belum ada komponen nilai (UTS, UAS, Tugas, maupun Kuis 1–4) yang tercatat untuk akun Anda saat ini. Nilai akan otomatis tampil di halaman ini segera setelah pengajar/admin memasukkan hasil evaluasi Anda.
            </p>
          </div>
        </div>
      )}

      {/* Main Grade Composition Breakdown */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
              Komposisi Nilai Nahwu Reguler 1 (30% UTS · 40% UAS · 10% Tugas · 20% Kuis)
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Seluruh komponen nilai Nahwu Reguler 1 diinput oleh pengajar/admin sesuai skala poin masing-masing.
            </p>
            {formattedUpdatedAt && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569] mt-1.5 tabular-nums">
                <Clock className="w-3 h-3 text-[#92400E]" />
                Terakhir diperbarui: <strong className="text-[#0F172A]">{formattedUpdatedAt}</strong>
              </div>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border ${
              summary.finalScore === null
                ? 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                : !summary.isComplete
                ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                : summary.passed
                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
            }`}
          >
            {summary.isComplete && summary.passed ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Clock className="w-3.5 h-3.5" />
            )}
            {summary.finalScore === null
              ? 'Belum Ada Nilai'
              : !summary.isComplete
              ? 'Nilai Sementara (Belum Lengkap)'
              : summary.passed
              ? `Lulus (KKM ${PASSING_SCORE})`
              : `Di Bawah KKM (${PASSING_SCORE})`}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 sm:p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
            <div className="text-[11px] font-medium text-[#475569]">
              UTS (Skala 0–30 · 30%)
            </div>
            <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
              {formatNahwuNumber(summary.utsScore)}
            </div>
            <div className="text-[11px] text-[#475569] mt-1 tabular-nums">
              {summary.utsScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.UTS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
            <div className="text-[11px] font-medium text-[#475569]">
              UAS (Skala 0–40 · 40%)
            </div>
            <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
              {formatNahwuNumber(summary.uasScore)}
            </div>
            <div className="text-[11px] text-[#475569] mt-1 tabular-nums">
              {summary.uasScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.UAS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
            <div className="text-[11px] font-medium text-[#475569]">
              Tugas (Skala 0–10 · 10%)
            </div>
            <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
              {formatNahwuNumber(summary.tugasScore)}
            </div>
            <div className="text-[11px] text-[#475569] mt-1 tabular-nums">
              {summary.tugasScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.TUGAS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD]">
            <div className="text-[11px] font-medium text-[#475569]">
              Total Kuis (4×5 · 20%)
            </div>
            <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-1">
              {formatNahwuNumber(summary.quizTotal)}
            </div>
            <div className="text-[11px] text-[#475569] mt-1 tabular-nums">
              {summary.quizFilledCount > 0
                ? `${summary.quizFilledCount}/4 kuis terisi (maks 20)`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="col-span-2 lg:col-span-1 p-3.5 sm:p-4 rounded-xl bg-[#FEF3C7] border border-[#FDE68A]">
            <div className="text-[11px] font-semibold text-[#92400E] flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#92400E]" />
              Nilai Akhir Nahwu
            </div>
            <div className="text-2xl font-bold text-[#92400E] tabular-nums mt-1">
              {formatNahwuNumber(summary.finalScore)}
            </div>
            <div className="text-[11px] text-[#92400E] mt-1">
              {summary.isComplete
                ? 'Akumulasi penuh 100 poin'
                : 'Menunggu komponen lengkap'}
            </div>
          </div>
        </div>

        {/* 4x Kuis Rincian */}
        <div className="mt-5 pt-5 border-t border-[#E7E4DE]">
          <div className="text-xs font-bold text-[#0F172A] mb-3">
            Rincian Nilai 4x Kuis (Setiap Kuis Maksimal 5 Poin)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quizzes.map((q) => (
              <div
                key={q.label}
                className="p-3.5 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold text-[#0F172A]">
                    {q.label}
                  </div>
                  <div className="text-[11px] text-[#475569]">Maks 5 poin</div>
                </div>
                <div className="text-right tabular-nums">
                  <div
                    className={`text-lg font-bold ${
                      q.score !== null ? 'text-[#0F172A]' : 'text-[#475569]'
                    }`}
                  >
                    {formatNahwuNumber(q.score)}
                  </div>
                  <div className="text-[11px] text-[#475569]">
                    {q.score !== null ? '/ 5' : 'Belum'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
