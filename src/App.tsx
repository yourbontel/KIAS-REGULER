import { Suspense, lazy, useState, useEffect, useMemo, useRef } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  ClipboardList,
  FileSpreadsheet,
  GraduationCap,
  KeyRound,
  Lock,
  LogOut,
  Mic,
  RotateCcw,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import {
  DEMO_STUDENTS,
  INITIAL_STUDENTS,
  ManualScoreRecord,
  NahwuScoreRecord,
  Student,
  StudentClass,
  StudentGender,
  QuizAttempt,
  SetoranRecord,
} from './data/students';
import { LoginView } from './components/LoginView';
import { AccountModal } from './components/AccountModal';
import { SubjectSelectView } from './components/SubjectSelectView';
import type { Reguler2BabId } from './data/reguler2ExamMeta';

const BabExamView = lazy(() =>
  import('./components/BabExamView').then((m) => ({
    default: m.BabExamView,
  }))
);
const StudentProgressView = lazy(() =>
  import('./components/StudentProgressView').then((m) => ({
    default: m.StudentProgressView,
  }))
);
const RankingView = lazy(() =>
  import('./components/RankingView').then((m) => ({
    default: m.RankingView,
  }))
);
const NahwuPlaceholderView = lazy(() =>
  import('./components/NahwuPlaceholderView').then((m) => ({
    default: m.NahwuPlaceholderView,
  }))
);

const StudentRosterView = lazy(() =>
  import('./components/StudentRosterView').then((m) => ({
    default: m.StudentRosterView,
  }))
);
const ClassRecapView = lazy(() =>
  import('./components/ClassRecapView').then((m) => ({
    default: m.ClassRecapView,
  }))
);
const ManualScoresView = lazy(() =>
  import('./components/ManualScoresView').then((m) => ({
    default: m.ManualScoresView,
  }))
);
const ExamAccessControlView = lazy(() =>
  import('./components/ExamAccessControlView').then((m) => ({
    default: m.ExamAccessControlView,
  }))
);
const NahwuScoresView = lazy(() =>
  import('./components/NahwuScoresView').then((m) => ({
    default: m.NahwuScoresView,
  }))
);
const NahwuRecapView = lazy(() =>
  import('./components/NahwuRecapView').then((m) => ({
    default: m.NahwuRecapView,
  }))
);
const NahwuStudentProgressView = lazy(() =>
  import('./components/NahwuStudentProgressView').then((m) => ({
    default: m.NahwuStudentProgressView,
  }))
);
const NahwuRankingView = lazy(() =>
  import('./components/NahwuRankingView').then((m) => ({
    default: m.NahwuRankingView,
  }))
);
const Reguler2LisanView = lazy(() =>
  import('./components/Reguler2LisanView').then((m) => ({
    default: m.Reguler2LisanView,
  }))
);
const Reguler2ScoresMonitorView = lazy(() =>
  import('./components/Reguler2ScoresMonitorView').then((m) => ({
    default: m.Reguler2ScoresMonitorView,
  }))
);
import {
  getAttemptSubject,
  loadSavedSubject,
  saveSubjectChoice,
  type SubjectId,
} from './utils/subjects';
import {
  AUTH_STORAGE_KEYS,
  type AdminScope,
  AuthSession,
  StudentPasswordMap,
  canAdminAccessSubject,
  getInitialAdminToken,
  getInitialSession,
  getInitialStudentToken,
  getSessionAdminScope,
  getShortAdminLabel,
  inferAdminScopeFromUsername,
} from './utils/auth';
import {
  DEFAULT_EXAM_ACCESS,
  type ExamAccessConfig,
} from './utils/examAccess';
import { clearLocalExamDrafts } from './utils/examSession';
import { matchesResetParams, type ResetAttemptsParams } from './utils/attemptFilter';
import {
  loadStudentCredentialStatus,
  logoutSession,
  requestStudentCredential,
  verifySuperadmin,
} from './utils/studentCredentials';
import {
  type ManualScoreInputEntry,
  type NahwuScoreInputEntry,
  clearAttemptsInDb,
  deleteAttemptInDb,
  loadStudentData,
  resetStudentAttemptsInDb,
  saveManualScoresInDb,
  saveNahwuScoresInDb,
  registerUnlistedStudent,
  updateExamAccessInDb,
  upsertStudentInDb,
} from './utils/studentData';

type ActiveSection =
  | 'practice'
  | 'roster'
  | 'recap'
  | 'uts_uas'
  | 'access'
  | 'reguler2_scores'
  | 'reguler2_lisan'
  | 'my_progress'
  | 'ranking';

const VALID_SECTIONS: ActiveSection[] = [
  'practice',
  'roster',
  'recap',
  'uts_uas',
  'access',
  'reguler2_scores',
  'reguler2_lisan',
  'my_progress',
  'ranking',
];

const STORAGE_KEYS = {
  STUDENTS: 'albarkah_shorof_students_v1',
  ATTEMPTS: 'albarkah_shorof_attempts_v1',
  SETORAN: 'albarkah_shorof_setoran_v1',
  MANUAL_SCORES: 'albarkah_shorof_manual_scores_v1',
  NAHWU_SCORES: 'albarkah_nahwu_scores_v1',
};

function mergeStudentRecords(base: Student[], dbRecords: Student[]): Student[] {
  if (dbRecords.length === 0) return base;
  const recordMap = new Map(dbRecords.map((r) => [r.id, r]));
  const merged = base.map((st) => {
    const override = recordMap.get(st.id);
    if (override) {
      recordMap.delete(st.id);
      return override;
    }
    return st;
  });
  return [...merged, ...recordMap.values()];
}

function getInitialSectionFromUrl(): ActiveSection | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const sec = params.get('section');
    if (sec && VALID_SECTIONS.includes(sec as ActiveSection)) {
      return sec as ActiveSection;
    }
  } catch {
    // ignore
  }
  return null;
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => getInitialSession());
  const [activeSection, setActiveSection] = useState<ActiveSection>(() => {
    const fromUrl = getInitialSectionFromUrl();
    if (fromUrl) return fromUrl;
    const initialSession = getInitialSession();
    if (initialSession?.role === 'superadmin') return 'recap';
    return loadSavedSubject() === 'nahwu' ? 'my_progress' : 'practice';
  });

  // Authentication & Credentials State
  const [studentPasswords, setStudentPasswords] = useState<StudentPasswordMap>({});
  const [adminToken, setAdminToken] = useState<string | null>(() => getInitialAdminToken());
  const [studentToken, setStudentToken] = useState<string | null>(() =>
    getInitialStudentToken()
  );
  const [initialDataLoaded, setInitialDataLoaded] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [dbSyncError, setDbSyncError] = useState<string | null>(null);
  const [syncRetryKey, setSyncRetryKey] = useState(0);
  const [isRetryingSync, setIsRetryingSync] = useState(false);
  const [examAccess, setExamAccess] = useState<ExamAccessConfig>(DEFAULT_EXAM_ACCESS);
  const [examAccessSaving, setExamAccessSaving] = useState(false);
  const seedStudentsSynced = useRef(false);
  const mutationGenRef = useRef(0);
  const [legacyImported, setLegacyImported] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [isEmbeddedExamActive, setIsEmbeddedExamActive] = useState(false);
  const [pendingLeaveExam, setPendingLeaveExam] = useState<{
    description: string;
    confirmLabel?: string;
    action: () => void;
  } | null>(null);
  const logoutDialogRef = useRef<HTMLDivElement>(null);
  const leaveExamDialogRef = useRef<HTMLDivElement>(null);
  const [requestedBabId, setRequestedBabId] = useState<string | null>(null);
  const [lisanResultsBabId, setLisanResultsBabId] = useState<Reguler2BabId>('r2-bab-1');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(() => {
    const initialSession = getInitialSession();
    if (!initialSession) return null;
    const scope = getSessionAdminScope(initialSession);
    if (scope === 'shorof') return 'shorof';
    if (scope === 'nahwu') return 'nahwu';
    return loadSavedSubject();
  });

  // Clean one-time ?section=... query param after mounting
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('section')) {
        url.searchParams.delete('section');
        window.history.replaceState({}, '', url.pathname + url.search + url.hash);
      }
    } catch {
      // ignore
    }
  }, []);

  // Persistent Student Roster
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STUDENTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const needsDemoBothMigration = !localStorage.getItem(
            'albarkah_shorof_demo_both_v1'
          );
          const demoMap = new Map(DEMO_STUDENTS.map((d) => [d.id, d]));
          const sanitized: Student[] = parsed.map((item) => {
            const { nis: _removed, ...rest } = item as Student & { nis?: string };
            if (needsDemoBothMigration && demoMap.has(rest.id)) {
              return demoMap.get(rest.id)!;
            }
            return rest;
          });
          const existingIds = new Set(sanitized.map((s) => s.id));
          const missingDemos = DEMO_STUDENTS.filter((d) => !existingIds.has(d.id));
          if (needsDemoBothMigration) {
            localStorage.setItem('albarkah_shorof_demo_both_v1', 'true');
          }
          return [...missingDemos, ...sanitized];
        }
      }
    } catch {
      // Fallback to INITIAL_STUDENTS
    }
    return INITIAL_STUDENTS;
  });

  // Persistent Quiz Attempts (only restored if there is an active session)
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => {
    if (!getInitialSession()) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [setoranMap, setSetoranMap] = useState<Record<string, SetoranRecord>>(() => {
    if (!getInitialSession()) return {};
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETORAN);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const [manualScoresMap, setManualScoresMap] = useState<
    Record<string, ManualScoreRecord>
  >(() => {
    if (!getInitialSession()) return {};
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MANUAL_SCORES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const [nahwuScoresMap, setNahwuScoresMap] = useState<
    Record<string, NahwuScoreRecord>
  >(() => {
    if (!getInitialSession()) return {};
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NAHWU_SCORES);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  // Active cohort filter & selected student
  const [filterClass, setFilterClass] = useState<StudentClass>('Reguler 1');
  const [filterGender, setFilterGender] = useState<'Semua' | StudentGender>('Semua');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    INITIAL_STUDENTS[0].id
  );

  // Persist local caches only when relevant
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {
      // ignore
    }
  }, [students]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(attempts));
    } catch {
      // ignore
    }
  }, [attempts, session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(STORAGE_KEYS.SETORAN, JSON.stringify(setoranMap));
    } catch {
      // ignore
    }
  }, [setoranMap, session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(STORAGE_KEYS.MANUAL_SCORES, JSON.stringify(manualScoresMap));
    } catch {
      // ignore
    }
  }, [manualScoresMap, session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(STORAGE_KEYS.NAHWU_SCORES, JSON.stringify(nahwuScoresMap));
    } catch {
      // ignore
    }
  }, [nahwuScoresMap, session]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(AUTH_STORAGE_KEYS.SESSION, JSON.stringify(session));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEYS.SESSION);
      }
    } catch {
      // ignore
    }
  }, [session]);

  // Hapus token mentah dari localStorage; autentikasi mengandalkan cookie HttpOnly dari server
  useEffect(() => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEYS.ADMIN_TOKEN);
      localStorage.removeItem(AUTH_STORAGE_KEYS.STUDENT_TOKEN);
    } catch {
      // ignore
    }
  }, [adminToken, studentToken]);

  // Verifikasi sesi aktif terhadap cookie HttpOnly di server agar manipulasi localStorage ditolak
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/student-auth?action=me', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;
        if (data?.authenticated && data.role === 'superadmin' && data.admin) {
          setSession((prev) => ({
            role: 'superadmin',
            username: String(data.admin.username),
            displayName: String(data.admin.displayName || data.admin.username),
            adminScope: data.admin.scope,
            loggedInAt: prev?.loggedInAt || new Date().toISOString(),
          }));
        } else if (data?.authenticated && data.role === 'student' && data.studentId) {
          setSession((prev) => ({
            role: 'student',
            studentId: String(data.studentId),
            loggedInAt: prev?.loggedInAt || new Date().toISOString(),
          }));
        } else if (data?.authenticated === false) {
          setSession(null);
          setAdminToken(null);
          setStudentToken(null);
        }
      } catch {
        // Biarkan sesi sementara saat offline/jaringan gangguan; aksi server tetap menolak tanpa cookie sah
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Focus trap, focus restore, Escape, and body scroll-lock for logout confirmation modal
  useEffect(() => {
    if (!showLogoutConfirm) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    logoutDialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLogoutConfirm(false);
        return;
      }
      if (e.key === 'Tab' && logoutDialogRef.current) {
        const focusable = logoutDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === logoutDialogRef.current)) {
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
      previouslyFocused?.focus();
    };
  }, [showLogoutConfirm]);

  // Focus trap, focus restore, Escape, and body scroll-lock for active exam leave-guard modal
  const isLeaveExamModalOpen = pendingLeaveExam !== null;
  useEffect(() => {
    if (!isLeaveExamModalOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    leaveExamDialogRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPendingLeaveExam(null);
        return;
      }
      if (e.key === 'Tab' && leaveExamDialogRef.current) {
        const focusable = leaveExamDialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === leaveExamDialogRef.current)) {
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
      previouslyFocused?.focus();
    };
  }, [isLeaveExamModalOpen]);

  // Sync data from PostgreSQL (re-runs immediately on login/token change; polls every 30s only while visible & logged in)
  useEffect(() => {
    let cancelled = false;
    const activeToken =
      session?.role === 'superadmin'
        ? adminToken
        : session?.role === 'student'
        ? studentToken
        : null;

    const refresh = async () => {
      const startGen = mutationGenRef.current;

      const dataPromise = loadStudentData(activeToken);
      const accountsPromise =
        session?.role === 'superadmin'
          ? loadStudentCredentialStatus(adminToken)
          : null;

      const [dataResult, accountsResult] = await Promise.allSettled([
        dataPromise,
        accountsPromise ?? Promise.resolve(null),
      ]);

      if (cancelled) return;
      setInitialDataLoaded(true);
      setIsRetryingSync(false);

      if (startGen !== mutationGenRef.current) {
        // A newer local mutation happened while this poll was in flight — skip overwriting state
        return;
      }

      if (accountsResult.status === 'fulfilled' && accountsResult.value !== null) {
        setStudentPasswords(accountsResult.value);
      } else if (accountsResult.status === 'rejected') {
        console.error(accountsResult.reason);
      }

      if (dataResult.status === 'fulfilled') {
        const data = dataResult.value;
        setStudents(mergeStudentRecords(INITIAL_STUDENTS, data.studentRecords));

        // If user thought they were logged in, but server rejected expired/revoked session
        if (session && data.authenticated === false) {
          setSession(null);
          setAdminToken(null);
          setStudentToken(null);
          setSelectedSubject(null);
          setIsEmbeddedExamActive(false);
          setPendingLeaveExam(null);
          setAttempts([]);
          setSetoranMap({});
          setManualScoresMap({});
          setNahwuScoresMap({});
          setStudentPasswords({});
          setSessionNotice('Sesi Anda telah berakhir. Silakan masuk kembali.');
          setDbSyncError(null);
          return;
        }

        if (data.authenticated !== false) {
          setAttempts((prev) => {
            const cachedReviewById = new Map(
              prev
                .filter((a) => Array.isArray(a.reviewItems) && a.reviewItems.length > 0)
                .map((a) => [a.id, a.reviewItems!])
            );
            return data.attempts.map((att) => {
              const cached = cachedReviewById.get(att.id);
              return cached ? { ...att, hasReview: true, reviewItems: cached } : att;
            });
          });
          setSetoranMap(data.setoranMap);
          if (data.manualScoresMap) {
            setManualScoresMap(data.manualScoresMap);
          }
          if (data.nahwuScoresMap) {
            setNahwuScoresMap(data.nahwuScoresMap);
          }
          if (data.examAccess) {
            setExamAccess(data.examAccess);
          }
        }
        setDbSyncError(null);
      } else {
        console.error(dataResult.reason);
        setDbSyncError(
          dataResult.reason instanceof Error
            ? dataResult.reason.message
            : 'Gagal memuat data siswa dan riwayat ujian dari database.'
        );
      }
    };

    void refresh();

    if (!session) {
      return () => {
        cancelled = true;
      };
    }

    const interval = window.setInterval(() => {
      if (!document.hidden) {
        void refresh();
      }
    }, 30000);

    const handleVisibility = () => {
      if (!document.hidden) {
        void refresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [session, adminToken, studentToken, syncRetryKey]);

  const isSuperadmin = session?.role === 'superadmin';
  const adminScope: AdminScope | null = getSessionAdminScope(session);
  const adminShortLabel = getShortAdminLabel(session);
  const canSwitchSubject = !isSuperadmin || adminScope === 'all';
  const loggedInStudent =
    session?.role === 'student'
      ? students.find((s) => s.id === session.studentId)
      : undefined;

  // Enforce subject scope for Admin Shorof / Admin Nahwu
  useEffect(() => {
    if (!isSuperadmin || !adminScope || adminScope === 'all') return;
    if (selectedSubject !== adminScope) {
      saveSubjectChoice(adminScope);
      setSelectedSubject(adminScope);
      setActiveSection('recap');
    }
  }, [isSuperadmin, adminScope, selectedSubject]);

  const shorofAttempts = useMemo(
    () => attempts.filter((a) => getAttemptSubject(a) === 'shorof'),
    [attempts]
  );
  const nahwuAttempts = useMemo(
    () => attempts.filter((a) => getAttemptSubject(a) === 'nahwu'),
    [attempts]
  );
  const activeSubjectAttempts =
    selectedSubject === 'nahwu' ? nahwuAttempts : shorofAttempts;

  const guardExamNavigation = (
    description: string,
    action: () => void,
    confirmLabel?: string
  ) => {
    if (!isEmbeddedExamActive) {
      action();
      return;
    }
    setPendingLeaveExam({ description, confirmLabel, action });
  };

  const requestChangeSection = (nextSection: ActiveSection, scrollTop = false) => {
    if (nextSection === activeSection) {
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    guardExamNavigation('berpindah halaman', () => {
      setActiveSection(nextSection);
      if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  };

  const handleSelectSubject = (subject: SubjectId) => {
    if (!canAdminAccessSubject(session, subject)) return;
    if (subject === selectedSubject) return;
    const apply = () => {
      saveSubjectChoice(subject);
      setSelectedSubject(subject);
      setActiveSection(
        isSuperadmin ? 'recap' : subject === 'nahwu' ? 'my_progress' : 'practice'
      );
    };
    guardExamNavigation(
      `berpindah ke mata pelajaran ${subject === 'shorof' ? 'Shorof' : 'Nahwu'}`,
      apply
    );
  };

  const handleBackToSubjectSelect = () => {
    if (!canSwitchSubject) return;
    guardExamNavigation('kembali ke Portal Pilihan Mapel', () => {
      saveSubjectChoice(null);
      setSelectedSubject(null);
    });
  };

  const handleRequestLogout = () => {
    if (isEmbeddedExamActive) {
      setPendingLeaveExam({
        description: 'keluar dari akun saat ini',
        confirmLabel: 'Ya, Keluar dari Akun',
        action: handleLogout,
      });
      return;
    }
    setShowLogoutConfirm(true);
  };

  // Sync seed students once when admin visits Access Control (without depending on `students`)
  useEffect(() => {
    if (!isSuperadmin || activeSection !== 'access' || !adminToken) return;
    if (seedStudentsSynced.current) return;
    seedStudentsSynced.current = true;
    let cancelled = false;
    void fetch('/api/student-data', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ action: 'sync-seed-students' }),
      signal: AbortSignal.timeout(15000),
    })
      .then(async (response) => {
        if (response.ok || cancelled) return;
        seedStudentsSynced.current = false;
        const result = await response.json().catch(() => null);
        setDbSyncError(result?.error || 'Gagal menyinkronkan data siswa.');
      })
      .catch((error) => {
        seedStudentsSynced.current = false;
        if (!cancelled) {
          setDbSyncError(
            error instanceof Error ? error.message : 'Gagal menyinkronkan data siswa.'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isSuperadmin, activeSection, adminToken]);

  // Keep cohort & selected student locked to logged-in student
  useEffect(() => {
    if (loggedInStudent) {
      setFilterClass(loggedInStudent.kelas);
      setFilterGender(loggedInStudent.gender);
      setSelectedStudentId(loggedInStudent.id);
    }
  }, [loggedInStudent]);

  const handleLoginSuperadmin = async (
    username: string,
    password: string
  ): Promise<string | null> => {
    const result = await verifySuperadmin(username, password);
    if (result.error) return result.error;
    setSessionNotice(null);
    setStudentToken(null);
    setAdminToken(result.token);
    const resolvedUsername = result.admin?.username || username;
    const resolvedScope: AdminScope =
      result.admin?.scope || inferAdminScopeFromUsername(resolvedUsername);
    const resolvedDisplayName =
      result.admin?.displayName ||
      (resolvedScope === 'shorof'
        ? 'Admin Shorof KIAS Reguler'
        : resolvedScope === 'nahwu'
        ? 'Admin Nahwu KIAS Reguler'
        : 'Superadmin KIAS Reguler');

    if (resolvedScope === 'all' && result.token && !legacyImported) {
      try {
        const legacy = JSON.parse(
          localStorage.getItem(AUTH_STORAGE_KEYS.STUDENT_PASSWORDS) || '{}'
        );
        if (Object.keys(legacy).length) {
          await fetch('/api/student-auth', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${result.token}`,
            },
            body: JSON.stringify({ action: 'import-legacy', passwordHashes: legacy }),
          });
          setLegacyImported(true);
        }
      } catch (error) {
        console.error('Legacy student account migration failed', error);
      }
    }

    setSession({
      role: 'superadmin',
      username: resolvedUsername,
      displayName: resolvedDisplayName,
      adminScope: resolvedScope,
      loggedInAt: new Date().toISOString(),
    });
    if (resolvedScope === 'shorof' || resolvedScope === 'nahwu') {
      saveSubjectChoice(resolvedScope);
      setSelectedSubject(resolvedScope);
    } else {
      saveSubjectChoice(null);
      setSelectedSubject(null);
    }
    setActiveSection('recap');
    return null;
  };

  const handleRegisterStudentPassword = async (
    studentId: string,
    newPassword: string
  ): Promise<string | null> => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return 'Data siswa tidak ditemukan.';
    const { error, token } = await requestStudentCredential('register', studentId, {
      newPassword,
    });
    if (error) return error;
    setSessionNotice(null);
    setAdminToken(null);
    setStudentToken(token);
    setFilterClass(student.kelas);
    setFilterGender(student.gender);
    setSelectedStudentId(student.id);
    setSession({
      role: 'student',
      studentId: student.id,
      loggedInAt: new Date().toISOString(),
    });
    saveSubjectChoice(null);
    setSelectedSubject(null);
    setActiveSection('practice');
    return null;
  };

  const handleLoginStudent = async (
    studentId: string,
    password: string
  ): Promise<string | null> => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return 'Data siswa tidak ditemukan.';
    const { error, token } = await requestStudentCredential('login', studentId, {
      password,
    });
    if (error) return error;
    setSessionNotice(null);
    setAdminToken(null);
    setStudentToken(token);
    setFilterClass(student.kelas);
    setFilterGender(student.gender);
    setSelectedStudentId(student.id);
    setSession({
      role: 'student',
      studentId: student.id,
      loggedInAt: new Date().toISOString(),
    });
    saveSubjectChoice(null);
    setSelectedSubject(null);
    setActiveSection('practice');
    return null;
  };

  const handleResetStudentPassword = async (
    studentId: string
  ): Promise<string | null> => {
    if (session?.role !== 'superadmin') return 'Sesi admin diperlukan.';
    mutationGenRef.current += 1;
    const { error } = await requestStudentCredential('reset', studentId, {
      adminToken: adminToken || undefined,
    });
    if (error) return error;
    setStudentPasswords((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
    return null;
  };

  const handleChangeOwnPassword = async (
    oldPassword: string,
    newPassword: string
  ): Promise<string | null> => {
    if (!session) return 'Sesi tidak ditemukan.';
    if (session.role === 'superadmin') {
      const { error, token } = await requestStudentCredential(
        'change-admin-password',
        '',
        {
          password: oldPassword,
          newPassword,
          adminUsername: session.username,
          adminToken: adminToken || undefined,
        }
      );
      if (error) return error;
      if (token) setAdminToken(token);
      return null;
    }

    const { error, token } = await requestStudentCredential(
      'change',
      session.studentId,
      {
        password: oldPassword,
        newPassword,
      }
    );
    if (error) return error;
    if (token) setStudentToken(token);
    return null;
  };

  const handleLogout = () => {
    void logoutSession();
    setSession(null);
    setAdminToken(null);
    setStudentToken(null);
    setStudentPasswords({});
    setAttempts([]);
    setSetoranMap({});
    setManualScoresMap({});
    setNahwuScoresMap({});
    setShowAccountModal(false);
    setShowLogoutConfirm(false);
    setPendingLeaveExam(null);
    setIsEmbeddedExamActive(false);
    setSessionNotice(null);
    saveSubjectChoice(null);
    setSelectedSubject(null);
    setActiveSection('practice');
    try {
      localStorage.removeItem(STORAGE_KEYS.ATTEMPTS);
      localStorage.removeItem(STORAGE_KEYS.SETORAN);
      localStorage.removeItem(STORAGE_KEYS.MANUAL_SCORES);
      localStorage.removeItem(STORAGE_KEYS.NAHWU_SCORES);
    } catch {
      // ignore
    }
  };

  const handleAddStudent = async (
    newSt: Omit<Student, 'id'>
  ): Promise<string | null> => {
    mutationGenRef.current += 1;
    const created: Student = {
      ...newSt,
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setStudents((prev) => [...prev, created]);
    const error = await upsertStudentInDb(created, adminToken);
    if (error) {
      setStudents((prev) => prev.filter((s) => s.id !== created.id));
      setDbSyncError(error);
      return error;
    }
    setDbSyncError(null);
    return null;
  };

  const handleUpdateStudentGroup = async (
    studentId: string,
    kelas: StudentClass,
    gender: StudentGender
  ): Promise<string | null> => {
    const previous = students.find((s) => s.id === studentId);
    if (!previous) return 'Data siswa tidak ditemukan.';
    mutationGenRef.current += 1;
    const updatedStudent: Student = { ...previous, kelas, gender };
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? updatedStudent : s))
    );
    const error = await upsertStudentInDb(updatedStudent, adminToken);
    if (error) {
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? previous : s))
      );
      setDbSyncError(error);
      return error;
    }
    setDbSyncError(null);
    return null;
  };

  const handleClearHistory = async (): Promise<string | null> => {
    mutationGenRef.current += 1;
    const error = await clearAttemptsInDb(adminToken);
    if (error) {
      setDbSyncError(error);
      return error;
    }
    clearLocalExamDrafts({});
    setDbSyncError(null);
    setAttempts([]);
    return null;
  };

  const handleDeleteAttempt = async (attemptId: string): Promise<string | null> => {
    mutationGenRef.current += 1;
    const target = attempts.find((a) => a.id === attemptId);
    const { error } = await deleteAttemptInDb(attemptId, adminToken);
    if (error) {
      setDbSyncError(error);
      return error;
    }
    if (target) {
      clearLocalExamDrafts({
        studentId: target.studentId,
        babId: target.babId,
        sectionNumber: target.sectionNumber ?? null,
      });
    }
    setDbSyncError(null);
    setAttempts((prev) => prev.filter((a) => a.id !== attemptId));
    return null;
  };

  const handleResetStudentAttempts = async (
    params: ResetAttemptsParams
  ): Promise<string | null> => {
    mutationGenRef.current += 1;
    const { error } = await resetStudentAttemptsInDb(params, adminToken);
    if (error) {
      setDbSyncError(error);
      return error;
    }
    clearLocalExamDrafts(params);
    setDbSyncError(null);
    setAttempts((prev) => prev.filter((a) => !matchesResetParams(a, params)));
    return null;
  };

  const handleUpdateExamAccess = async (nextConfig: ExamAccessConfig) => {
    mutationGenRef.current += 1;
    const previous = examAccess;
    setExamAccess(nextConfig);
    setExamAccessSaving(true);
    try {
      const { examAccess: saved, error } = await updateExamAccessInDb(
        nextConfig,
        adminToken
      );
      if (error) {
        setExamAccess(previous);
        setDbSyncError(error);
        return;
      }
      if (saved) setExamAccess(saved);
      setDbSyncError(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal menyimpan pengaturan akses.';
      setExamAccess(previous);
      setDbSyncError(message);
    } finally {
      setExamAccessSaving(false);
    }
  };

  const handleSaveManualScores = async (
    entries: ManualScoreInputEntry[]
  ): Promise<string | null> => {
    mutationGenRef.current += 1;
    const previousSubset = new Map<string, ManualScoreRecord | undefined>(
      entries.map((item) => [item.studentId, manualScoresMap[item.studentId]])
    );
    const nowIso = new Date().toISOString();
    setManualScoresMap((prev) => {
      const next = { ...prev };
      entries.forEach((item) => {
        if (item.utsScore === null && item.uasScore === null) {
          delete next[item.studentId];
        } else {
          next[item.studentId] = {
            studentId: item.studentId,
            utsScore: item.utsScore,
            uasScore: item.uasScore,
            updatedAt: nowIso,
          };
        }
      });
      return next;
    });

    const { saved, error } = await saveManualScoresInDb(entries, adminToken);
    if (error) {
      setManualScoresMap((prev) => {
        const next = { ...prev };
        previousSubset.forEach((orig, studentId) => {
          if (orig === undefined) delete next[studentId];
          else next[studentId] = orig;
        });
        return next;
      });
      setDbSyncError(error);
      return error;
    }
    if (saved) {
      setManualScoresMap((prev) => {
        const next = { ...prev };
        Object.entries(saved).forEach(([studentId, rec]) => {
          if (rec === null) {
            delete next[studentId];
          } else {
            next[studentId] = rec;
          }
        });
        return next;
      });
    }
    setDbSyncError(null);
    return null;
  };

  const handleSaveNahwuScores = async (
    entries: NahwuScoreInputEntry[]
  ): Promise<string | null> => {
    mutationGenRef.current += 1;
    const previousSubset = new Map<string, NahwuScoreRecord | undefined>(
      entries.map((item) => [item.studentId, nahwuScoresMap[item.studentId]])
    );
    const nowIso = new Date().toISOString();
    setNahwuScoresMap((prev) => {
      const next = { ...prev };
      entries.forEach((item) => {
        const allEmpty =
          item.utsScore === null &&
          item.uasScore === null &&
          item.tugasScore === null &&
          item.quiz1Score === null &&
          item.quiz2Score === null &&
          item.quiz3Score === null &&
          item.quiz4Score === null;
        if (allEmpty) {
          delete next[item.studentId];
        } else {
          next[item.studentId] = {
            studentId: item.studentId,
            utsScore: item.utsScore,
            uasScore: item.uasScore,
            tugasScore: item.tugasScore,
            quiz1Score: item.quiz1Score,
            quiz2Score: item.quiz2Score,
            quiz3Score: item.quiz3Score,
            quiz4Score: item.quiz4Score,
            updatedAt: nowIso,
          };
        }
      });
      return next;
    });

    const { saved, error } = await saveNahwuScoresInDb(entries, adminToken);
    if (error) {
      setNahwuScoresMap((prev) => {
        const next = { ...prev };
        previousSubset.forEach((orig, studentId) => {
          if (orig === undefined) delete next[studentId];
          else next[studentId] = orig;
        });
        return next;
      });
      setDbSyncError(error);
      return error;
    }
    if (saved) {
      setNahwuScoresMap((prev) => {
        const next = { ...prev };
        Object.entries(saved).forEach(([studentId, rec]) => {
          if (rec === null) {
            delete next[studentId];
          } else {
            next[studentId] = rec;
          }
        });
        return next;
      });
    }
    setDbSyncError(null);
    return null;
  };

  // Real student counts (excluding demo accounts) for summary & 4-cohort cards
  const realStudents = useMemo(
    () => students.filter((s) => !s.id.startsWith('demo-')),
    [students]
  );
  const r1Ikhwan = realStudents.filter(
    (s) => s.kelas === 'Reguler 1' && s.gender === 'Ikhwan'
  ).length;
  const r1Akhwat = realStudents.filter(
    (s) => s.kelas === 'Reguler 1' && s.gender === 'Akhwat'
  ).length;
  const r2Ikhwan = realStudents.filter(
    (s) => s.kelas === 'Reguler 2' && s.gender === 'Ikhwan'
  ).length;
  const r2Akhwat = realStudents.filter(
    (s) => s.kelas === 'Reguler 2' && s.gender === 'Akhwat'
  ).length;

  const accountAndLogoutModals = (
    <>
      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        minLength={isSuperadmin ? 8 : 4}
        accountTitle={
          isSuperadmin
            ? session.displayName || 'Admin KIAS Reguler'
            : loggedInStudent?.name || 'Akun Siswa'
        }
        accountSubtitle={
          isSuperadmin
            ? `Username: ${session.username} · ${
                adminScope === 'shorof'
                  ? 'Admin Khusus Shorof'
                  : adminScope === 'nahwu'
                  ? 'Admin Khusus Nahwu'
                  : 'Superadmin (Akses Penuh)'
              }`
            : loggedInStudent
            ? `${loggedInStudent.kelas} · Kelompok ${loggedInStudent.gender}`
            : ''
        }
        onChangePassword={handleChangeOwnPassword}
      />

      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[1px]"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            ref={logoutDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-confirm-title"
            className="w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-xl border border-[#D6D3CD] bg-white text-left shadow-xl outline-none"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#D6D3CD] bg-[#FEF2F2] px-5 py-4">
              <h2 id="logout-confirm-title" className="font-display text-sm sm:text-base font-semibold text-[#0F172A]">
                Keluar dari akun?
              </h2>
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                aria-label="Tutup konfirmasi keluar"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#FECACA]/40 hover:text-[#0F172A] transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-sm text-[#475569]">
                Apakah Anda yakin ingin keluar dari akun ini?
              </p>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(false)}
                  className="flex-1 min-h-[44px] rounded-lg border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F0EA]"
                >
                  Tidak, Batal
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 min-h-[44px] rounded-lg bg-[#991B1B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7F1D1D]"
                >
                  Ya, Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {pendingLeaveExam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/50 p-4 backdrop-blur-[1px]"
          onClick={() => setPendingLeaveExam(null)}
        >
          <div
            ref={leaveExamDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-exam-confirm-title"
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl border border-[#D6D3CD] bg-white text-left shadow-xl outline-none"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#D6D3CD] bg-[#FEF3C7] px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-[#FDE68A] text-[#92400E] flex items-center justify-center shrink-0">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="leave-exam-confirm-title"
                    className="font-display text-sm sm:text-base font-semibold text-[#0F172A]"
                  >
                    Tinggalkan Sesi Ujian?
                  </h2>
                  <p className="text-[11px] text-[#475569]">
                    Sesi ujian aktif sedang berlangsung
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingLeaveExam(null)}
                aria-label="Tutup konfirmasi keluar ujian"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#475569] hover:bg-white hover:text-[#0F172A] transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                Anda sedang berada dalam sesi ujian aktif. Jika Anda {pendingLeaveExam.description}, progres atau rekaman yang belum dikirim berisiko tidak tersimpan.
              </p>
              <div className="flex flex-col-reverse sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingLeaveExam(null)}
                  className="w-full sm:flex-1 min-h-[44px] rounded-lg border border-[#D6D3CD] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F172A] transition-colors hover:bg-[#F4F0EA]"
                >
                  Lanjutkan Ujian
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextAction = pendingLeaveExam.action;
                    setPendingLeaveExam(null);
                    setIsEmbeddedExamActive(false);
                    nextAction();
                  }}
                  className="w-full sm:flex-1 min-h-[44px] rounded-lg bg-[#991B1B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7F1D1D]"
                >
                  {pendingLeaveExam.confirmLabel || 'Ya, Tinggalkan Ujian'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  const handleRetryDbSync = () => {
    setIsRetryingSync(true);
    setSyncRetryKey((k) => k + 1);
  };

  const renderDbSyncErrorBanner = (variant: 'top' | 'inline') => {
    if (!dbSyncError) return null;
    return (
      <div
        role="alert"
        className={
          variant === 'top'
            ? 'border-b border-[#FDE68A] bg-[#FEF3C7] px-4 py-2.5 text-xs text-[#92400E]'
            : 'mb-5 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs text-[#92400E]'
        }
      >
        <div
          className={
            variant === 'top'
              ? 'max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-2'
              : 'flex flex-wrap items-center justify-between gap-2'
          }
        >
          <span className="flex-1 min-w-[200px]">
            Sinkronisasi database terganggu: {dbSyncError}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleRetryDbSync}
              disabled={isRetryingSync}
              className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A] bg-white px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FAF8F4] disabled:opacity-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              {isRetryingSync ? 'Mencoba...' : 'Coba Lagi'}
            </button>
            <button
              type="button"
              onClick={() => setDbSyncError(null)}
              aria-label="Tutup peringatan sinkronisasi"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-[#92400E] hover:bg-[#FDE68A]/50 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Wait for initial roster fetch before redirecting a DB-only student session to LoginView
  if (session?.role === 'student' && !loggedInStudent && !initialDataLoaded) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="bg-white border border-[#D6D3CD] rounded-xl px-6 py-8 text-center max-w-sm w-full space-y-2">
          <div className="text-sm font-semibold text-[#0F172A]">Memuat data siswa...</div>
          <div className="text-xs text-[#475569]">
            Menyinkronkan akun Anda dengan database KIAS Reguler.
          </div>
        </div>
      </div>
    );
  }

  // Require login if no active session (or if student record is truly missing after load)
  if (!session || (session.role === 'student' && !loggedInStudent)) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
        {renderDbSyncErrorBanner('top')}
        <LoginView
          students={students}
          noticeMessage={sessionNotice}
          onLoginSuperadmin={handleLoginSuperadmin}
          onLoginStudent={handleLoginStudent}
          onRegisterStudentPassword={handleRegisterStudentPassword}
          onRegisterUnlistedStudent={async (student) => {
            const result = await registerUnlistedStudent(student);
            if (result.student) {
              setStudents((previous) => [...previous, result.student!]);
            }
            return result;
          }}
        />
      </div>
    );
  }

  // Require subject choice (Shorof / Nahwu) right after login
  if (!selectedSubject) {
    const visibleShorofCount = isSuperadmin
      ? shorofAttempts.length
      : shorofAttempts.filter((a) => a.studentId === loggedInStudent?.id).length;

    return (
      <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
        {renderDbSyncErrorBanner('top')}
        <SubjectSelectView
          isSuperadmin={isSuperadmin}
          adminScope={adminScope}
          adminLabel={adminShortLabel}
          loggedInStudent={loggedInStudent ?? null}
          totalStudents={realStudents.length}
          shorofAttemptCount={visibleShorofCount}
          onSelectSubject={handleSelectSubject}
          onOpenAccountModal={() => setShowAccountModal(true)}
          onRequestLogout={handleRequestLogout}
        />
        {accountAndLogoutModals}
      </div>
    );
  }

  const isShorof = selectedSubject === 'shorof';
  const canAccessReguler2Lisan =
    isSuperadmin && (adminScope === 'all' || adminScope === 'shorof');
  const isReguler2Student =
    session?.role === 'student' &&
    (session.studentId === 'demo-02' || loggedInStudent?.kelas === 'Reguler 2');
  const canAccessReguler2Features = canAccessReguler2Lisan || isReguler2Student;

  const navItems: { id: ActiveSection; label: string; mobileLabel: string }[] = isShorof
    ? isSuperadmin
      ? [
          { id: 'recap', label: 'Rekap Nilai Per Bab', mobileLabel: 'Rekap Nilai' },
          { id: 'uts_uas', label: 'UTS & UAS Sem. 1', mobileLabel: 'UTS/UAS Sem.1' },
          { id: 'access', label: 'Akses Buka Soal', mobileLabel: 'Akses Soal' },
          ...(canAccessReguler2Lisan
            ? [
                {
                  id: 'reguler2_scores' as ActiveSection,
                  label: 'Nilai Reguler 2',
                  mobileLabel: 'Nilai Reg. 2',
                },
                {
                  id: 'reguler2_lisan' as ActiveSection,
                  label: 'Hasil Ujian Lisan',
                  mobileLabel: 'Hasil Lisan',
                },
              ]
            : []),
          { id: 'ranking', label: 'Peringkat Siswa', mobileLabel: 'Peringkat' },
          { id: 'roster', label: 'Data Siswa & Kelas', mobileLabel: 'Data Siswa' },
        ]
      : [
          { id: 'practice', label: 'Ujian Per Bab', mobileLabel: 'Ujian Bab' },
          { id: 'my_progress', label: 'Nilai Saya', mobileLabel: 'Nilai Saya' },
          { id: 'ranking', label: 'Peringkat Kelas', mobileLabel: 'Peringkat' },
        ]
    : isSuperadmin
    ? [
        { id: 'recap', label: 'Rekap Nilai Nahwu', mobileLabel: 'Rekap' },
        { id: 'uts_uas', label: 'Input Nilai Reg. 1', mobileLabel: 'Input Nilai' },
        { id: 'ranking', label: 'Peringkat Siswa', mobileLabel: 'Peringkat' },
        { id: 'roster', label: 'Data Siswa & Kelas', mobileLabel: 'Data Siswa' },
      ]
    : [
        { id: 'my_progress', label: 'Nilai Nahwu Saya', mobileLabel: 'Nilai Saya' },
        { id: 'ranking', label: 'Peringkat Kelas', mobileLabel: 'Peringkat' },
      ];

  const validNavIds = new Set(navItems.map((item) => item.id));
  const currentSection: ActiveSection = validNavIds.has(activeSection)
    ? activeSection
    : navItems[0].id;
  const activeNavLabel =
    navItems.find((item) => item.id === currentSection)?.label || '';

  const concreteGender: StudentGender | undefined =
    filterGender === 'Semua' ? undefined : filterGender;

  const isReguler2ExamSurface =
    !isSuperadmin &&
    isShorof &&
    canAccessReguler2Features &&
    ((currentSection === 'practice' &&
      (filterClass === 'Reguler 2' || loggedInStudent?.kelas === 'Reguler 2')) ||
      currentSection === 'reguler2_lisan');

  const getAdminNavIcon = (id: ActiveSection) => {
    switch (id) {
      case 'recap':
        return <ClipboardList className="w-3.5 h-3.5 shrink-0" />;
      case 'uts_uas':
        return <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />;
      case 'access':
        return <Lock className="w-3.5 h-3.5 shrink-0" />;
      case 'practice':
        return <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />;
      case 'reguler2_scores':
        return <BarChart3 className="w-3.5 h-3.5 shrink-0" />;
      case 'reguler2_lisan':
        return <Mic className="w-3.5 h-3.5 shrink-0" />;
      case 'ranking':
        return <Trophy className="w-3.5 h-3.5 shrink-0" />;
      case 'roster':
        return <Users className="w-3.5 h-3.5 shrink-0" />;
      default:
        return <BookOpen className="w-3.5 h-3.5 shrink-0" />;
    }
  };

  const pageMeta = (() => {
    if (!isShorof) {
      if (currentSection === 'recap') {
        return {
          title: 'Rekapitulasi Nilai Nahwu',
          subtitle: 'Reguler 1 · Bobot 30% UTS · 40% UAS · 10% Tugas · 20% Kuis',
        };
      }
      if (currentSection === 'uts_uas') {
        return {
          title: 'Input Nilai Nahwu Reguler 1',
          subtitle: 'UTS 30% · UAS 40% · Tugas 10% · 4× Kuis 20%',
        };
      }
      if (currentSection === 'my_progress') {
        return {
          title:
            loggedInStudent?.kelas === 'Reguler 1'
              ? 'Nilai Ilmu Nahwu Saya · Reguler 1'
              : 'Nilai Ilmu Nahwu Saya',
          subtitle: 'Ringkasan nilai UTS, UAS, Tugas, dan 4× Kuis',
        };
      }
      if (currentSection === 'ranking') {
        return {
          title: 'Peringkat Siswa · Nahwu',
          subtitle: 'Papan prestasi berdasarkan nilai akhir Bagian Ilmu Nahwu',
        };
      }
      return {
        title: 'Data Siswa & Kelas',
        subtitle: 'Daftar siswa terpadu Reguler 1 & Reguler 2 (Ikhwan & Akhwat)',
      };
    }

    if (currentSection === 'recap') {
      return {
        title: 'Rekap Nilai Per Bab · Shorof',
        subtitle: 'Pantau nilai ujian web per bab, setoran, dan status ketuntasan siswa',
      };
    }
    if (currentSection === 'uts_uas') {
      return {
        title: 'Input Nilai UTS & UAS · Shorof',
        subtitle: 'Semester 1 Reguler 1 · Bobot 50% Web · 10% UTS · 40% UAS',
      };
    }
    if (currentSection === 'access') {
      return {
        title: 'Akses Buka & Tutup Soal',
        subtitle: 'Atur ketersediaan ujian per bab dan mode ujian untuk tiap kelas',
      };
    }
    if (currentSection === 'practice') {
      return {
        title:
          (filterClass === 'Reguler 2' || loggedInStudent?.kelas === 'Reguler 2') &&
          canAccessReguler2Features
            ? 'Ujian Utama Shorof Reguler 2'
            : 'Ujian Shorof Per Bab',
        subtitle:
          (filterClass === 'Reguler 2' || loggedInStudent?.kelas === 'Reguler 2') &&
          canAccessReguler2Features ? (
            <>
              Bab 1 (
              <span dir="rtl" lang="ar" className="font-arabic text-sm leading-[2.0]">
                فَعَلَ - يَفْعُلُ
              </span>
              ) · Tashrif Istilahi Hal. 12–13
            </>
          ) : (
            '12 Bagian: 6 Tashrif Istilahi + 6 Tashrif Lughawi'
          ),
      };
    }
    if (currentSection === 'reguler2_scores') {
      return {
        title: 'Pantau Nilai Ujian · Reguler 2',
        subtitle:
          'Rekap nilai Tulisan (4 format), Lisan (3 mode), nilai akhir, dan tinjau jawaban santri',
      };
    }
    if (currentSection === 'reguler2_lisan') {
      return {
        title: isSuperadmin
          ? 'Hasil & Rekaman Ujian Lisan · Reguler 2'
          : 'Ujian Lisan Shorof Reguler 2',
        subtitle: isSuperadmin ? (
          'Pantau rekaman audio santri tersimpan di database, putar/unduh, dan input nilai ujian lisan'
        ) : (
          <>
            Tashrif Istilahi (
            <span dir="rtl" lang="ar" className="font-arabic text-sm leading-[2.0]">
              فَعَلَ - يَفْعُلُ
            </span>
            ) · Audio AI &amp; Rekap Rekaman Database
          </>
        ),
      };
    }
    if (currentSection === 'roster') {
      return {
        title: 'Data Siswa & Kelas',
        subtitle: 'Kelola daftar siswa, kelompok kelas, password, dan reset ujian',
      };
    }
    if (currentSection === 'my_progress') {
      return {
        title: 'Rekap Nilai Ujian Per Bab Saya',
        subtitle: 'Ringkasan nilai per bab, setoran, dan progres kelulusan Shorof',
      };
    }
    return {
      title: 'Peringkat Siswa · Shorof',
      subtitle: 'Papan prestasi berdasarkan nilai akhir Bagian Ilmu Shorof',
    };
  })();

  const sectionLoadingFallback = (
    <div
      role="status"
      aria-live="polite"
      className="rounded-xl border border-[#D6D3CD] bg-white px-6 py-10 text-center space-y-1.5"
    >
      <div className="text-sm font-semibold text-[#0F172A]">Memuat tampilan...</div>
      <div className="text-xs text-[#475569]">
        Mohon tunggu sebentar selagi halaman disiapkan.
      </div>
    </div>
  );

  const showCohortFilterStrip =
    isSuperadmin &&
    (currentSection === 'roster' ||
      (isShorof && (currentSection === 'recap' || currentSection === 'ranking')));

  return (
    <div
      data-subject={selectedSubject ?? undefined}
      className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]"
    >
      {/* TOP BAR CONTRACT */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#D6D3CD]">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-6 py-2">
          {/* Zone 1: Wordmark + Subject Switcher (inline on md+; mobile/small-tablet switcher moves below header) */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0">
            <button
              type="button"
              onClick={() =>
                requestChangeSection(
                  isSuperadmin ? 'recap' : isShorof ? 'practice' : 'my_progress'
                )
              }
              className="min-h-[44px] flex items-center font-display text-base sm:text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 rounded-lg"
            >
              KIAS Reguler
            </button>
            {isSuperadmin ? (
              canSwitchSubject ? (
                <div className="hidden md:flex items-center gap-1.5">
                  <div
                    role="group"
                    aria-label="Pilih mata pelajaran"
                    className="inline-flex items-center p-0.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD]"
                  >
                    <button
                      type="button"
                      aria-pressed={isShorof}
                      onClick={() => handleSelectSubject('shorof')}
                      className={`min-h-[40px] px-3 py-1 text-xs font-semibold rounded transition-colors ${
                        isShorof
                          ? 'bg-[#065F46] text-white'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Shorof
                    </button>
                    <button
                      type="button"
                      aria-pressed={!isShorof}
                      onClick={() => handleSelectSubject('nahwu')}
                      className={`min-h-[40px] px-3 py-1 text-xs font-semibold rounded transition-colors ${
                        !isShorof
                          ? 'bg-[#B45309] text-white'
                          : 'text-[#475569] hover:text-[#0F172A]'
                      }`}
                    >
                      Nahwu
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleBackToSubjectSelect}
                    title="Kembali ke Portal Pilihan Mapel"
                    className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F4F0EA] transition-colors whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Portal
                  </button>
                </div>
              ) : (
                <span
                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded text-[11px] sm:text-xs font-semibold border whitespace-nowrap shrink-0 ${
                    isShorof
                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                      : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">{isShorof ? 'Shorof' : 'Nahwu'}</span>
                  <span className="hidden sm:inline">
                    Khusus {isShorof ? 'Shorof' : 'Nahwu'}
                  </span>
                </span>
              )
            ) : canSwitchSubject ? (
              <button
                type="button"
                onClick={handleBackToSubjectSelect}
                title="Ganti mata pelajaran (Shorof / Nahwu)"
                className={`hidden lg:inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                  isShorof
                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:bg-[#A7F3D0]/50'
                    : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] hover:bg-[#FDE68A]/50'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Ganti Mapel
              </button>
            ) : null}
          </div>

          {/* Zone 2: Inline Navigation (Students on lg+ desktop; phones & tablets use dedicated strip below) */}
          {!isSuperadmin && (
            <nav
              aria-label="Navigasi utama"
              className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#475569] min-w-0"
            >
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-current={currentSection === item.id ? 'page' : undefined}
                  onClick={() => requestChangeSection(item.id)}
                  className={`min-h-[44px] py-2 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    currentSection === item.id
                      ? isShorof
                        ? 'text-[#065F46] border-[#065F46] font-semibold'
                        : 'text-[#92400E] border-[#B45309] font-semibold'
                      : 'border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Zone 3: User badge, password, and logout */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className={`hidden sm:flex items-center gap-1.5 min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold max-w-[160px] xl:max-w-[200px] border ${
                isSuperadmin
                  ? isShorof
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
                  : 'bg-[#F4F0EA] border-[#D6D3CD] text-[#0F172A]'
              }`}
            >
              {isSuperadmin ? (
                <ShieldCheck
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isShorof ? 'text-[#065F46]' : 'text-[#92400E]'
                  }`}
                />
              ) : (
                <GraduationCap
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isShorof ? 'text-[#065F46]' : 'text-[#92400E]'
                  }`}
                />
              )}
              <span className="truncate">
                {isSuperadmin ? adminShortLabel : loggedInStudent?.name}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              title="Ganti Password"
              aria-label="Ganti Password"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#0F172A] bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#475569]" />
              <span className="hidden lg:inline">Password</span>
            </button>

            <button
              type="button"
              onClick={handleRequestLogout}
              title="Keluar dari akun"
              aria-label="Keluar dari akun"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FECACA]/50 border border-[#FECACA] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Tier-2 Desktop Admin Navigation Strip (sticky only on md+; mobile nav sits below header so mobile sticky bar stays compact) */}
        {isSuperadmin && (
          <nav
            aria-label="Navigasi Superadmin"
            className="hidden md:block bg-[#F4F0EA] border-t border-[#D6D3CD]"
          >
            <div className="relative max-w-[1360px] mx-auto">
              <div className="px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
                {navItems.map((item) => {
                  const isActive = currentSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => requestChangeSection(item.id)}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                        isActive
                          ? isShorof
                            ? 'bg-white text-[#065F46] border-[#065F46]'
                            : 'bg-white text-[#92400E] border-[#B45309]'
                          : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                      }`}
                    >
                      {getAdminNavIcon(item.id)}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F4F0EA] to-transparent lg:hidden"
              />
            </div>
          </nav>
        )}
      </header>

      {/* Mobile & Small-Tablet Admin Subject Switcher + Navigation Strip (< md, non-sticky so viewport is not permanently consumed) */}
      {isSuperadmin && (
        <div className="md:hidden bg-[#F4F0EA] border-b border-[#D6D3CD]">
          {canSwitchSubject && (
            <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-[#E7E4DE]">
              <div
                role="group"
                aria-label="Pilih mata pelajaran"
                className="inline-flex items-center p-0.5 rounded-lg bg-white border border-[#D6D3CD]"
              >
                <button
                  type="button"
                  aria-pressed={isShorof}
                  onClick={() => handleSelectSubject('shorof')}
                  className={`min-h-[40px] px-3 py-1 text-xs font-semibold rounded transition-colors ${
                    isShorof
                      ? 'bg-[#065F46] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Shorof
                </button>
                <button
                  type="button"
                  aria-pressed={!isShorof}
                  onClick={() => handleSelectSubject('nahwu')}
                  className={`min-h-[40px] px-3 py-1 text-xs font-semibold rounded transition-colors ${
                    !isShorof
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Nahwu
                </button>
              </div>
              <button
                type="button"
                onClick={handleBackToSubjectSelect}
                className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Portal Mapel
              </button>
            </div>
          )}
          <nav aria-label="Navigasi Superadmin mobile" className="relative">
            <div className="px-4 flex items-center gap-1 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => requestChangeSection(item.id)}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      isActive
                        ? isShorof
                          ? 'bg-white text-[#065F46] border-[#065F46]'
                          : 'bg-white text-[#92400E] border-[#B45309]'
                        : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-white/60'
                    }`}
                  >
                    {getAdminNavIcon(item.id)}
                    <span>{item.mobileLabel}</span>
                  </button>
                );
              })}
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#F4F0EA] to-transparent"
            />
          </nav>
        </div>
      )}

      {/* Mobile & Tablet Navigation Strip (Students < lg — single switch-subject button, right fade indicator) */}
      {!isSuperadmin && (
        <div className="relative lg:hidden bg-white border-b border-[#D6D3CD]">
          <nav
            aria-label="Navigasi mobile"
            className="px-4 py-2 pr-8 flex items-center gap-2 overflow-x-auto"
          >
            {canSwitchSubject && (
              <button
                type="button"
                onClick={handleBackToSubjectSelect}
                className="min-h-[44px] px-3 py-2 text-xs font-semibold rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-[#0F172A] hover:bg-[#E7E4DE] whitespace-nowrap shrink-0 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Mapel
              </button>
            )}
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-current={currentSection === item.id ? 'page' : undefined}
                onClick={() => requestChangeSection(item.id)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  currentSection === item.id
                    ? isShorof
                      ? 'bg-[#065F46] text-white'
                      : 'bg-[#B45309] text-white'
                    : 'text-[#475569] hover:bg-[#F4F0EA]'
                }`}
              >
                {item.mobileLabel}
              </button>
            ))}
          </nav>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent"
          />
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {renderDbSyncErrorBanner('inline')}

        {/* Page Header & 4-Cohort Quick Switcher Strip */}
        <section className={isReguler2ExamSurface ? 'mb-4' : 'mb-6'}>
          {!isSuperadmin &&
            loggedInStudent &&
            isReguler2ExamSurface &&
            currentSection !== 'practice' && (
              <div className="sm:hidden mb-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-xs text-[#475569]">
                <GraduationCap className="w-3.5 h-3.5 text-[#065F46] shrink-0" />
                <span className="font-semibold text-[#0F172A] truncate">
                  {loggedInStudent.name}
                </span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{loggedInStudent.kelas}</span>
              </div>
            )}

          {!isReguler2ExamSurface && (
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-4 pb-4 border-b border-[#D6D3CD]">
              <div className="space-y-1 min-w-0">
                <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] tracking-tight">
                  {pageMeta.title}
                </h1>
                <p className="text-xs text-[#475569] leading-relaxed">{pageMeta.subtitle}</p>
              </div>

              {isSuperadmin ? (
                <div className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 rounded-lg bg-white border border-[#D6D3CD] text-xs text-[#475569] shrink-0">
                  <span>
                    Total <strong className="tabular-nums text-[#0F172A]">{realStudents.length}</strong> Siswa
                  </span>
                  <span className="text-[#D6D3CD]" aria-hidden="true">|</span>
                  <span>
                    Reg. 1 <strong className="tabular-nums text-[#0F172A]">{r1Ikhwan + r1Akhwat}</strong>
                  </span>
                  <span className="text-[#D6D3CD]" aria-hidden="true">|</span>
                  <span>
                    Reg. 2 <strong className="tabular-nums text-[#0F172A]">{r2Ikhwan + r2Akhwat}</strong>
                  </span>
                </div>
              ) : (
                loggedInStudent && (
                  <div className="text-xs text-[#475569] sm:hidden">
                    Masuk sebagai{' '}
                    <strong className="text-[#0F172A]">{loggedInStudent.name}</strong> (
                    {loggedInStudent.kelas} · {loggedInStudent.gender})
                  </div>
                )
              )}
            </div>
          )}

          {/* Sharp Printed-Kitab 4-Cohort Filter Strip: Shown ONLY on tabs that consume class + gender filters */}
          {showCohortFilterStrip && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#475569]">
                <span className="uppercase tracking-wider">Filter Kelompok Aktif</span>
                {filterGender !== 'Semua' && (
                  <button
                    type="button"
                    onClick={() => setFilterGender('Semua')}
                    className={`min-h-[40px] px-2 -my-2 inline-flex items-center hover:underline font-semibold rounded-lg ${
                      isShorof ? 'text-[#065F46]' : 'text-[#92400E]'
                    }`}
                  >
                    Tampilkan Semua Kelompok ({filterClass})
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  {
                    kelas: 'Reguler 1' as StudentClass,
                    gender: 'Ikhwan' as StudentGender,
                    count: r1Ikhwan,
                  },
                  {
                    kelas: 'Reguler 1' as StudentClass,
                    gender: 'Akhwat' as StudentGender,
                    count: r1Akhwat,
                  },
                  {
                    kelas: 'Reguler 2' as StudentClass,
                    gender: 'Ikhwan' as StudentGender,
                    count: r2Ikhwan,
                  },
                  {
                    kelas: 'Reguler 2' as StudentClass,
                    gender: 'Akhwat' as StudentGender,
                    count: r2Akhwat,
                  },
                ].map((group) => {
                  const isSelected =
                    filterClass === group.kelas && filterGender === group.gender;
                  return (
                    <button
                      key={`${group.kelas}-${group.gender}`}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        if (isSelected) {
                          setFilterGender('Semua');
                        } else {
                          setFilterClass(group.kelas);
                          setFilterGender(group.gender);
                          const firstSt = students.find(
                            (s) => s.kelas === group.kelas && s.gender === group.gender
                          );
                          if (firstSt) setSelectedStudentId(firstSt.id);
                        }
                      }}
                      className={`min-h-[60px] px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                        isSelected
                          ? isShorof
                            ? 'bg-[#065F46] text-white border-[#065F46]'
                            : 'bg-[#B45309] text-white border-[#B45309]'
                          : isShorof
                          ? 'bg-white text-[#0F172A] border-[#D6D3CD] hover:border-[#065F46] hover:bg-[#FAF8F4]'
                          : 'bg-white text-[#0F172A] border-[#D6D3CD] hover:border-[#B45309] hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider ${
                            isSelected
                              ? isShorof
                                ? 'text-[#A7F3D0]'
                                : 'text-[#FEF3C7]'
                              : isShorof
                              ? 'text-[#065F46]'
                              : 'text-[#92400E]'
                          }`}
                        >
                          {group.kelas}
                        </span>
                        <span
                          className={`text-xs font-semibold tabular-nums px-1.5 py-0.5 rounded ${
                            isSelected
                              ? isShorof
                                ? 'bg-black/20 text-white'
                                : 'bg-[#92400E] text-white'
                              : 'bg-[#F4F0EA] text-[#0F172A]'
                          }`}
                        >
                          {group.count}
                        </span>
                      </div>
                      <div className="text-sm font-semibold mt-1">
                        Kelompok {group.gender}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Active Section Body */}
        <Suspense fallback={sectionLoadingFallback}>
          {!isShorof && isSuperadmin && currentSection === 'roster' ? (
            <StudentRosterView
              students={students}
              attempts={activeSubjectAttempts}
              nahwuScoresMap={nahwuScoresMap}
              subject="nahwu"
              selectedClass={filterClass}
              selectedGender={filterGender}
              onChangeClass={setFilterClass}
              onAddStudent={handleAddStudent}
              onUpdateStudentGroup={handleUpdateStudentGroup}
              studentPasswords={studentPasswords}
              onResetStudentPassword={handleResetStudentPassword}
            />
          ) : !isShorof && isSuperadmin && currentSection === 'recap' ? (
            <NahwuRecapView
              students={students}
              nahwuScoresMap={nahwuScoresMap}
              onOpenInputScores={() => requestChangeSection('uts_uas')}
            />
          ) : !isShorof && isSuperadmin && currentSection === 'uts_uas' ? (
            <NahwuScoresView
              students={students}
              nahwuScoresMap={nahwuScoresMap}
              selectedGender={filterClass === 'Reguler 1' ? filterGender : undefined}
              onSaveNahwuScores={handleSaveNahwuScores}
            />
          ) : !isShorof &&
            !isSuperadmin &&
            loggedInStudent &&
            currentSection === 'my_progress' ? (
            loggedInStudent.kelas === 'Reguler 1' ? (
              <NahwuStudentProgressView
                student={loggedInStudent}
                nahwuScore={nahwuScoresMap[loggedInStudent.id]}
              />
            ) : (
              <NahwuPlaceholderView
                sectionLabel="Nilai Nahwu Reguler 2"
                isSuperadmin={false}
                canSwitchSubject={canSwitchSubject}
                onSwitchToShorof={() => handleSelectSubject('shorof')}
                onBackToSubjectSelect={handleBackToSubjectSelect}
              />
            )
          ) : !isShorof && currentSection === 'ranking' ? (
            <NahwuRankingView
              students={students}
              nahwuScoresMap={nahwuScoresMap}
              loggedInStudent={loggedInStudent}
              isSuperadmin={isSuperadmin}
              selectedClass={filterClass}
              onChangeClass={setFilterClass}
            />
          ) : !isShorof ? (
            <NahwuPlaceholderView
              sectionLabel={activeNavLabel}
              isSuperadmin={isSuperadmin}
              canSwitchSubject={canSwitchSubject}
              onSwitchToShorof={() => handleSelectSubject('shorof')}
              onBackToSubjectSelect={handleBackToSubjectSelect}
              onOpenSharedRoster={
                isSuperadmin ? () => requestChangeSection('roster') : undefined
              }
            />
          ) : (
            <>
              {!isSuperadmin && currentSection === 'practice' && (
                <BabExamView
                  students={students}
                  selectedStudentId={selectedStudentId}
                  onSelectStudent={setSelectedStudentId}
                  filterClass={filterClass}
                  onChangeClass={setFilterClass}
                  filterGender={concreteGender ?? 'Ikhwan'}
                  onChangeGender={setFilterGender}
                  attempts={shorofAttempts}
                  examAccess={examAccess}
                  lockedStudent={loggedInStudent}
                  requestedBabId={requestedBabId}
                  onClearRequestedBab={() => setRequestedBabId(null)}
                  canAccessReguler2Exam={canAccessReguler2Features}
                  canGradeReguler2Lisan={canAccessReguler2Lisan}
                  onActiveExamChange={setIsEmbeddedExamActive}
                />
              )}

              {isSuperadmin && currentSection === 'access' && (
                <ExamAccessControlView
                  examAccess={examAccess}
                  selectedClass={filterClass}
                  onChangeClass={setFilterClass}
                  onUpdateExamAccess={handleUpdateExamAccess}
                  saving={examAccessSaving}
                />
              )}

              {isSuperadmin && canAccessReguler2Lisan && currentSection === 'reguler2_scores' && (
                <Reguler2ScoresMonitorView
                  students={students}
                  selectedGender={filterGender}
                  onOpenLisanResults={(targetBabId) => {
                    if (targetBabId) setLisanResultsBabId(targetBabId);
                    requestChangeSection('reguler2_lisan');
                  }}
                />
              )}

              {canAccessReguler2Features && currentSection === 'reguler2_lisan' && (
                <Reguler2LisanView
                  babId={lisanResultsBabId}
                  canGradeLisan={canAccessReguler2Lisan}
                  resultsOnly={isSuperadmin}
                  embedded={isSuperadmin}
                  onSessionChange={setIsEmbeddedExamActive}
                />
              )}

              {isSuperadmin && currentSection === 'roster' && (
                <StudentRosterView
                  students={students}
                  attempts={shorofAttempts}
                  subject="shorof"
                  selectedClass={filterClass}
                  selectedGender={filterGender}
                  onChangeClass={setFilterClass}
                  onAddStudent={handleAddStudent}
                  onUpdateStudentGroup={handleUpdateStudentGroup}
                  studentPasswords={studentPasswords}
                  onResetStudentPassword={handleResetStudentPassword}
                  onResetStudentAttempts={handleResetStudentAttempts}
                />
              )}

              {isSuperadmin && currentSection === 'recap' && (
                <ClassRecapView
                  students={students}
                  attempts={shorofAttempts}
                  setoranMap={setoranMap}
                  manualScoresMap={manualScoresMap}
                  examAccess={examAccess}
                  selectedClass={filterClass}
                  selectedGender={filterGender}
                  onOpenManualScores={() => requestChangeSection('uts_uas')}
                  onOpenReguler2Scores={
                    canAccessReguler2Lisan
                      ? () => requestChangeSection('reguler2_scores')
                      : undefined
                  }
                  onDeleteAttempt={handleDeleteAttempt}
                  onResetStudentAttempts={handleResetStudentAttempts}
                  onClearHistory={handleClearHistory}
                />
              )}

              {isSuperadmin && currentSection === 'uts_uas' && (
                <ManualScoresView
                  students={students}
                  attempts={shorofAttempts}
                  manualScoresMap={manualScoresMap}
                  examAccess={examAccess}
                  selectedGender={filterClass === 'Reguler 1' ? filterGender : undefined}
                  onSaveManualScores={handleSaveManualScores}
                />
              )}

              {!isSuperadmin && loggedInStudent && currentSection === 'my_progress' && (
                <StudentProgressView
                  student={loggedInStudent}
                  attempts={shorofAttempts}
                  setoran={setoranMap[loggedInStudent.id]}
                  manualScore={manualScoresMap[loggedInStudent.id]}
                  examAccess={examAccess}
                  onStartBabExam={(babId) => {
                    setRequestedBabId(babId);
                    requestChangeSection('practice');
                  }}
                />
              )}

              {currentSection === 'ranking' && (
                <RankingView
                  students={students}
                  attempts={shorofAttempts}
                  setoranMap={setoranMap}
                  manualScoresMap={manualScoresMap}
                  examAccess={examAccess}
                  loggedInStudent={loggedInStudent}
                  isSuperadmin={isSuperadmin}
                  selectedClass={filterClass}
                  selectedGender={filterGender}
                  onChangeClass={setFilterClass}
                />
              )}
            </>
          )}
        </Suspense>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#D6D3CD] mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="text-center sm:text-left">
            KIAS Reguler · Bagian {isShorof ? 'Ilmu Shorof' : 'Ilmu Nahwu'} Kelas Reguler 1 &amp; Reguler 2
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {navItems.map((item) => {
              const isActive = currentSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => requestChangeSection(item.id, true)}
                  className={`min-h-[44px] px-1 transition-colors ${
                    isActive
                      ? isShorof
                        ? 'font-semibold text-[#065F46]'
                        : 'font-semibold text-[#92400E]'
                      : isShorof
                      ? 'hover:text-[#065F46]'
                      : 'hover:text-[#92400E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </footer>

      {accountAndLogoutModals}
    </div>
  );
}
