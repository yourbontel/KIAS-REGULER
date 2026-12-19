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
  /** Join tokens with space if true (e.g. لَا تَنْصُرْ), otherwise concatenate directly */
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
    description: 'Analisis shighat, wazan, dan alasan perubahan huruf (i\'lal/idgham).',
  },
  assemble: {
    label: 'Rakit Kata',
    shortLabel: 'Rakit Kata',
    description: 'Susun potongan huruf berharakat menjadi bentuk shighat Istilahi yang tepat.',
  },
  matching: {
    label: "Matching Bina'",
    shortLabel: 'Matching',
    description: "Pasangkan bentuk kata dengan nama shighat, wazan, atau kategori bina'-nya.",
  },
  tap_word: {
    label: 'Tap-the-Word',
    shortLabel: 'Tap-the-Word',
    description: 'Ketuk langsung kata yang sesuai shighat target di dalam kalimat Arab.',
  },
};

/**
 * Bank Soal Ujian Utama Reguler 2 — Bab 1: فَعَلَ - يَفْعُلُ
 * Sumber: Kitab Halaman 12–13 (Murni Tashrif Istilahi, 9 Shighat).
 * Status Akses: Khusus Superadmin & Admin Shorof (belum dibuka untuk Santri Reguler 2).
 */
export const REGULER2_BAB1_EXAM_QUESTIONS: Reguler2ExamQuestion[] = [
  // =========================================================================
  // 1. PILIHAN GANDA (Analisis Shighat, Wazan & Alasan I'lal/Idgham)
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
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 12–13',
    shighatTag: 'فعل الأمر',
    prompt:
      "Mengapa hamzah pada Fi'il Amr أُنْصُرْ berharakat dhammah (أُ), bukan kasrah?",
    arabicCue: 'نَصَرَ ← يَنْصُرُ ← أُنْصُرْ',
    options: [
      {
        id: 'a',
        labelText: "Karena 'ain fi'il pada Fi'il Mudhari'-nya (يَنْصُرُ) berharakat dhammah",
      },
      {
        id: 'b',
        labelText: "Karena fa' fi'il pada Fi'il Madhi-nya (نَصَرَ) berharakat fathah",
      },
      {
        id: 'c',
        labelText: "Karena semua Fi'il Amr pada Tsulatsi Mujarrad selalu berharakat dhammah",
      },
      {
        id: 'd',
        labelText: "Karena huruf akhirnya (ر) berharakat sukun",
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Hamzah washal pada Fi'il Amr mengikuti harakat 'ain fi'il di Fi'il Mudhari'. Karena يَنْصُرُ ber-'ain dhammah (Bab 1 فَعَلَ - يَفْعُلُ), maka Fi'il Amr-nya berharakat dhammah: أُنْصُرْ (wazan أُفْعُلْ).",
  },
  {
    id: 'r2-b1-mcq-3',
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
    id: 'r2-b1-mcq-4',
    format: 'mcq',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: "Analisis I'lal",
    prompt:
      "Pada Ajwaf Wawi صَانَ - يَصُوْنُ (akar ص-و-ن), mengapa huruf wawu gugur pada Fi'il Amr صُنْ, tetapi tetap tampak utuh pada Isim Alat مِصْوَنٌ?",
    arabicCue: 'صُنْ  vs  مِصْوَنٌ',
    options: [
      {
        id: 'a',
        labelText:
          "Pada صُنْ terjadi pertemuan dua sukun (وْ dan نْ) sehingga wawu gugur; pada مِصْوَنٌ wawu berharakat fathah setelah huruf sukun",
      },
      {
        id: 'b',
        labelText:
          'Karena Isim Alat tidak pernah mengalami perubahan huruf pada semua kategori fi\'il',
      },
      {
        id: 'c',
        labelText:
          "Karena صُنْ bukan berasal dari akar ص-و-ن melainkan dari ص-ن-ن",
      },
      {
        id: 'd',
        labelText:
          "Karena pada صُنْ huruf wawu berubah menjadi hamzah lalu dihapus",
      },
    ],
    correctOptionId: 'a',
    explanation:
      "Asal صُنْ adalah اُصْوُنْ → صُوْنْ. Karena bertemu dua sukun (وْ dan نْ), huruf illat wawu dibuang sehingga menjadi صُنْ. Sedangkan pada مِصْوَنٌ (wazan مِفْعَلٌ), wawu berharakat fathah setelah صْ sukun sehingga tetap dibaca utuh.",
  },
  {
    id: 'r2-b1-mcq-5',
    format: 'mcq',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'الأمر والناهي',
    prompt:
      "Pada Fi'il Naqish Wawi غَزَا - يَغْزُوْ, huruf illat wawu di akhir gugur ketika membentuk Fi'il Amr dan Fi'il Nahyi. Manakah pasangan yang tepat sesuai Halaman 13?",
    arabicCue: 'غَزَا — يَغْزُوْ (فعل الأمر + الفعل الناهي)',
    options: [
      { id: 'a', labelAr: 'أُغْزُ  ·  لَا تَغْزُ', labelText: 'Wawu gugur, menyisakan dhammah' },
      { id: 'b', labelAr: 'أُغْزُوْ  ·  لَا تَغْزُوْ', labelText: 'Wawu tetap ada' },
      { id: 'c', labelAr: 'غُزْ  ·  لَا تَغُزْ', labelText: 'Tanpa hamzah washal' },
      { id: 'd', labelAr: 'أُغْزِ  ·  لَا تَغْزِ', labelText: 'Diakhiri kasrah' },
    ],
    correctOptionId: 'a',
    explanation:
      "Pada Naqish Wawi غَزَا - يَغْزُوْ, tanda mabni Fi'il Amr dan jazm Fi'il Nahyi adalah membuang huruf illat wawu (حذف حرف العلة), menyisakan harakat dhammah pada ز: أُغْزُ dan لَا تَغْزُ.",
  },

  // =========================================================================
  // 2. RAKIT KATA (Susun Potongan Huruf Berharakat → Shighat Istilahi)
  // =========================================================================
  {
    id: 'r2-b1-asm-1',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Susun potongan di bawah ini menjadi bentuk Isim Maf'ul dari نَصَرَ!",
    rootCue: 'نَصَرَ — يَنْصُرُ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَنْصُوْرٌ',
    correctTiles: ['مَ', 'نْ', 'صُوْ', 'رٌ'],
    availableTiles: ['صُوْ', 'مِ', 'رٌ', 'مَ', 'صَ', 'نْ'],
    explanation:
      "Isim Maf'ul dari نَصَرَ mengikuti wazan مَفْعُوْلٌ secara utuh tanpa i'lal: مَ + نْ + صُوْ + رٌ = مَنْصُوْرٌ.",
  },
  {
    id: 'r2-b1-asm-2',
    format: 'assemble',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Rakit bentuk Fi'il Nahyi (larangan) dari نَصَرَ sesuai wazan Bab 1!",
    rootCue: 'نَصَرَ — يَنْصُرُ',
    wazanCue: 'لَا تَفْعُلْ',
    targetAr: 'لَا تَنْصُرْ',
    correctTiles: ['لَا', 'تَنْصُرْ'],
    availableTiles: ['تَنْصُرْ', 'أُنْصُرْ', 'لَا', 'يَنْصُرُ', 'لَمْ'],
    joinWithSpace: true,
    explanation:
      "Fi'il Nahyi dari نَصَرَ dibentuk dengan لَا nahiyah + Fi'il Mudhari' majzum: لَا تَنْصُرْ (wazan لَا تَفْعُلْ).",
  },
  {
    id: 'r2-b1-asm-3',
    format: 'assemble',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Fi'il Mudha'af مَدَّ (idgham terbuka)!",
    rootCue: 'مَدَّ — يَمُدُّ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَمْدُوْدٌ',
    correctTiles: ['مَ', 'مْ', 'دُوْ', 'دٌ'],
    availableTiles: ['دُوْ', 'مِ', 'مْ', 'دَّ', 'مَ', 'دٌ'],
    explanation:
      "Pada Isim Maf'ul dari مَدَّ, kedua huruf د terpisah oleh wawu maf'ul sehingga menjadi مَمْدُوْدٌ.",
  },
  {
    id: 'r2-b1-asm-4',
    format: 'assemble',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Rakit bentuk Isim Fa'il dari Ajwaf Wawi صَانَ (perhatikan perubahan wawu → hamzah)!",
    rootCue: 'صَانَ — يَصُوْنُ',
    wazanCue: 'فَاعِلٌ',
    targetAr: 'صَائِنٌ',
    correctTiles: ['صَا', 'ئِ', 'نٌ'],
    availableTiles: ['وِ', 'صَا', 'نٌ', 'يِ', 'ئِ'],
    explanation:
      "Asal Isim Fa'il-nya صَاوِنٌ; karena wawu jatuh setelah alif zaidah pada Isim Fa'il, wawu diubah menjadi hamzah berharakat kasrah: صَائِنٌ.",
  },
  {
    id: 'r2-b1-asm-5',
    format: 'assemble',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Rakit bentuk Isim Maf'ul dari Naqish Wawi غَزَا (idgham dua wawu)!",
    rootCue: 'غَزَا — يَغْزُوْ',
    wazanCue: 'مَفْعُوْلٌ',
    targetAr: 'مَغْزُوٌّ',
    correctTiles: ['مَ', 'غْ', 'زُ', 'وٌّ'],
    availableTiles: ['زُ', 'مِ', 'وٌّ', 'غْ', 'زٍ', 'مَ'],
    explanation:
      "Asal Isim Maf'ul-nya مَغْزُوْوٌ; pertemuan wawu maf'ul (sukun) dengan wawu lam fi'il diidghamkan menjadi مَغْزُوٌّ.",
  },

  // =========================================================================
  // 3. MATCHING BINA' & SHIGHAT (Pasangkan Kiri ↔ Kanan)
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
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 12–13',
    shighatTag: 'Wazan Bab 1',
    prompt:
      "Pasangkan 4 bentuk dari نَصَرَ di kiri dengan wazan bakunya (فَعَلَ - يَفْعُلُ) di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'يَنْصُرُ', rightLabel: 'يَفْعُلُ (المضارع)' },
      { id: 'p2', leftAr: 'نَصْرًا', rightLabel: 'فَعْلًا (المصدر)' },
      { id: 'p3', leftAr: 'أُنْصُرْ', rightLabel: 'أُفْعُلْ (الأمر)' },
      { id: 'p4', leftAr: 'لَا تَنْصُرْ', rightLabel: 'لَا تَفْعُلْ (الناهي)' },
    ],
    rightOrder: ['p4', 'p2', 'p1', 'p3'],
    explanation:
      "Semua shighat Fi'il Shahih نَصَرَ sejajar langsung dengan wazan Bab 1: يَنْصُرُ (يَفْعُلُ), نَصْرًا (فَعْلًا), أُنْصُرْ (أُفْعُلْ), dan لَا تَنْصُرْ (لَا تَفْعُلْ).",
  },
  {
    id: 'r2-b1-mat-3',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (Hal. 12)",
    halaman: 'Hal. 12',
    shighatTag: "Bina' & اسم الفاعل",
    prompt:
      "Pasangkan 4 bentuk Isim Fa'il Bab 1 ini dengan kategori Bina'-nya yang tepat!",
    pairs: [
      { id: 'p1', leftAr: 'نَاصِرٌ', rightLabel: 'صحيح (Shahih)' },
      { id: 'p2', leftAr: 'مَادٌّ', rightLabel: "مضاعف (Mudha'af)" },
      { id: 'p3', leftAr: 'صَائِنٌ', rightLabel: 'أجواف واوي (Ajwaf Wawi)' },
      { id: 'p4', leftAr: 'غَازٍ', rightLabel: 'ناقص واوي (Naqish Wawi)' },
    ],
    rightOrder: ['p2', 'p4', 'p1', 'p3'],
    explanation:
      "Ciri khas Isim Fa'il tiap bina' di Bab 1: نَاصِرٌ (Shahih, utuh), مَادٌّ (Mudha'af, bertasydid), صَائِنٌ (Ajwaf Wawi, hamzah kasrah), dan غَازٍ (Naqish Wawi, isim manqush bertanwin kasrah).",
  },
  {
    id: 'r2-b1-mat-4',
    format: 'matching',
    bina: 'campuran',
    binaBadge: "4 Bina' (Hal. 13)",
    halaman: 'Hal. 13',
    shighatTag: 'الأمر ← الماضي',
    prompt:
      "Pasangkan 4 bentuk Fi'il Amr Bab 1 di kiri dengan Fi'il Madhi asalnya di kanan!",
    pairs: [
      { id: 'p1', leftAr: 'أُنْصُرْ', rightLabel: 'نَصَرَ (صحيح)' },
      { id: 'p2', leftAr: 'مُدَّ', rightLabel: 'مَدَّ (مضاعف)' },
      { id: 'p3', leftAr: 'صُنْ', rightLabel: 'صَانَ (أجواف واوي)' },
      { id: 'p4', leftAr: 'أُغْزُ', rightLabel: 'غَزَا (ناقص واوي)' },
    ],
    rightOrder: ['p3', 'p1', 'p4', 'p2'],
    explanation:
      "Ringkasan Fi'il Amr Bab 1 Halaman 13: نَصَرَ → أُنْصُرْ, مَدَّ → مُدَّ, صَانَ → صُنْ, dan غَزَا → أُغْزُ.",
  },

  // =========================================================================
  // 4. TAP-THE-WORD (Ketuk Kata Target di Dalam Kalimat Arab)
  // =========================================================================
  {
    id: 'r2-b1-tap-1',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari نَصَرَ dalam kalimat berikut!",
    tokens: ['المُسْلِمُ', 'نَاصِرٌ', 'أَخَاهُ', 'فِي', 'الحَقِّ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Seorang muslim adalah penolong saudaranya dalam kebenaran.',
    explanation:
      "Kata نَاصِرٌ berada pada wazan فَاعِلٌ dan merupakan Isim Fa'il dari نَصَرَ (Halaman 12).",
  },
  {
    id: 'r2-b1-tap-2',
    format: 'tap_word',
    bina: 'shahih',
    binaBadge: 'Shahih (نَصَرَ)',
    halaman: 'Hal. 13',
    shighatTag: 'فعل الأمر',
    prompt: "Ketuk kata yang merupakan Fi'il Amr dari نَصَرَ dalam kalimat berikut!",
    tokens: ['يَا', 'أَخِي', 'أُنْصُرْ', 'المَظْلُوْمَ', 'دَائِمًا'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Wahai saudaraku, tolonglah orang yang terzalimi selalu.',
    explanation:
      "Kata أُنْصُرْ adalah Fi'il Amr dari نَصَرَ mengikuti wazan أُفْعُلْ (Halaman 13).",
  },
  {
    id: 'r2-b1-tap-3',
    format: 'tap_word',
    bina: 'mudhaaf',
    binaBadge: "Mudha'af (مَدَّ)",
    halaman: 'Hal. 13',
    shighatTag: 'الفعل الناهي',
    prompt: "Ketuk bentuk Fi'il Nahyi dari مَدَّ dalam kalimat berikut!",
    tokens: ['لَا تَمُدَّ', 'يَدَكَ', 'إِلَى', 'مَا', 'لَا يَحِلُّ'],
    correctTokenIndex: 0,
    sentenceTranslation: 'Jangan engkau ulurkan tanganmu kepada sesuatu yang tidak halal.',
    explanation:
      "لَا تَمُدَّ adalah Fi'il Nahyi dari Fi'il Mudha'af مَدَّ - يَمُدُّ (Halaman 13).",
  },
  {
    id: 'r2-b1-tap-4',
    format: 'tap_word',
    bina: 'ajwaf_wawi',
    binaBadge: 'Ajwaf Wawi (صَانَ)',
    halaman: 'Hal. 13',
    shighatTag: 'اسم المفعول',
    prompt: "Ketuk kata yang merupakan Isim Maf'ul dari صَانَ dalam kalimat berikut!",
    tokens: ['عِرْضُ', 'المُؤْمِنِ', 'مَصُوْنٌ', 'فِي', 'الإِسْلَامِ'],
    correctTokenIndex: 2,
    sentenceTranslation: 'Kehormatan seorang mukmin terjaga dalam Islam.',
    explanation:
      "مَصُوْنٌ adalah Isim Maf'ul dari Ajwaf Wawi صَانَ - يَصُوْنُ (Halaman 13).",
  },
  {
    id: 'r2-b1-tap-5',
    format: 'tap_word',
    bina: 'naqish_wawi',
    binaBadge: 'Naqish Wawi (غَزَا)',
    halaman: 'Hal. 12',
    shighatTag: 'اسم الفاعل',
    prompt: "Ketuk kata yang merupakan Isim Fa'il dari غَزَا dalam kalimat berikut!",
    tokens: ['الجُنْدِيُّ', 'غَازٍ', 'فِي', 'سَبِيْلِ', 'اللهِ'],
    correctTokenIndex: 1,
    sentenceTranslation: 'Prajurit itu adalah orang yang berperang di jalan Allah.',
    explanation:
      "غَازٍ adalah Isim Fa'il dari Naqish Wawi غَزَا - يَغْزُوْ (Halaman 12).",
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
