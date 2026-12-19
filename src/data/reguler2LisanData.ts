export type Reguler2BinaId = 'shahih' | 'mudhaaf' | 'ajwaf_wawi' | 'naqish_wawi';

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
  fiilAmr: 'أُفْعُلْ',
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
    fiilAmr: 'أُنْصُرْ',
    fiilNahyi: 'لَا تَنْصُرْ',
    isimZamanMakanMim: 'مَنْصَرٌ',
    isimAlat: 'مِنْصَرٌ',
    catatanIlaal:
      'Semua huruf aslinya shahih (ن-ص-ر), sehingga mengikuti wazan فَعَلَ - يَفْعُلُ secara utuh tanpa perubahan huruf.',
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
      'Huruf kembar (د-د) diidghamkan pada hampir semua shighat, kecuali Isim Maf\'ul (مَمْدُوْدٌ) karena terpisah wawu maf\'ul.',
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
      'Akar ص-و-ن: wawu berubah jadi alif di صَانَ, jadi hamzah di صَائِنٌ, gugur di صُنْ & لَا تَصُنْ, serta tetap tampak di مِصْوَنٌ.',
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
    fiilAmr: 'أُغْزُ',
    fiilNahyi: 'لَا تَغْزُ',
    isimZamanMakanMim: 'مَغْزًى',
    isimAlat: 'مِغْزًى',
    catatanIlaal:
      'Akar غ-ز-و: Isim Fa\'il menjadi isim manqush (غَازٍ), Isim Maf\'ul bertasydid (مَغْزُوٌّ), dan huruf wawu gugur di Amr/Nahyi (أُغْزُ · لَا تَغْزُ).',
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

export function buildFlashcardsForFilter(
  filter: Reguler2BinaId | 'all'
): FlashcardItem[] {
  if (filter === 'all') {
    // 8 kartu campuran 4 bina' Bab 1 dimulai dari Shahih
    return [
      {
        id: 'fc-all-1',
        binaId: 'shahih',
        binaLabel: 'Shahih (نَصَرَ)',
        promptAr: 'نَصَرَ',
        shighatLabelId: "Isim Maf'ul",
        shighatLabelAr: 'اسم المفعول',
        answerAr: 'مَنْصُوْرٌ',
      },
      {
        id: 'fc-all-2',
        binaId: 'shahih',
        binaLabel: 'Shahih (نَصَرَ)',
        promptAr: 'نَصَرَ',
        shighatLabelId: "Fi'il Amr",
        shighatLabelAr: 'فعل الأمر',
        answerAr: 'أُنْصُرْ',
      },
      {
        id: 'fc-all-3',
        binaId: 'mudhaaf',
        binaLabel: "Mudha'af (مَدَّ)",
        promptAr: 'مَدَّ',
        shighatLabelId: "Isim Fa'il",
        shighatLabelAr: 'اسم الفاعل',
        answerAr: 'مَادٌّ',
      },
      {
        id: 'fc-all-4',
        binaId: 'mudhaaf',
        binaLabel: "Mudha'af (مَدَّ)",
        promptAr: 'مَدَّ',
        shighatLabelId: "Isim Maf'ul",
        shighatLabelAr: 'اسم المفعول',
        answerAr: 'مَمْدُوْدٌ',
      },
      {
        id: 'fc-all-5',
        binaId: 'ajwaf_wawi',
        binaLabel: 'Ajwaf Wawi (صَانَ)',
        promptAr: 'صَانَ',
        shighatLabelId: "Isim Fa'il",
        shighatLabelAr: 'اسم الفاعل',
        answerAr: 'صَائِنٌ',
      },
      {
        id: 'fc-all-6',
        binaId: 'ajwaf_wawi',
        binaLabel: 'Ajwaf Wawi (صَانَ)',
        promptAr: 'صَانَ',
        shighatLabelId: "Fi'il Amr",
        shighatLabelAr: 'فعل الأمر',
        answerAr: 'صُنْ',
      },
      {
        id: 'fc-all-7',
        binaId: 'naqish_wawi',
        binaLabel: 'Naqish Wawi (غَزَا)',
        promptAr: 'غَزَا',
        shighatLabelId: "Isim Fa'il",
        shighatLabelAr: 'اسم الفاعل',
        answerAr: 'غَازٍ',
      },
      {
        id: 'fc-all-8',
        binaId: 'naqish_wawi',
        binaLabel: 'Naqish Wawi (غَزَا)',
        promptAr: 'غَزَا',
        shighatLabelId: "Fi'il Nahyi",
        shighatLabelAr: 'الفعل الناهي',
        answerAr: 'لَا تَغْزُ',
      },
    ];
  }

  const entry =
    REGULER2_BAB1_ENTRIES.find((e) => e.id === filter) ?? REGULER2_BAB1_ENTRIES[0];

  // 8 shighat setelah Madhi (Mudhari' s.d. Isim Alat)
  const targetCols = REGULER2_SHIGHAT_COLUMNS.filter((c) => c.key !== 'madhi');
  return targetCols.map((col, idx) => ({
    id: `fc-${entry.id}-${idx}`,
    binaId: entry.id as Reguler2BinaId,
    binaLabel: `${entry.binaLabel} (${entry.madhi})`,
    promptAr: entry.madhi,
    shighatLabelId: col.labelId,
    shighatLabelAr: col.labelAr,
    answerAr: entry[col.key],
  }));
}

export interface SambungSuaraItem {
  id: Reguler2BinaId;
  title: string;
  binaLabel: string;
  promptItems: string[]; // Halaman 12 (4 shighat)
  promptLatin: string;
  expectedReply: string[]; // Halaman 13 (5 shighat)
  replySeconds: number;
}

export const REGULER2_BAB1_SAMBUNG_SUARA: SambungSuaraItem[] = [
  {
    id: 'shahih',
    title: 'Shahih · نَصَرَ - يَنْصُرُ',
    binaLabel: 'صحيح (Dimulai dari Fi\'il Shahih)',
    promptItems: ['نَصَرَ', 'يَنْصُرُ', 'نَصْرًا', 'نَاصِرٌ'],
    promptLatin: 'Nashara · yanshuru · nashran · nāshirun',
    expectedReply: ['مَنْصُوْرٌ', 'أُنْصُرْ', 'لَا تَنْصُرْ', 'مَنْصَرٌ', 'مِنْصَرٌ'],
    replySeconds: 12,
  },
  {
    id: 'mudhaaf',
    title: "Mudha'af · مَدَّ - يَمُدُّ",
    binaLabel: 'مضاعف',
    promptItems: ['مَدَّ', 'يَمُدُّ', 'مَدًّا', 'مَادٌّ'],
    promptLatin: 'Madda · yamuddu · maddan · māddun',
    expectedReply: ['مَمْدُوْدٌ', 'مُدَّ', 'لَا تَمُدَّ', 'مَمَدٌّ', 'مِمَدٌّ'],
    replySeconds: 12,
  },
  {
    id: 'ajwaf_wawi',
    title: 'Ajwaf Wawi · صَانَ - يَصُوْنُ',
    binaLabel: 'أجواف واوي',
    promptItems: ['صَانَ', 'يَصُوْنُ', 'صَوْنًا', 'صَائِنٌ'],
    promptLatin: 'Shāna · yashūnu · shaunan · shā\'inun',
    expectedReply: ['مَصُوْنٌ', 'صُنْ', 'لَا تَصُنْ', 'مَصَانٌ', 'مِصْوَنٌ'],
    replySeconds: 12,
  },
  {
    id: 'naqish_wawi',
    title: 'Naqish Wawi · غَزَا - يَغْزُوْ',
    binaLabel: 'ناقص واوي',
    promptItems: ['غَزَا', 'يَغْزُوْ', 'غَزْوًا', 'غَازٍ'],
    promptLatin: 'Ghazā · yaghzū · ghazwan · ghāzin',
    expectedReply: ['مَغْزُوٌّ', 'أُغْزُ', 'لَا تَغْزُ', 'مَغْزًى', 'مِغْزًى'],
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
    label: '1. Fi\'il Shahih (نَصَرَ)',
    unvoweled:
      'نصر المؤمن أخاه المظلوم، والله ينصر كل ناصر للحق، يا أخي أنصر المظلوم ولا تنصر الظالم، فإن الحق منصور دائما.',
    voweled:
      'نَصَرَ الْمُؤْمِنُ أَخَاهُ الْمَظْلُومَ، وَاللَّهُ يَنْصُرُ كُلَّ نَاصِرٍ لِلْحَقِّ، يَا أَخِي أُنْصُرِ الْمَظْلُومَ وَلَا تَنْصُرِ الظَّالِمَ، فَإِنَّ الْحَقَّ مَنْصُوْرٌ دَائِمًا.',
    artiId:
      'Seorang mukmin menolong saudaranya yang terzalimi, dan Allah menolong setiap penolong kebenaran. Wahai saudaraku, tolonglah yang terzalimi dan jangan menolong orang zalim, karena kebenaran senantiasa tertolong.',
    highlights: [
      { word: 'نَصَرَ', shighat: "Fi'il Madhi", bina: 'Shahih' },
      { word: 'يَنْصُرُ', shighat: "Fi'il Mudhari'", bina: 'Shahih' },
      { word: 'نَاصِرٍ', shighat: "Isim Fa'il", bina: 'Shahih' },
      { word: 'أُنْصُرْ', shighat: "Fi'il Amr", bina: 'Shahih' },
      { word: 'لَا تَنْصُرْ', shighat: "Fi'il Nahyi", bina: 'Shahih' },
      { word: 'مَنْصُوْرٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
    ],
  },
  {
    id: 'gd-mudhaaf',
    binaId: 'mudhaaf',
    label: "2. Mudha'af (مَدَّ)",
    unvoweled:
      'مد الغني يده للفقير، وهو يمد يد العون كل يوم، يا ولدي مد يدك بالخير ولا تمد يدك بالسوء، فالخير ممدود أثره.',
    voweled:
      'مَدَّ الْغَنِيُّ يَدَهُ لِلْفَقِيرِ، وَهُوَ يَمُدُّ يَدَ الْعَوْنِ كُلَّ يَوْمٍ، يَا وَلَدِي مُدَّ يَدَكَ بِالْخَيْرِ وَلَا تَمُدَّ يَدَكَ بِالسُّوءِ، فَالْخَيْرُ مَمْدُوْدٌ أَثَرُهُ.',
    artiId:
      'Orang kaya itu mengulurkan tangannya kepada fakir, dan ia mengulurkan bantuan setiap hari. Wahai anakku, ulurkan tanganmu dalam kebaikan dan jangan ulurkan dalam keburukan, karena kebaikan terbentang luas dampaknya.',
    highlights: [
      { word: 'مَدَّ', shighat: "Fi'il Madhi", bina: "Mudha'af" },
      { word: 'يَمُدُّ', shighat: "Fi'il Mudhari'", bina: "Mudha'af" },
      { word: 'مُدَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'لَا تَمُدَّ', shighat: "Fi'il Nahyi", bina: "Mudha'af" },
      { word: 'مَمْدُوْدٌ', shighat: "Isim Maf'ul (terurai)", bina: "Mudha'af" },
    ],
  },
  {
    id: 'gd-ajwaf',
    binaId: 'ajwaf_wawi',
    label: '3. Ajwaf Wawi (صَانَ)',
    unvoweled:
      'صان المسلم لسانه عن الكذب، فهو صائن لعرضه، يا بني صن سرك ولا تصن الباطل، فإن الأمانة مصونة عند الصادق.',
    voweled:
      'صَانَ الْمُسْلِمُ لِسَانَهُ عَنِ الْكَذِبِ، فَهُوَ صَائِنٌ لِعِرْضِهِ، يَا بُنَيَّ صُنْ سِرَّكَ وَلَا تَصُنِ الْبَاطِلَ، فَإِنَّ الْأَمَانَةَ مَصُوْنَةٌ عِنْدَ الصَّادِقِ.',
    artiId:
      'Seorang muslim menjaga lisannya dari dusta, maka ia penjaga kehormatannya. Wahai anakku, jagalah rahasiamu dan jangan menjaga kebatilan, karena amanah terjaga di sisi orang jujur.',
    highlights: [
      { word: 'صَانَ', shighat: "Fi'il Madhi", bina: 'Ajwaf Wawi' },
      { word: 'صَائِنٌ', shighat: "Isim Fa'il (hamzah)", bina: 'Ajwaf Wawi' },
      { word: 'صُنْ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Ajwaf Wawi' },
      { word: 'لَا تَصُنْ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Ajwaf Wawi' },
      { word: 'مَصُوْنٌ', shighat: "Isim Maf'ul", bina: 'Ajwaf Wawi' },
    ],
  },
  {
    id: 'gd-naqish',
    binaId: 'naqish_wawi',
    label: '4. Naqish Wawi (غَزَا)',
    unvoweled:
      'غزا الجيش الباطل بشجاعة، والغازي الصادق يغزو في سبيل الحق، يا بطل أغز الجهل بالعلم ولا تغز الأبرياء.',
    voweled:
      'غَزَا الْجَيْشُ الْبَاطِلَ بِشَجَاعَةٍ، وَالْغَازِي الصَّادِقُ يَغْزُوْ فِي سَبِيلِ الْحَقِّ، يَا بَطَلُ أُغْزُ الْجَهْلَ بِالْعِلْمِ وَلَا تَغْزُ الْأَبْرِيَاءَ.',
    artiId:
      'Pasukan itu memerangi kebatilan dengan keberanian, dan pejuang yang jujur berjuang di jalan kebenaran. Wahai pahlawan, perangilah kebodohan dengan ilmu dan jangan memerangi orang-orang tak bersalah.',
    highlights: [
      { word: 'غَزَا', shighat: "Fi'il Madhi", bina: 'Naqish Wawi' },
      { word: 'غَازٍ / الْغَازِي', shighat: "Isim Fa'il (manqush)", bina: 'Naqish Wawi' },
      { word: 'يَغْزُوْ', shighat: "Fi'il Mudhari'", bina: 'Naqish Wawi' },
      { word: 'أُغْزُ', shighat: "Fi'il Amr (wawu gugur)", bina: 'Naqish Wawi' },
      { word: 'لَا تَغْزُ', shighat: "Fi'il Nahyi (wawu gugur)", bina: 'Naqish Wawi' },
    ],
  },
  {
    id: 'gd-all',
    binaId: 'all',
    label: "5. Campuran 4 Bina' Bab 1",
    unvoweled:
      'يا طالب العلم، أنصر الحق، ومد يدك للمحتاج، وصن لسانك عن اللغو، ولا تغز أخاك بظلم، فإن الصادق منصور ومصون عند ربه.',
    voweled:
      'يَا طَالِبَ الْعِلْمِ، أُنْصُرِ الْحَقَّ، وَمُدَّ يَدَكَ لِلْمُحْتَاجِ، وَصُنْ لِسَانَكَ عَنِ اللَّغْوِ، وَلَا تَغْزُ أَخَاكَ بِظُلْمٍ، فَإِنَّ الصَّادِقَ مَنْصُوْرٌ وَمَصُوْنٌ عِنْدَ رَبِّهِ.',
    artiId:
      'Wahai penuntut ilmu, tolonglah kebenaran, ulurkan tanganmu kepada yang membutuhkan, jagalah lisanmu dari kesia-siaan, dan jangan menyerang saudaramu dengan kezaliman, karena orang jujur tertolong dan terjaga di sisi Rabb-nya.',
    highlights: [
      { word: 'أُنْصُرْ', shighat: "Fi'il Amr", bina: 'Shahih' },
      { word: 'مُدَّ', shighat: "Fi'il Amr", bina: "Mudha'af" },
      { word: 'صُنْ', shighat: "Fi'il Amr", bina: 'Ajwaf Wawi' },
      { word: 'لَا تَغْزُ', shighat: "Fi'il Nahyi", bina: 'Naqish Wawi' },
      { word: 'مَنْصُوْرٌ', shighat: "Isim Maf'ul", bina: 'Shahih' },
      { word: 'مَصُوْنٌ', shighat: "Isim Maf'ul", bina: 'Ajwaf Wawi' },
    ],
  },
];
