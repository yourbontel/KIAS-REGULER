import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Flame,
  Mic,
  Play,
  RotateCcw,
  ShieldCheck,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  REGULER2_BAB1_ENTRIES,
  REGULER2_BAB1_KALIMAT_GUNDUL,
  REGULER2_BAB1_SAMBUNG_SUARA,
  REGULER2_BAB1_WAZAN,
  REGULER2_SHIGHAT_COLUMNS,
  type Reguler2BinaId,
  buildFlashcardsForFilter,
} from '../data/reguler2LisanData';

type LisanMode = 'flashcard' | 'sambung' | 'gundul';

function formatTimer(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export const Reguler2LisanView: React.FC = () => {
  const [activeMode, setActiveMode] = useState<LisanMode>('flashcard');
  const [sfxMuted, setSfxMuted] = useState(false);
  const [showRefTable, setShowRefTable] = useState(false);

  // --- Flashcard Kilat state (dimulai dari Fi'il Shahih فَعَلَ - يَفْعُلُ) ---
  const [fcFilter, setFcFilter] = useState<Reguler2BinaId | 'all'>('shahih');
  const [fcSpeedSec, setFcSpeedSec] = useState<3 | 4 | 5>(5);
  const [fcRunning, setFcRunning] = useState(false);
  const [fcFinished, setFcFinished] = useState(false);
  const [fcIndex, setFcIndex] = useState(0);
  const [fcSecLeft, setFcSecLeft] = useState(5);
  const [fcShowKeys, setFcShowKeys] = useState(false);

  // --- Sambung Suara state (dimulai dari Shahih نَصَرَ) ---
  const [crActiveId, setCrActiveId] = useState<Reguler2BinaId>('shahih');
  const [crPhase, setCrPhase] = useState<'idle' | 'prompting' | 'replying' | 'done'>('idle');
  const [crSecLeft, setCrSecLeft] = useState(12);
  const [crReveal, setCrReveal] = useState(false);

  // --- Kalimat Gundul state (dimulai dari Shahih نَصَرَ) ---
  const [gdActiveId, setGdActiveId] = useState<string>('gd-shahih');
  const [gdReveal, setGdReveal] = useState(false);

  // --- Shared Audio Recorder state ---
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [recStatus, setRecStatus] = useState('Siap merekam uji coba tantangan lisan.');
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const fcTimerRef = useRef<number | null>(null);
  const crTimerRef = useRef<number | null>(null);
  const crFallbackTimeoutRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const fcDeck = useMemo(() => buildFlashcardsForFilter(fcFilter), [fcFilter]);
  const activeCrItem = useMemo(
    () =>
      REGULER2_BAB1_SAMBUNG_SUARA.find((x) => x.id === crActiveId) ??
      REGULER2_BAB1_SAMBUNG_SUARA[0],
    [crActiveId]
  );
  const activeGdItem = useMemo(
    () =>
      REGULER2_BAB1_KALIMAT_GUNDUL.find((x) => x.id === gdActiveId) ??
      REGULER2_BAB1_KALIMAT_GUNDUL[0],
    [gdActiveId]
  );

  // --- Web Audio SFX helpers ---
  const playTone = (
    freq: number,
    durationMs: number,
    type: OscillatorType = 'sine',
    gainVal = 0.12
  ) => {
    if (sfxMuted) return;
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
  const playWin = () => {
    playTone(587, 110, 'sine', 0.12);
    window.setTimeout(() => playTone(880, 200, 'sine', 0.14), 100);
  };

  const stopAllTimers = () => {
    if (fcTimerRef.current !== null) {
      window.clearInterval(fcTimerRef.current);
      fcTimerRef.current = null;
    }
    if (crTimerRef.current !== null) {
      window.clearInterval(crTimerRef.current);
      crTimerRef.current = null;
    }
    if (crFallbackTimeoutRef.current !== null) {
      window.clearTimeout(crFallbackTimeoutRef.current);
      crFallbackTimeoutRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setFcRunning(false);
    setCrPhase((prev) => (prev === 'prompting' || prev === 'replying' ? 'idle' : prev));
  };

  const stopRecording = () => {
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
    setIsRecording(false);
  };

  useEffect(() => {
    return () => {
      stopAllTimers();
      stopRecording();
      if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartRecording = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecStatus('Browser ini tidak mendukung rekaman mikrofon.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      if (recordedUrl) {
        URL.revokeObjectURL(recordedUrl);
        setRecordedUrl(null);
      }
      setRecSeconds(0);

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedUrl(URL.createObjectURL(blob));
        setRecStatus('Rekaman selesai. Silakan putar ulang untuk mengecek harakat.');
      };

      recorder.start();
      setIsRecording(true);
      setRecStatus('Sedang merekam... tekan Stop saat selesai.');
      recTimerRef.current = window.setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setRecStatus('Izin mikrofon ditolak atau tidak tersedia.');
    }
  };

  // --- Flashcard Kilat runner ---
  const handleToggleFlashcard = () => {
    if (fcRunning) {
      stopAllTimers();
      return;
    }
    stopAllTimers();
    setFcRunning(true);
    setFcFinished(false);
    setFcShowKeys(false);
    setFcIndex(0);
    setFcSecLeft(fcSpeedSec);
    playTing();

    let localIdx = 0;
    let localSec = fcSpeedSec;

    fcTimerRef.current = window.setInterval(() => {
      localSec -= 1;
      if (localSec <= 0) {
        if (localIdx < fcDeck.length - 1) {
          localIdx += 1;
          localSec = fcSpeedSec;
          setFcIndex(localIdx);
          setFcSecLeft(localSec);
          playTing();
        } else {
          if (fcTimerRef.current !== null) {
            window.clearInterval(fcTimerRef.current);
            fcTimerRef.current = null;
          }
          setFcRunning(false);
          setFcFinished(true);
          setFcSecLeft(0);
          playWin();
        }
      } else {
        setFcSecLeft(localSec);
      }
    }, 1000);
  };

  // --- Sambung Suara runner ---
  const handleStartSambung = () => {
    stopAllTimers();
    setCrPhase('prompting');
    setCrSecLeft(activeCrItem.replySeconds);

    let startedReply = false;
    const beginReply = () => {
      if (startedReply) return;
      startedReply = true;
      if (crFallbackTimeoutRef.current !== null) {
        window.clearTimeout(crFallbackTimeoutRef.current);
        crFallbackTimeoutRef.current = null;
      }
      playBeep();
      setCrPhase('replying');

      let sec = activeCrItem.replySeconds;
      crTimerRef.current = window.setInterval(() => {
        sec -= 1;
        if (sec <= 0) {
          if (crTimerRef.current !== null) {
            window.clearInterval(crTimerRef.current);
            crTimerRef.current = null;
          }
          setCrSecLeft(0);
          setCrPhase('done');
          playWin();
        } else {
          setCrSecLeft(sec);
        }
      }, 1000);
    };

    if (!sfxMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const utter = new SpeechSynthesisUtterance(activeCrItem.promptItems.join(' ، '));
        utter.lang = 'ar-SA';
        utter.rate = 0.85;
        utter.onend = beginReply;
        utter.onerror = beginReply;
        window.speechSynthesis.speak(utter);
        crFallbackTimeoutRef.current = window.setTimeout(beginReply, 3500);
        return;
      } catch {
        // fall through to timer
      }
    }
    crFallbackTimeoutRef.current = window.setTimeout(beginReply, 1800);
  };

  const currentCard = fcDeck[fcIndex] ?? fcDeck[0];

  return (
    <div className="space-y-6">
      {/* Admin-Only Notice Banner */}
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Mode Internal · Khusus Superadmin &amp; Admin Shorof
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-amber-300 text-[11px] font-semibold text-amber-800">
                Tersembunyi dari Santri Reguler 2
              </span>
            </div>
            <p className="text-xs sm:text-sm text-amber-900/90 mt-1 leading-relaxed">
              Tantangan Lisan Reguler 2 (<strong>Murni Tashrif Istilahi</strong> · Bab 1{' '}
              <span dir="rtl" lang="ar" className="font-arabic font-bold text-base">
                فَعَلَ - يَفْعُلُ
              </span>
              , Kitab Hal. 12–13). Dimulai dari <strong>Fi&apos;il Shahih</strong> hingga{' '}
              <em>Mudha&apos;af, Ajwaf Wawi,</em> dan <em>Naqish Wawi</em>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSfxMuted((m) => !m)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs font-semibold text-slate-700 hover:bg-amber-50 transition-colors"
          >
            {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-700" />}
            <span>{sfxMuted ? 'Bunyi Mati' : 'Bunyi Aktif'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowRefTable((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Tabel Hal. 12–13</span>
            {showRefTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Collapsible Reference Table (Halaman 12-13) */}
      {showRefTable && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Referensi Kitab Halaman 12–13 (Bab 1: فَعَلَ - يَفْعُلُ)
              </h2>
              <p className="text-xs text-slate-500">
                9 Shighat Tashrif Istilahi untuk Shahih, Mudha&apos;af, Ajwaf Wawi, dan Naqish Wawi.
              </p>
            </div>
          </div>
          <table className="w-full text-right border-collapse min-w-[780px]" dir="rtl" lang="ar">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-xs text-slate-700">
                <th className="py-2.5 px-3 font-arabic text-base font-bold">البناء</th>
                {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                  <th key={col.key} className="py-2.5 px-2.5 font-arabic text-sm font-bold">
                    {col.labelAr}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="bg-emerald-50/50 font-bold text-emerald-950">
                <td className="py-2.5 px-3 font-arabic text-base">
                  {REGULER2_BAB1_WAZAN.binaAr} (الوزن)
                </td>
                {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                  <td key={col.key} className="py-2.5 px-2.5 font-arabic text-lg">
                    {REGULER2_BAB1_WAZAN[col.key]}
                  </td>
                ))}
              </tr>
              {REGULER2_BAB1_ENTRIES.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-3 font-arabic text-base font-bold text-slate-800">
                    {row.binaAr}
                  </td>
                  {REGULER2_SHIGHAT_COLUMNS.map((col) => (
                    <td key={col.key} className="py-2.5 px-2.5 font-arabic text-lg text-slate-900">
                      {row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3-Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            id: 'flashcard' as LisanMode,
            num: '01',
            title: 'Flashcard Kilat',
            subtitle: 'Kartu berganti otomatis + bunyi ting!',
            badge: 'Beat the Clock',
          },
          {
            id: 'sambung' as LisanMode,
            num: '02',
            title: 'Sambung Suara',
            subtitle: 'Pemancing Hal. 12 → sambung Hal. 13',
            badge: 'Call & Response',
          },
          {
            id: 'gundul' as LisanMode,
            num: '03',
            title: 'Kalimat Gundul',
            subtitle: 'Baca teks tanpa harakat + kunci tasykil',
            badge: "Qira'ah Istilahi",
          },
        ].map((item) => {
          const active = activeMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                stopAllTimers();
                setActiveMode(item.id);
              }}
              className={`p-4 rounded-xl border text-left transition-all ${
                active
                  ? 'bg-emerald-700 border-emerald-800 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-emerald-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span
                  className={`text-xs font-bold tabular-nums ${
                    active ? 'text-emerald-200' : 'text-emerald-700'
                  }`}
                >
                  {item.num}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              </div>
              <div className="text-sm font-bold">{item.title}</div>
              <div className={`text-xs mt-0.5 ${active ? 'text-emerald-100' : 'text-slate-500'}`}>
                {item.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================== MODE 1: FLASHCARD KILAT ==================== */}
      {activeMode === 'flashcard' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                01 · Flashcard Kilat Istilahi (Bab 1: فَعَلَ - يَفْعُلُ)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Dimulai dari Fi&apos;il Shahih (نَصَرَ), lalu bisa pindah ke Mudha&apos;af, Ajwaf Wawi, Naqish Wawi, atau campuran 4 bina&apos;.
              </p>
            </div>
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
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    fcSpeedSec === sec
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sec} dtk/kartu
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Bina Filter Strip */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'shahih' as const, label: '1. Shahih (نَصَرَ)' },
                { id: 'mudhaaf' as const, label: "2. Mudha'af (مَدَّ)" },
                { id: 'ajwaf_wawi' as const, label: '3. Ajwaf Wawi (صَانَ)' },
                { id: 'naqish_wawi' as const, label: '4. Naqish Wawi (غَزَا)' },
                { id: 'all' as const, label: "Campuran 4 Bina'" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    stopAllTimers();
                    setFcFilter(opt.id);
                    setFcIndex(0);
                    setFcSecLeft(fcSpeedSec);
                    setFcFinished(false);
                    setFcShowKeys(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    fcFilter === opt.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Active Card Stage */}
            <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-6 text-center space-y-4">
              {fcFinished ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    Sesi Flashcard Selesai ({fcDeck.length} Kartu)
                  </div>
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFcShowKeys((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-600 bg-white text-emerald-800 text-xs font-semibold hover:bg-emerald-50"
                    >
                      {fcShowKeys ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {fcShowKeys ? 'Sembunyikan Kunci' : 'Lihat Kunci Jawaban'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFcFinished(false);
                        setFcIndex(0);
                        setFcSecLeft(fcSpeedSec);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ulangi Sesi
                    </button>
                  </div>

                  {fcShowKeys && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 text-left">
                      {fcDeck.map((card, idx) => (
                        <div
                          key={card.id}
                          className="rounded-xl bg-white border border-slate-200 p-3 space-y-1"
                        >
                          <div className="text-[11px] text-slate-400 tabular-nums">
                            #{idx + 1} · {card.shighatLabelId}
                          </div>
                          <div className="text-xs font-semibold text-slate-600">{card.binaLabel}</div>
                          <div
                            dir="rtl"
                            lang="ar"
                            className="font-arabic text-2xl font-bold text-emerald-800 text-right"
                          >
                            {card.answerAr}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                    <span className="tabular-nums">
                      Kartu {fcIndex + 1} / {fcDeck.length}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                      {currentCard.binaLabel}
                    </span>
                    <span
                      className={`tabular-nums font-bold ${
                        fcRunning && fcSecLeft <= 1 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {fcSecLeft} dtk
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all duration-300"
                      style={{ width: `${Math.round((fcSecLeft / fcSpeedSec) * 100)}%` }}
                    />
                  </div>

                  <div className="py-4">
                    <div dir="rtl" lang="ar" className="font-arabic text-5xl font-bold text-slate-900">
                      {currentCard.promptAr}
                    </div>
                    <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-200 text-sm font-bold">
                      <span>Sebutkan: {currentCard.shighatLabelId}</span>
                      <span dir="rtl" lang="ar" className="font-arabic text-lg font-bold">
                        ({currentCard.shighatLabelAr})
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={handleToggleFlashcard}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-xs transition-colors ${
                        fcRunning ? 'bg-slate-900 hover:bg-slate-800' : 'bg-emerald-700 hover:bg-emerald-800'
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
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 2: SAMBUNG SUARA ==================== */}
      {activeMode === 'sambung' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              02 · Sambung Suara (Call &amp; Response · Hal. 12 → Hal. 13)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dengarkan 4 shighat pemancing Halaman 12 (Madhi, Mudhari&apos;, Mashdar, Isim Fa&apos;il), lalu setelah bunyi BEEP sambung 5 shighat Halaman 13.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {REGULER2_BAB1_SAMBUNG_SUARA.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    stopAllTimers();
                    setCrActiveId(item.id);
                    setCrPhase('idle');
                    setCrSecLeft(item.replySeconds);
                    setCrReveal(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    crActiveId === item.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 space-y-4 text-center">
              <div>
                {crPhase === 'idle' && (
                  <span className="px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-xs font-bold">
                    Siap Mendengarkan Pemancing ({activeCrItem.binaLabel})
                  </span>
                )}
                {crPhase === 'prompting' && (
                  <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                    Pemancing Halaman 12 Sedang Diputar...
                  </span>
                )}
                {crPhase === 'replying' && (
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold tabular-nums">
                    BEEP! Giliran Menyambung Halaman 13 ({crSecLeft} dtk)
                  </span>
                )}
                {crPhase === 'done' && (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    Sesi Sambung Suara Selesai!
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                  Pemancing Awal (Halaman 12)
                </div>
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-3xl font-bold text-slate-900 flex flex-wrap justify-center gap-3"
                >
                  {activeCrItem.promptItems.map((w, i) => (
                    <span key={i}>{w}</span>
                  ))}
                </div>
                <div className="text-xs text-slate-500">{activeCrItem.promptLatin}</div>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleStartSambung}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 shadow-xs"
                >
                  <Play className="w-4 h-4" />
                  Putar Pemancing → Giliran Siswa
                </button>
                <button
                  type="button"
                  onClick={() => setCrReveal((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-100"
                >
                  {crReveal ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {crReveal ? 'Sembunyikan Kunci' : 'Intip Sambungan Hal. 13'}
                </button>
              </div>

              {(crReveal || crPhase === 'done') && (
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-semibold text-emerald-800">
                    Target Sambungan (Halaman 13 · Isim Maf&apos;ul s.d. Isim Alat):
                  </div>
                  <div dir="rtl" lang="ar" className="flex flex-wrap justify-center gap-2">
                    {activeCrItem.expectedReply.map((w, idx) => (
                      <span
                        key={idx}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 font-arabic text-2xl font-bold text-emerald-900"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODE 3: KALIMAT GUNDUL ==================== */}
      {activeMode === 'gundul' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              03 · Kalimat Gundul (Qira&apos;ah Istilahi Bab 1: فَعَلَ - يَفْعُلُ)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mulai dari kalimat berfokus Fi&apos;il Shahih (نَصَرَ), lalu bertahap ke Mudha&apos;af, Ajwaf Wawi, Naqish Wawi, dan campuran.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {REGULER2_BAB1_KALIMAT_GUNDUL.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setGdActiveId(item.id);
                    setGdReveal(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    gdActiveId === item.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border-2 border-slate-200 bg-[#F8FAFC] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`text-xs font-bold uppercase tracking-wider ${
                    gdReveal ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {gdReveal
                    ? 'Mode Kunci (Berharakat Lengkap + Shighat)'
                    : 'Mode Tantangan (Teks Gundul Tanpa Harakat)'}
                </span>
                <button
                  type="button"
                  onClick={() => setGdReveal((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-600 bg-white text-emerald-800 text-xs font-semibold hover:bg-emerald-50"
                >
                  {gdReveal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {gdReveal ? 'Tutup Harakat (Gundul Lagi)' : 'Buka Kunci Harakat & Shighat'}
                </button>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5 text-center space-y-3">
                <div
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-2xl sm:text-3xl font-bold text-slate-900 leading-loose"
                >
                  {gdReveal ? activeGdItem.voweled : activeGdItem.unvoweled}
                </div>
                {gdReveal && (
                  <p className="text-xs sm:text-sm text-slate-600 border-t border-slate-100 pt-3">
                    {activeGdItem.artiId}
                  </p>
                )}
              </div>

              {gdReveal && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {activeGdItem.highlights.map((h, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="text-left">
                        <div className="text-xs font-bold text-emerald-950">{h.shighat}</div>
                        <div className="text-[11px] text-emerald-800">{h.bina}</div>
                      </div>
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-2xl font-bold text-emerald-900 shrink-0"
                      >
                        {h.word}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Shared Audio Recorder Bar for Testing */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isRecording ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Uji Rekam Suara (Lokal)</span>
              <span className="text-xs font-bold text-emerald-700 tabular-nums">
                {formatTimer(recSeconds)}
              </span>
            </div>
            <p className="text-xs text-slate-500">{recStatus}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartRecording}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              Mulai Rekam
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              Stop Rekam
            </button>
          )}
          {recordedUrl && (
            <audio controls src={recordedUrl} className="h-9 max-w-[240px]" />
          )}
        </div>
      </div>
    </div>
  );
};
