import { Reguler2BinaId } from './reguler2LisanData';

export type Reguler2ExamFormat = 'mcq' | 'assemble' | 'matching' | 'tap_word';

export type Reguler2ExamScope = 'shahih' | 'all';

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
 * Variasi Fi'il Shahih: نَصَرَ, قَتَلَ, رَزَقَ, كَتَبَ, دَخَلَ, خَرَجَ, دَرَسَ.
 * Variasi Mu'tal/Mudha'af: مَدَّ, رَدَّ, دَقَّ, تَبَّ, صَانَ, قَالَ, صَامَ, تَابَ, غَزَا, دَعَا, تَلَا, رَجَا.
 * Status Akses: Khusus Superadmin & Admin Shorof (belum dibuka untuk Santri Reguler 2).
 */
export const REGULER2_BAB1_EXAM_QUESTIONS: Reguler2ExamQuestion[] = [
  // =========================================================================
  // 1. PILIHAN GANDA — SHAHIH (3 Soal: نَصَرَ, كَتَبَ, دَخَلَ / خَرَجَ)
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
        labelText: "Karena huruf akhirnya (ب) berharakat sukun",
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
  // 1B. PILIHAN GANDA — MUDHA'AF, AJWAF WAWI, NAQISH WAWI (4 Soal)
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
    binaBadge: "Mudha'af (رَدَّ · دَقَّ)",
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
        labelText:
          "Karena صُنْ dan قُلْ bukan berasal dari fi'il berakar huruf wawu",
      },
      {
        id: 'd',
        labelText:
          "Karena pada صُنْ dan قُلْ huruf wawu berubah menjadi hamzah lalu dihapus",
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Asal صُنْ adalah صُوْنْ dan asal قُلْ adalah قُوْلْ. Karena bertemu dua sukun, huruf illat wawu dibuang sehingga menjadi صُنْ dan قُلْ. Sedangkan pada مِصْوَنٌ / مِقْوَلٌ (wazan مِفْعَلٌ), wawu berharakat fathah setelah huruf sukun sehingga tetap dibaca utuh.",
  },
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

  // =========================================================================
  // 2. RAKIT KATA — SHAHIH (3 Soal: قَتَلَ, رَزَقَ, كَتَبَ)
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
  // 2B. RAKIT KATA — MUDHA'AF, AJWAF WAWI, NAQISH WAWI (4 Soal)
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

  // =========================================================================
  // 3. MATCHING — SHAHIH (3 Soal: Variasi 7 Fi'il Shahih Bab 1)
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
    shighatTag: 'فعل الأمر (Fi\'il Amr)',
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
  // 3B. MATCHING — CAMPURAN 4 BINA' (4 Soal)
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
    prompt:
      "Pasangkan 4 bentuk Fi'il Amr Bab 1 di kiri dengan Fi'il Madhi asalnya di kanan!",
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
    prompt:
      "Pasangkan 4 bentuk Fi'il Nahyi Bab 1 di kiri dengan kategori Bina'-nya di kanan!",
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
  // 4. TAP-THE-WORD — SHAHIH (3 Soal: كَتَبَ, رَزَقَ, دَرَسَ)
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
    explanation:
      "Kata أُدْرُسْ adalah Fi'il Amr dari دَرَسَ - يَدْرُسُ mengikuti wazan أُفْعُلْ.",
  },

  // =========================================================================
  // 4B. TAP-THE-WORD — MUDHA'AF, AJWAF WAWI, NAQISH WAWI (4 Soal)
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
    id: 'r2-b1-tap-7',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (تَلَا)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari تَلَا dalam kalimat berikut!",
    tokens: ['يَا', 'بُنَيَّ', 'أُتْلُ', 'القُرْآنَ', 'كُلَّ', 'صَبَاحٍ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Wahai anakku, bacalah Al-Qur\'an setiap pagi.',
    explanation:
      "أُتْلُ adalah Fi'il Amr dari Naqish Wawi تَلَا - يَتْلُوْ (wawu akhir gugur, sepola dengan أُغْزُ).",
  },
];

export function getReguler2Bab1ExamQuestions(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat | 'all' = 'all'
): Reguler2ExamQuestion[] {
  return REGULER2_BAB1_EXAM_QUESTIONS.filter((q) => {
    const scopeMatch = scope === 'all' ? true : q.bina === 'shahih';
    const formatMatch = formatFilter === 'all' ? true : q.format === formatFilter;
    return scopeMatch && formatMatch;
  });
}
