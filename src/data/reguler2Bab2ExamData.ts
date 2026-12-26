import type { Reguler2Bab2BinaId, Reguler2ExamFormat, Reguler2ExamScope } from './reguler2ExamMeta.js';
import { REGULER2_QUESTIONS_PER_FORMAT } from './reguler2ExamMeta.js';
import type { Reguler2ExamQuestion } from './reguler2ExamData.js';

const BAB2_BINA_LIST: Reguler2Bab2BinaId[] = [
  'shahih',
  'mudhaaf',
  'mitsal',
  'ajwaf',
  'naqish',
  'lafif_mafruq',
  'lafif_maqrun',
];

/**
 * Bank Soal Ujian Utama Reguler 2 — Bab 2: فَعَّلَ — يُفَعِّلُ (Tsulatsi Mazid +1 Huruf)
 * Cakupan 7 Bina' (28 Fi'il resmi) × 20 soal (5 Pilihan Ganda, 5 Rakit Kata, 5 Cocokkan Bina', 5 Ketuk Kata)
 * + 4 soal Cocokkan Bina' Campuran = Total 144 soal teraudit.
 */
export const ALL_REGULER2_BAB2_EXAM_QUESTIONS: Reguler2ExamQuestion[] = [
  {
    "id": "r2-b2-shahih-mcq-1",
    "format": "mcq",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pada wazan فَعَّلَ — يُفَعِّلُ, bentuk Mashdar Qiyasi mengikuti pola تَفْعِيْلًا. Manakah bentuk Mashdar yang tepat dari Fi'il Shahih فَرَّحَ?",
    "arabicCue": "فَرَّحَ — يُفَرِّحُ (وَزْنُ الْمَصْدَرِ: تَفْعِيْلًا)",
    "options": [
      {
        "id": "a",
        "labelAr": "فَرْحًا"
      },
      {
        "id": "b",
        "labelAr": "تَفْرِيْحًا"
      },
      {
        "id": "c",
        "labelAr": "إِفْرَاحًا"
      },
      {
        "id": "d",
        "labelAr": "مُفَرَّحٌ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Mashdar Qiyasi untuk wazan فَعَّلَ — يُفَعِّلُ adalah تَفْعِيْلًا, sehingga فَرَّحَ menjadi تَفْرِيْحًا. Adapun فَرْحًا adalah mashdar tsulatsi mujarrad, إِفْرَاحًا adalah wazan أَفْعَلَ, dan مُفَرَّحٌ adalah Isim Maf'ul."
  },
  {
    "id": "r2-b2-shahih-mcq-2",
    "format": "mcq",
    "bina": "shahih",
    "binaBadge": "Shahih (دَخَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل والمفعول",
    "prompt": "Pada wazan فَعَّلَ — يُفَعِّلُ, apakah perbedaan harakat antara Isim Fa'il dan Isim Maf'ul dari دَخَّلَ?",
    "arabicCue": "مُدَخِّلٌ   vs   مُدَخَّلٌ",
    "options": [
      {
        "id": "a",
        "labelText": "Isim Fa'il berharakat kasrah pada huruf sebelum akhir (مُدَخِّلٌ), Isim Maf'ul berharakat fathah (مُدَخَّلٌ)"
      },
      {
        "id": "b",
        "labelText": "Isim Fa'il berharakat fathah pada huruf sebelum akhir (مُدَخَّلٌ), Isim Maf'ul berharakat kasrah (مُدَخِّلٌ)"
      },
      {
        "id": "c",
        "labelText": "Isim Fa'il memakai mim fathah (مَدْخِلٌ), Isim Maf'ul memakai mim kasrah (مِدْخَلٌ)"
      },
      {
        "id": "d",
        "labelText": "Keduanya sama persis tanpa perbedaan harakat"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Semua Tsulatsi Mazid membentuk Isim Fa'il dengan mim dhammah dan kasrah sebelum akhir (مُفَعِّلٌ → مُدَخِّلٌ), serta Isim Maf'ul dengan mim dhammah dan fathah sebelum akhir (مُفَعَّلٌ → مُدَخَّلٌ)."
  },
  {
    "id": "r2-b2-shahih-mcq-3",
    "format": "mcq",
    "bina": "shahih",
    "binaBadge": "Shahih (خَبَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Mengapa Fi'il Amr dari Fi'il Shahih خَبَّرَ — يُخَبِّرُ adalah خَبِّرْ tanpa hamzah washal di awalnya?",
    "arabicCue": "تُخَبِّرُ ← خَبِّرْ",
    "options": [
      {
        "id": "a",
        "labelText": "Karena setelah huruf mudhara'ah (تُ) dibuang, huruf خ sudah berharakat fathah (tidak sukun)"
      },
      {
        "id": "b",
        "labelText": "Karena خَبَّرَ memiliki huruf illat di awal kata"
      },
      {
        "id": "c",
        "labelText": "Karena semua Fi'il Amr pada Tsulatsi Mazid tidak pernah memakai sukun di akhir"
      },
      {
        "id": "d",
        "labelText": "Karena خَبِّرْ berasal langsung dari Isim Fa'il"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Hamzah washal hanya ditambahkan jika huruf pertama setelah membuang huruf mudhara'ah berharakat sukun. Pada تُخَبِّرُ, setelah تُ dibuang tersisa خَبِّرُ yang berharakat fathah sehingga langsung dijazmkan menjadi خَبِّرْ."
  },
  {
    "id": "r2-b2-shahih-mcq-4",
    "format": "mcq",
    "bina": "shahih",
    "binaBadge": "Shahih (قَطَّعَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Manakah harakat huruf mudhara'ah (ي) dan 'ain fi'il (ط) yang tepat pada Fi'il Mudhari' dari قَطَّعَ?",
    "arabicCue": "قَطَّعَ (فَعَّلَ — يُفَعِّلُ)",
    "options": [
      {
        "id": "a",
        "labelAr": "يَقْطَعُ"
      },
      {
        "id": "b",
        "labelAr": "يُقَطَّعُ"
      },
      {
        "id": "c",
        "labelAr": "يُقَطِّعُ"
      },
      {
        "id": "d",
        "labelAr": "يُقْطِعُ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Ciri Fi'il Mudhari' ruba'i (4 huruf asal/mazid, termasuk فَعَّلَ) adalah huruf mudhara'ah berharakat dhammah (يُ) dan 'ain fi'il berharakat kasrah (طِّ): يُقَطِّعُ."
  },
  {
    "id": "r2-b2-shahih-mcq-5",
    "format": "mcq",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ · قَطَّعَ)",
    "halaman": "Bab 2",
    "shighatTag": "الزمان والمكان ومصدر الميم",
    "prompt": "Pada wazan فَعَّلَ — يُفَعِّلُ, bentuk Isim Zaman/Makan/Mashdar Mim sama dengan Isim Maf'ul (مُفَعَّلٌ). Manakah pasangan yang tepat untuk فَرَّحَ dan قَطَّعَ?",
    "arabicCue": "وَزْنُ الزَّمَانِ وَالْمَكَانِ وَمَصْدَرِ الْمِيْمِ: مُفَعَّلٌ",
    "options": [
      {
        "id": "a",
        "labelAr": "مُفَرَّحٌ  ·  مُقَطَّعٌ"
      },
      {
        "id": "b",
        "labelAr": "مُفَرِّحٌ  ·  مُقَطِّعٌ"
      },
      {
        "id": "c",
        "labelAr": "مَفْرَحٌ  ·  مَقْطَعٌ"
      },
      {
        "id": "d",
        "labelAr": "تَفْرِيْحًا  ·  تَقْطِيْعًا"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Pada seluruh Tsulatsi Mazid, Isim Zaman, Isim Makan, dan Mashdar Mim mengikuti pola Isim Maf'ul (mim dhammah, fathah sebelum akhir): فَرَّحَ → مُفَرَّحٌ dan قَطَّعَ → مُقَطَّعٌ."
  },
  {
    "id": "r2-b2-shahih-assemble-1",
    "format": "assemble",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar dari Fi'il Shahih فَرَّحَ mengikuti wazan تَفْعِيْلًا!",
    "rootCue": "فَرَّحَ — يُفَرِّحُ",
    "wazanCue": "تَفْعِيْلًا",
    "targetAr": "تَفْرِيْحًا",
    "correctTiles": [
      "تَ",
      "فْ",
      "رِيْ",
      "حًا"
    ],
    "availableTiles": [
      "رِيْ",
      "حًا",
      "مُ",
      "تَ",
      "فْ",
      "رَّ"
    ],
    "explanation": "Mashdar dari فَرَّحَ mengikuti wazan تَفْعِيْلًا: تَ + فْ + رِيْ + حًا = تَفْرِيْحًا (tanpa tasydid karena diganti dengan ta' di awal dan ya' mad)."
  },
  {
    "id": "r2-b2-shahih-assemble-2",
    "format": "assemble",
    "bina": "shahih",
    "binaBadge": "Shahih (دَخَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il dari Fi'il Shahih دَخَّلَ (perhatikan harakat 'ain fi'il)!",
    "rootCue": "دَخَّلَ — يُدَخِّلُ",
    "wazanCue": "مُفَعِّلٌ",
    "targetAr": "مُدَخِّلٌ",
    "correctTiles": [
      "مُ",
      "دَ",
      "خِّ",
      "لٌ"
    ],
    "availableTiles": [
      "خَّ",
      "لٌ",
      "مُ",
      "خِّ",
      "دَ",
      "مَ"
    ],
    "explanation": "Isim Fa'il dari دَخَّلَ berwazan مُفَعِّلٌ (mim dhammah dan kasrah bertasydid pada خ): مُ + دَ + خِّ + لٌ = مُدَخِّلٌ."
  },
  {
    "id": "r2-b2-shahih-assemble-3",
    "format": "assemble",
    "bina": "shahih",
    "binaBadge": "Shahih (خَبَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Rakit bentuk Isim Maf'ul dari Fi'il Shahih خَبَّرَ!",
    "rootCue": "خَبَّرَ — يُخَبِّرُ",
    "wazanCue": "مُفَعَّلٌ",
    "targetAr": "مُخَبَّرٌ",
    "correctTiles": [
      "مُ",
      "خَ",
      "بَّ",
      "رٌ"
    ],
    "availableTiles": [
      "بِّ",
      "خَ",
      "رٌ",
      "مُ",
      "بَّ",
      "تَ"
    ],
    "explanation": "Isim Maf'ul dari خَبَّرَ berwazan مُفَعَّلٌ (mim dhammah dan fathah bertasydid pada ب): مُ + خَ + بَّ + رٌ = مُخَبَّرٌ."
  },
  {
    "id": "r2-b2-shahih-assemble-4",
    "format": "assemble",
    "bina": "shahih",
    "binaBadge": "Shahih (قَطَّعَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari Fi'il Shahih قَطَّعَ!",
    "rootCue": "قَطَّعَ — يُقَطِّعُ",
    "wazanCue": "لَا تُفَعِّلْ",
    "targetAr": "لَا تُقَطِّعْ",
    "correctTiles": [
      "لَا",
      "تُقَطِّعْ"
    ],
    "availableTiles": [
      "تُقَطِّعُ",
      "لَا",
      "قَطِّعْ",
      "تُقَطِّعْ",
      "لَمْ"
    ],
    "joinWithSpace": true,
    "explanation": "Fi'il Nahyi menambahkan لَا nahiyah di depan fi'il mudhari' mukhathab yang dijazmkan (sukun di akhir): لَا تُقَطِّعْ."
  },
  {
    "id": "r2-b2-shahih-assemble-5",
    "format": "assemble",
    "bina": "shahih",
    "binaBadge": "Shahih (دَخَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr dari Fi'il Shahih دَخَّلَ!",
    "rootCue": "دَخَّلَ — يُدَخِّلُ",
    "wazanCue": "فَعِّلْ",
    "targetAr": "دَخِّلْ",
    "correctTiles": [
      "دَ",
      "خِّ",
      "لْ"
    ],
    "availableTiles": [
      "خَّ",
      "لْ",
      "اُ",
      "دَ",
      "خِّ"
    ],
    "explanation": "Fi'il Amr dari دَخَّلَ berwazan فَعِّلْ tanpa hamzah washal: دَ + خِّ + لْ = دَخِّلْ."
  },
  {
    "id": "r2-b2-shahih-matching-1",
    "format": "matching",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ)",
    "halaman": "Bab 2",
    "shighatTag": "Tashrif Istilahi",
    "prompt": "Pasangkan 4 bentuk kata dari Fi'il Shahih فَرَّحَ di kiri dengan nama shighat Istilahinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "يُفَرِّحُ",
        "rightLabel": "الفعل المضارع (Fi'il Mudhari')"
      },
      {
        "id": "p2",
        "leftAr": "تَفْرِيْحًا",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p3",
        "leftAr": "مُفَرِّحٌ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p4",
        "leftAr": "فَرِّحْ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Pada Tashrif Istilahi فَرَّحَ: يُفَرِّحُ (Mudhari'), تَفْرِيْحًا (Mashdar), مُفَرِّحٌ (Isim Fa'il), dan فَرِّحْ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-shahih-matching-2",
    "format": "matching",
    "bina": "shahih",
    "binaBadge": "Shahih (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Shahih Bab 2 di kiri dengan bentuk Mashdar-nya (wazan تَفْعِيْلًا) di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "فَرَّحَ",
        "rightLabel": "تَفْرِيْحًا"
      },
      {
        "id": "p2",
        "leftAr": "دَخَّلَ",
        "rightLabel": "تَدْخِيْلًا"
      },
      {
        "id": "p3",
        "leftAr": "خَبَّرَ",
        "rightLabel": "تَخْبِيْرًا"
      },
      {
        "id": "p4",
        "leftAr": "قَطَّعَ",
        "rightLabel": "تَقْطِيْعًا"
      }
    ],
    "rightOrder": [
      "p4",
      "p2",
      "p1",
      "p3"
    ],
    "explanation": "Keempat Fi'il Shahih wazan فَعَّلَ membentuk mashdar Qiyasi berwazan تَفْعِيْلًا: تَفْرِيْحًا, تَدْخِيْلًا, تَخْبِيْرًا, dan تَقْطِيْعًا."
  },
  {
    "id": "r2-b2-shahih-matching-3",
    "format": "matching",
    "bina": "shahih",
    "binaBadge": "Shahih (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Fi'il Shahih Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُفَرِّحٌ",
        "rightLabel": "فَرَّحَ — يُفَرِّحُ"
      },
      {
        "id": "p2",
        "leftAr": "مُدَخِّلٌ",
        "rightLabel": "دَخَّلَ — يُدَخِّلُ"
      },
      {
        "id": "p3",
        "leftAr": "مُخَبِّرٌ",
        "rightLabel": "خَبَّرَ — يُخَبِّرُ"
      },
      {
        "id": "p4",
        "leftAr": "مُقَطِّعٌ",
        "rightLabel": "قَطَّعَ — يُقَطِّعُ"
      }
    ],
    "rightOrder": [
      "p2",
      "p4",
      "p3",
      "p1"
    ],
    "explanation": "Isim Fa'il wazan فَعَّلَ berpola مُفَعِّلٌ (mim dhammah dan kasrah bertasydid sebelum akhir)."
  },
  {
    "id": "r2-b2-shahih-matching-4",
    "format": "matching",
    "bina": "shahih",
    "binaBadge": "Shahih (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Shahih Bab 2 di kiri dengan artinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُفَرِّحْ",
        "rightLabel": "Jangan menggembirakan"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُدَخِّلْ",
        "rightLabel": "Jangan memasukkan"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُخَبِّرْ",
        "rightLabel": "Jangan mengabarkan"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُقَطِّعْ",
        "rightLabel": "Jangan memotong-motong"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Fi'il Nahyi berwazan لَا تُفَعِّلْ menunjukkan larangan melakukan perbuatan tersebut."
  },
  {
    "id": "r2-b2-shahih-matching-5",
    "format": "matching",
    "bina": "shahih",
    "binaBadge": "Shahih (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Pasangkan 4 Isim Maf'ul Shahih Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُفَرَّحٌ",
        "rightLabel": "فَرَّحَ — يُفَرِّحُ"
      },
      {
        "id": "p2",
        "leftAr": "مُدَخَّلٌ",
        "rightLabel": "دَخَّلَ — يُدَخِّلُ"
      },
      {
        "id": "p3",
        "leftAr": "مُخَبَّرٌ",
        "rightLabel": "خَبَّرَ — يُخَبِّرُ"
      },
      {
        "id": "p4",
        "leftAr": "مُقَطَّعٌ",
        "rightLabel": "قَطَّعَ — يُقَطِّعُ"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Isim Maf'ul wazan فَعَّلَ berpola مُفَعَّلٌ (mim dhammah dan fathah bertasydid sebelum akhir)."
  },
  {
    "id": "r2-b2-shahih-tap_word-1",
    "format": "tap_word",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari فَرَّحَ dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الْخَبَرُ",
      "مُفَرِّحٌ",
      "لِقَلْبِ",
      "أُمِّي"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Kabar ini menggembirakan hati ibuku.",
    "explanation": "مُفَرِّحٌ adalah Isim Fa'il dari فَرَّحَ — يُفَرِّحُ (wazan مُفَعِّلٌ)."
  },
  {
    "id": "r2-b2-shahih-tap_word-2",
    "format": "tap_word",
    "bina": "shahih",
    "binaBadge": "Shahih (دَخَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari دَخَّلَ dalam kalimat berikut!",
    "tokens": [
      "يَا",
      "وَلَدُ",
      "دَخِّلْ",
      "هَذِهِ",
      "الْحَقِيْبَةَ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Wahai anak, masukkanlah tas ini.",
    "explanation": "دَخِّلْ adalah Fi'il Amr dari دَخَّلَ — يُدَخِّلُ (wazan فَعِّلْ)."
  },
  {
    "id": "r2-b2-shahih-tap_word-3",
    "format": "tap_word",
    "bina": "shahih",
    "binaBadge": "Shahih (خَبَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Ketuk kata yang merupakan Fi'il Mudhari' dari خَبَّرَ dalam kalimat berikut!",
    "tokens": [
      "يُخَبِّرُ",
      "الْمُعَلِّمُ",
      "الطُّلَّابَ",
      "بِمَوْعِدِ",
      "الِامْتِحَانِ"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Guru itu mengabarkan kepada para siswa jadwal ujian.",
    "explanation": "يُخَبِّرُ adalah Fi'il Mudhari' dari خَبَّرَ — يُخَبِّرُ (wazan يُفَعِّلُ)."
  },
  {
    "id": "r2-b2-shahih-tap_word-4",
    "format": "tap_word",
    "bina": "shahih",
    "binaBadge": "Shahih (قَطَّعَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari قَطَّعَ dalam kalimat berikut!",
    "tokens": [
      "اللَّحْمُ",
      "مُقَطَّعٌ",
      "عَلَى",
      "الطَّاوِلَةِ",
      "الْآنَ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Daging itu sudah dipotong-potong di atas meja sekarang.",
    "explanation": "مُقَطَّعٌ adalah Isim Maf'ul dari قَطَّعَ — يُقَطِّعُ (wazan مُفَعَّلٌ)."
  },
  {
    "id": "r2-b2-shahih-tap_word-5",
    "format": "tap_word",
    "bina": "shahih",
    "binaBadge": "Shahih (فَرَّحَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari فَرَّحَ dalam kalimat berikut!",
    "tokens": [
      "فَرَّحْتُ",
      "أَخِي",
      "الصَّغِيْرَ",
      "تَفْرِيْحًا",
      "عَظِيْمًا"
    ],
    "correctTokenIndex": 3,
    "sentenceTranslation": "Aku sangat menggembirakan adik kecilku dengan kegembiraan yang besar.",
    "explanation": "تَفْرِيْحًا adalah Mashdar Qiyasi dari فَرَّحَ — يُفَرِّحُ (wazan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-mudhaaf-mcq-1",
    "format": "mcq",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "Analisis Idgham",
    "prompt": "Pada Fi'il Mudha'af wazan فَعَّلَ seperti كَرَّرَ — يُكَرِّرُ, mengapa dua huruf ر di akhir TIDAK diidghamkan (tidak menjadi يُكَرُّ)?",
    "arabicCue": "كَرَّرَ — يُكَرِّرُ — تَكْرِيْرًا — كَرِّرْ",
    "options": [
      {
        "id": "a",
        "labelText": "Karena 'ain fi'il-nya (ر pertama) sudah bertasydid (ganda), sehingga tidak boleh diidghamkan lagi dengan lam fi'il"
      },
      {
        "id": "b",
        "labelText": "Karena huruf ر termasuk huruf yang tidak bisa menerima tasydid"
      },
      {
        "id": "c",
        "labelText": "Karena idgham hanya terjadi pada huruf د dan ل saja"
      },
      {
        "id": "d",
        "labelText": "Karena كَرَّرَ adalah Fi'il Shahih biasa"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Berbeda dengan Mudha'af Tsulatsi Mujarrad (مَدَّ — يَمُدُّ), pada wazan فَعَّلَ 'ain fi'il sudah digandakan dengan tasydid, sehingga lam fi'il tetap terpisah tanpa idgham: يُكَرِّرُ, تَكْرِيْرًا, كَرِّرْ."
  },
  {
    "id": "r2-b2-mudhaaf-mcq-2",
    "format": "mcq",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (مَدَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Manakah bentuk Mashdar Qiyasi yang tepat dari Fi'il Mudha'af مَدَّدَ — يُمَدِّدُ?",
    "arabicCue": "مَدَّدَ — يُمَدِّدُ (وَزْنُ الْمَصْدَرِ: تَفْعِيْلًا)",
    "options": [
      {
        "id": "a",
        "labelAr": "مَدًّا"
      },
      {
        "id": "b",
        "labelAr": "تَمْدِيْدًا"
      },
      {
        "id": "c",
        "labelAr": "مُمَدِّدٌ"
      },
      {
        "id": "d",
        "labelAr": "إِمْدَادًا"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Mashdar wazan فَعَّلَ dari مَدَّدَ mengikuti pola تَفْعِيْلًا tanpa idgham sehingga menjadi تَمْدِيْدًا. Adapun مَدًّا adalah mashdar dari مَدَّ (Bab 1), sedangkan إِمْدَادًا dari أَمَدَّ (wazan أَفْعَلَ)."
  },
  {
    "id": "r2-b2-mudhaaf-mcq-3",
    "format": "mcq",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (قَلَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Manakah bentuk Fi'il Amr yang tepat dari Fi'il Mudha'af قَلَّلَ — يُقَلِّلُ?",
    "arabicCue": "قَلَّلَ — يُقَلِّلُ (وَزْنُ الْأَمْرِ: فَعِّلْ)",
    "options": [
      {
        "id": "a",
        "labelAr": "قُلَّ"
      },
      {
        "id": "b",
        "labelAr": "أَقِلَّ"
      },
      {
        "id": "c",
        "labelAr": "قَلِّلْ"
      },
      {
        "id": "d",
        "labelAr": "قَلَّ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Fi'il Amr Mudha'af pada wazan فَعَّلَ tetap terpisah lam fi'il-nya (tidak diidghamkan) dan mengikuti wazan فَعِّلْ: قَلَّلَ → يُقَلِّلُ → قَلِّلْ."
  },
  {
    "id": "r2-b2-mudhaaf-mcq-4",
    "format": "mcq",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (خَفَّفَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Manakah bentuk Isim Maf'ul yang tepat dari Fi'il Mudha'af خَفَّفَ — يُخَفِّفُ?",
    "arabicCue": "خَفَّفَ — يُخَفِّفُ (وَزْنُ اسْمِ الْمَفْعُوْلِ: مُفَعَّلٌ)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُخَفِّفٌ"
      },
      {
        "id": "b",
        "labelAr": "مَخْفُوْفٌ"
      },
      {
        "id": "c",
        "labelAr": "مُخَفَّفٌ"
      },
      {
        "id": "d",
        "labelAr": "تَخْفِيْفًا"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Isim Maf'ul wazan فَعَّلَ berpola مُفَعَّلٌ (mim dhammah, fathah bertasydid sebelum akhir). Maka خَفَّفَ → مُخَفَّفٌ (diringankan). Adapun مُخَفِّفٌ adalah Isim Fa'il."
  },
  {
    "id": "r2-b2-mudhaaf-mcq-5",
    "format": "mcq",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ · قَلَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Manakah pasangan Fi'il Nahyi yang tepat untuk Mudha'af كَرَّرَ dan قَلَّلَ pada wazan فَعَّلَ — يُفَعِّلُ?",
    "arabicCue": "وَزْنُ النَّاهِي: لَا تُفَعِّلْ",
    "options": [
      {
        "id": "a",
        "labelAr": "لَا تُكَرِّرْ  ·  لَا تُقَلِّلْ"
      },
      {
        "id": "b",
        "labelAr": "لَا تَكُرَّ  ·  لَا تَقُلَّ"
      },
      {
        "id": "c",
        "labelAr": "لَا تُكَرَّرْ  ·  لَا تُقَلَّلْ"
      },
      {
        "id": "d",
        "labelAr": "لَا تُكْرِرْ  ·  لَا تُقْلِلْ"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Fi'il Nahyi Mudha'af pada wazan فَعَّلَ mengikuti pola لَا تُفَعِّلْ dengan huruf akhir sukun dan tanpa idgham di akhir: لَا تُكَرِّرْ dan لَا تُقَلِّلْ."
  },
  {
    "id": "r2-b2-mudhaaf-assemble-1",
    "format": "assemble",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar dari Fi'il Mudha'af كَرَّرَ (wazan تَفْعِيْلًا)!",
    "rootCue": "كَرَّرَ — يُكَرِّرُ",
    "wazanCue": "تَفْعِيْلًا",
    "targetAr": "تَكْرِيْرًا",
    "correctTiles": [
      "تَ",
      "كْ",
      "رِيْ",
      "رًا"
    ],
    "availableTiles": [
      "رًا",
      "كْ",
      "تَ",
      "رُّ",
      "رِيْ",
      "مُ"
    ],
    "explanation": "Mashdar dari كَرَّرَ adalah تَ + كْ + رِيْ + رًا = تَكْرِيْرًا (tanpa idgham pada dua huruf ر)."
  },
  {
    "id": "r2-b2-mudhaaf-assemble-2",
    "format": "assemble",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (مَدَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Rakit bentuk Fi'il Mudhari' dari Fi'il Mudha'af مَدَّدَ (tidak diidghamkan di akhir)!",
    "rootCue": "مَدَّدَ — تَمْدِيْدًا",
    "wazanCue": "يُفَعِّلُ",
    "targetAr": "يُمَدِّدُ",
    "correctTiles": [
      "يُ",
      "مَ",
      "دِّ",
      "دُ"
    ],
    "availableTiles": [
      "دُ",
      "يَ",
      "مَ",
      "يُ",
      "دِّ",
      "دَّ"
    ],
    "explanation": "Fi'il Mudhari' dari مَدَّدَ adalah يُ + مَ + دِّ + دُ = يُمَدِّدُ. 'Ain fi'il bertasydid sehingga lam fi'il tidak diidghamkan."
  },
  {
    "id": "r2-b2-mudhaaf-assemble-3",
    "format": "assemble",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (قَلَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il dari Fi'il Mudha'af قَلَّلَ!",
    "rootCue": "قَلَّلَ — يُقَلِّلُ",
    "wazanCue": "مُفَعِّلٌ",
    "targetAr": "مُقَلِّلٌ",
    "correctTiles": [
      "مُ",
      "قَ",
      "لِّ",
      "لٌ"
    ],
    "availableTiles": [
      "لٌ",
      "مُ",
      "لَّ",
      "قَ",
      "لِّ",
      "مَ"
    ],
    "explanation": "Isim Fa'il dari قَلَّلَ berwazan مُفَعِّلٌ: مُ + قَ + لِّ + لٌ = مُقَلِّلٌ."
  },
  {
    "id": "r2-b2-mudhaaf-assemble-4",
    "format": "assemble",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (خَفَّفَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr dari Fi'il Mudha'af خَفَّفَ!",
    "rootCue": "خَفَّفَ — يُخَفِّفُ",
    "wazanCue": "فَعِّلْ",
    "targetAr": "خَفِّفْ",
    "correctTiles": [
      "خَ",
      "فِّ",
      "فْ"
    ],
    "availableTiles": [
      "فْ",
      "خَ",
      "فَّ",
      "اُ",
      "فِّ"
    ],
    "explanation": "Fi'il Amr dari خَفَّفَ berwazan فَعِّلْ tanpa idgham di akhir: خَ + فِّ + فْ = خَفِّفْ."
  },
  {
    "id": "r2-b2-mudhaaf-assemble-5",
    "format": "assemble",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari Fi'il Mudha'af كَرَّرَ!",
    "rootCue": "كَرَّرَ — يُكَرِّرُ",
    "wazanCue": "لَا تُفَعِّلْ",
    "targetAr": "لَا تُكَرِّرْ",
    "correctTiles": [
      "لَا",
      "تُكَرِّرْ"
    ],
    "availableTiles": [
      "لَا",
      "تُكَرِّرُ",
      "كَرِّرْ",
      "تُكَرِّرْ",
      "تَكُرَّ"
    ],
    "joinWithSpace": true,
    "explanation": "Fi'il Nahyi dari كَرَّرَ adalah لَا تُكَرِّرْ (huruf akhir sukun, tanpa idgham)."
  },
  {
    "id": "r2-b2-mudhaaf-matching-1",
    "format": "matching",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "Tashrif Istilahi",
    "prompt": "Pasangkan 4 bentuk kata dari Mudha'af كَرَّرَ di kiri dengan nama shighat Istilahinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "يُكَرِّرُ",
        "rightLabel": "الفعل المضارع (Fi'il Mudhari')"
      },
      {
        "id": "p2",
        "leftAr": "تَكْرِيْرًا",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p3",
        "leftAr": "مُكَرِّرٌ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p4",
        "leftAr": "مُكَرَّرٌ",
        "rightLabel": "اسم المفعول (Isim Maf'ul)"
      }
    ],
    "rightOrder": [
      "p4",
      "p2",
      "p1",
      "p3"
    ],
    "explanation": "Pada Mudha'af كَرَّرَ: يُكَرِّرُ (Mudhari'), تَكْرِيْرًا (Mashdar), مُكَرِّرٌ (Isim Fa'il), dan مُكَرَّرٌ (Isim Maf'ul)."
  },
  {
    "id": "r2-b2-mudhaaf-matching-2",
    "format": "matching",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Mudha'af Bab 2 di kiri dengan bentuk Mashdar-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "كَرَّرَ",
        "rightLabel": "تَكْرِيْرًا"
      },
      {
        "id": "p2",
        "leftAr": "مَدَّدَ",
        "rightLabel": "تَمْدِيْدًا"
      },
      {
        "id": "p3",
        "leftAr": "قَلَّلَ",
        "rightLabel": "تَقْلِيْلًا"
      },
      {
        "id": "p4",
        "leftAr": "خَفَّفَ",
        "rightLabel": "تَخْفِيْفًا"
      }
    ],
    "rightOrder": [
      "p3",
      "p4",
      "p2",
      "p1"
    ],
    "explanation": "Keempat Fi'il Mudha'af wazan فَعَّلَ memiliki mashdar Qiyasi berpola تَفْعِيْلًا: تَكْرِيْرًا, تَمْدِيْدًا, تَقْلِيْلًا, dan تَخْفِيْفًا."
  },
  {
    "id": "r2-b2-mudhaaf-matching-3",
    "format": "matching",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Mudha'af Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "كَرِّرْ",
        "rightLabel": "كَرَّرَ — يُكَرِّرُ"
      },
      {
        "id": "p2",
        "leftAr": "مَدِّدْ",
        "rightLabel": "مَدَّدَ — يُمَدِّدُ"
      },
      {
        "id": "p3",
        "leftAr": "قَلِّلْ",
        "rightLabel": "قَلَّلَ — يُقَلِّلُ"
      },
      {
        "id": "p4",
        "leftAr": "خَفِّفْ",
        "rightLabel": "خَفَّفَ — يُخَفِّفُ"
      }
    ],
    "rightOrder": [
      "p2",
      "p1",
      "p4",
      "p3"
    ],
    "explanation": "Fi'il Amr Mudha'af wazan فَعَّلَ tidak diidghamkan pada huruf terakhir: كَرِّرْ, مَدِّدْ, قَلِّلْ, dan خَفِّفْ."
  },
  {
    "id": "r2-b2-mudhaaf-matching-4",
    "format": "matching",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Pasangkan 4 Isim Maf'ul Mudha'af Bab 2 di kiri dengan artinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُكَرَّرٌ",
        "rightLabel": "Yang diulang-ulang"
      },
      {
        "id": "p2",
        "leftAr": "مُمَدَّدٌ",
        "rightLabel": "Yang dipanjangkan"
      },
      {
        "id": "p3",
        "leftAr": "مُقَلَّلٌ",
        "rightLabel": "Yang dikurangi"
      },
      {
        "id": "p4",
        "leftAr": "مُخَفَّفٌ",
        "rightLabel": "Yang diringankan"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Isim Maf'ul Mudha'af wazan فَعَّلَ berpola مُفَعَّلٌ: مُكَرَّرٌ, مُمَدَّدٌ, مُقَلَّلٌ, dan مُخَفَّفٌ."
  },
  {
    "id": "r2-b2-mudhaaf-matching-5",
    "format": "matching",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Mudha'af Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُكَرِّرْ",
        "rightLabel": "كَرَّرَ — يُكَرِّرُ"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُمَدِّدْ",
        "rightLabel": "مَدَّدَ — يُمَدِّدُ"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُقَلِّلْ",
        "rightLabel": "قَلَّلَ — يُقَلِّلُ"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُخَفِّفْ",
        "rightLabel": "خَفَّفَ — يُخَفِّفُ"
      }
    ],
    "rightOrder": [
      "p4",
      "p3",
      "p1",
      "p2"
    ],
    "explanation": "Fi'il Nahyi Mudha'af Bab 2 mengikuti pola لَا تُفَعِّلْ tanpa idgham di huruf akhir."
  },
  {
    "id": "r2-b2-mudhaaf-tap_word-1",
    "format": "tap_word",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari كَرَّرَ dalam kalimat berikut!",
    "tokens": [
      "يَا",
      "طَالِبُ",
      "كَرِّرْ",
      "هَذِهِ",
      "الْجُمْلَةَ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Wahai siswa, ulangilah kalimat ini.",
    "explanation": "كَرِّرْ adalah Fi'il Amr dari Mudha'af كَرَّرَ — يُكَرِّرُ (tanpa idgham di akhir)."
  },
  {
    "id": "r2-b2-mudhaaf-tap_word-2",
    "format": "tap_word",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (مَدَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari مَدَّدَ dalam kalimat berikut!",
    "tokens": [
      "نُرِيْدُ",
      "تَمْدِيْدًا",
      "لِوَقْتِ",
      "التَّسْلِيْمِ",
      "الْيَوْمَ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Kami menginginkan perpanjangan untuk waktu penyerahan hari ini.",
    "explanation": "تَمْدِيْدًا adalah Mashdar dari مَدَّدَ — يُمَدِّدُ (wazan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-mudhaaf-tap_word-3",
    "format": "tap_word",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (قَلَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Ketuk bentuk Fi'il Nahyi dari قَلَّلَ dalam kalimat berikut!",
    "tokens": [
      "لَا تُقَلِّلْ",
      "مِنْ",
      "قِيْمَةِ",
      "الْوَقْتِ",
      "الثَّمِيْنِ"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Janganlah engkau meremehkan (mengurangi) nilai waktu yang berharga.",
    "explanation": "لَا تُقَلِّلْ adalah Fi'il Nahyi dari قَلَّلَ — يُقَلِّلُ (wazan لَا تُفَعِّلْ)."
  },
  {
    "id": "r2-b2-mudhaaf-tap_word-4",
    "format": "tap_word",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (خَفَّفَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari خَفَّفَ dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الْحِمْلُ",
      "مُخَفَّفٌ",
      "لِلسَّفَرِ",
      "الطَّوِيْلِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Beban ini diringankan untuk perjalanan yang panjang.",
    "explanation": "مُخَفَّفٌ adalah Isim Maf'ul dari خَفَّفَ — يُخَفِّفُ (wazan مُفَعَّلٌ)."
  },
  {
    "id": "r2-b2-mudhaaf-tap_word-5",
    "format": "tap_word",
    "bina": "mudhaaf",
    "binaBadge": "Mudha'af (كَرَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari كَرَّرَ dalam kalimat berikut!",
    "tokens": [
      "هُوَ",
      "مُكَرِّرٌ",
      "لِلسُّؤَالِ",
      "مَرَّاتٍ",
      "عَدِيْدَةً"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Dia adalah orang yang mengulang-ulang pertanyaan berkali-kali.",
    "explanation": "مُكَرِّرٌ adalah Isim Fa'il dari كَرَّرَ — يُكَرِّرُ (wazan مُفَعِّلٌ)."
  },
  {
    "id": "r2-b2-mitsal-mcq-1",
    "format": "mcq",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "Analisis I'lal",
    "prompt": "Pada Fi'il Mitsal wazan فَعَّلَ seperti وَحَّدَ — يُوَحِّدُ, mengapa huruf wawu (و) TIDAK dibuang pada Fi'il Mudhari' dan Fi'il Amr?",
    "arabicCue": "وَحَّدَ — يُوَحِّدُ — وَحِّدْ",
    "options": [
      {
        "id": "a",
        "labelText": "Karena 'ain fi'il-nya bertasydid sehingga wawu tidak terjepit di antara ya' mudhara'ah yang fathah dan kasrah (syarat pembuangan tidak terpenuhi)"
      },
      {
        "id": "b",
        "labelText": "Karena huruf و pada وَحَّدَ adalah huruf tambahan, bukan fa' fi'il"
      },
      {
        "id": "c",
        "labelText": "Karena semua Fi'il Mitsal dalam bahasa Arab tidak pernah membuang huruf wawu"
      },
      {
        "id": "d",
        "labelText": "Karena وَحَّدَ adalah Fi'il Ajwaf"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Wawu fa' fi'il hanya gugur pada mudhari' tsulatsi mujarrad berhuruf mudhara'ah fathah dan 'ain kasrah (seperti وَعَدَ → يَعِدُ). Pada وَحَّدَ — يُوَحِّدُ, huruf mudhara'ah berharakat dhammah (يُ) dan 'ain fi'il bertasydid sehingga wawu tetap utuh: يُوَحِّدُ dan وَحِّدْ."
  },
  {
    "id": "r2-b2-mitsal-mcq-2",
    "format": "mcq",
    "bina": "mitsal",
    "binaBadge": "Mitsal (يَسَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Manakah bentuk Mashdar Qiyasi yang tepat dari Fi'il Mitsal Ya'i يَسَّرَ — يُيَسِّرُ?",
    "arabicCue": "يَسَّرَ — يُيَسِّرُ (وَزْنُ الْمَصْدَرِ: تَفْعِيْلًا)",
    "options": [
      {
        "id": "a",
        "labelAr": "تَوْسِيْرًا"
      },
      {
        "id": "b",
        "labelAr": "يُسْرًا"
      },
      {
        "id": "c",
        "labelAr": "تَيْسِيْرًا"
      },
      {
        "id": "d",
        "labelAr": "مُيَسَّرٌ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Karena fa' fi'il-nya adalah ya' (ي), maka mengikuti wazan تَفْعِيْلًا menjadi تَيْسِيْرًا (ya' pertama sukun, tetap utuh tidak diubah menjadi wawu)."
  },
  {
    "id": "r2-b2-mitsal-mcq-3",
    "format": "mcq",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَكَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل والمفعول",
    "prompt": "Manakah pasangan Isim Fa'il dan Isim Maf'ul yang tepat dari Fi'il Mitsal وَكَّلَ — يُوَكِّلُ?",
    "arabicCue": "وَكَّلَ — يُوَكِّلُ — تَوْكِيْلًا",
    "options": [
      {
        "id": "a",
        "labelAr": "مُوَكِّلٌ  ·  مُوَكَّلٌ"
      },
      {
        "id": "b",
        "labelAr": "مُيَكِّلٌ  ·  مُيَكَّلٌ"
      },
      {
        "id": "c",
        "labelAr": "وَاكِلٌ  ·  مَوْكُوْلٌ"
      },
      {
        "id": "d",
        "labelAr": "مُكِّلٌ  ·  مُكَّلٌ"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Wawu tetap utuh pada Isim Fa'il (مُوَكِّلٌ, pemberi kuasa) dan Isim Maf'ul (مُوَكَّلٌ, penerima kuasa). Adapun وَاكِلٌ dan مَوْكُوْلٌ adalah pola Tsulatsi Mujarrad."
  },
  {
    "id": "r2-b2-mitsal-mcq-4",
    "format": "mcq",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَرَّثَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Manakah bentuk Fi'il Amr yang tepat dari Fi'il Mitsal وَرَّثَ — يُوَرِّثُ?",
    "arabicCue": "وَرَّثَ — يُوَرِّثُ (وَزْنُ الْأَمْرِ: فَعِّلْ)",
    "options": [
      {
        "id": "a",
        "labelAr": "رِثْ"
      },
      {
        "id": "b",
        "labelAr": "وَرِّثْ"
      },
      {
        "id": "c",
        "labelAr": "أَوْرِثْ"
      },
      {
        "id": "d",
        "labelAr": "لَا تُوَرِّثْ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Pada wazan فَعَّلَ, huruf wawu tidak dibuang di Fi'il Amr sehingga وَرَّثَ → يُوَرِّثُ → وَرِّثْ. Adapun رِثْ adalah Fi'il Amr dari وَرِثَ (Tsulatsi Mujarrad)."
  },
  {
    "id": "r2-b2-mitsal-mcq-5",
    "format": "mcq",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ · يَسَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Manakah pasangan Fi'il Mudhari' yang tepat untuk Mitsal Wawi وَحَّدَ dan Mitsal Ya'i يَسَّرَ?",
    "arabicCue": "وَحَّدَ  ·  يَسَّرَ (يُفَعِّلُ)",
    "options": [
      {
        "id": "a",
        "labelAr": "يَحِدُ  ·  يَسِرُ"
      },
      {
        "id": "b",
        "labelAr": "يُوَحِّدُ  ·  يُيَسِّرُ"
      },
      {
        "id": "c",
        "labelAr": "يُوَحَّدُ  ·  يُيَسَّرُ"
      },
      {
        "id": "d",
        "labelAr": "يُوحِدُ  ·  يُيسِرُ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Pada wazan فَعَّلَ — يُفَعِّلُ, baik fa' fi'il wawu maupun ya' tetap tampak utuh dan 'ain fi'il tetap bertasydid kasrah: يُوَحِّدُ dan يُيَسِّرُ."
  },
  {
    "id": "r2-b2-mitsal-assemble-1",
    "format": "assemble",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar dari Fi'il Mitsal وَحَّدَ (wazan تَفْعِيْلًا)!",
    "rootCue": "وَحَّدَ — يُوَحِّدُ",
    "wazanCue": "تَفْعِيْلًا",
    "targetAr": "تَوْحِيْدًا",
    "correctTiles": [
      "تَ",
      "وْ",
      "حِيْ",
      "دًا"
    ],
    "availableTiles": [
      "حِيْ",
      "دًا",
      "تَ",
      "وْ",
      "مُ",
      "حَّ"
    ],
    "explanation": "Mashdar dari وَحَّدَ adalah تَ + وْ + حِيْ + دًا = تَوْحِيْدًا (wawu fa' fi'il tetap utuh)."
  },
  {
    "id": "r2-b2-mitsal-assemble-2",
    "format": "assemble",
    "bina": "mitsal",
    "binaBadge": "Mitsal (يَسَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar dari Fi'il Mitsal يَسَّرَ (wazan تَفْعِيْلًا)!",
    "rootCue": "يَسَّرَ — يُيَسِّرُ",
    "wazanCue": "تَفْعِيْلًا",
    "targetAr": "تَيْسِيْرًا",
    "correctTiles": [
      "تَ",
      "يْ",
      "سِيْ",
      "رًا"
    ],
    "availableTiles": [
      "سِيْ",
      "وْ",
      "تَ",
      "رًا",
      "يْ",
      "مُ"
    ],
    "explanation": "Mashdar dari يَسَّرَ adalah تَ + يْ + سِيْ + رًا = تَيْسِيْرًا (ya' fa' fi'il tetap utuh)."
  },
  {
    "id": "r2-b2-mitsal-assemble-3",
    "format": "assemble",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَكَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il dari Fi'il Mitsal وَكَّلَ!",
    "rootCue": "وَكَّلَ — يُوَكِّلُ",
    "wazanCue": "مُفَعِّلٌ",
    "targetAr": "مُوَكِّلٌ",
    "correctTiles": [
      "مُ",
      "وَ",
      "كِّ",
      "لٌ"
    ],
    "availableTiles": [
      "كَّ",
      "لٌ",
      "مُ",
      "وَ",
      "كِّ",
      "تَ"
    ],
    "explanation": "Isim Fa'il dari وَكَّلَ berwazan مُفَعِّلٌ dengan wawu tetap utuh: مُ + وَ + كِّ + لٌ = مُوَكِّلٌ."
  },
  {
    "id": "r2-b2-mitsal-assemble-4",
    "format": "assemble",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَرَّثَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr dari Fi'il Mitsal وَرَّثَ (wawu tidak dibuang)!",
    "rootCue": "وَرَّثَ — يُوَرِّثُ",
    "wazanCue": "فَعِّلْ",
    "targetAr": "وَرِّثْ",
    "correctTiles": [
      "وَ",
      "رِّ",
      "ثْ"
    ],
    "availableTiles": [
      "رَّ",
      "ثْ",
      "وَ",
      "رِ",
      "رِّ"
    ],
    "explanation": "Fi'il Amr dari وَرَّثَ adalah وَ + رِّ + ثْ = وَرِّثْ. Wawu tidak gugur karena 'ain fi'il bertasydid."
  },
  {
    "id": "r2-b2-mitsal-assemble-5",
    "format": "assemble",
    "bina": "mitsal",
    "binaBadge": "Mitsal (يَسَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari Fi'il Mitsal يَسَّرَ!",
    "rootCue": "يَسَّرَ — يُيَسِّرُ",
    "wazanCue": "لَا تُفَعِّلْ",
    "targetAr": "لَا تُيَسِّرْ",
    "correctTiles": [
      "لَا",
      "تُيَسِّرْ"
    ],
    "availableTiles": [
      "تُيَسِّرُ",
      "لَا",
      "يَسِّرْ",
      "تُيَسِّرْ",
      "لَمْ"
    ],
    "joinWithSpace": true,
    "explanation": "Fi'il Nahyi dari يَسَّرَ adalah لَا تُيَسِّرْ (ya' fa' fi'il tetap utuh)."
  },
  {
    "id": "r2-b2-mitsal-matching-1",
    "format": "matching",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "Tashrif Istilahi",
    "prompt": "Pasangkan 4 bentuk kata dari Mitsal وَحَّدَ di kiri dengan nama shighat Istilahinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "يُوَحِّدُ",
        "rightLabel": "الفعل المضارع (Fi'il Mudhari')"
      },
      {
        "id": "p2",
        "leftAr": "تَوْحِيْدًا",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p3",
        "leftAr": "مُوَحِّدٌ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p4",
        "leftAr": "وَحِّدْ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p3",
      "p4",
      "p1",
      "p2"
    ],
    "explanation": "Pada Mitsal وَحَّدَ: يُوَحِّدُ (Mudhari'), تَوْحِيْدًا (Mashdar), مُوَحِّدٌ (Isim Fa'il), dan وَحِّدْ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-mitsal-matching-2",
    "format": "matching",
    "bina": "mitsal",
    "binaBadge": "Mitsal (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Mitsal Bab 2 di kiri dengan bentuk Mashdar-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "وَحَّدَ",
        "rightLabel": "تَوْحِيْدًا"
      },
      {
        "id": "p2",
        "leftAr": "وَكَّلَ",
        "rightLabel": "تَوْكِيْلًا"
      },
      {
        "id": "p3",
        "leftAr": "يَسَّرَ",
        "rightLabel": "تَيْسِيْرًا"
      },
      {
        "id": "p4",
        "leftAr": "وَرَّثَ",
        "rightLabel": "تَوْرِيْثًا"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Mashdar Mitsal Bab 2 mempertahankan fa' fi'il (و/ي): تَوْحِيْدًا, تَوْكِيْلًا, تَيْسِيْرًا, dan تَوْرِيْثًا."
  },
  {
    "id": "r2-b2-mitsal-matching-3",
    "format": "matching",
    "bina": "mitsal",
    "binaBadge": "Mitsal (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Mitsal Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "وَحِّدْ",
        "rightLabel": "وَحَّدَ — يُوَحِّدُ"
      },
      {
        "id": "p2",
        "leftAr": "وَكِّلْ",
        "rightLabel": "وَكَّلَ — يُوَكِّلُ"
      },
      {
        "id": "p3",
        "leftAr": "يَسِّرْ",
        "rightLabel": "يَسَّرَ — يُيَسِّرُ"
      },
      {
        "id": "p4",
        "leftAr": "وَرِّثْ",
        "rightLabel": "وَرَّثَ — يُوَرِّثُ"
      }
    ],
    "rightOrder": [
      "p2",
      "p4",
      "p3",
      "p1"
    ],
    "explanation": "Pada Fi'il Amr Mitsal wazan فَعَّلَ, huruf و dan ي tidak dibuang: وَحِّدْ, وَكِّلْ, يَسِّرْ, dan وَرِّثْ."
  },
  {
    "id": "r2-b2-mitsal-matching-4",
    "format": "matching",
    "bina": "mitsal",
    "binaBadge": "Mitsal (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Pasangkan 4 Isim Maf'ul Mitsal Bab 2 di kiri dengan artinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُوَحَّدٌ",
        "rightLabel": "Yang disatukan"
      },
      {
        "id": "p2",
        "leftAr": "مُوَكَّلٌ",
        "rightLabel": "Yang diberi kuasa"
      },
      {
        "id": "p3",
        "leftAr": "مُيَسَّرٌ",
        "rightLabel": "Yang dimudahkan"
      },
      {
        "id": "p4",
        "leftAr": "مُوَرَّثٌ",
        "rightLabel": "Yang diwariskan"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Isim Maf'ul Mitsal Bab 2 berwazan مُفَعَّلٌ dengan fa' fi'il tetap utuh."
  },
  {
    "id": "r2-b2-mitsal-matching-5",
    "format": "matching",
    "bina": "mitsal",
    "binaBadge": "Mitsal (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Mitsal Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُوَحِّدْ",
        "rightLabel": "وَحَّدَ — يُوَحِّدُ"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُوَكِّلْ",
        "rightLabel": "وَكَّلَ — يُوَكِّلُ"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُيَسِّرْ",
        "rightLabel": "يَسَّرَ — يُيَسِّرُ"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُوَرِّثْ",
        "rightLabel": "وَرَّثَ — يُوَرِّثُ"
      }
    ],
    "rightOrder": [
      "p4",
      "p3",
      "p1",
      "p2"
    ],
    "explanation": "Fi'il Nahyi Mitsal Bab 2 mengikuti pola لَا تُفَعِّلْ dengan fa' fi'il tetap tampak utuh."
  },
  {
    "id": "r2-b2-mitsal-tap_word-1",
    "format": "tap_word",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari وَحَّدَ dalam kalimat berikut!",
    "tokens": [
      "الْمُسْلِمُ",
      "مُوَحِّدٌ",
      "لِلَّهِ",
      "تَعَالَى",
      "دَائِمًا"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Seorang muslim senantiasa mengesakan Allah Ta'ala.",
    "explanation": "مُوَحِّدٌ adalah Isim Fa'il dari Mitsal وَحَّدَ — يُوَحِّدُ (wazan مُفَعِّلٌ)."
  },
  {
    "id": "r2-b2-mitsal-tap_word-2",
    "format": "tap_word",
    "bina": "mitsal",
    "binaBadge": "Mitsal (يَسَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari يَسَّرَ dalam kalimat berikut!",
    "tokens": [
      "رَبِّ",
      "يَسِّرْ",
      "لَنَا",
      "أُمُوْرَنَا",
      "كُلَّهَا"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Ya Tuhanku, mudahkanlah bagi kami seluruh urusan kami.",
    "explanation": "يَسِّرْ adalah Fi'il Amr dari Mitsal Ya'i يَسَّرَ — يُيَسِّرُ (ya' tidak dibuang)."
  },
  {
    "id": "r2-b2-mitsal-tap_word-3",
    "format": "tap_word",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَكَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari وَكَّلَ dalam kalimat berikut!",
    "tokens": [
      "كَتَبَ",
      "الْمُدِيْرُ",
      "تَوْكِيْلًا",
      "رَسْمِيًّا",
      "الْيَوْمَ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Direktur itu menulis surat kuasa resmi hari ini.",
    "explanation": "تَوْكِيْلًا adalah Mashdar Qiyasi dari وَكَّلَ — يُوَكِّلُ (wazan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-mitsal-tap_word-4",
    "format": "tap_word",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَرَّثَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Ketuk kata yang merupakan Fi'il Mudhari' dari وَرَّثَ dalam kalimat berikut!",
    "tokens": [
      "الْأَبُ",
      "يُوَرِّثُ",
      "الْعِلْمَ",
      "النَّافِعَ",
      "لِأَبْنَائِهِ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Ayah itu mewariskan ilmu yang bermanfaat kepada anak-anaknya.",
    "explanation": "يُوَرِّثُ adalah Fi'il Mudhari' dari وَرَّثَ — يُوَرِّثُ (wawu tidak dibuang)."
  },
  {
    "id": "r2-b2-mitsal-tap_word-5",
    "format": "tap_word",
    "bina": "mitsal",
    "binaBadge": "Mitsal (وَحَّدَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari وَحَّدَ dalam kalimat berikut!",
    "tokens": [
      "نَدْرُسُ",
      "تَوْحِيْدًا",
      "فِي",
      "الْحِصَّةِ",
      "الْأُوْلَى"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Kami mempelajari tauhid (mengesakan Allah) pada pelajaran pertama.",
    "explanation": "تَوْحِيْدًا adalah Mashdar Qiyasi dari وَحَّدَ — يُوَحِّدُ (wazan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-ajwaf-mcq-1",
    "format": "mcq",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "Analisis I'lal",
    "prompt": "Pada Fi'il Ajwaf wazan فَعَّلَ seperti حَوَّلَ — يُحَوِّلُ, mengapa 'ain fi'il (و) TIDAK diubah menjadi alif atau ya'?",
    "arabicCue": "حَوَّلَ — يُحَوِّلُ — تَحْوِيْلًا — حَوِّلْ",
    "options": [
      {
        "id": "a",
        "labelText": "Karena huruf و bertasydid (ganda/mudha'af), sehingga kebal dari hukum i'lal pergantian ke alif atau ya'"
      },
      {
        "id": "b",
        "labelText": "Karena حَوَّلَ tidak memiliki huruf illat di tengah"
      },
      {
        "id": "c",
        "labelText": "Karena huruf و selalu tetap utuh dalam semua wazan Tsulatsi Mujarrad maupun Mazid"
      },
      {
        "id": "d",
        "labelText": "Karena lam fi'il-nya adalah huruf ل"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Dalam kaidah i'lal, 'ain fi'il wawu/ya' yang bertasydid (seperti pada wazan فَعَّلَ) tidak diubah menjadi alif atau ya'. Karena itu seluruh shighat حَوَّلَ mempertahankan huruf و: يُحَوِّلُ, تَحْوِيْلًا, مُحَوِّلٌ, حَوِّلْ."
  },
  {
    "id": "r2-b2-ajwaf-mcq-2",
    "format": "mcq",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (زَوَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Manakah bentuk Mashdar Qiyasi yang tepat dari Fi'il Ajwaf زَوَّرَ — يُزَوِّرُ?",
    "arabicCue": "زَوَّرَ — يُزَوِّرُ (وَزْنُ الْمَصْدَرِ: تَفْعِيْلًا)",
    "options": [
      {
        "id": "a",
        "labelAr": "تَزْيِيْرًا"
      },
      {
        "id": "b",
        "labelAr": "تَزْوِيْرًا"
      },
      {
        "id": "c",
        "labelAr": "زِيَارَةً"
      },
      {
        "id": "d",
        "labelAr": "مُزَوَّرٌ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Mashdar wazan فَعَّلَ mempertahankan wawu 'ain fi'il (sukun) lalu diikuti ya' mad: زَوَّرَ → تَزْوِيْرًا. Adapun زِيَارَةً adalah mashdar dari زَارَ (mengunjungi, Bab 1)."
  },
  {
    "id": "r2-b2-ajwaf-mcq-3",
    "format": "mcq",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (جَوَّزَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Manakah bentuk Isim Fa'il yang tepat dari Fi'il Ajwaf جَوَّزَ — يُجَوِّزُ?",
    "arabicCue": "جَوَّزَ — يُجَوِّزُ (وَزْنُ اسْمِ الْفَاعِلِ: مُفَعِّلٌ)",
    "options": [
      {
        "id": "a",
        "labelAr": "جَائِزٌ"
      },
      {
        "id": "b",
        "labelAr": "مُجَازٌ"
      },
      {
        "id": "c",
        "labelAr": "مُجَوِّزٌ"
      },
      {
        "id": "d",
        "labelAr": "مُجَوَّزٌ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Pada wazan فَعَّلَ, huruf و bertasydid tidak diubah menjadi hamzah seperti pada جَائِزٌ (Tsulatsi Mujarrad), sehingga Isim Fa'il-nya adalah مُجَوِّزٌ. Adapun مُجَوَّزٌ adalah Isim Maf'ul."
  },
  {
    "id": "r2-b2-ajwaf-mcq-4",
    "format": "mcq",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (طَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Manakah bentuk Fi'il Amr yang tepat dari Fi'il Ajwaf طَوَّلَ — يُطَوِّلُ?",
    "arabicCue": "طَوَّلَ — يُطَوِّلُ (وَزْنُ الْأَمْرِ: فَعِّلْ)",
    "options": [
      {
        "id": "a",
        "labelAr": "طُلْ"
      },
      {
        "id": "b",
        "labelAr": "طَوِّلْ"
      },
      {
        "id": "c",
        "labelAr": "طَالْ"
      },
      {
        "id": "d",
        "labelAr": "أَطِلْ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Karena wawu bertasydid pada wazan فَعَّلَ, wawu tidak gugur pada Fi'il Amr sehingga menjadi طَوِّلْ (berbeda dengan طُلْ pada Tsulatsi Mujarrad atau أَطِلْ pada wazan أَفْعَلَ)."
  },
  {
    "id": "r2-b2-ajwaf-mcq-5",
    "format": "mcq",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ · زَوَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Manakah pasangan Isim Maf'ul yang tepat dari Fi'il Ajwaf حَوَّلَ dan زَوَّرَ?",
    "arabicCue": "وَزْنُ اسْمِ الْمَفْعُوْلِ: مُفَعَّلٌ",
    "options": [
      {
        "id": "a",
        "labelAr": "مُحَوَّلٌ  ·  مُزَوَّرٌ"
      },
      {
        "id": "b",
        "labelAr": "مُحَوِّلٌ  ·  مُزَوِّرٌ"
      },
      {
        "id": "c",
        "labelAr": "مَحُوْلٌ  ·  مَزُوْرٌ"
      },
      {
        "id": "d",
        "labelAr": "تَحْوِيْلًا  ·  تَزْوِيْرًا"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Isim Maf'ul Ajwaf pada wazan فَعَّلَ mempertahankan wawu bertasydid berharakat fathah: حَوَّلَ → مُحَوَّلٌ (diubah) dan زَوَّرَ → مُزَوَّرٌ (dipalsukan)."
  },
  {
    "id": "r2-b2-ajwaf-assemble-1",
    "format": "assemble",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar dari Fi'il Ajwaf حَوَّلَ (wawu tetap utuh)!",
    "rootCue": "حَوَّلَ — يُحَوِّلُ",
    "wazanCue": "تَفْعِيْلًا",
    "targetAr": "تَحْوِيْلًا",
    "correctTiles": [
      "تَ",
      "حْ",
      "وِيْ",
      "لًا"
    ],
    "availableTiles": [
      "وِيْ",
      "تَ",
      "حْ",
      "لًا",
      "مُ",
      "وَّ"
    ],
    "explanation": "Mashdar dari حَوَّلَ mengikuti wazan تَفْعِيْلًا: تَ + حْ + وِيْ + لًا = تَحْوِيْلًا."
  },
  {
    "id": "r2-b2-ajwaf-assemble-2",
    "format": "assemble",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (زَوَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Rakit bentuk Isim Maf'ul dari Fi'il Ajwaf زَوَّرَ!",
    "rootCue": "زَوَّرَ — يُزَوِّرُ",
    "wazanCue": "مُفَعَّلٌ",
    "targetAr": "مُزَوَّرٌ",
    "correctTiles": [
      "مُ",
      "زَ",
      "وَّ",
      "رٌ"
    ],
    "availableTiles": [
      "وِّ",
      "رٌ",
      "مُ",
      "زَ",
      "وَّ",
      "تَ"
    ],
    "explanation": "Isim Maf'ul dari زَوَّرَ adalah مُ + زَ + وَّ + رٌ = مُزَوَّرٌ (dipalsukan)."
  },
  {
    "id": "r2-b2-ajwaf-assemble-3",
    "format": "assemble",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (جَوَّزَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Rakit bentuk Fi'il Mudhari' dari Fi'il Ajwaf جَوَّزَ!",
    "rootCue": "جَوَّزَ — تَجْوِيْزًا",
    "wazanCue": "يُفَعِّلُ",
    "targetAr": "يُجَوِّزُ",
    "correctTiles": [
      "يُ",
      "جَ",
      "وِّ",
      "زُ"
    ],
    "availableTiles": [
      "جَ",
      "زُ",
      "يَ",
      "وِّ",
      "يُ",
      "وَّ"
    ],
    "explanation": "Fi'il Mudhari' dari جَوَّزَ adalah يُ + جَ + وِّ + زُ = يُجَوِّزُ (wawu bertasydid kasrah)."
  },
  {
    "id": "r2-b2-ajwaf-assemble-4",
    "format": "assemble",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (طَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr dari Fi'il Ajwaf طَوَّلَ (wawu tidak gugur)!",
    "rootCue": "طَوَّلَ — يُطَوِّلُ",
    "wazanCue": "فَعِّلْ",
    "targetAr": "طَوِّلْ",
    "correctTiles": [
      "طَ",
      "وِّ",
      "لْ"
    ],
    "availableTiles": [
      "وَّ",
      "لْ",
      "طُ",
      "طَ",
      "وِّ"
    ],
    "explanation": "Fi'il Amr dari طَوَّلَ adalah طَ + وِّ + لْ = طَوِّلْ (wawu bertasydid tetap utuh)."
  },
  {
    "id": "r2-b2-ajwaf-assemble-5",
    "format": "assemble",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari Fi'il Ajwaf حَوَّلَ!",
    "rootCue": "حَوَّلَ — يُحَوِّلُ",
    "wazanCue": "لَا تُفَعِّلْ",
    "targetAr": "لَا تُحَوِّلْ",
    "correctTiles": [
      "لَا",
      "تُحَوِّلْ"
    ],
    "availableTiles": [
      "لَا",
      "تُحَوِّلُ",
      "حَوِّلْ",
      "تُحَوِّلْ",
      "لَمْ"
    ],
    "joinWithSpace": true,
    "explanation": "Fi'il Nahyi dari حَوَّلَ adalah لَا تُحَوِّلْ (wawu bertasydid tetap utuh)."
  },
  {
    "id": "r2-b2-ajwaf-matching-1",
    "format": "matching",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "Tashrif Istilahi",
    "prompt": "Pasangkan 4 bentuk kata dari Ajwaf حَوَّلَ di kiri dengan nama shighat Istilahinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "يُحَوِّلُ",
        "rightLabel": "الفعل المضارع (Fi'il Mudhari')"
      },
      {
        "id": "p2",
        "leftAr": "تَحْوِيْلًا",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p3",
        "leftAr": "مُحَوِّلٌ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p4",
        "leftAr": "حَوِّلْ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Pada Ajwaf حَوَّلَ: يُحَوِّلُ (Mudhari'), تَحْوِيْلًا (Mashdar), مُحَوِّلٌ (Isim Fa'il), dan حَوِّلْ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-ajwaf-matching-2",
    "format": "matching",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Ajwaf Bab 2 di kiri dengan bentuk Mashdar-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "حَوَّلَ",
        "rightLabel": "تَحْوِيْلًا"
      },
      {
        "id": "p2",
        "leftAr": "زَوَّرَ",
        "rightLabel": "تَزْوِيْرًا"
      },
      {
        "id": "p3",
        "leftAr": "جَوَّزَ",
        "rightLabel": "تَجْوِيْزًا"
      },
      {
        "id": "p4",
        "leftAr": "طَوَّلَ",
        "rightLabel": "تَطْوِيْلًا"
      }
    ],
    "rightOrder": [
      "p3",
      "p4",
      "p1",
      "p2"
    ],
    "explanation": "Mashdar Ajwaf Bab 2 mempertahankan huruf wawu: تَحْوِيْلًا, تَزْوِيْرًا, تَجْوِيْزًا, dan تَطْوِيْلًا."
  },
  {
    "id": "r2-b2-ajwaf-matching-3",
    "format": "matching",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Ajwaf Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "حَوِّلْ",
        "rightLabel": "حَوَّلَ — يُحَوِّلُ"
      },
      {
        "id": "p2",
        "leftAr": "زَوِّرْ",
        "rightLabel": "زَوَّرَ — يُزَوِّرُ"
      },
      {
        "id": "p3",
        "leftAr": "جَوِّزْ",
        "rightLabel": "جَوَّزَ — يُجَوِّزُ"
      },
      {
        "id": "p4",
        "leftAr": "طَوِّلْ",
        "rightLabel": "طَوَّلَ — يُطَوِّلُ"
      }
    ],
    "rightOrder": [
      "p2",
      "p3",
      "p4",
      "p1"
    ],
    "explanation": "Pada Fi'il Amr Ajwaf wazan فَعَّلَ, huruf و bertasydid tidak gugur: حَوِّلْ, زَوِّرْ, جَوِّزْ, dan طَوِّلْ."
  },
  {
    "id": "r2-b2-ajwaf-matching-4",
    "format": "matching",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Ajwaf Bab 2 di kiri dengan artinya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُحَوِّلٌ",
        "rightLabel": "Pengubah / pemindah"
      },
      {
        "id": "p2",
        "leftAr": "مُزَوِّرٌ",
        "rightLabel": "Pemalsu"
      },
      {
        "id": "p3",
        "leftAr": "مُجَوِّزٌ",
        "rightLabel": "Yang membolehkan"
      },
      {
        "id": "p4",
        "leftAr": "مُطَوِّلٌ",
        "rightLabel": "Yang memanjangkan"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Isim Fa'il Ajwaf Bab 2 berpola مُفَعِّلٌ dengan wawu tetap utuh dan bertasydid kasrah."
  },
  {
    "id": "r2-b2-ajwaf-matching-5",
    "format": "matching",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (4 Fi'il)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Ajwaf Bab 2 di kiri dengan Fi'il Madhi-nya di kanan!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُحَوِّلْ",
        "rightLabel": "حَوَّلَ — يُحَوِّلُ"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُزَوِّرْ",
        "rightLabel": "زَوَّرَ — يُزَوِّرُ"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُجَوِّزْ",
        "rightLabel": "جَوَّزَ — يُجَوِّزُ"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُطَوِّلْ",
        "rightLabel": "طَوَّلَ — يُطَوِّلُ"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Fi'il Nahyi Ajwaf Bab 2 mengikuti pola لَا تُفَعِّلْ dengan wawu bertasydid tetap utuh."
  },
  {
    "id": "r2-b2-ajwaf-tap_word-1",
    "format": "tap_word",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari حَوَّلَ dalam kalimat berikut!",
    "tokens": [
      "أَجْرَى",
      "الطَّالِبُ",
      "تَحْوِيْلًا",
      "لِلنَّصِّ",
      "إِلَى",
      "الْإِنْدُوْنِيْسِيَّةِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Siswa itu melakukan pengubahan (penerjemahan) teks ke bahasa Indonesia.",
    "explanation": "تَحْوِيْلًا adalah Mashdar Qiyasi dari حَوَّلَ — يُحَوِّلُ (wazan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-ajwaf-tap_word-2",
    "format": "tap_word",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (زَوَّرَ)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari زَوَّرَ dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الْمُسْتَنَدُ",
      "مُزَوَّرٌ",
      "وَلَيْسَ",
      "أَصْلِيًّا"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Dokumen ini palsu (dipalsukan) dan bukan asli.",
    "explanation": "مُزَوَّرٌ adalah Isim Maf'ul dari زَوَّرَ — يُزَوِّرُ (wazan مُفَعَّلٌ)."
  },
  {
    "id": "r2-b2-ajwaf-tap_word-3",
    "format": "tap_word",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (جَوَّزَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل المضارع",
    "prompt": "Ketuk kata yang merupakan Fi'il Mudhari' dari جَوَّزَ dalam kalimat berikut!",
    "tokens": [
      "لَا",
      "يُجَوِّزُ",
      "الشَّرْعُ",
      "هَذَا",
      "الْعَمَلَ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Syariat tidak membolehkan perbuatan ini.",
    "explanation": "يُجَوِّزُ adalah Fi'il Mudhari' dari جَوَّزَ — يُجَوِّزُ (wazan يُفَعِّلُ)."
  },
  {
    "id": "r2-b2-ajwaf-tap_word-4",
    "format": "tap_word",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (طَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Ketuk bentuk Fi'il Nahyi dari طَوَّلَ dalam kalimat berikut!",
    "tokens": [
      "لَا تُطَوِّلْ",
      "فِي",
      "الْكَلَامِ",
      "يَا",
      "صَدِيْقِي"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Janganlah engkau berpanjang lebar dalam berbicara, wahai temanku.",
    "explanation": "لَا تُطَوِّلْ adalah Fi'il Nahyi dari طَوَّلَ — يُطَوِّلُ (wazan لَا تُفَعِّلْ)."
  },
  {
    "id": "r2-b2-ajwaf-tap_word-5",
    "format": "tap_word",
    "bina": "ajwaf",
    "binaBadge": "Ajwaf (حَوَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari حَوَّلَ dalam kalimat berikut!",
    "tokens": [
      "مِنْ",
      "فَضْلِكَ",
      "حَوِّلْ",
      "هَذِهِ",
      "الْوَرَقَةَ",
      "إِلَى",
      "الْمُدِيْرِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Tolong pindahkan (teruskan) kertas ini kepada direktur.",
    "explanation": "حَوِّلْ adalah Fi'il Amr dari حَوَّلَ — يُحَوِّلُ (wazan فَعِّلْ)."
  },
  {
    "id": "r2-b2-naqish-mcq-1",
    "format": "mcq",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pada Bab 2 wazan فَعَّلَ — يُفَعِّلُ, Mashdar untuk Fi'il Naqish wajib mengikuti wazan تَفْعِلَةً. Manakah Mashdar yang tepat dari رَبَّى?",
    "arabicCue": "رَبَّى — يُرَبِّي (المصدر: تَفْعِلَةً)",
    "options": [
      {
        "id": "a",
        "labelAr": "تَرْبِيَةً"
      },
      {
        "id": "b",
        "labelAr": "تَرْبِيْيًا"
      },
      {
        "id": "c",
        "labelAr": "تَرْبَايَةً"
      },
      {
        "id": "d",
        "labelAr": "مُرَبًّى"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Fi'il Naqish pada wazan فَعَّلَ wajib memakai mashdar berwazan تَفْعِلَةً sehingga رَبَّى → تَرْبِيَةً (bukan تَفْعِيْلًا)."
  },
  {
    "id": "r2-b2-naqish-mcq-2",
    "format": "mcq",
    "bina": "naqish",
    "binaBadge": "Naqish (صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Manakah bentuk Isim Fa'il nakirah (Isim Manqush) yang benar dari صَلَّى — يُصَلِّي?",
    "arabicCue": "صَلَّى — يُصَلِّي (اسم الفاعل)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُصَلِّيٌ"
      },
      {
        "id": "b",
        "labelAr": "مُصَلٍّ"
      },
      {
        "id": "c",
        "labelAr": "مُصَلًّى"
      },
      {
        "id": "d",
        "labelAr": "صَالٍ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Isim Fa'il nakirah dari صَلَّى berbentuk isim manqush sehingga ya' dibuang dan diberi tanwin kasrah: مُصَلٍّ."
  },
  {
    "id": "r2-b2-naqish-mcq-3",
    "format": "mcq",
    "bina": "naqish",
    "binaBadge": "Naqish (نَقَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Tanda mabni Fi'il Amr untuk Fi'il Naqish adalah membuang huruf illat (حذف حرف العلة). Manakah Fi'il Amr yang tepat dari نَقَّى?",
    "arabicCue": "نَقَّى — يُنَقِّي (فعل الأمر)",
    "options": [
      {
        "id": "a",
        "labelAr": "نَقِّيْ"
      },
      {
        "id": "b",
        "labelAr": "نَقَّ"
      },
      {
        "id": "c",
        "labelAr": "نَقِّ"
      },
      {
        "id": "d",
        "labelAr": "اِنْقِ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Pada Fi'il Amr Naqish Bab 2, huruf ya' di akhir dibuang sehingga tersisa kasrah di bawah tasydid: نَقِّ."
  },
  {
    "id": "r2-b2-naqish-mcq-4",
    "format": "mcq",
    "bina": "naqish",
    "binaBadge": "Naqish (سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول / المكان",
    "prompt": "Pada Fi'il Naqish Bab 2, manakah bentuk yang sama untuk Isim Maf'ul dan Isim Zaman/Makan/Mashdar Mim dari سَمَّى?",
    "arabicCue": "سَمَّى — يُسَمِّي (اسم المفعول / الزمان والمكان)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُسَمٍّ"
      },
      {
        "id": "b",
        "labelAr": "مُسَمُّوٌ"
      },
      {
        "id": "c",
        "labelAr": "مُسَمَّيٌ"
      },
      {
        "id": "d",
        "labelAr": "مُسَمًّى"
      }
    ],
    "correctOptionId": "d",
    "explanation": "Isim Maf'ul dan Isim Zaman/Makan/Mim dari سَمَّى berbentuk isim maqshur: مُسَمًّى."
  },
  {
    "id": "r2-b2-naqish-mcq-5",
    "format": "mcq",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى · صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Manakah pasangan Fi'il Nahyi yang tepat dari رَبَّى dan صَلَّى dengan kaidah حذف حرف العلة?",
    "arabicCue": "رَبَّى — يُرَبِّي  ·  صَلَّى — يُصَلِّي",
    "options": [
      {
        "id": "a",
        "labelAr": "لَا تُرَبِّ  ·  لَا تُصَلِّ"
      },
      {
        "id": "b",
        "labelAr": "لَا تُرَبِّيْ  ·  لَا تُصَلِّيْ"
      },
      {
        "id": "c",
        "labelAr": "لَا تَرْبِ  ·  لَا تَصْلِ"
      },
      {
        "id": "d",
        "labelAr": "لَا تُرَبَّ  ·  لَا تُصَلَّ"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Fi'il Nahyi Naqish Bab 2 majzum dengan membuang huruf ya' di akhir: لَا تُرَبِّ dan لَا تُصَلِّ."
  },
  {
    "id": "r2-b2-naqish-assemble-1",
    "format": "assemble",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar (wazan تَفْعِلَةً) dari Fi'il Naqish رَبَّى!",
    "rootCue": "رَبَّى — يُرَبِّي",
    "wazanCue": "تَفْعِلَةً",
    "targetAr": "تَرْبِيَةً",
    "correctTiles": [
      "تَ",
      "رْ",
      "بِ",
      "يَةً"
    ],
    "availableTiles": [
      "رْ",
      "يِ",
      "تَ",
      "بِ",
      "يَةً",
      "وْ"
    ],
    "explanation": "Mashdar dari رَبَّى mengikuti wazan تَفْعِلَةً: تَ + رْ + بِ + يَةً = تَرْبِيَةً."
  },
  {
    "id": "r2-b2-naqish-assemble-2",
    "format": "assemble",
    "bina": "naqish",
    "binaBadge": "Naqish (صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il nakirah (Isim Manqush) dari صَلَّى!",
    "rootCue": "صَلَّى — يُصَلِّي",
    "wazanCue": "مُفَعِّلٌ ← مُفَعٍّ",
    "targetAr": "مُصَلٍّ",
    "correctTiles": [
      "مُ",
      "صَ",
      "لٍّ"
    ],
    "availableTiles": [
      "لٍّ",
      "صَ",
      "مَ",
      "مُ",
      "لًّى"
    ],
    "explanation": "Isim Fa'il dari صَلَّى adalah مُصَلٍّ (مُ + صَ + لٍّ)."
  },
  {
    "id": "r2-b2-naqish-assemble-3",
    "format": "assemble",
    "bina": "naqish",
    "binaBadge": "Naqish (نَقَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Rakit bentuk Isim Maf'ul (Isim Maqshur) dari نَقَّى!",
    "rootCue": "نَقَّى — يُنَقِّي",
    "wazanCue": "مُفَعَّلٌ ← مُفَعًّى",
    "targetAr": "مُنَقًّى",
    "correctTiles": [
      "مُ",
      "نَ",
      "قًّى"
    ],
    "availableTiles": [
      "قٍّ",
      "مُ",
      "نِ",
      "قًّى",
      "نَ"
    ],
    "explanation": "Isim Maf'ul dari نَقَّى berbentuk isim maqshur: مُ + نَ + قًّى = مُنَقًّى."
  },
  {
    "id": "r2-b2-naqish-assemble-4",
    "format": "assemble",
    "bina": "naqish",
    "binaBadge": "Naqish (سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr (tanpa ya') dari سَمَّى!",
    "rootCue": "سَمَّى — يُسَمِّي",
    "wazanCue": "فَعِّلْ ← فَعِّ",
    "targetAr": "سَمِّ",
    "correctTiles": [
      "سَ",
      "مِّ"
    ],
    "availableTiles": [
      "مِّيْ",
      "سَ",
      "مَّ",
      "مِّ",
      "سُ"
    ],
    "explanation": "Fi'il Amr dari سَمَّى membuang ya': سَ + مِّ = سَمِّ."
  },
  {
    "id": "r2-b2-naqish-assemble-5",
    "format": "assemble",
    "bina": "naqish",
    "binaBadge": "Naqish (صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi (larangan) dari صَلَّى!",
    "rootCue": "صَلَّى — يُصَلِّي",
    "wazanCue": "لَا تُفَعِّلْ ← لَا تُفَعِّ",
    "targetAr": "لَا تُصَلِّ",
    "correctTiles": [
      "لَا",
      "تُصَلِّ"
    ],
    "availableTiles": [
      "تُصَلِّ",
      "تُصَلِّيْ",
      "لَا",
      "لَمْ",
      "صَلِّ"
    ],
    "explanation": "Fi'il Nahyi dari صَلَّى adalah لَا + تُصَلِّ (tanpa huruf ya').",
    "joinWithSpace": true
  },
  {
    "id": "r2-b2-naqish-matching-1",
    "format": "matching",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى)",
    "halaman": "Bab 2",
    "shighatTag": "4 Shighat Isim & Mashdar",
    "prompt": "Pasangkan 4 bentuk dari Fi'il Naqish رَبَّى dengan shighat Istilahinya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "تَرْبِيَةً",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p2",
        "leftAr": "مُرَبٍّ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p3",
        "leftAr": "مُرَبًّى",
        "rightLabel": "اسم المفعول (Isim Maf'ul)"
      },
      {
        "id": "p4",
        "leftAr": "رَبِّ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Pada Naqish رَبَّى: تَرْبِيَةً (Mashdar), مُرَبٍّ (Isim Fa'il), مُرَبًّى (Isim Maf'ul/Zaman/Makan/Mim), dan رَبِّ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-naqish-matching-2",
    "format": "matching",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى · صَلَّى · نَقَّى · سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Naqish Bab 2 dengan Mashdar berwazan تَفْعِلَةً!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "رَبَّى",
        "rightLabel": "تَرْبِيَةً"
      },
      {
        "id": "p2",
        "leftAr": "صَلَّى",
        "rightLabel": "تَصْلِيَةً"
      },
      {
        "id": "p3",
        "leftAr": "نَقَّى",
        "rightLabel": "تَنْقِيَةً"
      },
      {
        "id": "p4",
        "leftAr": "سَمَّى",
        "rightLabel": "تَسْمِيَةً"
      }
    ],
    "rightOrder": [
      "p4",
      "p2",
      "p1",
      "p3"
    ],
    "explanation": "Semua Fi'il Naqish Bab 2 berwazan mashdar تَفْعِلَةً: تَرْبِيَةً, تَصْلِيَةً, تَنْقِيَةً, تَسْمِيَةً."
  },
  {
    "id": "r2-b2-naqish-matching-3",
    "format": "matching",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى · صَلَّى · نَقَّى · سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Naqish (isim manqush) dengan Fi'il Madhi-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُرَبٍّ",
        "rightLabel": "رَبَّى — يُرَبِّي"
      },
      {
        "id": "p2",
        "leftAr": "مُصَلٍّ",
        "rightLabel": "صَلَّى — يُصَلِّي"
      },
      {
        "id": "p3",
        "leftAr": "مُنَقٍّ",
        "rightLabel": "نَقَّى — يُنَقِّي"
      },
      {
        "id": "p4",
        "leftAr": "مُسَمٍّ",
        "rightLabel": "سَمَّى — يُسَمِّي"
      }
    ],
    "rightOrder": [
      "p2",
      "p4",
      "p3",
      "p1"
    ],
    "explanation": "Isim Fa'il nakirah Naqish Bab 2: مُرَبٍّ, مُصَلٍّ, مُنَقٍّ, مُسَمٍّ."
  },
  {
    "id": "r2-b2-naqish-matching-4",
    "format": "matching",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى · صَلَّى · نَقَّى · سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Naqish (tanpa ya') dengan artinya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "رَبِّ",
        "rightLabel": "Didiklah!"
      },
      {
        "id": "p2",
        "leftAr": "صَلِّ",
        "rightLabel": "Shalatlah / bershalawatlah!"
      },
      {
        "id": "p3",
        "leftAr": "نَقِّ",
        "rightLabel": "Bersihkanlah!"
      },
      {
        "id": "p4",
        "leftAr": "سَمِّ",
        "rightLabel": "Namailah / sebutlah!"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Arti Fi'il Amr Naqish: رَبِّ (didiklah), صَلِّ (shalatlah), نَقِّ (bersihkanlah), سَمِّ (namailah)."
  },
  {
    "id": "r2-b2-naqish-matching-5",
    "format": "matching",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى · صَلَّى · نَقَّى · سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Naqish dengan Fi'il Mudhari'-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُرَبِّ",
        "rightLabel": "يُرَبِّي"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُصَلِّ",
        "rightLabel": "يُصَلِّي"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُنَقِّ",
        "rightLabel": "يُنَقِّي"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُسَمِّ",
        "rightLabel": "يُسَمِّي"
      }
    ],
    "rightOrder": [
      "p2",
      "p1",
      "p4",
      "p3"
    ],
    "explanation": "Fi'il Nahyi Naqish membuang huruf ya' dari bentuk mudhari' majzumnya."
  },
  {
    "id": "r2-b2-naqish-tap_word-1",
    "format": "tap_word",
    "bina": "naqish",
    "binaBadge": "Naqish (رَبَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari رَبَّى dalam kalimat berikut!",
    "tokens": [
      "الْوَالِدُ",
      "مُرَبٍّ",
      "لِأَبْنَائِهِ",
      "بِالرَّحْمَةِ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Ayah itu adalah pendidik bagi anak-anaknya dengan penuh kasih sayang.",
    "explanation": "مُرَبٍّ adalah Isim Fa'il nakirah (isim manqush) dari رَبَّى — يُرَبِّي."
  },
  {
    "id": "r2-b2-naqish-tap_word-2",
    "format": "tap_word",
    "bina": "naqish",
    "binaBadge": "Naqish (صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari صَلَّى dalam kalimat berikut!",
    "tokens": [
      "يَا",
      "أَخِي",
      "صَلِّ",
      "فِي",
      "الْمَسْجِدِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Wahai saudaraku, shalatlah di masjid.",
    "explanation": "صَلِّ adalah Fi'il Amr dari صَلَّى — يُصَلِّي (huruf ya' dibuang)."
  },
  {
    "id": "r2-b2-naqish-tap_word-3",
    "format": "tap_word",
    "bina": "naqish",
    "binaBadge": "Naqish (نَقَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari نَقَّى dalam kalimat berikut!",
    "tokens": [
      "نَقَّى",
      "الْعَامِلُ",
      "الْمَاءَ",
      "تَنْقِيَةً",
      "صَافِيَةً"
    ],
    "correctTokenIndex": 3,
    "sentenceTranslation": "Pekerja itu memurnikan air dengan pemurnian yang bersih.",
    "explanation": "تَنْقِيَةً adalah Mashdar berwazan تَفْعِلَةً dari نَقَّى — يُنَقِّي (berkedudukan maf'ul muthlaq)."
  },
  {
    "id": "r2-b2-naqish-tap_word-4",
    "format": "tap_word",
    "bina": "naqish",
    "binaBadge": "Naqish (سَمَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari سَمَّى dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الْكِتَابُ",
      "مُسَمًّى",
      "بِالْأَمْثِلَةِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Kitab ini dinamai Al-Amtsilah.",
    "explanation": "مُسَمًّى adalah Isim Maf'ul (isim maqshur) dari سَمَّى — يُسَمِّي."
  },
  {
    "id": "r2-b2-naqish-tap_word-5",
    "format": "tap_word",
    "bina": "naqish",
    "binaBadge": "Naqish (صَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Ketuk bentuk Fi'il Nahyi dari صَلَّى dalam kalimat berikut!",
    "tokens": [
      "لَا تُصَلِّ",
      "فِي",
      "مَكَانٍ",
      "نَجِسٍ"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Janganlah engkau shalat di tempat yang najis.",
    "explanation": "لَا تُصَلِّ adalah Fi'il Nahyi dari صَلَّى — يُصَلِّي (huruf ya' dibuang)."
  },
  {
    "id": "r2-b2-lafif_mafruq-mcq-1",
    "format": "mcq",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pada Bab 2 فَعَّلَ — يُفَعِّلُ, manakah bentuk Mashdar dan kaidah huruf wawu yang tepat untuk Lafif Mafruq وَصَّى?",
    "arabicCue": "وَصَّى — يُوَصِّي (المصدر: تَفْعِلَةً)",
    "options": [
      {
        "id": "a",
        "labelAr": "تَوْصِيَةً",
        "labelText": "Tetap tampak (wawu sukun)"
      },
      {
        "id": "b",
        "labelAr": "تَصِيَةً",
        "labelText": "Dibuang"
      },
      {
        "id": "c",
        "labelAr": "تَوْصِيْيًا",
        "labelText": "Wazan تَفْعِيْلًا"
      },
      {
        "id": "d",
        "labelAr": "إِيْصَاءً",
        "labelText": "Wazan إِفْعَالًا"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Pada wazan فَعَّلَ, huruf wawu awal Lafif Mafruq tetap utuh di semua shighat, sedangkan lam fi'il mengikuti kaidah Naqish: تَوْصِيَةً."
  },
  {
    "id": "r2-b2-lafif_mafruq-mcq-2",
    "format": "mcq",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَشَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Manakah bentuk Isim Fa'il nakirah (Isim Manqush) dari وَشَّى — يُوَشِّي?",
    "arabicCue": "وَشَّى — يُوَشِّي (اسم الفاعل)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُوَشٍّ"
      },
      {
        "id": "b",
        "labelAr": "مُوَشِّيٌ"
      },
      {
        "id": "c",
        "labelAr": "مُوَشًّى"
      },
      {
        "id": "d",
        "labelAr": "وَاشٍ"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Isim Fa'il nakirah Bab 2 dari وَشَّى berbentuk isim manqush dengan awalan mim dhammah: مُوَشٍّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-mcq-3",
    "format": "mcq",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَفَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Manakah Fi'il Amr yang tepat dari Lafif Mafruq وَفَّى — يُوَفِّي?",
    "arabicCue": "وَفَّى — يُوَفِّي (فعل الأمر)",
    "options": [
      {
        "id": "a",
        "labelAr": "فِ"
      },
      {
        "id": "b",
        "labelAr": "وَفِّيْ"
      },
      {
        "id": "c",
        "labelAr": "وَفِّ"
      },
      {
        "id": "d",
        "labelAr": "أَوْفِ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Fi'il Amr dari وَفَّى pada wazan فَعِّلْ mempertahankan wawu awal dan membuang ya' akhir: وَفِّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-mcq-4",
    "format": "mcq",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول / المكان",
    "prompt": "Manakah bentuk Isim Maf'ul / Zaman / Makan / Mim dari وَلَّى — يُوَلِّي?",
    "arabicCue": "وَلَّى — يُوَلِّي (اسم المفعول / المكان)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُوَلٍّ"
      },
      {
        "id": "b",
        "labelAr": "مُوَلًّى"
      },
      {
        "id": "c",
        "labelAr": "مَوْلًى"
      },
      {
        "id": "d",
        "labelAr": "تَوْلِيَةً"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Isim Maf'ul dan Isim Zaman/Makan/Mim dari وَلَّى berbentuk isim maqshur: مُوَلًّى."
  },
  {
    "id": "r2-b2-lafif_mafruq-mcq-5",
    "format": "mcq",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى · وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Manakah pasangan Fi'il Nahyi yang tepat dari وَصَّى dan وَلَّى?",
    "arabicCue": "وَصَّى — يُوَصِّي  ·  وَلَّى — يُوَلِّي",
    "options": [
      {
        "id": "a",
        "labelAr": "لَا تُوَصِّيْ  ·  لَا تُوَلِّيْ"
      },
      {
        "id": "b",
        "labelAr": "لَا تَصِ  ·  لَا تَلِ"
      },
      {
        "id": "c",
        "labelAr": "لَا تُوَصِّ  ·  لَا تُوَلِّ"
      },
      {
        "id": "d",
        "labelAr": "لَا تُوَصَّ  ·  لَا تُوَلَّ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Fi'il Nahyi Lafif Mafruq Bab 2 mempertahankan wawu awal dan membuang ya' akhir: لَا تُوَصِّ dan لَا تُوَلِّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-assemble-1",
    "format": "assemble",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar (wazan تَفْعِلَةً) dari وَصَّى!",
    "rootCue": "وَصَّى — يُوَصِّي",
    "wazanCue": "تَفْعِلَةً",
    "targetAr": "تَوْصِيَةً",
    "correctTiles": [
      "تَ",
      "وْ",
      "صِ",
      "يَةً"
    ],
    "availableTiles": [
      "صِ",
      "يَةً",
      "وْ",
      "تَ",
      "صُ",
      "ا"
    ],
    "explanation": "Mashdar dari وَصَّى adalah تَ + وْ + صِ + يَةً = تَوْصِيَةً."
  },
  {
    "id": "r2-b2-lafif_mafruq-assemble-2",
    "format": "assemble",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَفَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il nakirah dari وَفَّى!",
    "rootCue": "وَفَّى — يُوَفِّي",
    "wazanCue": "مُفَعٍّ",
    "targetAr": "مُوَفٍّ",
    "correctTiles": [
      "مُ",
      "وَ",
      "فٍّ"
    ],
    "availableTiles": [
      "فٍّ",
      "وَ",
      "مُ",
      "فًّى",
      "يَ"
    ],
    "explanation": "Isim Fa'il dari وَفَّى adalah مُ + وَ + فٍّ = مُوَفٍّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-assemble-3",
    "format": "assemble",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَشَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Rakit bentuk Isim Maf'ul (Isim Maqshur) dari وَشَّى!",
    "rootCue": "وَشَّى — يُوَشِّي",
    "wazanCue": "مُفَعًّى",
    "targetAr": "مُوَشًّى",
    "correctTiles": [
      "مُ",
      "وَ",
      "شًّى"
    ],
    "availableTiles": [
      "شًّى",
      "مُ",
      "وَ",
      "شٍّ",
      "تَ"
    ],
    "explanation": "Isim Maf'ul dari وَشَّى adalah مُ + وَ + شًّى = مُوَشًّى."
  },
  {
    "id": "r2-b2-lafif_mafruq-assemble-4",
    "format": "assemble",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr dari وَلَّى!",
    "rootCue": "وَلَّى — يُوَلِّي",
    "wazanCue": "فَعِّ",
    "targetAr": "وَلِّ",
    "correctTiles": [
      "وَ",
      "لِّ"
    ],
    "availableTiles": [
      "لِّيْ",
      "وَ",
      "لِّ",
      "لَّ",
      "مُ"
    ],
    "explanation": "Fi'il Amr dari وَلَّى membuang ya' akhir: وَ + لِّ = وَلِّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-assemble-5",
    "format": "assemble",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَفَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari وَفَّى!",
    "rootCue": "وَفَّى — يُوَفِّي",
    "wazanCue": "لَا تُفَعِّ",
    "targetAr": "لَا تُوَفِّ",
    "correctTiles": [
      "لَا",
      "تُوَفِّ"
    ],
    "availableTiles": [
      "تُوَفِّ",
      "تُوَفِّيْ",
      "لَا",
      "لَمْ",
      "وَفِّ"
    ],
    "explanation": "Fi'il Nahyi dari وَفَّى adalah لَا + تُوَفِّ.",
    "joinWithSpace": true
  },
  {
    "id": "r2-b2-lafif_mafruq-matching-1",
    "format": "matching",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى)",
    "halaman": "Bab 2",
    "shighatTag": "4 Shighat",
    "prompt": "Pasangkan 4 bentuk dari Lafif Mafruq وَصَّى dengan nama shighatnya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "تَوْصِيَةً",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p2",
        "leftAr": "مُوَصٍّ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p3",
        "leftAr": "مُوَصًّى",
        "rightLabel": "اسم المفعول (Isim Maf'ul)"
      },
      {
        "id": "p4",
        "leftAr": "وَصِّ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Pada وَصَّى: تَوْصِيَةً (Mashdar), مُوَصٍّ (Isim Fa'il), مُوَصًّى (Isim Maf'ul), dan وَصِّ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-lafif_mafruq-matching-2",
    "format": "matching",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى · وَشَّى · وَفَّى · وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Lafif Mafruq dengan Mashdar-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "وَصَّى",
        "rightLabel": "تَوْصِيَةً"
      },
      {
        "id": "p2",
        "leftAr": "وَشَّى",
        "rightLabel": "تَوْشِيَةً"
      },
      {
        "id": "p3",
        "leftAr": "وَفَّى",
        "rightLabel": "تَوْفِيَةً"
      },
      {
        "id": "p4",
        "leftAr": "وَلَّى",
        "rightLabel": "تَوْلِيَةً"
      }
    ],
    "rightOrder": [
      "p2",
      "p4",
      "p1",
      "p3"
    ],
    "explanation": "Keempat Lafif Mafruq Bab 2 berwazan mashdar تَفْعِلَةً: تَوْصِيَةً, تَوْشِيَةً, تَوْفِيَةً, تَوْلِيَةً."
  },
  {
    "id": "r2-b2-lafif_mafruq-matching-3",
    "format": "matching",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى · وَشَّى · وَفَّى · وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Lafif Mafruq dengan Fi'il Mudhari'-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُوَصٍّ",
        "rightLabel": "يُوَصِّي"
      },
      {
        "id": "p2",
        "leftAr": "مُوَشٍّ",
        "rightLabel": "يُوَشِّي"
      },
      {
        "id": "p3",
        "leftAr": "مُوَفٍّ",
        "rightLabel": "يُوَفِّي"
      },
      {
        "id": "p4",
        "leftAr": "مُوَلٍّ",
        "rightLabel": "يُوَلِّي"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Isim Fa'il nakirah Lafif Mafruq Bab 2 berbentuk isim manqush: مُوَصٍّ, مُوَشٍّ, مُوَفٍّ, مُوَلٍّ."
  },
  {
    "id": "r2-b2-lafif_mafruq-matching-4",
    "format": "matching",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى · وَشَّى · وَفَّى · وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Lafif Mafruq dengan Fi'il Madhi-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "وَصِّ",
        "rightLabel": "وَصَّى"
      },
      {
        "id": "p2",
        "leftAr": "وَشِّ",
        "rightLabel": "وَشَّى"
      },
      {
        "id": "p3",
        "leftAr": "وَفِّ",
        "rightLabel": "وَفَّى"
      },
      {
        "id": "p4",
        "leftAr": "وَلِّ",
        "rightLabel": "وَلَّى"
      }
    ],
    "rightOrder": [
      "p4",
      "p3",
      "p2",
      "p1"
    ],
    "explanation": "Fi'il Amr Lafif Mafruq Bab 2: وَصِّ, وَشِّ, وَفِّ, وَلِّ (wawu utuh, ya' gugur)."
  },
  {
    "id": "r2-b2-lafif_mafruq-matching-5",
    "format": "matching",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى · وَشَّى · وَفَّى · وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Lafif Mafruq dengan artinya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُوَصِّ",
        "rightLabel": "Jangan berpesan!"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُوَشِّ",
        "rightLabel": "Jangan menghias / menyulam!"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُوَفِّ",
        "rightLabel": "Jangan menyempurnakan!"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُوَلِّ",
        "rightLabel": "Jangan berpaling / menyerahkan!"
      }
    ],
    "rightOrder": [
      "p3",
      "p4",
      "p1",
      "p2"
    ],
    "explanation": "Semua Fi'il Nahyi Lafif Mafruq Bab 2 majzum dengan membuang ya' di akhir."
  },
  {
    "id": "r2-b2-lafif_mafruq-tap_word-1",
    "format": "tap_word",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari وَصَّى dalam kalimat berikut!",
    "tokens": [
      "وَصِّ",
      "أَخَاكَ",
      "بِالصَّبْرِ",
      "وَالْحَقِّ"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Berpesanlah kepada saudaramu dengan kesabaran dan kebenaran.",
    "explanation": "وَصِّ adalah Fi'il Amr dari وَصَّى — يُوَصِّي (ya' akhir dibuang)."
  },
  {
    "id": "r2-b2-lafif_mafruq-tap_word-2",
    "format": "tap_word",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَفَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari وَفَّى dalam kalimat berikut!",
    "tokens": [
      "التَّاجِرُ",
      "مُوَفٍّ",
      "بِعَهْدِهِ",
      "مَعَ",
      "النَّاسِ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Pedagang itu menepati janjinya terhadap orang-orang.",
    "explanation": "مُوَفٍّ adalah Isim Fa'il (isim manqush) dari وَفَّى — يُوَفِّي."
  },
  {
    "id": "r2-b2-lafif_mafruq-tap_word-3",
    "format": "tap_word",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَشَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari وَشَّى dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الثَّوْبُ",
      "مُوَشًّى",
      "بِخَيْطٍ",
      "جَمِيْلٍ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Baju ini dihias/disulam dengan benang yang indah.",
    "explanation": "مُوَشًّى adalah Isim Maf'ul (isim maqshur) dari وَشَّى — يُوَشِّي."
  },
  {
    "id": "r2-b2-lafif_mafruq-tap_word-4",
    "format": "tap_word",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَلَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Ketuk bentuk Fi'il Nahyi dari وَلَّى dalam kalimat berikut!",
    "tokens": [
      "يَا",
      "أَخِي",
      "لَا تُوَلِّ",
      "عَنِ",
      "الْحَقِّ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Wahai saudaraku, janganlah engkau berpaling dari kebenaran.",
    "explanation": "لَا تُوَلِّ adalah Fi'il Nahyi dari وَلَّى — يُوَلِّي (ya' akhir dibuang)."
  },
  {
    "id": "r2-b2-lafif_mafruq-tap_word-5",
    "format": "tap_word",
    "bina": "lafif_mafruq",
    "binaBadge": "Lafif Mafruq (وَصَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari وَصَّى dalam kalimat berikut!",
    "tokens": [
      "أَخَذْتُ",
      "تَوْصِيَةً",
      "نَافِعَةً",
      "مِنْ",
      "أُسْتَاذِي"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Aku menerima wasiat/pesan yang bermanfaat dari guruku.",
    "explanation": "تَوْصِيَةً adalah Mashdar berwazan تَفْعِلَةً dari وَصَّى — يُوَصِّي."
  },
  {
    "id": "r2-b2-lafif_maqrun-mcq-1",
    "format": "mcq",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Manakah bentuk Mashdar (wazan تَفْعِلَةً) yang tepat dari Lafif Maqrun قَوَّى — يُقَوِّي?",
    "arabicCue": "قَوَّى — يُقَوِّي (المصدر: تَفْعِلَةً)",
    "options": [
      {
        "id": "a",
        "labelAr": "تَقْوِيَةً"
      },
      {
        "id": "b",
        "labelAr": "تَقْوِيْيًا"
      },
      {
        "id": "c",
        "labelAr": "تَقَاوِيًا"
      },
      {
        "id": "d",
        "labelAr": "مُقَوًّى"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Lafif Maqrun pada Bab 2 mengikuti wazan تَفْعِلَةً: قَوَّى → تَقْوِيَةً (wawu 'ain fi'il tetap utuh)."
  },
  {
    "id": "r2-b2-lafif_maqrun-mcq-2",
    "format": "mcq",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Manakah Isim Fa'il nakirah (Isim Manqush) yang benar dari سَوَّى — يُسَوِّي?",
    "arabicCue": "سَوَّى — يُسَوِّي (اسم الفاعل)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُسَوِّيٌ"
      },
      {
        "id": "b",
        "labelAr": "مُسَوٍّ"
      },
      {
        "id": "c",
        "labelAr": "مُسَوًّى"
      },
      {
        "id": "d",
        "labelAr": "سَاوٍ"
      }
    ],
    "correctOptionId": "b",
    "explanation": "Isim Fa'il nakirah dari سَوَّى berbentuk isim manqush bertanwin kasrah: مُسَوٍّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-mcq-3",
    "format": "mcq",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (لَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Manakah Fi'il Amr yang tepat dari لَوَّى — يُلَوِّي (tanpa ya')?",
    "arabicCue": "لَوَّى — يُلَوِّي (فعل الأمر)",
    "options": [
      {
        "id": "a",
        "labelAr": "لَوِّيْ"
      },
      {
        "id": "b",
        "labelAr": "اِلْوِ"
      },
      {
        "id": "c",
        "labelAr": "لَوِّ"
      },
      {
        "id": "d",
        "labelAr": "لَوَّ"
      }
    ],
    "correctOptionId": "c",
    "explanation": "Fi'il Amr dari لَوَّى membuang ya' akhir sehingga tersisa kasrah di bawah tasydid: لَوِّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-mcq-4",
    "format": "mcq",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (غَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول / المكان",
    "prompt": "Manakah bentuk Isim Maf'ul dan Isim Zaman/Makan/Mim dari غَوَّى — يُغَوِّي?",
    "arabicCue": "غَوَّى — يُغَوِّي (اسم المفعول / المكان)",
    "options": [
      {
        "id": "a",
        "labelAr": "مُغَوٍّ"
      },
      {
        "id": "b",
        "labelAr": "مَغْوًى"
      },
      {
        "id": "c",
        "labelAr": "مُغَوِّيٌ"
      },
      {
        "id": "d",
        "labelAr": "مُغَوًّى"
      }
    ],
    "correctOptionId": "d",
    "explanation": "Isim Maf'ul dan Zaman/Makan/Mim dari غَوَّى berbentuk isim maqshur: مُغَوًّى."
  },
  {
    "id": "r2-b2-lafif_maqrun-mcq-5",
    "format": "mcq",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى · سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Manakah pasangan Fi'il Nahyi yang tepat dari قَوَّى dan سَوَّى?",
    "arabicCue": "قَوَّى — يُقَوِّي  ·  سَوَّى — يُسَوِّي",
    "options": [
      {
        "id": "a",
        "labelAr": "لَا تُقَوِّ  ·  لَا تُسَوِّ"
      },
      {
        "id": "b",
        "labelAr": "لَا تُقَوِّيْ  ·  لَا تُسَوِّيْ"
      },
      {
        "id": "c",
        "labelAr": "لَا تَقْوِ  ·  لَا تَسْوِ"
      },
      {
        "id": "d",
        "labelAr": "لَا تُقَوَّ  ·  لَا تُسَوَّ"
      }
    ],
    "correctOptionId": "a",
    "explanation": "Fi'il Nahyi Lafif Maqrun Bab 2 membuang huruf ya' akhir: لَا تُقَوِّ dan لَا تُسَوِّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-assemble-1",
    "format": "assemble",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Rakit bentuk Mashdar (wazan تَفْعِلَةً) dari قَوَّى!",
    "rootCue": "قَوَّى — يُقَوِّي",
    "wazanCue": "تَفْعِلَةً",
    "targetAr": "تَقْوِيَةً",
    "correctTiles": [
      "تَ",
      "قْ",
      "وِ",
      "يَةً"
    ],
    "availableTiles": [
      "وِ",
      "قْ",
      "تَ",
      "يَةً",
      "يَ",
      "مُ"
    ],
    "explanation": "Mashdar dari قَوَّى adalah تَ + قْ + وِ + يَةً = تَقْوِيَةً."
  },
  {
    "id": "r2-b2-lafif_maqrun-assemble-2",
    "format": "assemble",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (غَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Rakit bentuk Isim Fa'il nakirah dari غَوَّى!",
    "rootCue": "غَوَّى — يُغَوِّي",
    "wazanCue": "مُفَعٍّ",
    "targetAr": "مُغَوٍّ",
    "correctTiles": [
      "مُ",
      "غَ",
      "وٍّ"
    ],
    "availableTiles": [
      "وٍّ",
      "غَ",
      "مُ",
      "وًّى",
      "يَ"
    ],
    "explanation": "Isim Fa'il dari غَوَّى adalah مُ + غَ + وٍّ = مُغَوٍّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-assemble-3",
    "format": "assemble",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Rakit bentuk Isim Maf'ul (Isim Maqshur) dari سَوَّى!",
    "rootCue": "سَوَّى — يُسَوِّي",
    "wazanCue": "مُفَعًّى",
    "targetAr": "مُسَوًّى",
    "correctTiles": [
      "مُ",
      "سَ",
      "وًّى"
    ],
    "availableTiles": [
      "سَ",
      "وًّى",
      "مُ",
      "وٍّ",
      "تَ"
    ],
    "explanation": "Isim Maf'ul dari سَوَّى adalah مُ + سَ + وًّى = مُسَوًّى."
  },
  {
    "id": "r2-b2-lafif_maqrun-assemble-4",
    "format": "assemble",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Rakit bentuk Fi'il Amr (tanpa ya') dari قَوَّى!",
    "rootCue": "قَوَّى — يُقَوِّي",
    "wazanCue": "فَعِّ",
    "targetAr": "قَوِّ",
    "correctTiles": [
      "قَ",
      "وِّ"
    ],
    "availableTiles": [
      "وِّيْ",
      "قَ",
      "وِّ",
      "وَّ",
      "مُ"
    ],
    "explanation": "Fi'il Amr dari قَوَّى membuang ya' akhir: قَ + وِّ = قَوِّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-assemble-5",
    "format": "assemble",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (لَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Rakit bentuk Fi'il Nahyi dari لَوَّى!",
    "rootCue": "لَوَّى — يُلَوِّي",
    "wazanCue": "لَا تُفَعِّ",
    "targetAr": "لَا تُلَوِّ",
    "correctTiles": [
      "لَا",
      "تُلَوِّ"
    ],
    "availableTiles": [
      "تُلَوِّ",
      "تُلَوِّيْ",
      "لَا",
      "لَمْ",
      "لَوِّ"
    ],
    "explanation": "Fi'il Nahyi dari لَوَّى adalah لَا + تُلَوِّ.",
    "joinWithSpace": true
  },
  {
    "id": "r2-b2-lafif_maqrun-matching-1",
    "format": "matching",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "4 Shighat",
    "prompt": "Pasangkan 4 bentuk dari Lafif Maqrun قَوَّى dengan nama shighatnya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "تَقْوِيَةً",
        "rightLabel": "المصدر (Mashdar)"
      },
      {
        "id": "p2",
        "leftAr": "مُقَوٍّ",
        "rightLabel": "اسم الفاعل (Isim Fa'il)"
      },
      {
        "id": "p3",
        "leftAr": "مُقَوًّى",
        "rightLabel": "اسم المفعول (Isim Maf'ul)"
      },
      {
        "id": "p4",
        "leftAr": "قَوِّ",
        "rightLabel": "فعل الأمر (Fi'il Amr)"
      }
    ],
    "rightOrder": [
      "p3",
      "p4",
      "p1",
      "p2"
    ],
    "explanation": "Pada قَوَّى: تَقْوِيَةً (Mashdar), مُقَوٍّ (Isim Fa'il), مُقَوًّى (Isim Maf'ul), dan قَوِّ (Fi'il Amr)."
  },
  {
    "id": "r2-b2-lafif_maqrun-matching-2",
    "format": "matching",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى · لَوَّى · غَوَّى · سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Pasangkan 4 Fi'il Lafif Maqrun dengan Mashdar-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "قَوَّى",
        "rightLabel": "تَقْوِيَةً"
      },
      {
        "id": "p2",
        "leftAr": "لَوَّى",
        "rightLabel": "تَلْوِيَةً"
      },
      {
        "id": "p3",
        "leftAr": "غَوَّى",
        "rightLabel": "تَغْوِيَةً"
      },
      {
        "id": "p4",
        "leftAr": "سَوَّى",
        "rightLabel": "تَسْوِيَةً"
      }
    ],
    "rightOrder": [
      "p4",
      "p1",
      "p2",
      "p3"
    ],
    "explanation": "Keempat Lafif Maqrun Bab 2 berwazan mashdar تَفْعِلَةً: تَقْوِيَةً, تَلْوِيَةً, تَغْوِيَةً, تَسْوِيَةً."
  },
  {
    "id": "r2-b2-lafif_maqrun-matching-3",
    "format": "matching",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى · لَوَّى · غَوَّى · سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Lafif Maqrun dengan Fi'il Madhi-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُقَوٍّ",
        "rightLabel": "قَوَّى — يُقَوِّي"
      },
      {
        "id": "p2",
        "leftAr": "مُلَوٍّ",
        "rightLabel": "لَوَّى — يُلَوِّي"
      },
      {
        "id": "p3",
        "leftAr": "مُغَوٍّ",
        "rightLabel": "غَوَّى — يُغَوِّي"
      },
      {
        "id": "p4",
        "leftAr": "مُسَوٍّ",
        "rightLabel": "سَوَّى — يُسَوِّي"
      }
    ],
    "rightOrder": [
      "p2",
      "p3",
      "p4",
      "p1"
    ],
    "explanation": "Isim Fa'il nakirah Lafif Maqrun Bab 2: مُقَوٍّ, مُلَوٍّ, مُغَوٍّ, مُسَوٍّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-matching-4",
    "format": "matching",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى · لَوَّى · غَوَّى · سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Lafif Maqrun dengan artinya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "قَوِّ",
        "rightLabel": "Kuatkanlah!"
      },
      {
        "id": "p2",
        "leftAr": "لَوِّ",
        "rightLabel": "Belokkanlah / putarlah!"
      },
      {
        "id": "p3",
        "leftAr": "غَوِّ",
        "rightLabel": "Sesatkanlah!"
      },
      {
        "id": "p4",
        "leftAr": "سَوِّ",
        "rightLabel": "Ratakanlah / sempurnakanlah!"
      }
    ],
    "rightOrder": [
      "p3",
      "p2",
      "p1",
      "p4"
    ],
    "explanation": "Fi'il Amr Lafif Maqrun membuang ya' akhir: قَوِّ, لَوِّ, غَوِّ, سَوِّ."
  },
  {
    "id": "r2-b2-lafif_maqrun-matching-5",
    "format": "matching",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى · لَوَّى · غَوَّى · سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Pasangkan 4 Fi'il Nahyi Lafif Maqrun dengan Fi'il Mudhari'-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "لَا تُقَوِّ",
        "rightLabel": "يُقَوِّي"
      },
      {
        "id": "p2",
        "leftAr": "لَا تُلَوِّ",
        "rightLabel": "يُلَوِّي"
      },
      {
        "id": "p3",
        "leftAr": "لَا تُغَوِّ",
        "rightLabel": "يُغَوِّي"
      },
      {
        "id": "p4",
        "leftAr": "لَا تُسَوِّ",
        "rightLabel": "يُسَوِّي"
      }
    ],
    "rightOrder": [
      "p4",
      "p3",
      "p1",
      "p2"
    ],
    "explanation": "Fi'il Nahyi Lafif Maqrun majzum dengan membuang ya' akhir."
  },
  {
    "id": "r2-b2-lafif_maqrun-tap_word-1",
    "format": "tap_word",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Ketuk kata yang merupakan Fi'il Amr dari قَوَّى dalam kalimat berikut!",
    "tokens": [
      "اللَّهُمَّ",
      "قَوِّ",
      "إِيْمَانَنَا",
      "بِالطَّاعَةِ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Ya Allah, kuatkanlah iman kami dengan ketaatan.",
    "explanation": "قَوِّ adalah Fi'il Amr dari قَوَّى — يُقَوِّي (ya' akhir dibuang)."
  },
  {
    "id": "r2-b2-lafif_maqrun-tap_word-2",
    "format": "tap_word",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Ketuk kata yang merupakan Mashdar dari سَوَّى dalam kalimat berikut!",
    "tokens": [
      "نُرِيْدُ",
      "تَسْوِيَةً",
      "عَادِلَةً",
      "بَيْنَ",
      "الْفَرِيْقَيْنِ"
    ],
    "correctTokenIndex": 1,
    "sentenceTranslation": "Kami menginginkan penyelesaian/perataan yang adil di antara kedua pihak.",
    "explanation": "تَسْوِيَةً adalah Mashdar berwazan تَفْعِلَةً dari سَوَّى — يُسَوِّي."
  },
  {
    "id": "r2-b2-lafif_maqrun-tap_word-3",
    "format": "tap_word",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (قَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Ketuk kata yang merupakan Isim Fa'il dari قَوَّى dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الدَّوَاءُ",
      "مُقَوٍّ",
      "لِلْجِسْمِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Obat ini menguatkan tubuh.",
    "explanation": "مُقَوٍّ adalah Isim Fa'il nakirah (isim manqush) dari قَوَّى — يُقَوِّي."
  },
  {
    "id": "r2-b2-lafif_maqrun-tap_word-4",
    "format": "tap_word",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (غَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "الفعل الناهي",
    "prompt": "Ketuk bentuk Fi'il Nahyi dari غَوَّى dalam kalimat berikut!",
    "tokens": [
      "لَا تُغَوِّ",
      "النَّاسَ",
      "بِالْبَاطِلِ"
    ],
    "correctTokenIndex": 0,
    "sentenceTranslation": "Janganlah engkau menyesatkan manusia dengan kebatilan.",
    "explanation": "لَا تُغَوِّ adalah Fi'il Nahyi dari غَوَّى — يُغَوِّي."
  },
  {
    "id": "r2-b2-lafif_maqrun-tap_word-5",
    "format": "tap_word",
    "bina": "lafif_maqrun",
    "binaBadge": "Lafif Maqrun (سَوَّى)",
    "halaman": "Bab 2",
    "shighatTag": "اسم المفعول",
    "prompt": "Ketuk kata yang merupakan Isim Maf'ul dari سَوَّى dalam kalimat berikut!",
    "tokens": [
      "هَذَا",
      "الطَّرِيْقُ",
      "مُسَوًّى",
      "لِلْمَشْيِ"
    ],
    "correctTokenIndex": 2,
    "sentenceTranslation": "Jalan ini diratakan untuk berjalan.",
    "explanation": "مُسَوًّى adalah Isim Maf'ul (isim maqshur) dari سَوَّى — يُسَوِّي."
  },
  {
    "id": "r2-b2-campuran-matching-1",
    "format": "matching",
    "bina": "campuran",
    "binaBadge": "Campuran 4 Bina' (فَعَّلَ)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر (تَفْعِيْلًا)",
    "prompt": "Pasangkan 4 Fi'il Bab 2 lintas bina' (Shahih, Mudha'af, Mitsal, Ajwaf) dengan Mashdar-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "فَرَّحَ",
        "rightLabel": "تَفْرِيْحًا (Shahih)"
      },
      {
        "id": "p2",
        "leftAr": "كَرَّرَ",
        "rightLabel": "تَكْرِيْرًا (Mudha'af)"
      },
      {
        "id": "p3",
        "leftAr": "وَحَّدَ",
        "rightLabel": "تَوْحِيْدًا (Mitsal)"
      },
      {
        "id": "p4",
        "leftAr": "حَوَّلَ",
        "rightLabel": "تَحْوِيْلًا (Ajwaf)"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Keempat bina' non-mu'tal akhir pada Bab 2 (Shahih, Mudha'af, Mitsal, Ajwaf) memakai mashdar berwazan تَفْعِيْلًا."
  },
  {
    "id": "r2-b2-campuran-matching-2",
    "format": "matching",
    "bina": "campuran",
    "binaBadge": "Campuran 4 Bina' (تَفْعِيْلًا vs تَفْعِلَةً)",
    "halaman": "Bab 2",
    "shighatTag": "المصدر",
    "prompt": "Bandingkan Mashdar تَفْعِيْلًا (Shahih) dengan تَفْعِلَةً (Naqish & Lafif)!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "دَخَّلَ",
        "rightLabel": "تَدْخِيْلًا (Shahih)"
      },
      {
        "id": "p2",
        "leftAr": "رَبَّى",
        "rightLabel": "تَرْبِيَةً (Naqish)"
      },
      {
        "id": "p3",
        "leftAr": "وَصَّى",
        "rightLabel": "تَوْصِيَةً (Lafif Mafruq)"
      },
      {
        "id": "p4",
        "leftAr": "قَوَّى",
        "rightLabel": "تَقْوِيَةً (Lafif Maqrun)"
      }
    ],
    "rightOrder": [
      "p4",
      "p2",
      "p1",
      "p3"
    ],
    "explanation": "Shahih memakai تَفْعِيْلًا (تَدْخِيْلًا), sedangkan Naqish, Lafif Mafruq, dan Lafif Maqrun wajib memakai تَفْعِلَةً."
  },
  {
    "id": "r2-b2-campuran-matching-3",
    "format": "matching",
    "bina": "campuran",
    "binaBadge": "Campuran 4 Bina' (اسم الفاعل)",
    "halaman": "Bab 2",
    "shighatTag": "اسم الفاعل",
    "prompt": "Pasangkan 4 Isim Fa'il Bab 2 lintas bina' dengan Fi'il Madhi dan jenis bina'-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "مُمَدِّدٌ",
        "rightLabel": "مَدَّدَ (Mudha'af)"
      },
      {
        "id": "p2",
        "leftAr": "مُيَسِّرٌ",
        "rightLabel": "يَسَّرَ (Mitsal)"
      },
      {
        "id": "p3",
        "leftAr": "مُزَوِّرٌ",
        "rightLabel": "زَوَّرَ (Ajwaf)"
      },
      {
        "id": "p4",
        "leftAr": "مُصَلٍّ",
        "rightLabel": "صَلَّى (Naqish)"
      }
    ],
    "rightOrder": [
      "p2",
      "p4",
      "p1",
      "p3"
    ],
    "explanation": "Mudha'af, Mitsal, dan Ajwaf berpola مُفَعِّلٌ lengkap, sedangkan Naqish berbentuk isim manqush: مُصَلٍّ."
  },
  {
    "id": "r2-b2-campuran-matching-4",
    "format": "matching",
    "bina": "campuran",
    "binaBadge": "Campuran 4 Bina' (فعل الأمر)",
    "halaman": "Bab 2",
    "shighatTag": "فعل الأمر",
    "prompt": "Pasangkan 4 Fi'il Amr Bab 2 lintas bina' dengan jenis bina' dan tanda mabni-nya!",
    "pairs": [
      {
        "id": "p1",
        "leftAr": "طَوِّلْ",
        "rightLabel": "Ajwaf (sukun di akhir)"
      },
      {
        "id": "p2",
        "leftAr": "نَقِّ",
        "rightLabel": "Naqish (hapus ya')"
      },
      {
        "id": "p3",
        "leftAr": "وَفِّ",
        "rightLabel": "Lafif Mafruq (hapus ya')"
      },
      {
        "id": "p4",
        "leftAr": "سَوِّ",
        "rightLabel": "Lafif Maqrun (hapus ya')"
      }
    ],
    "rightOrder": [
      "p3",
      "p1",
      "p4",
      "p2"
    ],
    "explanation": "Ajwaf tetap mabni sukun (طَوِّلْ), sedangkan Naqish, Lafif Mafruq, dan Lafif Maqrun mabni dengan membuang huruf illat ya'."
  }
];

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
    return { ...q, options: shuffleArray(q.options) };
  }
  if (q.format === 'assemble') {
    return { ...q, availableTiles: shuffleArray(q.availableTiles) };
  }
  if (q.format === 'matching') {
    const pairs = shuffleArray(q.pairs);
    let rightOrder = shuffleArray(pairs.map((p) => p.id));
    if (pairs.length > 1 && rightOrder.every((id, idx) => id === pairs[idx].id)) {
      rightOrder = [...rightOrder.slice(1), rightOrder[0]];
    }
    return { ...q, pairs, rightOrder };
  }
  return q;
}

export function sampleReguler2Bab2ExamQuestions(
  scope: Reguler2ExamScope,
  formatFilter: Reguler2ExamFormat,
  count: number = REGULER2_QUESTIONS_PER_FORMAT,
  externalSeenIds?: ReadonlySet<string>
): Reguler2ExamQuestion[] {
  const formatPool = ALL_REGULER2_BAB2_EXAM_QUESTIONS.filter((q) => q.format === formatFilter);
  const recentSet = externalSeenIds ?? new Set<string>();

  if (scope !== 'all') {
    const binaPool = formatPool.filter((q) => q.bina === scope);
    const ordered = [
      ...shuffleArray(binaPool.filter((q) => !recentSet.has(q.id))),
      ...shuffleArray(binaPool.filter((q) => recentSet.has(q.id))),
    ];
    return shuffleArray(ordered.slice(0, count)).map(randomizeQuestionInternals);
  }

  const picked: Reguler2ExamQuestion[] = [];
  const usedIds = new Set<string>();

  if (formatFilter === 'matching' && count > 1) {
    const campuranPool = formatPool.filter((q) => q.bina === 'campuran');
    const unseenCampuran = shuffleArray(campuranPool.filter((q) => !recentSet.has(q.id)));
    const fallbackCampuran = shuffleArray(campuranPool.filter((q) => recentSet.has(q.id)));
    const campuranCandidate = unseenCampuran[0] ?? fallbackCampuran[0];
    if (campuranCandidate) {
      picked.push(campuranCandidate);
      usedIds.add(campuranCandidate.id);
    }
  }

  for (const bina of shuffleArray(BAB2_BINA_LIST)) {
    if (picked.length >= count) break;
    const binaAll = formatPool.filter((q) => q.bina === bina);
    const unseenBina = shuffleArray(binaAll.filter((q) => !recentSet.has(q.id)));
    const fallbackBina = shuffleArray(binaAll.filter((q) => recentSet.has(q.id)));
    const candidate = unseenBina[0] ?? fallbackBina[0];
    if (candidate) {
      picked.push(candidate);
      usedIds.add(candidate.id);
    }
  }

  const restPool = [
    ...shuffleArray(formatPool.filter((q) => !usedIds.has(q.id) && !recentSet.has(q.id))),
    ...shuffleArray(formatPool.filter((q) => !usedIds.has(q.id) && recentSet.has(q.id))),
  ];
  for (const q of restPool) {
    if (picked.length >= count) break;
    picked.push(q);
    usedIds.add(q.id);
  }

  return shuffleArray(picked).map(randomizeQuestionInternals);
}
