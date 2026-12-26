export type Reguler2BabId = 'r2-bab-1' | 'r2-bab-2';
export type Reguler2Bab1BinaId = 'shahih' | 'mudhaaf' | 'ajwaf_wawi' | 'naqish_wawi';
export type Reguler2Bab2BinaId =
  | 'shahih'
  | 'mudhaaf'
  | 'mitsal'
  | 'ajwaf'
  | 'naqish'
  | 'lafif_mafruq'
  | 'lafif_maqrun';
export type Reguler2BinaId = Reguler2Bab1BinaId | Reguler2Bab2BinaId;
export type Reguler2ExamFormat = 'mcq' | 'assemble' | 'matching' | 'tap_word';
export type Reguler2ExamScope = Reguler2BinaId | 'all';

export function makeReguler2ScoreKey(
  babId: Reguler2BabId,
  scope: Reguler2ExamScope,
  modeOrFormat: string
): string {
  return babId === 'r2-bab-1' ? `${scope}:${modeOrFormat}` : `${babId}:${scope}:${modeOrFormat}`;
}

export interface Reguler2BabMeta {
  id: Reguler2BabId;
  shortTitle: string;
  title: string;
  badgeText: string;
  shighatBadge: string;
  wazanAr: string;
  wazanLatin: string;
  subtitle: string;
  allScopeTitle: string;
  allScopeSubtitle: string;
  binaIds: readonly Reguler2BinaId[];
  binaLabels: Record<string, string>;
  binaShortLabels: Record<string, string>;
  binaVerbsAr: Record<string, string>;
  hasIsimAlat: boolean;
}

export const REGULER2_BAB_META: Record<Reguler2BabId, Reguler2BabMeta> = {
  'r2-bab-1': {
    id: 'r2-bab-1',
    shortTitle: 'Bab 1 · فَعَلَ — يَفْعُلُ',
    title: 'Ujian Utama Bab 1',
    badgeText: 'Bab 1 · Hal. 12–13',
    shighatBadge: 'Murni 9 Shighat',
    wazanAr: 'فَعَلَ — يَفْعُلُ',
    wazanLatin: "Fa'ala — Yaf'ulu",
    subtitle: "Shahih · Mudha'af · Ajwaf Wawi · Naqish Wawi (Tashrif Istilahi Hal. 12–13)",
    allScopeTitle: "Semua Bina' Hal. 12–13",
    allScopeSubtitle: "Gabungan komprehensif lintas 4 bina' (Shahih, Mudha'af, Ajwaf Wawi & Naqish Wawi — 5 soal per format).",
    binaIds: ['shahih', 'mudhaaf', 'ajwaf_wawi', 'naqish_wawi'],
    binaLabels: {
      shahih: "Fi'il Shahih",
      mudhaaf: "Fi'il Mudha'af",
      ajwaf_wawi: 'Ajwaf Wawi',
      naqish_wawi: 'Naqish Wawi',
      all: "Semua Bina' Hal. 12–13",
    },
    binaShortLabels: {
      shahih: 'Shahih',
      mudhaaf: "Mudha'af",
      ajwaf_wawi: 'Ajwaf Wawi',
      naqish_wawi: 'Naqish Wawi',
      all: "Semua Bina'",
    },
    binaVerbsAr: {
      shahih: 'نَصَرَ · قَتَلَ · رَزَقَ · كَتَبَ · دَخَلَ · خَرَجَ · دَرَسَ',
      mudhaaf: 'مَدَّ · رَدَّ · دَقَّ · تَبَّ · جَرَّ · دَلَّ · مَرَّ',
      ajwaf_wawi: 'صَانَ · قَالَ · صَامَ · تَابَ · زَارَ · عَادَ',
      naqish_wawi: 'غَزَا · دَعَا · تَلَا · رَجَا · نَجَا',
    },
    hasIsimAlat: true,
  },
  'r2-bab-2': {
    id: 'r2-bab-2',
    shortTitle: 'Bab 2 · فَعَّلَ — يُفَعِّلُ',
    title: 'Ujian Utama Bab 2',
    badgeText: 'Bab 2 · Tsulatsi Mazid',
    shighatBadge: 'Murni 8 Shighat',
    wazanAr: 'فَعَّلَ — يُفَعِّلُ',
    wazanLatin: "Fa''ala — Yufa''ilu",
    subtitle: "Shahih · Mudha'af · Mitsal · Ajwaf · Naqish · Lafif Mafruq · Lafif Maqrun (Tashrif Istilahi)",
    allScopeTitle: "Semua Bina' Bab 2",
    allScopeSubtitle: "Gabungan komprehensif lintas 7 bina' (Shahih, Mudha'af, Mitsal, Ajwaf, Naqish, Lafif Mafruq & Maqrun — 5 soal per format).",
    binaIds: ['shahih', 'mudhaaf', 'mitsal', 'ajwaf', 'naqish', 'lafif_mafruq', 'lafif_maqrun'],
    binaLabels: {
      shahih: "Fi'il Shahih",
      mudhaaf: "Fi'il Mudha'af",
      mitsal: "Fi'il Mitsal",
      ajwaf: "Fi'il Ajwaf",
      naqish: "Fi'il Naqish",
      lafif_mafruq: 'Lafif Mafruq',
      lafif_maqrun: 'Lafif Maqrun',
      all: "Semua Bina' Bab 2",
    },
    binaShortLabels: {
      shahih: 'Shahih',
      mudhaaf: "Mudha'af",
      mitsal: 'Mitsal',
      ajwaf: 'Ajwaf',
      naqish: 'Naqish',
      lafif_mafruq: 'Lafif Mafruq',
      lafif_maqrun: 'Lafif Maqrun',
      all: "Semua Bina'",
    },
    binaVerbsAr: {
      shahih: 'فَرَّحَ · دَخَّلَ · خَبَّرَ · قَطَّعَ',
      mudhaaf: 'كَرَّرَ · مَدَّدَ · قَلَّلَ · خَفَّفَ',
      mitsal: 'وَحَّدَ · وَكَّلَ · يَسَّرَ · وَرَّثَ',
      ajwaf: 'حَوَّلَ · زَوَّرَ · جَوَّزَ · طَوَّلَ',
      naqish: 'رَبَّى · صَلَّى · نَقَّى · سَمَّى',
      lafif_mafruq: 'وَصَّى · وَشَّى · وَفَّى · وَلَّى',
      lafif_maqrun: 'قَوَّى · لَوَّى · غَوَّى · سَوَّى',
    },
    hasIsimAlat: false,
  },
};

export const REGULER2_QUESTIONS_PER_FORMAT = 5;
export const REGULER2_TULIS_DURATION_SEC = 600; // 10 menit untuk 5 soal

export const REGULER2_EXAM_FORMAT_META: Record<
  Reguler2ExamFormat,
  { label: string; shortLabel: string; description: string }
> = {
  mcq: {
    label: 'Pilihan Ganda',
    shortLabel: 'Pilihan Ganda',
    description:
      "Analisis shighat, wazan, mashdar, dan alasan perubahan huruf (i'lal/idgham).",
  },
  assemble: {
    label: 'Rakit Kata',
    shortLabel: 'Rakit Kata',
    description:
      'Susun potongan huruf berharakat menjadi bentuk shighat Istilahi yang tepat.',
  },
  matching: {
    label: "Cocokkan Bina'",
    shortLabel: 'Cocokkan',
    description:
      "Pasangkan bentuk kata dengan nama shighat, mashdar, wazan, atau bina'-nya.",
  },
  tap_word: {
    label: 'Ketuk Kata',
    shortLabel: 'Ketuk Kata',
    description:
      'Ketuk langsung kata yang sesuai shighat target di dalam kalimat Arab.',
  },
};

/** Sanitized client-side question types (tanpa kunci jawaban maupun pembahasan) */
interface BaseClientQuestion {
  id: string;
  format: Reguler2ExamFormat;
  bina: Reguler2BinaId | 'campuran';
  binaBadge: string;
  halaman: string;
  shighatTag: string;
  prompt: string;
}

export interface ClientReguler2McqQuestion extends BaseClientQuestion {
  format: 'mcq';
  arabicCue?: string;
  options: {
    id: string;
    labelAr?: string;
    labelText?: string;
  }[];
}

export interface ClientReguler2AssembleQuestion extends BaseClientQuestion {
  format: 'assemble';
  rootCue: string;
  wazanCue: string;
  availableTiles: string[];
  joinWithSpace?: boolean;
}

export interface ClientReguler2MatchingQuestion extends BaseClientQuestion {
  format: 'matching';
  leftItems: { id: string; leftAr: string }[];
  rightItems: { rightKey: string; rightLabel: string }[];
}

export interface ClientReguler2TapWordQuestion extends BaseClientQuestion {
  format: 'tap_word';
  tokens: string[];
  sentenceTranslation: string;
}

export type ClientReguler2ExamQuestion =
  | ClientReguler2McqQuestion
  | ClientReguler2AssembleQuestion
  | ClientReguler2MatchingQuestion
  | ClientReguler2TapWordQuestion;

export type ClientReguler2AnswerPayload =
  | { questionId: string; format: 'mcq'; selectedOptionId: string }
  | { questionId: string; format: 'assemble'; selectedTileIndices: number[] }
  | { questionId: string; format: 'matching'; matchedPairs: Record<string, string> }
  | { questionId: string; format: 'tap_word'; selectedTokenIndex: number };

export interface GradedReguler2Record {
  questionId: string;
  format: Reguler2ExamFormat;
  binaBadge: string;
  shighatTag: string;
  prompt: string;
  isCorrect: boolean;
  userAnswerSummary: string;
  correctAnswerSummary: string;
  explanation: string;
}
