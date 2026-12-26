import {
  EXTRA_FLASHCARDS_BY_BINA,
  EXTRA_KOREKSI_TASHRIF_ITEMS,
  EXTRA_SAMBUNG_SUARA_ITEMS,
} from './reguler2LisanExtraBank';

import type { Reguler2Bab1BinaId, Reguler2BinaId } from './reguler2ExamMeta';

export type { Reguler2Bab1BinaId, Reguler2BinaId };

export interface Reguler2IstilahiRow {
  id: Reguler2BinaId | 'wazan';
  binaAr: string;
  binaLabel: string;
  madhi: string;
  mudhari: string;
  mashdar: string;
  isimFail: string;
  isimMaful: string;
  fiilAmr: string;
  fiilNahyi: string;
  isimZamanMakanMim: string;
  isimAlat: string;
  catatanIlaal: string;
}

export interface Reguler2ShighatColumn {
  key:
    | 'madhi'
    | 'mudhari'
    | 'mashdar'
    | 'isimFail'
    | 'isimMaful'
    | 'fiilAmr'
    | 'fiilNahyi'
    | 'isimZamanMakanMim'
    | 'isimAlat';
  labelAr: string;
  labelId: string;
  halaman: 12 | 13;
}

export const REGULER2_SHIGHAT_COLUMNS: Reguler2ShighatColumn[] = [
  { key: 'madhi', labelAr: 'الفعل الماضي', labelId: "Fi'il Madhi", halaman: 12 },
  { key: 'mudhari', labelAr: 'الفعل المضارع', labelId: "Fi'il Mudhari'", halaman: 12 },
  { key: 'mashdar', labelAr: 'المصدر', labelId: 'Mashdar', halaman: 12 },
  { key: 'isimFail', labelAr: 'اسم الفاعل', labelId: "Isim Fa'il", halaman: 12 },
  { key: 'isimMaful', labelAr: 'اسم المفعول', labelId: "Isim Maf'ul", halaman: 13 },
  { key: 'fiilAmr', labelAr: 'فعل الأمر', labelId: "Fi'il Amr", halaman: 13 },
  { key: 'fiilNahyi', labelAr: 'الفعل الناهي', labelId: "Fi'il Nahyi", halaman: 13 },
  {
    key: 'isimZamanMakanMim',
    labelAr: 'الزمان والمكان ومصدر الميم',
    labelId: 'Zaman/Makan/Mim',
    halaman: 13,
  },
  { key: 'isimAlat', labelAr: 'اسم الآلة', labelId: 'Isim Alat', halaman: 13 },
];

/**
 * Data resmi Kitab Halaman 12–13 (١٢ - ١٣)
 * Bab 1 Tsulatsi Mujarrad: فَعَلَ - يَفْعُلُ (Fathu - Dhammin)
 * Murni Tashrif Istilahi (belum Tashrif Lughawi).
 */
export const REGULER2_BAB1_WAZAN: Reguler2IstilahiRow = {
  id: 'wazan',
  binaAr: 'صحيح',
  binaLabel: 'Wazan Dasar Bab 1',
  madhi: 'فَعَلَ',
  mudhari: 'يَفْعُلُ',
  mashdar: 'فَعْلًا',
  isimFail: 'فَاعِلٌ',
  isimMaful: 'مَفْعُوْلٌ',
  fiilAmr: 'اُفْعُلْ',
  fiilNahyi: 'لَا تَفْعُلْ',
  isimZamanMakanMim: 'مَفْعَلٌ',
  isimAlat: 'مِفْعَلٌ',
  catatanIlaal: 'Wazan baku Bab 1 Tsulatsi Mujarrad (فَعَلَ - يَفْعُلُ).',
};

export const REGULER2_BAB1_ENTRIES: Reguler2IstilahiRow[] = [
  {
    id: 'shahih',
    binaAr: 'صحيح',
    binaLabel: 'Shahih (Salim)',
    madhi: 'نَصَرَ',
    mudhari: 'يَنْصُرُ',
    mashdar: 'نَصْرًا',
    isimFail: 'نَاصِرٌ',
    isimMaful: 'مَنْصُوْرٌ',
    fiilAmr: 'اُنْصُرْ',
    fiilNahyi: 'لَا تَنْصُرْ',
    isimZamanMakanMim: 'مَنْصَرٌ',
    isimAlat: 'مِنْصَرٌ',
    catatanIlaal:
      'Semua huruf aslinya shahih (ن-ص-ر), sehingga mengikuti wazan فَعَلَ - يَفْعُلُ secara utuh. Contoh lain: قَتَلَ، رَزَقَ، كَتَبَ، دَخَلَ، خَرَجَ، دَرَسَ.',
  },
  {
    id: 'mudhaaf',
    binaAr: 'مضاعف',
    binaLabel: "Mudha'af",
    madhi: 'مَدَّ',
    mudhari: 'يَمُدُّ',
    mashdar: 'مَدًّا',
    isimFail: 'مَادٌّ',
    isimMaful: 'مَمْدُوْدٌ',
    fiilAmr: 'مُدَّ',
    fiilNahyi: 'لَا تَمُدَّ',
    isimZamanMakanMim: 'مَمَدٌّ',
    isimAlat: 'مِمَدٌّ',
    catatanIlaal:
      "Huruf kembar (د-د) diidghamkan pada hampir semua shighat, kecuali Isim Maf'ul (مَمْدُوْدٌ) karena terpisah wawu maf'ul. Contoh lain: تَبَّ، دَقَّ، رَدَّ، مَرَّ.",
  },
  {
    id: 'ajwaf_wawi',
    binaAr: 'أجواف واوي',
    binaLabel: 'Ajwaf Wawi',
    madhi: 'صَانَ',
    mudhari: 'يَصُوْنُ',
    mashdar: 'صَوْنًا',
    isimFail: 'صَائِنٌ',
    isimMaful: 'مَصُوْنٌ',
    fiilAmr: 'صُنْ',
    fiilNahyi: 'لَا تَصُنْ',
    isimZamanMakanMim: 'مَصَانٌ',
    isimAlat: 'مِصْوَنٌ',
    catatanIlaal:
      'Akar ص-و-ن: wawu berubah jadi alif di صَانَ, jadi hamzah di صَائِنٌ, gugur di صُنْ & لَا تَصُنْ, serta tetap tampak di مِصْوَنٌ. Contoh lain: صَامَ، تَابَ، قَالَ، زَارَ.',
  },
  {
    id: 'naqish_wawi',
    binaAr: 'ناقص واوي',
    binaLabel: 'Naqish Wawi',
    madhi: 'غَزَا',
    mudhari: 'يَغْزُوْ',
    mashdar: 'غَزْوًا',
    isimFail: 'غَازٍ',
    isimMaful: 'مَغْزُوٌّ',
    fiilAmr: 'اُغْزُ',
    fiilNahyi: 'لَا تَغْزُ',
    isimZamanMakanMim: 'مَغْزًى',
    isimAlat: 'مِغْزًى',
    catatanIlaal:
      "Akar غ-ز-و: Isim Fa'il menjadi isim manqush (غَازٍ), Isim Maf'ul bertasydid (مَغْزُوٌّ), dan huruf wawu gugur di Amr/Nahyi (اُغْزُ · لَا تَغْزُ). Contoh lain: دَعَا، بَدَا، تَلَا، رَجَا.",
  },
];

export interface FlashcardItem {
  id: string;
  binaId: Reguler2BinaId;
  binaLabel: string;
  promptAr: string;
  shighatLabelId: string;
  shighatLabelAr: string;
  answerAr: string;
}

const FLASHCARDS_BY_BINA: Record<Reguler2Bab1BinaId, FlashcardItem[]> = {
  // Variasi 6 Fi'il Shahih: نَصَرَ, قَتَلَ, رَزَقَ, كَتَبَ, دَخَلَ, خَرَجَ, دَرَسَ
  shahih: [
    {
      id: 'fc-sh-1',
      binaId: 'shahih',
      binaLabel: 'Shahih (نَصَرَ)',
      promptAr: 'نَصَرَ',
      shighatLabelId: "Isim Maf'ul",
      shighatLabelAr: 'اسم المفعول',
      answerAr: 'مَنْصُوْرٌ',
    },
    {
      id: 'fc-sh-2',
      binaId: 'shahih',
      binaLabel: 'Shahih (قَتَلَ)',
      promptAr: 'قَتَلَ',
      shighatLabelId: "Fi'il Amr",
      shighatLabelAr: 'فعل الأمر',
      answerAr: 'اُقْتُلْ',
    },
    {
      id: 'fc-sh-3',
      binaId: 'shahih',
      binaLabel: 'Shahih (رَزَقَ)',
      promptAr: 'رَزَقَ',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'رَازِقٌ',
    },
    {
      id: 'fc-sh-4',
      binaId: 'shahih',
      binaLabel: 'Shahih (كَتَبَ)',
      promptAr: 'كَتَبَ',
      shighatLabelId: "Isim Maf'ul",
      shighatLabelAr: 'اسم المفعول',
      answerAr: 'مَكْتُوْبٌ',
    },
    {
      id: 'fc-sh-5',
      binaId: 'shahih',
      binaLabel: 'Shahih (دَخَلَ)',
      promptAr: 'دَخَلَ',
      shighatLabelId: 'Zaman/Makan/Mim',
      shighatLabelAr: 'الزمان والمكان ومصدر الميم',
      answerAr: 'مَدْخَلٌ',
    },
    {
      id: 'fc-sh-6',
      binaId: 'shahih',
      binaLabel: 'Shahih (خَرَجَ)',
      promptAr: 'خَرَجَ',
      shighatLabelId: "Fi'il Nahyi",
      shighatLabelAr: 'الفعل الناهي',
      answerAr: 'لَا تَخْرُجْ',
    },
    {
      id: 'fc-sh-7',
      binaId: 'shahih',
      binaLabel: 'Shahih (دَرَسَ)',
      promptAr: 'دَرَسَ',
      shighatLabelId: "Fi'il Mudhari'",
      shighatLabelAr: 'الفعل المضارع',
      answerAr: 'يَدْرُسُ',
    },
    {
      id: 'fc-sh-8',
      binaId: 'shahih',
      binaLabel: 'Shahih (كَتَبَ)',
      promptAr: 'كَتَبَ',
      shighatLabelId: 'Isim Alat',
      shighatLabelAr: 'اسم الآلة',
      answerAr: 'مِكْتَبٌ',
    },
  ],
  // Variasi Mudha'af: مَدَّ, رَدَّ, دَقَّ, تَبَّ, مَرَّ
  mudhaaf: [
    {
      id: 'fc-md-1',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (مَدَّ)",
      promptAr: 'مَدَّ',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'مَادٌّ',
    },
    {
      id: 'fc-md-2',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (رَدَّ)",
      promptAr: 'رَدَّ',
      shighatLabelId: "Isim Maf'ul",
      shighatLabelAr: 'اسم المفعول',
      answerAr: 'مَرْدُوْدٌ',
    },
    {
      id: 'fc-md-3',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (دَقَّ)",
      promptAr: 'دَقَّ',
      shighatLabelId: "Fi'il Amr",
      shighatLabelAr: 'فعل الأمر',
      answerAr: 'دُقَّ',
    },
    {
      id: 'fc-md-4',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (مَرَّ)",
      promptAr: 'مَرَّ',
      shighatLabelId: "Fi'il Mudhari'",
      shighatLabelAr: 'الفعل المضارع',
      answerAr: 'يَمُرُّ',
    },
    {
      id: 'fc-md-5',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (تَبَّ)",
      promptAr: 'تَبَّ',
      shighatLabelId: 'Mashdar',
      shighatLabelAr: 'المصدر',
      answerAr: 'تَبًّا',
    },
    {
      id: 'fc-md-6',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (رَدَّ)",
      promptAr: 'رَدَّ',
      shighatLabelId: "Fi'il Nahyi",
      shighatLabelAr: 'الفعل الناهي',
      answerAr: 'لَا تَرُدَّ',
    },
    {
      id: 'fc-md-7',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (مَدَّ)",
      promptAr: 'مَدَّ',
      shighatLabelId: 'Zaman/Makan/Mim',
      shighatLabelAr: 'الزمان والمكان ومصدر الميم',
      answerAr: 'مَمَدٌّ',
    },
    {
      id: 'fc-md-8',
      binaId: 'mudhaaf',
      binaLabel: "Mudha'af (دَقَّ)",
      promptAr: 'دَقَّ',
      shighatLabelId: 'Isim Alat',
      shighatLabelAr: 'اسم الآلة',
      answerAr: 'مِدَقٌّ',
    },
  ],
  // Variasi Ajwaf Wawi: صَانَ, صَامَ, تَابَ, قَالَ, زَارَ
  ajwaf_wawi: [
    {
      id: 'fc-aj-1',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (صَانَ)',
      promptAr: 'صَانَ',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'صَائِنٌ',
    },
    {
      id: 'fc-aj-2',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (صَامَ)',
      promptAr: 'صَامَ',
      shighatLabelId: "Fi'il Amr",
      shighatLabelAr: 'فعل الأمر',
      answerAr: 'صُمْ',
    },
    {
      id: 'fc-aj-3',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (قَالَ)',
      promptAr: 'قَالَ',
      shighatLabelId: "Fi'il Nahyi",
      shighatLabelAr: 'الفعل الناهي',
      answerAr: 'لَا تَقُلْ',
    },
    {
      id: 'fc-aj-4',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (تَابَ)',
      promptAr: 'تَابَ',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'تَائِبٌ',
    },
    {
      id: 'fc-aj-5',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (قَالَ)',
      promptAr: 'قَالَ',
      shighatLabelId: "Isim Maf'ul",
      shighatLabelAr: 'اسم المفعول',
      answerAr: 'مَقُوْلٌ',
    },
    {
      id: 'fc-aj-6',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (صَامَ)',
      promptAr: 'صَامَ',
      shighatLabelId: "Fi'il Mudhari'",
      shighatLabelAr: 'الفعل المضارع',
      answerAr: 'يَصُوْمُ',
    },
    {
      id: 'fc-aj-7',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (تَابَ)',
      promptAr: 'تَابَ',
      shighatLabelId: 'Zaman/Makan/Mim',
      shighatLabelAr: 'الزمان والمكان ومصدر الميم',
      answerAr: 'مَتَابٌ',
    },
    {
      id: 'fc-aj-8',
      binaId: 'ajwaf_wawi',
      binaLabel: 'Ajwaf Wawi (صَانَ)',
      promptAr: 'صَانَ',
      shighatLabelId: 'Isim Alat',
      shighatLabelAr: 'اسم الآلة',
      answerAr: 'مِصْوَنٌ',
    },
  ],
  // Variasi Naqish Wawi: غَزَا, دَعَا, تَلَا, رَجَا, بَدَا
  naqish_wawi: [
    {
      id: 'fc-nq-1',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (غَزَا)',
      promptAr: 'غَزَا',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'غَازٍ',
    },
    {
      id: 'fc-nq-2',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (دَعَا)',
      promptAr: 'دَعَا',
      shighatLabelId: "Fi'il Amr",
      shighatLabelAr: 'فعل الأمر',
      answerAr: 'اُدْعُ',
    },
    {
      id: 'fc-nq-3',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (تَلَا)',
      promptAr: 'تَلَا',
      shighatLabelId: "Fi'il Mudhari'",
      shighatLabelAr: 'الفعل المضارع',
      answerAr: 'يَتْلُوْ',
    },
    {
      id: 'fc-nq-4',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (رَجَا)',
      promptAr: 'رَجَا',
      shighatLabelId: "Fi'il Nahyi",
      shighatLabelAr: 'الفعل الناهي',
      answerAr: 'لَا تَرْجُ',
    },
    {
      id: 'fc-nq-5',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (دَعَا)',
      promptAr: 'دَعَا',
      shighatLabelId: "Isim Maf'ul",
      shighatLabelAr: 'اسم المفعول',
      answerAr: 'مَدْعُوٌّ',
    },
    {
      id: 'fc-nq-6',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (تَلَا)',
      promptAr: 'تَلَا',
      shighatLabelId: "Isim Fa'il",
      shighatLabelAr: 'اسم الفاعل',
      answerAr: 'تَالٍ',
    },
    {
      id: 'fc-nq-7',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (بَدَا)',
      promptAr: 'بَدَا',
      shighatLabelId: 'Mashdar',
      shighatLabelAr: 'المصدر',
      answerAr: 'بُدُوًّا',
    },
    {
      id: 'fc-nq-8',
      binaId: 'naqish_wawi',
      binaLabel: 'Naqish Wawi (غَزَا)',
      promptAr: 'غَزَا',
      shighatLabelId: 'Zaman/Makan/Mim',
      shighatLabelAr: 'الزمان والمكان ومصدر الميم',
      answerAr: 'مَغْزًى',
    },
  ],
};

export function buildFlashcardsForFilter(
  filter: Reguler2BinaId | 'all'
): FlashcardItem[] {
  if (filter === 'all') {
    return [
      FLASHCARDS_BY_BINA.shahih[0],
      FLASHCARDS_BY_BINA.mudhaaf[0],
      FLASHCARDS_BY_BINA.ajwaf_wawi[1],
      FLASHCARDS_BY_BINA.naqish_wawi[0],
      FLASHCARDS_BY_BINA.naqish_wawi[1],
    ];
  }
  return ((FLASHCARDS_BY_BINA as Record<string, FlashcardItem[] | undefined>)[filter] ?? FLASHCARDS_BY_BINA.shahih).slice(0, 5);
}

export interface SambungSuaraItem {
  id: string;
  binaId: Reguler2BinaId;
  title: string;
  binaLabel: string;
  promptItems: string[]; // Bacaan awal AI (bervariasi: 1 s.d. 4 shighat)
  promptLatin: string;
  expectedReply: string[]; // Sisa shighat yang harus disambung santri sampai Isim Alat
  replySeconds: number;
  promptCutSec?: number; // Detik potong audio MP3 jika AI berhenti sebelum 4 shighat
}

export const REGULER2_BAB1_SAMBUNG_SUARA: SambungSuaraItem[] = [
  {
    id: 'shahih-nashara',
    binaId: 'shahih',
    title: 'Shahih 1 · نَصَرَ - يَنْصُرُ',
    binaLabel: 'صحيح (Hal. 12–13)',
    promptItems: ['نَصَرَ', 'يَنْصُرُ', 'نَصْرًا', 'نَاصِرٌ'],
    promptLatin: 'Nashara · yanshuru · nashran · nāshirun',
    expectedReply: ['مَنْصُوْرٌ', 'اُنْصُرْ', 'لَا تَنْصُرْ', 'مَنْصَرٌ', 'مِنْصَرٌ'],
    replySeconds: 12,
  },
  {
    id: 'shahih-qatala',
    binaId: 'shahih',
    title: 'Shahih 2 · قَتَلَ - يَقْتُلُ',
    binaLabel: 'صحيح (Variasi Kitab)',
    promptItems: ['قَتَلَ', 'يَقْتُلُ', 'قَتْلًا', 'قَاتِلٌ'],
    promptLatin: 'Qatala · yaqtulu · qatlan · qātilun',
    expectedReply: ['مَقْتُوْلٌ', 'اُقْتُلْ', 'لَا تَقْتُلْ', 'مَقْتَلٌ', 'مِقْتَلٌ'],
    replySeconds: 12,
  },
  {
    id: 'shahih-razaqa',
    binaId: 'shahih',
    title: 'Shahih 3 · رَزَقَ - يَرْزُقُ',
    binaLabel: 'صحيح (Variasi Kitab)',
    promptItems: ['رَزَقَ', 'يَرْزُقُ', 'رَزْقًا', 'رَازِقٌ'],
    promptLatin: 'Razaqa · yarzuqu · razqan · rāziqun',
    expectedReply: ['مَرْزُوْقٌ', 'اُرْزُقْ', 'لَا تَرْزُقْ', 'مَرْزَقٌ', 'مِرْزَقٌ'],
    replySeconds: 12,
  },
  {
    id: 'shahih-kataba',
    binaId: 'shahih',
    title: 'Shahih 4 · كَتَبَ - يَكْتُبُ',
    binaLabel: 'صحيح (Variasi Kitab)',
    promptItems: ['كَتَبَ', 'يَكْتُبُ', 'كَتْبًا', 'كَاتِبٌ'],
    promptLatin: 'Kataba · yaktubu · katban · kātibun',
    expectedReply: ['مَكْتُوْبٌ', 'اُكْتُبْ', 'لَا تَكْتُبْ', 'مَكْتَبٌ', 'مِكْتَبٌ'],
    replySeconds: 12,
  },
  {
    id: 'shahih-dakhala',
    binaId: 'shahih',
    title: 'Shahih 5 · دَخَلَ - يَدْخُلُ',
    binaLabel: 'صحيح (Variasi Kitab)',
    promptItems: ['دَخَلَ', 'يَدْخُلُ', 'دُخُوْلًا', 'دَاخِلٌ'],
    promptLatin: 'Dakhala · yadkhulu · dukhūlan · dākhilun',
    expectedReply: ['مَدْخُوْلٌ', 'اُدْخُلْ', 'لَا تَدْخُلْ', 'مَدْخَلٌ', 'مِدْخَلٌ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf-madda',
    binaId: 'mudhaaf',
    title: "Mudha'af 1 · مَدَّ - يَمُدُّ",
    binaLabel: 'مضاعف (Hal. 12–13)',
    promptItems: ['مَدَّ', 'يَمُدُّ', 'مَدًّا', 'مَادٌّ'],
    promptLatin: 'Madda · yamuddu · maddan · māddun',
    expectedReply: ['مَمْدُوْدٌ', 'مُدَّ', 'لَا تَمُدَّ', 'مَمَدٌّ', 'مِمَدٌّ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf-radda',
    binaId: 'mudhaaf',
    title: "Mudha'af 2 · رَدَّ - يَرُدُّ",
    binaLabel: 'مضاعف (Variasi Kitab)',
    promptItems: ['رَدَّ', 'يَرُدُّ', 'رَدًّا', 'رَادٌّ'],
    promptLatin: 'Radda · yaruddu · raddan · rāddun',
    expectedReply: ['مَرْدُوْدٌ', 'رُدَّ', 'لَا تَرُدَّ', 'مَرَدٌّ', 'مِرَدٌّ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf-daqqa',
    binaId: 'mudhaaf',
    title: "Mudha'af 3 · دَقَّ - يَدُقُّ",
    binaLabel: 'مضاعف (Variasi Kitab)',
    promptItems: ['دَقَّ', 'يَدُقُّ', 'دَقًّا', 'دَاقٌّ'],
    promptLatin: 'Daqqa · yaduqqu · daqqan · dāqqun',
    expectedReply: ['مَدْقُوْقٌ', 'دُقَّ', 'لَا تَدُقَّ', 'مَدَقٌّ', 'مِدَقٌّ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf-dalla',
    binaId: 'mudhaaf',
    title: "Mudha'af 4 · دَلَّ - يَدُلُّ",
    binaLabel: 'مضاعف (Variasi Kitab)',
    promptItems: ['دَلَّ', 'يَدُلُّ', 'دَلًّا', 'دَالٌّ'],
    promptLatin: 'Dalla · yadullu · dallan · dāllun',
    expectedReply: ['مَدْلُوْلٌ', 'دُلَّ', 'لَا تَدُلَّ', 'مَدَلٌّ', 'مِدَلٌّ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf-marra',
    binaId: 'mudhaaf',
    title: "Mudha'af 5 · مَرَّ - يَمُرُّ",
    binaLabel: 'مضاعف (Variasi Kitab)',
    promptItems: ['مَرَّ', 'يَمُرُّ', 'مَرًّا', 'مَارٌّ'],
    promptLatin: 'Marra · yamurru · marran · mārrun',
    expectedReply: ['مَمْرُوْرٌ', 'مُرَّ', 'لَا تَمُرَّ', 'مَمَرٌّ', 'مِمَرٌّ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf-shana',
    binaId: 'ajwaf_wawi',
    title: 'Ajwaf Wawi 1 · صَانَ - يَصُوْنُ',
    binaLabel: 'أجواف واوي (Hal. 12–13)',
    promptItems: ['صَانَ', 'يَصُوْنُ', 'صَوْنًا', 'صَائِنٌ'],
    promptLatin: "Shāna · yashūnu · shaunan · shā'inun",
    expectedReply: ['مَصُوْنٌ', 'صُنْ', 'لَا تَصُنْ', 'مَصَانٌ', 'مِصْوَنٌ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf-qala',
    binaId: 'ajwaf_wawi',
    title: 'Ajwaf Wawi 2 · قَالَ - يَقُوْلُ',
    binaLabel: 'أجواف واوي (Variasi Kitab)',
    promptItems: ['قَالَ', 'يَقُوْلُ', 'قَوْلًا', 'قَائِلٌ'],
    promptLatin: "Qāla · yaqūlu · qaulan · qā'ilun",
    expectedReply: ['مَقُوْلٌ', 'قُلْ', 'لَا تَقُلْ', 'مَقَالٌ', 'مِقْوَلٌ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf-shama',
    binaId: 'ajwaf_wawi',
    title: 'Ajwaf Wawi 3 · صَامَ - يَصُوْمُ',
    binaLabel: 'أجواف واوي (Variasi Kitab)',
    promptItems: ['صَامَ', 'يَصُوْمُ', 'صَوْمًا', 'صَائِمٌ'],
    promptLatin: "Shāma · yashūmu · shauman · shā'imun",
    expectedReply: ['مَصُوْمٌ', 'صُمْ', 'لَا تَصُمْ', 'مَصَامٌ', 'مِصْوَمٌ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf-taba',
    binaId: 'ajwaf_wawi',
    title: 'Ajwaf Wawi 4 · تَابَ - يَتُوْبُ',
    binaLabel: 'أجواف واوي (Variasi Kitab)',
    promptItems: ['تَابَ', 'يَتُوْبُ', 'تَوْبًا', 'تَائِبٌ'],
    promptLatin: "Tāba · yatūbu · tauban · tā'ibun",
    expectedReply: ['مَتُوْبٌ', 'تُبْ', 'لَا تَتُبْ', 'مَتَابٌ', 'مِتْوَبٌ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf-zara',
    binaId: 'ajwaf_wawi',
    title: 'Ajwaf Wawi 5 · زَارَ - يَزُوْرُ',
    binaLabel: 'أجواف واوي (Variasi Kitab)',
    promptItems: ['زَارَ', 'يَزُوْرُ', 'زَوْرًا', 'زَائِرٌ'],
    promptLatin: "Zāra · yazūru · zauran · zā'irun",
    expectedReply: ['مَزُوْرٌ', 'زُرْ', 'لَا تَزُرْ', 'مَزَارٌ', 'مِزْوَرٌ'],
    replySeconds: 12,
  },
  {
    id: 'naqish-ghaza',
    binaId: 'naqish_wawi',
    title: 'Naqish Wawi 1 · غَزَا - يَغْزُوْ',
    binaLabel: 'ناقص واوي (Hal. 12–13)',
    promptItems: ['غَزَا', 'يَغْزُوْ', 'غَزْوًا', 'غَازٍ'],
    promptLatin: 'Ghazā · yaghzū · ghazwan · ghāzin',
    expectedReply: ['مَغْزُوٌّ', 'اُغْزُ', 'لَا تَغْزُ', 'مَغْزًى', 'مِغْزًى'],
    replySeconds: 12,
  },
  {
    id: 'naqish-daa',
    binaId: 'naqish_wawi',
    title: 'Naqish Wawi 2 · دَعَا - يَدْعُوْ',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    promptItems: ['دَعَا', 'يَدْعُوْ', 'دَعْوًا', 'دَاعٍ'],
    promptLatin: "Da'ā · yad'ū · da'wan · dā'in",
    expectedReply: ['مَدْعُوٌّ', 'اُدْعُ', 'لَا تَدْعُ', 'مَدْعًى', 'مِدْعًى'],
    replySeconds: 12,
  },
  {
    id: 'naqish-tala',
    binaId: 'naqish_wawi',
    title: 'Naqish Wawi 3 · تَلَا - يَتْلُوْ',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    promptItems: ['تَلَا', 'يَتْلُوْ', 'تِلَاوَةً', 'تَالٍ'],
    promptLatin: 'Talā · yatlū · tilāwatan · tālin',
    expectedReply: ['مَتْلُوٌّ', 'اُتْلُ', 'لَا تَتْلُ', 'مَتْلًى', 'مِتْلًى'],
    replySeconds: 12,
  },
  {
    id: 'naqish-raja',
    binaId: 'naqish_wawi',
    title: 'Naqish Wawi 4 · رَجَا - يَرْجُوْ',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    promptItems: ['رَجَا', 'يَرْجُوْ', 'رَجْوًا', 'رَاجٍ'],
    promptLatin: 'Rajā · yarjū · rajwan · rājin',
    expectedReply: ['مَرْجُوٌّ', 'اُرْجُ', 'لَا تَرْجُ', 'مَرْجًى', 'مِرْجًى'],
    replySeconds: 12,
  },
  {
    id: 'naqish-naja',
    binaId: 'naqish_wawi',
    title: 'Naqish Wawi 5 · نَجَا - يَنْجُوْ',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    promptItems: ['نَجَا', 'يَنْجُوْ', 'نَجْوًا', 'نَاجٍ'],
    promptLatin: 'Najā · yanjū · najwan · nājin',
    expectedReply: ['مَنْجُوٌّ', 'اُنْجُ', 'لَا تَنْجُ', 'مَنْجًى', 'مِنْجًى'],
    replySeconds: 12,
  },
];

export interface KalimatGundulItem {
  id: string;
  binaId: Reguler2BinaId | 'all';
  label: string;
  unvoweled: string;
  voweled: string;
  artiId: string;
  highlights: { word: string; shighat: string; bina: string }[];
}

export const REGULER2_BAB1_KALIMAT_GUNDUL: KalimatGundulItem[] = [
  {
    id: 'gd-shahih',
    binaId: 'shahih',
    label: "1. Shahih · نَصَرَ",
    unvoweled:
      'نصر المؤمن أخاه المظلوم، والله ينصر كل ناصر للحق، يا أخي أنصر المظلوم ولا تنصر الظالم، فإن الحق منصور دائما.',
    voweled:
      'نَصَرَ الْمُؤْمِنُ أَخَاهُ الْمَظْلُومَ، وَاللَّهُ يَنْصُرُ كُلَّ نَاصِرٍ لِلْحَقِّ، يَا أَخِي اُنْصُرِ الْمَظْلُومَ وَلَا تَنْصُرِ الظَّالِمَ، فَإِنَّ الْحَقَّ مَنْصُوْرٌ دَائِمًا.',
    artiId:
      'Seorang mukmin menolong saudaranya yang terzalimi, dan Allah menolong setiap penolong kebenaran. Wahai saudaraku, tolonglah yang terzalimi dan jangan menolong orang zalim, karena kebenaran senantiasa tertolong.',
    highlights: [
      { word: 'نَصَرَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'يَنْصُرُ', shighat: "Fi'il Mudhari'", bina: 'Shahih' },
      { word: 'نَاصِرٍ', shighat: "Isim Fa'il", bina: 'Shahih' },
      { word: 'اُنْصُرْ', shighat: "Fi'il Amr", bina: 'Shahih' },
      { word: 'لَا تَنْصُرْ', shighat: "Fi'il Nahyi", bina: 'Shahih' },
      { word: 'مَنْصُوْرٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
    ],
  },
  {
    id: 'gd-shahih-2',
    binaId: 'shahih',
    label: '2. Shahih · كَتَبَ، دَرَسَ، دَخَلَ، خَرَجَ',
    unvoweled:
      'دخل الطالب الفصل ودرس العلم بجد، ثم كتب الدرس في الدفتر، يا بني أكتب الفائدة ولا تخرج قبل انتهاء الدرس، فإن العلم مكتوب ومدروس.',
    voweled:
      'دَخَلَ الطَّالِبُ الْفَصْلَ وَدَرَسَ الْعِلْمَ بِجِدٍّ، ثُمَّ كَتَبَ الدَّرْسَ فِي الدَّفْتَرِ، يَا بُنَيَّ اُكْتُبِ الْفَائِدَةَ وَلَا تَخْرُجْ قَبْلَ انْتِهَاءِ الدَّرْسِ، فَإِنَّ الْعِلْمَ مَكْتُوْبٌ وَمَدْرُوْسٌ.',
    artiId:
      'Santri itu masuk kelas dan mempelajari ilmu dengan sungguh-sungguh, lalu menulis pelajaran di buku catatan. Wahai anakku, tulislah faedah dan jangan keluar sebelum pelajaran selesai, karena ilmu itu tertulis dan dipelajari.',
    highlights: [
      { word: 'دَخَلَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'دَرَسَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'كَتَبَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'اُكْتُبْ', shighat: "Fi'il Amr", bina: 'Shahih' },
      { word: 'لَا تَخْرُجْ', shighat: "Fi'il Nahyi", bina: 'Shahih' },
      { word: 'مَكْتُوْبٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
    ],
  },
  {
    id: 'gd-shahih-3',
    binaId: 'shahih',
    label: '3. Shahih · رَزَقَ، قَتَلَ، سَتَرَ',
    unvoweled:
      'الله يرزق عباده وهو الرازق الكريم، وقد ستر الله عيوب العبد التائب، فاشكر الله ولا تقتل الأمل في قلبك، فالرزق مرزوق ومقدر.',
    voweled:
      'اللَّهُ يَرْزُقُ عِبَادَهُ وَهُوَ الرَّازِقُ الْكَرِيمُ، وَقَدْ سَتَرَ اللَّهُ عُيُوبَ الْعَبْدِ التَّائِبِ، فَاشْكُرِ اللَّهَ وَلَا تَقْتُلِ الْأَمَلَ فِي قَلْبِكَ، فَالرِّزْقُ مَرْزُوْقٌ وَمُقَدَّرٌ.',
    artiId:
      'Allah memberi rezeki kepada hamba-hamba-Nya dan Dialah Maha Pemberi rezeki lagi Maha Mulia. Allah menutupi aib hamba yang bertobat, maka bersyukurlah kepada Allah dan jangan matikan harapan di hatimu, karena rezeki sudah dijamin.',
    highlights: [
      { word: 'يَرْزُقُ', shighat: "Fi'il Mudhari'", bina: 'Shahih' },
      { word: 'الرَّازِقُ', shighat: "Isim Fa'il", bina: 'Shahih' },
      { word: 'سَتَرَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'لَا تَقْتُلْ', shighat: "Fi'il Nahyi", bina: 'Shahih' },
      { word: 'مَرْزُوْقٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
    ],
  },
  {
    id: 'gd-mudhaaf',
    binaId: 'mudhaaf',
    label: "1. Mudha'af · مَدَّ، رَدَّ",
    unvoweled:
      'مد الغني يده للفقير ورد السلام بابتسامة، يا ولدي مد يدك بالخير ورد الأمانة إلى أهلها ولا تمد يدك بالسوء، فالخير ممدود أثره.',
    voweled:
      'مَدَّ الْغَنِيُّ يَدَهُ لِلْفَقِيرِ وَرَدَّ السَّلَامَ بِابْتِسَامَةٍ، يَا وَلَدِي مُدَّ يَدَكَ بِالْخَيْرِ وَرُدَّ الْأَمَانَةَ إِلَى أَهْلِهَا وَلَا تَمُدَّ يَدَكَ بِالسُّوءِ، فَالْخَيْرُ مَمْدُوْدٌ أَثَرُهُ.',
    artiId:
      'Orang kaya mengulurkan tangannya kepada fakir dan menjawab salam dengan senyuman. Wahai anakku, ulurkan tanganmu dalam kebaikan, kembalikan amanah kepada pemiliknya, dan jangan ulurkan dalam keburukan, karena kebaikan terbentang luas dampaknya.',
    highlights: [
      { word: 'مَدَّ', shighat: "Fi'il Madhi", bina: "Mudha'af" },
      { word: 'رَدَّ', shighat: "Fi'il Madhi", bina: "Mudha'af" },
      { word: 'مُدَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'رُدَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'لَا تَمُدَّ', shighat: "Fi'il Nahyi", bina: "Mudha'af" },
      { word: 'مَمْدُوْدٌ', shighat: "Isim Maf'ul (terurai)", bina: "Mudha'af" },
    ],
  },
  {
    id: 'gd-mudhaaf-2',
    binaId: 'mudhaaf',
    label: "2. Mudha'af · دَلَّ، مَرَّ، خَطَّ",
    unvoweled:
      'مر الأستاذ بالمكتبة ودل الطلاب على كتاب مخطوط بخط جميل، يا أخي دل الناس على الخير ولا تذم أخاك، فالدال على الخير كفاعله.',
    voweled:
      'مَرَّ الْأُسْتَاذُ بِالْمَكْتَبَةِ وَدَلَّ الطُّلَّابَ عَلَى كِتَابٍ مَخْطُوْطٍ بِخَطٍّ جَمِيْلٍ، يَا أَخِي دُلَّ النَّاسَ عَلَى الْخَيْرِ وَلَا تَذُمَّ أَخَاكَ، فَالدَّالُّ عَلَى الْخَيْرِ كَفَاعِلِهِ.',
    artiId:
      'Ustadz melewati perpustakaan dan menunjukkan kepada para santri sebuah kitab manuskrip bertulisan indah. Wahai saudaraku, tunjukkan manusia kepada kebaikan dan jangan mencela saudaramu, karena penunjuk kebaikan seperti pelakunya.',
    highlights: [
      { word: 'مَرَّ / دَلَّ', shighat: "Fi'il Madhi", bina: "Mudha'af" },
      { word: 'مَخْطُوْطٍ', shighat: "Isim Maf'ul (terurai)", bina: "Mudha'af" },
      { word: 'دُلَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'لَا تَذُمَّ', shighat: "Fi'il Nahyi", bina: "Mudha'af" },
      { word: 'الدَّالُّ', shighat: "Isim Fa'il", bina: "Mudha'af" },
    ],
  },
  {
    id: 'gd-ajwaf',
    binaId: 'ajwaf_wawi',
    label: '1. Ajwaf Wawi · صَانَ، قَالَ، صَامَ، تَابَ',
    unvoweled:
      'صان المسلم لسانه وقال الحق، وصام رمضان وهو تائب إلى الله، يا بني قل الصدق وصن سرك ولا تقل الكذب، فإن الأمانة مصونة.',
    voweled:
      'صَانَ الْمُسْلِمُ لِسَانَهُ وَقَالَ الْحَقَّ، وَصَامَ رَمَضَانَ وَهُوَ تَائِبٌ إِلَى اللَّهِ، يَا بُنَيَّ قُلِ الصِّدْقَ وَصُنْ سِرَّكَ وَلَا تَقُلِ الْكَذِبَ، فَإِنَّ الْأَمَانَةَ مَصُوْنَةٌ.',
    artiId:
      'Seorang muslim menjaga lisannya, berkata benar, berpuasa Ramadhan, dan bertobat kepada Allah. Wahai anakku, katakanlah kejujuran, jagalah rahasiamu, dan jangan katakan dusta, karena amanah itu terjaga.',
    highlights: [
      { word: 'صَانَ / قَالَ / صَامَ', shighat: "Fi'il Madhi", bina: 'Ajwaf Wawi' },
      { word: 'تَائِبٌ', shighat: "Isim Fa'il (hamzah)", bina: 'Ajwaf Wawi' },
      { word: 'قُلْ / صُنْ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Ajwaf Wawi' },
      { word: 'لَا تَقُلْ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Ajwaf Wawi' },
      { word: 'مَصُوْنَةٌ', shighat: "Isim Maf'ul", bina: 'Ajwaf Wawi' },
    ],
  },
  {
    id: 'gd-ajwaf-2',
    binaId: 'ajwaf_wawi',
    label: '2. Ajwaf Wawi · زَارَ، عَادَ، دَامَ',
    unvoweled:
      'زار الطالب أستاذه وعاد إلى المعهد مسرورا، وهو زائر مخلص يدوم على طلب العلم، يا أخي تب إلى ربك وزر أقاربك ولا تعد إلى الذنب.',
    voweled:
      'زَارَ الطَّالِبُ أُسْتَاذَهُ وَعَادَ إِلَى الْمَعْهَدِ مَسْرُوْرًا، وَهُوَ زَائِرٌ مُخْلِصٌ يَدُوْمُ عَلَى طَلَبِ الْعِلْمِ، يَا أَخِي تُبْ إِلَى رَبِّكَ وَزُرْ أَقَارِبَكَ وَلَا تَعُدْ إِلَى الذَّنْبِ.',
    artiId:
      'Santri itu mengunjungi ustadznya dan kembali ke ma\'had dengan gembira, ia adalah pengunjung yang tulus dan tekun menuntut ilmu. Wahai saudaraku, bertaubatlah kepada Rabb-mu, kunjungilah kerabatmu, dan jangan kembali kepada dosa.',
    highlights: [
      { word: 'زَارَ / عَادَ', shighat: "Fi'il Madhi", bina: 'Ajwaf Wawi' },
      { word: 'زَائِرٌ', shighat: "Isim Fa'il (hamzah)", bina: 'Ajwaf Wawi' },
      { word: 'يَدُوْمُ', shighat: "Fi'il Mudhari'", bina: 'Ajwaf Wawi' },
      { word: 'تُبْ / زُرْ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Ajwaf Wawi' },
      { word: 'لَا تَعُدْ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Ajwaf Wawi' },
    ],
  },
  {
    id: 'gd-naqish',
    binaId: 'naqish_wawi',
    label: '1. Naqish Wawi · دَعَا، تَلَا، رَجَا',
    unvoweled:
      'دعا العبد ربه وتلا القرآن في الفجر، وهو راج رحمة الله، يا أخي أدع الله بإخلاص وأتل كتابه ولا ترج غير الله.',
    voweled:
      'دَعَا الْعَبْدُ رَبَّهُ وَتَلَا الْقُرْآنَ فِي الْفَجْرِ، وَهُوَ رَاجٍ رَحْمَةَ اللَّهِ، يَا أَخِي اُدْعُ اللَّهَ بِإِخْلَاصٍ وَاتْلُ كِتَابَهُ وَلَا تَرْجُ غَيْرَ اللَّهِ.',
    artiId:
      'Seorang hamba berdoa kepada Rabb-nya dan membaca Al-Qur\'an di waktu fajar sambil mengharap rahmat Allah. Wahai saudaraku, berdoalah kepada Allah dengan ikhlas, bacalah kitab-Nya, dan jangan berharap kepada selain Allah.',
    highlights: [
      { word: 'دَعَا / تَلَا', shighat: "Fi'il Madhi", bina: 'Naqish Wawi' },
      { word: 'رَاجٍ', shighat: "Isim Fa'il (manqush)", bina: 'Naqish Wawi' },
      { word: 'اُدْعُ / اُتْلُ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Naqish Wawi' },
      { word: 'لَا تَرْجُ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Naqish Wawi' },
    ],
  },
  {
    id: 'gd-naqish-2',
    binaId: 'naqish_wawi',
    label: '2. Naqish Wawi · غَزَا، عَلَا، نَجَا',
    unvoweled:
      'علا شأن الصادق ونجا من الخسارة، والمسلم داع إلى الخير ورجاؤه مرجو عند ربه، يا بني أنج بصدقك ولا تغز أخاك بالظلم.',
    voweled:
      'عَلَا شَأْنُ الصَّادِقِ وَنَجَا مِنَ الْخَسَارَةِ، وَالْمُسْلِمُ دَاعٍ إِلَى الْخَيْرِ وَرَجَاؤُهُ مَرْجُوٌّ عِنْدَ رَبِّهِ، يَا بُنَيَّ اُنْجُ بِصِدْقِكَ وَلَا تَغْزُ أَخَاكَ بِالظُّلْمِ.',
    artiId:
      'Kedudukan orang jujur itu tinggi dan ia selamat dari kerugian. Seorang muslim adalah penyeru kebaikan dan harapannya dinantikan di sisi Rabb-nya. Wahai anakku, selamatkan dirimu dengan kejujuranmu dan jangan serang saudaramu dengan kezaliman.',
    highlights: [
      { word: 'عَلَا / نَجَا', shighat: "Fi'il Madhi", bina: 'Naqish Wawi' },
      { word: 'دَاعٍ', shighat: "Isim Fa'il (manqush)", bina: 'Naqish Wawi' },
      { word: 'مَرْجُوٌّ', shighat: "Isim Maf'ul (tasydid)", bina: 'Naqish Wawi' },
      { word: 'اُنْجُ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Naqish Wawi' },
      { word: 'لَا تَغْزُ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Naqish Wawi' },
    ],
  },
  {
    id: 'gd-all',
    binaId: 'all',
    label: "Campuran 4 Bina' Bab 1",
    unvoweled:
      'يا طالب العلم، أدرس بجد وأكتب الفائدة، ورد الأمانة، وقل الحق، وأدع الله بالثبات، فإن الصادق منصور ومصون عند ربه.',
    voweled:
      'يَا طَالِبَ الْعِلْمِ، اُدْرُسْ بِجِدٍّ وَاكْتُبِ الْفَائِدَةَ، وَرُدَّ الْأَمَانَةَ، وَقُلِ الْحَقَّ، وَادْعُ اللَّهَ بِالثَّبَاتِ، فَإِنَّ الصَّادِقَ مَنْصُوْرٌ وَمَصُوْنٌ عِنْدَ رَبِّهِ.',
    artiId:
      'Wahai penuntut ilmu, belajarlah dengan sungguh-sungguh, tulislah faedah, kembalikan amanah, katakan kebenaran, dan berdoalah kepada Allah memohon keteguhan, karena orang jujur tertolong dan terjaga di sisi Rabb-nya.',
    highlights: [
      { word: 'اُدْرُسْ / اُكْتُبْ', shighat: "Fi'il Amr", bina: 'Shahih' },
      { word: 'رُدَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'قُلْ', shighat: "Fi'il Amr", bina: 'Ajwaf Wawi' },
      { word: 'اُدْعُ', shighat: "Fi'il Amr", bina: 'Naqish Wawi' },
      { word: 'مَنْصُوْرٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
      { word: 'مَصُوْنٌ', shighat: "Isim Maf'ul", bina: 'Ajwaf Wawi' },
    ],
  },
];

export interface KoreksiTashrifError {
  shighatLabel: string;
  wrongWord: string;
  correctWord: string;
  reasonId: string;
}

export interface KoreksiTashrifItem {
  id: string;
  binaId: Reguler2BinaId;
  label: string;
  binaLabel: string;
  spokenSentence: string;
  spokenLatin: string;
  correctSentence: string;
  artiId: string;
  errors: KoreksiTashrifError[];
  replySeconds: number;
}

export const REGULER2_BAB1_KOREKSI_TASHRIF: KoreksiTashrifItem[] = [
  // --- FI'IL SHAHIH (5 Kalimat Sehari-hari) ---
  {
    id: 'kt-shahih-1',
    binaId: 'shahih',
    label: "Shahih 1 · Di Kelas (كَتَبَ)",
    binaLabel: 'صحيح (Hal. 12–13)',
    spokenSentence: 'يَا أَخِي، اُكْتُوْبِ الدَّرْسَ فِي الدَّفْتَرِ، فَالدَّرْسُ مَكْتِيْبٌ بِوُضُوحٍ.',
    spokenLatin: 'Yā akhī, uktūbid-darsa fid-daftari, fad-darsu maktībun biwuḍūḥ.',
    correctSentence: 'يَا أَخِي، اُكْتُبِ الدَّرْسَ فِي الدَّفْتَرِ، فَالدَّرْسُ مَكْتُوْبٌ بِوُضُوحٍ.',
    artiId: 'Wahai saudaraku, tulislah pelajaran di buku catatan, karena pelajaran itu tertulis dengan jelas.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُكْتُوْبِ',
        correctWord: 'اُكْتُبِ',
        reasonId: "Fi'il Amr Bab 1 mengikuti pola اُفْعُلْ (اُكْتُبْ) dengan hamzah washal, tanpa dipanjangkan dengan huruf wawu.",
      },
      {
        shighatLabel: "Isim Maf'ul",
        wrongWord: 'مَكْتِيْبٌ',
        correctWord: 'مَكْتُوْبٌ',
        reasonId: "Isim Maf'ul mengikuti wazan مَفْعُوْلٌ dengan huruf wawu, bukan ya'.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-shahih-2',
    binaId: 'shahih',
    label: "Shahih 2 · Menolong Teman (نَصَرَ)",
    binaLabel: 'صحيح (Hal. 12–13)',
    spokenSentence: 'الْمُسْلِمُ نَصِيْرٌ لِأَخِيهِ عِنْدَ الشِّدَّةِ، وَالْحَقُّ مَنْصِيْرٌ دَائِمًا.',
    spokenLatin: 'Al-muslimu nashīrun li-akhīhi ‘indasy-syiddati, wal-ḥaqqu manshīrun dā-iman.',
    correctSentence: 'الْمُسْلِمُ نَاصِرٌ لِأَخِيهِ عِنْدَ الشِّدَّةِ، وَالْحَقُّ مَنْصُوْرٌ دَائِمًا.',
    artiId: 'Seorang muslim adalah penolong saudaranya saat kesulitan, dan kebenaran senantiasa tertolong.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'نَصِيْرٌ',
        correctWord: 'نَاصِرٌ',
        reasonId: "Isim Fa'il Tashrif Istilahi mengikuti wazan فَاعِلٌ (نَاصِرٌ), bukan فَعِيْلٌ.",
      },
      {
        shighatLabel: "Isim Maf'ul",
        wrongWord: 'مَنْصِيْرٌ',
        correctWord: 'مَنْصُوْرٌ',
        reasonId: "Isim Maf'ul mengikuti wazan مَفْعُوْلٌ (مَنْصُوْرٌ).",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-shahih-3',
    binaId: 'shahih',
    label: "Shahih 3 · Belajar di Rumah (دَخَلَ & دَرَسَ)",
    binaLabel: 'صحيح (Variasi Kitab)',
    spokenSentence: 'الطَّالِبُ دُخُوْلٌ إِلَى الْفَصْلِ صَبَاحًا، وَالْكِتَابُ مَدْرِيْسٌ بِجِدٍّ.',
    spokenLatin: 'Ath-ṭālibu dukhūlun ilal-fashli shabāḥan, wal-kitābu madrīsun bijiddin.',
    correctSentence: 'الطَّالِبُ دَاخِلٌ إِلَى الْفَصْلِ صَبَاحًا، وَالْكِتَابُ مَدْرُوْسٌ بِجِدٍّ.',
    artiId: 'Santri itu masuk ke kelas setiap pagi, dan kitab itu dipelajari dengan sungguh-sungguh.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'دُخُوْلٌ',
        correctWord: 'دَاخِلٌ',
        reasonId: "Isim Fa'il (pelaku) dari دَخَلَ mengikuti wazan فَاعِلٌ (دَاخِلٌ), bukan masdar دُخُوْلٌ.",
      },
      {
        shighatLabel: "Isim Maf'ul",
        wrongWord: 'مَدْرِيْسٌ',
        correctWord: 'مَدْرُوْسٌ',
        reasonId: "Isim Maf'ul mengikuti wazan مَفْعُوْلٌ dengan huruf wawu (مَدْرُوْسٌ).",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-shahih-4',
    binaId: 'shahih',
    label: 'Shahih 4 · Rezeki & Syukur (رَزَقَ)',
    binaLabel: 'صحيح (Variasi Kitab)',
    spokenSentence: 'اللَّهُ رَزِيْقٌ لِعِبَادِهِ كُلَّ يَوْمٍ، وَكُلُّ إِنْسَانٍ مَرْزِيْقٌ بِفَضْلِ اللَّهِ.',
    spokenLatin: 'Allāhu razīqun li‘ibādihi kulla yaumin, wa kullu insānin marzīqun bifaḍlillāh.',
    correctSentence: 'اللَّهُ رَازِقٌ لِعِبَادِهِ كُلَّ يَوْمٍ، وَكُلُّ إِنْسَانٍ مَرْزُوْقٌ بِفَضْلِ اللَّهِ.',
    artiId: 'Allah adalah Pemberi rezeki bagi hamba-hamba-Nya setiap hari, dan setiap manusia diberi rezeki dengan karunia Allah.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'رَزِيْقٌ',
        correctWord: 'رَازِقٌ',
        reasonId: "Isim Fa'il mengikuti wazan فَاعِلٌ (رَازِقٌ), bukan فَعِيْلٌ.",
      },
      {
        shighatLabel: "Isim Maf'ul",
        wrongWord: 'مَرْزِيْقٌ',
        correctWord: 'مَرْزُوْقٌ',
        reasonId: "Wazan Isim Maf'ul adalah مَفْعُوْلٌ dengan huruf wawu (bukan ya').",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-shahih-5',
    binaId: 'shahih',
    label: 'Shahih 5 · Masuk Masjid (دَخَلَ & كَتَبَ)',
    binaLabel: 'صحيح (Variasi Kitab)',
    spokenSentence: 'يَا أَخِي، اُدْخُوْلِ الْمَسْجِدَ بِسَكِينَةٍ، فَخَيْرُكَ مَكْتِيْبٌ عِنْدَ اللَّهِ.',
    spokenLatin: 'Yā akhī, udkhūlil-masjida bisakīnatin, fa khairuka maktībun ‘indallāh.',
    correctSentence: 'يَا أَخِي، اُدْخُلِ الْمَسْجِدَ بِسَكِينَةٍ، فَخَيْرُكَ مَكْتُوْبٌ عِنْدَ اللَّهِ.',
    artiId: 'Wahai saudaraku, masuklah ke masjid dengan tenang, karena kebaikanmu tercatat di sisi Allah.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُدْخُوْلِ',
        correctWord: 'اُدْخُلِ',
        reasonId: "Fi'il Amr Bab 1 mengikuti pola اُفْعُلْ (اُدْخُلْ) dengan hamzah washal, tanpa huruf mad wawu.",
      },
      {
        shighatLabel: "Isim Maf'ul",
        wrongWord: 'مَكْتِيْبٌ',
        correctWord: 'مَكْتُوْبٌ',
        reasonId: "Isim Maf'ul mengikuti wazan مَفْعُوْلٌ (مَكْتُوْبٌ).",
      },
    ],
    replySeconds: 15,
  },

  // --- FI'IL MUDHA'AF (5 Kalimat Sehari-hari) ---
  {
    id: 'kt-mudhaaf-1',
    binaId: 'mudhaaf',
    label: "Mudha'af 1 · Membantu Sesama (مَدَّ)",
    binaLabel: 'مضاعف (Hal. 12–13)',
    spokenSentence: 'الْغَنِيُّ يَمْدُدُ يَدَهُ لِلْفَقِيرِ، وَهُوَ مَادِدٌ يَدَهُ بِالْخَيْرِ.',
    spokenLatin: 'Al-ghaniyyu yamdudu yadahu lil-faqīri, wa huwa mādidun yadahu bil-khair.',
    correctSentence: 'الْغَنِيُّ يَمُدُّ يَدَهُ لِلْفَقِيرِ، وَهُوَ مَادٌّ يَدَهُ بِالْخَيْرِ.',
    artiId: 'Orang kaya itu mengulurkan tangannya kepada fakir, dan ia mengulurkan tangan dalam kebaikan.',
    errors: [
      {
        shighatLabel: "Fi'il Mudhari'",
        wrongWord: 'يَمْدُدُ',
        correctWord: 'يَمُدُّ',
        reasonId: "Wajib idgham pada fi'il mudha'af sesuai Kitab Hal. 12.",
      },
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'مَادِدٌ',
        correctWord: 'مَادٌّ',
        reasonId: "Dua huruf dal sejenis wajib diidghamkan menjadi bertasydid.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-mudhaaf-2',
    binaId: 'mudhaaf',
    label: "Mudha'af 2 · Menjawab Salam (رَدَّ)",
    binaLabel: 'مضاعف (Variasi Kitab)',
    spokenSentence: 'إِذَا سَلَّمَ عَلَيْكَ صَدِيقُكَ، اُرْدُدِ السَّلَامَ بِابْتِسَامَةٍ جَمِيلَةٍ.',
    spokenLatin: 'Idzā sallama ‘alaika shadīquka, urdudis-salāma bibtisāmatin jamīlah.',
    correctSentence: 'إِذَا سَلَّمَ عَلَيْكَ صَدِيقُكَ، رُدَّ السَّلَامَ بِابْتِسَامَةٍ جَمِيلَةٍ.',
    artiId: 'Apabila temanmu mengucapkan salam kepadamu, jawablah salamnya dengan senyuman yang indah.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُرْدُدِ',
        correctWord: 'رُدَّ',
        reasonId: "Fi'il Amr mudha'af Bab 1 mengikuti pola مُدَّ dengan idgham (Kitab Hal. 13).",
      },
    ],
    replySeconds: 13,
  },
  {
    id: 'kt-mudhaaf-3',
    binaId: 'mudhaaf',
    label: "Mudha'af 3 · Menunjukkan Jalan (دَلَّ)",
    binaLabel: 'مضاعف (Variasi Kitab)',
    spokenSentence: 'يَا أَخِي، اُدْلُلِ الضَّيْفَ عَلَى الْمَسْجِدِ، فَالْمُؤْمِنُ دَالِلٌ عَلَى الْخَيْرِ.',
    spokenLatin: 'Yā akhī, udluliḍ-ḍaifa ‘alal-masjidi, fal-mu-minu dālilun ‘alal-khair.',
    correctSentence: 'يَا أَخِي، دُلَّ الضَّيْفَ عَلَى الْمَسْجِدِ، فَالْمُؤْمِنُ دَالٌّ عَلَى الْخَيْرِ.',
    artiId: 'Wahai saudaraku, tunjukkanlah tamu itu jalan ke masjid, karena seorang mukmin adalah penunjuk kepada kebaikan.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُدْلُلِ',
        correctWord: 'دُلَّ',
        reasonId: "Fi'il Amr mudha'af Bab 1 mengikuti pola مُدَّ dengan idgham (Kitab Hal. 13).",
      },
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'دَالِلٌ',
        correctWord: 'دَالٌّ',
        reasonId: "Isim Fa'il mudha'af wajib idgham seperti مَادٌّ.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-mudhaaf-4',
    binaId: 'mudhaaf',
    label: "Mudha'af 4 · Mengetuk Pintu (دَقَّ)",
    binaLabel: 'مضاعف (Variasi Kitab)',
    spokenSentence: 'قَبْلَ الدُّخُولِ، اُدْقُقِ الْبَابَ بِرِفْقٍ وَلَا تَدْقُقْ بِقُوَّةٍ.',
    spokenLatin: 'Qablad-dukhūli, udquqil-bāba birifqin wa lā tadquq biquwwah.',
    correctSentence: 'قَبْلَ الدُّخُولِ، دُقَّ الْبَابَ بِرِفْقٍ وَلَا تَدُقَّ بِقُوَّةٍ.',
    artiId: 'Sebelum masuk, ketuklah pintu dengan lembut dan jangan mengetuk dengan keras.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُدْقُقِ',
        correctWord: 'دُقَّ',
        reasonId: "Fi'il Amr mudha'af Bab 1 mengikuti pola مُدَّ dengan idgham (Kitab Hal. 13).",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَدْقُقْ',
        correctWord: 'تَدُقَّ',
        reasonId: "Dalam tabel Tashrif Istilahi Bab 1 (Kitab Hal. 13), Fi'il Nahyi mudha'af memakai bentuk idgham standar لَا تَمُدَّ (meski fakkul idgham secara lanjutan ja'iz).",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-mudhaaf-5',
    binaId: 'mudhaaf',
    label: "Mudha'af 5 · Lewat Sekolah (مَرَّ & خَطَّ)",
    binaLabel: 'مضاعف (Variasi Kitab)',
    spokenSentence: 'الطَّالِبُ يَمْرُرُ أَمَامَ الْمَدْرَسَةِ كُلَّ صَبَاحٍ، وَهُوَ يَخْطُطُ دَرْسَهُ فِي الدَّفْتَرِ.',
    spokenLatin: 'Aṭ-ṭālibu yamruru amāmal-madrasati kulla shabāḥin, wa huwa yakhṭuṭu darsahu fid-daftar.',
    correctSentence: 'الطَّالِبُ يَمُرُّ أَمَامَ الْمَدْرَسَةِ كُلَّ صَبَاحٍ، وَهُوَ يَخُطُّ دَرْسَهُ فِي الدَّفْتَرِ.',
    artiId: 'Santri itu lewat di depan sekolah setiap pagi, dan ia mencatat pelajarannya di buku tulis.',
    errors: [
      {
        shighatLabel: "Fi'il Mudhari'",
        wrongWord: 'يَمْرُرُ',
        correctWord: 'يَمُرُّ',
        reasonId: "Fi'il Mudhari' mudha'af wajib idgham mengikuti pola يَمُدُّ.",
      },
      {
        shighatLabel: "Fi'il Mudhari'",
        wrongWord: 'يَخْطُطُ',
        correctWord: 'يَخُطُّ',
        reasonId: "Fi'il Mudhari' mudha'af wajib idgham mengikuti pola يَمُدُّ.",
      },
    ],
    replySeconds: 15,
  },

  // --- AJWAF WAWI (5 Kalimat Sehari-hari) ---
  {
    id: 'kt-ajwaf-1',
    binaId: 'ajwaf_wawi',
    label: "Ajwaf Wawi 1 · Menjaga Rahasia (صَانَ)",
    binaLabel: 'أجوف واوي (Hal. 12–13)',
    spokenSentence: 'الصَّدِيقُ الْأَمِينُ يَصِيْنُ سِرَّ أَخِيهِ، فَهُوَ صَاوِنٌ لِلْأَمَانَةِ.',
    spokenLatin: 'Ash-shadīqul-amīnu yashīnu sirra akhīhi, fa huwa shāwinun lil-amānah.',
    correctSentence: 'الصَّدِيقُ الْأَمِينُ يَصُوْنُ سِرَّ أَخِيهِ، فَهُوَ صَائِنٌ لِلْأَمَانَةِ.',
    artiId: 'Teman yang amanah menjaga rahasia saudaranya, maka ia adalah penjaga amanah.',
    errors: [
      {
        shighatLabel: "Fi'il Mudhari'",
        wrongWord: 'يَصِيْنُ',
        correctWord: 'يَصُوْنُ',
        reasonId: "صَانَ adalah Ajwaf Wawi Bab 1, mudhari'-nya memakai wawu (يَصُوْنُ), bukan ya'.",
      },
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'صَاوِنٌ',
        correctWord: 'صَائِنٌ',
        reasonId: "Huruf wawu setelah alif isim fa'il diubah menjadi hamzah.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-ajwaf-2',
    binaId: 'ajwaf_wawi',
    label: "Ajwaf Wawi 2 · Berkata Jujur (قَالَ)",
    binaLabel: 'أجوف واوي (Variasi Kitab)',
    spokenSentence: 'يَا بُنَيَّ، قُوْلِ الصِّدْقَ دَائِمًا وَلَا تَقُوْلِ الْكَذِبَ أَبَدًا.',
    spokenLatin: 'Yā bunayya, qūlish-shidqa dā-iman wa lā taqūlil-kadziba abadan.',
    correctSentence: 'يَا بُنَيَّ، قُلِ الصِّدْقَ دَائِمًا وَلَا تَقُلِ الْكَذِبَ أَبَدًا.',
    artiId: 'Wahai anakku, katakanlah kejujuran selalu dan jangan pernah katakan dusta.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'قُوْلِ',
        correctWord: 'قُلِ',
        reasonId: "Huruf wawu gugur karena bertemu dua sukun (قُلْ).",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَقُوْلِ',
        correctWord: 'تَقُلِ',
        reasonId: "Huruf wawu gugur saat majzum (لَا تَقُلْ).",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-ajwaf-3',
    binaId: 'ajwaf_wawi',
    label: "Ajwaf Wawi 3 · Mengunjungi Guru (زَارَ)",
    binaLabel: 'أجوف واوي (Variasi Kitab)',
    spokenSentence: 'أَحْمَدُ زَاوِرٌ لِأُسْتَاذِهِ الْيَوْمَ، يَا أَخِي زُوْرْ أَقَارِبَكَ فِي الْعُطْلَةِ.',
    spokenLatin: 'Aḥmadu zāwirun li-ustādzihil-yauma, yā akhī zūr aqāribaka fil-‘uṭlah.',
    correctSentence: 'أَحْمَدُ زَائِرٌ لِأُسْتَاذِهِ الْيَوْمَ، يَا أَخِي زُرْ أَقَارِبَكَ فِي الْعُطْلَةِ.',
    artiId: 'Ahmad sedang mengunjungi ustadznya hari ini; wahai saudaraku, kunjungilah kerabatmu saat liburan.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'زَاوِرٌ',
        correctWord: 'زَائِرٌ',
        reasonId: "Huruf wawu diubah menjadi hamzah mengikuti pola صَائِنٌ.",
      },
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'زُوْرْ',
        correctWord: 'زُرْ',
        reasonId: "Huruf wawu gugur karena bertemu dua sukun mengikuti pola صُنْ.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-ajwaf-4',
    binaId: 'ajwaf_wawi',
    label: 'Ajwaf Wawi 4 · Berpuasa Ramadhan (صَامَ)',
    binaLabel: 'أجوف واوي (Variasi Kitab)',
    spokenSentence: 'الْمُسْلِمُ يَصِيْمُ فِي شَهْرِ رَمَضَانَ، فَهُوَ صَاوِمٌ لِوَجْهِ اللَّهِ.',
    spokenLatin: 'Al-muslimu yashīmu fī syahri ramaḍāna, fa huwa shāwimun liwajhillāh.',
    correctSentence: 'الْمُسْلِمُ يَصُوْمُ فِي شَهْرِ رَمَضَانَ، فَهُوَ صَائِمٌ لِوَجْهِ اللَّهِ.',
    artiId: 'Seorang muslim berpuasa di bulan Ramadhan, maka ia adalah orang yang berpuasa karena Allah.',
    errors: [
      {
        shighatLabel: "Fi'il Mudhari'",
        wrongWord: 'يَصِيْمُ',
        correctWord: 'يَصُوْمُ',
        reasonId: "صَامَ adalah Ajwaf Wawi Bab 1, mudhari'-nya memakai wawu (يَصُوْمُ), bukan ya'.",
      },
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'صَاوِمٌ',
        correctWord: 'صَائِمٌ',
        reasonId: "Huruf wawu diubah menjadi hamzah mengikuti pola صَائِنٌ.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-ajwaf-5',
    binaId: 'ajwaf_wawi',
    label: 'Ajwaf Wawi 5 · Bertaubat & Kembali (تَابَ & عَادَ)',
    binaLabel: 'أجوف واوي (Variasi Kitab)',
    spokenSentence: 'يَا أَخِي، تُوْبْ إِلَى اللَّهِ وَلَا تَعُوْدْ إِلَى الْخَطَأِ مَرَّةً أُخْرَى.',
    spokenLatin: 'Yā akhī, tūb ilallāhi wa lā ta‘ūd ilal-khaṭa-i marratan ukhrā.',
    correctSentence: 'يَا أَخِي، تُبْ إِلَى اللَّهِ وَلَا تَعُدْ إِلَى الْخَطَأِ مَرَّةً أُخْرَى.',
    artiId: 'Wahai saudaraku, bertaubatlah kepada Allah dan jangan kembali kepada kesalahan sekali lagi.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'تُوْبْ',
        correctWord: 'تُبْ',
        reasonId: "Huruf wawu gugur karena bertemu dua sukun mengikuti pola صُنْ.",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَعُوْدْ',
        correctWord: 'تَعُدْ',
        reasonId: "Huruf wawu gugur saat majzum mengikuti pola لَا تَصُنْ.",
      },
    ],
    replySeconds: 15,
  },

  // --- NAQISH WAWI (5 Kalimat Sehari-hari) ---
  {
    id: 'kt-naqish-1',
    binaId: 'naqish_wawi',
    label: "Naqish Wawi 1 · Berdoa Setelah Shalat (دَعَا)",
    binaLabel: 'ناقص واوي (Hal. 12–13)',
    spokenSentence: 'يَا أَخِي، اُدْعُوْ رَبَّكَ بَعْدَ الصَّلَاةِ، فَالْمُسْلِمُ دَاعِوٌ إِلَى الْخَيْرِ.',
    spokenLatin: 'Yā akhī, ud‘ū rabbaka ba‘dash-shalāti, fal-muslimu dā‘iwun ilal-khair.',
    correctSentence: 'يَا أَخِي، اُدْعُ رَبَّكَ بَعْدَ الصَّلَاةِ، فَالْمُسْلِمُ دَاعٍ إِلَى الْخَيْرِ.',
    artiId: 'Wahai saudaraku, berdoalah kepada Rabb-mu setelah shalat, karena seorang muslim adalah penyeru kepada kebaikan.',
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُدْعُوْ',
        correctWord: 'اُدْعُ',
        reasonId: "Fi'il Amr naqish memakai hamzah washal dan mabni dengan membuang huruf illat wawu.",
      },
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'دَاعِوٌ',
        correctWord: 'دَاعٍ',
        reasonId: "Isim manqush: huruf illat di akhir digugurkan dengan tanwin kasrah seperti غَازٍ.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-naqish-2',
    binaId: 'naqish_wawi',
    label: "Naqish Wawi 2 · Membaca Al-Qur'an Pagi (تَلَا)",
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    spokenSentence: 'اُتْلُوْ الْقُرْآنَ كُلَّ صَبَاحٍ وَلَا تَتْلُوْ بِسُرْعَةٍ شَدِيدَةٍ.',
    spokenLatin: 'Utlūl-Qur-āna kulla shabāḥin wa lā tatlū bisur‘atin syadīdah.',
    correctSentence: 'اُتْلُ الْقُرْآنَ كُلَّ صَبَاحٍ وَلَا تَتْلُ بِسُرْعَةٍ شَدِيدَةٍ.',
    artiId: "Bacalah Al-Qur'an setiap pagi dan jangan membacanya dengan terlalu tergesa-gesa.",
    errors: [
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُتْلُوْ',
        correctWord: 'اُتْلُ',
        reasonId: "Fi'il Amr naqish memakai hamzah washal dan mabni dengan membuang huruf illat wawu.",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَتْلُوْ',
        correctWord: 'تَتْلُ',
        reasonId: "Fi'il Nahyi majzum dengan membuang huruf illat wawu di akhir.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-naqish-3',
    binaId: 'naqish_wawi',
    label: "Naqish Wawi 3 · Berharap kepada Allah (رَجَا)",
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    spokenSentence: 'الْعَبْدُ رَاجِوٌ رَحْمَةَ اللَّهِ، فَلَا تَرْجُوْ غَيْرَ اللَّهِ فِي حَيَاتِكَ.',
    spokenLatin: 'Al-‘abdu rājiwun raḥmatallāhi, falā tarjū ghairallāhi fī ḥayātik.',
    correctSentence: 'الْعَبْدُ رَاجٍ رَحْمَةَ اللَّهِ، فَلَا تَرْجُ غَيْرَ اللَّهِ فِي حَيَاتِكَ.',
    artiId: 'Seorang hamba mengharap rahmat Allah, maka janganlah berharap kepada selain Allah dalam hidupmu.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'رَاجِوٌ',
        correctWord: 'رَاجٍ',
        reasonId: "Isim manqush mengikuti pola غَازٍ (tanwin kasrah di akhir).",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَرْجُوْ',
        correctWord: 'تَرْجُ',
        reasonId: "Fi'il Nahyi naqish majzum dengan membuang huruf illat wawu.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-naqish-4',
    binaId: 'naqish_wawi',
    label: 'Naqish Wawi 4 · Selamat dari Kerugian (نَجَا)',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    spokenSentence: 'الصَّادِقُ نَاجِوٌ مِنَ الْخَسَارَةِ، يَا بُنَيَّ اُنْجُوْ بِنَفْسِكَ بِالصِّدْقِ.',
    spokenLatin: 'Ash-shādiqu nājiwun minal-khasārati, yā bunayya unjū binafsika bish-shidq.',
    correctSentence: 'الصَّادِقُ نَاجٍ مِنَ الْخَسَارَةِ، يَا بُنَيَّ اُنْجُ بِنَفْسِكَ بِالصِّدْقِ.',
    artiId: 'Orang jujur selamat dari kerugian; wahai anakku, selamatkanlah dirimu dengan kejujuran.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'نَاجِوٌ',
        correctWord: 'نَاجٍ',
        reasonId: "Isim manqush mengikuti pola غَازٍ (tanwin kasrah di akhir).",
      },
      {
        shighatLabel: "Fi'il Amr",
        wrongWord: 'اُنْجُوْ',
        correctWord: 'اُنْجُ',
        reasonId: "Fi'il Amr naqish memakai hamzah washal dan mabni dengan membuang huruf illat wawu.",
      },
    ],
    replySeconds: 15,
  },
  {
    id: 'kt-naqish-5',
    binaId: 'naqish_wawi',
    label: 'Naqish Wawi 5 · Akhlak Mulia (عَلَا & غَزَا)',
    binaLabel: 'ناقص واوي (Variasi Kitab)',
    spokenSentence: 'خُلُقُ الْمُؤْمِنِ عَالِوٌ بَيْنَ النَّاسِ، فَلَا تَغْزُوْ أَخَاكَ بِالظُّلْمِ.',
    spokenLatin: 'Khuluqul-mu-mini ‘āliwun bainan-nāsi, falā taghzū akhāka biẓ-ẓulm.',
    correctSentence: 'خُلُقُ الْمُؤْمِنِ عَالٍ بَيْنَ النَّاسِ، فَلَا تَغْزُ أَخَاكَ بِالظُّلْمِ.',
    artiId: 'Akhlak seorang mukmin itu tinggi di tengah manusia, maka janganlah engkau menyerang saudaramu dengan kezaliman.',
    errors: [
      {
        shighatLabel: "Isim Fa'il",
        wrongWord: 'عَالِوٌ',
        correctWord: 'عَالٍ',
        reasonId: "Isim manqush mengikuti pola غَازٍ (tanwin kasrah di akhir).",
      },
      {
        shighatLabel: "Fi'il Nahyi",
        wrongWord: 'تَغْزُوْ',
        correctWord: 'تَغْزُ',
        reasonId: "Fi'il Nahyi naqish majzum dengan membuang huruf illat wawu.",
      },
    ],
    replySeconds: 15,
  },
];

// =============================================================================
// BANK LENGKAP & PENGACAK PER SESI (TIAP SANTRI MENDAPAT SOAL BERBEDA)
// =============================================================================
const LISAN_ALL_BINA_LIST: Reguler2BinaId[] = ['shahih', 'mudhaaf', 'ajwaf_wawi', 'naqish_wawi'];

function shuffleLisanArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LISAN_RECENT_KEY = 'kias_r2_lisan_recent_v1';
const lisanRecentMemory: Record<string, string[]> = {};

function loadLisanRecent(bucket: string): string[] {
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(LISAN_RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, string[]>;
        if (Array.isArray(parsed[bucket])) return parsed[bucket];
      }
    } catch {
      // ignore storage errors
    }
  }
  return lisanRecentMemory[bucket] ?? [];
}

function saveLisanRecent(bucket: string, ids: string[], maxKeep: number): void {
  const trimmed = ids.slice(-Math.max(maxKeep, 1));
  lisanRecentMemory[bucket] = trimmed;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(LISAN_RECENT_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      parsed[bucket] = trimmed;
      window.sessionStorage.setItem(LISAN_RECENT_KEY, JSON.stringify(parsed));
    } catch {
      // ignore storage errors
    }
  }
}

interface SampleLisanOptions<T> {
  bucket: string;
  isPriority?: (item: T) => boolean;
  dedupeKey?: (item: T) => string;
}

function sampleBalancedLisan<T extends { id: string; binaId: Reguler2BinaId }>(
  pool: readonly T[],
  filter: Reguler2BinaId | 'all',
  count = 5,
  options?: SampleLisanOptions<T>
): T[] {
  const bucket = options?.bucket ?? `lisan:${filter}`;
  const isPriority = options?.isPriority;
  const dedupeKey = options?.dedupeKey;
  const recent = loadLisanRecent(bucket);
  const recentSet = new Set(recent);
  const lastSessionSet = new Set(recent.slice(-count));

  const targetPool = filter === 'all' ? pool : pool.filter((item) => item.binaId === filter);
  if (targetPool.length <= count) {
    return shuffleLisanArray(targetPool);
  }

  const ordered = [
    ...shuffleLisanArray(targetPool.filter((item) => !recentSet.has(item.id))),
    ...shuffleLisanArray(
      targetPool.filter((item) => recentSet.has(item.id) && !lastSessionSet.has(item.id))
    ),
    ...shuffleLisanArray(targetPool.filter((item) => lastSessionSet.has(item.id))),
  ];

  const picked: T[] = [];
  const usedIds = new Set<string>();
  const usedKeys = new Set<string>();

  const tryPick = (item: T | undefined, enforceUniqueKey: boolean): boolean => {
    if (!item || picked.length >= count || usedIds.has(item.id)) return false;
    const dk = dedupeKey ? dedupeKey(item) : '';
    if (enforceUniqueKey && dk && usedKeys.has(dk)) return false;
    picked.push(item);
    usedIds.add(item.id);
    if (dk) usedKeys.add(dk);
    return true;
  };

  if (filter === 'all') {
    for (const bina of shuffleLisanArray(LISAN_ALL_BINA_LIST)) {
      const candidate = ordered.find(
        (item) => item.binaId === bina && !usedIds.has(item.id) && (!dedupeKey || !usedKeys.has(dedupeKey(item)))
      );
      tryPick(candidate, true);
    }
  }

  if (isPriority && !picked.some(isPriority) && picked.length < count) {
    const prio = ordered.find(
      (item) => isPriority(item) && !usedIds.has(item.id) && (!dedupeKey || !usedKeys.has(dedupeKey(item)))
    );
    tryPick(prio, true);
  }

  for (const item of ordered) {
    if (picked.length >= count) break;
    tryPick(item, true);
  }

  // Fallback jika dedupeKey terlalu ketat untuk melengkapi count
  for (const item of ordered) {
    if (picked.length >= count) break;
    tryPick(item, false);
  }

  const unseenCount = targetPool.filter((item) => !recentSet.has(item.id)).length;
  const nextRecent =
    unseenCount < count
      ? picked.map((item) => item.id)
      : [...recent, ...picked.map((item) => item.id)];
  saveLisanRecent(bucket, nextRecent, Math.max(targetPool.length - 1, count));

  return shuffleLisanArray(picked);
}

export const ALL_REGULER2_BAB1_FLASHCARDS: FlashcardItem[] = [
  ...FLASHCARDS_BY_BINA.shahih,
  ...EXTRA_FLASHCARDS_BY_BINA.shahih,
  ...FLASHCARDS_BY_BINA.mudhaaf,
  ...EXTRA_FLASHCARDS_BY_BINA.mudhaaf,
  ...FLASHCARDS_BY_BINA.ajwaf_wawi,
  ...EXTRA_FLASHCARDS_BY_BINA.ajwaf_wawi,
  ...FLASHCARDS_BY_BINA.naqish_wawi,
  ...EXTRA_FLASHCARDS_BY_BINA.naqish_wawi,
];

export const ALL_REGULER2_BAB1_SAMBUNG_SUARA: SambungSuaraItem[] = [
  ...REGULER2_BAB1_SAMBUNG_SUARA,
  ...EXTRA_SAMBUNG_SUARA_ITEMS,
];

export const ALL_REGULER2_BAB1_KOREKSI_TASHRIF: KoreksiTashrifItem[] = [
  ...REGULER2_BAB1_KOREKSI_TASHRIF,
  ...EXTRA_KOREKSI_TASHRIF_ITEMS,
];

export function sampleFlashcardsForFilter(
  filter: Reguler2BinaId | 'all',
  count = 5
): FlashcardItem[] {
  return sampleBalancedLisan(ALL_REGULER2_BAB1_FLASHCARDS, filter, count, {
    bucket: `fc:${filter}`,
    isPriority: (item) => /alat|zaman|makan/i.test(item.shighatLabelId),
    dedupeKey: (item) => item.promptAr,
  });
}

// Titik jeda antar-kata (detik) pada MP3 Sambung Suara: [akhir Madhi, akhir Mudhari', akhir Mashdar]
const SAMBUNG_CUT_POINTS: Record<string, readonly [number, number, number]> = {
  'ajwaf-ada': [0.95, 2.92, 4.73],
  'ajwaf-dama': [0.91, 2.8, 4.64],
  'ajwaf-dara': [0.96, 2.66, 4.36],
  'ajwaf-jaza': [1.11, 3.11, 5.01],
  'ajwaf-qala': [0.83, 2.79, 4.55],
  'ajwaf-shama': [0.86, 2.55, 4.13],
  'ajwaf-shana': [0.94, 2.72, 4.67],
  'ajwaf-taba': [0.77, 2.45, 4.06],
  'ajwaf-zara': [0.91, 2.88, 4.75],
  'mudhaaf-dalla': [0.94, 2.88, 4.78],
  'mudhaaf-daqqa': [0.83, 2.67, 4.45],
  'mudhaaf-dzamma': [0.88, 2.77, 4.54],
  'mudhaaf-jarra': [0.91, 2.7, 4.41],
  'mudhaaf-khaththa': [0.78, 2.39, 3.88],
  'mudhaaf-madda': [0.98, 2.95, 4.85],
  'mudhaaf-marra': [0.88, 2.69, 4.52],
  'mudhaaf-radda': [0.82, 2.89, 4.91],
  'mudhaaf-tabba': [0.71, 2.55, 4.26],
  'naqish-ala': [0.84, 2.59, 4.38],
  'naqish-bada': [0.9, 2.38, 4.14],
  'naqish-daa': [0.98, 2.65, 4.38],
  'naqish-ghaza': [0.81, 2.53, 4.22],
  'naqish-naja': [0.96, 2.64, 4.36],
  'naqish-raja': [1.06, 2.82, 4.57],
  'naqish-tala': [0.7, 2.46, 4.38],
  'shahih-dakhala': [0.92, 2.72, 4.68],
  'shahih-darasa': [0.92, 2.78, 4.43],
  'shahih-kanasa': [0.86, 2.8, 4.71],
  'shahih-kataba': [0.74, 2.6, 4.29],
  'shahih-kharaja': [0.95, 2.88, 4.68],
  'shahih-nashara': [0.85, 2.75, 4.4],
  'shahih-qatala': [0.79, 2.58, 4.26],
  'shahih-raqada': [0.83, 2.53, 4.4],
  'shahih-razaqa': [0.94, 2.91, 4.69],
  'shahih-satara': [0.89, 2.72, 4.59],
};

function buildVariedSambungCutCounts(count: number): number[] {
  const counts: number[] = [];
  const base = [1, 2, 3, 4];
  for (let i = 0; i < count; i++) {
    if (i < base.length) {
      counts.push(base[i]);
    } else if (i === base.length) {
      // Soal ke-5 acak berhenti di Mudhari' (2) atau Mashdar (3) agar variasi lebih terasa
      counts.push(Math.random() < 0.5 ? 2 : 3);
    } else {
      counts.push(base[i % base.length]);
    }
  }
  for (let i = counts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [counts[i], counts[j]] = [counts[j], counts[i]];
  }
  return counts;
}

export function sampleSambungForFilter(
  filter: Reguler2BinaId | 'all',
  count = 5
): SambungSuaraItem[] {
  const picked = sampleBalancedLisan(ALL_REGULER2_BAB1_SAMBUNG_SUARA, filter, count, {
    bucket: `ss:${filter}`,
  });
  const cutPlan = buildVariedSambungCutCounts(picked.length);
  return picked.map((item, idx) => {
    const cutPoints = SAMBUNG_CUT_POINTS[item.id];
    const targetCount = cutPlan[idx] ?? item.promptItems.length;
    const effectiveCount =
      cutPoints && targetCount >= 1 && targetCount < 4 ? targetCount : item.promptItems.length;
    const fullChain = [...item.promptItems, ...item.expectedReply];
    const latinParts = item.promptLatin.split(' · ');
    return {
      ...item,
      promptItems: fullChain.slice(0, effectiveCount),
      promptLatin:
        latinParts.length >= effectiveCount
          ? latinParts.slice(0, effectiveCount).join(' · ')
          : item.promptLatin,
      expectedReply: fullChain.slice(effectiveCount),
      replySeconds: item.replySeconds + Math.max(0, 4 - effectiveCount) * 2,
      promptCutSec: effectiveCount < 4 && cutPoints ? cutPoints[effectiveCount - 1] : undefined,
    };
  });
}

export function sampleKoreksiForFilter(
  filter: Reguler2BinaId | 'all',
  count = 5
): KoreksiTashrifItem[] {
  return sampleBalancedLisan(ALL_REGULER2_BAB1_KOREKSI_TASHRIF, filter, count, {
    bucket: `kt:${filter}`,
    isPriority: (item) =>
      item.errors.some((e) => /alat|zaman|makan/i.test(e.shighatLabel)),
  });
}

export function getReguler2LisanBankSizes(filter: Reguler2BinaId | 'all') {
  const countIn = <T extends { binaId: Reguler2BinaId }>(arr: readonly T[]) =>
    filter === 'all' ? arr.length : arr.filter((x) => x.binaId === filter).length;
  const flashcard = countIn(ALL_REGULER2_BAB1_FLASHCARDS);
  const sambung = countIn(ALL_REGULER2_BAB1_SAMBUNG_SUARA);
  const gundul = countIn(ALL_REGULER2_BAB1_KOREKSI_TASHRIF);
  return {
    flashcard,
    sambung,
    gundul,
    total: flashcard + sambung + gundul,
  };
}
