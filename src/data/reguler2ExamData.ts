import type { Reguler2BinaId } from './reguler2ExamMeta.js';
import { REGULER2_BAB1_EXTRA_EXAM_QUESTIONS } from './reguler2Bab1ExtraBank.js';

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
 * Cakupan 4 Bina' (masing-masing 20 soal: 5 MCQ, 5 Rakit Kata, 5 Matching, 5 Tap-the-Word)
 * + 4 soal Matching Campuran 4 Bina' = Total 84 soal.
 * - Shahih: نَصَرَ, قَتَلَ, رَزَقَ, كَتَبَ, دَخَلَ, خَرَجَ, كَفَرَ, سَتَرَ, كَنَسَ, رَقَدَ, دَرَسَ.
 * - Mudha'af: مَدَّ, رَدَّ, دَقَّ, تَبَّ, ذَمَّ, جَرَّ, خَطَّ, دَلَّ, مَرَّ.
 * - Ajwaf Wawi: صَانَ, قَالَ, صَامَ, تَابَ, دَارَ, جَازَ, دَامَ, زَارَ, عَادَ.
 * - Naqish Wawi: غَزَا, دَعَا, بَدَا, تَلَا, رَجَا, خَطَا, خَلَا, عَلَا, نَجَا.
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
      "Pada Fi'il Shahih كَتَبَ - يَكْتُبُ, mengapa hamzah pada Fi'il Amr اُكْتُبْ berharakat dhammah (اُ), bukan kasrah?",
    arabicCue: 'كَتَبَ ← يَكْتُبُ ← اُكْتُبْ',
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
      "Hamzah washal pada Fi'il Amr mengikuti harakat 'ain fi'il di Fi'il Mudhari'. Karena يَكْتُبُ ber-'ain dhammah (Bab 1 فَعَلَ - يَفْعُلُ), maka Fi'il Amr-nya berharakat dhammah: اُكْتُبْ (wazan اُفْعُلْ).",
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
  {
    id: 'r2-b1-mcq-sha-4',
    format: 'mcq',
    bina: 'shahih',
    binaBadge: 'Shahih (كَفَرَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المضارع والمصدر',
    prompt:
      "Pada daftar contoh kitab Bab 1, manakah bentuk Fi'il Mudhari' dan Mashdar yang tepat untuk Fi'il Shahih كَفَرَ?",
    arabicCue: 'كَفَرَ (فَعَلَ — يَفْعُلُ)',
    options: [
      {
        id: 'a',
        labelAr: 'يَكْفُرُ  ·  كُفْرًا وَكُفُوْرًا وَكُفْرَانًا',
        labelText: "'Ain dhammah dengan 3 bentuk mashdar kitab",
      },
      {
        id: 'b',
        labelAr: 'يَكْفِرُ  ·  كَفْرًا وَكِفَارَةً',
        labelText: "'Ain kasrah (Bab 2)",
      },
      {
        id: 'c',
        labelAr: 'يَكْفَرُ  ·  كُفُوْرًا فَقَطْ',
        labelText: "'Ain fathah (Bab 3)",
      },
      {
        id: 'd',
        labelAr: 'يُكْفِرُ  ·  إِكْفَارًا',
        labelText: 'Wazan Tsulatsi Mazid',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Sesuai daftar contoh Fi'il Shahih Bab 1 di kitab, كَفَرَ memiliki Fi'il Mudhari' يَكْفُرُ dan Mashdar كُفْرًا وَكُفُوْرًا وَكُفْرَانًا.",
  },
  {
    id: 'r2-b1-mcq-sha-5',
    format: 'mcq',
    bina: 'shahih',
    binaBadge: 'Shahih (سَتَرَ · كَنَسَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم الآلة',
    prompt:
      "Manakah pasangan Isim Alat (alat penutup & alat penyapu) dari Fi'il Shahih سَتَرَ dan كَنَسَ sesuai wazan مِفْعَلٌ?",
    arabicCue: 'سَتَرَ — يَسْتُرُ  ·  كَنَسَ — يَكْنُسُ',
    options: [
      { id: 'a', labelAr: 'مِسْتَرٌ  ·  مِكْنَسٌ', labelText: 'Mim kasrah (wazan مِفْعَلٌ)' },
      { id: 'b', labelAr: 'مَسْتَرٌ  ·  مَكْنَسٌ', labelText: 'Mim fathah (Isim Zaman/Makan/Mim)' },
      { id: 'c', labelAr: 'مَسْتُوْرٌ  ·  مَكْنُوْسٌ', labelText: "Wazan مَفْعُوْلٌ (Isim Maf'ul)" },
      { id: 'd', labelAr: 'سَاتِرٌ  ·  كَانِسٌ', labelText: "Wazan فَاعِلٌ (Isim Fa'il)" },
    ],
    correctOptionId: 'a',
    explanation:
      "Isim Alat pada Bab 1 berwazan مِفْعَلٌ (mim kasrah), sehingga سَتَرَ → مِسْتَرٌ dan كَنَسَ → مِكْنَسٌ. Adapun مَسْتَرٌ dan مَكْنَسٌ (mim fathah) adalah Isim Zaman/Makan/Mashdar Mim.",
  },

  // =========================================================================
  // 1B. PILIHAN GANDA — MUDHA'AF (5 Soal)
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
  {
    id: 'r2-b1-mcq-mud-4',
    format: 'mcq',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (جَرَّ · مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt:
      "Mengapa bentuk Fi'il Amr dari Mudha'af جَرَّ (جُرَّ) dan مَدَّ (مُدَّ) tidak membutuhkan hamzah washal di awalnya?",
    arabicCue: 'تَجُرُّ ← جُرَّ   ·   تَمُدُّ ← مُدَّ',
    options: [
      {
        id: 'a',
        labelText:
          "Karena setelah huruf mudhara'ah dibuang, huruf pertamanya sudah berharakat dhammah (tidak sukun)",
      },
      {
        id: 'b',
        labelText: "Karena semua Fi'il Bab 1 tidak pernah memakai hamzah washal",
      },
      {
        id: 'c',
        labelText: "Karena huruf akhirnya bertasydid sehingga hamzah washal harus dibuang",
      },
      {
        id: 'd',
        labelText: "Karena جُرَّ dan مُدَّ berasal dari Fi'il Madhi, bukan Fi'il Mudhari'",
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Hamzah washal hanya didatangkan jika huruf pertama setelah membuang huruf mudhara'ah berharakat sukun. Pada تَجُرُّ dan تَمُدُّ, huruf جُ dan مُ sudah berharakat dhammah sehingga langsung bisa dibaca: جُرَّ dan مُدَّ.",
  },
  {
    id: 'r2-b1-mcq-mud-5',
    format: 'mcq',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (ذَمَّ · خَطَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt:
      "Mengikuti pola مَدَّ → مَمْدُوْدٌ, manakah pasangan Isim Maf'ul yang tepat dari Fi'il Mudha'af ذَمَّ dan خَطَّ?",
    arabicCue: 'ذَمَّ (ذَمًّا)  ·  خَطَّ (خَطًّا)',
    options: [
      { id: 'a', labelAr: 'مَذْمُوْمٌ  ·  مَخْطُوْطٌ', labelText: 'Dua huruf kembar terpisah wawu' },
      { id: 'b', labelAr: 'مَذَمٌّ  ·  مَخَطٌّ', labelText: 'Wazan مَفْعَلٌ (Zaman/Makan/Mim)' },
      { id: 'c', labelAr: 'ذَامٌّ  ·  خَاطٌّ', labelText: "Wazan فَاعِلٌ (Isim Fa'il)" },
      { id: 'd', labelAr: 'مِذَمٌّ  ·  مِخَطٌّ', labelText: 'Wazan مِفْعَلٌ (Isim Alat)' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Isim Maf'ul Mudha'af Bab 1, idgham terbuka karena dua huruf kembar dipisahkan wawu maf'ul: ذَمَّ → مَذْمُوْمٌ (tercela) dan خَطَّ → مَخْطُوْطٌ (tertulis/manuskrip).",
  },

  // =========================================================================
  // 1C. PILIHAN GANDA — AJWAF WAWI (5 Soal)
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
  {
    id: 'r2-b1-mcq-ajw-4',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (دَارَ · عَادَ)',
    halaman: 'Hal. 12–13',
    shighatTag: 'المضارع والأمر',
    prompt:
      "Mengikuti pola صَانَ - يَصُوْنُ - صُنْ, manakah pasangan Fi'il Mudhari' dan Fi'il Amr yang benar dari دَارَ dan عَادَ?",
    arabicCue: 'دَارَ (دَوْرًا)  ·  عَادَ (عَوْدًا وَعَوْدَةً)',
    options: [
      { id: 'a', labelAr: 'يَدُوْرُ · دُرْ   |   يَعُوْدُ · عُدْ', labelText: 'Wawu tampak di Mudhari\', gugur di Amr' },
      { id: 'b', labelAr: 'يَدَارُ · دَارْ   |   يَعَادُ · عَادْ', labelText: 'Alif tetap dipertahankan' },
      { id: 'c', labelAr: 'يَدِيْرُ · دِرْ   |   يَعِيْدُ · عِدْ', labelText: 'Mengikuti pola Ajwaf Ya\'i' },
      { id: 'd', labelAr: 'يَدُوْرُ · اُدُوْرْ   |   يَعُوْدُ · اُعُوْدْ', labelText: 'Memakai hamzah washal & wawu utuh' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Ajwaf Wawi Bab 1, huruf wawu tampak pada Fi'il Mudhari' (يَدُوْرُ, يَعُوْدُ) dan gugur pada Fi'il Amr karena bertemu dua sukun (دُرْ, عُدْ).",
  },
  {
    id: 'r2-b1-mcq-ajw-5',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (دَامَ · جَازَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Sesuai daftar contoh Ajwaf Wawi Bab 1 di kitab, manakah pasangan Mashdar yang tepat untuk دَامَ dan جَازَ?",
    arabicCue: 'دَامَ — يَدُوْمُ  ·  جَازَ — يَجُوْزُ',
    options: [
      {
        id: 'a',
        labelAr: 'دَوْمًا وَدَوَامًا   ·   جَوْزًا وَجَوَازًا',
        labelText: 'Akar wawu tampak utuh pada mashdar',
      },
      {
        id: 'b',
        labelAr: 'دَامًا وَدِيَامًا   ·   جَازًا وَجِيَازًا',
        labelText: 'Menggunakan alif dan ya\'',
      },
      {
        id: 'c',
        labelAr: 'دَائِمًا   ·   جَائِزًا',
        labelText: "Bentuk Isim Fa'il manshub",
      },
      {
        id: 'd',
        labelAr: 'مَدَامًا   ·   مَجَازًا',
        labelText: 'Bentuk Mashdar Mim manshub',
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Sesuai daftar contoh kitab Bab 1, دَامَ memiliki Mashdar دَوْمًا وَدَوَامًا dan جَازَ memiliki Mashdar جَوْزًا وَجَوَازًا (huruf asal wawu tampak jelas pada mashdar).",
  },

  // =========================================================================
  // 1D. PILIHAN GANDA — NAQISH WAWI (5 Soal)
  // =========================================================================
  {
    id: 'r2-b1-mcq-7',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الأمر والناهي',
    prompt:
      "Mengikuti pola غَزَا - يَغْزُوْ (اُغْزُ · لَا تَغْزُ), manakah pasangan Fi'il Amr dan Fi'il Nahyi yang tepat dari Naqish Wawi دَعَا - يَدْعُوْ?",
    arabicCue: 'دَعَا — يَدْعُوْ (فعل الأمر + الفعل الناهي)',
    options: [
      { id: 'a', labelAr: 'اُدْعُ  ·  لَا تَدْعُ', labelText: 'Wawu gugur, menyisakan dhammah' },
      { id: 'b', labelAr: 'اُدْعُوْ  ·  لَا تَدْعُوْ', labelText: 'Wawu tetap ada' },
      { id: 'c', labelAr: 'دُعْ  ·  لَا تَدُعْ', labelText: 'Tanpa hamzah washal' },
      { id: 'd', labelAr: 'اُدْعِ  ·  لَا تَدْعِ', labelText: 'Diakhiri kasrah' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Naqish Wawi دَعَا - يَدْعُوْ, tanda mabni Fi'il Amr dan jazm Fi'il Nahyi adalah membuang huruf illat wawu (حذف حرف العلة), menyisakan dhammah pada ع: اُدْعُ dan لَا تَدْعُ.",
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
  {
    id: 'r2-b1-mcq-naq-4',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (عَلَا · نَجَا)',
    halaman: 'Hal. 12',
    shighatTag: "Analisis I'lal",
    prompt:
      "Pada Fi'il Madhi Naqish Wawi seperti غَزَا, عَلَا, dan نَجَا, mengapa huruf akhirnya ditulis alif tegak (ا), padahal akar katanya berhuruf wawu?",
    arabicCue: 'غَزَوَ ← غَزَا   ·   عَلَوَ ← عَلَا   ·   نَجَوَ ← نَجَا',
    options: [
      {
        id: 'a',
        labelText:
          'Karena wawu berharakat jatuh setelah harakat fathah sehingga diubah menjadi alif tegak',
      },
      {
        id: 'b',
        labelText: "Karena semua Fi'il Madhi Tsulatsi diakhiri alif tegak",
      },
      {
        id: 'c',
        labelText: 'Karena huruf wawu di akhir selalu dibuang pada Fi\'il Madhi',
      },
      {
        id: 'd',
        labelText: "Karena asalnya memang huruf ya' bukan wawu",
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Kaidah i'lal qalb: apabila huruf wawu (atau ya') berharakat dan huruf sebelumnya berharakat fathah, ia diubah menjadi alif. Pada Tsulatsi Mujarrad berakar wawu (غَزَوَ, عَلَوَ, نَجَوَ), alif ditulis tegak (ا).",
  },
  {
    id: 'r2-b1-mcq-naq-5',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (تَلَا · رَجَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt:
      "Mengikuti pola غَزَا → مَغْزُوٌّ, manakah pasangan Isim Maf'ul yang tepat dari Naqish Wawi تَلَا dan رَجَا?",
    arabicCue: 'تَلَا — يَتْلُوْ  ·  رَجَا — يَرْجُوْ',
    options: [
      { id: 'a', labelAr: 'مَتْلُوٌّ  ·  مَرْجُوٌّ', labelText: 'Dua wawu diidghamkan (tasydid)' },
      { id: 'b', labelAr: 'مَتْلُوْ  ·  مَرْجُوْ', labelText: 'Tanpa tasydid dan tanwin' },
      { id: 'c', labelAr: 'تَالٍ  ·  رَاجٍ', labelText: "Wazan فَاعِلٌ (Isim Fa'il)" },
      { id: 'd', labelAr: 'مَتْلًى  ·  مَرْجًى', labelText: 'Wazan مَفْعَلٌ (Zaman/Makan/Mim)' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Isim Maf'ul Naqish Wawi Bab 1, wawu maf'ul (sukun) bertemu wawu lam fi'il lalu diidghamkan: تَلَا → مَتْلُوٌّ (yang dibaca) dan رَجَا → مَرْجُوٌّ (yang diharapkan).",
  },

  // =========================================================================
  // 2A. RAKIT KATA — SHAHIH (5 Soal)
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
    availableTiles: ['تَكْتُبْ', 'اُكْتُبْ', 'لَا', 'يَكْتُبُ', 'لَمْ'],
    joinWithSpace: true,
    explanation:
      "Fi'il Nahyi dari كَتَبَ dibentuk dengan لَا nahiyah + Fi'il Mudhari' majzum: لَا تَكْتُبْ (wazan لَا تَفْعُلْ).",
  },
  {
    id: 'r2-b1-asm-sha-4',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (سَتَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Fi'il Shahih سَتَرَ sesuai wazan Bab 1!",
    rootCue: 'سَتَرَ — يَسْتُرُ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَسْتُوْرٌ',
    correctTiles: ['مَ', 'سْ', 'تُوْ', 'رٌ'],
    availableTiles: ['تُوْ', 'مِ', 'رٌ', 'سْ', 'مَ', 'تَ'],
    explanation:
      "Isim Maf'ul dari سَتَرَ mengikuti wazan مَفْعُوْلٌ secara utuh: مَ + سْ + تُوْ + رٌ = مَسْتُوْرٌ (yang tertutup).",
  },
  {
    id: 'r2-b1-asm-sha-5',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (خَرَجَ)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Rakit bentuk Fi'il Amr dari Fi'il Shahih خَرَجَ sesuai wazan اُفْعُلْ!",
    rootCue: 'خَرَجَ — يَخْرُجُ',
    wazanCue: 'اُفْعُلْ',
    targetAr: 'اُخْرُجْ',
    correctTiles: ['اُ', 'خْ', 'رُ', 'جْ'],
    availableTiles: ['رُ', 'اِ', 'خْ', 'جْ', 'اُ', 'رَ'],
    explanation:
      "Fi'il Amr dari خَرَجَ berhamzah washal dhammah mengikuti 'ain fi'il Mudhari' يَخْرُجُ: اُ + خْ + رُ + جْ = اُخْرُجْ.",
  },

  // =========================================================================
  // 2B. RAKIT KATA — MUDHA'AF (5 Soal)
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
  {
    id: 'r2-b1-asm-mud-4',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَرَّ)",
    halaman: 'Hal. 12',
    shighatTag: 'الفعل المضارع',
    prompt: "Rakit bentuk Fi'il Mudhari' dari Fi'il Mudha'af مَرَّ sesuai pola يَمُدُّ!",
    rootCue: 'مَرَّ — مَرًّا وَمُرُوْرًا',
    wazanCue: 'يَفْعُلُ',
    targetAr: 'يَمُرُّ',
    correctTiles: ['يَ', 'مُ', 'رُّ'],
    availableTiles: ['مُ', 'يَ', 'رُّ', 'تَ', 'مَ'],
    explanation:
      "Fi'il Mudhari' dari مَرَّ memindahkan dhammah 'ain fi'il ke mim lalu mengidghamkan dua huruf ر: يَ + مُ + رُّ = يَمُرُّ.",
  },
  {
    id: 'r2-b1-asm-mud-5',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (خَطَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Fi'il Mudha'af خَطَّ (dua huruf ط terpisah wawu)!",
    rootCue: 'خَطَّ — يَخُطُّ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَخْطُوْطٌ',
    correctTiles: ['مَ', 'خْ', 'طُوْ', 'طٌ'],
    availableTiles: ['طُوْ', 'مِ', 'خْ', 'طٌ', 'مَ', 'طَّ'],
    explanation:
      "Pada Isim Maf'ul dari خَطَّ, dua huruf ط terpisah oleh wawu maf'ul sehingga menjadi مَ + خْ + طُوْ + طٌ = مَخْطُوْطٌ.",
  },

  // =========================================================================
  // 2C. RAKIT KATA — AJWAF WAWI (5 Soal)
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
  {
    id: 'r2-b1-asm-ajw-4',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم الآلة',
    prompt: "Rakit bentuk Isim Alat dari Ajwaf Wawi صَانَ (perhatikan wawu tetap utuh)!",
    rootCue: 'صَانَ — يَصُوْنُ',
    wazanCue: 'مِفْعَلٌ',
    targetAr: 'مِصْوَنٌ',
    correctTiles: ['مِ', 'صْ', 'وَ', 'نٌ'],
    availableTiles: ['وَ', 'مَ', 'صْ', 'نٌ', 'مِ', 'صَا'],
    explanation:
      "Isim Alat dari صَانَ berwazan مِفْعَلٌ (mim kasrah) dengan huruf wawu utuh berharakat fathah: مِ + صْ + وَ + نٌ = مِصْوَنٌ.",
  },
  {
    id: 'r2-b1-asm-ajw-5',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (تَابَ)',
    halaman: 'Hal. 12',
    shighatTag: 'الفعل المضارع',
    prompt: "Rakit bentuk Fi'il Mudhari' dari Ajwaf Wawi تَابَ sesuai pola يَصُوْنُ!",
    rootCue: 'تَابَ — تَوْبًا وَتَوْبَةً',
    wazanCue: 'يَفْعُلُ',
    targetAr: 'يَتُوْبُ',
    correctTiles: ['يَ', 'تُوْ', 'بُ'],
    availableTiles: ['تَا', 'يَ', 'بُ', 'تُوْ', 'تُبْ'],
    explanation:
      "Fi'il Mudhari' dari تَابَ mengembalikan huruf asal wawu setelah memindahkan dhammah ke ت: يَ + تُوْ + بُ = يَتُوْبُ.",
  },

  // =========================================================================
  // 2D. RAKIT KATA — NAQISH WAWI (5 Soal)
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
    availableTiles: ['تَغْزُوْ', 'اُغْزُ', 'لَا', 'تَغْزُ', 'لَمْ'],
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
  {
    id: 'r2-b1-asm-naq-4',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم الآلة',
    prompt: "Rakit bentuk Isim Alat dari Naqish Wawi غَزَا (perhatikan harakat mim)!",
    rootCue: 'غَزَا — يَغْزُوْ',
    wazanCue: 'مِفْعَلٌ',
    targetAr: 'مِغْزًى',
    correctTiles: ['مِ', 'غْ', 'زًى'],
    availableTiles: ['غْ', 'مَ', 'زًى', 'مِ', 'زُوْ'],
    explanation:
      "Isim Alat dari غَزَا berwazan مِفْعَلٌ (mim kasrah) dan diakhiri alif maqshurah: مِ + غْ + زًى = مِغْزًى.",
  },
  {
    id: 'r2-b1-asm-naq-5',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (رَجَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Naqish Wawi رَجَا (idgham dua wawu)!",
    rootCue: 'رَجَا — يَرْجُوْ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَرْجُوٌّ',
    correctTiles: ['مَ', 'رْ', 'جُ', 'وٌّ'],
    availableTiles: ['جُ', 'مِ', 'وٌّ', 'رْ', 'مَ', 'جٍ'],
    explanation:
      "Isim Maf'ul dari رَجَا mengidghamkan wawu maf'ul dengan wawu lam fi'il: مَ + رْ + جُ + وٌّ = مَرْجُوٌّ (sepola مَغْزُوٌّ).",
  },

  // =========================================================================
  // 3A. MATCHING — SHAHIH (5 Soal)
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
      "Pasangkan 4 Fi'il Amr Shahih (wazan اُفْعُلْ) di kiri dengan Fi'il Madhi-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'اُنْصُرْ', rightLabel: 'نَصَرَ — يَنْصُرُ' },
      { id: 'p2', leftAr: 'اُكْتُبْ', rightLabel: 'كَتَبَ — يَكْتُبُ' },
      { id: 'p3', leftAr: 'اُدْخُلْ', rightLabel: 'دَخَلَ — يَدْخُلُ' },
      { id: 'p4', leftAr: 'اُدْرُسْ', rightLabel: 'دَرَسَ — يَدْرُسُ' },
    ],
    rightOrder: ['p4', 'p1', 'p3', 'p2'],
    explanation:
      "Keempat Fi'il Shahih Bab 1 ini membentuk Fi'il Amr berwazan اُفْعُلْ: نَصَرَ → اُنْصُرْ, كَتَبَ → اُكْتُبْ, دَخَلَ → اُدْخُلْ, dan دَرَسَ → اُدْرُسْ.",
  },
  {
    id: 'r2-b1-mat-sha-4',
    format: 'matching',
    bina: 'shahih',
    binaBadge: 'Shahih (سَتَرَ · كَنَسَ · رَقَدَ · كَفَرَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Shahih Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'سَتَرَ', rightLabel: 'سَتْرًا وَسِتْرًا' },
      { id: 'p2', leftAr: 'كَنَسَ', rightLabel: 'كَنْسًا' },
      { id: 'p3', leftAr: 'رَقَدَ', rightLabel: 'رَقْدًا وَرُقُوْدًا وَرُقَادًا' },
      { id: 'p4', leftAr: 'كَفَرَ', rightLabel: 'كُفْرًا وَكُفُوْرًا وَكُفْرَانًا' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Sesuai daftar contoh Fi'il Shahih Bab 1 di kitab: سَتَرَ (سَتْرًا وَسِتْرًا), كَنَسَ (كَنْسًا), رَقَدَ (رَقْدًا وَرُقُوْدًا وَرُقَادًا), dan كَفَرَ (كُفْرًا وَكُفُوْرًا وَكُفْرَانًا).",
  },
  {
    id: 'r2-b1-mat-sha-5',
    format: 'matching',
    bina: 'shahih',
    binaBadge: 'Shahih (قَتَلَ · كَتَبَ · دَخَلَ · سَتَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt:
      "Pasangkan 4 Fi'il Nahyi Shahih (wazan لَا تَفْعُلْ) di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'لَا تَقْتُلْ', rightLabel: 'قَتَلَ — يَقْتُلُ' },
      { id: 'p2', leftAr: 'لَا تَكْتُبْ', rightLabel: 'كَتَبَ — يَكْتُبُ' },
      { id: 'p3', leftAr: 'لَا تَدْخُلْ', rightLabel: 'دَخَلَ — يَدْخُلُ' },
      { id: 'p4', leftAr: 'لَا تَسْتُرْ', rightLabel: 'سَتَرَ — يَسْتُرُ' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Fi'il Nahyi Shahih Bab 1 berwazan لَا تَفْعُلْ dengan akhir sukun: قَتَلَ → لَا تَقْتُلْ, كَتَبَ → لَا تَكْتُبْ, دَخَلَ → لَا تَدْخُلْ, dan سَتَرَ → لَا تَسْتُرْ.",
  },

  // =========================================================================
  // 3B. MATCHING — MUDHA'AF (5 Soal)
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
  {
    id: 'r2-b1-mat-mud-4',
    format: 'matching',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (دَقَّ · ذَمَّ · جَرَّ · خَطَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt:
      "Pasangkan 4 Isim Maf'ul Mudha'af (idgham terbuka) di kiri dengan Fi'il Madhi-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'مَدْقُوْقٌ', rightLabel: 'دَقَّ — يَدُقُّ' },
      { id: 'p2', leftAr: 'مَذْمُوْمٌ', rightLabel: 'ذَمَّ — يَذُمُّ' },
      { id: 'p3', leftAr: 'مَجْرُوْرٌ', rightLabel: 'جَرَّ — يَجُرُّ' },
      { id: 'p4', leftAr: 'مَخْطُوْطٌ', rightLabel: 'خَطَّ — يَخُطُّ' },
    ],
    rightOrder: ['p4', 'p2', 'p1', 'p3'],
    explanation:
      "Seluruh Isim Maf'ul Mudha'af menguraikan dua huruf kembar karena disisipi wawu maf'ul: دَقَّ → مَدْقُوْقٌ, ذَمَّ → مَذْمُوْمٌ, جَرَّ → مَجْرُوْرٌ, dan خَطَّ → مَخْطُوْطٌ.",
  },
  {
    id: 'r2-b1-mat-mud-5',
    format: 'matching',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ · رَدَّ · دَلَّ · مَرَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt:
      "Pasangkan 4 Fi'il Nahyi Mudha'af di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'لَا تَمُدَّ', rightLabel: 'مَدَّ — يَمُدُّ' },
      { id: 'p2', leftAr: 'لَا تَرُدَّ', rightLabel: 'رَدَّ — يَرُدُّ' },
      { id: 'p3', leftAr: 'لَا تَدُلَّ', rightLabel: 'دَلَّ — يَدُلُّ' },
      { id: 'p4', leftAr: 'لَا تَمُرَّ', rightLabel: 'مَرَّ — يَمُرُّ' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Pada Fi'il Nahyi Mudha'af Bab 1, huruf akhir difathahkan dengan tasydid: مَدَّ → لَا تَمُدَّ, رَدَّ → لَا تَرُدَّ, دَلَّ → لَا تَدُلَّ, dan مَرَّ → لَا تَمُرَّ.",
  },

  // =========================================================================
  // 3C. MATCHING — AJWAF WAWI (5 Soal)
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
  {
    id: 'r2-b1-mat-ajw-4',
    format: 'matching',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (قَالَ · دَارَ · جَازَ · دَامَ)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Ajwaf Wawi Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'قَالَ', rightLabel: 'قَوْلًا' },
      { id: 'p2', leftAr: 'دَارَ', rightLabel: 'دَوْرًا' },
      { id: 'p3', leftAr: 'جَازَ', rightLabel: 'جَوْزًا وَجَوَازًا' },
      { id: 'p4', leftAr: 'دَامَ', rightLabel: 'دَوْمًا وَدَوَامًا' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Sesuai daftar contoh Ajwaf Wawi Bab 1 di kitab: قَالَ (قَوْلًا), دَارَ (دَوْرًا), جَازَ (جَوْزًا وَجَوَازًا), dan دَامَ (دَوْمًا وَدَوَامًا).",
  },
  {
    id: 'r2-b1-mat-ajw-5',
    format: 'matching',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ · قَالَ · زَارَ · عَادَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt:
      "Pasangkan 4 Fi'il Nahyi Ajwaf Wawi (wawu gugur) di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'لَا تَصُنْ', rightLabel: 'صَانَ — يَصُوْنُ' },
      { id: 'p2', leftAr: 'لَا تَقُلْ', rightLabel: 'قَالَ — يَقُوْلُ' },
      { id: 'p3', leftAr: 'لَا تَزُرْ', rightLabel: 'زَارَ — يَزُوْرُ' },
      { id: 'p4', leftAr: 'لَا تَعُدْ', rightLabel: 'عَادَ — يَعُوْدُ' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Pada Fi'il Nahyi Ajwaf Wawi Bab 1, wawu gugur karena dua sukun: صَانَ → لَا تَصُنْ, قَالَ → لَا تَقُلْ, زَارَ → لَا تَزُرْ, dan عَادَ → لَا تَعُدْ.",
  },

  // =========================================================================
  // 3D. MATCHING — NAQISH WAWI (5 Soal)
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
      { id: 'p1', leftAr: 'اُغْزُ', rightLabel: 'غَزَا — يَغْزُوْ' },
      { id: 'p2', leftAr: 'اُدْعُ', rightLabel: 'دَعَا — يَدْعُوْ' },
      { id: 'p3', leftAr: 'اُتْلُ', rightLabel: 'تَلَا — يَتْلُوْ' },
      { id: 'p4', leftAr: 'اُرْجُ', rightLabel: 'رَجَا — يَرْجُوْ' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Fi'il Amr Naqish Wawi Bab 1 membuang huruf illat wawu di akhir dan tetap memakai hamzah washal dhammah: غَزَا → اُغْزُ, دَعَا → اُدْعُ, تَلَا → اُتْلُ, dan رَجَا → اُرْجُ.",
  },
  {
    id: 'r2-b1-mat-naq-4',
    format: 'matching',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (بَدَا · خَطَا · خَلَا · عَلَا)',
    halaman: 'Hal. 12',
    shighatTag: 'المصدر (Mashdar)',
    prompt:
      "Pasangkan 4 Fi'il Naqish Wawi Bab 1 di kiri dengan bentuk Mashdar-nya sesuai daftar kitab di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'بَدَا', rightLabel: 'بُدُوًّا' },
      { id: 'p2', leftAr: 'خَطَا', rightLabel: 'خَطْوًا' },
      { id: 'p3', leftAr: 'خَلَا', rightLabel: 'خَلْوًا وَخَلْوَةً' },
      { id: 'p4', leftAr: 'عَلَا', rightLabel: 'عُلُوًّا' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Sesuai daftar contoh Naqish Wawi Bab 1 di kitab: بَدَا (بُدُوًّا), خَطَا (خَطْوًا), خَلَا (خَلْوًا وَخَلْوَةً), dan عَلَا (عُلُوًّا).",
  },
  {
    id: 'r2-b1-mat-naq-5',
    format: 'matching',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا · دَعَا · تَلَا · رَجَا)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt:
      "Pasangkan 4 Isim Fa'il Naqish Wawi (isim manqush) di kiri dengan Fi'il Madhi & Mudhari'-nya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'غَازٍ', rightLabel: 'غَزَا — يَغْزُوْ' },
      { id: 'p2', leftAr: 'دَاعٍ', rightLabel: 'دَعَا — يَدْعُوْ' },
      { id: 'p3', leftAr: 'تَالٍ', rightLabel: 'تَلَا — يَتْلُوْ' },
      { id: 'p4', leftAr: 'رَاجٍ', rightLabel: 'رَجَا — يَرْجُوْ' },
    ],
    rightOrder: ['p4', 'p2', 'p1', 'p3'],
    explanation:
      "Isim Fa'il Naqish Wawi Bab 1 berbentuk isim manqush bertanwin kasrah: غَزَا → غَازٍ, دَعَا → دَاعٍ, تَلَا → تَالٍ, dan رَجَا → رَاجٍ.",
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
      { id: 'p1', leftAr: 'اُقْتُلْ', rightLabel: 'قَتَلَ (صحيح)' },
      { id: 'p2', leftAr: 'رُدَّ', rightLabel: 'رَدَّ (مضاعف)' },
      { id: 'p3', leftAr: 'صُمْ', rightLabel: 'صَامَ (أجواف واوي)' },
      { id: 'p4', leftAr: 'اُتْلُ', rightLabel: 'تَلَا (ناقص واوي)' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Pola Fi'il Amr Bab 1 pada keempat bina': قَتَلَ → اُقْتُلْ, رَدَّ → رُدَّ, صَامَ → صُمْ, dan تَلَا → اُتْلُ.",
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
    tokens: ['يَا', 'طَالِبُ', 'اُدْرُسْ', 'عِلْمَ', 'الصَّرْفِ', 'بِجِدٍّ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Wahai penuntut ilmu, pelajarilah ilmu shorof dengan sungguh-sungguh.',
    explanation: "Kata اُدْرُسْ adalah Fi'il Amr dari دَرَسَ - يَدْرُسُ mengikuti wazan اُفْعُلْ.",
  },
  {
    id: 'r2-b1-tap-sha-4',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (خَرَجَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Ketuk bentuk Fi'il Nahyi dari خَرَجَ dalam kalimat berikut!",
    tokens: ['لَا تَخْرُجْ', 'مِنَ', 'الفَصْلِ', 'قَبْلَ', 'انْتِهَاءِ', 'الدَّرْسِ'],
    correctTokenIndex: 0,
    sentenceTranslation: 'Jangan keluar dari kelas sebelum pelajaran selesai.',
    explanation:
      "لَا تَخْرُجْ adalah Fi'il Nahyi dari Fi'il Shahih خَرَجَ - يَخْرُجُ mengikuti wazan لَا تَفْعُلْ.",
  },
  {
    id: 'r2-b1-tap-sha-5',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (دَخَلَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المكان',
    prompt: "Ketuk kata yang merupakan Isim Makan dari دَخَلَ dalam kalimat berikut!",
    tokens: ['هَذَا', 'مَدْخَلٌ', 'وَاسِعٌ', 'إِلَى', 'المَسْجِدِ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Ini adalah pintu masuk yang luas menuju masjid.',
    explanation:
      "مَدْخَلٌ adalah Isim Makan dari Fi'il Shahih دَخَلَ - يَدْخُلُ mengikuti wazan مَفْعَلٌ (mim fathah).",
  },

  // =========================================================================
  // 4B. TAP-THE-WORD — MUDHA'AF (5 Soal)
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
  {
    id: 'r2-b1-tap-mud-4',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Ketuk bentuk Fi'il Nahyi dari مَدَّ dalam kalimat berikut!",
    tokens: ['لَا تَمُدَّ', 'يَدَكَ', 'إِلَى', 'مَالِ', 'غَيْرِكَ'],
    correctTokenIndex: 0,
    sentenceTranslation: 'Jangan ulurkan tanganmu kepada harta selain milikmu.',
    explanation:
      "لَا تَمُدَّ adalah Fi'il Nahyi dari Fi'il Mudha'af مَدَّ - يَمُدُّ sesuai tabel Kitab Hal. 13.",
  },
  {
    id: 'r2-b1-tap-mud-5',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (خَطَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari خَطَّ dalam kalimat berikut!",
    tokens: ['هَذَا', 'الكِتَابُ', 'مَخْطُوْطٌ', 'بِخَطٍّ', 'جَمِيْلٍ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Kitab ini ditulis tangan dengan khat yang indah.',
    explanation:
      "مَخْطُوْطٌ adalah Isim Maf'ul dari Fi'il Mudha'af خَطَّ - يَخُطُّ (dua huruf ط terurai oleh wawu maf'ul).",
  },

  // =========================================================================
  // 4C. TAP-THE-WORD — AJWAF WAWI (5 Soal)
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
  {
    id: 'r2-b1-tap-ajw-4',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (تَابَ)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari تَابَ dalam kalimat berikut!",
    tokens: ['يَا', 'عَبْدَ', 'اللهِ', 'تُبْ', 'إِلَى', 'رَبِّكَ'],
    correctTokenIndex: 3,
    sentenceTranslation: 'Wahai hamba Allah, bertaubatlah kepada Tuhanmu.',
    explanation:
      "تُبْ adalah Fi'il Amr dari Ajwaf Wawi تَابَ - يَتُوْبُ (wawu gugur karena dua sukun, sepola dengan صُنْ).",
  },
  {
    id: 'r2-b1-tap-ajw-5',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (زَارَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari زَارَ dalam kalimat berikut!",
    tokens: ['أَبِي', 'زَائِرٌ', 'صَدِيْقَهُ', 'المَرِيْضَ', 'اليَوْمَ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Ayahku mengunjungi temannya yang sakit hari ini.',
    explanation:
      "زَائِرٌ adalah Isim Fa'il dari Ajwaf Wawi زَارَ - يَزُوْرُ (wawu berubah menjadi hamzah kasrah, sepola dengan صَائِنٌ).",
  },

  // =========================================================================
  // 4D. TAP-THE-WORD — NAQISH WAWI (5 Soal)
  // =========================================================================
  {
    id: 'r2-b1-tap-7',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (تَلَا)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari تَلَا dalam kalimat berikut!",
    tokens: ['يَا', 'بُنَيَّ', 'اُتْلُ', 'القُرْآنَ', 'كُلَّ', 'صَبَاحٍ'],
    correctTokenIndex: 2,
    sentenceTranslation: "Wahai anakku, bacalah Al-Qur'an setiap pagi.",
    explanation:
      "اُتْلُ adalah Fi'il Amr dari Naqish Wawi تَلَا - يَتْلُوْ (wawu akhir gugur, sepola dengan اُغْزُ).",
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
  {
    id: 'r2-b1-tap-naq-4',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (دَعَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari دَعَا dalam kalimat berikut!",
    tokens: ['الضَّيْفُ', 'مَدْعُوٌّ', 'إِلَى', 'الوَلِيْمَةِ', 'المَسَاءَ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Tamu itu diundang ke acara jamuan malam ini.',
    explanation:
      "مَدْعُوٌّ adalah Isim Maf'ul dari Naqish Wawi دَعَا - يَدْعُوْ (idgham dua wawu, sepola dengan مَغْزُوٌّ).",
  },
  {
    id: 'r2-b1-tap-naq-5',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (عَلَا)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari عَلَا dalam kalimat berikut!",
    tokens: ['هَذَا', 'الجَبَلُ', 'عَالٍ', 'جِدًّا', 'فِي', 'بِلَادِنَا'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Gunung ini sangat tinggi di negeri kami.',
    explanation:
      "عَالٍ adalah Isim Fa'il dari Naqish Wawi عَلَا - يَعْلُوْ (isim manqush bertanwin kasrah, sepola dengan غَازٍ).",
  },
];

/**
 * Paket ringkas 20 soal untuk cakupan "Semua Bina' Hal. 12–13":
 * - 5 Pilihan Ganda, 5 Rakit Kata, 5 Matching Bina', 5 Tap-the-Word
 * - Seimbang: 4 Shahih, 4 Mudha'af, 4 Ajwaf Wawi, 4 Naqish Wawi, 4 Campuran Lintas Bina'
 */
const REGULER2_ALL_BINA_CURATED_IDS = new Set<string>([
  // Pilihan Ganda (5)
  'r2-b1-mcq-1',
  'r2-b1-mcq-4',
  'r2-b1-mcq-6',
  'r2-b1-mcq-7',
  'r2-b1-mcq-naq-2',
  // Rakit Kata (5)
  'r2-b1-asm-1',
  'r2-b1-asm-4',
  'r2-b1-asm-mud-2',
  'r2-b1-asm-5',
  'r2-b1-asm-7',
  // Matching Bina' (5)
  'r2-b1-mat-1',
  'r2-b1-mat-4',
  'r2-b1-mat-5',
  'r2-b1-mat-6',
  'r2-b1-mat-7',
  // Tap-the-Word (5)
  'r2-b1-tap-1',
  'r2-b1-tap-4',
  'r2-b1-tap-5',
  'r2-b1-tap-ajw-3',
  'r2-b1-tap-7',
]);

export const REGULER2_QUESTIONS_PER_FORMAT = 5;

const ALL_BINA_LIST: Reguler2BinaId[] = ['shahih', 'mudhaaf', 'ajwaf_wawi', 'naqish_wawi'];

function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function randomizeQuestionInternals(q: Reguler2ExamQuestion): Reguler2ExamQuestion {
  if (q.format === 'mcq') {
    return {
      ...q,
      options: shuffleArray(q.options),
    };
  }
  if (q.format === 'assemble') {
    return {
      ...q,
      availableTiles: shuffleArray(q.availableTiles),
    };
  }
  if (q.format === 'matching') {
    const ids = q.pairs.map((p) => p.id);
    let shuffled = shuffleArray(ids);
    if (shuffled.length > 1 && shuffled.every((id, idx) => id === ids[idx])) {
      shuffled = [...shuffled.slice(1), shuffled[0]];
    }
    return {
      ...q,
      rightOrder: shuffled,
    };
  }
  return q;
}

export const ALL_REGULER2_BAB1_EXAM_QUESTIONS: Reguler2ExamQuestion[] = [
  ...REGULER2_BAB1_EXAM_QUESTIONS,
  ...REGULER2_BAB1_EXTRA_EXAM_QUESTIONS,
];

export function getReguler2Bab1BankSize(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat | 'all' = 'all'
): number {
  return ALL_REGULER2_BAB1_EXAM_QUESTIONS.filter((q) => {
    const scopeMatch = scope === 'all' ? true : q.bina === scope;
    const formatMatch = formatFilter === 'all' ? true : q.format === formatFilter;
    return scopeMatch && formatMatch;
  }).length;
}

const TULIS_RECENT_KEY = 'kias_r2_tulis_recent_v1';
const tulisRecentMemory: Record<string, string[]> = {};

function loadTulisRecent(bucket: string): string[] {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(TULIS_RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string[]>;
        if (Array.isArray(parsed[bucket])) return parsed[bucket];
      }
    } catch {
      // ignore storage errors
    }
  }
  return tulisRecentMemory[bucket] ?? [];
}

function saveTulisRecent(bucket: string, ids: string[], maxKeep: number): void {
  const trimmed = ids.slice(-Math.max(maxKeep, 1));
  tulisRecentMemory[bucket] = trimmed;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(TULIS_RECENT_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      parsed[bucket] = trimmed;
      window.sessionStorage.setItem(TULIS_RECENT_KEY, JSON.stringify(parsed));
    } catch {
      // ignore storage errors
    }
  }
}

function isAlatOrZamanQuestion(q: Reguler2ExamQuestion): boolean {
  const rx = /آل|alat|زمان|مكان|zaman|makan/i;
  if (rx.test(q.shighatTag) || rx.test(q.prompt)) return true;
  if (q.format === 'matching') {
    return q.pairs.some((p) => rx.test(p.rightLabel));
  }
  return false;
}

function pickAntiRepeatTulis(
  pool: readonly Reguler2ExamQuestion[],
  bucket: string,
  count: number
): Reguler2ExamQuestion[] {
  if (pool.length <= count) {
    return shuffleArray(pool).map(randomizeQuestionInternals);
  }
  const recent = loadTulisRecent(bucket);
  const recentSet = new Set(recent);
  const lastSessionSet = new Set(recent.slice(-count));

  const unseen = shuffleArray(pool.filter((q) => !recentSet.has(q.id)));
  const seenNotLast = shuffleArray(
    pool.filter((q) => recentSet.has(q.id) && !lastSessionSet.has(q.id))
  );
  const seenLast = shuffleArray(pool.filter((q) => lastSessionSet.has(q.id)));
  const ordered = [...unseen, ...seenNotLast, ...seenLast];

  const picked: Reguler2ExamQuestion[] = [];
  const usedIds = new Set<string>();

  // Prioritaskan minimal 1 soal Isim Alat / Isim Zaman-Makan jika tersedia di pool
  const priorityAz = ordered.find((q) => isAlatOrZamanQuestion(q));
  if (priorityAz && picked.length < count) {
    picked.push(priorityAz);
    usedIds.add(priorityAz.id);
  }

  for (const q of ordered) {
    if (picked.length >= count) break;
    if (usedIds.has(q.id)) continue;
    picked.push(q);
    usedIds.add(q.id);
  }

  const nextRecent =
    unseen.length < count
      ? picked.map((q) => q.id)
      : [...recent, ...picked.map((q) => q.id)];
  saveTulisRecent(bucket, nextRecent, Math.max(pool.length - 1, count));

  return shuffleArray(picked).map(randomizeQuestionInternals);
}

export function sampleReguler2Bab1ExamQuestions(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat,
  count: number = REGULER2_QUESTIONS_PER_FORMAT
): Reguler2ExamQuestion[] {
  const formatPool = ALL_REGULER2_BAB1_EXAM_QUESTIONS.filter((q) => q.format === formatFilter);
  const bucket = `${scope}:${formatFilter}`;

  if (scope !== 'all') {
    const binaPool = formatPool.filter((q) => q.bina === scope);
    return pickAntiRepeatTulis(binaPool, bucket, count);
  }

  // Untuk "Semua Bina' Hal. 12–13": prioritaskan soal belum keluar, pastikan tiap bina' terwakili & ada Isim Alat/Zaman-Makan
  const recent = loadTulisRecent(bucket);
  const recentSet = new Set(recent);
  const picked: Reguler2ExamQuestion[] = [];
  const usedIds = new Set<string>();

  for (const bina of shuffleArray(ALL_BINA_LIST)) {
    const binaAll = formatPool.filter((q) => q.bina === bina);
    const unseenBina = shuffleArray(binaAll.filter((q) => !recentSet.has(q.id)));
    const fallbackBina = shuffleArray(binaAll.filter((q) => recentSet.has(q.id)));
    const candidate = unseenBina[0] ?? fallbackBina[0];
    if (candidate && picked.length < count) {
      picked.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  const restPool = [
    ...shuffleArray(formatPool.filter((q) => !usedIds.has(q.id) && !recentSet.has(q.id))),
    ...shuffleArray(formatPool.filter((q) => !usedIds.has(q.id) && recentSet.has(q.id))),
  ];

  if (!picked.some(isAlatOrZamanQuestion) && picked.length < count) {
    const az = restPool.find(isAlatOrZamanQuestion);
    if (az) {
      picked.push(az);
      usedIds.add(az.id);
    }
  }

  for (const q of restPool) {
    if (picked.length >= count) break;
    if (usedIds.has(q.id)) continue;
    picked.push(q);
    usedIds.add(q.id);
  }

  const totalUnseen = formatPool.filter((q) => !recentSet.has(q.id)).length;
  const nextRecent =
    totalUnseen < count
      ? picked.map((q) => q.id)
      : [...recent, ...picked.map((q) => q.id)];
  saveTulisRecent(bucket, nextRecent, Math.max(formatPool.length - 1, count));

  return shuffleArray(picked).map(randomizeQuestionInternals);
}

export function getReguler2Bab1ExamQuestions(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat | 'all' = 'all'
): Reguler2ExamQuestion[] {
  return REGULER2_BAB1_EXAM_QUESTIONS.filter((q) => {
    const scopeMatch =
      scope === 'all' ? REGULER2_ALL_BINA_CURATED_IDS.has(q.id) : q.bina === scope;
    const formatMatch = formatFilter === 'all' ? true : q.format === formatFilter;
    return scopeMatch && formatMatch;
  });
}
