import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  Flag,
  XCircle,
} from 'lucide-react';
import { PASSING_SCORE, QuizAttemptReviewItem } from '../data/students';
import { EXAM_SECTIONS } from '../utils/quizGenerator';
import { ArabicInlineText } from './ArabicInlineText';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function hasArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export interface ExamResultReviewProps {
  title: string;
  studentName?: string;
  timestamp?: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  passed: boolean;
  reviewItems?: QuizAttemptReviewItem[] | null;
  loadingReview?: boolean;
  reviewError?: string | null;
  onRetryLoadReview?: () => void;
  onRetryExam?: () => void;
  retryLabel?: string;
  onBack: () => void;
  backLabel: string;
  savedNotice?: string;
}

export const ExamResultReview: React.FC<ExamResultReviewProps> = ({
  title,
  studentName,
  timestamp,
  score,
  correctCount,
  totalQuestions,
  passed,
  reviewItems,
  loadingReview = false,
  reviewError = null,
  onRetryLoadReview,
  onRetryExam,
  retryLabel = 'Ujian Ulang',
  onBack,
  backLabel,
  savedNotice,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'correct' | 'wrong'>('all');

  const indexedItems = useMemo(() => {
    if (!reviewItems) return [];
    return reviewItems.map((item, idx) => ({
      item,
      number: idx + 1,
      isCorrect: item.selectedOptionId === item.correctOptionId,
    }));
  }, [reviewItems]);

  const correctTotal = useMemo(
    () => indexedItems.filter((entry) => entry.isCorrect).length,
    [indexedItems]
  );
  const wrongTotal = indexedItems.length - correctTotal;
  const markedTotal = indexedItems.filter((entry) => entry.item.markedAsProblem).length;

  const filteredItems = useMemo(() => {
    if (filterMode === 'correct') return indexedItems.filter((e) => e.isCorrect);
    if (filterMode === 'wrong') return indexedItems.filter((e) => !e.isCorrect);
    return indexedItems;
  }, [indexedItems, filterMode]);

  const sectionBreakdown = useMemo(() => {
    if (!reviewItems || reviewItems.length === 0) return [];
    const sectionsPresent = new Set(
      reviewItems
        .map((item) => item.sectionNumber)
        .filter((n): n is number => typeof n === 'number')
    );
    if (sectionsPresent.size <= 1) return [];
    return EXAM_SECTIONS.map((sec) => {
      const secItems = reviewItems.filter((item) => item.sectionNumber === sec.number);
      if (secItems.length === 0) return null;
      const secCorrect = secItems.filter(
        (item) => item.selectedOptionId === item.correctOptionId
      ).length;
      return {
        sec,
        correct: secCorrect,
        total: secItems.length,
        allRight: secCorrect === secItems.length,
      };
    }).filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [reviewItems]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Score Hero Card */}
      <div
        className={`rounded-xl border p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 ${
          passed
            ? 'bg-[#ECFDF5] border-[#A7F3D0]'
            : 'bg-[#FEF3C7] border-[#FDE68A]'
        }`}
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded bg-white border border-[#D6D3CD]">
              {passed ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#065F46]" />
                  <span className="text-[#065F46]">
                    LULUS UJIAN (KKM {PASSING_SCORE})
                  </span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-[#92400E]" />
                  <span className="text-[#92400E]">
                    PERLU MENGULANG (KKM {PASSING_SCORE})
                  </span>
                </>
              )}
            </div>
            {timestamp && (
              <span className="text-xs text-[#475569] bg-white/90 border border-[#D6D3CD] px-2.5 py-1 rounded">
                Dikerjakan: <span className="tabular-nums">{timestamp}</span>
              </span>
            )}
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A]">
            {title}:{' '}
            <span
              className={`tabular-nums ${
                passed ? 'text-[#065F46]' : 'text-[#92400E]'
              }`}
            >
              {score}
            </span>
            <span className="text-base font-medium text-[#475569]"> / 100</span>
          </h2>

          <p className="text-xs sm:text-sm text-[#475569]">
            Jawaban benar:{' '}
            <strong className="text-[#0F172A] tabular-nums">
              {correctCount} dari {totalQuestions} soal
            </strong>
            .{' '}
            {savedNotice ||
              (studentName ? (
                <>
                  Tercatat pada profil{' '}
                  <strong className="text-[#0F172A]">{studentName}</strong>.
                </>
              ) : null)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
          {onRetryExam && (
            <button
              type="button"
              onClick={onRetryExam}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {retryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
          >
            {backLabel}
          </button>
        </div>
      </div>

      {/* Ringkasan Skor Per Bagian (muncul jika soal mencakup lebih dari 1 bagian) */}
      {sectionBreakdown.length > 0 && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-6">
          <h4 className="text-sm font-semibold text-[#0F172A] mb-3">
            Rincian Skor Per Bagian (6 Istilahi + 6 Lughawi)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sectionBreakdown.map(({ sec, correct, total, allRight }) => {
              const secLabel = sec.title.replace(/^Bagian \d+:\s*/, '');
              return (
                <div
                  key={sec.number}
                  className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[#065F46]">
                      {sec.shortLabel}
                    </div>
                    <div className="text-xs text-[#0F172A] truncate" title={secLabel}>
                      {secLabel}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-xs font-semibold tabular-nums px-2.5 py-1 rounded border ${
                      allRight
                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                        : 'bg-white text-[#0F172A] border-[#D6D3CD]'
                    }`}
                  >
                    {correct}/{total}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pembahasan Per Soal */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-semibold text-[#0F172A]">
              Riwayat Jawaban &amp; Pembahasan
              {indexedItems.length > 0 ? ` (${indexedItems.length} Soal)` : ''}
            </h4>
            {indexedItems.length > 0 && (
              <p className="text-xs text-[#475569] mt-0.5">
                Menampilkan soal, pilihan jawaban Anda, kunci jawaban benar, dan kaidahnya.
              </p>
            )}
            {markedTotal > 0 && (
              <p className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-[#92400E]">
                <Flag className="w-3.5 h-3.5" />
                Peserta menandai {markedTotal} soal sebagai bermasalah.
              </p>
            )}
          </div>

          {indexedItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter pembahasan soal">
              {(
                [
                  { id: 'all', label: `Semua (${indexedItems.length})` },
                  { id: 'correct', label: `Benar (${correctTotal})` },
                  { id: 'wrong', label: `Salah (${wrongTotal})` },
                ] as const
              ).map((tab) => {
                const active = filterMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilterMode(tab.id)}
                    className={`min-h-[40px] px-3 text-xs font-semibold rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-white text-[#475569] border-[#D6D3CD] hover:bg-[#F4F0EA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {loadingReview ? (
          <div className="p-10 flex flex-col items-center justify-center gap-3 text-xs text-[#475569]">
            <Loader2 className="w-5 h-5 animate-spin text-[#065F46]" />
            <span>Memuat rincian soal dan jawaban yang dikerjakan...</span>
          </div>
        ) : reviewError ? (
          <div className="p-8 text-center space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{reviewError}</span>
            </div>
            {onRetryLoadReview && (
              <div>
                <button
                  type="button"
                  onClick={onRetryLoadReview}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Coba Muat Ulang
                </button>
              </div>
            )}
          </div>
        ) : indexedItems.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569] leading-relaxed">
            Rincian soal dan jawaban per nomor untuk pengerjaan ini belum tersimpan karena
            dikerjakan sebelum fitur riwayat jawaban diaktifkan. Ringkasan nilai tetap
            tersimpan pada bagian atas.
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569]">
            Tidak ada soal pada filter ini.
          </div>
        ) : (
          <div className="divide-y divide-[#E7E4DE]">
            {filteredItems.map(({ item, number, isCorrect }) => {
              const chosenOpt = item.options.find(
                (o) => o.id === item.selectedOptionId
              );
              const correctOpt = item.options.find(
                (o) => o.id === item.correctOptionId
              );
              const leftAccent = !isCorrect
                ? 'border-l-4 border-l-[#991B1B]'
                : item.markedAsProblem
                ? 'border-l-4 border-l-[#B45309]'
                : 'border-l-4 border-l-[#065F46]';

              return (
                <div
                  key={`${item.questionId}-${number}`}
                  className={`p-4 sm:p-6 space-y-4 ${leftAccent}`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#475569] tabular-nums">
                        Soal {number}
                      </span>
                      {item.sectionTitle && (
                        <span className="text-[11px] font-medium text-[#475569] bg-[#F4F0EA] border border-[#E7E4DE] px-2 py-0.5 rounded">
                          {item.sectionTitle}
                        </span>
                      )}
                      {item.markedAsProblem && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                          <Flag className="w-3 h-3" /> Ditandai
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                          isCorrect
                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" /> Benar
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" /> Salah
                          </>
                        )}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-[#475569]">{item.babKode}</span>
                  </div>

                  <div className="text-sm font-medium text-[#0F172A]">
                    <div className="leading-relaxed">
                      <ArabicInlineText text={item.promptId} />
                    </div>
                    <div
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-xl sm:text-2xl leading-[2.0] py-0.5 text-[#0F172A] mt-1.5 text-right"
                    >
                      {item.arabicHighlight}
                    </div>
                    {item.arabicSubtext && (
                      <div className="text-xs text-[#475569] mt-1 leading-relaxed">
                        <ArabicInlineText text={item.arabicSubtext} />
                      </div>
                    )}
                  </div>

                  {item.options.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {item.options.map((opt, optIdx) => {
                        const isChosen = opt.id === item.selectedOptionId;
                        const isRightOpt = opt.id === item.correctOptionId;
                        const optHasArabic = hasArabicText(opt.textAr);

                        let cardStyle =
                          'bg-[#FAF8F4] border-[#D6D3CD] text-[#0F172A]';
                        let letterStyle =
                          'bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569]';
                        if (isChosen && isRightOpt) {
                          cardStyle =
                            'bg-[#ECFDF5] border-[#065F46] ring-1 ring-[#065F46] text-[#0F172A]';
                          letterStyle = 'bg-[#065F46] text-white';
                        } else if (isChosen && !isRightOpt) {
                          cardStyle =
                            'bg-[#FEF2F2] border-[#991B1B] ring-1 ring-[#991B1B] text-[#0F172A]';
                          letterStyle = 'bg-[#991B1B] text-white';
                        } else if (isRightOpt) {
                          cardStyle =
                            'bg-[#ECFDF5] border-[#A7F3D0] text-[#0F172A]';
                          letterStyle = 'bg-[#065F46] text-white';
                        }

                        return (
                          <div
                            key={opt.id}
                            className={`p-3.5 rounded-lg border flex flex-col-reverse sm:flex-row sm:items-start justify-between gap-2.5 sm:gap-3 ${cardStyle}`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <span
                                className={`w-6 h-6 rounded text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5 ${letterStyle}`}
                              >
                                {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div
                                  dir={optHasArabic ? 'rtl' : undefined}
                                  lang={optHasArabic ? 'ar' : undefined}
                                  className={`font-semibold ${
                                    optHasArabic
                                      ? 'font-arabic text-lg sm:text-xl leading-[2.0] text-right'
                                      : 'text-xs sm:text-sm leading-relaxed'
                                  }`}
                                >
                                  {opt.textAr}
                                </div>
                                {opt.displaySub && (
                                  <div className="text-[11px] text-[#475569] mt-0.5">
                                    {opt.displaySub}
                                  </div>
                                )}
                              </div>
                            </div>

                            {(isChosen || isRightOpt) && (
                              <span
                                className={`self-start shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border ${
                                  isRightOpt
                                    ? 'bg-white text-[#065F46] border-[#A7F3D0]'
                                    : 'bg-white text-[#991B1B] border-[#FECACA]'
                                }`}
                              >
                                {isRightOpt ? (
                                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                                ) : (
                                  <XCircle className="w-3 h-3 shrink-0" />
                                )}
                                {isChosen && isRightOpt
                                  ? 'Pilihan Anda · Benar'
                                  : isChosen
                                  ? 'Pilihan Anda'
                                  : 'Jawaban Benar'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div
                        className={`p-3 rounded-lg border ${
                          isCorrect
                            ? 'bg-[#ECFDF5] border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] border-[#FECACA]'
                        }`}
                      >
                        <div className="text-[11px] text-[#475569] mb-0.5">
                          Jawaban Anda
                        </div>
                        <div
                          dir={chosenOpt?.textAr && hasArabicText(chosenOpt.textAr) ? 'rtl' : undefined}
                          lang={chosenOpt?.textAr && hasArabicText(chosenOpt.textAr) ? 'ar' : undefined}
                          className={`font-semibold text-[#0F172A] ${
                            chosenOpt?.textAr && hasArabicText(chosenOpt.textAr)
                              ? 'font-arabic text-lg leading-[2.0] text-right'
                              : ''
                          }`}
                        >
                          {chosenOpt?.textAr || '—'}
                        </div>
                      </div>
                      {!isCorrect && (
                        <div className="p-3 rounded-lg border bg-[#ECFDF5] border-[#A7F3D0]">
                          <div className="text-[11px] font-medium text-[#065F46] mb-0.5">
                            Jawaban Benar
                          </div>
                          <div
                            dir={correctOpt?.textAr && hasArabicText(correctOpt.textAr) ? 'rtl' : undefined}
                            lang={correctOpt?.textAr && hasArabicText(correctOpt.textAr) ? 'ar' : undefined}
                            className={`font-semibold text-[#065F46] ${
                              correctOpt?.textAr && hasArabicText(correctOpt.textAr)
                                ? 'font-arabic text-lg leading-[2.0] text-right'
                                : ''
                            }`}
                          >
                            {correctOpt?.textAr || '—'}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-[#475569] bg-[#F4F0EA] p-3 rounded-lg border border-[#D6D3CD] leading-relaxed">
                    <strong className="text-[#0F172A]">Kaidah:</strong>{' '}
                    <ArabicInlineText text={item.explanation} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
