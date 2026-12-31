import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Database,
  Download,
  ExternalLink,
  Flag,
  Flame,
  Loader2,
  Lock,
  Mic,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PASSING_SCORE } from '../data/students';
import {
  ALL_REGULER2_BAB1_KOREKSI_TASHRIF,
  ALL_REGULER2_BAB1_SAMBUNG_SUARA,
  REGULER2_BAB1_ENTRIES,
  REGULER2_BAB1_WAZAN,
  REGULER2_SHIGHAT_COLUMNS,
  getReguler2LisanBankSizes,
  sampleFlashcardsForFilter,
  sampleKoreksiForFilter,
  sampleSambungForFilter,
  type FlashcardItem,
  type KoreksiTashrifItem,
  type Reguler2BinaId,
  type SambungSuaraItem,
} from '../data/reguler2LisanData';
import {
  ALL_REGULER2_BAB2_KOREKSI_TASHRIF,
  ALL_REGULER2_BAB2_SAMBUNG_SUARA,
  REGULER2_BAB2_BINA_ORDER,
  REGULER2_BAB2_ENTRIES,
  REGULER2_BAB2_WAZAN,
  getReguler2Bab2LisanBankSizes,
  sampleBab2FlashcardsForFilter,
  sampleBab2KoreksiForFilter,
  sampleBab2SambungForFilter,
} from '../data/reguler2Bab2LisanData';
import {
  REGULER2_BAB_META,
  makeReguler2ScoreKey,
  type Reguler2Bab2BinaId,
  type Reguler2BabId,
} from '../data/reguler2ExamMeta';
import {
  clearLegacyLocalReguler2Scores,
  deleteReguler2LisanRecordingFromServer,
  deleteReguler2LisanScoreFromServer,
  fetchAdminLisanRecordings,
  fetchReguler2ScoresFromServer,
  getLisanRecordingAudioUrl,
  gradeReguler2LisanWithAi,
  saveReguler2LisanRecordingToServer,
  saveReguler2LisanScoreToServer,
  type AdminLisanRecordingItem,
  type GradeLisanAiResponse,
  type LisanMode,
  type LisanScoreEntry,
  type LisanScoreMap,
  type Reguler2ReportTarget,
} from '../utils/reguler2Scores';
import { Reguler2ReportIssueModal } from './Reguler2ReportIssueModal';

type LisanBinaScope = Reguler2BinaId | 'all';

interface RecordedAudioItem {
  url: string;
  isBlobUrl?: boolean;
  blob?: Blob;
  mimeType?: string;
  ext: string;
  durationSec: number;
  fileName: string;
  label: string;
  recordedAt: string;
  gradingPrompt?: string;
  uploadStatus?: 'pending' | 'uploading' | 'saved' | 'error';
  uploadError?: string;
}

const MODE_LABEL_MAP: Record<LisanMode, string> = {
  flashcard: 'Flashcard Kilat',
  sambung: 'Sambung Suara',
  gundul: 'Koreksi Tashrif',
};

const MODE_META: Record<
  LisanMode,
  { label: string; countLabel: string; description: string }
> = {
  flashcard: {
    label: 'Flashcard Kilat',
    countLabel: '5 Soal',
    description:
      '5 kartu berganti otomatis dengan bunyi ting! Uji kecepatan menyebut shighat Tashrif Istilahi.',
  },
  sambung: {
    label: 'Sambung Suara',
    countLabel: '5 Soal',
    description:
      '5 soal lisan: dengarkan bacaan awal dari suara AI (berhenti bervariasi), lalu setelah bunyi BEEP sambung sisa shighat sampai selesai.',
  },
  gundul: {
    label: 'Koreksi Tashrif',
    countLabel: '5 Soal',
    description:
      '5 kalimat Arab sehari-hari yang mengandung 1–2 kesalahan tashrif (audio diulang 3×). Siapkan kertas/catatan untuk menandai kata yang salah, lalu ucapkan pembetulannya.',
  },
};

const BINA_SCOPE_META: Record<
  LisanBinaScope,
  { title: string; verbs: string; subtitle: string }
> = {
  shahih: {
    title: "Fi'il Shahih",
    verbs: 'نَصَرَ · قَتَلَ · رَزَقَ · كَتَبَ · دَخَلَ · خَرَجَ · دَرَسَ',
    subtitle: 'Shahih (Salim)',
  },
  mudhaaf: {
    title: "Fi'il Mudha'af",
    verbs: 'مَدَّ · رَدَّ · دَقَّ · تَبَّ · دَلَّ · مَرَّ · خَطَّ',
    subtitle: "Mudha'af",
  },
  ajwaf_wawi: {
    title: 'Ajwaf Wawi',
    verbs: 'صَانَ · قَالَ · صَامَ · تَابَ · زَارَ · عَادَ · دَامَ',
    subtitle: 'Ajwaf Wawi',
  },
  naqish_wawi: {
    title: 'Naqish Wawi',
    verbs: 'غَزَا · دَعَا · تَلَا · رَجَا · بَدَا · عَلَا · نَجَا',
    subtitle: 'Naqish Wawi',
  },
  mitsal: {
    title: "Fi'il Mitsal",
    verbs: 'وَحَّدَ · وَكَّلَ · يَسَّرَ · وَرَّثَ',
    subtitle: 'Mitsal',
  },
  ajwaf: {
    title: "Fi'il Ajwaf",
    verbs: 'حَوَّلَ · زَوَّرَ · جَوَّزَ · طَوَّلَ',
    subtitle: 'Ajwaf',
  },
  naqish: {
    title: "Fi'il Naqish",
    verbs: 'رَبَّى · صَلَّى · نَقَّى · سَمَّى',
    subtitle: 'Naqish',
  },
  lafif_mafruq: {
    title: 'Lafif Mafruq',
    verbs: 'وَصَّى · وَشَّى · وَفَّى · وَلَّى',
    subtitle: 'Lafif Mafruq',
  },
  lafif_maqrun: {
    title: 'Lafif Maqrun',
    verbs: 'قَوَّى · لَوَّى · غَوَّى · سَوَّى',
    subtitle: 'Lafif Maqrun',
  },
  all: {
    title: "Semua Bina'",
    verbs: '',
    subtitle: "Campuran Semua Bina'",
  },
};

function formatTimer(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Gagal membaca data audio rekaman.'));
    reader.readAsDataURL(blob);
  });
}

const HAS_ARABIC_RE = /[\u0600-\u06FF]/;
const ARABIC_RUN_RE =
  /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+(?:\s+[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]+)*)/g;

function renderArabicAwareLabel(text: string): React.ReactNode {
  if (!HAS_ARABIC_RE.test(text)) return text;
  const parts = text.split(ARABIC_RUN_RE);
  return parts.map((part, idx) =>
    HAS_ARABIC_RE.test(part) ? (
      <bdi
        key={idx}
        dir="rtl"
        lang="ar"
        className="font-arabic text-base font-bold leading-[2.0] inline-block px-0.5"
      >
        {part}
      </bdi>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

interface Reguler2LisanViewProps {
  babId?: Reguler2BabId;
  canGradeLisan?: boolean;
  resultsOnly?: boolean;
  embedded?: boolean;
  onSessionChange?: (active: boolean) => void;
  onSessionActiveChange?: (active: boolean) => void;
}

export const Reguler2LisanView: React.FC<Reguler2LisanViewProps> = ({
  babId = 'r2-bab-1',
  canGradeLisan = false,
  resultsOnly = false,
  embedded = false,
  onSessionChange,
  onSessionActiveChange,
}) => {
  const babMeta = REGULER2_BAB_META[babId];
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
  const [phase, setPhase] = useState<'lobby' | 'ready' | 'session'>('lobby');
  const [selectedBina, setSelectedBina] = useState<LisanBinaScope>('shahih');
  const [activeMode, setActiveMode] = useState<LisanMode>('sambung');
  const [sfxMuted, setSfxMuted] = useState(false);
  const sfxMutedRef = useRef(false);
  sfxMutedRef.current = sfxMuted;
  const [examOpen, setExamOpen] = useState(true);
  const [showRefTable, setShowRefTable] = useState(false);

  // --- Flashcard Kilat state ---
  const [fcSpeedSec, setFcSpeedSec] = useState<3 | 4 | 5>(5);
  const [fcRunning, setFcRunning] = useState(false);
  const [fcSpeaking, setFcSpeaking] = useState(false);
  const [fcFinished, setFcFinished] = useState(false);
  const [fcIndex, setFcIndex] = useState(0);
  const [fcSecLeft, setFcSecLeft] = useState(5);

  // --- Sambung Suara state ---
  const [crActiveId, setCrActiveId] = useState<string>('shahih-nashara');
  const [crPhase, setCrPhase] = useState<'idle' | 'prompting' | 'replying' | 'done'>('idle');
  const [crSecLeft, setCrSecLeft] = useState(12);

  // --- Koreksi Tashrif (Audio) state ---
  const [ktActiveId, setKtActiveId] = useState<string>('kt-shahih-1');
  const [ktPhase, setKtPhase] = useState<'idle' | 'speaking' | 'replying' | 'done'>('idle');
  const [ktSecLeft, setKtSecLeft] = useState(12);
  const [ktPlayCount, setKtPlayCount] = useState(0);

  // --- Per-Jenis-Soal Audio Recorder & Gemini Web Grading state ---
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingPaused, setIsRecordingPaused] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recError, setRecError] = useState<string | null>(null);
  const [recordings, setRecordings] = useState<Record<string, RecordedAudioItem>>({});
  const [promptCopied, setPromptCopied] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [reportTarget, setReportTarget] = useState<Reguler2ReportTarget | null>(null);
  const [sessionSubmitted, setSessionSubmitted] = useState(false);
  const [lisanScores, setLisanScores] = useState<LisanScoreMap>({});
  const [scoreInput, setScoreInput] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [scoreSavedToast, setScoreSavedToast] = useState(false);
  const [scoreSyncError, setScoreSyncError] = useState<string | null>(null);
  const [adminRecordings, setAdminRecordings] = useState<AdminLisanRecordingItem[]>([]);
  const [adminRecLoading, setAdminRecLoading] = useState(false);
  const [adminRecError, setAdminRecError] = useState<string | null>(null);
  const [adminRecFilterAll, setAdminRecFilterAll] = useState(true);
  const [adminRecBabFilter, setAdminRecBabFilter] = useState<'all' | Reguler2BabId>(() =>
    resultsOnly ? babId : 'all'
  );
  const [gradingTarget, setGradingTarget] = useState<{
    babId: Reguler2BabId;
    studentId: string;
    studentName: string;
  } | null>(null);
  const [copiedRecKey, setCopiedRecKey] = useState<string | null>(null);
  const [aiGradingKey, setAiGradingKey] = useState<string | null>(null);
  const [aiGradeResult, setAiGradeResult] = useState<
    | (GradeLisanAiResponse & {
        studentId: string;
        studentName: string;
        scoreKey: string;
        itemSummary: string;
      })
    | null
  >(null);
  const [aiGradeError, setAiGradeError] = useState<string | null>(null);
  const [showManualGeminiWeb, setShowManualGeminiWeb] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const promptAudioRef = useRef<HTMLAudioElement | null>(null);
  const fcTimerRef = useRef<number | null>(null);
  const fcFallbackTimeoutRef = useRef<number | null>(null);
  const fcSessionRef = useRef<number>(0);
  const crTimerRef = useRef<number | null>(null);
  const crFallbackTimeoutRef = useRef<number | null>(null);
  const crSessionRef = useRef<number>(0);
  const crActiveIdxRef = useRef<number>(0);
  const ktTimerRef = useRef<number | null>(null);
  const ktFallbackTimeoutRef = useRef<number | null>(null);
  const ktSessionRef = useRef<number>(0);
  const ktActiveIdxRef = useRef<number>(0);
  const recTimerRef = useRef<number | null>(null);
  const recSecondsRef = useRef<number>(0);
  const isRecordingRef = useRef<boolean>(false);
  const discardRecordingOnStopRef = useRef<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const prewarmedStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingsRef = useRef<Record<string, RecordedAudioItem>>({});
  const geminiGradingPromptRef = useRef<string>('');
  const recordingTargetRef = useRef<{
    key: string;
    bina: LisanBinaScope;
    mode: LisanMode;
    fileBase: string;
    label: string;
  } | null>(null);

  const [fcDeck, setFcDeck] = useState<FlashcardItem[]>(() =>
    babId === 'r2-bab-2'
      ? sampleBab2FlashcardsForFilter('shahih', 5)
      : sampleFlashcardsForFilter('shahih', 5)
  );
  const [filteredSambungItems, setFilteredSambungItems] = useState<SambungSuaraItem[]>(() =>
    babId === 'r2-bab-2'
      ? sampleBab2SambungForFilter('shahih', 5)
      : sampleSambungForFilter('shahih', 5)
  );
  const [filteredKoreksiItems, setFilteredKoreksiItems] = useState<KoreksiTashrifItem[]>(() =>
    babId === 'r2-bab-2'
      ? sampleBab2KoreksiForFilter('shahih', 5)
      : sampleKoreksiForFilter('shahih', 5)
  );

  const toBab2BinaScope = (scope: LisanBinaScope): Reguler2Bab2BinaId | 'all' =>
    scope === 'all' || REGULER2_BAB2_BINA_ORDER.includes(scope as Reguler2Bab2BinaId)
      ? (scope as Reguler2Bab2BinaId | 'all')
      : 'shahih';

  const lisanBankSizes = useMemo(
    () =>
      babId === 'r2-bab-2'
        ? getReguler2Bab2LisanBankSizes(toBab2BinaScope(selectedBina))
        : getReguler2LisanBankSizes(selectedBina),
    [babId, selectedBina]
  );
  const totalLisanBankSize = useMemo(
    () =>
      babId === 'r2-bab-2'
        ? getReguler2Bab2LisanBankSizes('all').total
        : getReguler2LisanBankSizes('all').total,
    [babId]
  );

  const activeCrItem = useMemo(
    () =>
      filteredSambungItems.find((x) => x.id === crActiveId) ??
      filteredSambungItems[0] ??
      (babId === 'r2-bab-2'
        ? ALL_REGULER2_BAB2_SAMBUNG_SUARA[0]
        : ALL_REGULER2_BAB1_SAMBUNG_SUARA[0]),
    [babId, filteredSambungItems, crActiveId]
  );

  const activeKtItem = useMemo(
    () =>
      filteredKoreksiItems.find((x) => x.id === ktActiveId) ??
      filteredKoreksiItems[0] ??
      (babId === 'r2-bab-2'
        ? ALL_REGULER2_BAB2_KOREKSI_TASHRIF[0]
        : ALL_REGULER2_BAB1_KOREKSI_TASHRIF[0]),
    [babId, filteredKoreksiItems, ktActiveId]
  );

  const resampleSessionItems = (
    targetBina: LisanBinaScope,
    targetBab: Reguler2BabId = babId
  ) => {
    const bab2Bina = toBab2BinaScope(targetBina);
    const nextFc =
      targetBab === 'r2-bab-2'
        ? sampleBab2FlashcardsForFilter(bab2Bina, 5)
        : sampleFlashcardsForFilter(targetBina, 5);
    const nextCrList =
      targetBab === 'r2-bab-2'
        ? sampleBab2SambungForFilter(bab2Bina, 5)
        : sampleSambungForFilter(targetBina, 5);
    const nextKtList =
      targetBab === 'r2-bab-2'
        ? sampleBab2KoreksiForFilter(bab2Bina, 5)
        : sampleKoreksiForFilter(targetBina, 5);

    setFcDeck(nextFc);
    setFilteredSambungItems(nextCrList);
    setFilteredKoreksiItems(nextKtList);

    if (nextCrList[0]) {
      setCrActiveId(nextCrList[0].id);
      setCrSecLeft(nextCrList[0].replySeconds);
    }
    if (nextKtList[0]) {
      setKtActiveId(nextKtList[0].id);
      setKtSecLeft(nextKtList[0].replySeconds);
    }
  };

  const didMountBabEffectRef = useRef(false);
  useEffect(() => {
    if (!didMountBabEffectRef.current) {
      didMountBabEffectRef.current = true;
      resampleSessionItems('shahih', babId);
      return;
    }
    stopAllTimers();
    stopRecording();
    setPhase('lobby');
    setShowRefTable(false);
    setShowSubmittedKey(false);
    setExpandedLobbyKeyMode(null);
    setGradingTarget(null);
    setAiGradeResult(null);
    setAiGradeError(null);
    setSelectedBina('shahih');
    setFcIndex(0);
    setFcFinished(false);
    setCrPhase('idle');
    setKtPhase('idle');
    notifySessionChange(false);
    resampleSessionItems('shahih', babId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [babId]);

  const handleSelectBina = (nextBina: LisanBinaScope) => {
    stopAllTimers();
    stopRecording();
    setRecError(null);
    setShowRefTable(false);
    setSelectedBina(nextBina);
    setFcIndex(0);
    setFcSecLeft(fcSpeedSec);
    setFcFinished(false);
    setCrPhase('idle');
    setKtPhase('idle');
    resampleSessionItems(nextBina);
  };

  // --- Web Audio SFX helpers ---
  const playTone = (
    freq: number,
    durationMs: number,
    type: OscillatorType = 'sine',
    gainVal = 0.12
  ) => {
    if (sfxMutedRef.current) return;
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new Ctx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationMs / 1000);
    } catch {
      // ignore audio context errors
    }
  };

  const playTing = () => playTone(880, 150, 'sine', 0.14);
  const playBeep = () => playTone(660, 240, 'square', 0.08);
  const playCountdownTick = (secLeft: number) => {
    if (secLeft <= 1) {
      playTone(1180, 110, 'triangle', 0.16);
    } else {
      playTone(980, 90, 'triangle', 0.13);
    }
  };
  const playTimeUp = () => {
    playTone(520, 110, 'sine', 0.13);
    window.setTimeout(() => playTone(390, 170, 'sine', 0.14), 115);
  };
  const playWin = () => {
    playTone(587, 110, 'sine', 0.12);
    window.setTimeout(() => playTone(880, 200, 'sine', 0.14), 100);
  };

  const releasePrewarmedStream = () => {
    if (prewarmedStreamRef.current) {
      prewarmedStreamRef.current.getTracks().forEach((t) => t.stop());
      prewarmedStreamRef.current = null;
    }
  };

  const stopAllTimers = () => {
    fcSessionRef.current += 1;
    crSessionRef.current += 1;
    ktSessionRef.current += 1;
    releasePrewarmedStream();
    if (fcTimerRef.current !== null) {
      window.clearInterval(fcTimerRef.current);
      fcTimerRef.current = null;
    }
    if (fcFallbackTimeoutRef.current !== null) {
      window.clearTimeout(fcFallbackTimeoutRef.current);
      fcFallbackTimeoutRef.current = null;
    }
    if (crTimerRef.current !== null) {
      window.clearInterval(crTimerRef.current);
      crTimerRef.current = null;
    }
    if (crFallbackTimeoutRef.current !== null) {
      window.clearTimeout(crFallbackTimeoutRef.current);
      crFallbackTimeoutRef.current = null;
    }
    if (ktTimerRef.current !== null) {
      window.clearInterval(ktTimerRef.current);
      ktTimerRef.current = null;
    }
    if (ktFallbackTimeoutRef.current !== null) {
      window.clearTimeout(ktFallbackTimeoutRef.current);
      ktFallbackTimeoutRef.current = null;
    }
    if (promptAudioRef.current) {
      try {
        promptAudioRef.current.pause();
        promptAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      promptAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setFcRunning(false);
    setFcSpeaking(false);
    setCrPhase((prev) => (prev === 'prompting' || prev === 'replying' ? 'idle' : prev));
    setKtPhase((prev) => (prev === 'speaking' || prev === 'replying' ? 'idle' : prev));
  };

  const pauseRecording = () => {
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try {
        if (typeof mediaRecorderRef.current.pause === 'function') {
          mediaRecorderRef.current.pause();
        }
      } catch {
        // ignore if pause unsupported
      }
      setIsRecordingPaused(true);
    }
  };

  const stopRecording = (discard = false) => {
    if (discard) {
      discardRecordingOnStopRef.current = true;
    }
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    releasePrewarmedStream();
    isRecordingRef.current = false;
    setIsRecordingPaused(false);
    setIsRecording(false);
  };

  useEffect(() => {
    recordingsRef.current = recordings;
  }, [recordings]);

  const loadAdminRecordings = async () => {
    if (!canGradeLisan) return;
    setAdminRecLoading(true);
    setAdminRecError(null);
    try {
      const list = await fetchAdminLisanRecordings();
      setAdminRecordings(list);
    } catch (err) {
      setAdminRecError(
        err instanceof Error ? err.message : 'Gagal memuat daftar rekaman santri.'
      );
    } finally {
      setAdminRecLoading(false);
    }
  };

  useEffect(() => {
    clearLegacyLocalReguler2Scores();
    let cancelled = false;
    const syncFromServer = async () => {
      try {
        const data = await fetchReguler2ScoresFromServer({ babId });
        if (!cancelled) {
          setExamOpen(data.examOpen !== false);
          setLisanScores(data.lisanScores || {});
          if (data.lisanRecordings) {
            const hydrated: Record<string, RecordedAudioItem> = {};
            for (const [k, meta] of Object.entries(data.lisanRecordings)) {
              hydrated[k] = {
                url: getLisanRecordingAudioUrl(k),
                isBlobUrl: false,
                ext: meta.ext,
                durationSec: meta.durationSec,
                fileName: meta.fileName,
                label: meta.itemLabel || k,
                recordedAt: meta.updatedAt,
                gradingPrompt: meta.gradingPrompt || '',
                uploadStatus: 'saved',
              };
            }
            setRecordings((prev) => ({ ...hydrated, ...prev }));
          }
          setScoreSyncError(null);
        }
      } catch {
        // Abaikan sementara jika offline; aksi simpan tetap wajib ke server
      }
    };
    void syncFromServer();
    if (canGradeLisan) {
      void loadAdminRecordings();
    }
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [babId, canGradeLisan]);

  useEffect(() => {
    if (resultsOnly) {
      setAdminRecBabFilter(babId);
    }
  }, [babId, resultsOnly]);

  useEffect(() => {
    return () => {
      stopAllTimers();
      stopRecording(true);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      Object.values(recordingsRef.current).forEach((item) => {
        if (item.isBlobUrl) URL.revokeObjectURL(item.url);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uploadRecordingToDatabase = async (params: {
    babId: Reguler2BabId;
    key: string;
    bina: LisanBinaScope;
    mode: LisanMode;
    blob: Blob;
    mimeType: string;
    ext: string;
    durationSec: number;
    fileName: string;
    label: string;
  }) => {
    setRecordings((prev) => {
      const curr = prev[params.key];
      if (!curr) return prev;
      return {
        ...prev,
        [params.key]: { ...curr, uploadStatus: 'uploading', uploadError: undefined },
      };
    });
    try {
      const audioBase64 = await blobToBase64(params.blob);
      const res = await saveReguler2LisanRecordingToServer({
        babId: params.babId,
        bina: params.bina,
        mode: params.mode,
        audioBase64,
        mimeType: params.mimeType,
        ext: params.ext,
        durationSec: params.durationSec,
        fileName: params.fileName,
        itemLabel: params.label,
        gradingPrompt: geminiGradingPromptRef.current,
      });
      setRecordings((prev) => {
        const curr = prev[params.key];
        if (!curr) return prev;
        return {
          ...prev,
          [params.key]: {
            ...curr,
            recordedAt: res.recording.updatedAt,
            uploadStatus: 'saved',
            uploadError: undefined,
          },
        };
      });
      setSessionSubmitted(true);
      if (canGradeLisan) {
        void loadAdminRecordings();
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Gagal menyimpan rekaman ke database.';
      setRecordings((prev) => {
        const curr = prev[params.key];
        if (!curr) return prev;
        return {
          ...prev,
          [params.key]: { ...curr, uploadStatus: 'error', uploadError: msg },
        };
      });
    }
  };

  const handleDeleteRecording = (key: string) => {
    const existing = recordingsRef.current[key];
    const wasSavedOnServer = Boolean(
      existing && (existing.uploadStatus === 'saved' || !existing.isBlobUrl)
    );
    if (key === scoreKey) {
      setSessionSubmitted(false);
      setShowSubmittedKey(false);
    }
    setRecordings((prev) => {
      const curr = prev[key];
      if (!curr) return prev;
      if (curr.isBlobUrl) URL.revokeObjectURL(curr.url);
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (!wasSavedOnServer) return;
    const parts = key.split(':');
    const hasBabPrefix = parts.length === 3 && parts[0].startsWith('r2-bab-');
    const keyBabId: Reguler2BabId = hasBabPrefix ? (parts[0] as Reguler2BabId) : 'r2-bab-1';
    const binaPart = hasBabPrefix ? parts[1] : parts[0];
    const modePart = hasBabPrefix ? parts[2] : parts[1];
    if (
      binaPart &&
      (modePart === 'flashcard' || modePart === 'sambung' || modePart === 'gundul')
    ) {
      void deleteReguler2LisanRecordingFromServer({
        babId: keyBabId,
        bina: binaPart as LisanBinaScope,
        mode: modePart,
      }).catch(() => {});
    }
  };

  const prepareAutoMicStream = async (): Promise<boolean> => {
    if (isRecordingRef.current) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecError(
        'Browser ini tidak mendukung rekaman mikrofon. Gunakan Chrome, Edge, atau Safari versi terbaru.'
      );
      return false;
    }
    if (
      prewarmedStreamRef.current &&
      prewarmedStreamRef.current.getTracks().some((t) => t.readyState === 'live')
    ) {
      return true;
    }
    releasePrewarmedStream();
    try {
      setRecError(null);
      prewarmedStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      return true;
    } catch (err) {
      const errName = err instanceof DOMException ? err.name : '';
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setRecError(
          'Perangkat mikrofon tidak ditemukan. Pastikan mikrofon terhubung atau aktif di perangkat Anda.'
        );
      } else {
        setRecError(
          'Izin mikrofon ditolak atau diblokir oleh browser. Sesi ujian lisan tidak dapat dimulai sebelum mikrofon diizinkan.'
        );
      }
      return false;
    }
  };

  const handleStartRecording = async () => {
    if (isRecordingRef.current) return;
    if (promptAudioRef.current) {
      try {
        promptAudioRef.current.pause();
        promptAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      promptAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecError('Browser ini tidak mendukung rekaman mikrofon.');
      return;
    }
    const targetKey = makeReguler2ScoreKey(babId, selectedBina, activeMode);
    const babFilePrefix = babId === 'r2-bab-2' ? 'Bab2_' : '';
    const fileBase =
      activeMode === 'flashcard'
        ? `UjianLisan_${babFilePrefix}${selectedBina}_Flashcard`
        : activeMode === 'sambung'
          ? `UjianLisan_${babFilePrefix}${selectedBina}_SambungSuara`
          : `UjianLisan_${babFilePrefix}${selectedBina}_KoreksiTashrif`;
    const targetLabel = `${MODE_LABEL_MAP[activeMode]} · ${babMeta.binaLabels[selectedBina] ?? BINA_SCOPE_META[selectedBina].title}`;

    try {
      setRecError(null);
      let stream: MediaStream | null = null;
      if (
        prewarmedStreamRef.current &&
        prewarmedStreamRef.current.getTracks().some((t) => t.readyState === 'live')
      ) {
        stream = prewarmedStreamRef.current;
        prewarmedStreamRef.current = null;
      } else {
        releasePrewarmedStream();
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      }
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      recordingTargetRef.current = {
        key: targetKey,
        bina: selectedBina,
        mode: activeMode,
        fileBase,
        label: targetLabel,
      };
      recSecondsRef.current = 0;
      setRecSeconds(0);

      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
      } catch {
        recorder = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.onstop = () => {
        if (discardRecordingOnStopRef.current) {
          discardRecordingOnStopRef.current = false;
          audioChunksRef.current = [];
          return;
        }
        const meta = recordingTargetRef.current;
        if (!meta) return;
        const mime = recorder.mimeType || 'audio/webm';
        const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm';
        const blob = new Blob(audioChunksRef.current, { type: mime });
        if (blob.size === 0) {
          setRecError(
            'Rekaman audio kosong (0 byte). Pastikan mikrofon aktif, tidak dibisukan, dan tidak sedang dipakai aplikasi lain, lalu ulangi rekaman.'
          );
          return;
        }
        const url = URL.createObjectURL(blob);
        const durationSec = Math.max(1, recSecondsRef.current);
        const fileName = `${meta.fileBase}.${ext}`;
        const recordedAt = new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        });

        setRecordings((prev) => {
          if (prev[meta.key]?.isBlobUrl) {
            URL.revokeObjectURL(prev[meta.key].url);
          }
          return {
            ...prev,
            [meta.key]: {
              url,
              isBlobUrl: true,
              blob,
              mimeType: mime,
              ext,
              durationSec,
              fileName,
              label: meta.label,
              recordedAt,
              uploadStatus: 'pending',
            },
          };
        });
      };

      discardRecordingOnStopRef.current = false;
      recorder.start();
      isRecordingRef.current = true;
      setIsRecordingPaused(false);
      setIsRecording(true);
      recTimerRef.current = window.setInterval(() => {
        recSecondsRef.current += 1;
        setRecSeconds(recSecondsRef.current);
      }, 1000);
    } catch {
      setRecError('Izin mikrofon ditolak atau tidak tersedia.');
    }
  };

  const startOrResumeAutoRecording = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      try {
        mediaRecorderRef.current.resume();
        isRecordingRef.current = true;
        setIsRecordingPaused(false);
        setIsRecording(true);
        if (recTimerRef.current === null) {
          recTimerRef.current = window.setInterval(() => {
            recSecondsRef.current += 1;
            setRecSeconds(recSecondsRef.current);
          }, 1000);
        }
        return;
      } catch {
        // fall through
      }
    }
    if (!isRecordingRef.current) {
      await handleStartRecording();
    } else {
      setIsRecordingPaused(false);
      if (recTimerRef.current === null) {
        recTimerRef.current = window.setInterval(() => {
          recSecondsRef.current += 1;
          setRecSeconds(recSecondsRef.current);
        }, 1000);
      }
    }
  };

  // --- Flashcard Kilat runner ---
  const runFlashcardAtIndex = (idx: number, sessionId: number) => {
    if (fcSessionRef.current !== sessionId) return;
    if (fcTimerRef.current !== null) {
      window.clearInterval(fcTimerRef.current);
      fcTimerRef.current = null;
    }
    if (fcFallbackTimeoutRef.current !== null) {
      window.clearTimeout(fcFallbackTimeoutRef.current);
      fcFallbackTimeoutRef.current = null;
    }

    const card = fcDeck[idx];
    if (!card) {
      setFcRunning(false);
      setFcSpeaking(false);
      setFcFinished(true);
      setFcSecLeft(0);
      if (isRecordingRef.current) {
        stopRecording();
      }
      playExamFinishedAudio(fcFallbackTimeoutRef);
      return;
    }

    setFcIndex(idx);
    setFcSecLeft(fcSpeedSec);

    const startCountdown = () => {
      if (fcSessionRef.current !== sessionId) return;
      if (fcFallbackTimeoutRef.current !== null) {
        window.clearTimeout(fcFallbackTimeoutRef.current);
        fcFallbackTimeoutRef.current = null;
      }
      setFcSpeaking(false);
      playTing();
      void startOrResumeAutoRecording();

      let localSec = fcSpeedSec;
      setFcSecLeft(localSec);

      fcTimerRef.current = window.setInterval(() => {
        if (fcSessionRef.current !== sessionId) {
          if (fcTimerRef.current !== null) {
            window.clearInterval(fcTimerRef.current);
            fcTimerRef.current = null;
          }
          return;
        }
        localSec -= 1;
        if (localSec <= 0) {
          if (fcTimerRef.current !== null) {
            window.clearInterval(fcTimerRef.current);
            fcTimerRef.current = null;
          }
          if (idx < fcDeck.length - 1) {
            playTimeUp();
            runFlashcardAtIndex(idx + 1, sessionId);
          } else {
            setFcRunning(false);
            setFcSpeaking(false);
            setFcFinished(true);
            setFcSecLeft(0);
            if (isRecordingRef.current) {
              stopRecording();
            }
            playExamFinishedAudio(fcFallbackTimeoutRef);
          }
        } else {
          setFcSecLeft(localSec);
          if (localSec <= 2) {
            playCountdownTick(localSec);
          }
        }
      }, 1000);
    };

    if (sfxMutedRef.current) {
      startCountdown();
      return;
    }

    if (idx > 0 && isRecordingRef.current) {
      pauseRecording();
    }
    setFcSpeaking(true);
    const fcSteps: Array<{
      audioId: string;
      fallbackText: string;
      fallbackTimeoutMs: number;
      fallbackLang?: 'ar-SA' | 'id-ID';
    }> = [];
    if (idx === 0) {
      fcSteps.push({
        audioId: 'prolog-flashcard',
        fallbackText:
          "Assalamu'alaikum. Ini adalah ujian lisan Flashcard Kilat. Dengarkan kata dan shighat yang diminta pada setiap kartu, lalu setelah bunyi ting, sebutkan jawabannya dengan cepat dan tepat. Kita mulai.",
        fallbackTimeoutMs: 16000,
        fallbackLang: 'id-ID',
      });
    }
    fcSteps.push(
      {
        audioId: `nomor-${idx + 1}`,
        fallbackText: `Nomor ${idx + 1}.`,
        fallbackTimeoutMs: 3000,
        fallbackLang: 'id-ID',
      },
      {
        audioId: card.id,
        fallbackText: `${card.promptAr}، ${card.shighatLabelAr}`,
        fallbackTimeoutMs: 6000,
        fallbackLang: 'ar-SA',
      }
    );
    playAudioSequence(
      fcSteps,
      fcFallbackTimeoutRef,
      startCountdown,
      () => fcSessionRef.current === sessionId
    );
  };

  const handleToggleFlashcard = async () => {
    if (recordingsRef.current[makeReguler2ScoreKey(babId, selectedBina, 'flashcard')]?.uploadStatus === 'saved') {
      return;
    }
    if (fcRunning) {
      stopAllTimers();
      if (isRecordingRef.current) {
        stopRecording();
      }
      return;
    }
    stopAllTimers();
    if (isRecordingRef.current) {
      stopRecording();
    }
    const sessionId = ++fcSessionRef.current;
    setFcRunning(true);
    setFcFinished(false);
    const micReady = await prepareAutoMicStream();
    if (!micReady || fcSessionRef.current !== sessionId) {
      releasePrewarmedStream();
      setFcRunning(false);
      setFcSpeaking(false);
      return;
    }
    runFlashcardAtIndex(0, sessionId);
  };

  const handleReplayFlashcardAudio = () => {
    if (fcFinished || !currentCard || sfxMuted) return;
    if (promptAudioRef.current) {
      try {
        promptAudioRef.current.pause();
        promptAudioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      promptAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (fcTimerRef.current !== null) {
      window.clearInterval(fcTimerRef.current);
      fcTimerRef.current = null;
    }
    if (fcFallbackTimeoutRef.current !== null) {
      window.clearTimeout(fcFallbackTimeoutRef.current);
      fcFallbackTimeoutRef.current = null;
    }

    const sessionId = ++fcSessionRef.current;
    if (fcRunning) {
      runFlashcardAtIndex(fcIndex, sessionId);
    } else {
      setFcSpeaking(true);
      playGeminiAudioOrFallback(
        currentCard.id,
        `${currentCard.promptAr}، ${currentCard.shighatLabelAr}`,
        6000,
        fcFallbackTimeoutRef,
        () => {
          if (fcSessionRef.current !== sessionId) return;
          if (fcFallbackTimeoutRef.current !== null) {
            window.clearTimeout(fcFallbackTimeoutRef.current);
            fcFallbackTimeoutRef.current = null;
          }
          setFcSpeaking(false);
        }
      );
    }
  };

  const playGeminiAudioOrFallback = (
    audioId: string,
    fallbackText: string,
    fallbackTimeoutMs: number,
    fallbackTimerRef: React.MutableRefObject<number | null>,
    onComplete: () => void,
    fallbackLang: 'ar-SA' | 'id-ID' = 'ar-SA',
    maxDurationSec?: number
  ) => {
    if (sfxMutedRef.current || typeof window === 'undefined') {
      fallbackTimerRef.current = window.setTimeout(onComplete, 1800);
      return;
    }

    const speakFallback = () => {
      if ('speechSynthesis' in window) {
        try {
          const utter = new SpeechSynthesisUtterance(fallbackText);
          utter.lang = fallbackLang;
          utter.rate = fallbackLang === 'id-ID' ? 0.95 : 0.85;
          utter.onend = onComplete;
          utter.onerror = onComplete;
          window.speechSynthesis.speak(utter);
          fallbackTimerRef.current = window.setTimeout(onComplete, fallbackTimeoutMs);
          return;
        } catch {
          // fall through to timer
        }
      }
      fallbackTimerRef.current = window.setTimeout(onComplete, 1800);
    };

    try {
      const audioVersion = '?v=3';
      const audio = new Audio(
        `/audio/reguler2-lisan/${encodeURIComponent(audioId)}.mp3${audioVersion}`
      );
      audio.preload = 'auto';
      promptAudioRef.current = audio;

      let settled = false;
      let cutTimer: number | null = null;
      const clearCutTimer = () => {
        if (cutTimer !== null) {
          window.clearTimeout(cutTimer);
          cutTimer = null;
        }
      };

      const finish = () => {
        if (settled) return;
        settled = true;
        clearCutTimer();
        audio.ontimeupdate = null;
        audio.onplaying = null;
        audio.onloadedmetadata = null;
        try {
          if (!audio.paused) audio.pause();
        } catch {
          // ignore
        }
        if (promptAudioRef.current === audio) {
          promptAudioRef.current = null;
        }
        onComplete();
      };

      const failToSpeech = (err?: unknown) => {
        if (settled) return;
        settled = true;
        clearCutTimer();
        audio.ontimeupdate = null;
        audio.onplaying = null;
        audio.onloadedmetadata = null;
        if (promptAudioRef.current === audio) {
          promptAudioRef.current = null;
        }
        console.warn('[lisan-audio] fallback ke Web Speech:', audioId, err);
        speakFallback();
      };

      if (typeof maxDurationSec === 'number' && maxDurationSec > 0) {
        audio.ontimeupdate = () => {
          if (promptAudioRef.current !== audio) {
            clearCutTimer();
            return;
          }
          if (audio.currentTime >= maxDurationSec) {
            finish();
          }
        };
        audio.onplaying = () => {
          clearCutTimer();
          const remainMs = Math.max(0, (maxDurationSec - audio.currentTime) * 1000);
          cutTimer = window.setTimeout(() => {
            if (settled || promptAudioRef.current !== audio) return;
            finish();
          }, remainMs + 40);
        };
      }

      audio.onloadedmetadata = () => {
        if (settled || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
        if (fallbackTimerRef.current !== null) {
          window.clearTimeout(fallbackTimerRef.current);
        }
        const safeMs = Math.max(
          Math.ceil(audio.duration * 1000) + 5000,
          fallbackTimeoutMs + 6000
        );
        fallbackTimerRef.current = window.setTimeout(finish, safeMs);
      };

      audio.onended = finish;
      audio.onerror = failToSpeech;
      fallbackTimerRef.current = window.setTimeout(
        finish,
        Math.max(fallbackTimeoutMs + 6000, 14000)
      );

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(failToSpeech);
      }
    } catch (err) {
      console.warn('[lisan-audio] gagal inisialisasi Audio, fallback ke Web Speech:', audioId, err);
      speakFallback();
    }
  };

  const playAudioSequence = (
    steps: Array<{
      audioId: string;
      fallbackText: string;
      fallbackTimeoutMs: number;
      fallbackLang?: 'ar-SA' | 'id-ID';
      maxDurationSec?: number;
      delayBeforeMs?: number;
      onStart?: () => void;
    }>,
    fallbackTimerRef: React.MutableRefObject<number | null>,
    onComplete: () => void,
    isStillActive: () => boolean
  ) => {
    const runStep = (stepIdx: number) => {
      if (!isStillActive()) return;
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
      const step = steps[stepIdx];
      if (!step) {
        onComplete();
        return;
      }
      const startNow = () => {
        if (!isStillActive()) return;
        step.onStart?.();
        playGeminiAudioOrFallback(
          step.audioId,
          step.fallbackText,
          step.fallbackTimeoutMs,
          fallbackTimerRef,
          () => runStep(stepIdx + 1),
          step.fallbackLang ?? 'ar-SA',
          step.maxDurationSec
        );
      };
      if (step.delayBeforeMs && step.delayBeforeMs > 0 && !sfxMutedRef.current) {
        fallbackTimerRef.current = window.setTimeout(startNow, step.delayBeforeMs);
      } else {
        startNow();
      }
    };
    runStep(0);
  };

  const playExamFinishedAudio = (
    fallbackTimerRef: React.MutableRefObject<number | null>
  ) => {
    playWin();
    if (sfxMutedRef.current) return;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    fallbackTimerRef.current = window.setTimeout(() => {
      playGeminiAudioOrFallback(
        'epilog-selesai',
        'Alhamdulillah, ujian lisan telah selesai. Silakan dengarkan kembali hasil rekaman Anda, lalu konfirmasi apakah ingin langsung dikirim untuk dinilai, atau mengulang rekaman.',
        14000,
        fallbackTimerRef,
        () => {},
        'id-ID'
      );
    }, 350);
  };

  // --- Sambung Suara runner (Full Otomatis 5 Soal) ---
  const runSambungAtIndex = (idx: number, sessionId: number) => {
    if (crSessionRef.current !== sessionId) return;
    if (crTimerRef.current !== null) {
      window.clearInterval(crTimerRef.current);
      crTimerRef.current = null;
    }
    if (crFallbackTimeoutRef.current !== null) {
      window.clearTimeout(crFallbackTimeoutRef.current);
      crFallbackTimeoutRef.current = null;
    }

    const item = filteredSambungItems[idx];
    if (!item) {
      setCrSecLeft(0);
      setCrPhase('done');
      if (isRecordingRef.current) {
        stopRecording();
      }
      playExamFinishedAudio(crFallbackTimeoutRef);
      return;
    }

    crActiveIdxRef.current = idx;
    setCrActiveId(item.id);
    setCrPhase('prompting');
    setCrSecLeft(item.replySeconds);

    if (idx > 0 && isRecordingRef.current) {
      pauseRecording();
    }

    let startedReply = false;
    const beginReply = () => {
      if (startedReply || crSessionRef.current !== sessionId) return;
      startedReply = true;
      if (crFallbackTimeoutRef.current !== null) {
        window.clearTimeout(crFallbackTimeoutRef.current);
        crFallbackTimeoutRef.current = null;
      }
      playBeep();
      setCrPhase('replying');
      void startOrResumeAutoRecording();

      let sec = item.replySeconds;
      setCrSecLeft(sec);
      crTimerRef.current = window.setInterval(() => {
        if (crSessionRef.current !== sessionId) {
          if (crTimerRef.current !== null) {
            window.clearInterval(crTimerRef.current);
            crTimerRef.current = null;
          }
          return;
        }
        sec -= 1;
        if (sec <= 0) {
          if (crTimerRef.current !== null) {
            window.clearInterval(crTimerRef.current);
            crTimerRef.current = null;
          }
          if (idx < filteredSambungItems.length - 1) {
            playTimeUp();
            runSambungAtIndex(idx + 1, sessionId);
          } else {
            setCrSecLeft(0);
            setCrPhase('done');
            if (isRecordingRef.current) {
              stopRecording();
            }
            playExamFinishedAudio(crFallbackTimeoutRef);
          }
        } else {
          setCrSecLeft(sec);
          if (sec <= 3) {
            playCountdownTick(sec);
          }
        }
      }, 1000);
    };

    const crSteps: Array<{
      audioId: string;
      fallbackText: string;
      fallbackTimeoutMs: number;
      fallbackLang?: 'ar-SA' | 'id-ID';
      maxDurationSec?: number;
    }> = [];
    if (idx === 0) {
      crSteps.push({
        audioId: 'prolog-sambung',
        fallbackText:
          "Assalamu'alaikum. Ini adalah ujian lisan Sambung Suara. Dengarkan bacaan awal yang dibacakan, lalu setelah bunyi bip, sambung sisa shighat lanjutannya sampai selesai. Kita mulai.",
        fallbackTimeoutMs: 16000,
        fallbackLang: 'id-ID',
      });
    }
    crSteps.push(
      {
        audioId: `nomor-${idx + 1}`,
        fallbackText: `Nomor ${idx + 1}.`,
        fallbackTimeoutMs: 3000,
        fallbackLang: 'id-ID',
      },
      {
        audioId: item.id,
        fallbackText: item.promptItems.join(' ، '),
        fallbackTimeoutMs: 5000,
        fallbackLang: 'ar-SA',
        maxDurationSec: item.promptCutSec,
      },
      {
        audioId: 'cue-lengkapi',
        fallbackText: 'Silakan lengkapi sampai selesai.',
        fallbackTimeoutMs: 4500,
        fallbackLang: 'id-ID',
      }
    );
    playAudioSequence(
      crSteps,
      crFallbackTimeoutRef,
      beginReply,
      () => crSessionRef.current === sessionId
    );
  };

  const handleStartSambung = async (startIdx = 0) => {
    if (recordingsRef.current[makeReguler2ScoreKey(babId, selectedBina, 'sambung')]?.uploadStatus === 'saved') {
      return;
    }
    stopAllTimers();
    if (isRecordingRef.current) {
      stopRecording();
    }
    const sessionId = ++crSessionRef.current;
    const safeIdx = Math.max(0, Math.min(startIdx, filteredSambungItems.length - 1));
    setCrPhase('prompting');
    if (filteredSambungItems[safeIdx]) {
      setCrActiveId(filteredSambungItems[safeIdx].id);
      setCrSecLeft(filteredSambungItems[safeIdx].replySeconds);
    }

    const micReady = await prepareAutoMicStream();
    if (!micReady || crSessionRef.current !== sessionId) {
      releasePrewarmedStream();
      setCrPhase('idle');
      return;
    }
    runSambungAtIndex(safeIdx, sessionId);
  };

  const handleAdvanceSambung = () => {
    if (crPhase !== 'replying') return;
    const nextIdx = crActiveIdxRef.current + 1;
    const sessionId = crSessionRef.current;
    if (crTimerRef.current !== null) {
      window.clearInterval(crTimerRef.current);
      crTimerRef.current = null;
    }
    if (nextIdx < filteredSambungItems.length) {
      runSambungAtIndex(nextIdx, sessionId);
    } else {
      setCrSecLeft(0);
      setCrPhase('done');
      if (isRecordingRef.current) {
        stopRecording();
      }
      playExamFinishedAudio(crFallbackTimeoutRef);
    }
  };

  const handleStopSambung = () => {
    stopAllTimers();
    if (isRecordingRef.current) {
      stopRecording();
    }
    setCrPhase('idle');
  };

  // --- Koreksi Tashrif (Audio) runner (Full Otomatis 5 Soal) ---
  const runKoreksiAtIndex = (idx: number, sessionId: number) => {
    if (ktSessionRef.current !== sessionId) return;
    if (ktTimerRef.current !== null) {
      window.clearInterval(ktTimerRef.current);
      ktTimerRef.current = null;
    }
    if (ktFallbackTimeoutRef.current !== null) {
      window.clearTimeout(ktFallbackTimeoutRef.current);
      ktFallbackTimeoutRef.current = null;
    }

    const item = filteredKoreksiItems[idx];
    if (!item) {
      setKtSecLeft(0);
      setKtPhase('done');
      if (isRecordingRef.current) {
        stopRecording();
      }
      playExamFinishedAudio(ktFallbackTimeoutRef);
      return;
    }

    ktActiveIdxRef.current = idx;
    setKtActiveId(item.id);
    setKtPhase('speaking');
    setKtSecLeft(item.replySeconds);
    setKtPlayCount(0);

    if (idx > 0 && isRecordingRef.current) {
      pauseRecording();
    }

    let startedReply = false;
    const beginReply = () => {
      if (startedReply || ktSessionRef.current !== sessionId) return;
      startedReply = true;
      if (ktFallbackTimeoutRef.current !== null) {
        window.clearTimeout(ktFallbackTimeoutRef.current);
        ktFallbackTimeoutRef.current = null;
      }
      playBeep();
      setKtPhase('replying');
      void startOrResumeAutoRecording();

      let sec = item.replySeconds;
      setKtSecLeft(sec);
      ktTimerRef.current = window.setInterval(() => {
        if (ktSessionRef.current !== sessionId) {
          if (ktTimerRef.current !== null) {
            window.clearInterval(ktTimerRef.current);
            ktTimerRef.current = null;
          }
          return;
        }
        sec -= 1;
        if (sec <= 0) {
          if (ktTimerRef.current !== null) {
            window.clearInterval(ktTimerRef.current);
            ktTimerRef.current = null;
          }
          if (idx < filteredKoreksiItems.length - 1) {
            playTimeUp();
            runKoreksiAtIndex(idx + 1, sessionId);
          } else {
            setKtSecLeft(0);
            setKtPhase('done');
            if (isRecordingRef.current) {
              stopRecording();
            }
            playExamFinishedAudio(ktFallbackTimeoutRef);
          }
        } else {
          setKtSecLeft(sec);
          if (sec <= 3) {
            playCountdownTick(sec);
          }
        }
      }, 1000);
    };

    const ktSteps: Array<{
      audioId: string;
      fallbackText: string;
      fallbackTimeoutMs: number;
      fallbackLang?: 'ar-SA' | 'id-ID';
      delayBeforeMs?: number;
      onStart?: () => void;
    }> = [];
    if (idx === 0) {
      ktSteps.push({
        audioId: 'prolog-koreksi',
        fallbackText:
          "Assalamu'alaikum. Ini adalah ujian lisan Koreksi Tashrif. Sebelum dimulai, siapkan kertas atau catatan untuk menandai kata yang salah. Setiap soal bahasa Arab akan dibacakan dan audionya diulang tiga kali. Dengarkan baik-baik, tandai kata yang salah tashrifnya, lalu setelah bunyi bip, sebutkan pembetulannya dengan lantang. Kita mulai.",
        fallbackTimeoutMs: 28000,
        fallbackLang: 'id-ID',
        onStart: () => setKtPlayCount(0),
      });
    }
    ktSteps.push({
      audioId: `nomor-${idx + 1}`,
      fallbackText: `Nomor ${idx + 1}.`,
      fallbackTimeoutMs: 3000,
      fallbackLang: 'id-ID',
      onStart: () => setKtPlayCount(0),
    });
    for (let rep = 1; rep <= 3; rep += 1) {
      ktSteps.push({
        audioId: item.id,
        fallbackText: item.spokenSentence,
        fallbackTimeoutMs: 9000,
        fallbackLang: 'ar-SA',
        delayBeforeMs: rep > 1 ? 650 : 0,
        onStart: () => setKtPlayCount(rep),
      });
    }
    playAudioSequence(
      ktSteps,
      ktFallbackTimeoutRef,
      beginReply,
      () => ktSessionRef.current === sessionId
    );
  };

  const handleStartKoreksi = async (startIdx = 0) => {
    if (recordingsRef.current[makeReguler2ScoreKey(babId, selectedBina, 'gundul')]?.uploadStatus === 'saved') {
      return;
    }
    stopAllTimers();
    if (isRecordingRef.current) {
      stopRecording();
    }
    const sessionId = ++ktSessionRef.current;
    const safeIdx = Math.max(0, Math.min(startIdx, filteredKoreksiItems.length - 1));
    setKtPhase('speaking');
    if (filteredKoreksiItems[safeIdx]) {
      setKtActiveId(filteredKoreksiItems[safeIdx].id);
      setKtSecLeft(filteredKoreksiItems[safeIdx].replySeconds);
    }

    const micReady = await prepareAutoMicStream();
    if (!micReady || ktSessionRef.current !== sessionId) {
      releasePrewarmedStream();
      setKtPhase('idle');
      return;
    }
    runKoreksiAtIndex(safeIdx, sessionId);
  };

  const handleAdvanceKoreksi = () => {
    if (ktPhase !== 'replying') return;
    const nextIdx = ktActiveIdxRef.current + 1;
    const sessionId = ktSessionRef.current;
    if (ktTimerRef.current !== null) {
      window.clearInterval(ktTimerRef.current);
      ktTimerRef.current = null;
    }
    if (nextIdx < filteredKoreksiItems.length) {
      runKoreksiAtIndex(nextIdx, sessionId);
    } else {
      setKtSecLeft(0);
      setKtPhase('done');
      if (isRecordingRef.current) {
        stopRecording();
      }
      playExamFinishedAudio(ktFallbackTimeoutRef);
    }
  };

  const handleStopKoreksi = () => {
    stopAllTimers();
    if (isRecordingRef.current) {
      stopRecording();
    }
    setKtPhase('idle');
  };

  const currentCard = fcDeck[fcIndex] ?? fcDeck[0];
  const scoreKey = makeReguler2ScoreKey(babId, selectedBina, activeMode);

  const openActiveLisanReportModal = () => {
    let questionId = `lisan:${selectedBina}:${activeMode}`;
    let questionLabel = `${MODE_META[activeMode].label} · ${BINA_SCOPE_META[selectedBina].title}`;
    if (activeMode === 'flashcard' && currentCard) {
      questionId = `lisan:flashcard:${currentCard.id}`;
      questionLabel = `Kartu ${fcIndex + 1}: ${currentCard.promptAr} (${currentCard.shighatLabelId})`;
    } else if (activeMode === 'sambung' && crActiveId) {
      questionId = `lisan:sambung:${crActiveId}`;
      questionLabel = `Sambung Suara · ${crActiveId} (${BINA_SCOPE_META[selectedBina].title})`;
    } else if (activeMode === 'gundul' && ktActiveId) {
      questionId = `lisan:gundul:${ktActiveId}`;
      questionLabel = `Koreksi Tashrif · ${ktActiveId} (${BINA_SCOPE_META[selectedBina].title})`;
    }
    setReportTarget({
      babId,
      kind: 'lisan',
      scope: selectedBina,
      modeOrFormat: activeMode,
      questionId,
      questionLabel,
      scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${BINA_SCOPE_META[selectedBina].title}`,
      modeLabel: MODE_META[activeMode].label,
    });
  };
  const isActiveModeSubmitted = recordings[scoreKey]?.uploadStatus === 'saved';
  const activeScoreEntry = lisanScores[scoreKey];
  const activeRecording = recordings[scoreKey] ?? null;

  const handleSelectMode = (nextMode: LisanMode) => {
    if (nextMode === activeMode) return;
    stopAllTimers();
    stopRecording();
    setRecError(null);
    setActiveMode(nextMode);
  };

  const onSessionChangeRef = useRef(onSessionChange);
  onSessionChangeRef.current = onSessionChange;
  const onSessionActiveChangeRef = useRef(onSessionActiveChange);
  onSessionActiveChangeRef.current = onSessionActiveChange;
  const notifySessionChange = (active: boolean) => {
    onSessionChangeRef.current?.(active);
    onSessionActiveChangeRef.current?.(active);
  };

  const handleStartSession = () => {
    if (!examOpen && !canGradeLisan && !isActiveModeSubmitted) {
      return;
    }
    stopAllTimers();
    stopRecording();
    setRecError(null);
    setShowRefTable(false);
    setShowExitConfirmModal(false);
    if (isActiveModeSubmitted) {
      setSessionSubmitted(true);
      setPhase('session');
      notifySessionChange(true);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    resampleSessionItems(selectedBina);
    setFcFinished(false);
    setFcIndex(0);
    setFcSecLeft(fcSpeedSec);
    setCrPhase('idle');
    setKtPhase('idle');
    setSessionSubmitted(false);
    setPhase('ready');
    notifySessionChange(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmReady = async () => {
    if (!examOpen && !canGradeLisan && !isActiveModeSubmitted) {
      return;
    }
    setShowRefTable(false);
    if (isActiveModeSubmitted) {
      setSessionSubmitted(true);
      setShowExitConfirmModal(false);
      setPhase('session');
      return;
    }
    setSessionSubmitted(false);
    setShowExitConfirmModal(false);
    setPhase('session');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (activeMode === 'sambung') {
      void handleStartSambung(0);
    } else if (activeMode === 'gundul') {
      void handleStartKoreksi(0);
    } else {
      void handleToggleFlashcard();
    }
  };

  const confirmExitToLobby = () => {
    stopAllTimers();
    stopRecording(true);
    setRecordings((prev) => {
      const curr = prev[scoreKey];
      if (!curr || curr.uploadStatus === 'saved') return prev;
      if (curr.isBlobUrl) URL.revokeObjectURL(curr.url);
      const next = { ...prev };
      delete next[scoreKey];
      return next;
    });
    setFcRunning(false);
    setFcFinished(false);
    setFcIndex(0);
    setFcSecLeft(fcSpeedSec);
    setCrPhase('idle');
    setKtPhase('idle');
    setRecError(null);
    setSessionSubmitted(false);
    setShowRefTable(false);
    setShowExitConfirmModal(false);
    setPhase('lobby');
    notifySessionChange(false);
  };

  useEffect(() => {
    return () => {
      onSessionChangeRef.current?.(false);
      onSessionActiveChangeRef.current?.(false);
    };
  }, []);

  const handleExitToLobby = () => {
    if (phase !== 'session' || isActiveModeSubmitted || sessionSubmitted) {
      confirmExitToLobby();
      return;
    }
    setShowExitConfirmModal(true);
  };

  useEffect(() => {
    if (phase !== 'session' || isActiveModeSubmitted || sessionSubmitted) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [phase, isActiveModeSubmitted, sessionSubmitted]);

  // Sync score input fields when switching bina or mode (do not overwrite when grading a selected student)
  useEffect(() => {
    if (gradingTarget) return;
    const existing = lisanScores[scoreKey];
    setScoreInput(existing ? String(existing.score) : '');
    setNoteInput(existing ? existing.note : '');
    setScoreSavedToast(false);
  }, [scoreKey, lisanScores, gradingTarget]);

  const activeItemSummary = useMemo(() => {
    const activeBabId = gradingTarget?.babId ?? babId;
    const activeBabMeta = REGULER2_BAB_META[activeBabId];
    const babPrefix = activeBabId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1';
    if (activeMode === 'flashcard') {
      return `${babPrefix} · Flashcard Kilat · ${activeBabMeta.binaLabels[selectedBina] ?? BINA_SCOPE_META[selectedBina].title}`;
    }
    if (activeMode === 'sambung') {
      return `${babPrefix} · Sambung Suara · ${activeCrItem.title}`;
    }
    return `${babPrefix} · Koreksi Tashrif · ${activeKtItem.label}`;
  }, [activeMode, selectedBina, babId, gradingTarget?.babId, activeCrItem, activeKtItem]);

  const recordedCountForBina = useMemo(
    () =>
      (['flashcard', 'sambung', 'gundul'] as LisanMode[]).filter(
        (m) => Boolean(recordings[makeReguler2ScoreKey(babId, selectedBina, m)])
      ).length,
    [babId, recordings, selectedBina]
  );

  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState(false);

  useEffect(() => {
    if (!showExitConfirmModal && !showSubmitConfirmModal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showSubmitConfirmModal) setShowSubmitConfirmModal(false);
        else setShowExitConfirmModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showExitConfirmModal, showSubmitConfirmModal]);

  const handleConfirmSubmitRecording = () => {
    setShowSubmitConfirmModal(false);
    const rec = recordings[scoreKey];
    if (!rec || !rec.blob) return;
    void uploadRecordingToDatabase({
      babId,
      key: scoreKey,
      bina: selectedBina,
      mode: activeMode,
      blob: rec.blob,
      mimeType: rec.mimeType || 'audio/webm',
      ext: rec.ext,
      durationSec: rec.durationSec,
      fileName: rec.fileName,
      label: rec.label,
    });
  };

  const handleRetryRecording = () => {
    if (isActiveModeSubmitted) return;
    stopAllTimers();
    stopRecording();
    setRecordings((prev) => {
      const curr = prev[scoreKey];
      if (!curr || curr.uploadStatus === 'saved') return prev;
      if (curr.isBlobUrl) URL.revokeObjectURL(curr.url);
      const next = { ...prev };
      delete next[scoreKey];
      return next;
    });
    handleStartSession();
  };

  const [showSubmittedKey, setShowSubmittedKey] = useState(false);
  const [expandedLobbyKeyMode, setExpandedLobbyKeyMode] = useState<LisanMode | null>(null);

  const renderSubmittedAnswerKey = (modeId: LisanMode) => {
    const key = makeReguler2ScoreKey(babId, selectedBina, modeId);
    const rec = recordings[key];
    const isSubmitted = rec?.uploadStatus === 'saved' || Boolean(lisanScores[key]);
    if (!isSubmitted) return null;

    const rawPrompt = rec?.gradingPrompt || '';
    const promptBody = rawPrompt.split('Format output penilaian')[0] || '';
    const promptLines = promptBody
      ? promptBody
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => /^\d+\.\s+/.test(l))
      : [];

    // Parse exact submitted lines into clean BiDi-isolated structured cards
    const parsedFlashcard =
      modeId === 'flashcard' && promptLines.length > 0
        ? promptLines
            .map((line) => {
              const m = line.match(
                /^(\d+)\.\s*Fi'il Madhi:\s*(.+?)\s*→\s*Target:\s*(.+?)\s*\|\s*Kunci:\s*(.+)$/
              );
              if (!m) return null;
              return { num: m[1], promptAr: m[2].trim(), target: m[3].trim(), answerAr: m[4].trim() };
            })
            .filter(Boolean) as { num: string; promptAr: string; target: string; answerAr: string }[]
        : [];

    const parsedSambung =
      modeId === 'sambung' && promptLines.length > 0
        ? promptLines
            .map((line) => {
              const m = line.match(
                /^(\d+)\.\s*(.+?)\s*\|\s*Bacaan Awal[^:]*:\s*(.+?)\s*→\s*Target Sambungan[^:]*:\s*(.+)$/
              );
              if (!m) return null;
              return {
                num: m[1],
                title: m[2].trim(),
                promptItems: m[3].split(/\s+-\s+/).map((s) => s.trim()).filter(Boolean),
                expectedReply: m[4].split(/\s+-\s+/).map((s) => s.trim()).filter(Boolean),
              };
            })
            .filter(Boolean) as {
            num: string;
            title: string;
            promptItems: string[];
            expectedReply: string[];
          }[]
        : [];

    const koreksiBank =
      babId === 'r2-bab-2'
        ? ALL_REGULER2_BAB2_KOREKSI_TASHRIF
        : ALL_REGULER2_BAB1_KOREKSI_TASHRIF;

    const parsedKoreksi =
      modeId === 'gundul' && promptLines.length > 0
        ? promptLines
            .map((line) => {
              const m = line.match(
                /^(\d+)\.\s*(.+?)\s*\|\s*Audio:\s*(.+?)\s*\|\s*Benar:\s*(.+?)\s*\|\s*Koreksi:\s*(.+?)(?:\s*\|\s*Arti:\s*(.+))?$/
              );
              if (!m) return null;
              const errs = m[5]
                .split(';')
                .map((part) => {
                  const em = part
                    .trim()
                    .match(/^(.+?):\s*Salah\s*"(.+?)"\s*→\s*Benar\s*"(.+?)"$/);
                  if (!em) return null;
                  return {
                    shighatLabel: em[1].trim(),
                    wrongWord: em[2].trim(),
                    correctWord: em[3].trim(),
                  };
                })
                .filter(Boolean) as {
                shighatLabel: string;
                wrongWord: string;
                correctWord: string;
              }[];
              const labelText = m[2].trim();
              const spokenText = m[3].trim();
              const matchedBank = koreksiBank.find(
                (it) => it.label === labelText || it.spokenSentence === spokenText
              );
              return {
                num: m[1],
                label: labelText,
                spokenSentence: spokenText,
                correctSentence: m[4].trim(),
                artiId: m[6]?.trim() || matchedBank?.artiId || '',
                errors: errs,
              };
            })
            .filter(Boolean) as {
            num: string;
            label: string;
            spokenSentence: string;
            correctSentence: string;
            artiId: string;
            errors: { shighatLabel: string; wrongWord: string; correctWord: string }[];
          }[]
        : [];

    const flashcardRows =
      parsedFlashcard.length > 0
        ? parsedFlashcard
        : fcDeck.map((c, i) => ({
            num: String(i + 1),
            promptAr: c.promptAr,
            target: `${c.shighatLabelId} (${c.shighatLabelAr})`,
            answerAr: c.answerAr,
          }));

    const sambungRows =
      parsedSambung.length > 0
        ? parsedSambung
        : filteredSambungItems.map((item, i) => ({
            num: String(i + 1),
            title: item.title,
            promptItems: item.promptItems,
            expectedReply: item.expectedReply,
          }));

    const koreksiRows =
      parsedKoreksi.length > 0
        ? parsedKoreksi
        : filteredKoreksiItems.map((item, i) => ({
            num: String(i + 1),
            label: item.label,
            spokenSentence: item.spokenSentence,
            correctSentence: item.correctSentence,
            artiId: item.artiId,
            errors: item.errors,
          }));

    return (
      <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] overflow-hidden text-left">
        <div className="px-4 py-3 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#065F46]">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>
              Kunci Jawaban · {MODE_META[modeId].label} ({BINA_SCOPE_META[selectedBina].title})
            </span>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-[#D6D3CD] text-[11px] font-semibold text-[#475569]">
            <Check className="w-3 h-3 text-[#065F46]" />
            Terbuka setelah submit
          </span>
        </div>

        <div className="p-3.5 sm:p-4 space-y-3">
          {modeId === 'flashcard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {flashcardRows.map((row) => (
                <div
                  key={row.num}
                  className="rounded-lg border border-[#D6D3CD] bg-white p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F4F0EA] border border-[#D6D3CD] text-xs font-semibold text-[#0F172A] shrink-0 mt-0.5 tabular-nums">
                      {row.num}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-semibold text-[#475569]">Fi&apos;il Madhi:</span>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg font-bold text-[#0F172A] leading-[2.0]"
                        >
                          {row.promptAr}
                        </span>
                      </div>
                      <div className="text-xs text-[#475569]">{row.target}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-1.5 text-right">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                        Kunci
                      </div>
                      <div
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-xl font-bold text-[#065F46] leading-[2.0]"
                      >
                        {row.answerAr}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setReportTarget({
                          babId,
                          kind: 'lisan',
                          scope: selectedBina,
                          modeOrFormat: 'flashcard',
                          questionId: `lisan:${babId}:${selectedBina}:flashcard:${row.num}`,
                          questionLabel: `Flashcard #${row.num}: ${row.promptAr} · ${row.target} → ${row.answerAr}`,
                          scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${BINA_SCOPE_META[selectedBina].title}`,
                          modeLabel: MODE_META.flashcard.label,
                        })
                      }
                      className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] hover:border-[#B45309] hover:bg-[#FEF3C7] text-[#475569] hover:text-[#92400E] transition-colors"
                      title="Laporkan masalah soal ini"
                      aria-label={`Laporkan masalah soal flashcard ${row.num}`}
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modeId === 'sambung' && (
            <div className="space-y-3">
              {sambungRows.map((row) => (
                <div
                  key={row.num}
                  className="rounded-lg border border-[#D6D3CD] bg-white overflow-hidden"
                >
                  <div className="px-3.5 py-2 bg-[#FAF8F4] border-b border-[#E7E4DE] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#065F46] text-white text-[11px] font-semibold shrink-0 mt-1 tabular-nums">
                        {row.num}
                      </span>
                      <span
                        dir="auto"
                        className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-[2.0] break-words"
                      >
                        {renderArabicAwareLabel(row.title)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setReportTarget({
                          babId,
                          kind: 'lisan',
                          scope: selectedBina,
                          modeOrFormat: 'sambung',
                          questionId: `lisan:${babId}:${selectedBina}:sambung:${row.num}`,
                          questionLabel: `Sambung Suara #${row.num}: ${row.title}`,
                          scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${BINA_SCOPE_META[selectedBina].title}`,
                          modeLabel: MODE_META.sambung.label,
                        })
                      }
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#B45309] hover:bg-[#FEF3C7] text-xs font-semibold text-[#475569] hover:text-[#92400E] shrink-0 transition-colors"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      Laporkan
                    </button>
                  </div>
                  <div className="p-3.5 space-y-2.5">
                    <div className="rounded-lg bg-[#FAF8F4] border border-[#E7E4DE] px-3 py-2 space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                        Bacaan Awal Audio ({row.promptItems.length} shighat)
                      </div>
                      <div
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-lg text-[#0F172A] leading-[2.0] text-right flex flex-wrap gap-1.5"
                      >
                        {row.promptItems.map((w, wi) => (
                          <span
                            key={wi}
                            className="inline-block px-2 py-0.5 rounded bg-white border border-[#D6D3CD]"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2 space-y-1">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                        Kunci Sambungan ({row.expectedReply.length} shighat)
                      </div>
                      <div
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-lg font-bold text-[#065F46] leading-[2.0] text-right flex flex-wrap gap-1.5"
                      >
                        {row.expectedReply.map((w, wi) => (
                          <span
                            key={wi}
                            className="inline-block px-2 py-0.5 rounded bg-white border border-[#A7F3D0]"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {modeId === 'gundul' && (
            <div className="space-y-3">
              {koreksiRows.map((row) => (
                <div
                  key={row.num}
                  className="rounded-lg border border-[#D6D3CD] bg-white overflow-hidden"
                >
                  <div className="px-3.5 py-2 bg-[#FAF8F4] border-b border-[#E7E4DE] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0 flex-1">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#065F46] text-white text-[11px] font-semibold shrink-0 mt-1 tabular-nums">
                        {row.num}
                      </span>
                      <span
                        dir="auto"
                        className="text-xs sm:text-sm font-semibold text-[#0F172A] leading-[2.0] break-words"
                      >
                        {renderArabicAwareLabel(row.label)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {row.errors.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[11px] font-semibold text-[#92400E]">
                          {row.errors.length} Koreksi
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setReportTarget({
                            babId,
                            kind: 'lisan',
                            scope: selectedBina,
                            modeOrFormat: 'gundul',
                            questionId: `lisan:${babId}:${selectedBina}:gundul:${row.num}`,
                            questionLabel: `Koreksi Tashrif #${row.num}: ${row.label}`,
                            scopeLabel: `${babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'} · ${BINA_SCOPE_META[selectedBina].title}`,
                            modeLabel: MODE_META.gundul.label,
                          })
                        }
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#B45309] hover:bg-[#FEF3C7] text-xs font-semibold text-[#475569] hover:text-[#92400E] transition-colors"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        Laporkan
                      </button>
                    </div>
                  </div>

                  <div className="p-3.5 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div className="rounded-lg bg-[#FEF3C7] border border-[#FDE68A] px-3.5 py-2.5 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#92400E]">
                          Audio Soal (Terdapat Kesalahan)
                        </div>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg sm:text-xl text-[#0F172A] leading-[2.1] text-right"
                        >
                          {row.spokenSentence}
                        </div>
                      </div>
                      <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3.5 py-2.5 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                          Kalimat Benar (Kunci)
                        </div>
                        <div
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-lg sm:text-xl font-bold text-[#065F46] leading-[2.1] text-right"
                        >
                          {row.correctSentence}
                        </div>
                      </div>
                    </div>

                    {row.artiId && (
                      <div
                        dir="ltr"
                        lang="id"
                        className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] px-3.5 py-2.5 space-y-1 text-left"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                          Arti Kalimat
                        </div>
                        <p dir="ltr" lang="id" className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">
                          {row.artiId}
                        </p>
                      </div>
                    )}

                    {row.errors.length > 0 && (
                      <div className="pt-2 border-t border-[#E7E4DE] flex flex-wrap gap-2">
                        {row.errors.map((err, ei) => (
                          <div
                            key={ei}
                            className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#E7E4DE] bg-[#FAF8F4] px-2.5 py-1.5 text-xs"
                          >
                            <span className="font-semibold text-[#475569]">{err.shighatLabel}:</span>
                            <span className="inline-flex items-center gap-1 bg-[#FEF2F2] border border-[#FECACA] px-2 py-0.5 rounded">
                              <span className="text-[11px] font-sans font-semibold text-[#991B1B]">
                                Salah
                              </span>
                              <span
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-base text-[#991B1B] leading-[2.0]"
                              >
                                {err.wrongWord}
                              </span>
                            </span>
                            <span className="text-[#475569] font-bold" aria-hidden="true">→</span>
                            <span className="inline-flex items-center gap-1 bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 rounded">
                              <span className="text-[11px] font-sans font-semibold text-[#065F46]">
                                Benar
                              </span>
                              <span
                                dir="rtl"
                                lang="ar"
                                className="font-arabic text-base font-bold text-[#065F46] leading-[2.0]"
                              >
                                {err.correctWord}
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSubmittedLockStage = () => {
    const saved = lisanScores[scoreKey];
    return (
      <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 text-center space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white border border-[#A7F3D0] text-[#065F46]">
          <Lock className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <div className="text-sm sm:text-base font-semibold text-[#065F46]">
            {saved ? 'Ujian Lisan Sudah Dinilai' : 'Jawaban Ujian Lisan Sudah Dikirim'}
          </div>
          <p className="text-xs sm:text-sm text-[#065F46] max-w-md mx-auto leading-relaxed">
            Rekaman audio untuk paket{' '}
            <strong>
              {MODE_META[activeMode].label} · {BINA_SCOPE_META[selectedBina].title}
            </strong>{' '}
            sudah tersimpan di database{saved ? '' : ' untuk dinilai pengajar'} dan{' '}
            <strong>tidak dapat diulang kembali</strong>.
          </p>
        </div>
        {saved && (
          <div className="max-w-md mx-auto rounded-lg border border-[#A7F3D0] bg-white px-4 py-3 text-left space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#475569]">Nilai Ujian Lisan</span>
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-semibold tabular-nums border ${
                  saved.score >= PASSING_SCORE
                    ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                    : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                }`}
              >
                {saved.score}/100 · {saved.score >= PASSING_SCORE ? 'Lulus' : 'Perlu Penguatan'}
              </span>
            </div>
            {saved.note && (
              <div className="pt-1.5 border-t border-[#E7E4DE] text-xs text-[#475569] leading-relaxed">
                <span className="font-semibold text-[#0F172A]">Catatan Pengajar: </span>
                {saved.note}
              </div>
            )}
          </div>
        )}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowSubmittedKey((v) => !v)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#065F46] bg-white hover:bg-[#ECFDF5] text-[#065F46] text-xs font-semibold transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{showSubmittedKey ? 'Sembunyikan Kunci Jawaban' : 'Lihat Kunci Jawaban'}</span>
            {showSubmittedKey ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
        {showSubmittedKey && <div className="max-w-2xl mx-auto pt-1">{renderSubmittedAnswerKey(activeMode)}</div>}
      </div>
    );
  };

  const renderAdminGradingPanel = () => {
    const getRecBabId = (r: AdminLisanRecordingItem): Reguler2BabId =>
      r.babId ?? (r.scoreKey.startsWith('r2-bab-2:') ? 'r2-bab-2' : 'r2-bab-1');
    const getRecBinaLabel = (r: AdminLisanRecordingItem, recBabId: Reguler2BabId): string =>
      REGULER2_BAB_META[recBabId]?.binaLabels[r.bina] ??
      BINA_SCOPE_META[r.bina as LisanBinaScope]?.title ??
      r.bina;

    const selectRecordingForGrading = (
      rec: AdminLisanRecordingItem,
      preserveInputs = false
    ) => {
      if (aiGradingKey !== null) return;
      const recBabId = getRecBabId(rec);
      if (phase === 'session') {
        stopAllTimers();
        if (isRecordingRef.current) {
          stopRecording(true);
        }
        setFcRunning(false);
        setFcSpeaking(false);
        setCrPhase('idle');
        setKtPhase('idle');
      }
      setSelectedBina(rec.bina as LisanBinaScope);
      setActiveMode(rec.mode);
      setGradingTarget({
        babId: recBabId,
        studentId: rec.studentId,
        studentName: rec.studentName,
      });
      if (!preserveInputs) {
        setScoreInput(rec.score !== null ? String(rec.score) : '');
        setNoteInput(rec.note || '');
      }
      setAiGradeError(null);
    };

    const handleGradeWithAi = async (rec: AdminLisanRecordingItem) => {
      if (!canGradeLisan || aiGradingKey !== null) return;
      const recBabId = getRecBabId(rec);
      const recUniqueKey = `${rec.studentId}:${rec.scoreKey}`;
      const isAlreadySelected =
        gradingTarget?.studentId === rec.studentId &&
        rec.scoreKey ===
          makeReguler2ScoreKey(gradingTarget.babId, selectedBina, activeMode);

      selectRecordingForGrading(rec, isAlreadySelected);
      setAiGradingKey(recUniqueKey);
      setAiGradeError(null);
      try {
        const result = await gradeReguler2LisanWithAi({
          studentId: rec.studentId,
          scoreKey: rec.scoreKey,
        });
        setScoreInput(String(result.score));
        setNoteInput(result.summaryNote);
        setAiGradeResult({
          ...result,
          studentId: rec.studentId,
          studentName: rec.studentName,
          scoreKey: rec.scoreKey,
          itemSummary: `${MODE_LABEL_MAP[rec.mode] ?? rec.mode} · ${getRecBinaLabel(rec, recBabId)}`,
        });
      } catch (err) {
        setAiGradeError(
          err instanceof Error
            ? err.message
            : 'Gagal menganalisis audio dengan Gemini AI. Silakan coba lagi.'
        );
      } finally {
        setAiGradingKey(null);
      }
    };

    const visibleRecs = adminRecordings.filter((r) => {
      const recBab = getRecBabId(r);
      if (adminRecBabFilter !== 'all' && recBab !== adminRecBabFilter) return false;
      if (!adminRecFilterAll && r.scoreKey !== scoreKey) return false;
      return true;
    });

    const selectedTargetScoreKey = gradingTarget
      ? makeReguler2ScoreKey(gradingTarget.babId, selectedBina, activeMode)
      : null;
    const selectedAdminRec =
      gradingTarget && selectedTargetScoreKey
        ? adminRecordings.find(
            (r) =>
              r.studentId === gradingTarget.studentId &&
              r.scoreKey === selectedTargetScoreKey
          ) ?? null
        : null;
    const isAiBusy = aiGradingKey !== null;
    const activeAiResult =
      aiGradeResult &&
      (!gradingTarget ||
        (aiGradeResult.studentId === gradingTarget.studentId &&
          aiGradeResult.scoreKey === selectedTargetScoreKey))
        ? aiGradeResult
        : null;

    const confidenceBadgeMeta: Record<
      GradeLisanAiResponse['confidence'],
      { label: string; className: string }
    > = {
      high: {
        label: 'Keyakinan Tinggi',
        className: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]',
      },
      medium: {
        label: 'Keyakinan Sedang',
        className: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
      },
      low: {
        label: 'Keyakinan Rendah',
        className: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      },
    };

    return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
      {/* Kolom Kiri (7/12): Daftar Rekaman Santri Tersimpan di Database */}
      <div className="xl:col-span-7 rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] overflow-hidden">
        <div className="px-4 py-3 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
              <Database className="w-3.5 h-3.5 text-[#065F46]" />
              Rekaman Santri di Database ({visibleRecs.length})
            </div>
            <p className="text-[11px] text-[#475569] mt-0.5">
              Putar langsung, koreksi otomatis dengan Gemini AI, atau pilih santri untuk dinilai manual.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-[#D6D3CD] bg-white p-0.5 text-[11px]">
              {(
                [
                  { id: 'all', label: 'Semua Bab' },
                  { id: 'r2-bab-1', label: 'Bab 1' },
                  { id: 'r2-bab-2', label: 'Bab 2' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAdminRecBabFilter(opt.id)}
                  className={`min-h-[40px] px-2.5 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap ${
                    adminRecBabFilter === opt.id
                      ? 'bg-[#065F46] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setAdminRecFilterAll((v) => !v)}
              className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#475569] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
            >
              {adminRecFilterAll ? 'Semua Mode' : MODE_LABEL_MAP[activeMode]}
            </button>
            <button
              type="button"
              onClick={() => void loadAdminRecordings()}
              disabled={adminRecLoading}
              className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#065F46] hover:bg-[#ECFDF5] disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${adminRecLoading ? 'animate-spin' : ''}`} />
              Muat Ulang
            </button>
          </div>
        </div>

        <div className="p-3.5 space-y-2.5">
          {adminRecError && (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
            >
              {adminRecError}
            </div>
          )}

          {visibleRecs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D6D3CD] bg-white px-4 py-6 text-center text-xs text-[#475569]">
              {adminRecLoading
                ? 'Memuat rekaman dari database...'
                : 'Belum ada rekaman santri tersimpan di database untuk filter ini.'}
            </div>
          ) : (
            <div className="space-y-2.5 xl:max-h-[540px] xl:overflow-y-auto xl:pr-1">
              {visibleRecs.map((rec) => {
                const recBabId = getRecBabId(rec);
                const recUniqueKey = `${rec.studentId}:${rec.scoreKey}`;
                const binaDisplayLabel = getRecBinaLabel(rec, recBabId);
                const isSelected =
                  gradingTarget?.studentId === rec.studentId &&
                  rec.scoreKey ===
                    makeReguler2ScoreKey(gradingTarget.babId, selectedBina, activeMode);
                const isThisGrading = aiGradingKey === recUniqueKey;
                return (
                  <div
                    key={recUniqueKey}
                    className={`rounded-xl border p-3.5 bg-white flex flex-col gap-2.5 transition-colors ${
                      isSelected
                        ? 'border-[#065F46] bg-[#ECFDF5]'
                        : 'border-[#D6D3CD] hover:border-[#065F46]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[#0F172A]">
                          <span className="truncate">{rec.studentName}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[11px] font-semibold border ${
                              recBabId === 'r2-bab-2'
                                ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                                : 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                            }`}
                          >
                            {recBabId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
                          </span>
                          {rec.studentKelas ? (
                            <span className="font-normal text-[#475569]">
                              · {rec.studentKelas} {rec.studentGender}
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[11px] text-[#475569] mt-0.5">
                          {MODE_LABEL_MAP[rec.mode] ?? rec.mode} · {binaDisplayLabel} ·{' '}
                          <span className="tabular-nums">{formatTimer(rec.durationSec)}</span> ·{' '}
                          <span className="tabular-nums">{rec.updatedAt}</span>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums shrink-0 border ${
                          rec.score !== null
                            ? rec.score >= PASSING_SCORE
                              ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                              : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                            : 'bg-[#F4F0EA] text-[#475569] border-[#D6D3CD]'
                        }`}
                      >
                        {rec.score !== null ? `Nilai: ${rec.score}` : 'Belum Dinilai'}
                      </span>
                    </div>
                    {rec.note && (
                      <div className="rounded-lg bg-[#FAF8F4] border border-[#E7E4DE] px-2.5 py-1.5 text-[11px] text-[#475569] leading-relaxed">
                        <span className="font-semibold text-[#0F172A]">Catatan: </span>
                        {rec.note}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2">
                      <audio
                        controls
                        preload="none"
                        src={getLisanRecordingAudioUrl(rec.scoreKey, rec.studentId)}
                        className="h-11 w-full sm:w-[240px]"
                      />
                      <a
                        href={getLisanRecordingAudioUrl(rec.scoreKey, rec.studentId, true)}
                        download={rec.fileName}
                        aria-label={`Unduh rekaman ${rec.studentName}`}
                        className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#0F172A] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Unduh
                      </a>
                      {rec.gradingPrompt && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(rec.gradingPrompt);
                              setCopiedRecKey(recUniqueKey);
                              window.setTimeout(() => setCopiedRecKey(null), 2000);
                            } catch {
                              // ignore
                            }
                          }}
                          className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#475569] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
                        >
                          {copiedRecKey === recUniqueKey ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#065F46]" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Salin Prompt
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleGradeWithAi(rec)}
                        disabled={isAiBusy}
                        className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
                      >
                        {isThisGrading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Menganalisis...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Koreksi Gemini AI
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectRecordingForGrading(rec, false)}
                        disabled={isAiBusy}
                        className={`min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                          isSelected
                            ? 'bg-[#0F172A] text-white'
                            : 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]'
                        }`}
                      >
                        {isSelected ? 'Sedang Dinilai' : 'Nilai Manual'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Kolom Kanan (5/12): Panel Input Skor & Bantuan Penilaian (Sticky di Desktop) */}
      <div className="xl:col-span-5 xl:sticky xl:top-28 space-y-3">
        {/* Input & Simpan Skor Hasil Penilaian */}
        <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] overflow-hidden">
          <div className="px-4 py-3 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0F172A]">
              Input Skor · {activeItemSummary}
            </span>
            {gradingTarget ? (
              <span className="inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-semibold">
                {gradingTarget.studentName}
                <button
                  type="button"
                  disabled={isAiBusy}
                  onClick={() => {
                    if (isAiBusy) return;
                    setGradingTarget(null);
                    setAiGradeError(null);
                  }}
                  className="min-h-[40px] min-w-[40px] -my-2 -mr-1 inline-flex items-center justify-center rounded-lg text-[#065F46] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  title="Reset target santri"
                  aria-label="Reset target santri"
                >
                  ×
                </button>
              </span>
            ) : activeScoreEntry ? (
              <span className="text-[11px] text-[#475569] tabular-nums">
                Tersimpan {activeScoreEntry.updatedAt}
              </span>
            ) : null}
          </div>

          <div className="p-3.5 space-y-2.5">
            {scoreSyncError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]"
              >
                {scoreSyncError}
              </div>
            )}

            {isAiBusy && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#065F46]"
              >
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Menganalisis audio dengan Gemini AI...</span>
              </div>
            )}

            {aiGradeError && (
              <div
                role="alert"
                className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 flex items-start justify-between gap-2 text-xs text-[#991B1B]"
              >
                <div className="flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{aiGradeError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAiGradeError(null)}
                  aria-label="Tutup pesan error AI"
                  className="shrink-0 px-1.5 py-0.5 rounded hover:bg-[#FEE2E2] font-semibold"
                >
                  ×
                </button>
              </div>
            )}

            {selectedAdminRec && (
              <button
                type="button"
                onClick={() => void handleGradeWithAi(selectedAdminRec)}
                disabled={isAiBusy}
                className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5] disabled:opacity-60 disabled:cursor-not-allowed text-[#065F46] text-xs font-semibold transition-colors"
              >
                {isAiBusy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Menganalisis audio dengan Gemini AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    {activeAiResult ? 'Koreksi Ulang dengan Gemini AI' : 'Koreksi Gemini AI'}
                  </>
                )}
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <div className="sm:col-span-4">
                <input
                  type="number"
                  min={0}
                  max={100}
                  inputMode="numeric"
                  value={scoreInput}
                  onChange={(e) => setScoreInput(e.target.value)}
                  placeholder="Skor 0–100"
                  aria-label="Skor Ujian Lisan (0 sampai 100)"
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#8C877D] bg-white text-base sm:text-sm font-semibold text-[#0F172A] placeholder:text-[#475569] tabular-nums focus:ring-2 focus:ring-[#065F46]/20 focus:border-[#065F46]"
                />
              </div>
              <div className="sm:col-span-8">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Catatan singkat (opsional)..."
                  aria-label="Catatan hasil penilaian"
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg border border-[#8C877D] bg-white text-base sm:text-sm text-[#0F172A] placeholder:text-[#475569] focus:ring-2 focus:ring-[#065F46]/20 focus:border-[#065F46]"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveScore}
                disabled={
                  scoreInput.trim() === '' || Number(scoreInput) < 0 || Number(scoreInput) > 100
                }
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] disabled:bg-[#E7E4DE] disabled:text-[#475569] text-white text-xs font-semibold transition-colors"
              >
                {scoreSavedToast ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Tersimpan
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    Simpan Nilai
                  </>
                )}
              </button>
              {activeScoreEntry && (
                <button
                  type="button"
                  onClick={handleClearModeScore}
                  title="Hapus nilai mode ini"
                  aria-label="Hapus nilai mode ini"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-lg border border-[#D6D3CD] bg-white text-[#475569] hover:text-[#991B1B] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Kartu Hasil Evaluasi Lengkap Gemini AI */}
        {activeAiResult && (
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#A7F3D0] flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Hasil Evaluasi Gemini AI</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold tabular-nums border ${
                    activeAiResult.passed
                      ? 'bg-white text-[#065F46] border-[#A7F3D0]'
                      : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  }`}
                >
                  Skor {activeAiResult.score} · {activeAiResult.passed ? 'Lulus' : 'Belum Lulus'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                    confidenceBadgeMeta[activeAiResult.confidence].className
                  }`}
                >
                  {confidenceBadgeMeta[activeAiResult.confidence].label}
                </span>
              </div>
            </div>
            <div className="p-3.5 space-y-2.5 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[#475569]">
                <span className="font-semibold text-[#0F172A]">
                  {activeAiResult.studentName} · {activeAiResult.itemSummary}
                </span>
                <span className="tabular-nums">
                  {activeAiResult.model} ({activeAiResult.thinkingLevel})
                </span>
              </div>
              <div className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] p-3 text-xs text-[#0F172A] leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                {renderArabicAwareLabel(activeAiResult.detailedFeedback)}
              </div>
              <p className="text-[11px] text-[#065F46]">
                Skor dan catatan ringkas telah diisikan otomatis ke form di atas. Tinjau kembali lalu
                klik <strong>Simpan Nilai</strong> untuk menyimpan ke database.
              </p>
            </div>
          </div>
        )}

        {/* Fallback Manual: Bantuan Penilaian Gemini Web (Ringkas / Collapsible) */}
        <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowManualGeminiWeb((v) => !v)}
            aria-expanded={showManualGeminiWeb}
            className="w-full px-4 py-2.5 bg-[#F4F0EA] hover:bg-[#ECE7DF] flex items-center justify-between gap-2 text-left transition-colors"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
              <ExternalLink className="w-3.5 h-3.5 text-[#065F46]" />
              <span>Alternatif Manual: Gemini Web &amp; Salin Prompt</span>
            </div>
            {showManualGeminiWeb ? (
              <ChevronUp className="w-4 h-4 text-[#475569]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#475569]" />
            )}
          </button>

          {showManualGeminiWeb && (
            <div className="p-3.5 space-y-2.5 border-t border-[#D6D3CD]">
              <p className="text-[11px] text-[#475569] leading-relaxed">
                Jika ingin mengoreksi manual, unduh audio santri di kiri, salin prompt kunci
                penilaian, lalu upload ke Gemini Web.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#065F46] text-white text-xs font-semibold hover:bg-[#064E3B] transition-colors"
                >
                  {promptCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin Prompt
                    </>
                  )}
                </button>
                <a
                  href="https://gemini.google.com/app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#A7F3D0] bg-white text-[#065F46] text-xs font-semibold hover:bg-[#ECFDF5] transition-colors"
                >
                  <span>Gemini Web</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowPromptPreview((v) => !v)}
                  className="min-h-[40px] inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-white text-[#475569] text-xs font-semibold hover:border-[#065F46] hover:text-[#065F46] transition-colors"
                >
                  {showPromptPreview ? 'Tutup Prompt' : 'Lihat Prompt'}
                  {showPromptPreview ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {showPromptPreview && (
                <pre className="whitespace-pre-wrap rounded-lg border border-[#D6D3CD] bg-white p-3 text-xs text-[#0F172A] font-sans leading-relaxed max-h-52 overflow-y-auto">
                  {geminiGradingPrompt}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    );
  };

  const renderModeRecorder = () => {
    const step1Done = Boolean(activeRecording) && !isRecording;
    const isPendingConfirm = step1Done && activeRecording?.uploadStatus === 'pending';
    const isSavedInDb = step1Done && activeRecording?.uploadStatus === 'saved';
    return (
      <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-4 space-y-3">
        {/* Micro-stepper alur 3 langkah */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold border-b border-[#D6D3CD] pb-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border ${
                isRecording
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : step1Done
                    ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                    : 'bg-[#065F46] border-[#065F46] text-white'
              }`}
            >
              {step1Done ? <Check className="w-3 h-3" /> : null}
              1. Rekam Suara
            </span>
            <span className="text-[#475569]" aria-hidden="true">→</span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border ${
                isSavedInDb
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                  : step1Done
                    ? 'bg-[#B45309] border-[#B45309] text-white'
                    : 'bg-white border-[#D6D3CD] text-[#475569]'
              }`}
            >
              {isSavedInDb ? <Check className="w-3 h-3" /> : null}
              2. Konfirmasi &amp; Kirim
            </span>
            <span className="text-[#475569]" aria-hidden="true">→</span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded border ${
                isSavedInDb
                  ? 'bg-[#065F46] border-[#065F46] text-white'
                  : 'bg-white border-[#D6D3CD] text-[#475569]'
              }`}
            >
              3. Dinilai Pengajar
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46] text-[11px] font-semibold">
            <Mic className="w-3 h-3" />
            <span>Rekam Full Otomatis</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isRecording && !isRecordingPaused
                  ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] animate-pulse'
                  : isRecording && isRecordingPaused
                    ? 'bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E]'
                    : isPendingConfirm
                      ? 'bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E]'
                      : activeRecording
                        ? 'bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]'
                        : 'bg-white border border-[#D6D3CD] text-[#475569]'
              }`}
            >
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#0F172A]">
                  Rekam Audio · {MODE_LABEL_MAP[activeMode]}
                </span>
                <span className="text-xs font-semibold text-[#065F46] tabular-nums">
                  {isRecording
                    ? formatTimer(recSeconds)
                    : activeRecording
                      ? formatTimer(activeRecording.durationSec)
                      : '00:00'}
                </span>
                {isRecording && !isRecordingPaused && (
                  <span className="px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold">
                    ● Merekam Otomatis
                  </span>
                )}
                {isRecording && isRecordingPaused && (
                  <span className="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-semibold">
                    Jeda · AI Berbicara
                  </span>
                )}
                {isPendingConfirm && (
                  <span className="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-semibold">
                    Menunggu Konfirmasi Kirim
                  </span>
                )}
                {activeRecording && !isRecording && activeRecording.uploadStatus === 'uploading' && (
                  <span className="px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-semibold">
                    Mengirim ke Database...
                  </span>
                )}
                {activeRecording && !isRecording && activeRecording.uploadStatus === 'error' && (
                  <span className="px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold">
                    Gagal Simpan ke Database
                  </span>
                )}
                {activeRecording && !isRecording && activeRecording.uploadStatus === 'saved' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold">
                    <Database className="w-3 h-3" />
                    Tersimpan di Database · {activeRecording.recordedAt}
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-0.5 ${
                  recError || activeRecording?.uploadStatus === 'error'
                    ? 'text-[#991B1B] font-medium'
                    : 'text-[#475569]'
                }`}
              >
                {recError
                  ? recError
                  : isRecording && isRecordingPaused
                    ? 'Rekaman dijeda sejenak saat suara AI membacakan soal berikutnya...'
                    : isRecording
                      ? `Sedang merekam ${MODE_LABEL_MAP[activeMode]} secara otomatis — akan berhenti saat semua soal selesai.`
                      : isPendingConfirm
                        ? 'Dengarkan hasil rekaman Anda terlebih dahulu, lalu pilih lanjut kirim untuk dinilai atau ulangi rekaman.'
                        : activeRecording?.uploadStatus === 'uploading'
                          ? 'Sedang mengirim dan menyimpan rekaman suara ke database...'
                          : activeRecording?.uploadStatus === 'error'
                            ? activeRecording.uploadError ||
                              'Gagal menyimpan rekaman ke database. Tekan Simpan Ulang.'
                            : activeRecording
                              ? `Rekaman ${MODE_LABEL_MAP[activeMode]} sudah terkirim & tersimpan di database untuk dinilai pengajar.`
                              : `Rekaman dimulai & berhenti otomatis mengikuti suara AI (${MODE_LABEL_MAP[activeMode]} · ${BINA_SCOPE_META[selectedBina].title}).`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {recError && !isRecording && (
              <button
                type="button"
                onClick={() => void prepareAutoMicStream()}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] transition-colors"
              >
                <Mic className="w-3.5 h-3.5" />
                Izinkan Mikrofon
              </button>
            )}
            {activeRecording && !isRecording && (
              <>
                <audio controls src={activeRecording.url} className="h-11 w-full sm:w-[240px]" />
                {activeRecording.uploadStatus === 'error' && activeRecording.blob && (
                  <button
                    type="button"
                    onClick={handleConfirmSubmitRecording}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] transition-colors"
                  >
                    <Database className="w-3.5 h-3.5" />
                    Simpan Ulang
                  </button>
                )}
                {!isPendingConfirm && (!isSavedInDb || canGradeLisan) && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRecording(scoreKey)}
                    title={`Hapus rekaman ${MODE_LABEL_MAP[activeMode]}`}
                    aria-label={`Hapus rekaman ${MODE_LABEL_MAP[activeMode]}`}
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center p-2 rounded-lg border border-[#D6D3CD] bg-white text-[#475569] hover:text-[#991B1B] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Konfirmasi kirim rekaman untuk dinilai atau ulangi */}
        {isPendingConfirm && activeRecording?.blob && (
          <div className="rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-[#92400E]">
                Konfirmasi Pengiriman Rekaman
              </div>
              <p className="text-xs text-[#92400E] leading-relaxed">
                Apakah rekaman <strong>{MODE_LABEL_MAP[activeMode]}</strong> ini lanjut dikirim ke
                database untuk dinilai pengajar, atau mau mengulang rekaman?
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRetryRecording}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#B45309] hover:text-[#92400E] text-xs font-semibold text-[#0F172A] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ulangi Rekaman
              </button>
              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(true)}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Lanjut Kirim untuk Dinilai
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const geminiGradingPrompt = useMemo(() => {
    const header = [
      `Assalamu'alaikum. Tolong nilai rekaman audio Ujian Lisan Ilmu Shorof Reguler 2 (${babMeta.shortTitle}, ${babMeta.shighatBadge}, KKM ${PASSING_SCORE}) yang saya unggah ini.`,
      'Berikan penilaian dalam bahasa Indonesia secara jelas, objektif, dan terstruktur.',
      '',
    ];

    let body: string[] = [];
    if (activeMode === 'flashcard') {
      const list = fcDeck
        .map(
          (c, i) =>
            `${i + 1}. Fi'il Madhi: ${c.promptAr} → Target: ${c.shighatLabelId} (${c.shighatLabelAr}) | Kunci: ${c.answerAr}`
        )
        .join('\n');
      body = [
        `Mode: Flashcard Kilat (${activeItemSummary})`,
        `Daftar ${fcDeck.length} Kartu & Kunci Jawaban Resmi (${Math.round(100 / Math.max(1, fcDeck.length))} poin per kartu = 100):`,
        list,
      ];
    } else if (activeMode === 'sambung') {
      const list = filteredSambungItems
        .map(
          (item, i) =>
            `${i + 1}. ${item.title} | Bacaan Awal (${item.promptItems.length} shighat): ${item.promptItems.join(' - ')} → Target Sambungan (${item.expectedReply.length} shighat): ${item.expectedReply.join(' - ')}`
        )
        .join('\n');
      body = [
        `Mode: Sambung Suara (${BINA_SCOPE_META[selectedBina].title} · ${filteredSambungItems.length} Soal Otomatis)`,
        `Daftar ${filteredSambungItems.length} Soal & Kunci Sambungan (${Math.round(100 / Math.max(1, filteredSambungItems.length))} poin per soal = 100):`,
        list,
      ];
    } else {
      const list = filteredKoreksiItems
        .map((item, i) => {
          const errs = item.errors
            .map((err) => `${err.shighatLabel}: Salah "${err.wrongWord}" → Benar "${err.correctWord}"`)
            .join('; ');
          return `${i + 1}. ${item.label} | Audio: ${item.spokenSentence} | Benar: ${item.correctSentence} | Koreksi: ${errs} | Arti: ${item.artiId}`;
        })
        .join('\n');
      body = [
        `Mode: Koreksi Tashrif (${BINA_SCOPE_META[selectedBina].title} · ${filteredKoreksiItems.length} Soal Otomatis)`,
        `Daftar ${filteredKoreksiItems.length} Kalimat & Kunci Pembetulan (bobot 70% ketepatan koreksi + 30% kelancaran pelafalan):`,
        list,
      ];
    }

    const footer = [
      '',
      'Format output penilaian yang diminta:',
      `1. **Skor Akhir (0–100)** dan status (**LULUS** jika >= ${PASSING_SCORE}, atau **BELUM LULUS**).`,
      '2. **Evaluasi per item/kata**: sebutkan mana yang sudah tepat harakat & pelafalannya, dan mana yang keliru atau terlewat.',
      '3. **Catatan Perbaikan Singkat** (2–3 poin konkret untuk latihan ulang).',
    ];

    return [...header, ...body, ...footer].join('\n');
  }, [babId, babMeta, activeMode, selectedBina, activeItemSummary, fcDeck, filteredSambungItems, filteredKoreksiItems]);

  useEffect(() => {
    geminiGradingPromptRef.current = geminiGradingPrompt;
  }, [geminiGradingPrompt]);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(geminiGradingPrompt);
      setPromptCopied(true);
      window.setTimeout(() => setPromptCopied(false), 2500);
    } catch {
      setShowPromptPreview(true);
    }
  };

  const handleSaveScore = async () => {
    const parsed = Number(scoreInput);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) return;
    setScoreSyncError(null);
    try {
      const res = await saveReguler2LisanScoreToServer({
        babId: gradingTarget?.babId ?? babId,
        bina: selectedBina,
        mode: activeMode,
        score: Math.round(parsed),
        note: noteInput.trim(),
        itemLabel: activeItemSummary,
        studentId: gradingTarget?.studentId,
      });
      if (!gradingTarget) {
        setLisanScores((prev) => ({
          ...prev,
          [res.scoreKey]: res.entry,
        }));
      } else {
        void loadAdminRecordings();
      }
      window.dispatchEvent(new Event('reguler2-scores-updated'));
      setScoreSavedToast(true);
      window.setTimeout(() => setScoreSavedToast(false), 2500);
    } catch (err) {
      setScoreSyncError(
        err instanceof Error ? err.message : 'Gagal menyimpan nilai lisan ke server.'
      );
    }
  };

  const handleClearModeScore = async () => {
    setScoreSyncError(null);
    try {
      await deleteReguler2LisanScoreFromServer({
        babId: gradingTarget?.babId ?? babId,
        bina: selectedBina,
        mode: activeMode,
        studentId: gradingTarget?.studentId,
      });
      if (!gradingTarget) {
        setLisanScores((prev) => {
          const updated: LisanScoreMap = { ...prev };
          delete updated[scoreKey];
          return updated;
        });
      } else {
        void loadAdminRecordings();
      }
      setScoreInput('');
      setNoteInput('');
      window.dispatchEvent(new Event('reguler2-scores-updated'));
    } catch (err) {
      setScoreSyncError(
        err instanceof Error ? err.message : 'Gagal menghapus nilai lisan di server.'
      );
    }
  };

  const lisanSummary = useMemo(() => {
    const entries = (['flashcard', 'sambung', 'gundul'] as LisanMode[])
      .map((m) => lisanScores[makeReguler2ScoreKey(babId, selectedBina, m)])
      .filter(Boolean) as LisanScoreEntry[];
    const avg =
      entries.length > 0
        ? Math.round(entries.reduce((sum, e) => sum + e.score, 0) / entries.length)
        : null;
    return {
      completed: entries.length,
      avg,
      passed: avg !== null && avg >= PASSING_SCORE,
    };
  }, [babId, lisanScores, selectedBina]);

  const renderRefTable = () => (
    <div className="space-y-1.5">
      <div className="sm:hidden text-xs font-medium text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg px-2.5 py-1.5 text-center">
        ← Geser tabel ke kiri/kanan untuk melihat semua {activeShighatColumns.length} kolom →
      </div>
      <div className="overflow-x-auto rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-2.5">
        <table className="w-full text-right border-collapse" dir="rtl" lang="ar">
          <thead>
            <tr className="border-b border-[#D6D3CD] text-xs text-[#0F172A]">
              <th className="sticky right-0 z-10 bg-[#F4F0EA] py-2 px-2.5 font-bold border-l border-[#D6D3CD] shadow-[-2px_0_4px_-2px_rgba(15,23,42,0.08)]">
                البناء
              </th>
              {activeShighatColumns.map((col) => (
                <th key={col.key} className="py-2 px-2.5 font-bold whitespace-nowrap leading-[2.0] bg-[#F4F0EA]">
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
                  className={`sticky right-0 z-10 py-2 px-2.5 text-xs font-sans font-semibold text-[#0F172A] whitespace-nowrap border-l border-[#D6D3CD] shadow-[-2px_0_4px_-2px_rgba(15,23,42,0.08)] ${
                    row.id === 'wazan' ? 'bg-[#ECFDF5]' : 'bg-white'
                  }`}
                >
                  {row.id === 'wazan' ? 'الميزان (Wazan)' : row.binaAr}
                </td>
                {activeShighatColumns.map((col) => (
                  <td
                    key={col.key}
                    className="py-2 px-2.5 text-base sm:text-lg text-[#0F172A] whitespace-nowrap leading-[2.0]"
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
  );

  // =========================================================================
  // RENDER: SUPERADMIN RESULTS-ONLY DASHBOARD (Tanpa Form Pengerjaan Ujian)
  // =========================================================================
  if (resultsOnly && canGradeLisan) {
    const gradedCount = adminRecordings.filter((r) => r.score !== null).length;
    const ungradedCount = adminRecordings.length - gradedCount;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-[#D6D3CD] bg-white px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
              Total Rekaman
            </div>
            <div className="text-xl font-semibold text-[#0F172A] tabular-nums mt-0.5">
              {adminRecordings.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
              Sudah Dinilai
            </div>
            <div className="text-xl font-semibold text-[#065F46] tabular-nums mt-0.5">
              {gradedCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#92400E]">
              Belum Dinilai
            </div>
            <div className="text-xl font-semibold text-[#92400E] tabular-nums mt-0.5">
              {ungradedCount}
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5">
          {renderAdminGradingPanel()}
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: LOBBY (Selaras dengan tampilan Ujian Utama Bab 1)
  // =========================================================================
  if (phase === 'lobby') {
    return (
      <div className="space-y-5">
        {!embedded && (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 pb-6 border-b border-[#D6D3CD]">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#065F46]">
                  Evaluasi Pelafalan &amp; Hafalan
                </span>
                {canGradeLisan ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#FEF3C7] border border-[#FDE68A] px-2.5 py-0.5 text-[11px] font-semibold text-[#92400E]">
                    <Lock className="w-3 h-3" />
                    Mode Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 text-[11px] font-semibold text-[#065F46]">
                    Ujian Resmi Reguler 2
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0F172A] tracking-tight">
                Ujian Lisan {babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
              </h1>
              <p className="text-sm text-[#475569]">
                Pilih kelompok Bina&apos;, tentukan mode latihan lisan, dan rekam bacaan tashrif untuk dinilai admin. Nilai otomatis masuk ke {babMeta.title}.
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
        )}

        {/* Main Ujian Lisan Workspace (Kitab-Cetak) */}
        <div className="space-y-5">
          {!embedded && showRefTable && renderRefTable()}

          {/* Scope & Jenis Soal Picker (12-col split identical to Ujian Tulisan) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 1. Pilih Cakupan Bina' (7 cols) */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  1. Pilih Cakupan Bina&apos; (Ujian Lisan)
                </h3>
                {!embedded && (
                  <button
                    type="button"
                    onClick={() => setShowRefTable((v) => !v)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D6D3CD] bg-white hover:border-[#065F46] hover:text-[#065F46] px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#065F46]" />
                    <span>Tabel Kitab</span>
                    {showRefTable ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {babMeta.binaIds.map((binaId) => {
                  const active = selectedBina === binaId;
                  const title = babMeta.binaLabels[binaId] ?? binaId;
                  const verbs = babMeta.binaVerbsAr[binaId] ?? '';
                  return (
                    <button
                      key={binaId}
                      type="button"
                      onClick={() => handleSelectBina(binaId)}
                      className={`h-full rounded-xl p-4 text-left flex flex-col justify-between gap-2.5 transition-colors ${
                        active
                          ? 'border-2 border-[#065F46] bg-[#ECFDF5]'
                          : 'border border-[#D6D3CD] bg-white hover:border-[#065F46]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold text-[#0F172A] block">{title}</span>
                          <span className="text-xs font-medium text-[#475569] tabular-nums">
                            15 Soal Lisan
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 rounded-full shrink-0 ${
                            active
                              ? 'bg-[#065F46] text-white'
                              : 'border border-[#D6D3CD] bg-white'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                      <div
                        dir="rtl"
                        lang="ar"
                        className="pt-2 border-t border-[#E7E4DE] font-arabic text-lg sm:text-xl text-[#0F172A] text-right leading-[2.0]"
                      >
                        {verbs}
                      </div>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handleSelectBina('all')}
                  className={`sm:col-span-2 rounded-xl p-4 text-left flex items-center justify-between gap-4 transition-colors ${
                    selectedBina === 'all'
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
                        15 Soal
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mt-1">
                      {babMeta.allScopeSubtitle}
                    </p>
                  </div>
                  {selectedBina === 'all' && <Check className="w-5 h-5 text-[#065F46] shrink-0" />}
                </button>
              </div>
            </div>

            {/* 2. Pilih Jenis Soal (5 cols) */}
            <div className="lg:col-span-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">2. Pilih Jenis Ujian Lisan</h3>
                <span className="text-xs font-medium text-[#475569]">
                  {totalLisanBankSize} bank soal
                </span>
              </div>
              <div className="space-y-2.5">
                {(['sambung', 'flashcard', 'gundul'] as const).map((modeId) => {
                  const active = activeMode === modeId;
                  const modeKey = makeReguler2ScoreKey(babId, selectedBina, modeId);
                  const savedEntry = lisanScores[modeKey];
                  const modeRec = recordings[modeKey];
                  return (
                    <button
                      key={modeId}
                      type="button"
                      onClick={() => handleSelectMode(modeId)}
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
                          <div className="text-sm font-semibold text-[#0F172A]">
                            {MODE_META[modeId].label}
                          </div>
                          <div className="text-xs text-[#475569] tabular-nums">
                            {MODE_META[modeId].countLabel}
                            {savedEntry ? ` · Skor ${savedEntry.score}` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {modeRec && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded border tabular-nums ${
                              modeRec.uploadStatus === 'error'
                                ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                                : modeRec.uploadStatus === 'saved'
                                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                            }`}
                          >
                            <Mic className="w-3 h-3" />
                            {formatTimer(modeRec.durationSec)}
                          </span>
                        )}
                        {savedEntry ? (
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded border ${
                              savedEntry.score >= PASSING_SCORE
                                ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                            }`}
                          >
                            {savedEntry.score >= PASSING_SCORE ? 'Dinilai' : 'Ulangi'}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]">
                            Belum
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] p-3.5 space-y-1">
                <div className="text-xs font-semibold text-[#475569]">Deskripsi Jenis Terpilih</div>
                <p className="text-xs text-[#0F172A] leading-relaxed">
                  {MODE_META[activeMode].description}
                </p>
              </div>
            </div>
          </div>

          {/* Rekap Nilai & Rekaman Audio Ujian Lisan */}
          <div className="rounded-xl border border-[#D6D3CD] bg-white overflow-hidden">
            <div className="px-5 py-3 border-b border-[#D6D3CD] bg-[#F4F0EA] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#065F46]" />
                <span className="text-xs font-semibold text-[#0F172A]">
                  Rekap Nilai &amp; Audio Ujian Lisan · {BINA_SCOPE_META[selectedBina].title} (KKM{' '}
                  {PASSING_SCORE})
                </span>
              </div>
              {lisanSummary.avg !== null ? (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold border ${
                    lisanSummary.passed
                      ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                      : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                  }`}
                >
                  Rata-rata: {lisanSummary.avg} ({lisanSummary.passed ? 'Lulus KKM' : 'Belum Lulus'}
                  ) · Masuk Ujian Utama
                </span>
              ) : (
                <span className="text-xs text-[#475569]">
                  {canGradeLisan
                    ? `Nilai yang disimpan otomatis masuk ke Nilai Akhir ${babMeta.title}`
                    : 'Rekam audio tiap jenis soal lalu konfirmasi kirim ke database untuk dinilai Admin Shorof'}
                </span>
              )}
            </div>

            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['sambung', 'flashcard', 'gundul'] as const).map((modeId) => {
                const key = makeReguler2ScoreKey(babId, selectedBina, modeId);
                const entry = lisanScores[key];
                const rec = recordings[key];
                const passed = entry ? entry.score >= PASSING_SCORE : false;
                return (
                  <div
                    key={modeId}
                    className="rounded-xl bg-[#FAF8F4] border border-[#D6D3CD] px-3.5 py-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold text-[#0F172A]">
                          {MODE_META[modeId].label}
                        </div>
                        <div className="text-xs text-[#475569]">
                          {rec ? `Audio ${formatTimer(rec.durationSec)}` : 'Belum direkam'}
                        </div>
                      </div>
                      <span
                        className={`text-base font-semibold tabular-nums ${
                          entry
                            ? passed
                              ? 'text-[#065F46]'
                              : 'text-[#92400E]'
                            : 'text-[#475569]'
                        }`}
                      >
                        {entry ? entry.score : '—'}
                      </span>
                    </div>
                    {entry?.note && (
                      <div className="rounded-lg bg-white border border-[#E7E4DE] px-2.5 py-2 text-[11px] text-[#475569] leading-relaxed">
                        <span className="font-semibold text-[#0F172A]">Catatan: </span>
                        {entry.note}
                      </div>
                    )}
                    {(rec?.uploadStatus === 'saved' || Boolean(entry)) && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedLobbyKeyMode((prev) => (prev === modeId ? null : modeId))
                        }
                        className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#065F46] bg-white hover:bg-[#ECFDF5] text-[#065F46] text-xs font-semibold transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>
                          {expandedLobbyKeyMode === modeId
                            ? 'Tutup Kunci Jawaban'
                            : 'Lihat Kunci Jawaban'}
                        </span>
                      </button>
                    )}
                    {rec && (
                      <div className="flex items-center gap-1.5 pt-1 border-t border-[#D6D3CD]">
                        <span
                          className={`min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                            rec.uploadStatus === 'saved'
                              ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
                              : rec.uploadStatus === 'error'
                              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                              : 'bg-[#FEF3C7] border-[#FDE68A] text-[#92400E]'
                          }`}
                        >
                          <Database className="w-3.5 h-3.5 shrink-0" />
                          {rec.uploadStatus === 'saved'
                            ? 'Tersimpan di Database'
                            : rec.uploadStatus === 'uploading'
                            ? 'Mengirim ke Database...'
                            : rec.uploadStatus === 'error'
                            ? 'Gagal Simpan · Kirim Ulang'
                            : 'Belum Dikonfirmasi'}
                        </span>
                        {(rec.uploadStatus !== 'saved' || canGradeLisan) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteRecording(key)}
                            title={`Hapus rekaman ${MODE_META[modeId].label}`}
                            aria-label={`Hapus rekaman ${MODE_META[modeId].label}`}
                            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center p-2 rounded-lg border border-[#D6D3CD] bg-white text-[#475569] hover:text-[#991B1B] hover:border-[#FECACA] hover:bg-[#FEF2F2] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {expandedLobbyKeyMode && (
              <div className="px-4 pb-4">
                {renderSubmittedAnswerKey(expandedLobbyKeyMode)}
              </div>
            )}
          </div>

          {!examOpen && !canGradeLisan && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs font-medium text-[#92400E]"
            >
              <Lock className="w-4 h-4 text-[#92400E] shrink-0" />
              <span>
                Akses Ujian Lisan {babMeta.title} Reguler 2 sedang ditutup oleh pengajar.
                {isActiveModeSubmitted
                  ? ' Anda tetap dapat membuka rekaman dan kunci jawaban yang sudah dikirim.'
                  : ''}
              </span>
            </div>
          )}

          {/* Launch Bar (Identical to Ujian Tulisan) */}
          <div className="bg-white border border-[#D6D3CD] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] tabular-nums">
              <span>
                Jenis terpilih:{' '}
                <strong className="text-[#0F172A]">{MODE_META[activeMode].label}</strong>{' '}
                <span className="text-[#475569]">
                  (acak dari {lisanBankSizes[activeMode]} bank)
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                KKM: <strong className="text-[#065F46]">{PASSING_SCORE}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Audio terekam:{' '}
                <strong className="text-[#0F172A]">{recordedCountForBina} / 3</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={handleStartSession}
              disabled={!examOpen && !canGradeLisan && !isActiveModeSubmitted}
              className={`min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors shrink-0 disabled:bg-[#E7E4DE] disabled:text-[#475569] disabled:border-transparent ${
                isActiveModeSubmitted
                  ? 'bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#065F46] border border-[#A7F3D0]'
                  : 'bg-[#065F46] hover:bg-[#064E3B] text-white'
              }`}
            >
              {isActiveModeSubmitted ? (
                <>
                  <Lock className="w-4 h-4" />
                  Jawaban Sudah Dikirim · Lihat Rekaman
                </>
              ) : !examOpen && !canGradeLisan ? (
                <>
                  <Lock className="w-4 h-4" />
                  Ujian Lisan Sedang Ditutup
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Mulai Ujian Lisan {babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}
                </>
              )}
            </button>
          </div>

          {/* Panel Cek Rekaman & Penilaian Langsung di Lobi — Khusus Superadmin & Admin Shorof */}
          {canGradeLisan && (
            <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 space-y-4">
              {renderAdminGradingPanel()}
            </div>
          )}
        </div>
        <Reguler2ReportIssueModal target={reportTarget} onClose={() => setReportTarget(null)} />
      </div>
    );
  }

  // =========================================================================
  // RENDER: PRE-EXAM READY CHECK (Peringatan Persiapan Sebelum Soal Terbuka)
  // =========================================================================
  if (phase === 'ready') {
    return (
      <div className="space-y-5">
        {/* Top Session Bar */}
        <div className="bg-white border border-[#D6D3CD] rounded-xl px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleExitToLobby}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#475569] hover:text-[#065F46] hover:bg-[#FAF8F4] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Lobi
            </button>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#065F46] text-white font-semibold">
                <Mic className="w-3 h-3" />
                {MODE_META[activeMode].label}
              </span>
              <span className="px-2.5 py-1 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] font-semibold">
                {BINA_SCOPE_META[selectedBina].title}
              </span>
              <span className="px-2.5 py-1 rounded bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] font-medium">
                {babMeta.badgeText}
              </span>
            </div>
          </div>
        </div>

        {/* Readiness Warning Card (Kitab-Cetak) */}
        <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
          <div className="px-5 py-4 sm:px-6 sm:py-5 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-[11px] font-semibold uppercase tracking-wider">
                <Volume2 className="w-3.5 h-3.5" />
                Persiapan Sebelum Mulai
              </span>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A]">
                Sudah Siap Memulai Ujian Lisan?
              </h1>
              <p className="text-xs sm:text-sm text-[#475569]">
                Paket: <strong className="text-[#0F172A]">{MODE_META[activeMode].label}</strong> ·{' '}
                <strong className="text-[#0F172A]">{BINA_SCOPE_META[selectedBina].title}</strong> ({babId === 'r2-bab-2' ? 'Bab 2' : 'Bab 1'}:{' '}
                <span dir="rtl" lang="ar" className="font-arabic text-base font-bold leading-[2.0] text-[#0F172A]">
                  {babMeta.wazanAr}
                </span>
                )
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (sfxMuted) setSfxMuted(false);
                playTing();
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D6D3CD] bg-white text-xs font-semibold text-[#0F172A] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
            >
              <Volume2 className="w-4 h-4 text-[#065F46]" />
              Uji Bunyi Speaker
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-4 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] flex items-center justify-center shrink-0 mt-0.5">
                  <Volume2 className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Pastikan Volume Aktif &amp; Tidak Di-mute
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Audio soal dan bunyi <strong>BEEP</strong> penanda giliran akan diputar otomatis.
                    Tekan <em>Uji Bunyi Speaker</em> di atas untuk memastikan suara terdengar jelas.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-4 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] flex items-center justify-center shrink-0 mt-0.5">
                  <Mic className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Siapkan Mikrofon &amp; Tempat Tenang
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Izinkan akses mikrofon browser dan usahakan berada di ruangan yang tenang agar
                    rekaman bacaan tashrif Anda jernih.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-4 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] flex items-center justify-center shrink-0 mt-0.5">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Fokus pada Harakat &amp; Kelancaran
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Simak audio soal atau kartu dengan teliti, lalu lafalkan shighat tashrif dengan
                    harakat yang tegas dan jelas.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-4 flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] flex items-center justify-center shrink-0 mt-0.5">
                  <Download className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Rekaman Full Otomatis
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                    Begitu Anda menekan <strong>Saya Siap</strong>, soal langsung berjalan otomatis
                    dan rekaman aktif sendiri setiap selesai suara AI hingga semua 5 soal tuntas.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D6D3CD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#475569]">
                Soal ujian lisan akan langsung terbuka setelah Anda menekan tombol <strong>Siap</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExitToLobby}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D6D3CD] bg-white text-xs sm:text-sm font-semibold text-[#475569] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReady}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-sm font-semibold transition-colors"
                >
                  <Check className="w-4 h-4" />
                  Saya Siap, Buka Soal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // RENDER: ACTIVE SESSION (Selaras dengan layar pengerjaan Ujian Utama)
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Top Session Bar (Kitab-Cetak) */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl px-4 py-3 sm:px-5 sm:py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExitToLobby}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#475569] hover:text-[#065F46] hover:bg-[#FAF8F4] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Keluar Ujian
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#065F46] text-white font-semibold">
              <Mic className="w-3 h-3" />
              {MODE_META[activeMode].label}
            </span>
            <span className="px-2.5 py-1 rounded bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] font-semibold">
              {BINA_SCOPE_META[selectedBina].title}
            </span>
            <span className="px-2.5 py-1 rounded bg-[#F4F0EA] text-[#475569] border border-[#D6D3CD] font-medium">
              {babMeta.badgeText}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSfxMuted((m) => {
                  const next = !m;
                  sfxMutedRef.current = next;
                  if (promptAudioRef.current) {
                    const activeAudio = promptAudioRef.current;
                    try {
                      activeAudio.muted = next;
                      if (!next && activeAudio.paused) {
                        void activeAudio.play().catch(() => {});
                      }
                    } catch {
                      // ignore
                    }
                  }
                  return next;
                })
              }
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] text-xs font-semibold text-[#0F172A] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
            >
              {sfxMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-[#475569]" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#065F46]" />
              )}
              <span>{sfxMuted ? 'Bunyi Mati' : 'Bunyi Aktif'}</span>
            </button>
            <button
              type="button"
              onClick={openActiveLisanReportModal}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] text-xs font-semibold text-[#475569] hover:border-[#B45309] hover:bg-[#FEF3C7] hover:text-[#92400E] transition-colors"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Laporkan Soal</span>
            </button>
            {!(phase === 'session' && !isActiveModeSubmitted && !sessionSubmitted) && (
              <button
                type="button"
                onClick={() => setShowRefTable((v) => !v)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] text-xs font-semibold text-[#0F172A] hover:border-[#065F46] hover:text-[#065F46] transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#065F46]" />
                <span>Tabel Kitab</span>
                {showRefTable ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {!(phase === 'session' && !isActiveModeSubmitted && !sessionSubmitted) && showRefTable && renderRefTable()}

      {/* Top-of-session Alert: Izin Mikrofon Ditolak / Bermasalah */}
      {recError && !isActiveModeSubmitted && (
        <div
          role="alert"
          className="rounded-xl border-2 border-[#FECACA] bg-[#FEF2F2] p-4 space-y-3 text-left"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#FECACA] text-[#991B1B] flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="text-sm font-semibold text-[#991B1B]">
                Mikrofon Belum Diizinkan — Sesi Dibatalkan
              </div>
              <p className="text-xs sm:text-sm text-[#991B1B] leading-relaxed">{recError}</p>
              <ol className="list-decimal list-inside text-xs text-[#7F1D1D] space-y-0.5 pt-1 leading-relaxed">
                <li>Ketuk ikon gembok / mikrofon di sebelah alamat situs pada browser Anda.</li>
                <li>Ubah izin <strong>Mikrofon (Microphone)</strong> menjadi <strong>Izinkan (Allow)</strong>.</li>
                <li>Tekan tombol <strong>Izinkan Mikrofon &amp; Coba Lagi</strong> di bawah untuk memulai sesi.</li>
              </ol>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 pl-0 sm:pl-12">
            <button
              type="button"
              onClick={() => {
                if (activeMode === 'sambung') {
                  void handleStartSambung(0);
                } else if (activeMode === 'gundul') {
                  void handleStartKoreksi(0);
                } else {
                  void handleToggleFlashcard();
                }
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-semibold transition-colors"
            >
              <Mic className="w-4 h-4" />
              Izinkan Mikrofon &amp; Coba Lagi
            </button>
          </div>
        </div>
      )}

      {/* Top-of-session Warning: Bunyi Sedang Dimatikan */}
      {sfxMuted && !isActiveModeSubmitted && (
        <div
          role="status"
          className="rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-[#92400E]">
            <VolumeX className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Bunyi sedang dimatikan.</strong> Mode{' '}
              <strong>{MODE_META[activeMode].label}</strong> membacakan soal lewat audio — aktifkan
              bunyi agar suara soal dan tanda BEEP terdengar jelas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              sfxMutedRef.current = false;
              setSfxMuted(false);
              if (promptAudioRef.current) {
                try {
                  promptAudioRef.current.muted = false;
                  if (promptAudioRef.current.paused) {
                    void promptAudioRef.current.play().catch(() => {});
                  }
                } catch {
                  // ignore
                }
              }
            }}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-semibold shrink-0 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Aktifkan Bunyi
          </button>
        </div>
      )}

      {/* ==================== MODE 1: FLASHCARD KILAT ==================== */}
      {activeMode === 'flashcard' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A]">
                02 · Flashcard Kilat · {BINA_SCOPE_META[selectedBina].title}
              </h1>
              <p className="text-xs text-[#475569] mt-0.5">
                {fcDeck.length} kartu cepat khusus {BINA_SCOPE_META[selectedBina].title} ({babMeta.shortTitle}).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-semibold">
                <Volume2 className="w-3.5 h-3.5" />
                Suara Gemini · Laki-laki
              </span>
              <div className="flex items-center gap-1.5">
                {([5, 4, 3] as const).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={fcRunning}
                    onClick={() => {
                      setFcSpeedSec(sec);
                      setFcSecLeft(sec);
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                      fcSpeedSec === sec
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-white text-[#475569] border-[#D6D3CD] hover:border-[#065F46] hover:text-[#065F46]'
                    }`}
                  >
                    {sec} dtk/kartu
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Active Card Stage */}
            {isActiveModeSubmitted ? (
              renderSubmittedLockStage()
            ) : (
            <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-6 text-center space-y-4">
              {fcFinished ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold">
                    <Check className="w-3.5 h-3.5" />
                    Sesi Flashcard Selesai ({fcDeck.length} Kartu)
                  </div>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        stopAllTimers();
                        setFcFinished(false);
                        setFcIndex(0);
                        setFcSecLeft(fcSpeedSec);
                      }}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] text-white text-xs font-semibold hover:bg-[#064E3B] transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ulangi Sesi
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#475569]">
                    <span className="tabular-nums">
                      Kartu {fcIndex + 1} / {fcDeck.length}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white border border-[#D6D3CD] text-[#0F172A]">
                      {currentCard.binaLabel}
                    </span>
                    {fcSpeaking ? (
                      <span className="inline-flex items-center gap-1 text-[#065F46] font-semibold animate-pulse">
                        <Volume2 className="w-3.5 h-3.5" />
                        Membacakan...
                      </span>
                    ) : (
                      <span
                        className={`tabular-nums font-semibold ${
                          fcRunning && fcSecLeft <= 1 ? 'text-[#991B1B]' : 'text-[#065F46]'
                        }`}
                      >
                        {fcSecLeft} dtk
                      </span>
                    )}
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#E7E4DE] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        fcSpeaking ? 'bg-[#B45309]' : 'bg-[#065F46]'
                      }`}
                      style={{
                        width: `${fcSpeaking ? 100 : Math.round((fcSecLeft / fcSpeedSec) * 100)}%`,
                      }}
                    />
                  </div>

                  <div className="py-5 space-y-2">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white border border-[#D6D3CD] text-[#065F46]">
                      <Volume2 className={`w-7 h-7 ${fcSpeaking ? 'animate-pulse text-[#B45309]' : ''}`} />
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A]">
                      Soal Audio #{fcIndex + 1}
                    </div>
                    <p className="text-xs text-[#475569] max-w-md mx-auto">
                      Dengarkan kata dan shighat yang dibacakan suara AI, lalu sebutkan jawabannya setelah bunyi <strong>TING</strong>.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleToggleFlashcard}
                      className={`min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors ${
                        fcRunning ? 'bg-[#0F172A] hover:bg-[#1E293B]' : 'bg-[#065F46] hover:bg-[#064E3B]'
                      }`}
                    >
                      {fcRunning ? (
                        <>
                          <Square className="w-4 h-4" />
                          Hentikan Sesi
                        </>
                      ) : (
                        <>
                          <Flame className="w-4 h-4" />
                          Mulai Flashcard Kilat
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={sfxMuted}
                      onClick={handleReplayFlashcardAudio}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#D6D3CD] bg-white text-[#0F172A] text-sm font-semibold hover:border-[#065F46] hover:text-[#065F46] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={sfxMuted ? 'Aktifkan bunyi terlebih dahulu' : 'Putar ulang suara kartu ini'}
                    >
                      <Volume2 className="w-4 h-4 text-[#065F46]" />
                      Ulangi Suara
                    </button>
                  </div>
                </>
              )}
            </div>
            )}

            {renderModeRecorder()}
          </div>
        </div>
      )}

      {/* ==================== MODE 2: SAMBUNG SUARA ==================== */}
      {activeMode === 'sambung' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A]">
                01 · Sambung Suara · {BINA_SCOPE_META[selectedBina].title}
              </h1>
              <p className="text-xs text-[#475569] mt-0.5">
                Dengarkan bacaan awal yang dibacakan suara AI (berhenti bervariasi: Madhi, Mudhari&apos;, Mashdar, atau Isim Fa&apos;il), lalu setelah aba-aba &ldquo;Silakan lengkapi sampai selesai&rdquo; dan bunyi BEEP sambung sisa shighat sampai selesai.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-semibold">
              <Volume2 className="w-3.5 h-3.5" />
              Suara Gemini · Laki-laki
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {isActiveModeSubmitted ? (
              renderSubmittedLockStage()
            ) : (
            <>
            {(() => {
              const activeCrIdx = Math.max(
                0,
                filteredSambungItems.findIndex((it) => it.id === activeCrItem.id)
              );
              return (
                <div
                  role="list"
                  aria-label="Progres soal Sambung Suara"
                  className="flex flex-wrap items-center gap-2"
                >
                  {filteredSambungItems.map((item, idx) => {
                    const isCurrent = activeCrItem.id === item.id;
                    const isPast = crPhase === 'done' || (crPhase !== 'idle' && idx < activeCrIdx);
                    return (
                      <span
                        key={item.id}
                        role="listitem"
                        aria-current={isCurrent ? 'step' : undefined}
                        aria-label={`Soal ${idx + 1}${isCurrent ? ' (aktif)' : isPast ? ' (selesai)' : ''}`}
                        className={`min-h-[40px] min-w-[44px] px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1 tabular-nums select-none ${
                          isCurrent
                            ? 'bg-[#065F46] text-white border-[#065F46]'
                            : isPast
                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                            : 'bg-white text-[#475569] border-[#D6D3CD]'
                        }`}
                      >
                        <span>{idx + 1}</span>
                        {isPast && !isCurrent && <Check className="w-3 h-3" aria-hidden="true" />}
                      </span>
                    );
                  })}
                </div>
              );
            })()}

            <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-5 sm:p-6 space-y-4 text-center">
              <div className="flex justify-center">
                {crPhase === 'idle' && (
                  <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569] text-xs font-semibold leading-snug">
                    Siap Mendengarkan Bacaan Awal ({activeCrItem.binaLabel})
                  </span>
                )}
                {crPhase === 'prompting' && (
                  <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-semibold leading-snug">
                    Audio Bacaan Awal Sedang Diputar...
                  </span>
                )}
                {crPhase === 'replying' && (
                  <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold leading-snug tabular-nums">
                    {isRecording ? '● MEREKAM · ' : ''}BEEP! Giliran Menyambung Sisa Shighat ({crSecLeft} dtk)
                  </span>
                )}
                {crPhase === 'done' && (
                  <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold leading-snug">
                    Sesi Sambung Suara Selesai!
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-white border border-[#D6D3CD] p-5 space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F4] border border-[#D6D3CD] text-[#065F46]">
                  <Volume2 className={`w-6 h-6 ${crPhase === 'prompting' ? 'animate-pulse text-[#B45309]' : ''}`} />
                </div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[#065F46]">
                  Soal Audio · Mode Menyimak
                </div>
                <p className="text-xs text-[#475569] max-w-md mx-auto">
                  Dengarkan bacaan awal dari suara AI (titik berhenti bervariasi di tiap soal), lalu setelah aba-aba dan bunyi <strong>BEEP</strong>, sambung seluruh sisa shighat lanjutannya sampai selesai.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                {crPhase === 'replying' ? (
                  <>
                    <button
                      type="button"
                      onClick={handleAdvanceSambung}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#065F46] text-white text-sm font-semibold hover:bg-[#064E3B] transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      {crActiveIdxRef.current < filteredSambungItems.length - 1
                        ? 'Selesai Jawab → Soal Berikutnya'
                        : 'Selesai Jawab & Simpan'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStopSambung}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors"
                    >
                      <Square className="w-4 h-4" />
                      Hentikan Sesi
                    </button>
                  </>
                ) : crPhase === 'prompting' ? (
                  <button
                    type="button"
                    onClick={handleStopSambung}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    Hentikan Sesi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleStartSambung(0)}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#065F46] text-white text-sm font-semibold hover:bg-[#064E3B] transition-colors"
                  >
                    {crPhase === 'done' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {crPhase === 'done'
                      ? `Ulangi Sesi (${filteredSambungItems.length} Soal)`
                      : `Mulai Sesi Otomatis (${filteredSambungItems.length} Soal)`}
                  </button>
                )}
              </div>
            </div>
            </>
            )}

            {renderModeRecorder()}
          </div>
        </div>
      )}

      {/* ==================== MODE 3: KOREKSI TASHRIF (AUDIO) ==================== */}
      {activeMode === 'gundul' && (
        <div className="bg-white border border-[#D6D3CD] rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-[#F4F0EA] border-b border-[#D6D3CD] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A]">
                03 · Koreksi Tashrif · {BINA_SCOPE_META[selectedBina].title}
              </h1>
              <p className="text-xs text-[#475569] mt-0.5">
                Siapkan kertas atau catatan untuk menandai kata yang salah. Setiap kalimat Arab diputar 3×, lalu setelah bunyi BEEP sebutkan kata yang salah beserta pembetulannya.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-semibold">
              <Volume2 className="w-3.5 h-3.5" />
              Suara Gemini · Laki-laki
            </span>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {isActiveModeSubmitted ? (
              renderSubmittedLockStage()
            ) : (
            <>
            {(() => {
              const activeKtIdx = Math.max(
                0,
                filteredKoreksiItems.findIndex((it) => it.id === activeKtItem.id)
              );
              return (
              <>
              {filteredKoreksiItems.length > 1 && (
                <div
                  role="list"
                  aria-label="Progres soal Koreksi Tashrif"
                  className="flex flex-wrap items-center gap-2"
                >
                  {filteredKoreksiItems.map((item, idx) => {
                    const isCurrent = activeKtItem.id === item.id;
                    const isPast = ktPhase === 'done' || (ktPhase !== 'idle' && idx < activeKtIdx);
                    return (
                      <span
                        key={item.id}
                        role="listitem"
                        aria-current={isCurrent ? 'step' : undefined}
                        aria-label={`Soal ${idx + 1}${isCurrent ? ' (aktif)' : isPast ? ' (selesai)' : ''}`}
                        className={`min-h-[40px] min-w-[44px] px-3 py-1.5 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1 tabular-nums select-none ${
                          isCurrent
                            ? 'bg-[#065F46] text-white border-[#065F46]'
                            : isPast
                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]'
                            : 'bg-white text-[#475569] border-[#D6D3CD]'
                        }`}
                      >
                        <span>{idx + 1}</span>
                        {isPast && !isCurrent && <Check className="w-3 h-3" aria-hidden="true" />}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="rounded-xl border border-[#D6D3CD] bg-[#FAF8F4] p-5 sm:p-6 space-y-4 text-center">
                <div className="flex justify-center">
                  {ktPhase === 'idle' && (
                    <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#F4F0EA] border border-[#D6D3CD] text-[#475569] text-xs font-semibold leading-snug">
                      Siap Mendengarkan Audio Tashrif ({activeKtItem.binaLabel})
                    </span>
                  )}
                  {ktPhase === 'speaking' && (
                    <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] text-xs font-semibold leading-snug">
                      Audio Tashrif Sedang Dibacakan
                      {ktPlayCount > 0 ? ` (Pemutaran ${ktPlayCount}/3)` : ''}... Simak Bagian yang Salah!
                    </span>
                  )}
                  {ktPhase === 'replying' && (
                    <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold leading-snug tabular-nums">
                      {isRecording ? '● MEREKAM · ' : ''}BEEP! Giliran Membenarkan Tashrif ({ktSecLeft} dtk)
                    </span>
                  )}
                  {ktPhase === 'done' && (
                    <span className="inline-flex items-center justify-center text-center px-3 py-1.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold leading-snug">
                      Sesi Koreksi Tashrif Selesai!
                    </span>
                  )}
                </div>

                <div className="rounded-xl bg-white border border-[#D6D3CD] p-5 space-y-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#FAF8F4] border border-[#D6D3CD] text-[#92400E]">
                    <Volume2 className={`w-6 h-6 ${ktPhase === 'speaking' ? 'animate-pulse' : ''}`} />
                  </div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                    Audio Soal ({activeKtItem.errors.length} Kesalahan Tersembunyi)
                  </div>
                  <p className="text-xs text-[#475569] max-w-md mx-auto">
                    Siapkan kertas/catatan untuk menandai kata yang salah. Audio soal diulang <strong>3×</strong>; setelah bunyi <strong>BEEP</strong>, ucapkan pembetulannya dengan lantang.
                  </p>
                  {activeKtItem.artiId && (
                    <div
                      dir="ltr"
                      lang="id"
                      className="mt-3 rounded-lg bg-[#FAF8F4] border border-[#D6D3CD] px-4 py-3 text-left max-w-xl mx-auto space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#065F46]">
                          Arti Kalimat
                        </span>
                        <span className="text-[11px] font-semibold text-[#475569] bg-white border border-[#D6D3CD] px-2 py-0.5 rounded tabular-nums">
                          Soal {activeKtIdx + 1} / {filteredKoreksiItems.length}
                        </span>
                      </div>
                      <p dir="ltr" lang="id" className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
                        {activeKtItem.artiId}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-center gap-2.5">
                  {ktPhase === 'replying' ? (
                    <>
                      <button
                        type="button"
                        onClick={handleAdvanceKoreksi}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#065F46] text-white text-sm font-semibold hover:bg-[#064E3B] transition-colors"
                      >
                        <Check className="w-4 h-4" />
                        {ktActiveIdxRef.current < filteredKoreksiItems.length - 1
                          ? 'Selesai Jawab → Soal Berikutnya'
                          : 'Selesai Jawab & Simpan'}
                      </button>
                      <button
                        type="button"
                        onClick={handleStopKoreksi}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors"
                      >
                        <Square className="w-4 h-4" />
                        Hentikan Sesi
                      </button>
                    </>
                  ) : ktPhase === 'speaking' ? (
                    <button
                      type="button"
                      onClick={handleStopKoreksi}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors"
                    >
                      <Square className="w-4 h-4" />
                      Hentikan Sesi
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleStartKoreksi(0)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#065F46] text-white text-sm font-semibold hover:bg-[#064E3B] transition-colors"
                    >
                      {ktPhase === 'done' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {ktPhase === 'done'
                        ? `Ulangi Sesi (${filteredKoreksiItems.length} Soal)`
                        : `Mulai Sesi Otomatis (${filteredKoreksiItems.length} Soal)`}
                    </button>
                  )}
                </div>
              </div>
              </>
              );
            })()}
            </>
            )}

            {renderModeRecorder()}
          </div>
        </div>
      )}

      {/* Panel Penilaian Gemini Web (Admin) / Panduan Setoran Audio (Siswa) */}
      <div className="bg-white border border-[#D6D3CD] rounded-xl p-4 sm:p-5 space-y-4">

        {/* Panel Penilaian Gemini Web & Input Skor — HANYA Superadmin & Admin Shorof */}
        {canGradeLisan ? (
          renderAdminGradingPanel()
        ) : (
          <div className="rounded-lg border border-[#D6D3CD] bg-[#FAF8F4] px-4 py-3 text-xs text-[#475569] leading-relaxed">
            Setelah selesai merekam suara, dengarkan hasil rekaman lalu konfirmasi{' '}
            <strong className="text-[#0F172A]">Lanjut Kirim untuk Dinilai</strong> agar tersimpan ke{' '}
            <strong className="text-[#0F172A]">database</strong> (atau pilih{' '}
            <strong className="text-[#0F172A]">Ulangi Rekaman</strong> jika ingin mengulang) —
            santri tidak perlu mengunduh atau mengirimkan file ke pengajar. Penilaian Ujian Lisan
            dilakukan oleh <strong className="text-[#0F172A]">Superadmin</strong> dan{' '}
            <strong className="text-[#0F172A]">Admin Shorof</strong>, dan nilainya otomatis masuk ke{' '}
            {babMeta.title}.
          </div>
        )}
      </div>

      {/* Popup Peringatan Keluar Ujian Sebelum Kirim Rekaman */}
      {showExitConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/50 backdrop-blur-[2px] p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-lisan-modal-title"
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
                    id="exit-lisan-modal-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
                  >
                    Keluar Sebelum Mengirim Rekaman?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {recordings[scoreKey]?.uploadStatus === 'pending' ||
                    recordings[scoreKey]?.uploadStatus === 'error' ? (
                      <>
                        Rekaman audio Anda <strong>belum dikirim ke database</strong> untuk dinilai.
                        Jika keluar sekarang, rekaman sementara akan dihapus dan ujian lisan ini{' '}
                        <strong className="text-[#991B1B]">harus diulang dari awal</strong>.
                      </>
                    ) : (
                      <>
                        Anda <strong>belum mengirimkan file rekaman</strong> ujian lisan ini. Jika
                        keluar sekarang, progres sesi akan direset dan ujian{' '}
                        <strong className="text-[#991B1B]">harus diulang dari awal</strong>.
                      </>
                    )}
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
                  Ya, Keluar &amp; Ulang dari Awal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showSubmitConfirmModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[1px] flex items-end sm:items-center justify-center p-3 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-lisan-modal-title"
          onClick={() => setShowSubmitConfirmModal(false)}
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
                    id="submit-lisan-modal-title"
                    className="font-display text-base sm:text-lg font-semibold text-[#0F172A]"
                  >
                    Kirim Jawaban Sekarang?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Ujian lisan{' '}
                    <strong>
                      {MODE_LABEL_MAP[activeMode]} · {BINA_SCOPE_META[selectedBina].title}
                    </strong>{' '}
                    hanya dapat dikerjakan <strong className="text-[#92400E]">1 kali</strong>.
                    Setelah rekaman dikirim ke database untuk dinilai pengajar, jawaban akan langsung
                    terkunci dan{' '}
                    <strong className="text-[#991B1B]">tidak bisa diulang kembali</strong>.
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Pastikan Anda sudah mendengarkan kembali hasil rekaman dengan baik sebelum
                    mengirim.
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-[#E7E4DE]">
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirmModal(false)}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#D6D3CD] bg-white hover:bg-[#FAF8F4] text-[#0F172A] text-xs sm:text-sm font-semibold transition-colors"
                >
                  Batal, Cek Lagi
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmitRecording}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#065F46] hover:bg-[#064E3B] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Ya, Kirim untuk Dinilai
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
