/**
 * Arsa satışı (SORULAR 315, docs/plan-arsa.md): yalnızca Usta Başkan, gerçek ekonomi ve 12+.
 * Satış hemen para getirir; kurulan yapının altyapı payı her ay ödenir. `acik: false`: satış ve geri alma yok, satılmış arsa kilitli kalır.
 */
export const ARSA = {
  acik: true,
  boy: [2, 3, 4],
  /** Açılış nüfusu; ayrıca belediye binası gerekir. */
  nufus: 1500,
  /** Bir yılda satılabilen ve aynı anda satılmış olabilen arsa. */
  yilda: 2, enCok: 4,
  fiyat: {
    kare: 120,
    /** Merkezde `merkez`, binaların onda dokuzunun bittiği yerde `kenar` katı. */
    merkez: 1.8, kenar: 0.6,
    konut: 1, dukkan: 1.3, sanayi: 0.8, plansiz: 0.8,
    sehir: { taban: 0.7, kisi: 3000, enAz: 0.8, enCok: 2 },
    /** Tam canlı ya da tam durgun dönemin etkisi: büyütülürse sat-geri al kârlı olur (ölçüm planda). */
    donem: 0.1,
  },
  /**
   * Kurulan yapının aylık altyapı payı (vergisi ayrıca gelir: boş iş çoksa çok, yoksa az), kare başına: rahat şehirde `rahat`, zorlanan şehirde `zor`;
   * kenarda yol ve boru uzadığı için `uzak` kadar fazla. Bedele bağlı değildir: ucuz arsanın yapısı da aynı suyu, okulu ister.
   * Zorlanma üç ölçünün ortalamasıdır: su ve elektrik kullanımı `dolu` aralığında, hizmet bekleyen bina payı `bekleyen`e kadar 0'dan 1'e çıkar.
   */
  yuk: { rahat: 22, zor: 60, uzak: 0.25, dolu: [0.6, 1], bekleyen: 0.6 },
  /** Alıcı bu kadar ayda kurar; bekleten çok verir ve `bekle` ay arası bir süre arsayı boş tutar. */
  insaat: 2, bekle: [6, 18],
  /**
   * Bekleten parasını bağladığı için az verir: kuranın verdiğinin `kat`ı; değerleneceğini umduğu canlı dönemde `donem` kadar çok, durgunda az.
   * Canlıda satıp durgunda geri almak kârlı olmasın: en yüksek satış katı < (1 − fiyat.donem) × (1 + geri.pay).
   */
  bekleten: { kat: 0.8, donem: 0.15 },
  /** Geri alma: bugünkü bedel + `pay` + yapının kare başına bedeli; satıştan `ay` ay sonra. */
  geri: { pay: 0.3, kare: 250, ay: 12 },
  /** İki alıcı karşılaştırılırken bakılan süre (ay). */
  ufuk: 24,
  /** Kıyıya bu kadar yakın yer satılmaz (kıyı herkesindir). */
  kiyi: 2,
  /** Boş bekleyen arsaya `yaricap` kadar yakın yapıların vergisi `vergi` payı azalır, çiti ve temizliği kare başına `kare` tutar (merkezde pahalı, kenarda ucuz); yakın ev payı × kat = eksi refah, en çok enCok. */
  bos: { yaricap: 6, kat: 6, enCok: 3, vergi: 0.3, kare: 5 },
};

export const ARSA_METIN = {
  bos: { ad: 'Boş bekleyen arsa', ikon: '🚧', ogut: 'Satılan bir arsa boş duruyor, çevresindeki evler bundan hoşlanmıyor' },
};
