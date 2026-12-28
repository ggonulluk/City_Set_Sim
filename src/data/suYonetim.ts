import type { HizmetId } from './hizmetler';

/**
 * Su yönetimi (SORULAR 274, docs/plan-su.md): yalnızca Usta Başkan'da suyun gerçek hesabı.
 * Su birimi saatliktir; barajlar ve depolar birim-saat biriktirir. Tesislerin saatlik gücü `HIZMETLER[..].uretim.su`dan gelir.
 * `acik: false` yapınca her türde eski (kolay) su kuralı çalışır.
 */
export const SU_YONETIM = {
  acik: true,
  /** Yer altı suyu bu kadar kuleye yeter; sonrakiler aynı suyu paylaşır. */
  kuyu: 3,
  /** Derenin suyu ay ay (Mart .. Şubat) ve kurak yazda: arıtma bu oranda çalışır. */
  dere: [1, 1, 0.9, 0.6, 0.5, 0.6, 0.8, 1, 1, 1, 1, 1], dereKurak: 0.3,
  /** Baraj başına: ne kadar su tutar, yağmurlu ve karlı saatte ne kadar dolar. */
  baraj: { hacim: 480_000, yagmur: 24_000, kar: 9_000 },
  /** Yağmur suyu deposu başına. */
  depo: { hacim: 15_000, yagmur: 900 },
  /** Saatlik buharlaşma: yaz aylarında ve öteki aylarda. */
  buhar: { yaz: 0.0008, oteki: 0.0002, yazAylar: [3, 4, 5] },
  /** Orman eşiği geçilince dolma bu oranla çarpılır (`SU.orman.esik`). */
  orman: 1.1,
  /** Bu doluluğun altında barajdan alınabilen su da azalır (kesinti). */
  kesinti: 0.1,
  /** Yeni kurulan baraj ve depo bu dolulukla başlar. */
  yeni: 0.5,
  /** Var olan şehirde yeni kural bu kadar oyun saati sonra başlar (bir yıl); `nufus`tan küçük şehirde hemen. */
  gecis: { saat: 288, nufus: 250 },
};

/** Suyu artırmak için önerilebilen yapılar. */
export type SuOneri = Extract<HizmetId, 'sukulesi' | 'aritma' | 'baraj' | 'yagmurdeposu'>;

export const SU_YONETIM_METIN = {
  haberGecis: '💧 Su yönetimi değişiyor! Bir yıl sonra yer altı suyu yalnızca üç su kulesine yetecek. Şimdiden baraj için yer ayır',
  haberBasladi: '💧 Yeni su yönetimi başladı! Barajlar kışın dolar, yazın şehre su verir',
  kuyuDolu: '💧 Yer altı suyu üç su kulesine yeter. Fazlası aynı suyu paylaşır, su artmaz',
  dereAz: '🚰 Yazın dere azaldı: arıtma tesisi daha az su veriyor',
  yetmiyor: 'Su yetmiyor, bazı binalar susuz kaldı',
  boru: 'Boru buraya geliyor ama şehrin suyu yetmiyor. Yeni bir su kaynağı kur.',
  oner: {
    sukulesi: 'Bir su kulesi kur',
    aritma: 'Arıtma tesisi kur: suyu dereden alır',
    baraj: 'Baraj kur: kışın dolar, yazın şehre su verir',
    yagmurdeposu: 'Yağmur suyu deposu kur: yağmuru biriktirir',
  } as Record<SuOneri, string>,
  /** Yalnızca kartta yazar. */
  gecisKart: (ay: number) => `📅 Yeni su yönetimi ${ay} ay sonra başlıyor: yer altı suyu üç su kulesine yetecek`,
};
