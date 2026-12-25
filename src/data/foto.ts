/** Fotoğraf albümü (SORULAR 206, `docs/plan-foto.md`). Fotoğraflar cihazda kalır, şehir kaydına girmez. */
export const FOTO = {
  /** Albümdeki yer. */
  enCok: 12,
  /** Uzun kenar (piksel) ve JPEG niteliği: fotoğraf başına yaklaşık 50 KB. */
  uzun: 480,
  nitelik: 0.75,
  /** En / boy sınırı: çok dar ya da çok geniş ekran ortadan kırpılır. */
  oran: [0.8, 1.6] as const,
  /** Fotoğraftan sonra depoda en az bu kadar harf boş kalmalı: şehir kaydı her zaman önce gelir. */
  pay: 700_000,
  /** Gez düğmesinin yanındaki seçenekler kendiliğinden kapanır (ms). */
  secenekSure: 5000,
  /** Çekilen fotoğraf köşede bu kadar durur (ms). */
  kucukSure: 2600,
  /** Çağ geçişi çifti (önce ve sonra): köşede daha uzun durur (ms). */
  ciftSure: 7000,
  /** Çift aynı aydınlıkta çekilsin: "sonra" resmi "önce"nin saatine en çok bu kadar yakınken alınır. */
  saatPay: 0.5,
  /** Oyuncu şehrine bakıyorsa onun baktığı yer çekilir: görünen alanda en az bu kadar bina ve bu aralıkta uzaklık. */
  bina: 10, uzaklik: [9, 40] as const,
  /** Bakmıyorsa en kalabalık yer, bu uzaklıktan. */
  kalabalikUzaklik: 18,
};

/** Okunan cümleler. */
export const FOTO_METIN = {
  cekildi: 'Fotoğraf çekildi. Albümünde duruyor.',
  dolu: 'Albümde yer kalmadı. Yenisinin yerine hangi fotoğraf gitsin? Ona dokun.',
  yerYok: 'Cihazda yer kalmadı, bu fotoğraf saklanamadı.',
  degisti: 'Yeni fotoğraf albüme girdi.',
  sor: 'Bu fotoğraf silinsin mi?',
  silindi: 'Fotoğraf silindi.',
  sec: 'Yanına hangi fotoğrafı koyalım? Ona dokun.',
  yenilendi: 'Şehrin yenilendi! Eski ve yeni hâlinin fotoğrafı albümünde yan yana.',
  iniyor: 'Fotoğraf cihazına iniyor. Onu indirilenler arasında bulursun.',
  bos: 'Albümde henüz fotoğraf yok. Şehrinin güzel bir yerini bul ve çek!',
};

/** Yalnızca ekranda. */
export const FOTO_KART = {
  baslik: '📷 Fotoğraflarım',
  cek: 'Fotoğraf çek',
  album: 'Fotoğraflarım',
  sayi: (n: number) => `${n} / ${FOTO.enCok}`,
  sil: 'Sil',
  evet: 'Evet, sil',
  vazgec: 'Vazgeç',
  yeniVazgec: 'Yenisini saklama',
  geri: 'Hepsi',
  onceki: 'Önceki fotoğraf',
  sonraki: 'Sonraki fotoğraf',
  yeni: 'Yeni fotoğraf',
  yan: 'Yan yana koy',
  cift: 'Önce ve sonra',
  indir: 'Cihaza kaydet',
  once: 'Önce', sonra: 'Sonra',
};
