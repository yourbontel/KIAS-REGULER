export type Reguler2BinaId = 'shahih' | 'mudhaaf' | 'ajwaf_wawi' | 'naqish_wawi';
export type Reguler2ExamFormat = 'mcq' | 'assemble' | 'matching' | 'tap_word';
export type Reguler2ExamScope = Reguler2BinaId | 'all';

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
    label: "Matching Bina'",
    shortLabel: 'Matching',
    description:
      "Pasangkan bentuk kata dengan nama shighat, mashdar, wazan, atau bina'-nya.",
  },
  tap_word: {
    label: 'Tap-the-Word',
    shortLabel: 'Tap-the-Word',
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
  halaman: 'Hal. 12' | 'Hal. 13' | 'Hal. 12–13';
  shighatTag: string;
  prompt: string;
}

export interface ClientReguler2McqQuestion extends BaseClientQuestion {
  format: 'mcq';
  arabicCue?: string;
  options: {
    id: string;
    labelAr?: string;
    labelText: string;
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
