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
};

/** Okunan cümleler. */
export const FOTO_METIN = {
  cekildi: 'Fotoğraf çekildi. Albümünde duruyor.',
  dolu: 'Albümde yer kalmadı. Yenisinin yerine hangi fotoğraf gitsin? Ona dokun.',
  yerYok: 'Cihazda yer kalmadı, bu fotoğraf saklanamadı.',
  degisti: 'Yeni fotoğraf albüme girdi.',
  sor: 'Bu fotoğraf silinsin mi?',
  silindi: 'Fotoğraf silindi.',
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
};
