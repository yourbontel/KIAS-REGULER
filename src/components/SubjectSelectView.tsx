import React from 'react';
import {
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Student } from '../data/students';
import { type AdminScope } from '../utils/auth';
import { SUBJECTS, type SubjectId } from '../utils/subjects';

interface SubjectSelectViewProps {
  isSuperadmin: boolean;
  adminScope?: AdminScope | null;
  adminLabel?: string;
  loggedInStudent: Student | null;
  totalStudents: number;
  shorofAttemptCount: number;
  onSelectSubject: (subject: SubjectId) => void;
  onOpenAccountModal: () => void;
  onRequestLogout: () => void;
}

/**
 * Halaman pemilihan mata pelajaran (Shorof atau Nahwu) setelah user berhasil login.
 */
export const SubjectSelectView: React.FC<SubjectSelectViewProps> = ({
  isSuperadmin,
  adminScope,
  adminLabel = 'Superadmin',
  loggedInStudent,
  totalStudents,
  shorofAttemptCount,
  onSelectSubject,
  onOpenAccountModal,
  onRequestLogout,
}) => {
  const isReguler2Student = !isSuperadmin && loggedInStudent?.kelas === 'Reguler 2';
  const isSubjectAllowed = (subjectId: SubjectId) => {
    if (!isSuperadmin) return true;
    return !adminScope || adminScope === 'all' || adminScope === subjectId;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#D6D3CD]">
        <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#065F46] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] truncate">
                KIAS Reguler
              </div>
              <div className="hidden sm:block text-[11px] text-[#475569] truncate">
                Pilih Mata Pelajaran · Reguler 1 &amp; Reguler 2
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-xs font-semibold text-[#0F172A] max-w-[200px]">
              {isSuperadmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
              ) : (
                <GraduationCap className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
              )}
              <span className="truncate">
                {isSuperadmin ? adminLabel : loggedInStudent?.name}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenAccountModal}
              title="Ganti Password"
              aria-label="Ganti Password"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#475569]" />
              <span className="hidden sm:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={onRequestLogout}
              title="Keluar dari akun"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/50 border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col justify-center">
        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1 rounded mb-3">
            {isSuperadmin
              ? `Dashboard ${adminLabel} · Pilih Mata Pelajaran`
              : `${loggedInStudent?.kelas} · Kelompok ${loggedInStudent?.gender}`}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
            Ahlan wa Sahlan,{' '}
            {isSuperadmin ? adminLabel : loggedInStudent?.name}
          </h1>
          <p className="text-sm text-[#475569] mt-2 leading-relaxed">
            Silakan pilih mata pelajaran yang ingin Anda buka. Ujian, rekap nilai, UTS/UAS, kontrol akses, dan peringkat dipisahkan untuk masing-masing mata pelajaran, sedangkan data siswa &amp; akun terhubung secara terpadu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {SUBJECTS.map((subj) => {
            const isShorof = subj.id === 'shorof';
            const allowed = isSubjectAllowed(subj.id);
            const isNahwuPendingForReg2 = !isShorof && allowed && isReguler2Student;
            return (
              <article
                key={subj.id}
                className={`group relative text-left rounded-xl border p-5 sm:p-7 transition-colors flex flex-col justify-between ${
                  !allowed
                    ? 'border-[#D6D3CD] bg-[#F4F0EA]'
                    : isShorof
                    ? 'bg-white border-[#A7F3D0] hover:border-[#065F46]'
                    : 'bg-white border-[#FDE68A] hover:border-[#B45309]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`w-11 h-11 rounded-lg flex items-center justify-center shrink-0 border ${
                        !allowed
                          ? 'bg-white text-[#475569] border-[#D6D3CD]'
                          : isShorof
                          ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                          : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                      }`}
                    >
                      {!allowed ? (
                        <Lock className="w-5 h-5" />
                      ) : isShorof ? (
                        <BookOpenCheck className="w-5 h-5" />
                      ) : (
                        <BookOpen className="w-5 h-5" />
                      )}
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                        !allowed
                          ? 'bg-white text-[#475569] border-[#D6D3CD]'
                          : isShorof
                          ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                          : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                      }`}
                    >
                      {!allowed
                        ? 'Akses Terbatas'
                        : isNahwuPendingForReg2
                        ? 'Reguler 2 Menyusul'
                        : subj.statusBadge}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                      Bagian {subj.label}
                    </h2>
                    <span
                      className={`font-arabic text-2xl leading-[2.0] shrink-0 ${
                        !allowed
                          ? 'text-[#475569]'
                          : isShorof
                          ? 'text-[#065F46]'
                          : 'text-[#92400E]'
                      }`}
                      dir="rtl"
                      lang="ar"
                    >
                      {subj.arabicTitle}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-[#475569] mt-1">
                    {subj.subtitle}
                  </div>

                  <p className="text-xs sm:text-sm text-[#475569] mt-3 leading-relaxed">
                    {subj.description}
                  </p>

                  {isNahwuPendingForReg2 && (
                    <div className="mt-3 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-3 py-2 text-xs font-medium text-[#92400E]">
                      Belum tersedia untuk Reguler 2 — menyusul
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-[#E7E4DE] flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#475569]">
                    {!allowed ? (
                      `Khusus Superadmin / Admin ${subj.label}`
                    ) : isShorof ? (
                      isSuperadmin ? (
                        <>
                          <span className="tabular-nums font-semibold text-[#0F172A]">{shorofAttemptCount}</span> sesi tercatat ·{' '}
                          <span className="tabular-nums font-semibold text-[#0F172A]">{totalStudents}</span> siswa
                        </>
                      ) : (
                        <>
                          <span className="tabular-nums font-semibold text-[#0F172A]">{shorofAttemptCount}</span> sesi dikerjakan
                        </>
                      )
                    ) : isNahwuPendingForReg2 ? (
                      'Belum tersedia untuk Reguler 2 — menyusul'
                    ) : (
                      'Reguler 1 aktif · UTS, UAS, Tugas & 4× Kuis'
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!allowed}
                    onClick={() => allowed && onSelectSubject(subj.id)}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      !allowed
                        ? 'text-[#475569] cursor-not-allowed'
                        : isShorof
                        ? 'text-[#065F46] group-hover:bg-[#ECFDF5] after:content-[\'\'] after:absolute after:inset-0 after:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#065F46]'
                        : 'text-[#92400E] group-hover:bg-[#FEF3C7] after:content-[\'\'] after:absolute after:inset-0 after:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]'
                    }`}
                  >
                    {allowed ? `Buka Bagian ${subj.label}` : 'Terkunci'}
                    {allowed && (
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl bg-[#F4F0EA] border border-[#D6D3CD] px-4 py-3 flex items-start gap-2.5 text-xs text-[#475569]">
          <Users className="w-4 h-4 text-[#065F46] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#0F172A]">Satu Akun &amp; Data Siswa Terpadu:</strong> Data siswa (<span className="tabular-nums font-semibold text-[#0F172A]">{totalStudents}</span> terdaftar) dan password akun berlaku sama untuk bagian Shorof maupun Nahwu, sementara nilai, ujian, akses bab, dan peringkat dikelola terpisah.
          </span>
        </div>
      </main>

      <footer className="bg-white border-t border-[#D6D3CD] py-4 px-4 sm:px-6 text-center text-xs text-[#475569]">
        KIAS Reguler · Portal Evaluasi Shorof &amp; Nahwu Kelas Reguler 1 &amp; Reguler 2
      </footer>
    </div>
  );
};
