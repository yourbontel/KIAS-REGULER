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
  nahwuAttemptCount: number;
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
  nahwuAttemptCount,
  onSelectSubject,
  onOpenAccountModal,
  onRequestLogout,
}) => {
  const isSubjectAllowed = (subjectId: SubjectId) => {
    if (!isSuperadmin) return true;
    return !adminScope || adminScope === 'all' || adminScope === subjectId;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900">
                Madrasah Al-Barkah
              </div>
              <div className="text-[11px] text-slate-500">
                Pilih Mata Pelajaran · Reguler 1 &amp; Reguler 2
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800 max-w-[200px]">
              {isSuperadmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-slate-900 shrink-0" />
              ) : (
                <GraduationCap className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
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
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={onRequestLogout}
              title="Keluar dari akun"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col justify-center">
        <div className="max-w-2xl mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full mb-3">
            {isSuperadmin
              ? `Dashboard ${adminLabel} · Pilih Mata Pelajaran`
              : `${loggedInStudent?.kelas} · Kelompok ${loggedInStudent?.gender}`}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Ahlan wa Sahlan,{' '}
            {isSuperadmin ? adminLabel : loggedInStudent?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Silakan pilih mata pelajaran yang ingin Anda buka. Ujian, rekap nilai, UTS/UAS, kontrol akses, dan peringkat dipisahkan untuk masing-masing mata pelajaran, sedangkan data siswa &amp; akun terhubung secara terpadu.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SUBJECTS.map((subj) => {
            const isShorof = subj.id === 'shorof';
            const attemptCount = isShorof ? shorofAttemptCount : nahwuAttemptCount;
            const allowed = isSubjectAllowed(subj.id);
            return (
              <button
                key={subj.id}
                type="button"
                disabled={!allowed}
                onClick={() => allowed && onSelectSubject(subj.id)}
                className={`group text-left bg-white rounded-2xl border p-6 sm:p-7 transition-all shadow-xs flex flex-col justify-between ${
                  !allowed
                    ? 'border-slate-200 opacity-60 cursor-not-allowed bg-slate-50'
                    : isShorof
                    ? 'border-emerald-200 hover:border-emerald-600 hover:shadow-md'
                    : 'border-slate-200 hover:border-amber-500 hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        !allowed
                          ? 'bg-slate-100 text-slate-400 border border-slate-200'
                          : isShorof
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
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
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        !allowed
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : isShorof
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {allowed ? subj.statusBadge : 'Akses Terbatas'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                      Bagian {subj.label}
                    </h2>
                    <span
                      className="font-arabic text-xl text-slate-500"
                      dir="rtl"
                      lang="ar"
                    >
                      {subj.arabicTitle}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-500 mt-1">
                    {subj.subtitle}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                    {subj.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 tabular-nums">
                    {!allowed
                      ? `Khusus Superadmin / Admin ${subj.label}`
                      : isShorof
                      ? isSuperadmin
                        ? `${attemptCount} sesi tercatat · ${totalStudents} siswa`
                        : `${attemptCount} sesi dikerjakan`
                      : 'Reguler 1 aktif · UTS, UAS, Tugas & 4x Kuis'}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      !allowed
                        ? 'text-slate-400'
                        : isShorof
                        ? 'text-emerald-700 group-hover:text-emerald-800'
                        : 'text-amber-700 group-hover:text-amber-800'
                    }`}
                  >
                    {allowed ? `Buka Bagian ${subj.label}` : 'Terkunci'}
                    {allowed && (
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center gap-2.5 text-xs text-slate-600">
          <Users className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            <strong>Satu Akun &amp; Data Siswa Terpadu:</strong> Data siswa ({totalStudents} terdaftar) dan password akun berlaku sama untuk bagian Shorof maupun Nahwu, sementara nilai, ujian, akses bab, dan peringkat dikelola terpisah.
          </span>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500">
        Madrasah Al-Barkah · Portal Evaluasi Shorof &amp; Nahwu Kelas Reguler 1 &amp; Reguler 2
      </footer>
    </div>
  );
};
