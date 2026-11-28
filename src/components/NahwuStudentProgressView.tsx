import React, { useMemo } from 'react';
import { Award, CheckCircle2, Clock } from 'lucide-react';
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

export const NahwuStudentProgressView: React.FC<NahwuStudentProgressViewProps> = ({
  student,
  nahwuScore,
}) => {
  const summary = useMemo(
    () => computeNahwuGradeSummary(nahwuScore),
    [nahwuScore]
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
    <div className="space-y-6">
      {/* Top Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Nilai Nahwu</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {formatNahwuNumber(summary.finalScore)}
            <span className="text-xs font-medium text-slate-400 ml-1">/ 100</span>
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {student.kelas} · Kelompok {student.gender}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Total Kuis (4×5 Poin)</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
            {formatNahwuNumber(summary.quizTotal)}
            <span className="text-xs font-medium text-slate-400 ml-1">/ 20</span>
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {summary.quizFilledCount} dari {NAHWU_SCORE_LIMITS.QUIZ_COUNT} kuis sudah dinilai
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs font-medium text-slate-500">Kelengkapan Komponen</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {filledCoreCount} / 7
          </div>
          <div className="text-xs text-slate-500 mt-1">
            UTS, UAS, Tugas &amp; Kuis 1–4 (KKM {PASSING_SCORE})
          </div>
        </div>
      </div>

      {/* Main Grade Composition Breakdown */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Komposisi Nilai Nahwu Reguler 1 (30% UTS · 40% UAS · 10% Tugas · 20% Kuis)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh komponen nilai Nahwu Reguler 1 diinput oleh pengajar/superadmin sesuai skala poin masing-masing.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              summary.finalScore === null
                ? 'bg-slate-100 text-slate-500'
                : !summary.isComplete
                ? 'bg-sky-50 text-sky-800 border border-sky-200'
                : summary.passed
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-amber-50 text-amber-800 border border-amber-200'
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div className="text-[11px] font-medium text-slate-500">
              UTS (Skala 0–30 · 30%)
            </div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
              {formatNahwuNumber(summary.utsScore)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {summary.utsScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.UTS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div className="text-[11px] font-medium text-slate-500">
              UAS (Skala 0–40 · 40%)
            </div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
              {formatNahwuNumber(summary.uasScore)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {summary.uasScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.UAS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div className="text-[11px] font-medium text-slate-500">
              Tugas (Skala 0–10 · 10%)
            </div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
              {formatNahwuNumber(summary.tugasScore)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {summary.tugasScore !== null
                ? `Dari maks ${NAHWU_SCORE_LIMITS.TUGAS} poin`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
            <div className="text-[11px] font-medium text-slate-500">
              Total Kuis (4×5 · 20%)
            </div>
            <div className="text-xl font-bold text-slate-900 tabular-nums mt-1">
              {formatNahwuNumber(summary.quizTotal)}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
              {summary.quizFilledCount > 0
                ? `${summary.quizFilledCount}/4 kuis terisi (maks 20)`
                : 'Belum diinput admin'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
            <div className="text-[11px] font-semibold text-amber-950 flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-700" />
              Nilai Akhir Nahwu
            </div>
            <div className="text-2xl font-bold text-amber-900 tabular-nums mt-1">
              {formatNahwuNumber(summary.finalScore)}
            </div>
            <div className="text-[11px] text-amber-900/80 mt-1">
              {summary.isComplete
                ? 'Akumulasi penuh 100 poin'
                : 'Menunggu komponen lengkap'}
            </div>
          </div>
        </div>

        {/* 4x Kuis Rincian */}
        <div className="mt-5 pt-5 border-t border-slate-200">
          <div className="text-xs font-bold text-slate-900 mb-3">
            Rincian Nilai 4x Kuis (Setiap Kuis Maksimal 5 Poin)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {quizzes.map((q) => (
              <div
                key={q.label}
                className="p-3.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-800">
                    {q.label}
                  </div>
                  <div className="text-[11px] text-slate-500">Maks 5 poin</div>
                </div>
                <div className="text-right tabular-nums">
                  <div
                    className={`text-lg font-bold ${
                      q.score !== null ? 'text-slate-900' : 'text-slate-300'
                    }`}
                  >
                    {formatNahwuNumber(q.score)}
                  </div>
                  <div className="text-[10px] text-slate-400">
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
