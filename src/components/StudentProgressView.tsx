import React, { useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  ManualScoreRecord,
  PASSING_SCORE,
  QuizAttempt,
  SetoranRecord,
  Student,
} from '../data/students';
import { summarizeBabAttempts } from '../utils/babScores';
import {
  computeFinalGradeSummary,
  formatGradeNumber,
} from '../utils/finalGrades';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
  getActiveSemesterBabs,
  isExamSectionOpen,
} from '../utils/examAccess';
import { buildReviewUrl } from '../utils/examSession';

interface StudentProgressViewProps {
  student: Student;
  attempts: QuizAttempt[];
  setoran?: SetoranRecord;
  manualScore?: ManualScoreRecord;
  examAccess?: ExamAccessConfig;
  onStartBabExam: (babId: string) => void;
}

const MODE_LABELS: Record<QuizAttempt['mode'], string> = {
  ujian_bab: 'Ujian Per Bab',
  istilahi: 'Tashrif Istilahi',
  lughawi: 'Tashrif Lughawi',
  tebak_shighat: 'Tebak Shighat',
  susun_tashrif: 'Susun Tabel',
};

export const StudentProgressView: React.FC<StudentProgressViewProps> = ({
  student,
  attempts,
  setoran,
  manualScore,
  examAccess = DEFAULT_EXAM_ACCESS,
  onStartBabExam,
}) => {
  const openAttemptReview = (attempt: QuizAttempt) => {
    window.location.assign(
      buildReviewUrl({ attemptId: attempt.id, returnSection: 'my_progress' })
    );
  };

  const myAttempts = useMemo(
    () => attempts.filter((a) => a.studentId === student.id),
    [attempts, student.id]
  );

  const classBabs = useMemo(
    () => getActiveSemesterBabs(examAccess, student.kelas),
    [examAccess, student.kelas]
  );

  const perBabRows = useMemo(() => {
    return classBabs.map((bab) => {
      const summary = summarizeBabAttempts(bab, myAttempts);
      return {
        bab,
        summary,
        attemptCount: summary.attemptCount,
        bestScore: summary.bestScore,
        latestScore: summary.latestScore,
        lastTime: summary.latestTime,
        passed: summary.passed,
      };
    });
  }, [classBabs, myAttempts]);

  const completedBabsCount = perBabRows.filter((r) => r.bestScore !== null).length;
  const passedBabsCount = perBabRows.filter((r) => r.passed).length;
  const avgBestScore =
    completedBabsCount > 0
      ? Math.round(
          perBabRows
            .filter((r) => r.bestScore !== null)
            .reduce((sum, r) => sum + (r.bestScore ?? 0), 0) / completedBabsCount
        )
      : 0;
  const webScoreForFinal = completedBabsCount > 0 ? avgBestScore : null;
  const finalGrade = useMemo(
    () => computeFinalGradeSummary(webScoreForFinal, manualScore),
    [webScoreForFinal, manualScore]
  );
  const oralSetoranBabs = setoran?.completedBabs || [];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Bab Dikerjakan</div>
          <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
            {completedBabsCount} / {classBabs.length} Bab
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {student.kelas} · Kelompok {student.gender}
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">
            {student.kelas === 'Reguler 1'
              ? 'Rata-rata Ujian Web (50%)'
              : 'Rata-rata Ujian Web'}
          </div>
          <div className="text-xl sm:text-2xl font-semibold text-[#065F46] tabular-nums mt-1">
            {completedBabsCount > 0 ? avgBestScore : '—'}
          </div>
          <div className="text-xs text-[#475569] mt-1">
            <span className="tabular-nums">{passedBabsCount}</span> Bab lulus (KKM <span className="tabular-nums">{PASSING_SCORE}</span>)
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#475569]">Total Pengerjaan Ujian</div>
          <div className="text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums mt-1">
            {myAttempts.length} Kali
          </div>
          <div className="text-xs text-[#475569] mt-1">
            {oralSetoranBabs.length > 0
              ? `Setoran lisan diverifikasi: ${oralSetoranBabs.length} Bab`
              : `Seluruh pengerjaan tercatat otomatis`}
          </div>
        </div>
      </div>

      {/* Weighted Final Score Breakdown Card (Semester 1 Reguler 1: 50% Web + 10% UTS + 40% UAS) */}
      {student.kelas === 'Reguler 1' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                Komposisi Nilai Akhir Semester 1 (50% Ujian Web · 10% UTS · 40% UAS)
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Nilai UTS dan UAS Semester 1 diinput oleh pengajar/admin sebagai bagian dari evaluasi akhir Reguler 1.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded text-xs font-semibold border ${
                finalGrade.finalScore === null
                  ? 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                  : !finalGrade.isComplete
                  ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  : finalGrade.passed
                  ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                  : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
              }`}
            >
              {finalGrade.finalScore === null
                ? 'Belum Ada Nilai'
                : !finalGrade.isComplete
                ? 'Nilai Sementara (Belum Lengkap)'
                : finalGrade.passed
                ? `Lulus (KKM ${PASSING_SCORE})`
                : `Di Bawah KKM (${PASSING_SCORE})`}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Ujian Web (Bobot 50%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.webScore !== null ? finalGrade.webScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.webWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.webWeighted)} poin`
                  : 'Belum ada Bab selesai'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Nilai UTS Sem. 1 (Bobot 10%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.utsScore !== null ? finalGrade.utsScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.utsWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.utsWeighted)} poin`
                  : 'Belum diinput admin'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]">
              <div className="text-[11px] font-medium text-[#475569]">
                Nilai UAS Sem. 1 (Bobot 40%)
              </div>
              <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
                {finalGrade.uasScore !== null ? finalGrade.uasScore : '—'}
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {finalGrade.uasWeighted !== null
                  ? `Kontribusi: ${formatGradeNumber(finalGrade.uasWeighted)} poin`
                  : 'Belum diinput admin'}
              </div>
            </div>

            <div className="p-3.5 sm:p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
              <div className="text-[11px] font-semibold text-[#065F46]">
                Total Nilai Akhir Sem. 1
              </div>
              <div className="text-2xl font-semibold text-[#065F46] tabular-nums mt-1">
                {formatGradeNumber(finalGrade.finalScore)}
              </div>
              <div className="text-[11px] text-[#065F46] mt-1">
                {finalGrade.isComplete
                  ? 'Akumulasi penuh 100%'
                  : 'Menunggu komponen lengkap'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Per-Bab Score Breakdown Table */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Rekap Nilai Ujian Per Bab
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              Nilai terbaik Anda pada setiap bab (KKM kelulusan: {PASSING_SCORE}).
            </p>
          </div>
        </div>

        {perBabRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569]">
            Belum ada soal ujian yang tersedia untuk kelas {student.kelas}.
          </div>
        ) : (
          <>
            <div className="md:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
              Geser tabel ke kanan untuk melihat semua kolom →
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] text-xs font-semibold text-[#475569] bg-[#F4F0EA]">
                    <th className="py-3 px-3 sm:px-5">Bab</th>
                    <th className="py-3 px-3 sm:px-5">Wazan &amp; Materi</th>
                    <th className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">Status</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai Terbaik</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai Terakhir</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {perBabRows.map((row) => (
                    <tr key={row.bab.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-3 px-3 sm:px-5 font-semibold text-[#0F172A] whitespace-nowrap">
                        {row.bab.kode}
                      </td>
                      <td className="py-3 px-3 sm:px-5 min-w-[160px]">
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg font-semibold leading-[1.9] py-0.5 text-[#0F172A] text-right"
                        >
                          {row.bab.wazanAr}
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          {row.bab.namaBab}
                        </div>
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-center whitespace-nowrap">
                        {row.attemptCount === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#F4F0EA] text-[#475569] border border-[#E7E4DE]">
                            <Clock className="w-3 h-3" />
                            Belum Ujian
                          </span>
                        ) : row.bestScore === null ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                            <Clock className="w-3 h-3" />
                            {row.summary.completedSections}/{row.summary.totalSections} Bagian
                          </span>
                        ) : row.passed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                            <CheckCircle2 className="w-3 h-3" />
                            Lulus
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                            Perlu Mengulang
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums">
                        {row.bestScore !== null ? (
                          <span
                            className={`text-sm font-semibold ${
                              row.passed ? 'text-[#065F46]' : 'text-[#991B1B]'
                            }`}
                          >
                            {row.bestScore}
                          </span>
                        ) : (
                          <span className="text-[#64748B]">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums text-[#475569]">
                        {row.latestScore !== null ? row.latestScore : '—'}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        {!isExamSectionOpen(examAccess, student.kelas, row.bab.id, null) ? (
                          <span className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-semibold rounded-lg bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] whitespace-nowrap">
                            <Lock className="w-3 h-3" />
                            Ditutup
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onStartBabExam(row.bab.id)}
                            className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                              row.attemptCount > 0 && !row.summary.sectioned
                                ? 'bg-white border border-[#D6D3CD] text-[#0F172A] hover:bg-[#F4F0EA]'
                                : 'bg-[#065F46] hover:bg-[#064E3B] text-white'
                            }`}
                          >
                            {row.summary.sectioned ? (
                              <>
                                <Play className="w-3 h-3" />
                                Pilih Bagian
                              </>
                            ) : row.attemptCount > 0 ? (
                              <>
                                <RotateCcw className="w-3 h-3" />
                                Ulangi
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3" />
                                Kerjakan
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Student's Own Chronological Exam History */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-[#065F46] shrink-0" />
            <h2 className="text-base font-semibold text-[#0F172A]">
              Riwayat Pengerjaan Ujian Saya
            </h2>
          </div>
          <span className="text-xs text-[#475569] tabular-nums shrink-0">
            {myAttempts.length} Catatan
          </span>
        </div>

        {myAttempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#475569]">
            Anda belum mengerjakan ujian bab apa pun. Pilih salah satu bab di atas untuk mulai mengerjakan.
          </div>
        ) : (
          <>
            <div className="md:hidden px-4 py-2 text-[11px] font-medium text-[#475569] bg-[#FAF8F4] border-b border-[#E7E4DE]">
              Geser tabel ke kanan untuk melihat semua kolom →
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D6D3CD] text-xs font-semibold text-[#475569] bg-[#F4F0EA]">
                    <th className="py-3 px-3 sm:px-5 whitespace-nowrap">Waktu</th>
                    <th className="py-3 px-3 sm:px-5">Bab</th>
                    <th className="py-3 px-3 sm:px-5 whitespace-nowrap">Jenis</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Benar</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Nilai</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Tanda</th>
                    <th className="py-3 px-3 sm:px-5 text-right whitespace-nowrap">Jawaban</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E4DE] text-xs">
                  {myAttempts.map((att) => (
                    <tr key={att.id} className="hover:bg-[#FAF8F4]">
                      <td className="py-3 px-3 sm:px-5 text-[#475569] tabular-nums whitespace-nowrap">
                        {att.timestamp}
                      </td>
                      <td className="py-3 px-3 sm:px-5 font-semibold text-[#0F172A] min-w-[140px]">
                        {att.babLabel}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-[#475569] whitespace-nowrap">
                        {MODE_LABELS[att.mode]}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums text-[#0F172A] whitespace-nowrap">
                        {att.correctCount} / {att.totalQuestions}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            att.score >= PASSING_SCORE
                              ? 'text-[#065F46]'
                              : 'text-[#991B1B]'
                          }`}
                        >
                          {att.score}
                        </span>
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        {(() => {
                          const markedCount =
                            att.markedQuestionCount ??
                            att.reviewItems?.filter((item) => item.markedAsProblem).length ??
                            0;
                          return markedCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2 py-0.5 rounded">
                              <Flag className="w-3 h-3" />
                              {markedCount}
                            </span>
                          ) : (
                            <span className="text-[#64748B]">—</span>
                          );
                        })()}
                      </td>
                      <td className="py-3 px-3 sm:px-5 text-right">
                        <button
                          type="button"
                          onClick={() => openAttemptReview(att)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Lihat Jawaban
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
