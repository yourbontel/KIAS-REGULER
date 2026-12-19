import { Reguler2BinaId } from './reguler2LisanData';

export type Reguler2ExamFormat = 'mcq' | 'assemble' | 'matching' | 'tap_word';

export type Reguler2ExamScope = Reguler2BinaId | 'all';

interface BaseReguler2Question {
  id: string;
  format: Reguler2ExamFormat;
  bina: Reguler2BinaId | 'campuran';
  binaBadge: string;
  halaman: 'Hal. 12' | 'Hal. 13' | 'Hal. 12–13';
  shighatTag: string;
  prompt: string;
  explanation: string;
}

export interface Reguler2McqQuestion extends BaseReguler2Question {
  format: 'mcq';
  arabicCue?: string;
  options: {
    id: string;
    labelAr?: string;
    labelText: string;
  }[];
  correctOptionId: string;
}

export interface Reguler2AssembleQuestion extends BaseReguler2Question {
  format: 'assemble';
  rootCue: string;
  wazanCue: string;
  targetAr: string;
  /** Ordered sequence of tile texts that form the correct answer */
  correctTiles: string[];
  /** All clickable tiles (correct + distractors), shuffled deterministically */
  availableTiles: string[];
  /** Join tokens with space if true (e.g. لَا تَكْتُبْ), otherwise concatenate directly */
  joinWithSpace?: boolean;
}

export interface Reguler2MatchingQuestion extends BaseReguler2Question {
  format: 'matching';
  pairs: {
    id: string;
    leftAr: string;
    rightLabel: string;
  }[];
  /** Pre-shuffled right column IDs so order differs from left column */
  rightOrder: string[];
}

export interface Reguler2TapWordQuestion extends BaseReguler2Question {
  format: 'tap_word';
  /** Clickable Arabic tokens in sentence order */
  tokens: string[];
  correctTokenIndex: number;
  sentenceTranslation: string;
}

export type Reguler2ExamQuestion =
  | Reguler2McqQuestion
  | Reguler2AssembleQuestion
  | Reguler2MatchingQuestion
  | Reguler2TapWordQuestion;

export const REGULER2_EXAM_FORMAT_META: Record<
  Reguler2ExamFormat,
  { label: string; shortLabel: string; description: string }
> = {
  mcq: {
    label: 'Pilihan Ganda',
    shortLabel: 'Pilihan Ganda',
    description: "Analisis shighat, wazan, mashdar, dan alasan perubahan huruf (i'lal/idgham).",
  },
  assemble: {
    label: 'Rakit Kata',
    shortLabel: 'Rakit Kata',
    description: 'Susun potongan huruf berharakat menjadi bentuk shighat Istilahi yang tepat.',
  },
  matching: {
    label: "Matching Bina'",
    shortLabel: 'Matching',
    description: "Pasangkan bentuk kata dengan nama shighat, mashdar, wazan, atau bina'-nya.",
  },
  tap_word: {
    label: 'Tap-the-Word',
    shortLabel: 'Tap-the-Word',
    description: 'Ketuk langsung kata yang sesuai shighat target di dalam kalimat Arab.',
  },
};

/**
 * Bank Soal Ujian Utama Reguler 2 — Bab 1: فَعَلَ - يَفْعُلُ
 * Sumber: Kitab Halaman 12–13 & Latihan Variasi Fi'il Bab 1 (Murni Tashrif Istilahi).
 * Cakupan 4 Bina' (masing-masing 12 soal: 3 MCQ, 3 Rakit Kata, 3 Matching, 3 Tap-the-Word)
 * + 4 soal Matching Campuran 4 Bina' = Total 52 soal.
 * - Shahih: نَصَرَ, قَتَلَ, رَزَقَ, كَتَبَ, دَخَلَ, خَرَجَ, دَرَسَ.
 * - Mudha'af: مَدَّ, رَدَّ, دَقَّ, تَبَّ, جَرَّ, دَلَّ, مَرَّ.
 * - Ajwaf Wawi: صَانَ, قَالَ, صَامَ, تَابَ, زَارَ, عَادَ.
 * - Naqish Wawi: غَزَا, دَعَا, تَلَا, رَجَا, نَجَا.
 */
export const REGULER2_BAB1_EXAM_QUESTIONS: Reguler2ExamQuestion[] = [
  // =========================================================================
  // 1A. PILIHAN GANDA — SHAHIH (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mcq-1',
    format: 'mcq',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم الآلة',
    prompt:
      "Pada Fi'il Shahih نَصَرَ - يَنْصُرُ, bentuk Isim Alat mengikuti wazan مِفْعَلٌ. Manakah bentuk Isim Alat yang tepat?",
    arabicCue: 'نَصَرَ — يَنْصُرُ (وِزَانُ اسْمِ الْآلَةِ: مِفْعَلٌ)',
    options: [
      { id: 'a', labelAr: 'مَنْصَرٌ', labelText: 'Mim berharakat fathah' },
      { id: 'b', labelAr: 'مِنْصَرٌ', labelText: 'Mim berharakat kasrah' },
      { id: 'c', labelAr: 'مَنْصُوْرٌ', labelText: 'Dengan wawu sebelum akhir' },
      { id: 'd', labelAr: 'نَاصِرٌ', labelText: 'Alif setelah huruf pertama' },
    ],
    correctOptionId: 'b',
    explanation:
      "Isim Alat pada Bab 1 mengikuti wazan مِفْعَلٌ (mim kasrah), sehingga dari نَصَرَ menjadi مِنْصَرٌ. Adapun مَنْصَرٌ adalah Isim Zaman/Makan/Mashdar Mim, مَنْصُوْرٌ adalah Isim Maf'ul, dan نَاصِرٌ adalah Isim Fa'il.",
  },
  {
    id: 'r2-b1-mcq-2',
    format: 'mcq',
    bina: 'shahih',
    binaBadge: 'Shahih (كَتَبَ)',
    halaman: 'Hal. 12–13',
    shighatTag: 'فعل الأمر',
    prompt:
      "Pada Fi'il Shahih كَتَبَ - يَكْتُبُ, mengapa hamzah pada Fi'il Amr أُكْتُبْ berharakat dhammah (أُ), bukan kasrah?",
    arabicCue: 'كَتَبَ ← يَكْتُبُ ← أُكْتُبْ',
    options: [
      {
        id: 'a',
        labelText: "Karena 'ain fi'il pada Fi'il Mudhari'-nya (يَكْتُبُ) berharakat dhammah",
      },
      {
        id: 'b',
        labelText: "Karena fa' fi'il pada Fi'il Madhi-nya (كَتَبَ) berharakat fathah",
      },
      {
        id: 'c',
        labelText: "Karena semua Fi'il Amr pada Tsulatsi Mujarrad selalu berharakat dhammah",
      },
      {
        id: 'd',
        labelText: 'Karena huruf akhirnya (ب) berharakat sukun',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Hamzah washal pada Fi'il Amr mengikuti harakat 'ain fi'il di Fi'il Mudhari'. Karena يَكْتُبُ ber-'ain dhammah (Bab 1 فَعَلَ - يَفْعُلُ), maka Fi'il Amr-nya berharakat dhammah: أُكْتُبْ (wazan أُفْعُلْ).",
  },
  {
    id: 'r2-b1-mcq-3',
    format: 'mcq',
    bina: 'shahih',
    binaBadge: 'Shahih (دَخَلَ · خَرَجَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الزمان والمكان',
    prompt:
      "Manakah pasangan Isim Makan (tempat masuk & tempat keluar) dari دَخَلَ - يَدْخُلُ dan خَرَجَ - يَخْرُجُ sesuai wazan مَفْعَلٌ?",
    arabicCue: 'دَخَلَ (دُخُوْلًا)  ·  خَرَجَ (خُرُوْجًا)',
    options: [
      { id: 'a', labelAr: 'مَدْخَلٌ  ·  مَخْرَجٌ', labelText: 'Mim fathah (wazan مَفْعَلٌ)' },
      { id: 'b', labelAr: 'مِدْخَلٌ  ·  مِخْرَجٌ', labelText: 'Mim kasrah (wazan مِفْعَلٌ)' },
      { id: 'c', labelAr: 'دَاخِلٌ  ·  خَارِجٌ', labelText: "Wazan فَاعِلٌ (Isim Fa'il)" },
      { id: 'd', labelAr: 'مَدْخُوْلٌ  ·  مَخْرُوْجٌ', labelText: "Wazan مَفْعُوْلٌ (Isim Maf'ul)" },
    ],
    correctOptionId: 'a',
    explanation:
      "Isim Zaman, Isim Makan, dan Mashdar Mim pada Bab 1 mengikuti wazan مَفْعَلٌ (mim fathah), sehingga dari دَخَلَ menjadi مَدْخَلٌ (pintu masuk) dan dari خَرَجَ menjadi مَخْرَجٌ (jalan keluar).",
  },

  // =========================================================================
  // 1B. PILIHAN GANDA — MUDHA'AF (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mcq-4',
    format: 'mcq',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt:
      "Pada Fi'il Mudha'af مَدَّ - يَمُدُّ, hampir seluruh shighat mengalami idgham (tasydid), kecuali satu shighat yang dua huruf د-nya terpisah. Shighat manakah itu?",
    arabicCue: 'مَدَّ · يَمُدُّ · مَادٌّ · مُدَّ · مَمَدٌّ',
    options: [
      { id: 'a', labelAr: 'مَمْدُوْدٌ', labelText: "Isim Maf'ul" },
      { id: 'b', labelAr: 'مَمَدٌّ', labelText: 'Isim Zaman / Makan / Mim' },
      { id: 'c', labelAr: 'مِمَدٌّ', labelText: 'Isim Alat' },
      { id: 'd', labelAr: 'لَا تَمُدَّ', labelText: "Fi'il Nahyi" },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Isim Maf'ul مَمْدُوْدٌ (wazan مَفْعُوْلٌ), dua huruf kembar (د dan د) dipisahkan oleh wawu maf'ul (وْ), sehingga idgham tidak terjadi.",
  },
  {
    id: 'r2-b1-mcq-5',
    format: 'mcq',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (رَدَّ)",
    halaman: 'Hal. 12–13',
    shighatTag: 'اسم الفاعل والمفعول',
    prompt:
      "Jika mengikuti pola مَدَّ - يَمُدُّ, manakah pasangan Isim Fa'il dan Isim Maf'ul yang tepat dari Fi'il Mudha'af رَدَّ - يَرُدُّ?",
    arabicCue: 'رَدَّ — يَرُدُّ — رَدًّا',
    options: [
      { id: 'a', labelAr: 'رَادٌّ  ·  مَرْدُوْدٌ', labelText: "Isim Fa'il diidgham, Isim Maf'ul terurai" },
      { id: 'b', labelAr: 'رَادِدٌ  ·  مَرَدٌّ', labelText: "Isim Fa'il terurai, Isim Maf'ul diidgham" },
      { id: 'c', labelAr: 'رَائِدٌ  ·  مَرُوْدٌ', labelText: 'Mengikuti pola Ajwaf Wawi' },
      { id: 'd', labelAr: 'رَادٍ  ·  مَرْدُوٌّ', labelText: 'Mengikuti pola Naqish Wawi' },
    ],
    correctOptionId: 'a',
    explanation:
      "Sama seperti مَدَّ → مَادٌّ & مَمْدُوْدٌ, maka رَدَّ (akar ر-د-د) menghasilkan Isim Fa'il رَادٌّ (tasydid) dan Isim Maf'ul مَرْدُوْدٌ (dua huruf د terpisah oleh wawu maf'ul).",
  },
  {
    id: 'r2-b1-mcq-mud-3',
    format: 'mcq',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ · مَرَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'المكان والآلة',
    prompt:
      "Pada Fi'il Mudha'af مَدَّ - يَمُدُّ, manakah perbedaan yang tepat antara Isim Zaman/Makan/Mim dan Isim Alat?",
    arabicCue: 'مَمَدٌّ   vs   مِمَدٌّ',
    options: [
      {
        id: 'a',
        labelAr: 'مَمَدٌّ (Zaman/Makan/Mim) · مِمَدٌّ (Alat)',
        labelText: 'Mim fathah untuk Zaman/Makan/Mim, mim kasrah untuk Alat',
      },
      {
        id: 'b',
        labelAr: 'مِمَدٌّ (Zaman/Makan/Mim) · مَمَدٌّ (Alat)',
        labelText: 'Mim kasrah untuk Zaman/Makan/Mim, mim fathah untuk Alat',
      },
      {
        id: 'c',
        labelAr: 'مَمْدَدٌ (Zaman/Makan/Mim) · مِمْدَدٌ (Alat)',
        labelText: 'Keduanya tidak diidghamkan',
      },
      {
        id: 'd',
        labelAr: 'مَمْدُوْدٌ (Zaman/Makan/Mim) · مَادٌّ (Alat)',
        labelText: 'Mengikuti wazan مَفْعُوْلٌ dan فَاعِلٌ',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Mudha'af Bab 1, Isim Zaman/Makan/Mim berwazan مَفْعَلٌ → مَمَدٌّ (mim fathah, seperti مَمَرٌّ dari مَرَّ), sedangkan Isim Alat berwazan مِفْعَلٌ → مِمَدٌّ (mim kasrah). Keduanya tetap mengalami idgham.",
  },

  // =========================================================================
  // 1C. PILIHAN GANDA — AJWAF WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mcq-6',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ · قَالَ)',
    halaman: 'Hal. 13',
    shighatTag: "Analisis I'lal",
    prompt:
      "Pada Ajwaf Wawi صَانَ (صُنْ) dan قَالَ (قُلْ), mengapa huruf wawu gugur pada Fi'il Amr, tetapi tetap tampak utuh pada Isim Alat مِصْوَنٌ / مِقْوَلٌ?",
    arabicCue: 'صُنْ / قُلْ   vs   مِصْوَنٌ / مِقْوَلٌ',
    options: [
      {
        id: 'a',
        labelText:
          "Pada صُنْ & قُلْ terjadi pertemuan dua sukun (وْ dan huruf akhir sukun) sehingga wawu gugur; pada مِصْوَنٌ & مِقْوَلٌ wawu berharakat fathah setelah huruf sukun",
      },
      {
        id: 'b',
        labelText:
          "Karena Isim Alat tidak pernah mengalami perubahan huruf pada semua kategori fi'il",
      },
      {
        id: 'c',
        labelText: "Karena صُنْ dan قُلْ bukan berasal dari fi'il berakar huruf wawu",
      },
      {
        id: 'd',
        labelText: 'Karena pada صُنْ dan قُلْ huruf wawu berubah menjadi hamzah lalu dihapus',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Asal صُنْ adalah صُوْنْ dan asal قُلْ adalah قُوْلْ. Karena bertemu dua sukun, huruf illat wawu dibuang sehingga menjadi صُنْ dan قُلْ. Sedangkan pada مِصْوَنٌ / مِقْوَلٌ (wazan مِفْعَلٌ), wawu berharakat fathah setelah huruf sukun sehingga tetap dibaca utuh.",
  },
  {
    id: 'r2-b1-mcq-ajw-2',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt:
      "Mengapa bentuk Isim Maf'ul dari Ajwaf Wawi صَانَ - يَصُوْنُ adalah مَصُوْنٌ (satu wawu), bukan مَصْوُوْنٌ?",
    arabicCue: 'صَانَ ← مَصْوُوْنٌ ← مَصُوْنٌ',
    options: [
      {
        id: 'a',
        labelText:
          "Harakat dhammah wawu dipindah ke huruf sebelumnya (ص), lalu salah satu dari dua wawu sukun dibuang",
      },
      {
        id: 'b',
        labelText: "Karena Isim Maf'ul Ajwaf Wawi mengikuti wazan فَاعِلٌ bukan مَفْعُوْلٌ",
      },
      {
        id: 'c',
        labelText: 'Karena kedua wawu diidghamkan menjadi wawu bertasydid seperti مَغْزُوٌّ',
      },
      {
        id: 'd',
        labelText: 'Karena huruf wawu diubah menjadi alif seperti pada Fi\'il Madhi',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Asalnya مَصْوُوْنٌ (wazan مَفْعُوْلٌ). Harakat dhammah pada 'ain fi'il (وُ) dipindah ke ص sukun sehingga menjadi مَصُوْوْنٌ; karena bertemu dua wawu sukun, satu wawu dibuang hingga menjadi مَصُوْنٌ (sama seperti مَقُوْلٌ dari قَالَ).",
  },
  {
    id: 'r2-b1-mcq-ajw-3',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (تَابَ · زَارَ)',
    halaman: 'Hal. 12–13',
    shighatTag: 'الفاعل والمكان',
    prompt:
      "Mengikuti pola صَانَ (صَائِنٌ · مَصَانٌ), manakah pasangan Isim Fa'il dari تَابَ dan Isim Makan dari زَارَ yang tepat?",
    arabicCue: 'تَابَ (اسم الفاعل)  ·  زَارَ (اسم المكان)',
    options: [
      { id: 'a', labelAr: 'تَائِبٌ  ·  مَزَارٌ', labelText: 'Hamzah kasrah & alif setelah fathah' },
      { id: 'b', labelAr: 'تَاوِبٌ  ·  مَزْوَرٌ', labelText: 'Wawu tetap utuh pada keduanya' },
      { id: 'c', labelAr: 'تَابٌّ  ·  مَزَرٌّ', labelText: 'Mengikuti pola Mudha\'af' },
      { id: 'd', labelAr: 'تَائِبٌ  ·  مِزْوَرٌ', labelText: 'Mim kasrah (Isim Alat)' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Ajwaf Wawi Bab 1, Isim Fa'il mengubah wawu menjadi hamzah kasrah (تَابَ → تَائِبٌ, sepola صَائِنٌ), dan Isim Zaman/Makan mengubah wawu menjadi alif setelah memindah fathahnya (زَارَ → مَزَارٌ, sepola مَصَانٌ).",
  },

  // =========================================================================
  // 1D. PILIHAN GANDA — NAQISH WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mcq-7',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الأمر والناهي',
    prompt:
      "Mengikuti pola غَزَا - يَغْزُوْ (أُغْزُ · لَا تَغْزُ), manakah pasangan Fi'il Amr dan Fi'il Nahyi yang tepat dari Naqish Wawi دَعَا - يَدْعُوْ?",
    arabicCue: 'دَعَا — يَدْعُوْ (فعل الأمر + الفعل الناهي)',
    options: [
      { id: 'a', labelAr: 'أُدْعُ  ·  لَا تَدْعُ', labelText: 'Wawu gugur, menyisakan dhammah' },
      { id: 'b', labelAr: 'أُدْعُوْ  ·  لَا تَدْعُوْ', labelText: 'Wawu tetap ada' },
      { id: 'c', labelAr: 'دُعْ  ·  لَا تَدُعْ', labelText: 'Tanpa hamzah washal' },
      { id: 'd', labelAr: 'أُدْعِ  ·  لَا تَدْعِ', labelText: 'Diakhiri kasrah' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Naqish Wawi دَعَا - يَدْعُوْ, tanda mabni Fi'il Amr dan jazm Fi'il Nahyi adalah membuang huruf illat wawu (حذف حرف العلة), menyisakan dhammah pada ع: أُدْعُ dan لَا تَدْعُ.",
  },
  {
    id: 'r2-b1-mcq-naq-2',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt:
      "Mengapa Isim Fa'il dari Naqish Wawi غَزَا - يَغْزُوْ berbentuk غَازٍ (isim manqush bertanwin kasrah), bukan غَازِوٌ?",
    arabicCue: 'غَازِوٌ ← غَازِيٌ ← غَازٍ',
    options: [
      {
        id: 'a',
        labelText:
          'Wawu di akhir setelah kasrah diubah menjadi ya\', lalu ya\' gugur saat bertemu tanwin (isim manqush)',
      },
      {
        id: 'b',
        labelText: 'Karena Fi\'il Naqish Wawi tidak memiliki huruf illat pada Isim Fa\'il',
      },
      {
        id: 'c',
        labelText: 'Karena wawu diubah menjadi hamzah seperti pada Ajwaf Wawi صَائِنٌ',
      },
      {
        id: 'd',
        labelText: 'Karena semua Isim Fa\'il Bab 1 harus diakhiri kasratain',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Asal Isim Fa'il غَزَا adalah غَازِوٌ. Karena wawu berada di ujung kata setelah harakat kasrah, ia berubah menjadi ya' (غَازِيٌ), lalu ya' gugur karena bertemu tanwin pada keadaan rafa' nakirah sehingga menjadi غَازٍ (sama seperti دَاعٍ dan رَاجٍ).",
  },
  {
    id: 'r2-b1-mcq-naq-3',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'المكان والآلة',
    prompt:
      "Pada tabel Kitab Hal. 13 untuk Naqish Wawi غَزَا, manakah pasangan Isim Zaman/Makan/Mim dan Isim Alat yang benar?",
    arabicCue: 'غَزَا — يَغْزُوْ (الزمان والمكان  ·  اسم الآلة)',
    options: [
      {
        id: 'a',
        labelAr: 'مَغْزًى  ·  مِغْزًى',
        labelText: 'Mim fathah (Zaman/Makan/Mim) & mim kasrah (Alat), keduanya berakhir alif maqshurah',
      },
      {
        id: 'b',
        labelAr: 'مَغْزَوٌ  ·  مِغْزَوٌ',
        labelText: 'Wawu tetap tampak utuh di akhir',
      },
      {
        id: 'c',
        labelAr: 'مَغْزُوٌّ  ·  مِغْزُوٌّ',
        labelText: 'Berakhir wawu bertasydid',
      },
      {
        id: 'd',
        labelAr: 'مَغْزٍ  ·  مِغْزٍ',
        labelText: 'Berakhir kasratain seperti Isim Fa\'il',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Naqish Wawi غَزَا, wawu di akhir setelah fathah berubah menjadi alif maqshurah (ى): Isim Zaman/Makan/Mim menjadi مَغْزًى (mim fathah) dan Isim Alat menjadi مِغْزًى (mim kasrah).",
  },

  // =========================================================================
  // 2A. RAKIT KATA — SHAHIH (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-asm-1',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (قَتَلَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Susun potongan di bawah ini menjadi bentuk Isim Maf'ul dari قَتَلَ!",
    rootCue: 'قَتَلَ — يَقْتُلُ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَقْتُوْلٌ',
    correctTiles: ['مَ', 'قْ', 'تُوْ', 'لٌ'],
    availableTiles: ['تُوْ', 'مِ', 'لٌ', 'مَ', 'تَ', 'قْ'],
    explanation:
      "Isim Maf'ul dari Fi'il Shahih قَتَلَ mengikuti wazan مَفْعُوْلٌ secara utuh: مَ + قْ + تُوْ + لٌ = مَقْتُوْلٌ.",
  },
  {
    id: 'r2-b1-asm-2',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (رَزَقَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Rakit bentuk Isim Fa'il dari Fi'il Shahih رَزَقَ sesuai wazan Bab 1!",
    rootCue: 'رَزَقَ — يَرْزُقُ',
    wazanCue: 'فَاعِلٌ',
    targetAr: 'رَازِقٌ',
    correctTiles: ['رَا', 'زِ', 'قٌ'],
    availableTiles: ['زُ', 'رَا', 'قٌ', 'مَ', 'زِ'],
    explanation:
      "Isim Fa'il dari رَزَقَ mengikuti wazan فَاعِلٌ: رَا + زِ + قٌ = رَازِقٌ (Pemberi rezeki).",
  },
  {
    id: 'r2-b1-asm-3',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (كَتَبَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Rakit bentuk Fi'il Nahyi (larangan) dari كَتَبَ sesuai wazan Bab 1!",
    rootCue: 'كَتَبَ — يَكْتُبُ',
    wazanCue: 'لَا تَفْعُلْ',
    targetAr: 'لَا تَكْتُبْ',
    correctTiles: ['لَا', 'تَكْتُبْ'],
    availableTiles: ['تَكْتُبْ', 'أُكْتُبْ', 'لَا', 'يَكْتُبُ', 'لَمْ'],
    joinWithSpace: true,
    explanation:
      "Fi'il Nahyi dari كَتَبَ dibentuk dengan لَا nahiyah + Fi'il Mudhari' majzum: لَا تَكْتُبْ (wazan لَا تَفْعُلْ).",
  },

  // =========================================================================
  // 2B. RAKIT KATA — MUDHA'AF (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-asm-4',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (رَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Fi'il Mudha'af رَدَّ (idgham terbuka)!",
    rootCue: 'رَدَّ — يَرُدُّ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَرْدُوْدٌ',
    correctTiles: ['مَ', 'رْ', 'دُوْ', 'دٌ'],
    availableTiles: ['دُوْ', 'مِ', 'رْ', 'دَّ', 'مَ', 'دٌ'],
    explanation:
      "Pada Isim Maf'ul dari رَدَّ, dua huruf د terpisah oleh wawu maf'ul sehingga menjadi مَرْدُوْدٌ (sama seperti مَمْدُوْدٌ).",
  },
  {
    id: 'r2-b1-asm-mud-2',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Rakit bentuk Fi'il Nahyi dari Fi'il Mudha'af مَدَّ sesuai tabel Hal. 13!",
    rootCue: 'مَدَّ — يَمُدُّ',
    wazanCue: 'لَا تَفْعُلْ',
    targetAr: 'لَا تَمُدَّ',
    correctTiles: ['لَا', 'تَمُدَّ'],
    availableTiles: ['تَمُدُّ', 'تَمُدَّ', 'مُدَّ', 'لَا', 'لَمْ'],
    joinWithSpace: true,
    explanation:
      "Pada Fi'il Nahyi Mudha'af مَدَّ, huruf akhirnya difathahkan untuk meringankan bacaan tasydid: لَا تَمُدَّ (Hal. 13).",
  },
  {
    id: 'r2-b1-asm-mud-3',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم الآلة',
    prompt: "Rakit bentuk Isim Alat dari Fi'il Mudha'af مَدَّ (perhatikan harakat mim dan tasydid)!",
    rootCue: 'مَدَّ — يَمُدُّ',
    wazanCue: 'مِفْعَلٌ',
    targetAr: 'مِمَدٌّ',
    correctTiles: ['مِ', 'مَ', 'دٌّ'],
    availableTiles: ['مَ', 'دُوْ', 'مِ', 'دٌّ', 'مُ'],
    explanation:
      "Isim Alat dari مَدَّ mengikuti wazan مِفْعَلٌ (mim kasrah) dengan idgham dua huruf د: مِ + مَ + دٌّ = مِمَدٌّ.",
  },

  // =========================================================================
  // 2C. RAKIT KATA — AJWAF WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-asm-5',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَامَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Rakit bentuk Isim Fa'il dari Ajwaf Wawi صَامَ (perhatikan perubahan wawu → hamzah)!",
    rootCue: 'صَامَ — يَصُوْمُ',
    wazanCue: 'فَاعِلٌ',
    targetAr: 'صَائِمٌ',
    correctTiles: ['صَا', 'ئِ', 'مٌ'],
    availableTiles: ['وِ', 'صَا', 'مٌ', 'يِ', 'ئِ'],
    explanation:
      "Asal Isim Fa'il-nya صَاوِمٌ; karena wawu jatuh setelah alif zaidah pada Isim Fa'il, wawu diubah menjadi hamzah berharakat kasrah: صَائِمٌ (seperti صَائِنٌ).",
  },
  {
    id: 'r2-b1-asm-6',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (قَالَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Rakit bentuk Fi'il Nahyi dari Ajwaf Wawi قَالَ (wawu gugur karena dua sukun)!",
    rootCue: 'قَالَ — يَقُوْلُ',
    wazanCue: 'لَا تَفْعُلْ',
    targetAr: 'لَا تَقُلْ',
    correctTiles: ['لَا', 'تَقُلْ'],
    availableTiles: ['تَقُوْلُ', 'قُلْ', 'لَا', 'تَقُلْ', 'لَا تَصُنْ'],
    joinWithSpace: true,
    explanation:
      "Pada Fi'il Nahyi dari قَالَ, huruf illat wawu gugur karena bertemu dua sukun (تَقُوْلْ → تَقُلْ), sehingga menjadi لَا تَقُلْ (seperti لَا تَصُنْ).",
  },
  {
    id: 'r2-b1-asm-ajw-3',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Ajwaf Wawi صَانَ sesuai tabel Hal. 13!",
    rootCue: 'صَانَ — يَصُوْنُ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَصُوْنٌ',
    correctTiles: ['مَ', 'صُوْ', 'نٌ'],
    availableTiles: ['صَا', 'نٌ', 'مَ', 'مِ', 'صُوْ'],
    explanation:
      "Isim Maf'ul dari Ajwaf Wawi صَانَ adalah مَصُوْنٌ (satu wawu gugur dari asal مَصْوُوْنٌ): مَ + صُوْ + نٌ = مَصُوْنٌ.",
  },

  // =========================================================================
  // 2D. RAKIT KATA — NAQISH WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-asm-7',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Naqish Wawi دَعَا (idgham dua wawu)!",
    rootCue: 'دَعَا — يَدْعُوْ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَدْعُوٌّ',
    correctTiles: ['مَ', 'دْ', 'عُ', 'وٌّ'],
    availableTiles: ['عُ', 'مِ', 'وٌّ', 'دْ', 'عٍ', 'مَ'],
    explanation:
      "Asal Isim Maf'ul-nya مَدْعُوْوٌ; pertemuan wawu maf'ul (sukun) dengan wawu lam fi'il diidghamkan menjadi مَدْعُوٌّ (seperti مَغْزُوٌّ).",
  },
  {
    id: 'r2-b1-asm-naq-2',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Rakit bentuk Fi'il Nahyi dari Naqish Wawi غَزَا (huruf illat wawu gugur)!",
    rootCue: 'غَزَا — يَغْزُوْ',
    wazanCue: 'لَا تَفْعُلْ',
    targetAr: 'لَا تَغْزُ',
    correctTiles: ['لَا', 'تَغْزُ'],
    availableTiles: ['تَغْزُوْ', 'أُغْزُ', 'لَا', 'تَغْزُ', 'لَمْ'],
    joinWithSpace: true,
    explanation:
      "Pada Fi'il Nahyi Naqish Wawi غَزَا, tanda jazm-nya membuang huruf illat wawu sehingga menjadi لَا تَغْزُ (Hal. 13).",
  },
  {
    id: 'r2-b1-asm-naq-3',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الزمان والمكان',
    prompt: "Rakit bentuk Isim Zaman/Makan/Mashdar Mim dari Naqish Wawi غَزَا!",
    rootCue: 'غَزَا — يَغْزُوْ',
    wazanCue: 'مَفْعَلٌ',
    targetAr: 'مَغْزًى',
    correctTiles: ['مَ', 'غْ', 'زًى'],
    availableTiles: ['زًى', 'مِ', 'غْ', 'مَ', 'زُوْ'],
    explanation:
      "Isim Zaman/Makan/Mashdar Mim dari غَزَا berwazan مَفْعَلٌ dengan wawu akhir berubah menjadi alif maqshurah: مَ + غْ + زًى = مَغْزًى.",
  },

  // =========================================================================
  // 3A. MATCHING — SHAHIH (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mat-1',
    format: 'matching',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 12–13',
    shighatTag: '4 Isim Musytaq',
    prompt:
      "Pasangkan 4 bentuk isim dari Fi'il Shahih نَصَرَ di kiri dengan nama shighat Istilahinya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'نَاصِرٌ', rightLabel: "اسم الفاعل (Isim Fa'il)" },
      { id: 'p2', leftAr: 'مَنْصُوْرٌ', rightLabel: "اسم المفعول (Isim Maf'ul)" },
      { id: 'p3', leftAr: 'مَنْصَرٌ', rightLabel: 'الزمان والمكان ومصدر الميم' },
      { id: 'p4', leftAr: 'مِنْصَرٌ', rightLabel: 'اسم الآلة (Isim Alat)' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Pada Fi'il Shahih نَصَرَ: نَاصِرٌ (Isim Fa'il), مَنْصُوْرٌ (Isim Maf'ul), مَنْصَرٌ (Zaman/Makan/Mim — mim fathah), dan مِنْصَرٌ (Isim Alat — mim kasrah).",
  },
  {
    id: 'r2-b1-mat-2',
    format: 'matching',
    bina: 'shahih',
    binaBadge: 'Shahih (كَتَبَ · دَرَسَ · رَزَقَ · خَرَجَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Shahih Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'كَتَبَ', rightLabel: 'كَتْبًا وَكِتَابًا وَكِتَابَةً' },
      { id: 'p2', leftAr: 'رَزَقَ', rightLabel: 'رَزْقًا وَرِزْقًا' },
      { id: 'p3', leftAr: 'دَرَسَ', rightLabel: 'دَرْسًا وَدُرُوْسًا' },
      { id: 'p4', leftAr: 'خَرَجَ', rightLabel: 'خُرُوْجًا' },
    ],
    rightOrder: ['p3', 'p4', 'p1', 'p2'],
    explanation:
      "Mashdar Tsulatsi Mujarrad bersifat sima'i sesuai kitab: كَتَبَ (كَتْبًا وَكِتَابًا وَكِتَابَةً), رَزَقَ (رَزْقًا وَرِزْقًا), دَرَسَ (دَرْسًا وَدُرُوْسًا), dan خَرَجَ (خُرُوْجًا).",
  },
  {
    id: 'r2-b1-mat-3',
    format: 'matching',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ · كَتَبَ · دَخَلَ · دَرَسَ)',
    halaman: 'Hal. 13',
    shighatTag: "فعل الأمر (Fi'il Amr)",
    prompt:
      "Pasangkan 4 Fi'il Amr Shahih (wazan أُفْعُلْ) di kiri dengan Fi'il Madhi-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'أُنْصُرْ', rightLabel: 'نَصَرَ — يَنْصُرُ' },
      { id: 'p2', leftAr: 'أُكْتُبْ', rightLabel: 'كَتَبَ — يَكْتُبُ' },
      { id: 'p3', leftAr: 'أُدْخُلْ', rightLabel: 'دَخَلَ — يَدْخُلُ' },
      { id: 'p4', leftAr: 'أُدْرُسْ', rightLabel: 'دَرَسَ — يَدْرُسُ' },
    ],
    rightOrder: ['p4', 'p1', 'p3', 'p2'],
    explanation:
      "Keempat Fi'il Shahih Bab 1 ini membentuk Fi'il Amr berwazan أُفْعُلْ: نَصَرَ → أُنْصُرْ, كَتَبَ → أُكْتُبْ, دَخَلَ → أُدْخُلْ, dan دَرَسَ → أُدْرُسْ.",
  },

  // =========================================================================
  // 3B. MATCHING — MUDHA'AF (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mat-mud-1',
    format: 'matching',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 12–13',
    shighatTag: '4 Isim Musytaq',
    prompt:
      "Pasangkan 4 bentuk isim dari Fi'il Mudha'af مَدَّ di kiri dengan nama shighat Istilahinya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'مَادٌّ', rightLabel: "اسم الفاعل (Isim Fa'il)" },
      { id: 'p2', leftAr: 'مَمْدُوْدٌ', rightLabel: "اسم المفعول (Isim Maf'ul)" },
      { id: 'p3', leftAr: 'مَمَدٌّ', rightLabel: 'الزمان والمكان ومصدر الميم' },
      { id: 'p4', leftAr: 'مِمَدٌّ', rightLabel: 'اسم الآلة (Isim Alat)' },
    ],
    rightOrder: ['p4', 'p2', 'p1', 'p3'],
    explanation:
      "Pada Fi'il Mudha'af مَدَّ: مَادٌّ (Isim Fa'il), مَمْدُوْدٌ (Isim Maf'ul, idgham terbuka), مَمَدٌّ (Zaman/Makan/Mim — mim fathah), dan مِمَدٌّ (Isim Alat — mim kasrah).",
  },
  {
    id: 'r2-b1-mat-mud-2',
    format: 'matching',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (تَبَّ · دَلَّ · مَرَّ · رَدَّ)",
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Mudha'af Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'تَبَّ', rightLabel: 'تَبًّا وَتَبَابًا وَتَبِيْبًا' },
      { id: 'p2', leftAr: 'دَلَّ', rightLabel: 'دِلَالَةً' },
      { id: 'p3', leftAr: 'مَرَّ', rightLabel: 'مَرًّا وَمُرُوْرًا' },
      { id: 'p4', leftAr: 'رَدَّ', rightLabel: 'رَدًّا' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Mashdar Fi'il Mudha'af Bab 1 sesuai daftar kitab: تَبَّ (تَبًّا وَتَبَابًا وَتَبِيْبًا), دَلَّ (دِلَالَةً), مَرَّ (مَرًّا وَمُرُوْرًا), dan رَدَّ (رَدًّا).",
  },
  {
    id: 'r2-b1-mat-mud-3',
    format: 'matching',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ · رَدَّ · دَقَّ · جَرَّ)",
    halaman: 'Hal. 13',
    shighatTag: "فعل الأمر (Fi'il Amr)",
    prompt:
      "Pasangkan 4 Fi'il Amr Mudha'af di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'مُدَّ', rightLabel: 'مَدَّ — يَمُدُّ' },
      { id: 'p2', leftAr: 'رُدَّ', rightLabel: 'رَدَّ — يَرُدُّ' },
      { id: 'p3', leftAr: 'دُقَّ', rightLabel: 'دَقَّ — يَدُقُّ' },
      { id: 'p4', leftAr: 'جُرَّ', rightLabel: 'جَرَّ — يَجُرُّ' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Fi'il Amr Mudha'af Bab 1 dibentuk tanpa hamzah washal karena huruf pertamanya berharakat dhammah: مَدَّ → مُدَّ, رَدَّ → رُدَّ, دَقَّ → دُقَّ, dan جَرَّ → جُرَّ.",
  },

  // =========================================================================
  // 3C. MATCHING — AJWAF WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mat-ajw-1',
    format: 'matching',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 12–13',
    shighatTag: '4 Isim Musytaq',
    prompt:
      "Pasangkan 4 bentuk isim dari Ajwaf Wawi صَانَ di kiri dengan nama shighat Istilahinya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'صَائِنٌ', rightLabel: "اسم الفاعل (Isim Fa'il)" },
      { id: 'p2', leftAr: 'مَصُوْنٌ', rightLabel: "اسم المفعول (Isim Maf'ul)" },
      { id: 'p3', leftAr: 'مَصَانٌ', rightLabel: 'الزمان والمكان ومصدر الميم' },
      { id: 'p4', leftAr: 'مِصْوَنٌ', rightLabel: 'اسم الآلة (Isim Alat)' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Pada Ajwaf Wawi صَانَ (Hal. 12–13): صَائِنٌ (Isim Fa'il), مَصُوْنٌ (Isim Maf'ul), مَصَانٌ (Zaman/Makan/Mim — mim fathah & alif), dan مِصْوَنٌ (Isim Alat — mim kasrah & wawu utuh).",
  },
  {
    id: 'r2-b1-mat-ajw-2',
    format: 'matching',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَامَ · تَابَ · زَارَ · عَادَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Ajwaf Wawi Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'صَامَ', rightLabel: 'صَوْمًا وَصِيَامًا' },
      { id: 'p2', leftAr: 'تَابَ', rightLabel: 'تَوْبًا وَتَوْبَةً' },
      { id: 'p3', leftAr: 'زَارَ', rightLabel: 'زَوْرًا وَزِيَارَةً' },
      { id: 'p4', leftAr: 'عَادَ', rightLabel: 'عَوْدًا وَعَوْدَةً' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Mashdar Ajwaf Wawi Bab 1 sesuai daftar kitab: صَامَ (صَوْمًا وَصِيَامًا), تَابَ (تَوْبًا وَتَوْبَةً), زَارَ (زَوْرًا وَزِيَارَةً), dan عَادَ (عَوْدًا وَعَوْدَةً).",
  },
  {
    id: 'r2-b1-mat-ajw-3',
    format: 'matching',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ · قَالَ · صَامَ · تَابَ)',
    halaman: 'Hal. 13',
    shighatTag: "فعل الأمر (Fi'il Amr)",
    prompt:
      "Pasangkan 4 Fi'il Amr Ajwaf Wawi (wawu gugur) di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'صُنْ', rightLabel: 'صَانَ — يَصُوْنُ' },
      { id: 'p2', leftAr: 'قُلْ', rightLabel: 'قَالَ — يَقُوْلُ' },
      { id: 'p3', leftAr: 'صُمْ', rightLabel: 'صَامَ — يَصُوْمُ' },
      { id: 'p4', leftAr: 'تُبْ', rightLabel: 'تَابَ — يَتُوْبُ' },
    ],
    rightOrder: ['p4', 'p2', 'p1', 'p3'],
    explanation:
      "Pada Fi'il Amr Ajwaf Wawi Bab 1, wawu gugur karena pertemuan dua sukun sehingga tersisa dua huruf: صَانَ → صُنْ, قَالَ → قُلْ, صَامَ → صُمْ, dan تَابَ → تُبْ.",
  },

  // =========================================================================
  // 3D. MATCHING — NAQISH WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mat-naq-1',
    format: 'matching',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 12–13',
    shighatTag: '4 Isim Musytaq',
    prompt:
      "Pasangkan 4 bentuk isim dari Naqish Wawi غَزَا di kiri dengan nama shighat Istilahinya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'غَازٍ', rightLabel: "اسم الفاعل (Isim Fa'il)" },
      { id: 'p2', leftAr: 'مَغْزُوٌّ', rightLabel: "اسم المفعول (Isim Maf'ul)" },
      { id: 'p3', leftAr: 'مَغْزًى', rightLabel: 'الزمان والمكان ومصدر الميم' },
      { id: 'p4', leftAr: 'مِغْزًى', rightLabel: 'اسم الآلة (Isim Alat)' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Pada Naqish Wawi غَزَا (Hal. 12–13): غَازٍ (Isim Fa'il, manqush), مَغْزُوٌّ (Isim Maf'ul, idgham dua wawu), مَغْزًى (Zaman/Makan/Mim — mim fathah), dan مِغْزًى (Isim Alat — mim kasrah).",
  },
  {
    id: 'r2-b1-mat-naq-2',
    format: 'matching',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا · تَلَا · رَجَا · نَجَا)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Naqish Wawi Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'دَعَا', rightLabel: 'دَعْوًا وَدَعْوَةً وَدُعَاءً' },
      { id: 'p2', leftAr: 'تَلَا', rightLabel: 'تِلَاوَةً' },
      { id: 'p3', leftAr: 'رَجَا', rightLabel: 'رَجْوًا وَرَجَاءً' },
      { id: 'p4', leftAr: 'نَجَا', rightLabel: 'نَجْوًا وَنَجَاةً' },
    ],
    rightOrder: ['p4', 'p1', 'p2', 'p3'],
    explanation:
      "Mashdar Naqish Wawi Bab 1 sesuai daftar kitab: دَعَا (دَعْوًا وَدَعْوَةً وَدُعَاءً), تَلَا (تِلَاوَةً), رَجَا (رَجْوًا وَرَجَاءً), dan نَجَا (نَجْوًا وَنَجَاةً).",
  },
  {
    id: 'r2-b1-mat-naq-3',
    format: 'matching',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا · دَعَا · تَلَا · رَجَا)',
    halaman: 'Hal. 13',
    shighatTag: "فعل الأمر (Fi'il Amr)",
    prompt:
      "Pasangkan 4 Fi'il Amr Naqish Wawi (wawu akhir gugur) di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'أُغْزُ', rightLabel: 'غَزَا — يَغْزُوْ' },
      { id: 'p2', leftAr: 'أُدْعُ', rightLabel: 'دَعَا — يَدْعُوْ' },
      { id: 'p3', leftAr: 'أُتْلُ', rightLabel: 'تَلَا — يَتْلُوْ' },
      { id: 'p4', leftAr: 'أُرْجُ', rightLabel: 'رَجَا — يَرْجُوْ' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Fi'il Amr Naqish Wawi Bab 1 membuang huruf illat wawu di akhir dan tetap memakai hamzah washal dhammah: غَزَا → أُغْزُ, دَعَا → أُدْعُ, تَلَا → أُتْلُ, dan رَجَا → أُرْجُ.",
  },

  // =========================================================================
  // 3E. MATCHING — CAMPURAN 4 BINA' (4 Soal — khusus cakupan Semua Bina')
  // =========================================================================
  {
    id: 'r2-b1-mat-4',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (كَتَبَ · دَقَّ · تَابَ · دَعَا)",
    halaman: 'Hal. 12',
    shighatTag: "Bina' & اسم الفاعل",
    prompt:
      "Pasangkan 4 bentuk Isim Fa'il Bab 1 dari fi'il yang berbeda ini dengan kategori Bina'-nya!",
    pairs: [
      { id: 'p1', leftAr: 'كَاتِبٌ', rightLabel: 'صحيح (Shahih)' },
      { id: 'p2', leftAr: 'دَاقٌّ', rightLabel: "مضاعف (Mudha'af)" },
      { id: 'p3', leftAr: 'تَائِبٌ', rightLabel: 'أجواف واوي (Ajwaf Wawi)' },
      { id: 'p4', leftAr: 'دَاعٍ', rightLabel: 'ناقص واوي (Naqish Wawi)' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Ciri khas Isim Fa'il tiap bina' di Bab 1: كَاتِبٌ (Shahih, utuh), دَاقٌّ (Mudha'af, bertasydid), تَائِبٌ (Ajwaf Wawi, hamzah kasrah), dan دَاعٍ (Naqish Wawi, isim manqush bertanwin kasrah).",
  },
  {
    id: 'r2-b1-mat-5',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (قَتَلَ · رَدَّ · صَامَ · تَلَا)",
    halaman: 'Hal. 13',
    shighatTag: 'الأمر ← الماضي',
    prompt: "Pasangkan 4 bentuk Fi'il Amr Bab 1 di kiri dengan Fi'il Madhi asalnya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'أُقْتُلْ', rightLabel: 'قَتَلَ (صحيح)' },
      { id: 'p2', leftAr: 'رُدَّ', rightLabel: 'رَدَّ (مضاعف)' },
      { id: 'p3', leftAr: 'صُمْ', rightLabel: 'صَامَ (أجواف واوي)' },
      { id: 'p4', leftAr: 'أُتْلُ', rightLabel: 'تَلَا (ناقص واوي)' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Pola Fi'il Amr Bab 1 pada keempat bina': قَتَلَ → أُقْتُلْ, رَدَّ → رُدَّ, صَامَ → صُمْ, dan تَلَا → أُتْلُ.",
  },
  {
    id: 'r2-b1-mat-6',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (تَبَّ · صَامَ · تَابَ · دَعَا)",
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar Kitab)',
    prompt:
      "Pasangkan fi'il Mu'tal & Mudha'af Bab 1 di kiri dengan Mashdar-nya dari daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'تَبَّ', rightLabel: 'تَبًّا وَتَبَابًا وَتَبِيْبًا' },
      { id: 'p2', leftAr: 'صَامَ', rightLabel: 'صَوْمًا وَصِيَامًا' },
      { id: 'p3', leftAr: 'تَابَ', rightLabel: 'تَوْبًا وَتَوْبَةً' },
      { id: 'p4', leftAr: 'دَعَا', rightLabel: 'دَعْوًا وَدَعْوَةً وَدُعَاءً' },
    ],
    rightOrder: ['p4', 'p1', 'p3', 'p2'],
    explanation:
      "Sesuai daftar contoh kitab Bab 1: تَبَّ (تَبًّا وَتَبَابًا وَتَبِيْبًا), صَامَ (صَوْمًا وَصِيَامًا), تَابَ (تَوْبًا وَتَوْبَةً), dan دَعَا (دَعْوًا وَدَعْوَةً وَدُعَاءً).",
  },
  {
    id: 'r2-b1-mat-7',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (خَرَجَ · مَدَّ · قَالَ · رَجَا)",
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Pasangkan 4 bentuk Fi'il Nahyi Bab 1 di kiri dengan kategori Bina'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'لَا تَخْرُجْ', rightLabel: 'صحيح (خَرَجَ)' },
      { id: 'p2', leftAr: 'لَا تَمُدَّ', rightLabel: 'مضاعف (مَدَّ)' },
      { id: 'p3', leftAr: 'لَا تَقُلْ', rightLabel: 'أجواف واوي (قَالَ)' },
      { id: 'p4', leftAr: 'لَا تَرْجُ', rightLabel: 'ناقص واوي (رَجَا)' },
    ],
    rightOrder: ['p3', 'p4', 'p2', 'p1'],
    explanation:
      "Ciri Fi'il Nahyi Bab 1: لَا تَخْرُجْ (Shahih, sukun), لَا تَمُدَّ (Mudha'af, fathah tasydid), لَا تَقُلْ (Ajwaf Wawi, wawu gugur), dan لَا تَرْجُ (Naqish Wawi, wawu gugur).",
  },

  // =========================================================================
  // 4A. TAP-THE-WORD — SHAHIH (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-tap-1',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (كَتَبَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari كَتَبَ dalam kalimat berikut!",
    tokens: ['هَذَا', 'الدَّرْسُ', 'مَكْتُوْبٌ', 'فِي', 'الكِتَابِ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Pelajaran ini tertulis di dalam kitab.',
    explanation:
      "Kata مَكْتُوْبٌ mengikuti wazan مَفْعُوْلٌ dan merupakan Isim Maf'ul dari Fi'il Shahih كَتَبَ - يَكْتُبُ.",
  },
  {
    id: 'r2-b1-tap-2',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (رَزَقَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari رَزَقَ dalam kalimat berikut!",
    tokens: ['اللهُ', 'رَازِقٌ', 'كُلَّ', 'عَبْدٍ', 'فِي', 'الأَرْضِ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Allah adalah Pemberi rezeki bagi setiap hamba di bumi.',
    explanation:
      "Kata رَازِقٌ mengikuti wazan فَاعِلٌ dan merupakan Isim Fa'il dari Fi'il Shahih رَزَقَ - يَرْزُقُ.",
  },
  {
    id: 'r2-b1-tap-3',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (دَرَسَ)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari دَرَسَ dalam kalimat berikut!",
    tokens: ['يَا', 'طَالِبُ', 'أُدْرُسْ', 'عِلْمَ', 'الصَّرْفِ', 'بِجِدٍّ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Wahai penuntut ilmu, pelajarilah ilmu shorof dengan sungguh-sungguh.',
    explanation: "Kata أُدْرُسْ adalah Fi'il Amr dari دَرَسَ - يَدْرُسُ mengikuti wazan أُفْعُلْ.",
  },

  // =========================================================================
  // 4B. TAP-THE-WORD — MUDHA'AF (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-tap-4',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (رَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari رَدَّ dalam kalimat berikut!",
    tokens: ['يَا', 'أَخِي', 'رُدَّ', 'السَّلَامَ', 'بِأَحْسَنَ', 'مِنْهُ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Wahai saudaraku, jawablah salam dengan yang lebih baik darinya.',
    explanation:
      "رُدَّ adalah Fi'il Amr dari Fi'il Mudha'af رَدَّ - يَرُدُّ (sepola dengan مُدَّ dari مَدَّ).",
  },
  {
    id: 'r2-b1-tap-mud-2',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari مَدَّ dalam kalimat berikut!",
    tokens: ['هَذَا', 'الحَبْلُ', 'مَمْدُوْدٌ', 'فِي', 'السَّاحَةِ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Tali ini terbentang panjang di halaman.',
    explanation:
      "مَمْدُوْدٌ adalah Isim Maf'ul dari Fi'il Mudha'af مَدَّ - يَمُدُّ (dua huruf د terurai oleh wawu maf'ul).",
  },
  {
    id: 'r2-b1-tap-mud-3',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (دَلَّ)",
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari دَلَّ dalam kalimat berikut!",
    tokens: ['الأُسْتَاذُ', 'دَالٌّ', 'عَلَى', 'الخَيْرِ', 'دَائِمًا'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Ustadz itu senantiasa menunjukkan kepada kebaikan.',
    explanation:
      "دَالٌّ adalah Isim Fa'il dari Fi'il Mudha'af دَلَّ - يَدُلُّ (sepola dengan مَادٌّ dari مَدَّ, bertasydid).",
  },

  // =========================================================================
  // 4C. TAP-THE-WORD — AJWAF WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-tap-5',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (قَالَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Ketuk bentuk Fi'il Nahyi dari قَالَ dalam kalimat berikut!",
    tokens: ['لَا تَقُلْ', 'كَلَامًا', 'لَا', 'يَنْفَعُ', 'النَّاسَ'],
    correctTokenIndex: 0,
    sentenceTranslation: 'Jangan engkau ucapkan perkataan yang tidak bermanfaat bagi manusia.',
    explanation:
      "لَا تَقُلْ adalah Fi'il Nahyi dari Ajwaf Wawi قَالَ - يَقُوْلُ (wawu gugur karena dua sukun, sepola dengan لَا تَصُنْ).",
  },
  {
    id: 'r2-b1-tap-6',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَامَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari صَامَ dalam kalimat berikut!",
    tokens: ['المُؤْمِنُ', 'صَائِمٌ', 'فِي', 'شَهْرِ', 'رَمَضَانَ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Seorang mukmin berpuasa di bulan Ramadhan.',
    explanation:
      "صَائِمٌ adalah Isim Fa'il dari Ajwaf Wawi صَامَ - يَصُوْمُ (wawu berubah menjadi hamzah kasrah, sepola dengan صَائِنٌ).",
  },
  {
    id: 'r2-b1-tap-ajw-3',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari صَانَ dalam kalimat berikut!",
    tokens: ['العِلْمُ', 'النَّافِعُ', 'مَصُوْنٌ', 'فِي', 'صُدُوْرِ', 'الرِّجَالِ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Ilmu yang bermanfaat terjaga di dalam dada para ulama.',
    explanation:
      "مَصُوْنٌ adalah Isim Maf'ul dari Ajwaf Wawi صَانَ - يَصُوْنُ (Hal. 13, satu wawu gugur dari asal مَصْوُوْنٌ).",
  },

  // =========================================================================
  // 4D. TAP-THE-WORD — NAQISH WAWI (3 Soal)
  // =========================================================================
  {
    id: 'r2-b1-tap-7',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (تَلَا)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari تَلَا dalam kalimat berikut!",
    tokens: ['يَا', 'بُنَيَّ', 'أُتْلُ', 'القُرْآنَ', 'كُلَّ', 'صَبَاحٍ'],
    correctTokenIndex: 2,
    sentenceTranslation: "Wahai anakku, bacalah Al-Qur'an setiap pagi.",
    explanation:
      "أُتْلُ adalah Fi'il Amr dari Naqish Wawi تَلَا - يَتْلُوْ (wawu akhir gugur, sepola dengan أُغْزُ).",
  },
  {
    id: 'r2-b1-tap-naq-2',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari دَعَا dalam kalimat berikut!",
    tokens: ['المُسْلِمُ', 'دَاعٍ', 'إِلَى', 'السَّلَامِ', 'وَالخَيْرِ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Seorang muslim adalah penyeru kepada kedamaian dan kebaikan.',
    explanation:
      "دَاعٍ adalah Isim Fa'il dari Naqish Wawi دَعَا - يَدْعُوْ (isim manqush bertanwin kasrah, sepola dengan غَازٍ).",
  },
  {
    id: 'r2-b1-tap-naq-3',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (رَجَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Ketuk bentuk Fi'il Nahyi dari رَجَا dalam kalimat berikut!",
    tokens: ['لَا تَرْجُ', 'النَّفْعَ', 'إِلَّا', 'مِنَ', 'اللهِ'],
    correctTokenIndex: 0,
    sentenceTranslation: 'Janganlah engkau mengharap manfaat kecuali dari Allah.',
    explanation:
      "لَا تَرْجُ adalah Fi'il Nahyi dari Naqish Wawi رَجَا - يَرْجُوْ (wawu akhir gugur sebagai tanda jazm, sepola dengan لَا تَغْزُ).",
  },
];

export function getReguler2Bab1ExamQuestions(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat | 'all' = 'all'
): Reguler2ExamQuestion[] {
  return REGULER2_BAB1_EXAM_QUESTIONS.filter((q) => {
    const scopeMatch = scope === 'all' ? true : q.bina === scope;
    const formatMatch = formatFilter === 'all' ? true : q.format === formatFilter;
    return scopeMatch && formatMatch;
  });
}
