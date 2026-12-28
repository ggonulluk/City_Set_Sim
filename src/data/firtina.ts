/**
 * 12+ fırtına (SORULAR 262, docs/plan-hava.md). 1. adım: tahmin, uyarı kartı, görüntü ve ses; hiçbir kuralı değiştirmez.
 * Fırtına yeni bir zar değildir: en az `dilim` hava dilimi süren yağıştır (hava tohumdan geldiği için tahmin hep tutar).
 * `acik: false` hepsini kapatır.
 */
export const FIRTINA = {
  acik: true,
  /** En az, en çok kaç hava dilimi (6 oyun saati) sürer; yılda en çok kaç tane (en uzunları). */
  dilim: 2, enUzun: 3, yilda: 2,
  /** Bu nüfustan (rekor) ve bu kadar günden (bir yıl) sonra. */
  nufus: 500, gun: 12,
  /** Kaç dilim önce haber gelir: hiçbir şey yokken, teknoloji merkeziyle, uyduyla. */
  onceden: { yok: 1, merkez: 2, uydu: 4 },
  /** Görüntü ve ses bu kadar oyun saatinde güçlenir, son bu kadar saatte diner. */
  baslar: 1.5, diner: 1,
  /**
   * Fırtınada vapurlar iskelede bekler (2. adım). Oyuncu önceden durdurmadıysa kaptan fırtına başlayınca durdurur, iskeledekiler
   * ıslanır: şehrin refahı `saat` oyun saati boyunca `islak` puan düşer. `acik: false` kapatır: vapurlar fırtınada da işler.
   */
  vapur: { acik: true, islak: 2, saat: 24 },
};

export type FirtinaKaynak = keyof typeof FIRTINA.onceden;

/** Okunan cümleler. */
export const FIRTINA_METIN = {
  geliyor: {
    yok: 'Fırtına yaklaşıyor. Gökyüzü kararıyor, rüzgâr güçleniyor.',
    merkez: 'Teknoloji merkezi haber verdi. Fırtına geliyor.',
    uydu: 'Uydumuz gördü. Fırtına geliyor, hazırlanmak için vaktimiz var.',
  } as Record<FirtinaKaynak, string>,
  geliyorKar: {
    yok: 'Kar fırtınası yaklaşıyor. Hava soğuyor, rüzgâr güçleniyor.',
    merkez: 'Teknoloji merkezi haber verdi. Kar fırtınası geliyor.',
    uydu: 'Uydumuz gördü. Kar fırtınası geliyor, hazırlanmak için vaktimiz var.',
  } as Record<FirtinaKaynak, string>,
  basladi: 'Fırtına başladı. En güvenlisi fırtına geçene kadar içeride kalmak.',
  basladiKar: 'Kar fırtınası başladı. En güvenlisi fırtına geçene kadar içeride kalmak.',
  bitti: 'Fırtına geçti. Herkes iyi.',
  /** Vapuru olan şehirde başlangıç haberi: bu cümle ve `vapur.onceden` ya da `vapur.kaptan`. */
  oldu: 'Fırtına başladı.',
  olduKar: 'Kar fırtınası başladı.',
  vapur: {
    onceden: 'Vapurları önceden durdurdun, iskelede kimse ıslanmadı.',
    kaptan: 'Kaptanlar vapurları durdurdu, iskelede bekleyenler ıslandı.',
    acildi: 'Vapur seferleri yeniden başladı.',
    /** Kartta ve düğmede. */
    sor: 'Vapurlar fırtınada denizde kalmasın. Seferleri önceden durdurursan iskelede kimse ıslanmaz.',
    durdu: 'Seferleri durdurdun. Yoldaki vapur iskeleye yanaşacak, fırtına geçince seferler kendiliğinden başlayacak.',
    vazgecti: 'Vapur seferleri sürüyor. Fırtına gelmeden durdurmayı unutma.',
    bekliyor: 'Vapurlar iskelede bekliyor. Fırtına geçince seferler başlayacak.',
    islak: 'İskelede bekleyenler fırtınada ıslandı. Bir dahakine vapurları önceden durduralım.',
  },
  /** Kartta: bir dahakine nasıl daha erken haber alınır. */
  ogut: {
    yok: 'Teknoloji merkezi kurarsan fırtınayı daha erken öğreniriz.',
    merkez: 'Uydumuz gökyüzünde olursa fırtınayı çok daha erken öğreniriz.',
    uydu: 'Uydumuz sayesinde fırtınayı erkenden öğrendik.',
    eski: 'Barometre düşünce fırtınanın yaklaştığını anlarız.',
  },
};

export type FirtinaSeviye = 'sari' | 'turuncu';

/** Yalnızca ekranda. */
export const FIRTINA_KART = {
  ikon: '⛈️', ikonKar: '🌬️',
  baslik: { geliyor: 'Fırtına bekleniyor', suruyor: 'Fırtına sürüyor' },
  baslikKar: { geliyor: 'Kar fırtınası bekleniyor', suruyor: 'Kar fırtınası sürüyor' },
  seviye: { sari: 'Sarı uyarı: dikkatli ol', turuncu: 'Turuncu uyarı: tehlikeli hava' } as Record<FirtinaSeviye, string>,
  dugme: 'Fırtına uyarısı',
  ad: 'fırtına',
  gunluk: 'Şehrimizden bir fırtına geçti',
  durdur: '⛴️ Seferleri durdur',
  baslat: '⛴️ Seferleri başlat',
  islakAd: 'Fırtınada ıslananlar', islakIkon: '☔',
};
