import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldCheck,
  GraduationCap,
  Search,
  Eye,
  EyeOff,
  Lock,
  UserCheck,
  KeyRound,
  AlertCircle,
  BookOpen,
  ChevronRight,
  ChevronDown,
  MapPin,
  Users,
  X,
  UserPlus,
  RotateCcw,
} from 'lucide-react';
import { Student, StudentClass, StudentGender } from '../data/students';
import { checkStudentHasPassword } from '../utils/studentCredentials';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

interface LoginViewProps {
  students: Student[];
  onLoginSuperadmin: (username: string, password: string) => Promise<string | null>;
  onLoginStudent: (studentId: string, password: string) => Promise<string | null>;
  onRegisterStudentPassword: (studentId: string, newPassword: string) => Promise<string | null>;
  onRegisterUnlistedStudent: (
    student: Omit<Student, 'id'>
  ) => Promise<{ student: Student | null; error: string | null }>;
  noticeMessage?: string | null;
}

type LoginTab = 'student' | 'superadmin';
type PasswordStatus = 'idle' | 'loading' | 'active' | 'unregistered' | 'error';

export const LoginView: React.FC<LoginViewProps> = ({
  students,
  onLoginSuperadmin,
  onLoginStudent,
  onRegisterStudentPassword,
  onRegisterUnlistedStudent,
  noticeMessage,
}) => {
  const [activeTab, setActiveTab] = useState<LoginTab>('student');

  // Student login state
  const [filterClass, setFilterClass] = useState<'Semua' | StudentClass>('Semua');
  const [filterGender, setFilterGender] = useState<'Semua' | StudentGender>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [passwordStatus, setPasswordStatus] = useState<PasswordStatus>('idle');
  const [passwordStatusError, setPasswordStatusError] = useState<string | null>(null);
  const [statusRetryKey, setStatusRetryKey] = useState(0);
  const [studentPassword, setStudentPassword] = useState('');
  const [studentConfirmPassword, setStudentConfirmPassword] = useState('');
  const [identityConfirmed, setIdentityConfirmed] = useState(false);
  const [showIdentityConfirmPopup, setShowIdentityConfirmPopup] = useState(false);
  const [showStudentPass, setShowStudentPass] = useState(false);
  const [studentError, setStudentError] = useState<string | null>(null);
  const [studentBusy, setStudentBusy] = useState(false);
  const [showUnlistedForm, setShowUnlistedForm] = useState(false);
  const [unlistedName, setUnlistedName] = useState('');
  const [unlistedClass, setUnlistedClass] = useState<StudentClass>('Reguler 1');
  const [unlistedGender, setUnlistedGender] = useState<StudentGender>('Ikhwan');
  const [unlistedCity, setUnlistedCity] = useState('');
  const [unlistedError, setUnlistedError] = useState<string | null>(null);

  // Admin login state
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminBusy, setAdminBusy] = useState(false);

  const realStudentCount = useMemo(
    () => students.filter((s) => !s.id.startsWith('demo-')).length,
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (s.id.startsWith('demo-')) return false;
      if (filterClass !== 'Semua' && s.kelas !== filterClass) return false;
      if (filterGender !== 'Semua' && s.gender !== filterGender) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.kota.toLowerCase().includes(q)
      );
    });
  }, [students, filterClass, filterGender, searchQuery]);

  const demoStudents = useMemo(
    () => students.filter((s) => s.id.startsWith('demo-')),
    [students]
  );

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  // Check single-student activation status on demand (never leaks bulk status)
  useEffect(() => {
    if (!selectedStudentId) {
      setPasswordStatus('idle');
      setPasswordStatusError(null);
      return;
    }
    let cancelled = false;
    setPasswordStatus('loading');
    setPasswordStatusError(null);
    void checkStudentHasPassword(selectedStudentId)
      .then((hasPw) => {
        if (!cancelled) {
          setPasswordStatus(hasPw ? 'active' : 'unregistered');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPasswordStatus('error');
          setPasswordStatusError(
            err instanceof Error ? err.message : 'Gagal memeriksa status akun siswa.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedStudentId, statusRetryKey]);

  // Refs for tabs, search focus restore, and identity confirmation modal
  const studentTabRef = useRef<HTMLButtonElement>(null);
  const adminTabRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const shouldFocusSearchRef = useRef(false);
  const identityDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showIdentityConfirmPopup) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    identityDialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowIdentityConfirmPopup(false);
        return;
      }
      if (e.key === 'Tab' && identityDialogRef.current) {
        const focusable = identityDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === identityDialogRef.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (!shouldFocusSearchRef.current && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [showIdentityConfirmPopup]);

  useEffect(() => {
    if (!selectedStudentId && shouldFocusSearchRef.current) {
      shouldFocusSearchRef.current = false;
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [selectedStudentId]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next: LoginTab = activeTab === 'student' ? 'superadmin' : 'student';
      setActiveTab(next);
      if (next === 'student') {
        setAdminError(null);
        studentTabRef.current?.focus();
      } else {
        setStudentError(null);
        adminTabRef.current?.focus();
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveTab('student');
      setAdminError(null);
      studentTabRef.current?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveTab('superadmin');
      setStudentError(null);
      adminTabRef.current?.focus();
    }
  };

  const hasExistingPassword = passwordStatus === 'active';

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    setStudentPassword('');
    setStudentConfirmPassword('');
    setIdentityConfirmed(false);
    setShowIdentityConfirmPopup(false);
    setStudentError(null);
  };

  const resetSelectedStudent = () => {
    shouldFocusSearchRef.current = true;
    setSelectedStudentId('');
    setPasswordStatus('idle');
    setPasswordStatusError(null);
    setStudentPassword('');
    setStudentConfirmPassword('');
    setIdentityConfirmed(false);
    setShowIdentityConfirmPopup(false);
    setStudentError(null);
  };

  const handleUnlistedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlistedName.trim() || studentBusy) return;
    setStudentBusy(true);
    setUnlistedError(null);
    const result = await onRegisterUnlistedStudent({
      name: unlistedName.trim(),
      kelas: unlistedClass,
      gender: unlistedGender,
      kota: unlistedCity.trim() || '-',
    });
    if (result.error || !result.student) {
      setUnlistedError(result.error || 'Pendaftaran belum berhasil.');
    } else {
      setShowUnlistedForm(false);
      setUnlistedName('');
      setUnlistedCity('');
      setSearchQuery('');
      handleSelectStudent(result.student.id);
    }
    setStudentBusy(false);
  };

  const handleConfirmIdentityAndRegister = async () => {
    if (!selectedStudent) return;
    setShowIdentityConfirmPopup(false);
    setStudentBusy(true);
    const err = await onRegisterStudentPassword(selectedStudent.id, studentPassword);
    if (err) setStudentError(err);
    setStudentBusy(false);
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError(null);

    if (!selectedStudent) {
      setStudentError('Silakan pilih nama Anda terlebih dahulu dari daftar siswa.');
      return;
    }

    if (passwordStatus !== 'active' && passwordStatus !== 'unregistered') {
      return;
    }

    if (!hasExistingPassword) {
      if (studentPassword.length < 4) {
        setStudentError('Password minimal terdiri dari 4 karakter.');
        return;
      }
      if (studentPassword !== studentConfirmPassword) {
        setStudentError('Konfirmasi password tidak cocok.');
        return;
      }
      if (!identityConfirmed) {
        setStudentError(
          `Centang kotak verifikasi identitas untuk memastikan bahwa "${selectedStudent.name}" benar-benar nama Anda.`
        );
        return;
      }
      setShowIdentityConfirmPopup(true);
    } else {
      if (!studentPassword) {
        setStudentError('Masukkan password Anda.');
        return;
      }
      setStudentBusy(true);
      const err = await onLoginStudent(selectedStudent.id, studentPassword);
      if (err) setStudentError(err);
      setStudentBusy(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    if (!adminUsername.trim() || !adminPassword) {
      setAdminError('Username dan password wajib diisi.');
      return;
    }
    setAdminBusy(true);
    const err = await onLoginSuperadmin(adminUsername.trim(), adminPassword);
    if (err) setAdminError(err);
    setAdminBusy(false);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#0F172A] flex flex-col justify-between">
      {/* Top Minimal Header */}
      <header className="bg-white border-b border-[#D6D3CD] px-4 sm:px-6 py-3">
        <div className="max-w-[1120px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#065F46] text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A]">
                KIAS Reguler
              </div>
              <div className="text-[11px] text-[#475569] truncate">
                Portal Ujian &amp; Evaluasi Nahwu · Shorof
              </div>
            </div>
          </div>
          <div className="text-xs text-[#475569] hidden sm:block shrink-0">
            <span className="tabular-nums font-semibold text-[#0F172A]">{realStudentCount}</span> Siswa Terdaftar · Reguler 1 &amp; 2
          </div>
        </div>
      </header>

      {/* Main Centered Login Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="w-full max-w-[560px]">
          <div className="text-center mb-5 sm:mb-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1 rounded mb-3">
              <Lock className="w-3.5 h-3.5" />
              Portal Masuk Terpadu
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Masuk ke Portal Kelas
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] mt-1.5">
              Pilih peran Anda untuk memilih mata pelajaran Shorof atau Nahwu serta mengelola kelas.
            </p>
          </div>

          {noticeMessage && (
            <div
              role="status"
              className="mb-4 p-3 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-[#92400E]" />
              <span>{noticeMessage}</span>
            </div>
          )}

          <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
            {/* Role Tabs */}
            <div
              role="tablist"
              aria-label="Pilih peran masuk"
              onKeyDown={handleTabKeyDown}
              className="grid grid-cols-2 border-b border-[#D6D3CD] bg-[#F4F0EA] p-1.5 gap-1.5"
            >
              <button
                ref={studentTabRef}
                id="login-tab-student"
                type="button"
                role="tab"
                aria-selected={activeTab === 'student'}
                aria-controls="login-panel-student"
                tabIndex={activeTab === 'student' ? 0 : -1}
                onClick={() => {
                  setActiveTab('student');
                  setAdminError(null);
                }}
                className={`min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === 'student'
                    ? 'bg-white text-[#065F46] border border-[#D6D3CD]'
                    : 'border border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" />
                Login Siswa
              </button>
              <button
                ref={adminTabRef}
                id="login-tab-superadmin"
                type="button"
                role="tab"
                aria-selected={activeTab === 'superadmin'}
                aria-controls="login-panel-superadmin"
                tabIndex={activeTab === 'superadmin' ? 0 : -1}
                onClick={() => {
                  setActiveTab('superadmin');
                  setStudentError(null);
                }}
                className={`min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeTab === 'superadmin'
                    ? 'bg-white text-[#0F172A] border border-[#D6D3CD]'
                    : 'border border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Admin / Pengelola
              </button>
            </div>

            {/* STUDENT LOGIN TAB */}
            {activeTab === 'student' && (
              <div
                id="login-panel-student"
                role="tabpanel"
                aria-labelledby="login-tab-student"
                className="p-4 sm:p-7 space-y-5"
              >
                {!selectedStudent ? (
                  <>
                    {demoStudents.length > 0 && (
                      <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] space-y-2.5">
                        <div className="text-xs font-semibold text-[#065F46]">
                          Coba Akun Demo Siswa
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {demoStudents.map((demo) => (
                            <button
                              key={demo.id}
                              type="button"
                              onClick={() => handleSelectStudent(demo.id)}
                              className="min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] rounded-lg transition-colors"
                            >
                              <span className="truncate">Demo {demo.kelas}</span>
                              <span className="text-[11px] font-medium text-[#ECFDF5] shrink-0">
                                Pilih →
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="student-search-input"
                          className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5"
                        >
                          <Users className="w-3.5 h-3.5 text-[#065F46]" />
                          1. Cari &amp; Pilih Nama Anda
                        </label>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#F4F0EA] border border-[#D6D3CD] text-[#0F172A]">
                          <span className="tabular-nums">{filteredStudents.length}</span> siswa
                        </span>
                      </div>

                      {/* Segmented Pill Filters */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div
                          role="group"
                          aria-label="Filter Kelas"
                          className="min-w-0 grid grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)_minmax(0,1fr)] gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]"
                        >
                          {(
                            [
                              { value: 'Semua', label: 'Semua' },
                              { value: 'Reguler 1', label: 'Reguler 1' },
                              { value: 'Reguler 2', label: 'Reguler 2' },
                            ] as const
                          ).map((opt) => {
                            const active = filterClass === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setFilterClass(opt.value)}
                                className={`min-w-0 min-h-[40px] py-1.5 px-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-white text-[#065F46] ring-1 ring-[#A7F3D0]'
                                    : 'text-[#475569] hover:text-[#0F172A]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>

                        <div
                          role="group"
                          aria-label="Filter Kelompok"
                          className="min-w-0 grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]"
                        >
                          {(
                            [
                              { value: 'Semua', label: 'Semua' },
                              { value: 'Ikhwan', label: 'Ikhwan' },
                              { value: 'Akhwat', label: 'Akhwat' },
                            ] as const
                          ).map((opt) => {
                            const active = filterGender === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setFilterGender(opt.value)}
                                className={`min-w-0 min-h-[40px] py-1.5 px-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                                  active
                                    ? 'bg-white text-[#065F46] ring-1 ring-[#A7F3D0]'
                                    : 'text-[#475569] hover:text-[#0F172A]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Search Box */}
                      <div className="relative">
                        <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={searchInputRef}
                          id="student-search-input"
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari nama atau kota asal..."
                          className={`w-full min-h-[44px] pl-10 ${
                            searchQuery ? 'pr-12' : 'pr-3.5'
                          } py-2.5 text-base sm:text-sm bg-white border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:border-[#065F46] transition-colors`}
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Hapus pencarian"
                            className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Student List */}
                      <div className="max-h-72 overflow-y-auto border border-[#D6D3CD] rounded-lg bg-[#FAF8F4] p-1.5 space-y-1">
                        {filteredStudents.length === 0 ? (
                          <div className="py-8 px-4 text-center space-y-2">
                            <div className="w-9 h-9 rounded-full bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569] flex items-center justify-center mx-auto">
                              <Search className="w-4 h-4" />
                            </div>
                            <div className="text-xs font-semibold text-[#0F172A]">
                              Nama siswa tidak ditemukan
                            </div>
                            <div className="text-[11px] text-[#475569]">
                              Coba ubah filter kelas, kelompok, atau kata kunci pencarian.
                            </div>
                          </div>
                        ) : (
                          filteredStudents.map((st) => {
                            const isDemo = st.id.startsWith('demo-');
                            const isReg1 = st.kelas === 'Reguler 1';
                            return (
                              <button
                                key={st.id}
                                type="button"
                                onClick={() => handleSelectStudent(st.id)}
                                className="group w-full min-h-[56px] flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-white border border-transparent hover:border-[#A7F3D0] hover:bg-[#ECFDF5]/60 text-left transition-colors"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 border ${
                                      isDemo
                                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                                        : st.gender === 'Ikhwan'
                                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                        : 'bg-[#F4F0EA] text-[#0F172A] border-[#D6D3CD]'
                                    }`}
                                  >
                                    {getInitials(st.name)}
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs sm:text-sm font-semibold text-[#0F172A] truncate">
                                        {st.name}
                                      </span>
                                      {isDemo && (
                                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#0F172A] text-white shrink-0">
                                          DEMO
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                      <span
                                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded ${
                                          isReg1
                                            ? 'bg-[#ECFDF5] text-[#065F46]'
                                            : 'bg-[#F4F0EA] text-[#0F172A] border border-[#E7E4DE]'
                                        }`}
                                      >
                                        {st.kelas}
                                      </span>
                                      <span className="text-[11px] text-[#475569]">
                                        {st.gender}
                                      </span>
                                      {st.kota && st.kota !== '-' && (
                                        <span className="inline-flex items-center gap-0.5 text-[11px] text-[#475569]">
                                          <MapPin className="w-3 h-3" />
                                          {st.kota}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0 text-[11px] font-semibold text-[#475569] group-hover:text-[#065F46]">
                                  <span>Pilih</span>
                                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>

                      <button
                        type="button"
                        aria-expanded={showUnlistedForm}
                        aria-controls="unlisted-student-form"
                        onClick={() => {
                          setShowUnlistedForm((shown) => !shown);
                          setUnlistedError(null);
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#065F46]/60 bg-[#ECFDF5]/60 px-4 py-2.5 text-xs font-semibold text-[#065F46] transition-colors hover:bg-[#ECFDF5]"
                      >
                        <UserPlus className="h-4 w-4" />
                        Nama saya belum terdaftar
                      </button>

                      {showUnlistedForm && (
                        <form
                          id="unlisted-student-form"
                          onSubmit={handleUnlistedSubmit}
                          className="overflow-hidden rounded-xl border border-[#A7F3D0] bg-white"
                        >
                          <div className="flex items-start gap-3 border-b border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#A7F3D0] text-[#065F46]">
                              <UserPlus className="h-4 w-4" />
                            </div>
                            <div>
                              <h3 className="text-sm font-semibold text-[#0F172A]">
                                Daftar sebagai siswa baru
                              </h3>
                              <p className="mt-0.5 text-[11px] leading-relaxed text-[#475569]">
                                Isi data sesuai identitas Anda. Pastikan nama belum tersedia di daftar siswa.
                              </p>
                            </div>
                          </div>

                          <div className="space-y-3.5 p-4">
                            <div>
                              <label
                                htmlFor="unlisted-student-name"
                                className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                              >
                                Nama lengkap
                              </label>
                              <input
                                id="unlisted-student-name"
                                value={unlistedName}
                                onChange={(event) => setUnlistedName(event.target.value)}
                                maxLength={200}
                                required
                                placeholder="Contoh: Ahmad Fauzan"
                                autoComplete="name"
                                className="w-full min-h-[44px] rounded-lg border border-[#8C877D] bg-[#FAF8F4] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] transition placeholder:text-[#475569] focus:border-[#065F46] focus:bg-white"
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="unlisted-student-class"
                                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                                >
                                  Kelas
                                </label>
                                <div className="relative">
                                  <select
                                    id="unlisted-student-class"
                                    value={unlistedClass}
                                    onChange={(event) =>
                                      setUnlistedClass(event.target.value as StudentClass)
                                    }
                                    className="w-full min-h-[44px] appearance-none rounded-lg border border-[#8C877D] bg-[#FAF8F4] px-3.5 py-2.5 pr-10 text-base sm:text-sm font-semibold text-[#0F172A] transition hover:border-[#065F46] focus:border-[#065F46] focus:bg-white"
                                  >
                                    <option value="Reguler 1">Reguler 1</option>
                                    <option value="Reguler 2">Reguler 2</option>
                                  </select>
                                  <ChevronDown
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#065F46]"
                                  />
                                </div>
                              </div>
                              <div>
                                <label
                                  htmlFor="unlisted-student-gender"
                                  className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                                >
                                  Kelompok
                                </label>
                                <div className="relative">
                                  <select
                                    id="unlisted-student-gender"
                                    value={unlistedGender}
                                    onChange={(event) =>
                                      setUnlistedGender(event.target.value as StudentGender)
                                    }
                                    className="w-full min-h-[44px] appearance-none rounded-lg border border-[#8C877D] bg-[#FAF8F4] px-3.5 py-2.5 pr-10 text-base sm:text-sm font-semibold text-[#0F172A] transition hover:border-[#065F46] focus:border-[#065F46] focus:bg-white"
                                  >
                                    <option value="Ikhwan">Ikhwan (Putra)</option>
                                    <option value="Akhwat">Akhwat (Putri)</option>
                                  </select>
                                  <ChevronDown
                                    aria-hidden="true"
                                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#065F46]"
                                  />
                                </div>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="unlisted-student-city"
                                className="mb-1.5 block text-xs font-semibold text-[#0F172A]"
                              >
                                Kota asal{' '}
                                <span className="font-normal text-[#475569]">(opsional)</span>
                              </label>
                              <input
                                id="unlisted-student-city"
                                value={unlistedCity}
                                onChange={(event) => setUnlistedCity(event.target.value)}
                                maxLength={120}
                                placeholder="Contoh: Bekasi"
                                autoComplete="address-level2"
                                className="w-full min-h-[44px] rounded-lg border border-[#8C877D] bg-[#FAF8F4] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] transition placeholder:text-[#475569] focus:border-[#065F46] focus:bg-white"
                              />
                            </div>

                            {unlistedError && (
                              <div
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-xs text-[#991B1B]"
                              >
                                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                <span>{unlistedError}</span>
                              </div>
                            )}

                            <button
                              type="submit"
                              disabled={studentBusy || !unlistedName.trim()}
                              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#065F46] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {studentBusy ? (
                                'Mendaftarkan...'
                              ) : (
                                <>
                                  <UserPlus className="h-4 w-4" /> Daftarkan &amp; Lanjutkan
                                </>
                              )}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  </>
                ) : (
                  <form onSubmit={handleStudentSubmit} className="space-y-5">
                    {/* Selected Student Card */}
                    <div className="p-4 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#065F46] mb-0.5">
                          <UserCheck className="w-3.5 h-3.5" />
                          Siswa Terpilih
                        </div>
                        <div className="text-sm sm:text-base font-semibold text-[#0F172A] break-words">
                          {selectedStudent.name}
                        </div>
                        <div className="text-xs text-[#475569] mt-0.5">
                          {selectedStudent.kelas} · Kelompok {selectedStudent.gender}
                          {selectedStudent.kota && selectedStudent.kota !== '-'
                            ? ` · ${selectedStudent.kota}`
                            : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={resetSelectedStudent}
                        className="shrink-0 min-h-[40px] px-3 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
                      >
                        Ganti Nama
                      </button>
                    </div>

                    {/* Checking account status */}
                    {passwordStatus === 'loading' || passwordStatus === 'idle' ? (
                      <div className="p-5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-center space-y-1.5">
                        <div className="text-xs font-semibold text-[#0F172A]">
                          Memeriksa status akun...
                        </div>
                        <div className="text-[11px] text-[#475569]">
                          Mohon tunggu sebentar sebelum memasukkan password.
                        </div>
                      </div>
                    ) : passwordStatus === 'error' ? (
                      <div
                        role="alert"
                        className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] space-y-3"
                      >
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold">Gagal memeriksa status akun</div>
                            <div className="mt-0.5">{passwordStatusError}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStatusRetryKey((k) => k + 1)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#FECACA] text-[#991B1B] font-semibold hover:bg-[#FEE2E2]/50 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Coba Lagi
                        </button>
                      </div>
                    ) : !hasExistingPassword ? (
                      <div className="space-y-4">
                        <div className="p-3.5 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E] flex items-start gap-2.5">
                          <KeyRound className="w-4 h-4 shrink-0 mt-0.5 text-[#92400E]" />
                          <div>
                            <div className="font-semibold">Aktivasi Akun Pertama Kali</div>
                            <p className="mt-0.5">
                              Anda belum memiliki password. Silakan buat password Anda sendiri (minimal 4 karakter) untuk login sekarang dan seterusnya.
                            </p>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="student-new-password"
                            className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                          >
                            Buat Password Baru
                          </label>
                          <div className="relative">
                            <input
                              id="student-new-password"
                              type={showStudentPass ? 'text' : 'password'}
                              value={studentPassword}
                              onChange={(e) => setStudentPassword(e.target.value)}
                              autoComplete="new-password"
                              placeholder="Minimal 4 karakter..."
                              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
                            />
                            <button
                              type="button"
                              aria-pressed={showStudentPass}
                              onClick={() => setShowStudentPass((v) => !v)}
                              className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] transition-colors"
                              aria-label={showStudentPass ? 'Sembunyikan password' : 'Tampilkan password'}
                            >
                              {showStudentPass ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="student-confirm-password"
                            className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                          >
                            Ulangi Password Baru
                          </label>
                          <input
                            id="student-confirm-password"
                            type={showStudentPass ? 'text' : 'password'}
                            value={studentConfirmPassword}
                            onChange={(e) => setStudentConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="Ketik ulang password yang sama..."
                            className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
                          />
                        </div>

                        {/* Verifikasi Kepemilikan Nama */}
                        <label
                          htmlFor="verify-student-identity"
                          className={`flex items-start gap-2.5 p-3.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                            identityConfirmed
                              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                              : 'bg-[#F4F0EA] border-[#D6D3CD] text-[#0F172A] hover:border-[#065F46]'
                          }`}
                        >
                          <input
                            id="verify-student-identity"
                            type="checkbox"
                            checked={identityConfirmed}
                            onChange={(e) => {
                              setIdentityConfirmed(e.target.checked);
                              setStudentError(null);
                            }}
                            className="mt-0.5 w-4 h-4 rounded border-[#8C877D] accent-[#065F46] text-[#065F46] shrink-0"
                          />
                          <span>
                            Saya memastikan bahwa nama{' '}
                            <strong className="text-[#0F172A]">{selectedStudent.name}</strong> (
                            {selectedStudent.kelas} · Kelompok {selectedStudent.gender}
                            {selectedStudent.kota && selectedStudent.kota !== '-'
                              ? ` · ${selectedStudent.kota}`
                              : ''}
                            ) adalah benar-benar nama saya sendiri, bukan milik siswa lain.
                          </span>
                        </label>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="student-login-password"
                            className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                          >
                            Masukkan Password Anda
                          </label>
                          <div className="relative">
                            <input
                              id="student-login-password"
                              type={showStudentPass ? 'text' : 'password'}
                              value={studentPassword}
                              onChange={(e) => setStudentPassword(e.target.value)}
                              autoComplete="current-password"
                              placeholder="Password akun Anda..."
                              className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#065F46] transition-colors"
                            />
                            <button
                              type="button"
                              aria-pressed={showStudentPass}
                              onClick={() => setShowStudentPass((v) => !v)}
                              className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] transition-colors"
                              aria-label={showStudentPass ? 'Sembunyikan password' : 'Tampilkan password'}
                            >
                              {showStudentPass ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          <p className="text-[11px] text-[#475569] mt-1.5">
                            Lupa password? Hubungi Admin untuk mereset password Anda.
                          </p>
                        </div>
                      </div>
                    )}

                    {studentError && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{studentError}</span>
                      </div>
                    )}

                    {(passwordStatus === 'active' || passwordStatus === 'unregistered') && (
                      <button
                        type="submit"
                        disabled={studentBusy}
                        className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
                      >
                        {studentBusy
                          ? 'Memproses...'
                          : hasExistingPassword
                          ? 'Masuk sebagai Siswa'
                          : 'Simpan Password & Masuk'}
                      </button>
                    )}
                  </form>
                )}
              </div>
            )}

            {/* ADMIN / PENGELOLA LOGIN TAB */}
            {activeTab === 'superadmin' && (
              <form
                id="login-panel-superadmin"
                role="tabpanel"
                aria-labelledby="login-tab-superadmin"
                onSubmit={handleAdminSubmit}
                className="p-4 sm:p-7 space-y-4"
              >
                <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-xs text-[#475569] leading-relaxed">
                  Masuk menggunakan kredensial pengelola (<strong className="text-[#0F172A]">Superadmin</strong>, <strong className="text-[#065F46]">Admin Shorof</strong>, atau <strong className="text-[#92400E]">Admin Nahwu</strong>) yang telah diberikan.
                </div>

                <div>
                  <label
                    htmlFor="admin-username-input"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Username Admin
                  </label>
                  <input
                    id="admin-username-input"
                    type="text"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    placeholder="Masukkan username admin..."
                    autoComplete="username"
                    className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#0F172A] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password-input"
                    className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-password-input"
                      type={showAdminPass ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Masukkan password admin..."
                      autoComplete="current-password"
                      className="w-full min-h-[44px] pl-3.5 pr-12 py-2.5 text-base sm:text-sm bg-[#FAF8F4] border border-[#8C877D] rounded-lg text-[#0F172A] placeholder:text-[#475569] focus:bg-white focus:border-[#0F172A] transition-colors"
                    />
                    <button
                      type="button"
                      aria-pressed={showAdminPass}
                      onClick={() => setShowAdminPass((v) => !v)}
                      className="min-w-[40px] min-h-[40px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] transition-colors"
                      aria-label={showAdminPass ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      {showAdminPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {adminError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{adminError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={adminBusy}
                  className="w-full min-h-[44px] py-2.5 px-4 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 rounded-lg transition-colors"
                >
                  {adminBusy ? 'Memproses...' : 'Masuk sebagai Admin'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-[#D6D3CD] py-4 px-4 sm:px-6 text-center text-xs text-[#475569]">
        KIAS Reguler · Portal Ujian &amp; Evaluasi Shorof &amp; Nahwu Kelas Reguler 1 &amp; Reguler 2
      </footer>

      {/* Popup Konfirmasi Akhir Verifikasi Nama */}
      {showIdentityConfirmPopup && selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setShowIdentityConfirmPopup(false)}
        >
          <div
            ref={identityDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="verify-identity-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white border border-[#D6D3CD] rounded-xl shadow-xl outline-none"
          >
            <div className="px-5 py-4 border-b border-[#D6D3CD] flex items-center justify-between gap-3 bg-[#ECFDF5]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#A7F3D0] text-[#065F46] flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="verify-identity-modal-title"
                    className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
                  >
                    Verifikasi Nama Siswa
                  </h2>
                  <p className="text-[11px] text-[#475569]">
                    Pastikan tidak salah memilih nama teman
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIdentityConfirmPopup(false)}
                aria-label="Tutup konfirmasi"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Apakah benar akun yang sedang Anda buatkan passwordnya ini adalah nama Anda sendiri?
              </p>

              <div className="p-3.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] space-y-1">
                <div className="text-sm sm:text-base font-semibold text-[#0F172A]">
                  {selectedStudent.name}
                </div>
                <div className="text-xs text-[#475569]">
                  {selectedStudent.kelas} · Kelompok {selectedStudent.gender}
                  {selectedStudent.kota && selectedStudent.kota !== '-'
                    ? ` · Asal ${selectedStudent.kota}`
                    : ''}
                </div>
              </div>

              <p className="text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-lg px-3 py-2">
                Setelah disimpan, akun atas nama tersebut hanya bisa dibuka menggunakan password yang baru Anda buat.
              </p>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetSelectedStudent}
                  className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors"
                >
                  Bukan, Ganti Nama
                </button>
                <button
                  type="button"
                  onClick={handleConfirmIdentityAndRegister}
                  disabled={studentBusy}
                  className="w-full sm:flex-1 min-h-[44px] py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-50 rounded-lg transition-colors"
                >
                  Ya, Benar Nama Saya
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
