/**
 * Araç türleri ve yük trafiği ayarları.
 * uzunluk: kuyruktaki yer (otomobil = 1). hiz: yol hızına çarpan.
 */
export const AracTuru = { Otomobil: 0, Kamyonet: 1, Kamyon: 2, Tir: 3, Itfaiye: 4, Ambulans: 5, Polis: 6, Otobus: 7, Tamir: 8, Servis: 9, Belediye: 10, Cop: 11, Mikser: 12, Posta: 13, Kargo: 14, Isci: 15 } as const;
export type AracTuru = (typeof AracTuru)[keyof typeof AracTuru];

export const ARACLAR: Record<AracTuru, { ad: string; uzunluk: number; hiz: number }> = {
  0: { ad: 'Otomobil', uzunluk: 1, hiz: 1 },
  1: { ad: 'Kamyonet', uzunluk: 1.15, hiz: 0.95 },
  2: { ad: 'Kamyon', uzunluk: 1.45, hiz: 0.85 },
  3: { ad: 'Tır', uzunluk: 1.9, hiz: 0.75 },
  // Görev araçları: biraz hızlı, sireni çalarken kavşakta beklemez.
  4: { ad: 'İtfaiye aracı', uzunluk: 1.5, hiz: 1.5 },
  5: { ad: 'Ambulans', uzunluk: 1.2, hiz: 1.6 },
  6: { ad: 'Polis aracı', uzunluk: 1, hiz: 1.6 },
  7: { ad: 'Şehirlerarası otobüs', uzunluk: 1.9, hiz: 0.9 },
  8: { ad: 'Tamir ekibi', uzunluk: 1.15, hiz: 1.4 },
  // Şehrin gündelik araçları (görev aracı değil, trafiğe uyar)
  9: { ad: 'Okul servisi', uzunluk: 1.4, hiz: 0.9 },
  10: { ad: 'Belediye otobüsü', uzunluk: 1.9, hiz: 0.85 },
  11: { ad: 'Çöp kamyonu', uzunluk: 1.45, hiz: 0.7 },
  12: { ad: 'Beton mikseri', uzunluk: 1.5, hiz: 0.75 },
  13: { ad: 'Posta aracı', uzunluk: 1, hiz: 0.95 },
  14: { ad: 'Kargo kamyoneti', uzunluk: 1.2, hiz: 0.9 },
  15: { ad: 'İşçi servisi', uzunluk: 1.4, hiz: 0.9 },
};
/** Sireni ya da tepe lambası olan araçlar (kuyruğa ve kavşağa takılmaz). */
export const GOREV_ARACI = (k: AracTuru) => (k >= 4 && k <= 6) || k === 8;

/** Fabrikalardan çıkan yük seferleri. */
export const YUK = {
  /** Saniyede fabrika işçisi başına sefer (gündüz). */
  oran: 0.0035,
  /** Gece (21-06) yük trafiği bu kadarına düşer. */
  geceCarpani: 0.25,
  /** Şehir dışına bağlı yol varsa seferlerin bu kadarı dışarıya (ihracat). */
  disariPayi: 0.4,
  /**
   * Yoldaki yük aracının araç tavanına payı (SORULAR 128): fabrika seferleri ve öteki yük (gıda, taş, kargo, posta) ayrı ayrı.
   * Tavan dolunca otomobiller çıkamıyor, yük araçları çıkıyordu; kalabalık şehirde araçların yarıdan çoğu kamyondu.
   */
  tavanPayi: 0.14,
  /** Küçük şehirde pay küçülse de en az bu kadar yük aracı çıkabilir. */
  enAz: 8,
};

/** Yük taşıyan araç mı (beton mikseri inşaatla gelir, sayılmaz). */
export const YUK_ARACI = (k: AracTuru) => (k >= 1 && k <= 3) || k === 13 || k === 14;

/** Gezinti ve okul yürüyüşü (SORULAR 128). */
export const GEZI = {
  /** Öğleden sonra gezmeye çıkılan saatler; yayaların ve otomobillerin bu payı parka, müzeye, saraya gider ya da oradan döner. */
  saat: [11, 20] as [number, number],
  yaya: 0.3,
  /** Gezmeye ve dükkâna yürüyenlerin dönüş payı (SORULAR 231): ilk saatte az, son saatte çok. */
  donus: [0.1, 0.9] as [number, number],
  /** Akşam eve yürüyenlerin bu payı işten değil dükkândan döner. */
  aksamDukkan: 0.25,
  araba: 0.2,
  /** Gece otomobil yolculuklarının eve dönen payı; kalanı gece vardiyasına gider (SORULAR 231). */
  geceEve: 0.9,
  /** Okul saatlerinde (GUNDELIK.servis) yola çıkan yayaların bu payı okula yürüyen ya da okuldan dönen çocuk. */
  okul: 0.35,
  /** Çocuk yayanın boyu (yetişkin 1). */
  cocukBoy: 0.72,
};

/** Şehir dışı bağlantısı: harita kenarına ulaşan yol. */
export const DIS = {
  /** Kişi yolculuklarının bu kadarı şehir dışından gelip giden (işe gelenler, ziyaretçiler). */
  yolculukPayi: 0.15,
  /** Bağlantı varsa talep artışı: ticaret ziyaretçilerle, sanayi ihracatla canlanır. */
  talepTicaret: 0.1,
  talepSanayi: 0.15,
};

/** Otogar ve stadyum ayarları. */
export const OTOGAR = {
  /** Gündüz otogar başına saniyede sefer (gelen ya da giden otobüs). */
  sefer: 1 / 10,
  /** Otogar ve dış bağlantı varsa ek talep. */
  talepTicaret: 0.08,
  talepKonut: 0.05,
};
export const MAC = {
  /** Her kaç günde bir maç (0. gün değil). */
  gun: 2,
  /** Maç saatleri: bu aralıkta yolculukların bir kısmı stadyuma. */
  bas: 18,
  bit: 21,
  /** Stadyum ışıkları (SORULAR 213): yanma ve sönme saati, geçiş süresi (saat). */
  isik: { yak: 17.5, son: 22.25, gecis: 0.35 },
  pay: 0.35,
  /** Maç günü otoparkı (Not 24): stadyuma bu kadar kare yakın otoparklar taraftar arabası alır. */
  yakin: 6,
  /** Otopark başına araba yeri. */
  yer: { otopark: 6, katliOtopark: 24 } as Record<'otopark' | 'katliOtopark', number>,
  /** Yer bulamayan araba stadyumun çevresinde kaç tur atar (sonra yol kenarına bırakır). */
  dolasma: 2,
  /** Dolaşırken gidilen yol karelerinin stadyuma en çok uzaklığı. */
  dolasmaYaricap: 5,
  /** Maç bitince otoparktan saniyede çıkan araba payı (dolu yerin). */
  cikis: 0.12,
};

/**
 * Şehrin gündelik araçları. Saatler [başlangıç, bitiş); oran = kaynak bina başına saniyede sefer.
 * Belediye otobüsü yolcu taşır: her belediye araba yolculuklarını biraz azaltır (toplu taşıma).
 */
export const GUNDELIK = {
  servis: { sabah: [7, 9] as [number, number], ogleden: [15, 17] as [number, number], oran: 1 / 8 },
  belediyeOtobusu: { saat: [6, 23] as [number, number], oran: 1 / 6, arabaAzaltma: 0.05, azamiAzaltma: 0.15 },
  cop: { saat: [6, 10] as [number, number], oran: 1 / 10 },
  /** Not 37: postane başına saatte birkaç dağıtım (evlere), kargo deposundan evlere ve dükkânlara. */
  posta: { saat: [8, 18] as [number, number], oran: 1 / 8 },
  kargo: { saat: [8, 21] as [number, number], oran: 1 / 5, disaridan: 0.3 },
  /** Not 8: gıda zinciri taşıması (tarla → fırın, fırın → market), halka başına saatte. */
  gida: { saat: [6, 19] as [number, number], oran: 1 / 6 },
  /** Not 8: ham madde (ocak/maden → fabrika) ve mal (fabrika → dükkân) taşıması, ocak başına saatte. */
  ham: { saat: [7, 19] as [number, number], oran: 1 / 5 },
  /** Yeni bina ya da seviye atlayan bina için beton mikseri gelme olasılığı. */
  mikser: 0.25,
};

/** Araçların akıcı çizimi (SORULAR 250, render/aracAkisi.ts; yalnızca görüntü). acik: false eski çizimi getirir. */
export const ARAC_AKIS = {
  acik: true,
  /** Gerçek yeri izleme sıkılığı (1/saniye): büyükse gecikme kısalır, kalkış ve duruş sertleşir. */
  hiz: 14,
  /** Toplam gecikme (saniye): bir adım + 2 / hiz. Varışta bununla kapatılır. */
  gecikme: 0.24,
  /** Şerit yeri bir kare boyunca ne kadar hızlı oturur. */
  serit: 4,
  /** Rota değişince (otobüs duraktan çıkarken) eski yerinden süzülme hızı (1/saniye) ve en uzak pay (kare). */
  suzul: 2.5, enUzak: 1.2,
  /** Arka tekerlek şeritteki gövdenin peşinden gelir (2. adım; false: yön doğrudan yolun eğrisinden). Dingil arası = dingil × araç uzunluğu, en çok dingilEn (kare). */
  arka: true, dingil: 0.15, dingilEn: 0.24,
  /**
   * Gövde frende öne, kalkışta arkaya, virajda dışa hafif yatar (3. adım; yatma: false kapatır; uzak görünümde çizilmez).
   * Tekerlekler yerinde kalır, gövdenin üstü kayar: kayma = ivme × pay, en çok yatEn (yüksekliğin oranı). yatHiz: yaylanma (1/saniye).
   */
  yatma: true, yatFren: 0.04, yatViraj: 0.04, yatEn: 0.12, yatHiz: 7,
  /** Bu kadar oyun saniyesi atlanırsa (saat değişti, araç uzun süre çizilmedi) araç doğrudan yerine geçer. */
  kopuk: 1,
};
