import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Layers,
  Lock,
  Mic,
  MousePointerClick,
  Play,
  Puzzle,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PASSING_SCORE } from '../data/students';
import {
  REGULER2_BAB1_ENTRIES,
  REGULER2_BAB1_WAZAN,
  REGULER2_SHIGHAT_COLUMNS,
} from '../data/reguler2LisanData';
import {
  REGULER2_BAB2_ENTRIES,
  REGULER2_BAB2_WAZAN,
} from '../data/reguler2Bab2LisanData';
import {
  REGULER2_BAB_META,
  REGULER2_EXAM_FORMAT_META,
  REGULER2_QUESTIONS_PER_FORMAT,
  REGULER2_TULIS_DURATION_SEC,
  makeReguler2ScoreKey,
  type ClientReguler2AnswerPayload,
  type ClientReguler2AssembleQuestion,
  type ClientReguler2ExamQuestion,
  type ClientReguler2MatchingQuestion,
  type ClientReguler2McqQuestion,
  type ClientReguler2TapWordQuestion,
  type GradedReguler2Record,
  type Reguler2BabId,
  type Reguler2ExamFormat,
  type Reguler2ExamScope,
} from '../data/reguler2ExamMeta';
import {
  clearLegacyLocalReguler2Scores,
  computeReguler2Bab1Summary,
  fetchAdminReguler2QuestionReports,
  fetchReguler2ScoresFromServer,
  fetchReguler2TulisReviewFromServer,
  startReguler2TulisSession,
  submitReguler2TulisSession,
  type LisanScoreMap,
  type Reguler2ReportTarget,
  type SubmitReguler2TulisResponse,
  type TulisScoreMap,
} from '../utils/reguler2Scores';
import { Reguler2LisanView } from './Reguler2LisanView';
import {
  Reguler2AdminReportsPanel,
  Reguler2ReportIssueModal,
} from './Reguler2ReportIssueModal';

const BAB_ORDER: Reguler2BabId[] = ['r2-bab-1', 'r2-bab-2'];
const R2_TULIS_DRAFT_PREFIX = 'albarkah_r2_tulis_draft_v1:';
const HAS_ARABIC_RE = /[\u0600-\u06FF]/;
const HAS_LATIN_RE = /[A-Za-z]/;
const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g;

interface Reguler2TulisDraft {
  sessionId: string;
  babId: Reguler2BabId;
  scope: Reguler2ExamScope;
  format: Reguler2ExamFormat;
  expiresAtMs: number;
  questions: ClientReguler2ExamQuestion[];
  currentIndex: number;
  answersByQId: Record<string, ClientReguler2AnswerPayload>;
  savedAt: number;
}

function makeTulisDraftKey(
  actorId: string,
  babId: Reguler2BabId,
  scope: Reguler2ExamScope,
  format: Reguler2ExamFormat
): string {
  return `${R2_TULIS_DRAFT_PREFIX}${actorId || 'anon'}:${babId}:${scope}:${format}`;
}

function saveTulisDraft(key: string, draft: Reguler2TulisDraft): void {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

function clearTulisDraft(key: string | null): void {
  if (!key) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}

function findActiveTulisDraft(
  actorId: string,
  actorRole: 'admin' | 'student',
  tulisScores: TulisScoreMap
): { key: string; draft: Reguler2TulisDraft } | null {
  if (!actorId) return null;
  const prefix = `${R2_TULIS_DRAFT_PREFIX}${actorId}:`;
  const now = Date.now();
  const isNonDemoStudent = actorRole === 'student' && !actorId.startsWith('demo-');
  let best: { key: string; draft: Reguler2TulisDraft } | null = null;
  try {
    const keysToScan: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) keysToScan.push(k);
    }
    for (const k of keysToScan) {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      let parsed: Reguler2TulisDraft | null = null;
      try {
        parsed = JSON.parse(raw) as Reguler2TulisDraft;
      } catch {
        localStorage.removeItem(k);
        continue;
      }
      if (
        !parsed ||
        typeof parsed.sessionId !== 'string' ||
        !Array.isArray(parsed.questions) ||
        parsed.questions.length === 0 ||
        typeof parsed.expiresAtMs !== 'number'
      ) {
        localStorage.removeItem(k);
        continue;
      }
      const scoreKey = makeReguler2ScoreKey(parsed.babId, parsed.scope, parsed.format);
      if (parsed.expiresAtMs <= now || (isNonDemoStudent && Boolean(tulisScores[scoreKey]))) {
        localStorage.removeItem(k);
        continue;
      }
      if (!best || (parsed.savedAt || 0) > (best.draft.savedAt || 0)) {
        best = { key: k, draft: parsed };
      }
    }
  } catch {
    return null;
  }
  return best;
}

function isAnswerComplete(
  q: ClientReguler2ExamQuestion,
  payload?: ClientReguler2AnswerPayload
): boolean {
  if (!payload || payload.format !== q.format) return false;
  if (q.format === 'mcq' && payload.format === 'mcq') {
    return Boolean(payload.selectedOptionId);
  }
  if (q.format === 'assemble' && payload.format === 'assemble') {
    return payload.selectedTileIndices.length > 0;
  }
  if (q.format === 'matching' && payload.format === 'matching') {
    return Object.keys(payload.matchedPairs).length === q.leftItems.length;
  }
  if (q.format === 'tap_word' && payload.format === 'tap_word') {
    return Number.isInteger(payload.selectedTokenIndex);
  }
  return false;
}

function renderArabicAwareText(
  text: string,
  arabicClass = 'font-arabic text-base sm:text-lg leading-[2.0] inline-block px-0.5'
): React.ReactNode {
  if (!HAS_ARABIC_RE.test(text)) return text;
  if (!HAS_LATIN_RE.test(text)) {
    return (
      <span dir="rtl" lang="ar" className={arabicClass}>
        {text}
      </span>
    );
  }
  const parts = text.split(ARABIC_RUN_RE);
  return parts.map((part, idx) =>
    HAS_ARABIC_RE.test(part) ? (
      <bdi key={idx} dir="rtl" lang="ar" className={arabicClass}>
        {part}
      </bdi>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const PAIR_COLORS = [
  {
    chip: 'bg-[#ECFDF5] border-[#065F46] text-[#065F46]',
    badge: 'bg-[#065F46] text-white',
  },
  {
    chip: 'bg-[#F0F9FF] border-[#0369A1] text-[#0C4A6E]',
    badge: 'bg-[#0369A1] text-white',
  },
  {
    chip: 'bg-[#FEF3C7] border-[#B45309] text-[#92400E]',
    badge: 'bg-[#B45309] text-white',
  },
  {
    chip: 'bg-[#F5F3FF] border-[#6D28D9] text-[#4C1D95]',
    badge: 'bg-[#6D28D9] text-white',
  },
];

function getFormatIcon(format: Reguler2ExamFormat) {
  switch (format) {
    case 'mcq':
      return <BookOpen className="w-3.5 h-3.5" />;
    case 'assemble':
      return <Puzzle className="w-3.5 h-3.5" />;
    case 'matching':
      return <Layers className="w-3.5 h-3.5" />;
    case 'tap_word':
      return <MousePointerClick className="w-3.5 h-3.5" />;
  }
}

export interface Reguler2BabExamRunnerProps {
  canGradeLisan?: boolean;
  onActiveExamChange?: (active: boolean) => void;
}

export const Reguler2BabExamRunner: React.FC<Reguler2BabExamRunnerProps> = ({
  canGradeLisan = false,
  onActiveExamChange,
}) => {
  const [babId, setBabId] = useState<Reguler2BabId>('r2-bab-1');
  const [scope, setScope] = useState<Reguler2ExamScope>('shahih');
  const [formatFilter, setFormatFilter] = useState<Reguler2ExamFormat>('mcq');
  const [showRefTable, setShowRefTable] = useState(false);
  const [lobbyTab, setLobbyTab] = useState<'tulis' | 'lisan' | 'reports'>('tulis');
  const [lisanSessionActive, setLisanSessionActive] = useState(false);
  const [reportTarget, setReportTarget] = useState<Reguler2ReportTarget | null>(null);
  const [openReportCount, setOpenReportCount] = useState<number>(0);

  const babMeta = REGULER2_BAB_META[babId];
  const activeScopeLabel = babMeta.binaLabels[scope] ?? babMeta.allScopeTitle;
  const activeShighatColumns = useMemo(
    () =>
      babMeta.hasIsimAlat
        ? REGULER2_SHIGHAT_COLUMNS
        : REGULER2_SHIGHAT_COLUMNS.filter((c) => c.key !== 'isimAlat'),
    [babMeta.hasIsimAlat]
  );
  const activeRefRows = useMemo(
    () =>
      babId === 'r2-bab-2'
        ? [REGULER2_BAB2_WAZAN, ...REGULER2_BAB2_ENTRIES]
        : [REGULER2_BAB1_WAZAN, ...REGULER2_BAB1_ENTRIES],
    [babId]
  );

  const latestSyncReqRef = useRef(0);

  const handleSwitchBab = (nextBab: Reguler2BabId) => {
    if (nextBab === babId) return;
    latestSyncReqRef.current += 1;
    setBabId(nextBab);
    setScope('shahih');
    setTulisScores({});
    setLisanScores({});
    setShowRefTable(false);
    setApiError(null);
  };

  // Persisted scores from PostgreSQL server (per bina:format & bina:mode)
  const [tulisScores, setTulisScores] = useState<TulisScoreMap>({});
  const [lisanScores, setLisanScores] = useState<LisanScoreMap>({});
  const [examOpen, setExamOpen] = useState(true);
  const [actorRole, setActorRole] = useState<'admin' | 'student'>('student');
  const [actorId, setActorId] = useState<string>('');
  const [apiError, setApiError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const syncScoresFromServer = async (targetBab: Reguler2BabId = babId) => {
    const reqId = ++latestSyncReqRef.current;
    try {
      const data = await fetchReguler2ScoresFromServer({ babId: targetBab });
      if (reqId !== latestSyncReqRef.current) return;
      const nextTulis = data.tulisScores || {};
      setTulisScores(nextTulis);
      setLisanScores(data.lisanScores || {});
      setExamOpen(data.examOpen !== false);
      setActorRole(data.actorRole);
      setActorId(data.actorId || '');

      if (!restoredDraftOnceRef.current && data.actorId && phaseRef.current === 'lobby') {
        restoredDraftOnceRef.current = true;
        const found = findActiveTulisDraft(data.actorId, data.actorRole, nextTulis);
        if (found) {
          const { key, draft } = found;
          const safeIdx = Math.max(
            0,
            Math.min(draft.currentIndex || 0, draft.questions.length - 1)
          );
          activeDraftKeyRef.current = key;
          autoSubmitTriggeredRef.current = false;
          setBabId(draft.babId);
          setScope(draft.scope);
          setFormatFilter(draft.format);
          setActiveSessionId(draft.sessionId);
          setExpiresAtMs(draft.expiresAtMs);
          setSecondsLeft(Math.max(1, Math.ceil((draft.expiresAtMs - Date.now()) / 1000)));
          setActiveQuestions(draft.questions);
          setCurrentIndex(safeIdx);
          setAnswersByQId(draft.answersByQId || {});
          setGradedResult(null);
          setPendingRetrySubmit(false);
          setTimedOutLock(false);
          setShowRefTable(false);
          hydrateQuestionDraftFromMap(draft.questions[safeIdx], draft.answersByQId || {});
          setPhase('exam');
        }
      }
    } catch {
      // Abaikan sementara jika offline; aksi mulai/kirim ujian tetap membutuhkan server
    }
  };

  useEffect(() => {
    clearLegacyLocalReguler2Scores();
    void syncScoresFromServer(babId);
    const onSync = () => {
      void syncScoresFromServer(babId);
    };
    window.addEventListener('focus', onSync);
    window.addEventListener('reguler2-scores-updated', onSync);
    return () => {
      window.removeEventListener('focus', onSync);
      window.removeEventListener('reguler2-scores-updated', onSync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [babId]);

  useEffect(() => {
    if (!canGradeLisan) return;
    fetchAdminReguler2QuestionReports()
      .then((list) => setOpenReportCount(list.filter((r) => r.status === 'open').length))
      .catch(() => {
        // ignore background badge fetch failure
      });
  }, [canGradeLisan]);

  const combinedSummary = useMemo(
    () => computeReguler2Bab1Summary(scope, tulisScores, lisanScores, babId),
    [scope, tulisScores, lisanScores, babId]
  );

  // Active exam state (soal bersih tanpa kunci dari server)
  const [phase, setPhase] = useState<'lobby' | 'exam' | 'result'>('lobby');
  const phaseRef = useRef<'lobby' | 'exam' | 'result'>('lobby');
  phaseRef.current = phase;
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(REGULER2_TULIS_DURATION_SEC);
  const [activeQuestions, setActiveQuestions] = useState<ClientReguler2ExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersByQId, setAnswersByQId] = useState<Record<string, ClientReguler2AnswerPayload>>(
    {}
  );
  const [pendingRetrySubmit, setPendingRetrySubmit] = useState(false);
  const [timedOutLock, setTimedOutLock] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);
  const [gradedResult, setGradedResult] = useState<SubmitReguler2TulisResponse | null>(null);
  const [isLoadingReview, setIsLoadingReview] = useState(false);
  const autoSubmitTriggeredRef = useRef(false);
  const activeDraftKeyRef = useRef<string | null>(null);
  const restoredDraftOnceRef = useRef(false);
  const onActiveExamChangeRef = useRef(onActiveExamChange);
  onActiveExamChangeRef.current = onActiveExamChange;

  useEffect(() => {
    onActiveExamChangeRef.current?.(phase === 'exam' || lisanSessionActive);
  }, [phase, lisanSessionActive]);

  useEffect(() => {
    return () => {
      onActiveExamChangeRef.current?.(false);
    };
  }, []);

  useEffect(() => {
    if (phase === 'exam' || phase === 'result') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [phase]);

  useEffect(() => {
    if (!showExitConfirmModal && !showSubmitConfirmModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        if (showSubmitConfirmModal) setShowSubmitConfirmModal(false);
        else setShowExitConfirmModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showExitConfirmModal, showSubmitConfirmModal, isSubmitting]);

  useEffect(() => {
    if (phase !== 'exam') return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [phase]);

  // Per-question draft states
  const [selectedMcqId, setSelectedMcqId] = useState<string | null>(null);
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [selectedLeftPairId, setSelectedLeftPairId] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [selectedTapIndex, setSelectedTapIndex] = useState<number | null>(null);

  const scopeCountPerBina = REGULER2_QUESTIONS_PER_FORMAT * 4;

  const formatCounts = useMemo(
    () => ({
      mcq: REGULER2_QUESTIONS_PER_FORMAT,
      assemble: REGULER2_QUESTIONS_PER_FORMAT,
      matching: REGULER2_QUESTIONS_PER_FORMAT,
      tap_word: REGULER2_QUESTIONS_PER_FORMAT,
    }),
    []
  );

  const resetQuestionDraft = () => {
    setSelectedMcqId(null);
    setSelectedTileIndices([]);
    setSelectedLeftPairId(null);
    setMatchedPairs({});
    setSelectedTapIndex(null);
  };

  const hydrateQuestionDraftFromMap = (
    q: ClientReguler2ExamQuestion | undefined,
    map: Record<string, ClientReguler2AnswerPayload>
  ) => {
    resetQuestionDraft();
    if (!q) return;
    const saved = map[q.id];
    if (!saved || saved.format !== q.format) return;
    if (saved.format === 'mcq') {
      setSelectedMcqId(saved.selectedOptionId);
    } else if (saved.format === 'assemble') {
      setSelectedTileIndices([...saved.selectedTileIndices]);
    } else if (saved.format === 'matching') {
      setMatchedPairs({ ...saved.matchedPairs });
    } else if (saved.format === 'tap_word') {
      setSelectedTapIndex(saved.selectedTokenIndex);
    }
  };

  const currentQuestion = activeQuestions[currentIndex];

  const buildCurrentAnswerPayload = (): ClientReguler2AnswerPayload | null => {
    if (!currentQuestion) return null;
    if (currentQuestion.format === 'mcq') {
      if (!selectedMcqId) return null;
      return { questionId: currentQuestion.id, format: 'mcq', selectedOptionId: selectedMcqId };
    }
    if (currentQuestion.format === 'assemble') {
      if (selectedTileIndices.length === 0) return null;
      return {
        questionId: currentQuestion.id,
        format: 'assemble',
        selectedTileIndices: [...selectedTileIndices],
      };
    }
    if (currentQuestion.format === 'matching') {
      if (Object.keys(matchedPairs).length === 0) return null;
      return {
        questionId: currentQuestion.id,
        format: 'matching',
        matchedPairs: { ...matchedPairs },
      };
    }
    if (selectedTapIndex === null) return null;
    return {
      questionId: currentQuestion.id,
      format: 'tap_word',
      selectedTokenIndex: selectedTapIndex,
    };
  };

  const mergeCurrentIntoAnswersMap = (
    baseMap: Record<string, ClientReguler2AnswerPayload>
  ): Record<string, ClientReguler2AnswerPayload> => {
    const next = { ...baseMap };
    if (!currentQuestion) return next;
    const payload = buildCurrentAnswerPayload();
    if (payload) {
      next[currentQuestion.id] = payload;
    } else {
      delete next[currentQuestion.id];
    }
    return next;
  };

  const liveAnswersMap = useMemo(
    () => (phase === 'exam' ? mergeCurrentIntoAnswersMap(answersByQId) : answersByQId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      phase,
      answersByQId,
      currentQuestion,
      selectedMcqId,
      selectedTileIndices,
      matchedPairs,
      selectedTapIndex,
    ]
  );

  const liveAnswersMapRef = useRef<Record<string, ClientReguler2AnswerPayload>>(liveAnswersMap);
  liveAnswersMapRef.current = liveAnswersMap;

  const answeredCount = useMemo(
    () =>
      activeQuestions.filter((q) => isAnswerComplete(q, liveAnswersMap[q.id])).length,
    [activeQuestions, liveAnswersMap]
  );

  const unansweredIndices = useMemo(
    () =>
      activeQuestions
        .map((q, idx) => (!isAnswerComplete(q, liveAnswersMap[q.id]) ? idx + 1 : null))
        .filter((n): n is number => n !== null),
    [activeQuestions, liveAnswersMap]
  );

  // Persist local draft during active exam session
  useEffect(() => {
    if (phase !== 'exam' || !activeSessionId || !expiresAtMs || activeQuestions.length === 0) {
      return;
    }
    const key =
      activeDraftKeyRef.current || makeTulisDraftKey(actorId, babId, scope, formatFilter);
    activeDraftKeyRef.current = key;
    saveTulisDraft(key, {
      sessionId: activeSessionId,
      babId,
      scope,
      format: formatFilter,
      expiresAtMs,
      questions: activeQuestions,
      currentIndex,
      answersByQId: liveAnswersMap,
      savedAt: Date.now(),
    });
  }, [
    phase,
    activeSessionId,
    expiresAtMs,
    activeQuestions,
    currentIndex,
    liveAnswersMap,
    actorId,
    babId,
    scope,
    formatFilter,
  ]);

  const finalizeSessionWithServer = async (
    answersMap: Record<string, ClientReguler2AnswerPayload>
  ) => {
    if (!activeSessionId || isSubmitting) return;
    setIsSubmitting(true);
    setApiError(null);
    const dedupedAnswers: ClientReguler2AnswerPayload[] = activeQuestions
      .map((q) => answersMap[q.id])
      .filter((a): a is ClientReguler2AnswerPayload => Boolean(a));
    try {
      const result = await submitReguler2TulisSession(activeSessionId, dedupedAnswers);
      clearTulisDraft(activeDraftKeyRef.current);
      activeDraftKeyRef.current = null;
      setPendingRetrySubmit(false);
      setTimedOutLock(false);
      setShowSubmitConfirmModal(false);
      setGradedResult(result);
      setTulisScores((prev) => ({
        ...prev,
        [makeReguler2ScoreKey(babId, scope, formatFilter)]: {
          score: result.score,
          correct: result.correctCount,
          total: result.total,
          updatedAt: result.updatedAt,
          verificationCode: result.verificationCode,
        },
      }));
      window.dispatchEvent(new Event('reguler2-scores-updated'));
      setActiveSessionId(null);
      setExpiresAtMs(null);
      setPhase('result');
    } catch (err) {
      setPendingRetrySubmit(true);
      setApiError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim jawaban ke server. Periksa koneksi internet lalu tekan Kirim Ulang Jawaban.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const finalizeSessionRef = useRef(finalizeSessionWithServer);
  finalizeSessionRef.current = finalizeSessionWithServer;

  const handleViewTulisReview = async () => {
    if (isLoadingReview) return;
    setIsLoadingReview(true);
    setApiError(null);
    try {
      const data = await fetchReguler2TulisReviewFromServer(scope, formatFilter, undefined, babId);
      setGradedResult(data);
      setPhase('result');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Gagal memuat kunci jawaban.');
    } finally {
      setIsLoadingReview(false);
    }
  };

  const handleStartExam = async () => {
    if (isStarting) return;
    setIsStarting(true);
    setApiError(null);
    try {
      const data = await startReguler2TulisSession(scope, formatFilter, babId);
      if (!data.questions || data.questions.length === 0) {
        setApiError('Soal ujian belum tersedia.');
        return;
      }
      autoSubmitTriggeredRef.current = false;
      clearTulisDraft(activeDraftKeyRef.current);
      activeDraftKeyRef.current = makeTulisDraftKey(actorId, babId, scope, formatFilter);
      setActiveSessionId(data.sessionId);
      const expMs = new Date(data.expiresAt).getTime();
      setExpiresAtMs(expMs);
      setSecondsLeft(Math.max(1, Math.ceil((expMs - Date.now()) / 1000)));
      setActiveQuestions(data.questions);
      setCurrentIndex(0);
      setAnswersByQId({});
      setPendingRetrySubmit(false);
      setTimedOutLock(false);
      setShowExitConfirmModal(false);
      setShowSubmitConfirmModal(false);
      setGradedResult(null);
      resetQuestionDraft();
      setShowRefTable(false);
      setPhase('exam');
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Gagal memulai sesi ujian.');
    } finally {
      setIsStarting(false);
    }
  };

  const confirmExitToLobby = () => {
    clearTulisDraft(activeDraftKeyRef.current);
    activeDraftKeyRef.current = null;
    setShowExitConfirmModal(false);
    setShowSubmitConfirmModal(false);
    setPhase('lobby');
    setActiveSessionId(null);
    setExpiresAtMs(null);
    setActiveQuestions([]);
    setCurrentIndex(0);
    setAnswersByQId({});
    setPendingRetrySubmit(false);
    setTimedOutLock(false);
    setGradedResult(null);
    setApiError(null);
    resetQuestionDraft();
    void syncScoresFromServer();
  };

  const handleExitToLobby = () => {
    if (phase === 'exam' && activeSessionId) {
      setShowExitConfirmModal(true);
      return;
    }
    confirmExitToLobby();
  };

  // Countdown timer tersinkronisasi dengan expiresAt dari server
  useEffect(() => {
    if (phase !== 'exam' || !expiresAtMs) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0 && !autoSubmitTriggeredRef.current) {
        autoSubmitTriggeredRef.current = true;
        setTimedOutLock(true);
        setShowSubmitConfirmModal(false);
        const snapshot = liveAnswersMapRef.current;
        setAnswersByQId(snapshot);
        void finalizeSessionRef.current(snapshot);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, expiresAtMs]);

  const handleNavigateQuestion = (targetIdx: number) => {
    if (
      isSubmitting ||
      timedOutLock ||
      targetIdx < 0 ||
      targetIdx >= activeQuestions.length ||
      targetIdx === currentIndex
    ) {
      return;
    }
    const nextMap = mergeCurrentIntoAnswersMap(answersByQId);
    setAnswersByQId(nextMap);
    setCurrentIndex(targetIdx);
    hydrateQuestionDraftFromMap(activeQuestions[targetIdx], nextMap);
  };

  const handleRetrySubmit = () => {
    if (isSubmitting) return;
    const snapshot = mergeCurrentIntoAnswersMap(answersByQId);
    setAnswersByQId(snapshot);
    void finalizeSessionWithServer(snapshot);
  };

  const handleRequestSubmitModal = () => {
    if (isSubmitting) return;
    const snapshot = mergeCurrentIntoAnswersMap(answersByQId);
    setAnswersByQId(snapshot);
    if (pendingRetrySubmit || timedOutLock) {
      void finalizeSessionWithServer(snapshot);
      return;
    }
    setShowSubmitConfirmModal(true);
  };

  const handleConfirmFinalSubmit = () => {
    if (isSubmitting) return;
    setShowSubmitConfirmModal(false);
    const snapshot = mergeCurrentIntoAnswersMap(answersByQId);
    setAnswersByQId(snapshot);
    void finalizeSessionWithServer(snapshot);
  };

  // =========================================================================
  // RENDER: LOBBY / CARD DI DAFTAR UJIAN BAB REGULER 2
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-6">
        {!lisanSessionActive && (
          <>
            {/* 0. Bab Selector Switcher (Bab 1 vs Bab 2) */}
            <div className="bg-white border border-[#D6D3CD] rounded-xl p-2 flex flex-wrap items-center gap-2">
              {BAB_ORDER.map((id) => {
                const meta = REGULER2_BAB_META[id];
                const isActive = babId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSwitchBab(id)}
                    className={`w-full sm:w-auto sm:flex-1 min-w-0 sm:min-w-[200px] min-h-[44px] rounded-lg px-3.5 py-2 text-left transition-colors flex items-center justify-between gap-2 ${
                      isActive
                        ? 'bg-[#065F46] text-white'
                        : 'bg-[#FAF8F4] text-[#0F172A] hover:bg-[#F4F0EA] border border-[#D6D3CD]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-[#0F172A]'}`}>
                        {meta.title}
                      </div>
                      <div
                        className={`text-[11px] truncate ${
                          isActive ? 'text-[#ECFDF5]' : 'text-[#475569]'
                        }`}
                      >
                        {meta.binaIds.length} Bina&apos; · {meta.shighatBadge}
                      </div>
                    </div>
                    <span
                      dir="rtl"
                      lang="ar"
                      className={`font-arabic text-lg font-bold leading-[2.0] shrink-0 ${
                        isActive ? 'text-[#FEF3C7]' : 'text-[#065F46]'
                      }`}
                    >
                      {meta.wazanAr}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 1. Top Academic Header Bar (Kitab-Cetak) */}
            <div className="bg-white border border-[#D6D3CD] rounded-xl px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#065F46] text-white shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-semibold text-[#0F172A] truncate">
                    Shorof Istilahi · Reguler 2
                  </span>
                </div>
                <span className="hidden sm:inline-block h-4 w-px bg-[#D6D3CD]" aria-hidden="true" />
                <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-xs font-semibold shrink-0">
                  {babMeta.badgeText}
                </span>
                <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] text-xs font-semibold shrink-0">
                  {babMeta.shighatBadge}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowRefTable((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#FAF8F4] sm:bg-white border border-[#D6D3CD] hover:bg-[#F4F0EA] hover:border-[#065F46] px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#065F46]" />
                <span>{babId === 'r2-bab-2' ? 'Tabel Tashrif Bab 2' : 'Tabel Kitab Hal. 12–13'}</span>
                {showRefTable ? (
                  <ChevronUp className="w-3.5 h-3.5 text-[#475569]" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-[#475569]" />
                )}
              </button>
            </div>

            {/* Collapsible Reference Table */}
            {showRefTable && (
              <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E4DE] pb-2.5">
                  <div>
                    <h4 className="text-sm font-semibold text-[#0F172A]">
                      Ringkasan Tabel Tashrif Istilahi — {babMeta.title}
                    </h4>
                    <p className="text-xs text-[#475569]">
                      {babId === 'r2-bab-2'
                        ? 'Pola Tsulatsi Mazid (tambah 1 huruf) wazan '
                        : 'Pola dasar Tsulatsi Mujarrad wazan '}
                      <span dir="rtl" lang="ar" className="font-arabic text-base font-bold leading-[2.0] text-[#065F46] px-1">
                        {babMeta.wazanAr}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRefTable(false)}
                    className="min-h-[40px] px-3 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] text-xs font-semibold text-[#475569] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
                  >
                    Tutup
                  </button>
                </div>
                <div className="sm:hidden text-xs font-medium text-[#065F46] bg-[#FAF8F4] border border-[#D6D3CD] rounded-lg px-2.5 py-1.5 text-center">
                  ← Geser tabel ke kiri/kanan untuk melihat semua {activeShighatColumns.length} kolom →
                </div>
                <div className="overflow-x-auto rounded-lg border border-[#D6D3CD] bg-[#FAF8F4]">
                  <table className="w-full text-right border-collapse" dir="rtl" lang="ar">
                    <thead>
                      <tr className="border-b border-[#D6D3CD] bg-[#F4F0EA] text-xs text-[#0F172A]">
                        <th className="sticky right-0 z-10 bg-[#F4F0EA] py-2.5 px-3 font-bold border-l border-[#D6D3CD] shadow-[-2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                          البناء
                        </th>
                        {activeShighatColumns.map((col) => (
                          <th key={col.key} className="py-2.5 px-3 font-bold whitespace-nowrap leading-[2.0]">
                            {col.labelAr}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7E4DE] text-sm font-arabic">
                      {activeRefRows.map((row) => (
                        <tr
                          key={row.id}
                          className={row.id === 'wazan' ? 'bg-[#ECFDF5] font-bold' : 'bg-white'}
                        >
                          <td
                            className={`sticky right-0 z-10 py-2.5 px-3 text-xs font-sans font-semibold text-[#0F172A] whitespace-nowrap border-l border-[#D6D3CD] shadow-[-2px_0_4px_-2px_rgba(15,23,42,0.08)] ${
                              row.id === 'wazan' ? 'bg-[#ECFDF5]' : 'bg-white'
                            }`}
                          >
                            {row.id === 'wazan' ? 'الميزان (Wazan)' : row.binaAr}
                          </td>
                          {activeShighatColumns.map((col) => (
                            <td
                              key={col.key}
                              className="py-2.5 px-3 text-lg text-[#0F172A] whitespace-nowrap leading-[2.0]"
                            >
                              {row[col.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 2. Editorial Hero Title Band + Framed Wazan Pokok Plaque */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 pb-6 border-b border-[#D6D3CD]">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                  Evaluasi Penguasaan Wazan
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
                  {babMeta.title}
                </h1>
                <p className="text-sm text-[#475569]">
                  {babMeta.subtitle}
                </p>
              </div>
              <aside className="bg-white border border-[#D6D3CD] rounded-xl px-5 py-4 sm:px-7 sm:py-5 flex flex-row md:flex-col items-center justify-between md:justify-center gap-3 shrink-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 rounded shrink-0">
                  Wazan Pokok
                </span>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-3xl sm:text-4xl font-bold text-[#0F172A] leading-[2.1]"
                >
                  {babMeta.wazanAr}
                </div>
              </aside>
            </div>

            {/* 3. Unified 3-Column Scoreboard Card */}
            <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
              <div className="px-4 sm:px-5 py-3 border-b border-[#D6D3CD] bg-[#F4F0EA] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#065F46] shrink-0" />
                  <span className="text-xs sm:text-sm font-semibold text-[#0F172A]">
                    Rekap Nilai Gabungan · {activeScopeLabel} (50% Tulis + 50% Lisan)
                  </span>
                </div>
                {combinedSummary.finalScore !== null ? (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold border ${
                      combinedSummary.passed
                        ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                        : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                    }`}
                  >
                    {combinedSummary.passed ? `Lulus · KKM ${PASSING_SCORE}` : `Belum Lulus · KKM ${PASSING_SCORE}`}
                  </span>
                ) : combinedSummary.tulisCompleted > 0 || combinedSummary.lisanCompleted > 0 ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-white text-[#475569] border border-[#D6D3CD] tabular-nums">
                    Belum Lengkap · KKM {PASSING_SCORE}
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-[#475569] tabular-nums">
                    KKM: {PASSING_SCORE}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 divide-x divide-[#D6D3CD]">
                <div className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#0F172A]">Tulisan</div>
                    <div className="text-[11px] sm:text-xs text-[#475569]">
                      <span className="tabular-nums">{combinedSummary.tulisCompleted}/{combinedSummary.tulisTotal}</span> format
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {combinedSummary.tulisAvg ?? '—'}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3">
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#0F172A]">Lisan</div>
                    <div className="text-[11px] sm:text-xs text-[#475569]">
                      <span className="tabular-nums">{combinedSummary.lisanCompleted}/{combinedSummary.lisanTotal}</span> mode
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {combinedSummary.lisanAvg ?? '—'}
                    </span>
                  </div>
                </div>
                <div
                  className={`p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 ${
                    combinedSummary.finalScore === null
                      ? 'bg-[#FAF8F4]'
                      : combinedSummary.passed
                      ? 'bg-[#ECFDF5]'
                      : 'bg-[#FEF3C7]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-[#065F46]">Nilai Akhir</div>
                    <div className="text-[11px] sm:text-xs text-[#475569]">
                      {combinedSummary.finalScore !== null
                        ? combinedSummary.passed
                          ? 'Memenuhi KKM'
                          : 'Perlu Remedial'
                        : combinedSummary.tulisComplete && !combinedSummary.lisanComplete
                        ? 'Tunggu Lisan'
                        : !combinedSummary.tulisComplete && combinedSummary.lisanComplete
                        ? 'Tunggu Tulis'
                        : combinedSummary.tulisCompleted > 0 || combinedSummary.lisanCompleted > 0
                        ? 'Belum lengkap'
                        : '50% + 50%'}
                    </div>
                  </div>
                  <div className="sm:text-right">
                    <span
                      className={`font-display text-xl sm:text-2xl font-semibold tabular-nums ${
                        combinedSummary.finalScore === null
                          ? 'text-[#475569]'
                          : combinedSummary.passed
                          ? 'text-[#065F46]'
                          : 'text-[#92400E]'
                      }`}
                    >
                      {combinedSummary.finalScore ?? '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Editorial Underline Tab Switcher: Ujian Tulisan vs Ujian Lisan */}
            <div
              role="tablist"
              aria-label={`Pilih Jenis Ujian Reguler 2 ${babMeta.title}`}
              className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-8 border-b border-[#D6D3CD]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={lobbyTab === 'tulis'}
                onClick={() => setLobbyTab('tulis')}
                className={`min-h-[44px] inline-flex items-center gap-2 pb-3 border-b-2 text-sm font-semibold transition-colors -mb-px ${
                  lobbyTab === 'tulis'
                    ? 'border-[#065F46] text-[#065F46]'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>
                  Ujian Tulisan <span className="hidden sm:inline">(4 Format)</span>
                </span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#FAF8F4] border border-[#D6D3CD] text-[#475569] tabular-nums">
                  {combinedSummary.tulisAvg !== null
                    ? combinedSummary.tulisAvg
                    : `${combinedSummary.tulisCompleted}/${combinedSummary.tulisTotal}`}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lobbyTab === 'lisan'}
                onClick={() => setLobbyTab('lisan')}
                className={`min-h-[44px] inline-flex items-center gap-2 pb-3 border-b-2 text-sm font-semibold transition-colors -mb-px ${
                  lobbyTab === 'lisan'
                    ? 'border-[#065F46] text-[#065F46]'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Mic className="w-4 h-4 shrink-0" />
                <span>
                  Ujian Lisan <span className="hidden sm:inline">(3 Mode + Audio)</span>
                </span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#FAF8F4] border border-[#D6D3CD] text-[#475569] tabular-nums">
                  {combinedSummary.lisanAvg !== null
                    ? combinedSummary.lisanAvg
                    : `${combinedSummary.lisanCompleted}/${combinedSummary.lisanTotal}`}
                </span>
              </button>
              {canGradeLisan && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={lobbyTab === 'reports'}
                  onClick={() => setLobbyTab('reports')}
                  className={`min-h-[44px] inline-flex items-center gap-2 pb-3 border-b-2 text-sm font-semibold transition-colors -mb-px ${
                    lobbyTab === 'reports'
                      ? 'border-[#B45309] text-[#92400E]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Flag className="w-4 h-4 shrink-0" />
                  <span>Laporan Soal</span>
                  {openReportCount > 0 && (
                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] tabular-nums">
                      {openReportCount}
                    </span>
                  )}
                </button>
              )}
            </div>
          </>
        )}

        {/* 5. Active Panel: Ujian Tulisan (Stitch 12-Col Split Workspace + Clean Launch Bar) */}
        {!lisanSessionActive && lobbyTab === 'tulis' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column (7 cols): 1. Pilih Cakupan Bina' */}
              <div className="lg:col-span-7 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0F172A]">1. Pilih Cakupan Bina&apos;</h3>
                  <span className="text-xs font-medium text-[#475569]">Pilih 1 cakupan</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {babMeta.binaIds.map((binaKey) => {
                    const active = scope === binaKey;
                    const title = babMeta.binaLabels[binaKey] ?? binaKey;
                    const verbs = babMeta.binaVerbsAr[binaKey] ?? '';
                    return (
                      <button
                        key={binaKey}
                        type="button"
                        onClick={() => setScope(binaKey)}
                        className={`rounded-xl p-4 text-left transition-colors ${
                          active
                            ? 'border-2 border-[#065F46] bg-[#ECFDF5]'
                            : 'border border-[#D6D3CD] bg-white hover:border-[#065F46]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-sm font-semibold text-[#0F172A]">{title}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-[#FAF8F4] border border-[#D6D3CD] text-[#475569] tabular-nums">
                              {scopeCountPerBina} Soal
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-[#065F46]" />}
                          </div>
                        </div>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg sm:text-xl text-[#0F172A] text-right leading-[2.0]"
                        >
                          {verbs}
                        </div>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setScope('all')}
                    className={`sm:col-span-2 rounded-xl p-4 text-left flex items-center justify-between gap-4 transition-colors ${
                      scope === 'all'
                        ? 'border-2 border-[#065F46] bg-[#ECFDF5]'
                        : 'border border-[#D6D3CD] bg-white hover:border-[#065F46]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {babMeta.allScopeTitle}
                        </span>
                        <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-[#FAF8F4] border border-[#D6D3CD] text-[#475569] tabular-nums">
                          {scopeCountPerBina} Soal
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-1">
                        {babMeta.allScopeSubtitle}
                      </p>
                    </div>
                    {scope === 'all' && <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0" />}
                  </button>
                </div>
              </div>

              {/* Right Column (5 cols): 2. Pilih Format Soal */}
              <div className="lg:col-span-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#0F172A]">2. Pilih Format Soal</h3>
                  <span className="text-xs font-medium text-[#475569]">4 format tersedia</span>
                </div>
                <div className="space-y-2.5">
                  {(
                    [
                      { id: 'mcq', title: 'Pilihan Ganda', count: formatCounts.mcq },
                      { id: 'assemble', title: 'Rakit Kata', count: formatCounts.assemble },
                      { id: 'matching', title: "Cocokkan Bina'", count: formatCounts.matching },
                      { id: 'tap_word', title: 'Ketuk Kata', count: formatCounts.tap_word },
                    ] as const
                  ).map((item) => {
                    const active = formatFilter === item.id;
                    const savedFmt = tulisScores[makeReguler2ScoreKey(babId, scope, item.id)];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFormatFilter(item.id)}
                        className={`w-full min-h-[56px] rounded-xl px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                          active
                            ? 'border-2 border-[#065F46] bg-[#ECFDF5]'
                            : 'border border-[#D6D3CD] bg-white hover:border-[#065F46]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              active
                                ? 'border-[#065F46] bg-[#065F46] text-white'
                                : 'border-[#D6D3CD] bg-white'
                            }`}
                          >
                            {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-[#0F172A]">{item.title}</div>
                            <div className="text-xs text-[#475569] tabular-nums">
                              {item.count} Soal{savedFmt ? ` · Skor ${savedFmt.score}` : ''}
                            </div>
                          </div>
                        </div>
                        {savedFmt ? (
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                              savedFmt.score >= PASSING_SCORE
                                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                            }`}
                          >
                            {savedFmt.score >= PASSING_SCORE ? 'Selesai' : 'Ulangi'}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] text-xs font-semibold">
                            Belum
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Deskripsi Format Terpilih */}
                <div className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] p-3.5 space-y-1">
                  <div className="text-xs font-semibold text-[#475569]">Deskripsi Format Terpilih</div>
                  <p className="text-xs text-[#0F172A] leading-relaxed">
                    {REGULER2_EXAM_FORMAT_META[formatFilter].description}
                  </p>
                </div>
              </div>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
              >
                {apiError}
              </div>
            )}

            {!examOpen && actorRole === 'student' && (
              <div className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs font-medium text-[#92400E]">
                <Lock className="w-4 h-4 text-[#92400E] shrink-0" />
                <span>Akses {babMeta.title} Reguler 2 sedang ditutup oleh pengajar.</span>
              </div>
            )}

            {/* 6. Clean Bottom Launch Bar */}
            <div className="bg-white border border-[#D6D3CD] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums">
                <span className="font-semibold text-[#0F172A]">Paket terpilih:</span>
                <span>{REGULER2_QUESTIONS_PER_FORMAT} Soal</span>
                <span aria-hidden="true">·</span>
                <span>Waktu {Math.round(REGULER2_TULIS_DURATION_SEC / 60)} menit</span>
                <span aria-hidden="true">·</span>
                <span>KKM {PASSING_SCORE}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#065F46]">Nilai terverifikasi server</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {tulisScores[makeReguler2ScoreKey(babId, scope, formatFilter)] && (
                  <button
                    type="button"
                    onClick={() => void handleViewTulisReview()}
                    disabled={isLoadingReview}
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-50 text-[#065F46] px-4 py-2.5 text-sm font-semibold transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>{isLoadingReview ? 'Memuat Kunci...' : 'Lihat Kunci Jawaban'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleStartExam()}
                  disabled={isStarting || (!examOpen && actorRole === 'student')}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white px-5 py-2.5 text-sm font-semibold transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>
                    {isStarting
                      ? 'Menyiapkan Soal...'
                      : `Mulai Ujian Tulisan ${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Ujian Lisan (atau saat sesi lisan sedang aktif) */}
        {(lobbyTab === 'lisan' || lisanSessionActive) && (
          <Reguler2LisanView
            babId={babId}
            canGradeLisan={canGradeLisan}
            embedded
            onSessionChange={setLisanSessionActive}
          />
        )}

        {/* Tab Laporan Masalah Soal (Khusus Superadmin & Admin Shorof) */}
        {!lisanSessionActive && canGradeLisan && lobbyTab === 'reports' && (
          <Reguler2AdminReportsPanel onOpenCountChange={setOpenReportCount} />
        )}
      </div>
    );
  }

  // =========================================================================
  // RENDER: RESULT & PEMBAHASAN SCREEN
  // =========================================================================
  if (phase === 'result' && gradedResult) {
    const records: GradedReguler2Record[] = gradedResult.records || [];
    const total = gradedResult.total;
    const correctCount = gradedResult.correctCount;
    const score = gradedResult.score;
    const passed = gradedResult.passed;

    const breakdownByFormat = (['mcq', 'assemble', 'matching', 'tap_word'] as Reguler2ExamFormat[])
      .map((fmt) => {
        const subset = records.filter((r) => r.format === fmt);
        if (subset.length === 0) return null;
        return {
          format: fmt,
          label: REGULER2_EXAM_FORMAT_META[fmt].label,
          correct: subset.filter((r) => r.isCorrect).length,
          total: subset.length,
        };
      })
      .filter(Boolean) as {
      format: Reguler2ExamFormat;
      label: string;
      correct: number;
      total: number;
    }[];

    return (
      <div className="space-y-6">
        <div className="bg-white border border-[#D6D3CD] rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded">
                <Award className="w-3.5 h-3.5" />
                <span>Hasil {babMeta.title} Reguler 2 ·</span>
                <span dir="rtl" lang="ar" className="font-arabic text-sm font-bold leading-[2.0]">
                  ({babMeta.wazanAr})
                </span>
              </div>
              <h1 className="font-display text-2xl font-semibold text-[#0F172A]">
                {passed ? 'Lulus Standar KKM!' : 'Perlu Latihan Lagi'}
              </h1>
              <p className="text-xs text-[#475569]">
                Benar <span className="tabular-nums">{correctCount}</span> dari{' '}
                <span className="tabular-nums">{total}</span> soal · KKM{' '}
                <span className="tabular-nums">{PASSING_SCORE}</span> · Tersimpan di server pukul{' '}
                <span className="tabular-nums">{gradedResult.updatedAt}</span>
                {gradedResult.timedOut ? ' · Waktu habis (auto-kirim)' : ''}
              </p>
              <div className="inline-flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#065F46] text-white font-mono font-semibold">
                  <ShieldCheck className="w-3 h-3 text-[#A7F3D0]" />
                  Kode Verifikasi: {gradedResult.verificationCode}
                </span>
                {actorId && (
                  <span className="px-2 py-0.5 rounded bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569] font-semibold">
                    Akun: {actorId}
                  </span>
                )}
              </div>
            </div>

            <div
              className={`rounded-xl border px-6 py-4 text-center ${
                passed
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide">
                Skor Akhir
              </div>
              <div className="font-display text-3xl font-semibold tabular-nums">{score}</div>
            </div>
          </div>

          {/* Breakdown per format + Ujian Lisan + Nilai Akhir Gabungan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {breakdownByFormat.map((item) => (
              <div
                key={item.format}
                className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                  {getFormatIcon(item.format)}
                  <span>{item.label} (Sesi Ini)</span>
                </div>
                <div className="mt-1.5 font-display text-lg font-semibold text-[#0F172A] tabular-nums">
                  {item.correct} / {item.total} ({item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0})
                </div>
              </div>
            ))}
            <div className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] p-3.5">
              <div className="text-xs font-semibold text-[#475569]">
                Ujian Lisan ({activeScopeLabel})
              </div>
              <div className="mt-1.5 font-display text-lg font-semibold text-[#0F172A] tabular-nums">
                {combinedSummary.lisanAvg !== null
                  ? `${combinedSummary.lisanAvg} (${combinedSummary.lisanCompleted}/${combinedSummary.lisanTotal} mode)`
                  : 'Belum dinilai'}
              </div>
            </div>
            <div
              className={`rounded-lg border p-3.5 ${
                combinedSummary.finalScore === null
                  ? 'border-[#D6D3CD] bg-[#FAF8F4] text-[#0F172A]'
                  : combinedSummary.passed
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                  : 'border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <div className="text-xs font-semibold">
                Nilai Akhir ({activeScopeLabel})
              </div>
              <div className="mt-1.5 font-display text-lg font-semibold tabular-nums">
                {combinedSummary.finalScore ?? '—'}{' '}
                <span className="font-sans text-xs font-semibold">
                  {combinedSummary.hasBothComponents
                    ? '(50% Tulis + 50% Lisan)'
                    : combinedSummary.tulisComplete && !combinedSummary.lisanComplete
                    ? '(Menunggu Ujian Lisan)'
                    : !combinedSummary.tulisComplete && combinedSummary.lisanComplete
                    ? `(Menunggu Tulis ${combinedSummary.tulisCompleted}/${combinedSummary.tulisTotal})`
                    : `(Tulis ${combinedSummary.tulisCompleted}/${combinedSummary.tulisTotal} · Lisan ${combinedSummary.lisanCompleted}/${combinedSummary.lisanTotal})`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#D6D3CD]">
            {(actorRole === 'admin' || actorId.startsWith('demo-')) && (
              <button
                type="button"
                onClick={() => void handleStartExam()}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi Paket Ini
              </button>
            )}
            <button
              type="button"
              onClick={handleExitToLobby}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] text-[#0F172A] px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Pilihan Paket {babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
            </button>
          </div>
        </div>

        {/* Full Pembahasan */}
        <div className="space-y-3">
          <h2 className="font-display text-base font-semibold text-[#0F172A]">
            Pembahasan &amp; Kunci Jawaban (<span className="tabular-nums">{records.length}</span> Soal)
          </h2>
          {records.map((rec, idx) => (
            <div
              key={rec.questionId}
              className={`rounded-xl border border-l-4 p-4 space-y-2 bg-white ${
                rec.isCorrect
                  ? 'border-[#A7F3D0] border-l-[#065F46]'
                  : 'border-[#FECACA] border-l-[#991B1B]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#0F172A] tabular-nums">Soal {idx + 1}</span>
                  <span className="px-2 py-0.5 rounded bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569] font-semibold">
                    {REGULER2_EXAM_FORMAT_META[rec.format].shortLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] font-medium">
                    {rec.binaBadge}
                  </span>
                </div>
                {rec.isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#065F46]">
                    <CheckCircle2 className="w-4 h-4" />
                    Benar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#991B1B]">
                    <XCircle className="w-4 h-4" />
                    Kurang Tepat
                  </span>
                )}
              </div>
              <p
                dir="auto"
                className={`text-sm font-medium text-[#0F172A] ${
                  HAS_ARABIC_RE.test(rec.prompt) ? 'leading-[1.9]' : 'leading-relaxed'
                }`}
              >
                {renderArabicAwareText(rec.prompt)}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] px-3 py-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[#475569] shrink-0">Jawaban Anda:</span>
                  <span className="font-semibold text-[#0F172A]">
                    {renderArabicAwareText(rec.userAnswerSummary)}
                  </span>
                </div>
                <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[#065F46] shrink-0">Kunci Jawaban:</span>
                  <span className="font-semibold text-[#0F172A]">
                    {renderArabicAwareText(rec.correctAnswerSummary)}
                  </span>
                </div>
              </div>
              <p
                dir="auto"
                className={`text-xs text-[#475569] pt-1 ${
                  HAS_ARABIC_RE.test(rec.explanation) ? 'leading-[1.9]' : 'leading-relaxed'
                }`}
              >
                {renderArabicAwareText(rec.explanation)}
              </p>
              <div className="pt-2 border-t border-[#E7E4DE] flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setReportTarget({
                      babId,
                      kind: 'tulis',
                      scope,
                      modeOrFormat: rec.format,
                      questionId: rec.questionId,
                      questionLabel: `Soal ${idx + 1}: ${rec.prompt}`,
                      scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${rec.binaBadge}`,
                      modeLabel: REGULER2_EXAM_FORMAT_META[rec.format].label,
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] hover:border-[#B45309] hover:bg-[#FEF3C7] text-xs font-semibold text-[#475569] hover:text-[#92400E] transition-colors"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Laporkan Masalah
                </button>
              </div>
            </div>
          ))}
        </div>
        <Reguler2ReportIssueModal target={reportTarget} onClose={() => setReportTarget(null)} />
      </div>
    );
  }

  // =========================================================================
  // RENDER: ACTIVE EXAM RUNNER
  // =========================================================================
  if (!currentQuestion) return null;

  const progressPercent = Math.round((answeredCount / Math.max(1, activeQuestions.length)) * 100);
  const isLastQuestion = currentIndex + 1 >= activeQuestions.length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Runner Header — Sticky selaras tinggi header App.tsx */}
      <div
        className={`sticky z-20 ${
          canGradeLisan ? 'top-[56px] sm:top-[60px] lg:top-[104px]' : 'top-[56px] sm:top-[60px]'
        } bg-white/95 backdrop-blur border border-[#D6D3CD] rounded-xl p-3.5 sm:p-4 space-y-3`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleExitToLobby}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#F4F0EA] font-semibold text-[#0F172A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#065F46]" />
              Keluar
            </button>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#065F46] text-white font-semibold">
              {getFormatIcon(currentQuestion.format)}
              {REGULER2_EXAM_FORMAT_META[currentQuestion.format].label}
            </span>
            <span className="px-2.5 py-1 rounded bg-[#F4F0EA] text-[#0F172A] border border-[#D6D3CD] font-semibold">
              {currentQuestion.binaBadge}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-sm font-semibold tabular-nums ${
              secondsLeft <= 60
                ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] animate-pulse'
                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatCountdown(secondsLeft)}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs tabular-nums">
            <span className="font-semibold text-[#0F172A]">
              Soal {currentIndex + 1} / {activeQuestions.length}
            </span>
            <span className="text-[#475569]">
              {answeredCount}/{activeQuestions.length} terjawab ({progressPercent}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#F4F0EA] border border-[#E7E4DE] overflow-hidden">
            <div
              className="h-full bg-[#065F46] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Question Navigator 1..5 */}
          <div
            role="navigation"
            aria-label="Navigator nomor soal"
            className="flex flex-wrap items-center gap-1.5 pt-0.5"
          >
            {activeQuestions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isDone = isAnswerComplete(q, liveAnswersMap[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={isSubmitting || timedOutLock}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Soal ${idx + 1}${isDone ? ' (sudah dijawab)' : ' (belum dijawab)'}`}
                  onClick={() => handleNavigateQuestion(idx)}
                  className={`min-h-[40px] min-w-[40px] px-2.5 py-1 rounded-lg border text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-60 ${
                    isCurrent
                      ? 'bg-[#065F46] text-white border-[#065F46]'
                      : isDone
                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:border-[#065F46]'
                      : 'bg-white text-[#475569] border-[#D6D3CD] hover:border-[#065F46] hover:text-[#0F172A]'
                  }`}
                >
                  <span>{idx + 1}</span>
                  {isDone && !isCurrent && <Check className="w-3 h-3" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Focused Question Card */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 sm:px-6 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0]">
              Soal {currentIndex + 1}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 rounded">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>{renderArabicAwareText(currentQuestion.shighatTag)}</span>
            </span>
          </div>
          <span className="text-xs font-medium text-[#475569]">
            {currentQuestion.halaman} · {currentQuestion.binaBadge}
          </span>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          <h3
            dir="auto"
            className={`text-base sm:text-lg font-semibold text-[#0F172A] ${
              HAS_ARABIC_RE.test(currentQuestion.prompt) ? 'leading-[1.9]' : 'leading-relaxed'
            }`}
          >
            {renderArabicAwareText(
              currentQuestion.prompt,
              'font-arabic text-xl sm:text-2xl leading-[2.0] inline-block px-0.5'
            )}
          </h3>

        {/* FORMAT 1: PILIHAN GANDA */}
        {currentQuestion.format === 'mcq' && (
          <div className="space-y-4">
            {currentQuestion.arabicCue && (
              <div
                dir="rtl"
                lang="ar"
                className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] px-6 py-5 text-center font-arabic text-3xl font-bold leading-[2.1] text-[#0F172A]"
              >
                {currentQuestion.arabicCue}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(currentQuestion as ClientReguler2McqQuestion).options.map((opt) => {
                const isSelected = selectedMcqId === opt.id;
                const stateClass = isSelected
                  ? 'border-[#065F46] bg-[#ECFDF5] ring-2 ring-[#065F46]/20'
                  : 'border-[#D6D3CD] bg-white hover:border-[#065F46] hover:bg-[#FAF8F4]';

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isSubmitting || timedOutLock}
                    onClick={() => setSelectedMcqId(opt.id)}
                    className={`min-h-[56px] rounded-lg border p-4 transition-all ${
                      opt.labelAr && !opt.labelText ? 'text-center' : 'text-left'
                    } ${stateClass}`}
                  >
                    {opt.labelAr && (
                      <div
                        dir="rtl"
                        lang="ar"
                        className={`font-arabic text-2xl font-bold text-[#0F172A] leading-[2.0] ${
                          opt.labelText ? 'mb-1' : ''
                        }`}
                      >
                        {opt.labelAr}
                      </div>
                    )}
                    {opt.labelText && (
                      <div className="text-xs sm:text-sm font-medium text-[#475569] leading-relaxed">
                        {opt.labelText}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* FORMAT 2: RAKIT KATA */}
        {currentQuestion.format === 'assemble' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] px-4 py-3">
              <div className="text-center">
                <div className="text-[11px] text-[#475569]">Asal Fi&apos;il</div>
                <div dir="rtl" lang="ar" className="font-arabic text-xl font-bold leading-[2.0] text-[#0F172A]">
                  {currentQuestion.rootCue}
                </div>
              </div>
              <span className="text-[#D6D3CD]" aria-hidden="true">|</span>
              <div className="text-center">
                <div className="text-[11px] text-[#475569]">Wazan Target</div>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-xl font-bold leading-[2.0] text-[#065F46]"
                >
                  {currentQuestion.wazanCue}
                </div>
              </div>
            </div>

            {/* Assembly Tray */}
            <div className="rounded-xl border-2 border-dashed border-[#D6D3CD] bg-[#FAF8F4] px-4 py-5 min-h-[96px] flex flex-col items-center justify-center gap-3">
              {selectedTileIndices.length === 0 ? (
                <span className="text-xs text-[#475569] text-center">
                  Ketuk potongan huruf di bawah secara berurutan untuk merakit kata...
                </span>
              ) : (
                <>
                  <div
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-3xl font-bold text-[#0F172A] leading-[2.1]"
                  >
                    {currentQuestion.joinWithSpace
                      ? selectedTileIndices
                          .map((idx) => currentQuestion.availableTiles[idx])
                          .join(' ')
                      : selectedTileIndices
                          .map((idx) => currentQuestion.availableTiles[idx])
                          .join('')}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2" dir="rtl" lang="ar">
                    {selectedTileIndices.map((tileIdx, pos) => (
                      <button
                        key={`${tileIdx}-${pos}`}
                        type="button"
                        lang="ar"
                        disabled={isSubmitting || timedOutLock}
                        onClick={() =>
                          setSelectedTileIndices((prev) => prev.filter((_, i) => i !== pos))
                        }
                        className="min-h-[44px] min-w-[48px] px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] font-arabic text-xl font-bold leading-[2.0] text-[#065F46] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#991B1B] transition-colors"
                        title="Klik untuk melepas potongan ini"
                      >
                        {(currentQuestion as ClientReguler2AssembleQuestion).availableTiles[tileIdx]}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Tile Bank */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Potongan tersedia (ada pengecoh):</span>
                {selectedTileIndices.length > 0 && !isSubmitting && !timedOutLock && (
                  <button
                    type="button"
                    onClick={() => setSelectedTileIndices([])}
                    className="min-h-[40px] px-3 rounded-lg font-semibold text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                  >
                    Reset Susunan
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5" dir="rtl" lang="ar">
                {(currentQuestion as ClientReguler2AssembleQuestion).availableTiles.map((tile, idx) => {
                  const used = selectedTileIndices.includes(idx);
                  return (
                    <button
                      key={`${tile}-${idx}`}
                      type="button"
                      lang="ar"
                      disabled={used || isSubmitting || timedOutLock}
                      onClick={() => setSelectedTileIndices((prev) => [...prev, idx])}
                      className={`min-h-[48px] min-w-[64px] px-4 py-2 rounded-lg border font-arabic text-2xl font-bold leading-[2.0] transition-all ${
                        used
                          ? 'border-[#E7E4DE] bg-[#F4F0EA] text-[#475569] cursor-not-allowed'
                          : 'border-[#D6D3CD] bg-white text-[#0F172A] hover:border-[#065F46] hover:bg-[#ECFDF5]'
                      }`}
                    >
                      {tile}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* FORMAT 3: MATCHING BINA' / SHIGHAT */}
        {currentQuestion.format === 'matching' && (() => {
          const matQ = currentQuestion as ClientReguler2MatchingQuestion;
          const activeLeftItem = selectedLeftPairId
            ? matQ.leftItems.find((p) => p.id === selectedLeftPairId)
            : null;
          return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
              <span>
                Ketuk 1 kata Arab di kiri, lalu ketuk pasangannya di kanan ({Object.keys(matchedPairs).length}/
                {matQ.leftItems.length} terpasang).
              </span>
              {Object.keys(matchedPairs).length > 0 && !isSubmitting && !timedOutLock && (
                <button
                  type="button"
                  onClick={() => {
                    setMatchedPairs({});
                    setSelectedLeftPairId(null);
                  }}
                  className="min-h-[40px] px-3 rounded-lg font-semibold text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                >
                  Reset Pasangan
                </button>
              )}
            </div>

            {activeLeftItem && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs text-[#065F46]">
                <span>Pilih pasangan di kolom kanan untuk:</span>
                <span dir="rtl" lang="ar" className="font-arabic text-xl font-bold leading-[2.0] text-[#065F46]">
                  {activeLeftItem.leftAr}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              {/* Left Column (Arabic Words) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#475569] px-1">Kata Arab</div>
                {matQ.leftItems.map((pair, idx) => {
                  const assignedRightKey = matchedPairs[pair.id];
                  const isActiveLeft = selectedLeftPairId === pair.id;
                  const color = PAIR_COLORS[idx % PAIR_COLORS.length];

                  let cls = 'border-[#D6D3CD] bg-white hover:border-[#065F46]';
                  if (isActiveLeft) {
                    cls = 'border-[#0F172A] bg-[#0F172A] text-white ring-2 ring-[#0F172A]/20';
                  } else if (assignedRightKey) {
                    cls = color.chip;
                  }

                  return (
                    <button
                      key={pair.id}
                      type="button"
                      disabled={isSubmitting || timedOutLock}
                      onClick={() => {
                        if (assignedRightKey) {
                          setMatchedPairs((prev) => {
                            const next = { ...prev };
                            delete next[pair.id];
                            return next;
                          });
                          setSelectedLeftPairId(pair.id);
                        } else {
                          setSelectedLeftPairId(isActiveLeft ? null : pair.id);
                        }
                      }}
                      className={`w-full min-h-[52px] flex items-center justify-between gap-1.5 sm:gap-3 rounded-lg border px-2.5 sm:px-4 py-2 transition-all ${cls}`}
                    >
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${
                          isActiveLeft
                            ? 'bg-white text-[#0F172A]'
                            : assignedRightKey
                            ? color.badge
                            : 'bg-[#F4F0EA] text-[#475569]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl sm:text-2xl font-bold leading-[2.0] flex-1 text-right"
                      >
                        {pair.leftAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Right Column (Shighat / Bina' Labels — opaque keys) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#475569] px-1">Pasangan Bina&apos; / Shighat</div>
                {matQ.rightItems.map((rightItem) => {
                  const linkedLeftEntry = Object.entries(matchedPairs).find(
                    ([, rKey]) => rKey === rightItem.rightKey
                  );
                  const linkedLeftId = linkedLeftEntry?.[0];
                  const linkedLeftIdx = linkedLeftId
                    ? matQ.leftItems.findIndex((p) => p.id === linkedLeftId)
                    : -1;
                  const color =
                    linkedLeftIdx >= 0
                      ? PAIR_COLORS[linkedLeftIdx % PAIR_COLORS.length]
                      : null;

                  let cls = 'border-[#D6D3CD] bg-white hover:border-[#065F46]';
                  if (color) {
                    cls = color.chip;
                  } else if (selectedLeftPairId) {
                    cls = 'border-[#065F46] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5]';
                  }

                  return (
                    <button
                      key={rightItem.rightKey}
                      type="button"
                      disabled={isSubmitting || timedOutLock}
                      onClick={() => {
                        if (!selectedLeftPairId) return;
                        setMatchedPairs((prev) => {
                          const next = { ...prev };
                          Object.keys(next).forEach((k) => {
                            if (next[k] === rightItem.rightKey) delete next[k];
                          });
                          next[selectedLeftPairId] = rightItem.rightKey;
                          return next;
                        });
                        setSelectedLeftPairId(null);
                      }}
                      className={`w-full min-h-[52px] flex items-center justify-between gap-1.5 sm:gap-3 rounded-lg border px-2.5 sm:px-4 py-2.5 text-left transition-all ${cls}`}
                    >
                      {HAS_ARABIC_RE.test(rightItem.rightLabel) &&
                      !HAS_LATIN_RE.test(rightItem.rightLabel) ? (
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-base sm:text-lg font-bold text-[#0F172A] leading-[2.0] flex-1 text-right"
                        >
                          {rightItem.rightLabel}
                        </span>
                      ) : HAS_ARABIC_RE.test(rightItem.rightLabel) ? (
                        <span
                          dir="auto"
                          className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-[1.9] flex-1"
                        >
                          {renderArabicAwareText(rightItem.rightLabel)}
                        </span>
                      ) : (
                        <span className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-relaxed flex-1">
                          {rightItem.rightLabel}
                        </span>
                      )}
                      {linkedLeftIdx >= 0 && color && (
                        <span
                          className={`w-5 h-5 sm:w-6 sm:h-6 rounded text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums ${color.badge}`}
                        >
                          {linkedLeftIdx + 1}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          );
        })()}

        {/* FORMAT 4: TAP-THE-WORD */}
        {currentQuestion.format === 'tap_word' && (
          <div className="space-y-4">
            <div
              dir="rtl"
              lang="ar"
              className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] p-5 flex flex-wrap items-center justify-center gap-3"
            >
              {(currentQuestion as ClientReguler2TapWordQuestion).tokens.map((token, idx) => {
                const isSelected = selectedTapIndex === idx;
                const cls = isSelected
                  ? 'border-[#065F46] bg-[#065F46] text-white shadow-sm'
                  : 'border-[#D6D3CD] bg-white text-[#0F172A] hover:border-[#065F46] hover:bg-[#ECFDF5]';

                return (
                  <button
                    key={`${token}-${idx}`}
                    type="button"
                    lang="ar"
                    disabled={isSubmitting || timedOutLock}
                    onClick={() => setSelectedTapIndex(idx)}
                    className={`min-h-[48px] px-4 py-2 rounded-lg border font-arabic text-2xl sm:text-3xl font-bold leading-[2.0] transition-all ${cls}`}
                  >
                    {token}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {(apiError || pendingRetrySubmit) && (
          <div
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="font-semibold">
                {timedOutLock
                  ? 'Waktu habis, namun pengiriman jawaban gagal.'
                  : 'Pengiriman jawaban terganggu.'}
              </div>
              <p className="leading-relaxed">
                {apiError ||
                  'Jawaban Anda tetap aman tersimpan. Tekan tombol Kirim Ulang Jawaban saat koneksi kembali stabil.'}
              </p>
            </div>
            {pendingRetrySubmit && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRetrySubmit}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
                {isSubmitting ? 'Mengirim Ulang...' : 'Kirim Ulang Jawaban'}
              </button>
            )}
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pt-4 border-t border-[#E7E4DE]">
          <button
            type="button"
            onClick={() =>
              setReportTarget({
                babId,
                kind: 'tulis',
                scope,
                modeOrFormat: currentQuestion.format,
                questionId: currentQuestion.id,
                questionLabel: `Soal ${currentIndex + 1}: ${currentQuestion.prompt}`,
                scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${currentQuestion.binaBadge}`,
                modeLabel: REGULER2_EXAM_FORMAT_META[currentQuestion.format].label,
              })
            }
            className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] hover:border-[#B45309] hover:bg-[#FEF3C7] text-[#475569] hover:text-[#92400E] px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>Laporkan Masalah</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:justify-end">
            {!pendingRetrySubmit && !timedOutLock && currentIndex > 0 && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleNavigateQuestion(currentIndex - 1)}
                className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] disabled:opacity-50 text-[#0F172A] px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
            )}

            {pendingRetrySubmit || timedOutLock ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRetrySubmit}
                className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isSubmitting ? 'animate-spin' : ''}`} />
                <span>{isSubmitting ? 'Mengirim ke Server...' : 'Kirim Ulang Jawaban'}</span>
              </button>
            ) : isLastQuestion ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleRequestSubmitModal}
                className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Menilai di Server...' : 'Kirim Jawaban & Lihat Nilai'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleNavigateQuestion(currentIndex + 1)}
                className="min-h-[44px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>Soal Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Modal Konfirmasi Kirim Final (Kitab-Cetak) */}
      {showSubmitConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-submit-confirm-title"
          onClick={() => {
            if (!isSubmitting) setShowSubmitConfirmModal(false);
          }}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white border border-[#D6D3CD] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-10 h-10 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h2
                    id="r2-submit-confirm-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
                  >
                    Kirim Jawaban Ujian Sekarang?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Anda telah menjawab{' '}
                    <strong className="text-[#0F172A] tabular-nums">
                      {answeredCount} dari {activeQuestions.length} soal
                    </strong>
                    .
                  </p>
                  {unansweredIndices.length > 0 && (
                    <div className="rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-3 py-2 text-xs text-[#92400E] leading-relaxed">
                      <strong>Perhatian:</strong> Soal nomor{' '}
                      <span className="font-semibold tabular-nums">
                        {unansweredIndices.join(', ')}
                      </span>{' '}
                      belum dijawab lengkap. Anda masih bisa kembali memeriksanya.
                    </div>
                  )}
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Ujian tulisan ini memiliki{' '}
                    <strong className="text-[#92400E]">batas 1× percobaan</strong>. Setelah dikirim
                    ke server, jawaban langsung dinilai dan tidak dapat diubah kembali.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#E7E4DE]">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowSubmitConfirmModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors"
                >
                  Batal, Periksa Lagi
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmFinalSubmit}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Mengirim...' : 'Ya, Kirim Jawaban'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Keluar Ujian (Kitab-Cetak, pengganti dialog bawaan browser) */}
      {showExitConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="r2-exit-confirm-title"
          onClick={() => setShowExitConfirmModal(false)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white border border-[#D6D3CD] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-10 h-10 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h2
                    id="r2-exit-confirm-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
                  >
                    Keluar dari Sesi Ujian?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Keluar sekarang akan membatalkan sesi ujian ini dan menghapus draf jawaban Anda
                    tanpa mengirimkannya ke server. Yakin ingin keluar?
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#E7E4DE]">
                <button
                  type="button"
                  onClick={() => setShowExitConfirmModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors"
                >
                  Batal, Tetap di Ujian
                </button>
                <button
                  type="button"
                  onClick={confirmExitToLobby}
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Ya, Keluar Sesi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Reguler2ReportIssueModal target={reportTarget} onClose={() => setReportTarget(null)} />
    </div>
  );
};
