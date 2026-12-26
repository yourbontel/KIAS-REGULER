import type { Reguler2Bab2BinaId, Reguler2BinaId } from './reguler2ExamMeta.js';
import type {
  FlashcardItem,
  KoreksiTashrifItem,
  Reguler2IstilahiRow,
  SambungSuaraItem,
} from './reguler2LisanData.js';

export const REGULER2_BAB2_BINA_ORDER: Reguler2Bab2BinaId[] = [
  'shahih',
  'mudhaaf',
  'mitsal',
  'ajwaf',
  'naqish',
  'lafif_mafruq',
  'lafif_maqrun',
];

export const REGULER2_BAB2_WAZAN: Reguler2IstilahiRow = {
  "id": "wazan",
  "binaAr": "وزن باب ٢",
  "binaLabel": "Wazan Dasar Bab 2",
  "madhi": "فَعَّلَ",
  "mudhari": "يُفَعِّلُ",
  "mashdar": "تَفْعِيْلًا / تَفْعِلَةً",
  "isimFail": "مُفَعِّلٌ",
  "isimMaful": "مُفَعَّلٌ",
  "fiilAmr": "فَعِّلْ",
  "fiilNahyi": "لَا تُفَعِّلْ",
  "isimZamanMakanMim": "مُفَعَّلٌ",
  "isimAlat": "—",
  "catatanIlaal": "Wazan baku Bab 2 Tsulatsi Mazid +1 huruf (فَعَّلَ — يُفَعِّلُ). Tidak memiliki Isim Alat; Naqish & Lafif wajib mashdar تَفْعِلَةً."
};

export const REGULER2_BAB2_ENTRIES: Reguler2IstilahiRow[] = [
  {
    "id": "shahih",
    "binaAr": "صَحِيْح",
    "binaLabel": "Shahih (فَرَّحَ)",
    "madhi": "فَرَّحَ",
    "mudhari": "يُفَرِّحُ",
    "mashdar": "تَفْرِيْحًا",
    "isimFail": "مُفَرِّحٌ",
    "isimMaful": "مُفَرَّحٌ",
    "fiilAmr": "فَرِّحْ",
    "fiilNahyi": "لَا تُفَرِّحْ",
    "isimZamanMakanMim": "مُفَرَّحٌ",
    "isimAlat": "—",
    "catatanIlaal": "Shahih pada wazan فَعَّلَ — يُفَعِّلُ mengikuti pola penuh tanpa perubahan huruf illat (تَفْعِيْلًا)."
  },
  {
    "id": "mudhaaf",
    "binaAr": "مُضَاعَف",
    "binaLabel": "Mudha'af (كَرَّرَ)",
    "madhi": "كَرَّرَ",
    "mudhari": "يُكَرِّرُ",
    "mashdar": "تَكْرِيْرًا",
    "isimFail": "مُكَرِّرٌ",
    "isimMaful": "مُكَرَّرٌ",
    "fiilAmr": "كَرِّرْ",
    "fiilNahyi": "لَا تُكَرِّرْ",
    "isimZamanMakanMim": "مُكَرَّرٌ",
    "isimAlat": "—",
    "catatanIlaal": "Mudha'af Bab 2 tidak mengidghamkan lam fi'il karena 'ain fi'il sudah bertasydid (يُكَرِّرُ, تَكْرِيْرًا, كَرِّرْ)."
  },
  {
    "id": "mitsal",
    "binaAr": "مِثَال",
    "binaLabel": "Mitsal (وَحَّدَ)",
    "madhi": "وَحَّدَ",
    "mudhari": "يُوَحِّدُ",
    "mashdar": "تَوْحِيْدًا",
    "isimFail": "مُوَحِّدٌ",
    "isimMaful": "مُوَحَّدٌ",
    "fiilAmr": "وَحِّدْ",
    "fiilNahyi": "لَا تُوَحِّدْ",
    "isimZamanMakanMim": "مُوَحَّدٌ",
    "isimAlat": "—",
    "catatanIlaal": "Mitsal Bab 2 mempertahankan huruf wawu/ya' awal di semua shighat (يُوَحِّدُ, تَوْحِيْدًا, وَحِّدْ, يُيَسِّرُ)."
  },
  {
    "id": "ajwaf",
    "binaAr": "أَجْوَف",
    "binaLabel": "Ajwaf (حَوَّلَ)",
    "madhi": "حَوَّلَ",
    "mudhari": "يُحَوِّلُ",
    "mashdar": "تَحْوِيْلًا",
    "isimFail": "مُحَوِّلٌ",
    "isimMaful": "مُحَوَّلٌ",
    "fiilAmr": "حَوِّلْ",
    "fiilNahyi": "لَا تُحَوِّلْ",
    "isimZamanMakanMim": "مُحَوَّلٌ",
    "isimAlat": "—",
    "catatanIlaal": "Ajwaf Bab 2 mempertahankan wawu/ya' 'ain fi'il karena bertasydid, tidak berubah menjadi alif (يُحَوِّلُ, تَحْوِيْلًا, حَوِّلْ)."
  },
  {
    "id": "naqish",
    "binaAr": "نَاقِص",
    "binaLabel": "Naqish (رَبَّى)",
    "madhi": "رَبَّى",
    "mudhari": "يُرَبِّي",
    "mashdar": "تَرْبِيَةً",
    "isimFail": "مُرَبٍّ",
    "isimMaful": "مُرَبًّى",
    "fiilAmr": "رَبِّ",
    "fiilNahyi": "لَا تُرَبِّ",
    "isimZamanMakanMim": "مُرَبًّى",
    "isimAlat": "—",
    "catatanIlaal": "Naqish Bab 2 wajib mashdar تَفْعِلَةً (تَرْبِيَةً), Isim Fa'il manqush (مُرَبٍّ), Maf'ul/Zaman/Makan maqshur (مُرَبًّى), Amr & Nahyi membuang ya' (رَبِّ, لَا تُرَبِّ)."
  },
  {
    "id": "lafif_mafruq",
    "binaAr": "لَفِيْف مَفْرُوْق",
    "binaLabel": "Lafif Mafruq (وَصَّى)",
    "madhi": "وَصَّى",
    "mudhari": "يُوَصِّي",
    "mashdar": "تَوْصِيَةً",
    "isimFail": "مُوَصٍّ",
    "isimMaful": "مُوَصًّى",
    "fiilAmr": "وَصِّ",
    "fiilNahyi": "لَا تُوَصِّ",
    "isimZamanMakanMim": "مُوَصًّى",
    "isimAlat": "—",
    "catatanIlaal": "Lafif Mafruq Bab 2 mempertahankan wawu awal dan mengikuti kaidah Naqish di akhir (تَوْصِيَةً, مُوَصٍّ, مُوَصًّى, وَصِّ)."
  },
  {
    "id": "lafif_maqrun",
    "binaAr": "لَفِيْف مَقْرُوْن",
    "binaLabel": "Lafif Maqrun (قَوَّى)",
    "madhi": "قَوَّى",
    "mudhari": "يُقَوِّي",
    "mashdar": "تَقْوِيَةً",
    "isimFail": "مُقَوٍّ",
    "isimMaful": "مُقَوًّى",
    "fiilAmr": "قَوِّ",
    "fiilNahyi": "لَا تُقَوِّ",
    "isimZamanMakanMim": "مُقَوًّى",
    "isimAlat": "—",
    "catatanIlaal": "Lafif Maqrun Bab 2 mempertahankan wawu 'ain bertasydid dan mengikuti kaidah Naqish di akhir (تَقْوِيَةً, مُقَوٍّ, مُقَوًّى, قَوِّ)."
  }
];

export const ALL_REGULER2_BAB2_FLASHCARDS: FlashcardItem[] = [
  {
    "id": "fc-b2-shahih-1",
    "binaId": "shahih",
    "binaLabel": "Shahih (فَرَّحَ)",
    "promptAr": "فَرَّحَ",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَفْرِيْحًا"
  },
  {
    "id": "fc-b2-shahih-2",
    "binaId": "shahih",
    "binaLabel": "Shahih (دَخَّلَ)",
    "promptAr": "دَخَّلَ",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُدَخِّلٌ"
  },
  {
    "id": "fc-b2-shahih-3",
    "binaId": "shahih",
    "binaLabel": "Shahih (خَبَّرَ)",
    "promptAr": "خَبَّرَ",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُخَبَّرٌ"
  },
  {
    "id": "fc-b2-shahih-4",
    "binaId": "shahih",
    "binaLabel": "Shahih (قَطَّعَ)",
    "promptAr": "قَطَّعَ",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "قَطِّعْ"
  },
  {
    "id": "fc-b2-shahih-5",
    "binaId": "shahih",
    "binaLabel": "Shahih (فَرَّحَ)",
    "promptAr": "فَرَّحَ",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُفَرِّحْ"
  },
  {
    "id": "fc-b2-mudhaaf-1",
    "binaId": "mudhaaf",
    "binaLabel": "Mudha'af (كَرَّرَ)",
    "promptAr": "كَرَّرَ",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَكْرِيْرًا"
  },
  {
    "id": "fc-b2-mudhaaf-2",
    "binaId": "mudhaaf",
    "binaLabel": "Mudha'af (مَدَّدَ)",
    "promptAr": "مَدَّدَ",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُمَدِّدٌ"
  },
  {
    "id": "fc-b2-mudhaaf-3",
    "binaId": "mudhaaf",
    "binaLabel": "Mudha'af (قَلَّلَ)",
    "promptAr": "قَلَّلَ",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُقَلَّلٌ"
  },
  {
    "id": "fc-b2-mudhaaf-4",
    "binaId": "mudhaaf",
    "binaLabel": "Mudha'af (خَفَّفَ)",
    "promptAr": "خَفَّفَ",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "خَفِّفْ"
  },
  {
    "id": "fc-b2-mudhaaf-5",
    "binaId": "mudhaaf",
    "binaLabel": "Mudha'af (كَرَّرَ)",
    "promptAr": "كَرَّرَ",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُكَرِّرْ"
  },
  {
    "id": "fc-b2-mitsal-1",
    "binaId": "mitsal",
    "binaLabel": "Mitsal (وَحَّدَ)",
    "promptAr": "وَحَّدَ",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَوْحِيْدًا"
  },
  {
    "id": "fc-b2-mitsal-2",
    "binaId": "mitsal",
    "binaLabel": "Mitsal (وَكَّلَ)",
    "promptAr": "وَكَّلَ",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُوَكِّلٌ"
  },
  {
    "id": "fc-b2-mitsal-3",
    "binaId": "mitsal",
    "binaLabel": "Mitsal (يَسَّرَ)",
    "promptAr": "يَسَّرَ",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُيَسَّرٌ"
  },
  {
    "id": "fc-b2-mitsal-4",
    "binaId": "mitsal",
    "binaLabel": "Mitsal (وَرَّثَ)",
    "promptAr": "وَرَّثَ",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "وَرِّثْ"
  },
  {
    "id": "fc-b2-mitsal-5",
    "binaId": "mitsal",
    "binaLabel": "Mitsal (وَحَّدَ)",
    "promptAr": "وَحَّدَ",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُوَحِّدْ"
  },
  {
    "id": "fc-b2-ajwaf-1",
    "binaId": "ajwaf",
    "binaLabel": "Ajwaf (حَوَّلَ)",
    "promptAr": "حَوَّلَ",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَحْوِيْلًا"
  },
  {
    "id": "fc-b2-ajwaf-2",
    "binaId": "ajwaf",
    "binaLabel": "Ajwaf (زَوَّرَ)",
    "promptAr": "زَوَّرَ",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُزَوِّرٌ"
  },
  {
    "id": "fc-b2-ajwaf-3",
    "binaId": "ajwaf",
    "binaLabel": "Ajwaf (جَوَّزَ)",
    "promptAr": "جَوَّزَ",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُجَوَّزٌ"
  },
  {
    "id": "fc-b2-ajwaf-4",
    "binaId": "ajwaf",
    "binaLabel": "Ajwaf (طَوَّلَ)",
    "promptAr": "طَوَّلَ",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "طَوِّلْ"
  },
  {
    "id": "fc-b2-ajwaf-5",
    "binaId": "ajwaf",
    "binaLabel": "Ajwaf (حَوَّلَ)",
    "promptAr": "حَوَّلَ",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُحَوِّلْ"
  },
  {
    "id": "fc-b2-naqish-1",
    "binaId": "naqish",
    "binaLabel": "Naqish (رَبَّى)",
    "promptAr": "رَبَّى",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَرْبِيَةً"
  },
  {
    "id": "fc-b2-naqish-2",
    "binaId": "naqish",
    "binaLabel": "Naqish (صَلَّى)",
    "promptAr": "صَلَّى",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُصَلٍّ"
  },
  {
    "id": "fc-b2-naqish-3",
    "binaId": "naqish",
    "binaLabel": "Naqish (نَقَّى)",
    "promptAr": "نَقَّى",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُنَقًّى"
  },
  {
    "id": "fc-b2-naqish-4",
    "binaId": "naqish",
    "binaLabel": "Naqish (سَمَّى)",
    "promptAr": "سَمَّى",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "سَمِّ"
  },
  {
    "id": "fc-b2-naqish-5",
    "binaId": "naqish",
    "binaLabel": "Naqish (رَبَّى)",
    "promptAr": "رَبَّى",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُرَبِّ"
  },
  {
    "id": "fc-b2-lafif_mafruq-1",
    "binaId": "lafif_mafruq",
    "binaLabel": "Lafif Mafruq (وَصَّى)",
    "promptAr": "وَصَّى",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَوْصِيَةً"
  },
  {
    "id": "fc-b2-lafif_mafruq-2",
    "binaId": "lafif_mafruq",
    "binaLabel": "Lafif Mafruq (وَشَّى)",
    "promptAr": "وَشَّى",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُوَشٍّ"
  },
  {
    "id": "fc-b2-lafif_mafruq-3",
    "binaId": "lafif_mafruq",
    "binaLabel": "Lafif Mafruq (وَفَّى)",
    "promptAr": "وَفَّى",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُوَفًّى"
  },
  {
    "id": "fc-b2-lafif_mafruq-4",
    "binaId": "lafif_mafruq",
    "binaLabel": "Lafif Mafruq (وَلَّى)",
    "promptAr": "وَلَّى",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "وَلِّ"
  },
  {
    "id": "fc-b2-lafif_mafruq-5",
    "binaId": "lafif_mafruq",
    "binaLabel": "Lafif Mafruq (وَصَّى)",
    "promptAr": "وَصَّى",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُوَصِّ"
  },
  {
    "id": "fc-b2-lafif_maqrun-1",
    "binaId": "lafif_maqrun",
    "binaLabel": "Lafif Maqrun (قَوَّى)",
    "promptAr": "قَوَّى",
    "shighatLabelId": "Mashdar",
    "shighatLabelAr": "المصدر",
    "answerAr": "تَقْوِيَةً"
  },
  {
    "id": "fc-b2-lafif_maqrun-2",
    "binaId": "lafif_maqrun",
    "binaLabel": "Lafif Maqrun (لَوَّى)",
    "promptAr": "لَوَّى",
    "shighatLabelId": "Isim Fa'il",
    "shighatLabelAr": "اسم الفاعل",
    "answerAr": "مُلَوٍّ"
  },
  {
    "id": "fc-b2-lafif_maqrun-3",
    "binaId": "lafif_maqrun",
    "binaLabel": "Lafif Maqrun (غَوَّى)",
    "promptAr": "غَوَّى",
    "shighatLabelId": "Isim Maf'ul",
    "shighatLabelAr": "اسم المفعول",
    "answerAr": "مُغَوًّى"
  },
  {
    "id": "fc-b2-lafif_maqrun-4",
    "binaId": "lafif_maqrun",
    "binaLabel": "Lafif Maqrun (سَوَّى)",
    "promptAr": "سَوَّى",
    "shighatLabelId": "Fi'il Amr",
    "shighatLabelAr": "فعل الأمر",
    "answerAr": "سَوِّ"
  },
  {
    "id": "fc-b2-lafif_maqrun-5",
    "binaId": "lafif_maqrun",
    "binaLabel": "Lafif Maqrun (قَوَّى)",
    "promptAr": "قَوَّى",
    "shighatLabelId": "Fi'il Nahyi",
    "shighatLabelAr": "الفعل الناهي",
    "answerAr": "لَا تُقَوِّ"
  }
];

export const ALL_REGULER2_BAB2_SAMBUNG_SUARA: SambungSuaraItem[] = [
  {
    "id": "b2-shahih-farraha",
    "binaId": "shahih",
    "title": "Shahih 1 · فَرَّحَ — يُفَرِّحُ",
    "binaLabel": "صَحِيْح (Bab 2)",
    "promptItems": [
      "فَرَّحَ",
      "يُفَرِّحُ",
      "تَفْرِيْحًا",
      "مُفَرِّحٌ"
    ],
    "promptLatin": "Farraha · yufarrihu · tafrīhan · mufarrihun",
    "expectedReply": [
      "مُفَرَّحٌ",
      "فَرِّحْ",
      "لَا تُفَرِّحْ",
      "مُفَرَّحٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-shahih-dakhkhala",
    "binaId": "shahih",
    "title": "Shahih 2 · دَخَّلَ — يُدَخِّلُ",
    "binaLabel": "صَحِيْح (Bab 2)",
    "promptItems": [
      "دَخَّلَ",
      "يُدَخِّلُ",
      "تَدْخِيْلًا",
      "مُدَخِّلٌ"
    ],
    "promptLatin": "Dakhkhala · yudakhkhilu · tadkhīlan · mudakhkhilun",
    "expectedReply": [
      "مُدَخَّلٌ",
      "دَخِّلْ",
      "لَا تُدَخِّلْ",
      "مُدَخَّلٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-shahih-khabbara",
    "binaId": "shahih",
    "title": "Shahih 3 · خَبَّرَ — يُخَبِّرُ",
    "binaLabel": "صَحِيْح (Bab 2)",
    "promptItems": [
      "خَبَّرَ",
      "يُخَبِّرُ",
      "تَخْبِيْرًا",
      "مُخَبِّرٌ"
    ],
    "promptLatin": "Khabbara · yukhabbiru · takhbīran · mukhabbirun",
    "expectedReply": [
      "مُخَبَّرٌ",
      "خَبِّرْ",
      "لَا تُخَبِّرْ",
      "مُخَبَّرٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-shahih-qaththaa",
    "binaId": "shahih",
    "title": "Shahih 4 · قَطَّعَ — يُقَطِّعُ",
    "binaLabel": "صَحِيْح (Bab 2)",
    "promptItems": [
      "قَطَّعَ",
      "يُقَطِّعُ",
      "تَقْطِيْعًا",
      "مُقَطِّعٌ"
    ],
    "promptLatin": "Qaththa‘a · yuqaththi‘u · taqthī‘an · muqaththi‘un",
    "expectedReply": [
      "مُقَطَّعٌ",
      "قَطِّعْ",
      "لَا تُقَطِّعْ",
      "مُقَطَّعٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-shahih-farraha-cepat",
    "binaId": "shahih",
    "title": "Shahih 5 · فَرَّحَ — يُفَرِّحُ (Lanjutan Cepat)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "promptItems": [
      "فَرَّحَ",
      "يُفَرِّحُ"
    ],
    "promptLatin": "Farraha · yufarrihu",
    "expectedReply": [
      "تَفْرِيْحًا",
      "مُفَرِّحٌ",
      "مُفَرَّحٌ",
      "فَرِّحْ",
      "لَا تُفَرِّحْ",
      "مُفَرَّحٌ"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-mudhaaf-karrara",
    "binaId": "mudhaaf",
    "title": "Mudha'af 1 · كَرَّرَ — يُكَرِّرُ",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "promptItems": [
      "كَرَّرَ",
      "يُكَرِّرُ",
      "تَكْرِيْرًا",
      "مُكَرِّرٌ"
    ],
    "promptLatin": "Karrara · yukarriru · takrīran · mukarrirun",
    "expectedReply": [
      "مُكَرَّرٌ",
      "كَرِّرْ",
      "لَا تُكَرِّرْ",
      "مُكَرَّرٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mudhaaf-maddada",
    "binaId": "mudhaaf",
    "title": "Mudha'af 2 · مَدَّدَ — يُمَدِّدُ",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "promptItems": [
      "مَدَّدَ",
      "يُمَدِّدُ",
      "تَمْدِيْدًا",
      "مُمَدِّدٌ"
    ],
    "promptLatin": "Maddada · yumaddidu · tamdīdan · mumaddidun",
    "expectedReply": [
      "مُمَدَّدٌ",
      "مَدِّدْ",
      "لَا تُمَدِّدْ",
      "مُمَدَّدٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mudhaaf-qallala",
    "binaId": "mudhaaf",
    "title": "Mudha'af 3 · قَلَّلَ — يُقَلِّلُ",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "promptItems": [
      "قَلَّلَ",
      "يُقَلِّلُ",
      "تَقْلِيْلًا",
      "مُقَلِّلٌ"
    ],
    "promptLatin": "Qallala · yuqallilu · taqlīlan · muqallilun",
    "expectedReply": [
      "مُقَلَّلٌ",
      "قَلِّلْ",
      "لَا تُقَلِّلْ",
      "مُقَلَّلٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mudhaaf-khaffafa",
    "binaId": "mudhaaf",
    "title": "Mudha'af 4 · خَفَّفَ — يُخَفِّفُ",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "promptItems": [
      "خَفَّفَ",
      "يُخَفِّفُ",
      "تَخْفِيْفًا",
      "مُخَفِّفٌ"
    ],
    "promptLatin": "Khaffafa · yukhaffifu · takhfīfan · mukhaffifun",
    "expectedReply": [
      "مُخَفَّفٌ",
      "خَفِّفْ",
      "لَا تُخَفِّفْ",
      "مُخَفَّفٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mudhaaf-karrara-cepat",
    "binaId": "mudhaaf",
    "title": "Mudha'af 5 · كَرَّرَ — يُكَرِّرُ (Lanjutan Cepat)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "promptItems": [
      "كَرَّرَ",
      "يُكَرِّرُ"
    ],
    "promptLatin": "Karrara · yukarriru",
    "expectedReply": [
      "تَكْرِيْرًا",
      "مُكَرِّرٌ",
      "مُكَرَّرٌ",
      "كَرِّرْ",
      "لَا تُكَرِّرْ",
      "مُكَرَّرٌ"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-mitsal-wahhada",
    "binaId": "mitsal",
    "title": "Mitsal 1 · وَحَّدَ — يُوَحِّدُ",
    "binaLabel": "مِثَال (Bab 2)",
    "promptItems": [
      "وَحَّدَ",
      "يُوَحِّدُ",
      "تَوْحِيْدًا",
      "مُوَحِّدٌ"
    ],
    "promptLatin": "Wahhada · yuwahhidu · tauhīdan · muwahhidun",
    "expectedReply": [
      "مُوَحَّدٌ",
      "وَحِّدْ",
      "لَا تُوَحِّدْ",
      "مُوَحَّدٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mitsal-wakkala",
    "binaId": "mitsal",
    "title": "Mitsal 2 · وَكَّلَ — يُوَكِّلُ",
    "binaLabel": "مِثَال (Bab 2)",
    "promptItems": [
      "وَكَّلَ",
      "يُوَكِّلُ",
      "تَوْكِيْلًا",
      "مُوَكِّلٌ"
    ],
    "promptLatin": "Wakkala · yuwakkilu · taukīlan · muwakkilun",
    "expectedReply": [
      "مُوَكَّلٌ",
      "وَكِّلْ",
      "لَا تُوَكِّلْ",
      "مُوَكَّلٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mitsal-yassara",
    "binaId": "mitsal",
    "title": "Mitsal 3 · يَسَّرَ — يُيَسِّرُ",
    "binaLabel": "مِثَال (Bab 2)",
    "promptItems": [
      "يَسَّرَ",
      "يُيَسِّرُ",
      "تَيْسِيْرًا",
      "مُيَسِّرٌ"
    ],
    "promptLatin": "Yassara · yuyassiru · taisīran · muyassirun",
    "expectedReply": [
      "مُيَسَّرٌ",
      "يَسِّرْ",
      "لَا تُيَسِّرْ",
      "مُيَسَّرٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mitsal-warratsa",
    "binaId": "mitsal",
    "title": "Mitsal 4 · وَرَّثَ — يُوَرِّثُ",
    "binaLabel": "مِثَال (Bab 2)",
    "promptItems": [
      "وَرَّثَ",
      "يُوَرِّثُ",
      "تَوْرِيْثًا",
      "مُوَرِّثٌ"
    ],
    "promptLatin": "Warratsa · yuwarritsu · taurītsan · muwarritsun",
    "expectedReply": [
      "مُوَرَّثٌ",
      "وَرِّثْ",
      "لَا تُوَرِّثْ",
      "مُوَرَّثٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-mitsal-wahhada-cepat",
    "binaId": "mitsal",
    "title": "Mitsal 5 · وَحَّدَ — يُوَحِّدُ (Lanjutan Cepat)",
    "binaLabel": "مِثَال (Bab 2)",
    "promptItems": [
      "وَحَّدَ",
      "يُوَحِّدُ"
    ],
    "promptLatin": "Wahhada · yuwahhidu",
    "expectedReply": [
      "تَوْحِيْدًا",
      "مُوَحِّدٌ",
      "مُوَحَّدٌ",
      "وَحِّدْ",
      "لَا تُوَحِّدْ",
      "مُوَحَّدٌ"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-ajwaf-hawwala",
    "binaId": "ajwaf",
    "title": "Ajwaf 1 · حَوَّلَ — يُحَوِّلُ",
    "binaLabel": "أَجْوَف (Bab 2)",
    "promptItems": [
      "حَوَّلَ",
      "يُحَوِّلُ",
      "تَحْوِيْلًا",
      "مُحَوِّلٌ"
    ],
    "promptLatin": "Hawwala · yuhawwilu · tahwīlan · muhawwilun",
    "expectedReply": [
      "مُحَوَّلٌ",
      "حَوِّلْ",
      "لَا تُحَوِّلْ",
      "مُحَوَّلٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-ajwaf-zawwara",
    "binaId": "ajwaf",
    "title": "Ajwaf 2 · زَوَّرَ — يُزَوِّرُ",
    "binaLabel": "أَجْوَف (Bab 2)",
    "promptItems": [
      "زَوَّرَ",
      "يُزَوِّرُ",
      "تَزْوِيْرًا",
      "مُزَوِّرٌ"
    ],
    "promptLatin": "Zawwara · yuzawwiru · tazwīran · muzawwirun",
    "expectedReply": [
      "مُزَوَّرٌ",
      "زَوِّرْ",
      "لَا تُزَوِّرْ",
      "مُزَوَّرٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-ajwaf-jawwaza",
    "binaId": "ajwaf",
    "title": "Ajwaf 3 · جَوَّزَ — يُجَوِّزُ",
    "binaLabel": "أَجْوَف (Bab 2)",
    "promptItems": [
      "جَوَّزَ",
      "يُجَوِّزُ",
      "تَجْوِيْزًا",
      "مُجَوِّزٌ"
    ],
    "promptLatin": "Jawwaza · yujawwizu · tajwīzan · mujawwizun",
    "expectedReply": [
      "مُجَوَّزٌ",
      "جَوِّزْ",
      "لَا تُجَوِّزْ",
      "مُجَوَّزٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-ajwaf-thawwala",
    "binaId": "ajwaf",
    "title": "Ajwaf 4 · طَوَّلَ — يُطَوِّلُ",
    "binaLabel": "أَجْوَف (Bab 2)",
    "promptItems": [
      "طَوَّلَ",
      "يُطَوِّلُ",
      "تَطْوِيْلًا",
      "مُطَوِّلٌ"
    ],
    "promptLatin": "Thawwala · yuthawwilu · tathwīlan · muthawwilun",
    "expectedReply": [
      "مُطَوَّلٌ",
      "طَوِّلْ",
      "لَا تُطَوِّلْ",
      "مُطَوَّلٌ"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-ajwaf-hawwala-cepat",
    "binaId": "ajwaf",
    "title": "Ajwaf 5 · حَوَّلَ — يُحَوِّلُ (Lanjutan Cepat)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "promptItems": [
      "حَوَّلَ",
      "يُحَوِّلُ"
    ],
    "promptLatin": "Hawwala · yuhawwilu",
    "expectedReply": [
      "تَحْوِيْلًا",
      "مُحَوِّلٌ",
      "مُحَوَّلٌ",
      "حَوِّلْ",
      "لَا تُحَوِّلْ",
      "مُحَوَّلٌ"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-naqish-rabba",
    "binaId": "naqish",
    "title": "Naqish 1 · رَبَّى — يُرَبِّي",
    "binaLabel": "نَاقِص (Bab 2)",
    "promptItems": [
      "رَبَّى",
      "يُرَبِّي",
      "تَرْبِيَةً",
      "مُرَبٍّ"
    ],
    "promptLatin": "Rabbā · yurabbī · tarbiyatan · murabbin",
    "expectedReply": [
      "مُرَبًّى",
      "رَبِّ",
      "لَا تُرَبِّ",
      "مُرَبًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-naqish-shalla",
    "binaId": "naqish",
    "title": "Naqish 2 · صَلَّى — يُصَلِّي",
    "binaLabel": "نَاقِص (Bab 2)",
    "promptItems": [
      "صَلَّى",
      "يُصَلِّي",
      "تَصْلِيَةً",
      "مُصَلٍّ"
    ],
    "promptLatin": "Shallā · yushallī · tashliyatan · mushallin",
    "expectedReply": [
      "مُصَلًّى",
      "صَلِّ",
      "لَا تُصَلِّ",
      "مُصَلًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-naqish-naqqa",
    "binaId": "naqish",
    "title": "Naqish 3 · نَقَّى — يُنَقِّي",
    "binaLabel": "نَاقِص (Bab 2)",
    "promptItems": [
      "نَقَّى",
      "يُنَقِّي",
      "تَنْقِيَةً",
      "مُنَقٍّ"
    ],
    "promptLatin": "Naqqā · yunaqqī · tanqiyatan · munaqqin",
    "expectedReply": [
      "مُنَقًّى",
      "نَقِّ",
      "لَا تُنَقِّ",
      "مُنَقًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-naqish-samma",
    "binaId": "naqish",
    "title": "Naqish 4 · سَمَّى — يُسَمِّي",
    "binaLabel": "نَاقِص (Bab 2)",
    "promptItems": [
      "سَمَّى",
      "يُسَمِّي",
      "تَسْمِيَةً",
      "مُسَمٍّ"
    ],
    "promptLatin": "Sammā · yusammī · tasmiyatan · musammin",
    "expectedReply": [
      "مُسَمًّى",
      "سَمِّ",
      "لَا تُسَمِّ",
      "مُسَمًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-naqish-rabba-cepat",
    "binaId": "naqish",
    "title": "Naqish 5 · رَبَّى — يُرَبِّي (Lanjutan Cepat)",
    "binaLabel": "نَاقِص (Bab 2)",
    "promptItems": [
      "رَبَّى",
      "يُرَبِّي"
    ],
    "promptLatin": "Rabbā · yurabbī",
    "expectedReply": [
      "تَرْبِيَةً",
      "مُرَبٍّ",
      "مُرَبًّى",
      "رَبِّ",
      "لَا تُرَبِّ",
      "مُرَبًّى"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-lafif_mafruq-washsha",
    "binaId": "lafif_mafruq",
    "title": "Lafif Mafruq 1 · وَصَّى — يُوَصِّي",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "promptItems": [
      "وَصَّى",
      "يُوَصِّي",
      "تَوْصِيَةً",
      "مُوَصٍّ"
    ],
    "promptLatin": "Washshā · yuwashshī · taushiyatan · muwashshin",
    "expectedReply": [
      "مُوَصًّى",
      "وَصِّ",
      "لَا تُوَصِّ",
      "مُوَصًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_mafruq-washsya",
    "binaId": "lafif_mafruq",
    "title": "Lafif Mafruq 2 · وَشَّى — يُوَشِّي",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "promptItems": [
      "وَشَّى",
      "يُوَشِّي",
      "تَوْشِيَةً",
      "مُوَشٍّ"
    ],
    "promptLatin": "Washsyā · yuwashsyī · tausyiyatan · muwashsyin",
    "expectedReply": [
      "مُوَشًّى",
      "وَشِّ",
      "لَا تُوَشِّ",
      "مُوَشًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_mafruq-waffa",
    "binaId": "lafif_mafruq",
    "title": "Lafif Mafruq 3 · وَفَّى — يُوَفِّي",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "promptItems": [
      "وَفَّى",
      "يُوَفِّي",
      "تَوْفِيَةً",
      "مُوَفٍّ"
    ],
    "promptLatin": "Waffā · yuwaffī · taufiyatan · muwaffin",
    "expectedReply": [
      "مُوَفًّى",
      "وَفِّ",
      "لَا تُوَفِّ",
      "مُوَفًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_mafruq-walla",
    "binaId": "lafif_mafruq",
    "title": "Lafif Mafruq 4 · وَلَّى — يُوَلِّي",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "promptItems": [
      "وَلَّى",
      "يُوَلِّي",
      "تَوْلِيَةً",
      "مُوَلٍّ"
    ],
    "promptLatin": "Wallā · yuwallī · tauliyatan · muwallin",
    "expectedReply": [
      "مُوَلًّى",
      "وَلِّ",
      "لَا تُوَلِّ",
      "مُوَلًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_mafruq-washsha-cepat",
    "binaId": "lafif_mafruq",
    "title": "Lafif Mafruq 5 · وَصَّى — يُوَصِّي (Lanjutan Cepat)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "promptItems": [
      "وَصَّى",
      "يُوَصِّي"
    ],
    "promptLatin": "Washshā · yuwashshī",
    "expectedReply": [
      "تَوْصِيَةً",
      "مُوَصٍّ",
      "مُوَصًّى",
      "وَصِّ",
      "لَا تُوَصِّ",
      "مُوَصًّى"
    ],
    "replySeconds": 14
  },
  {
    "id": "b2-lafif_maqrun-qawwa",
    "binaId": "lafif_maqrun",
    "title": "Lafif Maqrun 1 · قَوَّى — يُقَوِّي",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "promptItems": [
      "قَوَّى",
      "يُقَوِّي",
      "تَقْوِيَةً",
      "مُقَوٍّ"
    ],
    "promptLatin": "Qawwā · yuqawwī · taqwiyatan · muqawwin",
    "expectedReply": [
      "مُقَوًّى",
      "قَوِّ",
      "لَا تُقَوِّ",
      "مُقَوًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_maqrun-lawwa",
    "binaId": "lafif_maqrun",
    "title": "Lafif Maqrun 2 · لَوَّى — يُلَوِّي",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "promptItems": [
      "لَوَّى",
      "يُلَوِّي",
      "تَلْوِيَةً",
      "مُلَوٍّ"
    ],
    "promptLatin": "Lawwā · yulawwī · talwiyatan · mulawwin",
    "expectedReply": [
      "مُلَوًّى",
      "لَوِّ",
      "لَا تُلَوِّ",
      "مُلَوًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_maqrun-ghawwa",
    "binaId": "lafif_maqrun",
    "title": "Lafif Maqrun 3 · غَوَّى — يُغَوِّي",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "promptItems": [
      "غَوَّى",
      "يُغَوِّي",
      "تَغْوِيَةً",
      "مُغَوٍّ"
    ],
    "promptLatin": "Ghawwā · yughawwī · taghwiyatan · mughawwin",
    "expectedReply": [
      "مُغَوًّى",
      "غَوِّ",
      "لَا تُغَوِّ",
      "مُغَوًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_maqrun-sawwa",
    "binaId": "lafif_maqrun",
    "title": "Lafif Maqrun 4 · سَوَّى — يُسَوِّي",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "promptItems": [
      "سَوَّى",
      "يُسَوِّي",
      "تَسْوِيَةً",
      "مُسَوٍّ"
    ],
    "promptLatin": "Sawwā · yusawwī · taswiyatan · musawwin",
    "expectedReply": [
      "مُسَوًّى",
      "سَوِّ",
      "لَا تُسَوِّ",
      "مُسَوًّى"
    ],
    "replySeconds": 10
  },
  {
    "id": "b2-lafif_maqrun-qawwa-cepat",
    "binaId": "lafif_maqrun",
    "title": "Lafif Maqrun 5 · قَوَّى — يُقَوِّي (Lanjutan Cepat)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "promptItems": [
      "قَوَّى",
      "يُقَوِّي"
    ],
    "promptLatin": "Qawwā · yuqawwī",
    "expectedReply": [
      "تَقْوِيَةً",
      "مُقَوٍّ",
      "مُقَوًّى",
      "قَوِّ",
      "لَا تُقَوِّ",
      "مُقَوًّى"
    ],
    "replySeconds": 14
  }
];

export const ALL_REGULER2_BAB2_KOREKSI_TASHRIF: KoreksiTashrifItem[] = [
  {
    "id": "kt-b2-shahih-1",
    "binaId": "shahih",
    "label": "Shahih 1 · Kabar Gembira (فَرَّحَ)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "spokenSentence": "يَا أَخِي، فَرَّحْ وَالِدَيْكَ تَفْرِحَةً صَادِقَةً.",
    "spokenLatin": "Yā akhī, farrah wālidaika tafrihatan shādiqatan.",
    "correctSentence": "يَا أَخِي، فَرِّحْ وَالِدَيْكَ تَفْرِيْحًا صَادِقًا.",
    "artiId": "Wahai saudaraku, gembirakanlah kedua orang tuamu dengan kegembiraan yang tulus.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "فَرَّحْ",
        "correctWord": "فَرِّحْ",
        "reasonId": "Fi'il Amr wazan فَعَّلَ berharakat kasrah sebelum akhir (فَعِّلْ): فَرِّحْ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَفْرِحَةً",
        "correctWord": "تَفْرِيْحًا",
        "reasonId": "Mashdar Fi'il Shahih Bab 2 berwazan تَفْعِيْلًا: تَفْرِيْحًا."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-shahih-2",
    "binaId": "shahih",
    "label": "Shahih 2 · Memasukkan Barang (دَخَّلَ)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "spokenSentence": "دَخَّلِ الْحَقِيْبَةَ إِلَى الْغُرْفَةِ، فَالصُّنْدُوْقُ مُدَخِّلٌ فِيْهَا.",
    "spokenLatin": "Dakhkhalil-haqībata ilal-ghurfati, fash-shundūqu mudakhkhilun fīhā.",
    "correctSentence": "دَخِّلِ الْحَقِيْبَةَ إِلَى الْغُرْفَةِ، فَالصُّنْدُوْقُ مُدَخَّلٌ فِيْهَا.",
    "artiId": "Masukkanlah tas itu ke dalam kamar, karena kotak itu sudah dimasukkan ke dalamnya.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "دَخَّلِ",
        "correctWord": "دَخِّلِ",
        "reasonId": "Fi'il Amr dari دَخَّلَ berharakat kasrah pada خ: دَخِّلْ (dibaca دَخِّلِ saat washal)."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُدَخِّلٌ",
        "correctWord": "مُدَخَّلٌ",
        "reasonId": "Isim Maf'ul (yang dimasukkan) berharakat fathah sebelum akhir: مُدَخَّلٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-shahih-3",
    "binaId": "shahih",
    "label": "Shahih 3 · Mengabarkan Jadwal (خَبَّرَ)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "spokenSentence": "الْمُعَلِّمُ مُخَبَّرٌ الطُّلَّابَ بِالْمَوْعِدِ تَخْبِرَةً وَاضِحَةً.",
    "spokenLatin": "Al-mu‘allimu mukhabbarun ath-thullāba bil-mau‘idi takhbiratan wādhihatan.",
    "correctSentence": "الْمُعَلِّمُ مُخَبِّرٌ الطُّلَّابَ بِالْمَوْعِدِ تَخْبِيْرًا وَاضِحًا.",
    "artiId": "Guru itu mengabarkan jadwal kepada para siswa dengan pengabaran yang jelas.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُخَبَّرٌ",
        "correctWord": "مُخَبِّرٌ",
        "reasonId": "Isim Fa'il (yang mengabarkan) berharakat kasrah sebelum akhir: مُخَبِّرٌ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَخْبِرَةً",
        "correctWord": "تَخْبِيْرًا",
        "reasonId": "Mashdar Fi'il Shahih Bab 2 berwazan تَفْعِيْلًا: تَخْبِيْرًا."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-shahih-4",
    "binaId": "shahih",
    "label": "Shahih 4 · Memotong Kertas & Roti (قَطَّعَ)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "spokenSentence": "لَا تُقَطَّعِ الْوَرَقَةَ بِلَا إِذْنٍ، فَالْخُبْزُ مُقَطِّعٌ عَلَى الطَّاوِلَةِ.",
    "spokenLatin": "Lā tuqaththa‘il-waraqata bilā idznin, fal-khubzu muqaththi‘un ‘alath-thāwilati.",
    "correctSentence": "لَا تُقَطِّعِ الْوَرَقَةَ بِلَا إِذْنٍ، فَالْخُبْزُ مُقَطَّعٌ عَلَى الطَّاوِلَةِ.",
    "artiId": "Janganlah engkau memotong-motong kertas tanpa izin, adapun roti itu sudah dipotong-potong di atas meja.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُقَطَّعِ",
        "correctWord": "تُقَطِّعِ",
        "reasonId": "Fi'il Nahyi wazan لَا تُفَعِّلْ berharakat kasrah pada ط: تُقَطِّعْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُقَطِّعٌ",
        "correctWord": "مُقَطَّعٌ",
        "reasonId": "Isim Maf'ul (yang dipotong-potong) berharakat fathah pada ط: مُقَطَّعٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-shahih-5",
    "binaId": "shahih",
    "label": "Shahih 5 · Berita Baik (فَرَّحَ · خَبَّرَ)",
    "binaLabel": "صَحِيْح (Bab 2)",
    "spokenSentence": "هَذَا الْخَبَرُ مُفَرَّحٌ لِلْقَلْبِ، يَا أَخِي خَبَّرْ أَبَاكَ بِهِ.",
    "spokenLatin": "Hādzal-khabaru mufarrahun lil-qalbi, yā akhī khabbar abāka bihi.",
    "correctSentence": "هَذَا الْخَبَرُ مُفَرِّحٌ لِلْقَلْبِ، يَا أَخِي خَبِّرْ أَبَاكَ بِهِ.",
    "artiId": "Kabar ini menggembirakan hati, wahai saudaraku kabarkanlah kepada ayahmu.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُفَرَّحٌ",
        "correctWord": "مُفَرِّحٌ",
        "reasonId": "Isim Fa'il (yang menggembirakan) adalah مُفَرِّحٌ."
      },
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "خَبَّرْ",
        "correctWord": "خَبِّرْ",
        "reasonId": "Fi'il Amr dari خَبَّرَ adalah خَبِّرْ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mudhaaf-1",
    "binaId": "mudhaaf",
    "label": "Mudha'af 1 · Mengulang Hafalan (كَرَّرَ)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "spokenSentence": "يَا طَالِبُ، كَرَّرِ الدَّرْسَ تَكْرِرَةً جَيِّدَةً كُلَّ مَسَاءٍ.",
    "spokenLatin": "Yā thālibu, karrarid-darsa takriratan jayyidatan kulla masā’in.",
    "correctSentence": "يَا طَالِبُ، كَرِّرِ الدَّرْسَ تَكْرِيْرًا جَيِّدًا كُلَّ مَسَاءٍ.",
    "artiId": "Wahai siswa, ulangilah pelajaran dengan pengulangan yang baik setiap sore.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "كَرَّرِ",
        "correctWord": "كَرِّرِ",
        "reasonId": "Fi'il Amr Mudha'af Bab 2 tanpa idgham, kasrah pada ر pertama: كَرِّرْ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَكْرِرَةً",
        "correctWord": "تَكْرِيْرًا",
        "reasonId": "Mashdar Mudha'af Bab 2 berwazan تَفْعِيْلًا: تَكْرِيْرًا."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mudhaaf-2",
    "binaId": "mudhaaf",
    "label": "Mudha'af 2 · Memperpanjang Waktu (مَدَّدَ)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "spokenSentence": "لَا تُمَدَّدِ الْوَقْتَ بِلَا حَاجَةٍ، فَالتَّمَدُّدُ مَكْرُوْهٌ هُنَا.",
    "spokenLatin": "Lā tumaddadil-waqta bilā hājatin, fat-tamaddudu makrūhun hunā.",
    "correctSentence": "لَا تُمَدِّدِ الْوَقْتَ بِلَا حَاجَةٍ، فَالتَّمْدِيْدُ مَكْرُوْهٌ هُنَا.",
    "artiId": "Janganlah engkau memperpanjang waktu tanpa keperluan, karena perpanjangan tidak disukai di sini.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُمَدَّدِ",
        "correctWord": "تُمَدِّدِ",
        "reasonId": "Fi'il Nahyi dari مَدَّدَ adalah لَا تُمَدِّدْ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "التَّمَدُّدُ",
        "correctWord": "التَّمْدِيْدُ",
        "reasonId": "Mashdar dari مَدَّدَ adalah التَّمْدِيْدُ (wazan تَفْعِيْل), bukan تَفَعُّل."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mudhaaf-3",
    "binaId": "mudhaaf",
    "label": "Mudha'af 3 · Mengurangi Bicara (قَلَّلَ)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "spokenSentence": "قَلَّلِ الْكَلَامَ الْفَارِغَ، فَالْعَاقِلُ مُقَلَّلٌ لِلَّغْوِ.",
    "spokenLatin": "Qallalil-kalāmal-fārigha, fal-‘āqilu muqallalun lil-laghwi.",
    "correctSentence": "قَلِّلِ الْكَلَامَ الْفَارِغَ، فَالْعَاقِلُ مُقَلِّلٌ لِلَّغْوِ.",
    "artiId": "Kurangilah pembicaraan yang sia-sia, karena orang berakal selalu mengurangi perkataan sia-sia.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "قَلَّلِ",
        "correctWord": "قَلِّلِ",
        "reasonId": "Fi'il Amr dari قَلَّلَ adalah قَلِّلْ."
      },
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُقَلَّلٌ",
        "correctWord": "مُقَلِّلٌ",
        "reasonId": "Isim Fa'il (yang mengurangi) berharakat kasrah sebelum akhir: مُقَلِّلٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mudhaaf-4",
    "binaId": "mudhaaf",
    "label": "Mudha'af 4 · Meringankan Beban (خَفَّفَ)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "spokenSentence": "خَفَّفِ الْحَمْلَ عَنْ أَخِيْكَ، فَالْأَمْرُ مُخَفِّفٌ بِإِذْنِ اللَّهِ.",
    "spokenLatin": "Khaffafil-hamla ‘an akhīka, fal-amru mukhaffifun bi-idznillāhi.",
    "correctSentence": "خَفِّفِ الْحَمْلَ عَنْ أَخِيْكَ، فَالْأَمْرُ مُخَفَّفٌ بِإِذْنِ اللَّهِ.",
    "artiId": "Ringankanlah beban saudaramu, karena urusan itu diringankan dengan izin Allah.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "خَفَّفِ",
        "correctWord": "خَفِّفِ",
        "reasonId": "Fi'il Amr dari خَفَّفَ adalah خَفِّفْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُخَفِّفٌ",
        "correctWord": "مُخَفَّفٌ",
        "reasonId": "Isim Maf'ul (yang diringankan) berharakat fathah pada ف pertama: مُخَفَّفٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mudhaaf-5",
    "binaId": "mudhaaf",
    "label": "Mudha'af 5 · Bacaan Berulang (كَرَّرَ · قَلَّلَ)",
    "binaLabel": "مُضَاعَف (Bab 2)",
    "spokenSentence": "لَا تُقَلَّلْ مِنَ الذِّكْرِ، فَالذِّكْرُ مُكَرِّرٌ فِي كُلِّ يَوْمٍ.",
    "spokenLatin": "Lā tuqallal minadz-dzikri, fadz-dzikru mukarrirun fī kulli yaumin.",
    "correctSentence": "لَا تُقَلِّلْ مِنَ الذِّكْرِ، فَالذِّكْرُ مُكَرَّرٌ فِي كُلِّ يَوْمٍ.",
    "artiId": "Janganlah engkau mengurangi zikir, karena zikir itu diulang-ulang setiap hari.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُقَلَّلْ",
        "correctWord": "تُقَلِّلْ",
        "reasonId": "Fi'il Nahyi dari قَلَّلَ adalah لَا تُقَلِّلْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُكَرِّرٌ",
        "correctWord": "مُكَرَّرٌ",
        "reasonId": "Isim Maf'ul (yang diulang-ulang) adalah مُكَرَّرٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mitsal-1",
    "binaId": "mitsal",
    "label": "Mitsal 1 · Tauhid Murni (وَحَّدَ)",
    "binaLabel": "مِثَال (Bab 2)",
    "spokenSentence": "الْمُسْلِمُ مُوَحَّدٌ لِلَّهِ بِتَحِيْدٍ خَالِصٍ.",
    "spokenLatin": "Al-muslimu muwahhadun lillāhi bitahīdin khālishin.",
    "correctSentence": "الْمُسْلِمُ مُوَحِّدٌ لِلَّهِ بِتَوْحِيْدٍ خَالِصٍ.",
    "artiId": "Seorang muslim mengesakan Allah dengan tauhid yang murni.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُوَحَّدٌ",
        "correctWord": "مُوَحِّدٌ",
        "reasonId": "Isim Fa'il (yang mengesakan) adalah مُوَحِّدٌ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "بِتَحِيْدٍ",
        "correctWord": "بِتَوْحِيْدٍ",
        "reasonId": "Wawu Fa' fi'il pada Mitsal Bab 2 tidak dibuang: تَوْحِيْدًا (majrur: بِتَوْحِيْدٍ)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mitsal-2",
    "binaId": "mitsal",
    "label": "Mitsal 2 · Mewakilkan Urusan (وَكَّلَ)",
    "binaLabel": "مِثَال (Bab 2)",
    "spokenSentence": "وَكَّلْ صَدِيْقَكَ بِالْأَمْرِ، فَهُوَ مُوَكِّلٌ بِهِ.",
    "spokenLatin": "Wakkal shadīqaka bil-amri, fahuwa muwakkilun bihi.",
    "correctSentence": "وَكِّلْ صَدِيْقَكَ بِالْأَمْرِ، فَهُوَ مُوَكَّلٌ بِهِ.",
    "artiId": "Wakilkanlah urusan itu kepada temanmu, maka ia menjadi orang yang diwakilkan padanya.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "وَكَّلْ",
        "correctWord": "وَكِّلْ",
        "reasonId": "Fi'il Amr dari وَكَّلَ adalah وَكِّلْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُوَكِّلٌ",
        "correctWord": "مُوَكَّلٌ",
        "reasonId": "Isim Maf'ul (yang diwakilkan) adalah مُوَكَّلٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mitsal-3",
    "binaId": "mitsal",
    "label": "Mitsal 3 · Memudahkan Urusan (يَسَّرَ)",
    "binaLabel": "مِثَال (Bab 2)",
    "spokenSentence": "يَسَّرْ أُمُوْرَ النَّاسِ، فَالْمُؤْمِنُ مُيَسَّرٌ لِلْخَيْرِ.",
    "spokenLatin": "Yassar umūran-nāsi, fal-mu’minu muyassarun lil-khairi.",
    "correctSentence": "يَسِّرْ أُمُوْرَ النَّاسِ، فَالْمُؤْمِنُ مُيَسِّرٌ لِلْخَيْرِ.",
    "artiId": "Mudahkanlah urusan manusia, karena seorang mukmin adalah orang yang memudahkan kebaikan.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "يَسَّرْ",
        "correctWord": "يَسِّرْ",
        "reasonId": "Fi'il Amr dari يَسَّرَ adalah يَسِّرْ (ya' tetap utuh)."
      },
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُيَسَّرٌ",
        "correctWord": "مُيَسِّرٌ",
        "reasonId": "Isim Fa'il (yang memudahkan) adalah مُيَسِّرٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mitsal-4",
    "binaId": "mitsal",
    "label": "Mitsal 4 · Mewariskan Ilmu (وَرَّثَ)",
    "binaLabel": "مِثَال (Bab 2)",
    "spokenSentence": "الْعَالِمُ يُرِّثُ الْعِلْمَ تَرِيْثًا نَافِعًا لِلْأُمَّةِ.",
    "spokenLatin": "Al-‘ālimu yurritsul-‘ilma tarītsan nāfi‘an lil-ummati.",
    "correctSentence": "الْعَالِمُ يُوَرِّثُ الْعِلْمَ تَوْرِيْثًا نَافِعًا لِلْأُمَّةِ.",
    "artiId": "Orang berilmu itu mewariskan ilmu dengan pewarisan yang bermanfaat bagi umat.",
    "errors": [
      {
        "shighatLabel": "Fi'il Mudhari'",
        "wrongWord": "يُرِّثُ",
        "correctWord": "يُوَرِّثُ",
        "reasonId": "Wawu Fa' fi'il pada Mitsal Bab 2 tetap utuh di mudhari': يُوَرِّثُ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَرِيْثًا",
        "correctWord": "تَوْرِيْثًا",
        "reasonId": "Mashdar dari وَرَّثَ mempertahankan wawu sukun: تَوْرِيْثًا."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-mitsal-5",
    "binaId": "mitsal",
    "label": "Mitsal 5 · Menjaga Tauhid (وَحَّدَ · يَسَّرَ)",
    "binaLabel": "مِثَال (Bab 2)",
    "spokenSentence": "حِّدْ رَبَّكَ دَائِمًا، فَالدِّيْنُ مُيَسِّرٌ عَلَى النَّاسِ.",
    "spokenLatin": "Hidd [bentuk salah sengaja tanpa wawu] rabbaka dā’iman, fad-dīnu muyassirun ‘alan-nāsi.",
    "correctSentence": "وَحِّدْ رَبَّكَ دَائِمًا، فَالدِّيْنُ مُيَسَّرٌ عَلَى النَّاسِ.",
    "artiId": "Esakanlah Tuhanmu selalu, karena agama ini dimudahkan bagi manusia.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "حِّدْ",
        "correctWord": "وَحِّدْ",
        "reasonId": "Fi'il Amr Mitsal Bab 2 tidak membuang huruf wawu: وَحِّدْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُيَسِّرٌ",
        "correctWord": "مُيَسَّرٌ",
        "reasonId": "Isim Maf'ul (yang dimudahkan) adalah مُيَسَّرٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-ajwaf-1",
    "binaId": "ajwaf",
    "label": "Ajwaf 1 · Mengubah Arah (حَوَّلَ)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "spokenSentence": "حَوَّلْ وَجْهَكَ إِلَى الْقِبْلَةِ تَحْوِلَةً سَرِيْعَةً.",
    "spokenLatin": "Hawwal wajhaka ilal-qiblati tahwilatan sarī‘atan.",
    "correctSentence": "حَوِّلْ وَجْهَكَ إِلَى الْقِبْلَةِ تَحْوِيْلًا سَرِيْعًا.",
    "artiId": "Arahkanlah wajahmu ke kiblat dengan pemindahan yang cepat.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "حَوَّلْ",
        "correctWord": "حَوِّلْ",
        "reasonId": "Fi'il Amr Ajwaf Bab 2 berharakat kasrah pada wawu bertasydid: حَوِّلْ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَحْوِلَةً",
        "correctWord": "تَحْوِيْلًا",
        "reasonId": "Mashdar Ajwaf Bab 2 berwazan تَفْعِيْلًا: تَحْوِيْلًا."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-ajwaf-2",
    "binaId": "ajwaf",
    "label": "Ajwaf 2 · Larangan Memalsukan (زَوَّرَ)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "spokenSentence": "لَا تُزَوَّرِ الشَّهَادَةَ، فَالتَّوْقِيْعُ مُزَوِّرٌ.",
    "spokenLatin": "Lā tuzawwarisy-syahādata, fat-tauqī‘u muzawwirun.",
    "correctSentence": "لَا تُزَوِّرِ الشَّهَادَةَ، فَالتَّوْقِيْعُ مُزَوَّرٌ.",
    "artiId": "Janganlah engkau memalsukan ijazah, karena tanda tangan itu palsu (dipalsukan).",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُزَوَّرِ",
        "correctWord": "تُزَوِّرِ",
        "reasonId": "Fi'il Nahyi dari زَوَّرَ adalah لَا تُزَوِّرْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُزَوِّرٌ",
        "correctWord": "مُزَوَّرٌ",
        "reasonId": "Isim Maf'ul (yang dipalsukan) adalah مُزَوَّرٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-ajwaf-3",
    "binaId": "ajwaf",
    "label": "Ajwaf 3 · Membolehkan Syariat (جَوَّزَ)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "spokenSentence": "لَا يُجِيْزُ الْعَالِمُ هَذَا بِلَا تَجْوِزَةٍ شَرْعِيَّةٍ.",
    "spokenLatin": "Lā yujīzul-‘ālimu hādzā bilā tajwizatin syar‘iyyatin.",
    "correctSentence": "لَا يُجَوِّزُ الْعَالِمُ هَذَا بِلَا تَجْوِيْزٍ شَرْعِيٍّ.",
    "artiId": "Ulama itu tidak membolehkan hal ini tanpa pembolehan syar'i.",
    "errors": [
      {
        "shighatLabel": "Fi'il Mudhari'",
        "wrongWord": "يُجِيْزُ",
        "correctWord": "يُجَوِّزُ",
        "reasonId": "Fi'il Mudhari' dari جَوَّزَ (wazan فَعَّلَ) mempertahankan wawu bertasydid: يُجَوِّزُ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَجْوِزَةٍ",
        "correctWord": "تَجْوِيْزٍ",
        "reasonId": "Mashdar dari جَوَّزَ berwazan تَفْعِيْل: تَجْوِيْزًا (majrur: تَجْوِيْزٍ)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-ajwaf-4",
    "binaId": "ajwaf",
    "label": "Ajwaf 4 · Jangan Berpanjang Lebar (طَوَّلَ)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "spokenSentence": "لَا تُطَوَّلْ فِي الْخُطْبَةِ، فَالْكَلَامُ مُطَوِّلٌ جِدًّا.",
    "spokenLatin": "Lā tuthawwal fil-khuthbati, fal-kalāmu muthawwilun jiddan.",
    "correctSentence": "لَا تُطَوِّلْ فِي الْخُطْبَةِ، فَالْكَلَامُ مُطَوَّلٌ جِدًّا.",
    "artiId": "Janganlah engkau memanjangkan khutbah, karena pembicaraan itu sangat dipanjangkan.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُطَوَّلْ",
        "correctWord": "تُطَوِّلْ",
        "reasonId": "Fi'il Nahyi dari طَوَّلَ adalah لَا تُطَوِّلْ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُطَوِّلٌ",
        "correctWord": "مُطَوَّلٌ",
        "reasonId": "Isim Maf'ul (yang dipanjangkan) adalah مُطَوَّلٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-ajwaf-5",
    "binaId": "ajwaf",
    "label": "Ajwaf 5 · Memindahkan dan Memalsukan (حَوَّلَ · زَوَّرَ)",
    "binaLabel": "أَجْوَف (Bab 2)",
    "spokenSentence": "الْكَاذِبُ مُزَوَّرٌ لِلْحَقَائِقِ، وَالنَّصُّ مُحَوِّلٌ إِلَى الْعَرَبِيَّةِ.",
    "spokenLatin": "Al-kādzibu muzawwarun lil-haqā’iqi, wan-nashshu muhawwilun ilal-‘arabiyyati.",
    "correctSentence": "الْكَاذِبُ مُزَوِّرٌ لِلْحَقَائِقِ، وَالنَّصُّ مُحَوَّلٌ إِلَى الْعَرَبِيَّةِ.",
    "artiId": "Pendusta itu pemalsu fakta, sedangkan teks itu dialihkan ke bahasa Arab.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُزَوَّرٌ",
        "correctWord": "مُزَوِّرٌ",
        "reasonId": "Isim Fa'il (pemalsu) adalah مُزَوِّرٌ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُحَوِّلٌ",
        "correctWord": "مُحَوَّلٌ",
        "reasonId": "Isim Maf'ul (yang dialihkan) adalah مُحَوَّلٌ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-naqish-1",
    "binaId": "naqish",
    "label": "Naqish 1 · Mendidik Anak (رَبَّى)",
    "binaLabel": "نَاقِص (Bab 2)",
    "spokenSentence": "الْوَالِدُ مُرَبِّيٌ أَوْلَادَهُ تَرْبِيْيًا حَسَنًا.",
    "spokenLatin": "Al-wālidu murabbiyun aulādahu tarbīyan hasanan.",
    "correctSentence": "الْوَالِدُ مُرَبٍّ أَوْلَادَهُ تَرْبِيَةً حَسَنَةً.",
    "artiId": "Ayah itu mendidik anak-anaknya dengan pendidikan yang baik.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُرَبِّيٌ",
        "correctWord": "مُرَبٍّ",
        "reasonId": "Isim Fa'il nakirah Naqish adalah isim manqush: مُرَبٍّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَرْبِيْيًا",
        "correctWord": "تَرْبِيَةً",
        "reasonId": "Mashdar Naqish Bab 2 wajib berwazan تَفْعِلَةً: تَرْبِيَةً."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-naqish-2",
    "binaId": "naqish",
    "label": "Naqish 2 · Shalat di Masjid (صَلَّى)",
    "binaLabel": "نَاقِص (Bab 2)",
    "spokenSentence": "يَا أَخِي، صَلِّيْ فِي الْمَسْجِدِ وَلَا تُصَلِّيْ فِي الطَّرِيْقِ.",
    "spokenLatin": "Yā akhī, shallī fil-masjidi wa lā tushallī fith-tharīqi.",
    "correctSentence": "يَا أَخِي، صَلِّ فِي الْمَسْجِدِ وَلَا تُصَلِّ فِي الطَّرِيْقِ.",
    "artiId": "Wahai saudaraku, shalatlah di masjid dan jangan shalat di jalan.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "صَلِّيْ",
        "correctWord": "صَلِّ",
        "reasonId": "Fi'il Amr Naqish membuang huruf ya': صَلِّ."
      },
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُصَلِّيْ",
        "correctWord": "تُصَلِّ",
        "reasonId": "Fi'il Nahyi Naqish majzum dengan membuang ya': لَا تُصَلِّ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-naqish-3",
    "binaId": "naqish",
    "label": "Naqish 3 · Membersihkan Hati (نَقَّى)",
    "binaLabel": "نَاقِص (Bab 2)",
    "spokenSentence": "نَقِّيْ قَلْبَكَ مِنَ الْحَسَدِ، فَالْقَلْبُ مُنَقِّيٌ بِالصِّدْقِ.",
    "spokenLatin": "Naqqī qalbaka minal-hasadi, fal-qalbu munaqqiyun bish-shidqi.",
    "correctSentence": "نَقِّ قَلْبَكَ مِنَ الْحَسَدِ، فَالْقَلْبُ مُنَقًّى بِالصِّدْقِ.",
    "artiId": "Bersihkanlah hatimu dari iri dengki, karena hati itu dibersihkan dengan kejujuran.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "نَقِّيْ",
        "correctWord": "نَقِّ",
        "reasonId": "Fi'il Amr Naqish membuang huruf ya': نَقِّ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُنَقِّيٌ",
        "correctWord": "مُنَقًّى",
        "reasonId": "Isim Maf'ul Naqish berbentuk isim maqshur: مُنَقًّى."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-naqish-4",
    "binaId": "naqish",
    "label": "Naqish 4 · Memberi Nama (سَمَّى)",
    "binaLabel": "نَاقِص (Bab 2)",
    "spokenSentence": "لَا تُسَمِّيْ ابْنَكَ بِاسْمٍ قَبِيْحٍ عِنْدَ تَسْمِيْيِهِ.",
    "spokenLatin": "Lā tusammī ibnaka bismin qabīhin ‘inda tasmīyihi.",
    "correctSentence": "لَا تُسَمِّ ابْنَكَ بِاسْمٍ قَبِيْحٍ عِنْدَ تَسْمِيَتِهِ.",
    "artiId": "Janganlah engkau menamai anakmu dengan nama yang buruk saat penamaannya.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُسَمِّيْ",
        "correctWord": "تُسَمِّ",
        "reasonId": "Fi'il Nahyi Naqish membuang ya': لَا تُسَمِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَسْمِيْيِهِ",
        "correctWord": "تَسْمِيَتِهِ",
        "reasonId": "Mashdar Naqish wajib berwazan تَفْعِلَةً (تَسْمِيَة)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-naqish-5",
    "binaId": "naqish",
    "label": "Naqish 5 · Tempat Shalat (صَلَّى)",
    "binaLabel": "نَاقِص (Bab 2)",
    "spokenSentence": "الْمُسْلِمُ مُصَلِّيٌ فِي مُصَلٍّ نَظِيْفٍ.",
    "spokenLatin": "Al-muslimu mushalliyun fī mushallin nazhīfin.",
    "correctSentence": "الْمُسْلِمُ مُصَلٍّ فِي مُصَلًّى نَظِيْفٍ.",
    "artiId": "Seorang muslim sedang shalat di tempat shalat (mushalla) yang bersih.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُصَلِّيٌ",
        "correctWord": "مُصَلٍّ",
        "reasonId": "Isim Fa'il nakirah Naqish adalah مُصَلٍّ."
      },
      {
        "shighatLabel": "Isim Makan",
        "wrongWord": "مُصَلٍّ",
        "correctWord": "مُصَلًّى",
        "reasonId": "Isim Makan Naqish berwazan isim maqshur: مُصَلًّى."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_mafruq-1",
    "binaId": "lafif_mafruq",
    "label": "Lafif Mafruq 1 · Pesan Kebaikan (وَصَّى)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "spokenSentence": "وَصِّيْ أَخَاكَ بِتَوْصِيْيٍ حَسَنٍ.",
    "spokenLatin": "Washshī akhāka bitaushīyin hasanin.",
    "correctSentence": "وَصِّ أَخَاكَ بِتَوْصِيَةٍ حَسَنَةٍ.",
    "artiId": "Berpesanlah kepada saudaramu dengan wasiat yang baik.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "وَصِّيْ",
        "correctWord": "وَصِّ",
        "reasonId": "Fi'il Amr Lafif Mafruq membuang ya': وَصِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "بِتَوْصِيْيٍ",
        "correctWord": "بِتَوْصِيَةٍ",
        "reasonId": "Mashdar Lafif Mafruq wajib berwazan تَفْعِلَةً (تَوْصِيَةً)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_mafruq-2",
    "binaId": "lafif_mafruq",
    "label": "Lafif Mafruq 2 · Menghias Pakaian (وَشَّى)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "spokenSentence": "الْخَيَّاطُ مُوَشِّيٌ لِلثَّوْبِ فَهُوَ مُوَشٍّ بِالْحَرِيْرِ.",
    "spokenLatin": "Al-khayyāthu muwashsyiyun lits-tsaubi fahuwa muwashsyin bil-harīri.",
    "correctSentence": "الْخَيَّاطُ مُوَشٍّ لِلثَّوْبِ فَهُوَ مُوَشًّى بِالْحَرِيْرِ.",
    "artiId": "Penjahit itu menghias pakaian sehingga baju itu dihiasi dengan sutra.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُوَشِّيٌ",
        "correctWord": "مُوَشٍّ",
        "reasonId": "Isim Fa'il nakirah Lafif Mafruq adalah مُوَشٍّ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُوَشٍّ",
        "correctWord": "مُوَشًّى",
        "reasonId": "Isim Maf'ul Lafif Mafruq adalah مُوَشًّى (isim maqshur)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_mafruq-3",
    "binaId": "lafif_mafruq",
    "label": "Lafif Mafruq 3 · Menepati Janji (وَفَّى)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "spokenSentence": "يَا أَخِي، وَفِّيْ بِوَعْدِكَ بِتَوْفِيْيٍ كَامِلٍ.",
    "spokenLatin": "Yā akhī, waffī biwa‘dika bitaufīyin kāmilin.",
    "correctSentence": "يَا أَخِي، وَفِّ بِوَعْدِكَ بِتَوْفِيَةٍ كَامِلَةٍ.",
    "artiId": "Wahai saudaraku, tepatilah janjimu dengan penunaian yang sempurna.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "وَفِّيْ",
        "correctWord": "وَفِّ",
        "reasonId": "Fi'il Amr Lafif Mafruq membuang ya': وَفِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "بِتَوْفِيْيٍ",
        "correctWord": "بِتَوْفِيَةٍ",
        "reasonId": "Mashdar dari وَفَّى adalah تَوْفِيَةً."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_mafruq-4",
    "binaId": "lafif_mafruq",
    "label": "Lafif Mafruq 4 · Jangan Berpaling (وَلَّى)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "spokenSentence": "لَا تُوَلِّيْ عَنِ الْخَيْرِ، فَالْغَافِلُ مُوَلِّيٌ عَنْهُ.",
    "spokenLatin": "Lā tuwallī ‘anil-khairi, fal-ghāfilu muwalliyun ‘anhu.",
    "correctSentence": "لَا تُوَلِّ عَنِ الْخَيْرِ، فَالْغَافِلُ مُوَلٍّ عَنْهُ.",
    "artiId": "Janganlah engkau berpaling dari kebaikan, karena orang yang lalai selalu berpaling darinya.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُوَلِّيْ",
        "correctWord": "تُوَلِّ",
        "reasonId": "Fi'il Nahyi Lafif Mafruq membuang ya': لَا تُوَلِّ."
      },
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُوَلِّيٌ",
        "correctWord": "مُوَلٍّ",
        "reasonId": "Isim Fa'il nakirah marfu' Lafif Mafruq adalah مُوَلٍّ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_mafruq-5",
    "binaId": "lafif_mafruq",
    "label": "Lafif Mafruq 5 · Amanah yang Diwasiatkan (وَصَّى)",
    "binaLabel": "لَفِيْف مَفْرُوْق (Bab 2)",
    "spokenSentence": "الْأُسْتَاذُ مُوَصِّيٌ طُلَّابَهُ، وَالْأَمَانَةُ مُوَصٍّ بِهَا.",
    "spokenLatin": "Al-ustādzu muwashshiyun thullābahu, wal-amānatu muwashshin bihā.",
    "correctSentence": "الْأُسْتَاذُ مُوَصٍّ طُلَّابَهُ، وَالْأَمَانَةُ مُوَصًّى بِهَا.",
    "artiId": "Ustadz itu berwasiat kepada murid-muridnya, dan amanah itu diwasiatkan.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُوَصِّيٌ",
        "correctWord": "مُوَصٍّ",
        "reasonId": "Isim Fa'il nakirah adalah مُوَصٍّ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُوَصٍّ",
        "correctWord": "مُوَصًّى",
        "reasonId": "Isim Maf'ul adalah مُوَصًّى (isim maqshur)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_maqrun-1",
    "binaId": "lafif_maqrun",
    "label": "Lafif Maqrun 1 · Menguatkan Fisik (قَوَّى)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "spokenSentence": "قَوِّيْ جِسْمَكَ بِالرِّيَاضَةِ تَقْوِيْيًا مُتَوَازِنًا.",
    "spokenLatin": "Qawwī jismaka bir-riyādhati taqwīyan mutawāzinan.",
    "correctSentence": "قَوِّ جِسْمَكَ بِالرِّيَاضَةِ تَقْوِيَةً مُتَوَازِنَةً.",
    "artiId": "Kuatkanlah tubuhmu dengan olahraga secara seimbang.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "قَوِّيْ",
        "correctWord": "قَوِّ",
        "reasonId": "Fi'il Amr Lafif Maqrun membuang ya': قَوِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَقْوِيْيًا",
        "correctWord": "تَقْوِيَةً",
        "reasonId": "Mashdar Lafif Maqrun wajib berwazan تَفْعِلَةً: تَقْوِيَةً."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_maqrun-2",
    "binaId": "lafif_maqrun",
    "label": "Lafif Maqrun 2 · Menjaga Lisan (لَوَّى)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "spokenSentence": "لَا تُلَوِّيْ لِسَانَكَ عِنْدَ تَلْوِيْيِ الْكَلَامِ.",
    "spokenLatin": "Lā tulawwī lisānaka ‘inda talwīyil-kalāmi.",
    "correctSentence": "لَا تُلَوِّ لِسَانَكَ عِنْدَ تَلْوِيَةِ الْكَلَامِ.",
    "artiId": "Janganlah engkau memutarbalikkan lisanmu saat memutarbalikkan perkataan.",
    "errors": [
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُلَوِّيْ",
        "correctWord": "تُلَوِّ",
        "reasonId": "Fi'il Nahyi Lafif Maqrun membuang ya': لَا تُلَوِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "تَلْوِيْيِ",
        "correctWord": "تَلْوِيَةِ",
        "reasonId": "Mashdar dari لَوَّى adalah تَلْوِيَةً."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_maqrun-3",
    "binaId": "lafif_maqrun",
    "label": "Lafif Maqrun 3 · Menjauhi Kesesatan (غَوَّى)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "spokenSentence": "الشَّيْطَانُ مُغَوِّيٌ لِلْإِنْسَانِ، فَلَا تُغَوِّيْ غَيْرَكَ.",
    "spokenLatin": "Asy-syaithānu mughawwiyun lil-insāni, falā tughawwī ghairaka.",
    "correctSentence": "الشَّيْطَانُ مُغَوٍّ لِلْإِنْسَانِ، فَلَا تُغَوِّ غَيْرَكَ.",
    "artiId": "Setan itu menyesatkan manusia, maka janganlah engkau menyesatkan orang lain.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُغَوِّيٌ",
        "correctWord": "مُغَوٍّ",
        "reasonId": "Isim Fa'il nakirah adalah مُغَوٍّ."
      },
      {
        "shighatLabel": "Fi'il Nahyi",
        "wrongWord": "تُغَوِّيْ",
        "correctWord": "تُغَوِّ",
        "reasonId": "Fi'il Nahyi Lafif Maqrun membuang ya': لَا تُغَوِّ."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_maqrun-4",
    "binaId": "lafif_maqrun",
    "label": "Lafif Maqrun 4 · Meluruskan Shaf (سَوَّى)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "spokenSentence": "سَوِّيْ صَفَّكَ بِتَسْوِيْيٍ تَامٍّ.",
    "spokenLatin": "Sawwī shaffaka bitaswīyin tāmmin.",
    "correctSentence": "سَوِّ صَفَّكَ بِتَسْوِيَةٍ تَامَّةٍ.",
    "artiId": "Ratakanlah shafmu dengan perataan yang sempurna.",
    "errors": [
      {
        "shighatLabel": "Fi'il Amr",
        "wrongWord": "سَوِّيْ",
        "correctWord": "سَوِّ",
        "reasonId": "Fi'il Amr Lafif Maqrun membuang ya': سَوِّ."
      },
      {
        "shighatLabel": "Mashdar",
        "wrongWord": "بِتَسْوِيْيٍ",
        "correctWord": "بِتَسْوِيَةٍ",
        "reasonId": "Mashdar Lafif Maqrun wajib berwazan تَفْعِلَةً (تَسْوِيَةً)."
      }
    ],
    "replySeconds": 14
  },
  {
    "id": "kt-b2-lafif_maqrun-5",
    "binaId": "lafif_maqrun",
    "label": "Lafif Maqrun 5 · Iman yang Kuat (قَوَّى)",
    "binaLabel": "لَفِيْف مَقْرُوْن (Bab 2)",
    "spokenSentence": "الْعِلْمُ مُقَوِّيٌ لِلْإِيْمَانِ، فَالْقَلْبُ مُقَوٍّ بِهِ.",
    "spokenLatin": "Al-‘ilmu muqawwiyun lil-īmāni, fal-qalbu muqawwin bihi.",
    "correctSentence": "الْعِلْمُ مُقَوٍّ لِلْإِيْمَانِ، فَالْقَلْبُ مُقَوًّى بِهِ.",
    "artiId": "Ilmu menguatkan iman, sehingga hati dikuatkan dengannya.",
    "errors": [
      {
        "shighatLabel": "Isim Fa'il",
        "wrongWord": "مُقَوِّيٌ",
        "correctWord": "مُقَوٍّ",
        "reasonId": "Isim Fa'il nakirah adalah مُقَوٍّ."
      },
      {
        "shighatLabel": "Isim Maf'ul",
        "wrongWord": "مُقَوٍّ",
        "correctWord": "مُقَوًّى",
        "reasonId": "Isim Maf'ul adalah مُقَوًّى (isim maqshur)."
      }
    ],
    "replySeconds": 14
  }
];

function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sampleBalancedBab2<T extends { id: string; binaId: Reguler2BinaId }>(
  allItems: readonly T[],
  filter: Reguler2Bab2BinaId | 'all',
  count = 5
): T[] {
  const safeCount = Math.max(0, count);
  if (filter !== 'all') {
    return shuffleArray(allItems.filter((x) => x.binaId === filter)).slice(0, safeCount);
  }
  const picked: T[] = [];
  const usedIds = new Set<string>();
  for (const b of shuffleArray(REGULER2_BAB2_BINA_ORDER)) {
    if (picked.length >= safeCount) break;
    const pool = shuffleArray(allItems.filter((x) => x.binaId === b));
    if (pool[0]) {
      picked.push(pool[0]);
      usedIds.add(pool[0].id);
    }
  }
  for (const item of shuffleArray(allItems.filter((x) => !usedIds.has(x.id)))) {
    if (picked.length >= safeCount) break;
    picked.push(item);
  }
  return shuffleArray(picked);
}

export function sampleBab2FlashcardsForFilter(
  filter: Reguler2Bab2BinaId | 'all',
  count = 5
): FlashcardItem[] {
  return sampleBalancedBab2(ALL_REGULER2_BAB2_FLASHCARDS, filter, count);
}

export function sampleBab2SambungForFilter(
  filter: Reguler2Bab2BinaId | 'all',
  count = 5
): SambungSuaraItem[] {
  return sampleBalancedBab2(ALL_REGULER2_BAB2_SAMBUNG_SUARA, filter, count);
}

export function sampleBab2KoreksiForFilter(
  filter: Reguler2Bab2BinaId | 'all',
  count = 5
): KoreksiTashrifItem[] {
  return sampleBalancedBab2(ALL_REGULER2_BAB2_KOREKSI_TASHRIF, filter, count);
}

export function getReguler2Bab2LisanBankSizes(filter: Reguler2Bab2BinaId | 'all') {
  const countIn = <T extends { binaId: Reguler2BinaId }>(arr: readonly T[]) =>
    filter === 'all' ? arr.length : arr.filter((x) => x.binaId === filter).length;
  const flashcard = countIn(ALL_REGULER2_BAB2_FLASHCARDS);
  const sambung = countIn(ALL_REGULER2_BAB2_SAMBUNG_SUARA);
  const gundul = countIn(ALL_REGULER2_BAB2_KOREKSI_TASHRIF);
  return {
    flashcard,
    sambung,
    gundul,
    total: flashcard + sambung + gundul,
  };
}
