/**
 * Rehberlik Servisi - YKS (TYT, AYT, YDT) Puan ve Yıllara Göre Sıralama Hesaplama Motoru
 * Karşılaştırmalı sıralama simülasyonu
 */

// Soru Sayıları ve Sınav Yapısı
const EXAM_CONFIG = {
  tyt: {
    turkce: { name: 'Türkçe', max: 40 },
    sosyal: { name: 'Sosyal Bilimler', max: 20 },
    mat: { name: 'Temel Matematik', max: 40 },
    fen: { name: 'Fen Bilimleri', max: 20 }
  },
  ayt: {
    mat: { name: 'Matematik', max: 40 },
    fizik: { name: 'Fizik', max: 14 },
    kimya: { name: 'Kimya', max: 13 },
    biyoloji: { name: 'Biyoloji', max: 13 },
    edebiyat: { name: 'Türk Dili ve Ed.', max: 24 },
    tarih1: { name: 'Tarih-1', max: 10 },
    cografya1: { name: 'Coğrafya-1', max: 6 },
    tarih2: { name: 'Tarih-2', max: 11 },
    cografya2: { name: 'Coğrafya-2', max: 11 },
    felsefe: { name: 'Felsefe Grubu', max: 12 },
    din: { name: 'Din Kültürü / Ek Fel.', max: 6 }
  },
  ydt: {
    dil: { name: 'Yabancı Dil Testi', max: 80 }
  }
};

// ÖSYM Katsayıları (Örnek standartlaştırılmış ağırlıklar - Max Ham: 500.00)
const COEFFICIENTS = {
  base: 100.00,
  tyt: {
    turkce: 3.30,
    mat: 3.30,
    sosyal: 3.40,
    fen: 3.40
  },
  tyt_lisans: {
    // Lisans hesaplamasında TYT %40 katkısı
    turkce: 1.32,
    mat: 1.32,
    sosyal: 1.36,
    fen: 1.36
  },
  ayt_say: {
    mat: 3.00,
    fizik: 2.857,
    kimya: 3.077,
    biyoloji: 3.077
  },
  ayt_ea: {
    mat: 3.00,
    edebiyat: 3.00,
    tarih1: 2.80,
    cografya1: 3.333
  },
  ayt_soz: {
    edebiyat: 3.00,
    tarih1: 2.80,
    cografya1: 3.333,
    tarih2: 2.91,
    cografya2: 2.91,
    felsefe: 3.00,
    din: 3.333
  },
  ydt_dil: {
    dil: 3.00
  }
};

// ÖSYM Resmi Yığınsal Dağılım Ankraj Noktaları (2020 - 2024 Y-SAY, Y-EA, Y-SÖZ, Y-DİL, Y-TYT)
// Puan -> Sıralama eşleşmeleri (Yerleştirme Puanları bazında)
const RANKING_BENCHMARKS = {
  SAY: {
    2024: [
      [560, 1], [550, 162], [540, 950], [530, 2271], [520, 4200], [510, 7029],
      [500, 10500], [490, 14673], [480, 19500], [470, 25274], [460, 31500], [450, 38578],
      [440, 46200], [430, 54307], [420, 63100], [410, 72418], [400, 82500], [390, 93485],
      [380, 105200], [370, 118000], [360, 131500], [350, 146000], [340, 161800], [330, 178900],
      [320, 197500], [310, 218000], [300, 240000], [280, 290000], [260, 352000], [240, 430000],
      [220, 530000], [200, 660000], [180, 830000], [150, 1307000]
    ],
    2023: [
      [560, 1], [550, 490], [540, 2100], [530, 4680], [520, 8500], [510, 13400],
      [500, 19200], [490, 26000], [480, 33500], [470, 42000], [460, 51500], [450, 62000],
      [440, 73500], [430, 86000], [420, 99500], [410, 114000], [400, 130000], [390, 147500],
      [380, 166500], [370, 187000], [360, 209000], [350, 233000], [340, 259000], [330, 287000],
      [320, 318000], [310, 352000], [300, 390000], [280, 475000], [260, 575000], [240, 695000],
      [220, 840000], [200, 1010000], [180, 1220000], [150, 1500000]
    ],
    2022: [
      [560, 1], [550, 380], [540, 1750], [530, 4100], [520, 7600], [510, 12200],
      [500, 17800], [490, 24500], [480, 32100], [470, 40800], [460, 50200], [450, 60800],
      [440, 72500], [430, 85200], [420, 99000], [410, 114000], [400, 130500], [390, 148000],
      [380, 167500], [370, 188500], [360, 211000], [350, 236000], [340, 263000], [330, 292000],
      [320, 324000], [310, 360000], [300, 400000], [280, 490000], [260, 595000], [240, 720000],
      [220, 870000], [200, 1050000], [180, 1260000], [150, 1450000]
    ],
    2021: [
      // 2021 YKS tarihinin en zor sınavı! (Netler düşükken derece çok yüksekti)
      [560, 1], [550, 52], [540, 260], [530, 680], [520, 1480], [510, 2750],
      [500, 4600], [490, 7150], [480, 10500], [470, 14800], [460, 20100], [450, 26500],
      [440, 34200], [430, 43200], [420, 53800], [410, 66000], [400, 79800], [390, 95500],
      [380, 113000], [370, 132800], [360, 154800], [350, 179200], [340, 206000], [330, 235500],
      [320, 268000], [310, 304000], [300, 345000], [280, 438000], [260, 545000], [240, 668000],
      [220, 810000], [200, 975000], [180, 1160000], [150, 1350000]
    ],
    2020: [
      [560, 1], [550, 620], [540, 2700], [530, 6100], [520, 11200], [510, 17600],
      [500, 25200], [490, 34100], [480, 44200], [470, 55500], [460, 68000], [450, 81800],
      [440, 96800], [430, 113000], [420, 130500], [410, 149500], [400, 170000], [390, 192000],
      [380, 216000], [370, 242000], [360, 270000], [350, 300000], [340, 333000], [330, 369000],
      [320, 408000], [310, 451000], [300, 498000], [280, 605000], [260, 725000], [240, 860000],
      [220, 1010000], [200, 1180000], [180, 1370000], [150, 1550000]
    ]
  },
  EA: {
    2024: [
      [560, 1], [550, 5], [540, 28], [530, 80], [520, 185], [510, 340],
      [500, 590], [490, 940], [480, 1420], [470, 1992], [460, 2980], [450, 4269],
      [440, 6900], [430, 11111], [420, 16800], [410, 24612], [400, 34800], [390, 47800],
      [380, 63800], [370, 83500], [360, 107500], [350, 136500], [340, 171500], [330, 213500],
      [320, 263500], [310, 322500], [300, 392000], [280, 565000], [260, 780000], [240, 1040000],
      [220, 1350000], [200, 1700000]
    ],
    2023: [
      [560, 1], [550, 12], [540, 65], [530, 180], [520, 390], [510, 720],
      [500, 1250], [490, 2050], [480, 3150], [470, 4650], [460, 6650], [450, 9250],
      [440, 12600], [430, 17100], [420, 23100], [410, 31000], [400, 41200], [390, 54200],
      [380, 70500], [370, 90800], [360, 115500], [350, 145500], [340, 181500], [330, 224500],
      [320, 275500], [310, 335500], [300, 406000], [280, 580000], [260, 795000], [240, 1055000],
      [220, 1365000], [200, 1720000]
    ],
    2022: [
      [560, 1], [550, 8], [540, 45], [530, 130], [520, 290], [510, 550],
      [500, 980], [490, 1620], [480, 2550], [470, 3850], [460, 5550], [450, 7850],
      [440, 10850], [430, 14900], [420, 20350], [410, 27600], [400, 37100], [390, 49200],
      [380, 64500], [370, 83600], [360, 107000], [350, 135500], [340, 170000], [330, 211500],
      [320, 261000], [310, 319500], [300, 388500], [280, 558000], [260, 770000], [240, 1025000],
      [220, 1335000], [200, 1680000]
    ],
    2021: [
      [560, 1], [550, 2], [540, 10], [530, 35], [520, 85], [510, 175],
      [500, 320], [490, 540], [480, 880], [470, 1380], [460, 2100], [450, 3100],
      [440, 4500], [430, 6450], [420, 9150], [410, 12850], [400, 17850], [390, 24500],
      [380, 33200], [370, 44400], [360, 58600], [350, 76400], [340, 98500], [330, 125500],
      [320, 158500], [310, 198500], [300, 246500], [280, 372000], [260, 540000], [240, 755000],
      [220, 1030000], [200, 1375000]
    ],
    2020: [
      [560, 1], [550, 18], [540, 95], [530, 260], [520, 560], [510, 1020],
      [500, 1720], [490, 2750], [480, 4180], [470, 6100], [460, 8600], [450, 11800],
      [440, 15850], [430, 21050], [420, 27700], [410, 36200], [400, 46900], [390, 60200],
      [380, 76500], [370, 96500], [360, 120800], [350, 150000], [340, 184800], [330, 226000],
      [320, 274500], [310, 331500], [300, 398000], [280, 560000], [260, 760000], [240, 995000],
      [220, 1280000], [200, 1610000]
    ]
  },
  SOZ: {
    2024: [
      [560, 1], [550, 3], [540, 12], [530, 31], [520, 75], [510, 142],
      [500, 265], [490, 476], [480, 795], [470, 1292], [460, 2150], [450, 3424],
      [440, 5450], [430, 8952], [420, 14200], [410, 21706], [400, 32100], [390, 46200],
      [380, 64800], [370, 88500], [360, 118500], [350, 156000], [340, 202500], [330, 259500],
      [320, 328500], [310, 411000], [300, 508500], [280, 742000], [260, 1025000], [240, 1340000]
    ],
    2023: [
      [560, 1], [550, 6], [540, 25], [530, 65], [520, 150], [510, 290],
      [500, 520], [490, 890], [480, 1450], [470, 2280], [460, 3500], [450, 5250],
      [440, 7750], [430, 11250], [420, 16100], [410, 22750], [400, 31650], [390, 43400],
      [380, 58600], [370, 77800], [360, 101800], [350, 131500], [340, 168000], [330, 212500],
      [320, 266500], [310, 331500], [300, 409500], [280, 608000], [260, 856000], [240, 1160000]
    ],
    2022: [
      [560, 1], [550, 4], [540, 18], [530, 48], [520, 115], [510, 225],
      [500, 410], [490, 710], [480, 1180], [470, 1890], [460, 2950], [450, 4500],
      [440, 6750], [430, 9900], [420, 14350], [410, 20450], [400, 28700], [390, 39700],
      [380, 54100], [370, 72400], [360, 95500], [350, 124200], [340, 159500], [330, 202800],
      [320, 255500], [310, 319500], [300, 396000], [280, 592000], [260, 840000], [240, 1145000]
    ],
    2021: [
      [560, 1], [550, 1], [540, 5], [530, 15], [520, 40], [510, 85],
      [500, 165], [490, 305], [480, 540], [470, 915], [460, 1500], [450, 2400],
      [440, 3750], [430, 5750], [420, 8650], [410, 12800], [400, 18550], [390, 26400],
      [380, 36900], [370, 50700], [360, 68600], [350, 91400], [340, 120000], [330, 155500],
      [320, 199000], [310, 252000], [300, 316000], [280, 483000], [260, 703000], [240, 988000]
    ],
    2020: [
      [560, 1], [550, 10], [540, 45], [530, 120], [520, 270], [510, 520],
      [500, 910], [490, 1500], [480, 2380], [470, 3650], [460, 5450], [450, 7950],
      [440, 11300], [430, 15800], [420, 21800], [410, 29650], [400, 39750], [390, 52600],
      [380, 68800], [370, 88800], [360, 113200], [350, 142800], [340, 178500], [330, 221000],
      [320, 271500], [310, 331000], [300, 401000], [280, 575000], [260, 792000], [240, 1055000]
    ]
  },
  DIL: {
    2024: [
      [560, 1], [550, 45], [540, 280], [530, 820], [520, 1850], [510, 3450],
      [500, 5800], [490, 8950], [480, 12850], [470, 17500], [460, 22950], [450, 29200],
      [440, 36300], [430, 44250], [420, 53100], [410, 62800], [400, 73400], [350, 105000],
      [300, 138000], [250, 158000], [200, 171000]
    ],
    2023: [
      [560, 1], [550, 65], [540, 360], [530, 980], [520, 2150], [510, 3950],
      [500, 6500], [490, 9900], [480, 14100], [470, 19100], [460, 24900], [450, 31500],
      [440, 38900], [430, 47150], [420, 56300], [410, 66350], [400, 77250], [350, 110000],
      [300, 143500], [250, 163000], [200, 175000]
    ],
    2022: [
      [560, 1], [550, 55], [540, 320], [530, 890], [520, 1980], [510, 3680],
      [500, 6120], [490, 9400], [480, 13450], [470, 18300], [460, 23900], [450, 30300],
      [440, 37600], [430, 45700], [420, 54700], [410, 64600], [400, 75300], [350, 107500],
      [300, 140800], [250, 160500], [200, 173000]
    ],
    2021: [
      [560, 1], [550, 25], [540, 160], [530, 490], [520, 1150], [510, 2250],
      [500, 3950], [490, 6300], [480, 9350], [470, 13150], [460, 17750], [450, 23150],
      [440, 29400], [430, 36500], [420, 44450], [410, 53250], [400, 62900], [350, 93500],
      [300, 126000], [250, 149000], [200, 165000]
    ],
    2020: [
      [560, 1], [550, 85], [540, 450], [530, 1220], [520, 2580], [510, 4650],
      [500, 7550], [490, 11350], [480, 16050], [470, 21550], [460, 27850], [450, 34950],
      [440, 42800], [430, 51450], [420, 60850], [410, 71000], [400, 81850], [350, 115000],
      [300, 147000], [250, 166000], [200, 177000]
    ]
  },
  TYT: {
    2024: [
      [560, 1], [550, 59], [540, 480], [530, 3017], [520, 7200], [510, 12996],
      [500, 20500], [490, 29976], [480, 41000], [470, 53253], [460, 67000], [450, 82281],
      [440, 99500], [430, 118095], [420, 140000], [410, 163769], [400, 192000], [390, 223427],
      [380, 260000], [370, 302000], [360, 350000], [350, 405000], [340, 468000], [330, 540000],
      [320, 622000], [310, 715000], [300, 820000], [250, 1480000], [200, 2250000], [150, 2755000]
    ],
    2023: [
      [560, 1], [550, 120], [540, 850], [530, 4500], [520, 10500], [510, 18500],
      [500, 29000], [490, 42000], [480, 57000], [470, 74000], [460, 93000], [450, 114000],
      [440, 137000], [430, 162500], [420, 191000], [410, 222500], [400, 258000], [390, 298000],
      [380, 343000], [370, 394000], [360, 451000], [350, 515000], [340, 587000], [330, 668000],
      [320, 760000], [310, 864000], [300, 981000], [250, 1690000], [200, 2450000], [150, 2900000]
    ],
    2022: [
      [560, 1], [550, 95], [540, 720], [530, 3900], [520, 9200], [510, 16400],
      [500, 25800], [490, 37500], [480, 51200], [470, 66800], [460, 84200], [450, 103800],
      [440, 125200], [430, 149000], [420, 175500], [410, 205000], [400, 238000], [390, 275500],
      [380, 318000], [370, 366000], [360, 420000], [350, 481000], [340, 550000], [330, 627000],
      [320, 715000], [310, 815000], [300, 928000], [250, 1620000], [200, 2380000], [150, 2850000]
    ],
    2021: [
      [560, 1], [550, 18], [540, 145], [530, 850], [520, 2400], [510, 4900],
      [500, 8600], [490, 13700], [480, 20400], [470, 28900], [460, 39300], [450, 51800],
      [440, 66600], [430, 83900], [420, 104000], [410, 127200], [400, 153800], [390, 184200],
      [380, 218800], [370, 258000], [360, 302500], [350, 353000], [340, 410000], [330, 474500],
      [320, 547500], [310, 630000], [300, 723500], [250, 1320000], [200, 2010000], [150, 2450000]
    ],
    2020: [
      [560, 1], [550, 160], [540, 1100], [530, 5600], [520, 13200], [510, 23000],
      [500, 35500], [490, 50800], [480, 68800], [470, 89500], [460, 112500], [450, 137800],
      [440, 165500], [430, 195800], [420, 229000], [410, 265500], [400, 305500], [390, 349500],
      [380, 398000], [370, 451500], [360, 510500], [350, 575500], [340, 647000], [330, 725500],
      [320, 812000], [310, 907000], [300, 1012000], [250, 1680000], [200, 2350000], [150, 2700000]
    ]
  }
};

// Logaritmik İnterpolasyon ile Kesintisiz Sıralama Tahmini
function estimateRank(score, points) {
  if (!points || points.length === 0) return '-';
  if (score >= points[0][0]) return 1;
  if (score <= points[points.length - 1][0]) {
    return points[points.length - 1][1];
  }

  for (let i = 0; i < points.length - 1; i++) {
    const [s1, r1] = points[i];
    const [s2, r2] = points[i + 1];

    if (score <= s1 && score >= s2) {
      const ratio = (score - s2) / (s1 - s2);
      // Doğal yığılma eğrisi için log-lineer interpolasyon
      const logR1 = Math.log(r1);
      const logR2 = Math.log(r2);
      const logR = logR2 + ratio * (logR1 - logR2);
      return Math.round(Math.exp(logR));
    }
  }
  return points[points.length - 1][1];
}

// Uygulama Durumu (State)
const state = {
  mode: 'dy', // 'dy' (doğru-yanlış) veya 'net' (doğrudan net)
  activeScoreType: 'SAY', // 'SAY', 'EA', 'SOZ', 'DİL', 'TYT'
  values: {
    // TYT
    tyt_turkce: { d: 0, y: 0, net: 0 },
    tyt_sosyal: { d: 0, y: 0, net: 0 },
    tyt_mat: { d: 0, y: 0, net: 0 },
    tyt_fen: { d: 0, y: 0, net: 0 },
    // AYT
    ayt_mat: { d: 0, y: 0, net: 0 },
    ayt_fizik: { d: 0, y: 0, net: 0 },
    ayt_kimya: { d: 0, y: 0, net: 0 },
    ayt_biyoloji: { d: 0, y: 0, net: 0 },
    ayt_edebiyat: { d: 0, y: 0, net: 0 },
    ayt_tarih1: { d: 0, y: 0, net: 0 },
    ayt_cografya1: { d: 0, y: 0, net: 0 },
    ayt_tarih2: { d: 0, y: 0, net: 0 },
    ayt_cografya2: { d: 0, y: 0, net: 0 },
    ayt_felsefe: { d: 0, y: 0, net: 0 },
    ayt_din: { d: 0, y: 0, net: 0 },
    // YDT
    ydt_dil: { d: 0, y: 0, net: 0 },
    // Diploma & OBP
    diploma: 80.00,
    brokenObp: false,
    meslekEkPuan: false
  },
  results: {
    TYT: { ham: 100, yerlestirme: 148, ranks: {} },
    SAY: { ham: 100, yerlestirme: 148, ranks: {} },
    EA: { ham: 100, yerlestirme: 148, ranks: {} },
    SOZ: { ham: 100, yerlestirme: 148, ranks: {} },
    DIL: { ham: 100, yerlestirme: 148, ranks: {} }
  }
};

// Net Hesaplama Yardımcısı
function calculateNet(d, y) {
  const net = d - (y / 4);
  return Math.max(0, parseFloat(net.toFixed(2)));
}

// OBP ve Ek Puan Hesaplama
function getObpContribution() {
  const diploma = parseFloat(state.values.diploma) || 50;
  const clampedDiploma = Math.min(100, Math.max(50, diploma));
  const obp = clampedDiploma * 5; // 250 - 500

  let factor = 0.12;
  if (state.values.brokenObp) {
    factor = 0.06; // Kırık OBP yarıya düşer
  }
  let contribution = obp * factor;

  if (state.values.meslekEkPuan) {
    contribution += (obp * 0.06);
  }

  return {
    diploma: clampedDiploma,
    obp: parseFloat(obp.toFixed(2)),
    contribution: parseFloat(contribution.toFixed(2))
  };
}

// Tüm Puanları ve Sıralamaları Hesapla
function calculateAll() {
  const nets = {};
  for (const [key, val] of Object.entries(state.values)) {
    if (typeof val === 'object' && val !== null && 'net' in val) {
      nets[key] = val.net || 0;
    }
  }

  const { contribution } = getObpContribution();

  // 1. TYT Ham Puanı
  const tytHam = COEFFICIENTS.base +
    (nets.tyt_turkce * COEFFICIENTS.tyt.turkce) +
    (nets.tyt_mat * COEFFICIENTS.tyt.mat) +
    (nets.tyt_sosyal * COEFFICIENTS.tyt.sosyal) +
    (nets.tyt_fen * COEFFICIENTS.tyt.fen);

  const tytHamClamped = Math.min(500, Math.max(100, parseFloat(tytHam.toFixed(3))));
  const tytYerlestirme = parseFloat((tytHamClamped + contribution).toFixed(3));

  // Lisans için TYT Katkısı (%40)
  const tytLisansKatki =
    (nets.tyt_turkce * COEFFICIENTS.tyt_lisans.turkce) +
    (nets.tyt_mat * COEFFICIENTS.tyt_lisans.mat) +
    (nets.tyt_sosyal * COEFFICIENTS.tyt_lisans.sosyal) +
    (nets.tyt_fen * COEFFICIENTS.tyt_lisans.fen);

  // 2. SAY (Sayısal) Ham & Yerleştirme
  const aytSayKatki =
    (nets.ayt_mat * COEFFICIENTS.ayt_say.mat) +
    (nets.ayt_fizik * COEFFICIENTS.ayt_say.fizik) +
    (nets.ayt_kimya * COEFFICIENTS.ayt_say.kimya) +
    (nets.ayt_biyoloji * COEFFICIENTS.ayt_say.biyoloji);

  const sayHam = COEFFICIENTS.base + tytLisansKatki + aytSayKatki;
  const sayHamClamped = Math.min(500, Math.max(100, parseFloat(sayHam.toFixed(3))));
  const sayYerlestirme = parseFloat((sayHamClamped + contribution).toFixed(3));

  // 3. EA (Eşit Ağırlık) Ham & Yerleştirme
  const aytEaKatki =
    (nets.ayt_mat * COEFFICIENTS.ayt_ea.mat) +
    (nets.ayt_edebiyat * COEFFICIENTS.ayt_ea.edebiyat) +
    (nets.ayt_tarih1 * COEFFICIENTS.ayt_ea.tarih1) +
    (nets.ayt_cografya1 * COEFFICIENTS.ayt_ea.cografya1);

  const eaHam = COEFFICIENTS.base + tytLisansKatki + aytEaKatki;
  const eaHamClamped = Math.min(500, Math.max(100, parseFloat(eaHam.toFixed(3))));
  const eaYerlestirme = parseFloat((eaHamClamped + contribution).toFixed(3));

  // 4. SÖZ (Sözel) Ham & Yerleştirme
  const aytSozKatki =
    (nets.ayt_edebiyat * COEFFICIENTS.ayt_soz.edebiyat) +
    (nets.ayt_tarih1 * COEFFICIENTS.ayt_soz.tarih1) +
    (nets.ayt_cografya1 * COEFFICIENTS.ayt_soz.cografya1) +
    (nets.ayt_tarih2 * COEFFICIENTS.ayt_soz.tarih2) +
    (nets.ayt_cografya2 * COEFFICIENTS.ayt_soz.cografya2) +
    (nets.ayt_felsefe * COEFFICIENTS.ayt_soz.felsefe) +
    (nets.ayt_din * COEFFICIENTS.ayt_soz.din);

  const sozHam = COEFFICIENTS.base + tytLisansKatki + aytSozKatki;
  const sozHamClamped = Math.min(500, Math.max(100, parseFloat(sozHam.toFixed(3))));
  const sozYerlestirme = parseFloat((sozHamClamped + contribution).toFixed(3));

  // 5. DİL Ham & Yerleştirme
  const ydtDilKatki = (nets.ydt_dil * COEFFICIENTS.ydt_dil.dil);
  const dilHam = COEFFICIENTS.base + tytLisansKatki + ydtDilKatki;
  const dilHamClamped = Math.min(500, Math.max(100, parseFloat(dilHam.toFixed(3))));
  const dilYerlestirme = parseFloat((dilHamClamped + contribution).toFixed(3));

  // Sonuçları ve Yıllara Göre Sıralamaları Ata
  const scoreMap = {
    TYT: { ham: tytHamClamped, yerles: tytYerlestirme, key: 'TYT' },
    SAY: { ham: sayHamClamped, yerles: sayYerlestirme, key: 'SAY' },
    EA: { ham: eaHamClamped, yerles: eaYerlestirme, key: 'EA' },
    SOZ: { ham: sozHamClamped, yerles: sozYerlestirme, key: 'SOZ' },
    DIL: { ham: dilHamClamped, yerles: dilYerlestirme, key: 'DIL' }
  };

  const years = [2024, 2023, 2022, 2021, 2020];

  for (const [type, data] of Object.entries(scoreMap)) {
    state.results[type] = {
      ham: data.ham,
      yerlestirme: data.yerles,
      ranks: {}
    };

    const benchmarks = RANKING_BENCHMARKS[data.key];
    if (benchmarks) {
      for (const yr of years) {
        state.results[type].ranks[yr] = estimateRank(data.yerles, benchmarks[yr]);
      }
    }
  }

  // Arayüzü Güncelle
  renderResults();
}

// Arayüz Çıktılarını Render Etme
function renderResults() {
  const currentType = state.activeScoreType; // 'SAY', 'EA', etc.
  const activeRes = state.results[currentType];
  const { obp, contribution } = getObpContribution();

  // OBP badge
  const obpDisplay = document.getElementById('obpCalculatedDisplay');
  if (obpDisplay) {
    obpDisplay.textContent = `OBP: ${obp} (+${contribution} Puan)`;
  }

  // Spotlight Kutuları
  const hamEl = document.getElementById('spotlightHamScore');
  const yerEl = document.getElementById('spotlightYerScore');
  const typeTitle = document.getElementById('spotlightTypeTitle');

  if (hamEl) hamEl.textContent = activeRes.ham.toFixed(3);
  if (yerEl) yerEl.textContent = activeRes.yerlestirme.toFixed(3);
  if (typeTitle) typeTitle.textContent = `${currentType} Puan ve Başarı Sırası`;

  // Sıralama Karşılaştırma Tablosu (2020 - 2024)
  const rankingTbody = document.getElementById('rankingTableBody');
  if (rankingTbody) {
    rankingTbody.innerHTML = '';
    const yearsInfo = [
      { year: 2024, trait: 'Standart / En Güncel ÖSYM Sınavı', badge: 'Son Sınav' },
      { year: 2023, trait: 'Deprem Senesi / LTİ Konuları Yoktu', badge: 'Yığılmalı' },
      { year: 2022, trait: 'Süre Uzatıldı / Baraj Kalktı', badge: 'Kolay Sınav' },
      { year: 2021, trait: 'YKS Tarihinin En Zor Matematik Sınavı', badge: 'Zor Sınav' },
      { year: 2020, trait: 'Pandemi İlk Yılı / Sınav Süresi Uzundu', badge: 'Yığılmalı' }
    ];

    yearsInfo.forEach(item => {
      const rank = activeRes.ranks[item.year] || '-';
      const formattedRank = typeof rank === 'number' ? rank.toLocaleString('tr-TR') : rank;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="year-cell">
            <span>${item.year} YKS</span>
            <span class="ranking-badge-year">${item.badge}</span>
          </div>
          <span class="year-trait">${item.trait}</span>
        </td>
        <td class="rank-cell">
          <span class="rank-pill">${formattedRank}.</span>
        </td>
      `;
      rankingTbody.appendChild(tr);
    });
  }

  // Mini Kartlar (Tüm Puanlar)
  const allScoreTypes = ['TYT', 'SAY', 'EA', 'SOZ', 'DIL'];
  allScoreTypes.forEach(t => {
    const cardEl = document.getElementById(`miniCard_${t}`);
    if (cardEl) {
      const res = state.results[t];
      const rank24 = res.ranks[2024] ? res.ranks[2024].toLocaleString('tr-TR') : '-';
      const puanSpan = cardEl.querySelector('.mini-card-puan');
      const rankSpan = cardEl.querySelector('.mini-card-rank');

      if (puanSpan) puanSpan.textContent = res.yerlestirme.toFixed(2);
      if (rankSpan) rankSpan.textContent = `2024: ${rank24}. sıra`;

      if (t === currentType) {
        cardEl.classList.add('active');
      } else {
        cardEl.classList.remove('active');
      }
    }
  });

  // Rehberlik Tavsiye ve Baraj Analizi
  renderGuidanceNotes(currentType, activeRes);
}

// Rehberlik Danışmanı Değerlendirme Motoru
function renderGuidanceNotes(type, activeRes) {
  const guidanceEl = document.getElementById('guidanceAdvisorText');
  const quotaTagsEl = document.getElementById('guidanceQuotaTags');
  if (!guidanceEl) return;

  const score = activeRes.yerlestirme;
  const rank2024 = activeRes.ranks[2024] || 9999999;
  let text = '';
  const badges = [];

  if (type === 'SAY') {
    if (rank2024 <= 50000) {
      badges.push('🩺 Tıp Fakültesi Barajı Uygun (İlk 50.000)');
    }
    if (rank2024 <= 80000) {
      badges.push('🦷 Diş Hekimliği Barajı Uygun (İlk 80.000)');
    }
    if (rank2024 <= 100000) {
      badges.push('💊 Eczacılık Barajı Uygun (İlk 100.000)');
    }
    if (rank2024 <= 300000) {
      badges.push('💻 Mühendislik Barajı Uygun (İlk 300.000)');
      badges.push('📐 Mimarlık Barajı Uygun (İlk 250.000)');
    }

    if (score >= 480) {
      text = `Harika bir performans! <strong>${score.toFixed(2)}</strong> yerleştirme puanınızla Türkiye genelinde ilk dilimdesiniz. Köklü devlet üniversitelerinin Tıp, Bilgisayar/Yazılım Mühendisliği ve Diş Hekimliği programları için güçlü bir tercih potansiyeliniz bulunuyor.`;
    } else if (score >= 400) {
      text = `Oldukça başarılı bir sonuç! <strong>${score.toFixed(2)}</strong> puan ve tahmini <strong>${rank2024.toLocaleString('tr-TR')}</strong> sıralama ile Mühendislik, Eczacılık, Sağlık Bilimleri ve pek çok prestijli fen programına yerleşme şansınız oldukça yüksek.`;
    } else if (score >= 300) {
      text = `Güzel bir zemin! <strong>${score.toFixed(2)}</strong> yerleştirme puanıyla Mühendislik barajı (ilk 300.000), Fen Fakültesi ve Sağlık Bilimleri lisans bölümlerini tercih listenize alabilirsiniz. Tercih döneminde sıralamanızı %20-30 esneterek geniş aralıkta liste oluşturmanızı öneririz.`;
    } else {
      text = `Puanınız hesaplandı. Ön lisans (2 yıllık) sağlık/teknik programları ve yetenek sınavıyla alan bölümler için uygun bir seçenek havuzunuz var. Lisans hedefleri için netlerinizi artırmaya devam edin.`;
    }
  } else if (type === 'EA') {
    if (rank2024 <= 125000) {
      badges.push('⚖️ Hukuk Fakültesi Barajı Uygun (İlk 125.000)');
    }
    if (rank2024 <= 300000) {
      badges.push('👨‍🏫 PDR & Öğretmenlik Barajı Uygun (İlk 300.000)');
    }

    if (score >= 430) {
      text = `Tebrikler! <strong>${score.toFixed(2)}</strong> EA yerleştirme puanı ile Hukuk Fakültesi barajını (ilk 125 bin) rahatlıkla aşıyorsunuz. Galatasaray, Ankara, İstanbul Hukuk veya Boğaziçi/ODTÜ İktisat-İşletme gibi zirve hedeflere aday bir profiliniz var.`;
    } else if (score >= 350) {
      text = `Başarılı bir eşit ağırlık skoru. Hukuk, Psikoloji, Yönetim Bilişim Sistemleri (YBS) ve İktisadi ve İdari Bilimler Fakültesi programları için tercih yelpazeniz çok geniş.`;
    } else {
      text = `EA puanınız <strong>${score.toFixed(2)}</strong> olarak hesaplandı. Siyaset Bilimi, İktisat, Sosyoloji ve ilgili önlisans alanları tercih listenizde değerlendirilebilir.`;
    }
  } else if (type === 'SOZ') {
    if (rank2024 <= 300000) {
      badges.push('👨‍🏫 Türkçe / Sosyal Bilgiler Öğretmenliği Barajı Uygun');
    }
    if (score >= 400) {
      text = `Mükemmel bir sözel skoru! Özel Eğitim Öğretmenliği, İletişim, Gastronomi, Tarih ve Türk Dili programlarında Türkiye derecesi adayı bir sıralama öngörülüyor.`;
    } else {
      text = `Sözel alanda dengeli bir net dağılımı. İletişim Fakültesi, Radyo-Sinema, Coğrafya ve Halkla İlişkiler programları değerlendirilebilir.`;
    }
  } else if (type === 'DIL') {
    if (score >= 430) {
      text = `Harika bir yabancı dil puanı! İngiliz Dili ve Edebiyatı, Mütercim Tercümanlık ve İngilizce Öğretmenliği alanlarında en iyi devlet üniversiteleri için güçlü bir adaylık sunuyor.`;
    } else {
      text = `Yabancı Dil Testi sonucunuzla dil puanıyla öğrenci kabul eden bölümler, turizm rehberliği ve diller arası çeviri programları değerlendirilebilir.`;
    }
  } else {
    text = `TYT puanınız <strong>${score.toFixed(2)}</strong> olarak hesaplandı. Tüm 2 yıllık ön lisans programları, meslek yüksekokulları ve özel yetenek sınavı gerektiren üniversite bölümleri için bu puanınız geçerlidir.`;
  }

  guidanceEl.innerHTML = text;

  if (quotaTagsEl) {
    quotaTagsEl.innerHTML = '';
    badges.forEach(b => {
      const span = document.createElement('span');
      span.className = 'quota-tag';
      span.textContent = b;
      quotaTagsEl.appendChild(span);
    });
  }
}

// Hazır Şablonlar (Presets)
const PRESETS = {
  tip: {
    name: 'Tıp Hedefi',
    tyt_turkce: { d: 35, y: 4 },
    tyt_sosyal: { d: 17, y: 3 },
    tyt_mat: { d: 36, y: 3 },
    tyt_fen: { d: 18, y: 2 },
    ayt_mat: { d: 37, y: 2 },
    ayt_fizik: { d: 13, y: 1 },
    ayt_kimya: { d: 12, y: 1 },
    ayt_biyoloji: { d: 12, y: 1 },
    diploma: 95.0,
    scoreType: 'SAY'
  },
  hukuk: {
    name: 'Hukuk Hedefi',
    tyt_turkce: { d: 34, y: 5 },
    tyt_sosyal: { d: 16, y: 3 },
    tyt_mat: { d: 28, y: 5 },
    tyt_fen: { d: 10, y: 4 },
    ayt_mat: { d: 30, y: 4 },
    ayt_edebiyat: { d: 21, y: 2 },
    ayt_tarih1: { d: 8, y: 2 },
    ayt_cografya1: { d: 5, y: 1 },
    diploma: 88.0,
    scoreType: 'EA'
  },
  muhendislik: {
    name: 'Mühendislik Hedefi',
    tyt_turkce: { d: 30, y: 7 },
    tyt_sosyal: { d: 14, y: 4 },
    tyt_mat: { d: 32, y: 4 },
    tyt_fen: { d: 15, y: 3 },
    ayt_mat: { d: 32, y: 4 },
    ayt_fizik: { d: 10, y: 3 },
    ayt_kimya: { d: 9, y: 3 },
    ayt_biyoloji: { d: 9, y: 3 },
    diploma: 85.0,
    scoreType: 'SAY'
  },
  sozel: {
    name: 'Sözel Derece',
    tyt_turkce: { d: 35, y: 4 },
    tyt_sosyal: { d: 18, y: 2 },
    tyt_mat: { d: 20, y: 6 },
    tyt_fen: { d: 8, y: 4 },
    ayt_edebiyat: { d: 22, y: 2 },
    ayt_tarih1: { d: 9, y: 1 },
    ayt_cografya1: { d: 6, y: 0 },
    ayt_tarih2: { d: 10, y: 1 },
    ayt_cografya2: { d: 10, y: 1 },
    ayt_felsefe: { d: 11, y: 1 },
    ayt_din: { d: 5, y: 1 },
    diploma: 90.0,
    scoreType: 'SOZ'
  },
  dil: {
    name: 'YDT / Dil Hedefi',
    tyt_turkce: { d: 34, y: 5 },
    tyt_sosyal: { d: 16, y: 3 },
    tyt_mat: { d: 22, y: 4 },
    tyt_fen: { d: 8, y: 4 },
    ydt_dil: { d: 75, y: 4 },
    diploma: 92.0,
    scoreType: 'DIL'
  }
};

// Şablonu Uygula
function applyPreset(key) {
  if (key === 'reset') {
    resetAllInputs();
    showToast('Tüm netler sıfırlandı.');
    return;
  }

  const p = PRESETS[key];
  if (!p) return;

  // Sıfırla ve yeni değerleri yükle
  resetAllInputs(false);

  for (const [testKey, val] of Object.entries(p)) {
    if (testKey === 'diploma') {
      state.values.diploma = val;
      const dipInput = document.getElementById('diplomaInput');
      if (dipInput) dipInput.value = val;
    } else if (testKey === 'scoreType') {
      setActiveScoreType(val);
    } else if (state.values[testKey]) {
      state.values[testKey].d = val.d || 0;
      state.values[testKey].y = val.y || 0;
      state.values[testKey].net = calculateNet(val.d, val.y);

      // DOM güncelle
      const dInput = document.getElementById(`${testKey}_d`);
      const yInput = document.getElementById(`${testKey}_y`);
      const netInput = document.getElementById(`${testKey}_net`);

      if (dInput) dInput.value = val.d || 0;
      if (yInput) yInput.value = val.y || 0;
      if (netInput) netInput.value = state.values[testKey].net;
    }
  }

  calculateAll();
  showToast(`${p.name} şablonu yüklendi.`);
}

function resetAllInputs(notify = true) {
  for (const key of Object.keys(state.values)) {
    if (typeof state.values[key] === 'object' && state.values[key] !== null) {
      state.values[key].d = 0;
      state.values[key].y = 0;
      state.values[key].net = 0;

      const dInput = document.getElementById(`${key}_d`);
      const yInput = document.getElementById(`${key}_y`);
      const netInput = document.getElementById(`${key}_net`);

      if (dInput) dInput.value = '';
      if (yInput) yInput.value = '';
      if (netInput) netInput.value = '';
    }
  }

  state.values.diploma = 80.0;
  state.values.brokenObp = false;
  state.values.meslekEkPuan = false;

  const dipInput = document.getElementById('diplomaInput');
  if (dipInput) dipInput.value = 80;

  const brokenCheck = document.getElementById('brokenObpCheckbox');
  if (brokenCheck) brokenCheck.checked = false;

  const meslekCheck = document.getElementById('meslekEkPuanCheckbox');
  if (meslekCheck) meslekCheck.checked = false;

  calculateAll();
  if (notify) showToast('Tüm alanlar temizlendi.');
}

// Aktif Skor Sekmesini Değiştir
function setActiveScoreType(type) {
  state.activeScoreType = type;
  document.querySelectorAll('.score-tab-btn').forEach(btn => {
    if (btn.dataset.type === type) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  renderResults();
}

// Toast Bildirimi
function showToast(msg) {
  let toast = document.getElementById('toastNotice');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotice';
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// Sonuçları Panoya Kopyalama
function copyResultsSummary() {
  const currentType = state.activeScoreType;
  const res = state.results[currentType];
  const { obp } = getObpContribution();

  const text = `🎯 Rehberlik Servisi YKS Hesaplama Sonucum:
----------------------------------------
📌 Alan: ${currentType}
📊 Ham Puan: ${res.ham.toFixed(3)}
🎓 Yerleştirme Puanı (OBP: ${obp}): ${res.yerlestirme.toFixed(3)}

📈 Tahmini Sıralamalarım:
- 2024 Sırası: ${(res.ranks[2024] || '-').toLocaleString('tr-TR')}
- 2023 Sırası: ${(res.ranks[2023] || '-').toLocaleString('tr-TR')}
- 2022 Sırası: ${(res.ranks[2022] || '-').toLocaleString('tr-TR')}
- 2021 Sırası: ${(res.ranks[2021] || '-').toLocaleString('tr-TR')}
- 2020 Sırası: ${(res.ranks[2020] || '-').toLocaleString('tr-TR')}

Rehberlik Servisi - YKS Hesaplama Robotu`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Sonuç özeti panoya kopyalandı!');
    }).catch(() => {
      showToast('Kopyalama başarısız oldu.');
    });
  } else {
    showToast('Tarayıcınız kopyalamayı desteklemiyor.');
  }
}

// Input Değişim Dinleyicileri Kurulumu
function initInputListeners() {
  // Doğru / Yanlış ve Net inputları
  const inputList = [
    'tyt_turkce', 'tyt_sosyal', 'tyt_mat', 'tyt_fen',
    'ayt_mat', 'ayt_fizik', 'ayt_kimya', 'ayt_biyoloji',
    'ayt_edebiyat', 'ayt_tarih1', 'ayt_cografya1',
    'ayt_tarih2', 'ayt_cografya2', 'ayt_felsefe', 'ayt_din',
    'ydt_dil'
  ];

  inputList.forEach(key => {
    const dInput = document.getElementById(`${key}_d`);
    const yInput = document.getElementById(`${key}_y`);
    const netInput = document.getElementById(`${key}_net`);

    if (dInput && yInput) {
      const handleDYChange = () => {
        let d = parseFloat(dInput.value) || 0;
        let y = parseFloat(yInput.value) || 0;

        // Pozitiflik kontrolü
        if (d < 0) { d = 0; dInput.value = 0; }
        if (y < 0) { y = 0; yInput.value = 0; }

        state.values[key].d = d;
        state.values[key].y = y;
        state.values[key].net = calculateNet(d, y);

        if (netInput) {
          netInput.value = state.values[key].net;
        }
        calculateAll();
      };

      dInput.addEventListener('input', handleDYChange);
      yInput.addEventListener('input', handleDYChange);
    }

    if (netInput) {
      netInput.addEventListener('input', () => {
        if (state.mode === 'net') {
          let net = parseFloat(netInput.value) || 0;
          if (net < 0) { net = 0; netInput.value = 0; }
          state.values[key].net = net;
          calculateAll();
        }
      });
    }
  });

  // Diploma Notu
  const dipInput = document.getElementById('diplomaInput');
  if (dipInput) {
    dipInput.addEventListener('input', () => {
      let val = parseFloat(dipInput.value);
      if (isNaN(val)) val = 50;
      if (val > 100) val = 100;
      if (val < 0) val = 50;
      state.values.diploma = val;
      calculateAll();
    });
  }

  // Kırık OBP ve Meslek Lisesi
  const brokenCheck = document.getElementById('brokenObpCheckbox');
  if (brokenCheck) {
    brokenCheck.addEventListener('change', () => {
      state.values.brokenObp = brokenCheck.checked;
      calculateAll();
    });
  }

  const meslekCheck = document.getElementById('meslekEkPuanCheckbox');
  if (meslekCheck) {
    meslekCheck.addEventListener('change', () => {
      state.values.meslekEkPuan = meslekCheck.checked;
      calculateAll();
    });
  }

  // Giriş Modu Değişimi (Doğru-Yanlış vs Doğrudan Net)
  const modeDyBtn = document.getElementById('modeDyBtn');
  const modeNetBtn = document.getElementById('modeNetBtn');

  if (modeDyBtn && modeNetBtn) {
    modeDyBtn.addEventListener('click', () => {
      state.mode = 'dy';
      modeDyBtn.classList.add('active');
      modeNetBtn.classList.remove('active');
      document.body.classList.remove('mode-direct-net');
      // Net inputlarını readonly yap
      document.querySelectorAll('.num-input.net-display').forEach(inp => {
        inp.readOnly = true;
      });
      // Doğru-yanlış sütunlarını göster
      document.querySelectorAll('.dy-col').forEach(col => col.style.display = '');
    });

    modeNetBtn.addEventListener('click', () => {
      state.mode = 'net';
      modeNetBtn.classList.add('active');
      modeDyBtn.classList.remove('active');
      document.body.classList.add('mode-direct-net');
      // Net inputlarını düzenlenebilir yap
      document.querySelectorAll('.num-input.net-display').forEach(inp => {
        inp.readOnly = false;
        inp.classList.remove('net-display');
      });
      // Doğru-yanlış sütunlarını gizle
      document.querySelectorAll('.dy-col').forEach(col => col.style.display = 'none');
    });
  }

  // Sınav Sekmeleri Değişimi (TYT / AYT / YDT)
  document.querySelectorAll('.exam-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.exam-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const targetExam = tab.dataset.target;
      document.querySelectorAll('.exam-pane').forEach(pane => {
        if (pane.id === `pane_${targetExam}`) {
          pane.style.display = 'block';
        } else {
          pane.style.display = 'none';
        }
      });
    });
  });

  // Skor Sekmeleri
  document.querySelectorAll('.score-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setActiveScoreType(btn.dataset.type);
    });
  });

  // Mini Skor Kartlarına Tıklama
  document.querySelectorAll('.mini-score-card').forEach(card => {
    card.addEventListener('click', () => {
      setActiveScoreType(card.dataset.type);
    });
  });

  // Presets Butonları
  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      applyPreset(chip.dataset.preset);
    });
  });

  // Yazdır & Paylaş Butonları
  const printBtn = document.getElementById('printResultsBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  const shareBtn = document.getElementById('shareResultsBtn');
  if (shareBtn) {
    shareBtn.addEventListener('click', copyResultsSummary);
  }

  const calcMainBtn = document.getElementById('calcMainBtn');
  if (calcMainBtn) {
    calcMainBtn.addEventListener('click', () => {
      calculateAll();
      showToast('Puanlar ve sıralamalar güncellendi.');
      // Mobilde sonuçlara hafifçe kaydır
      if (window.innerWidth < 1024) {
        const resultsCard = document.querySelector('.results-header-card');
        if (resultsCard) {
          resultsCard.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }
}

// Başlangıç Kurulumu
document.addEventListener('DOMContentLoaded', () => {
  initInputListeners();
  // Varsayılan olarak Tıp veya dengeli bir şablon yükleyelim ki ekran boş durmasın
  applyPreset('tip');
});
