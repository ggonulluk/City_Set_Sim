/**
 * 10 Kasım (SORULAR 251, 2. adım). 09.05'te bütün oyun birkaç gerçek saniye durur, yumuşak siren çalar, bayraklar
 * o gün yarıdadır. Yalnızca araçlar değil bütün simülasyon durur: kuyruk birikmez, şehir kaldığı yerden sürer.
 * `acik: false`: 10 Kasım sıradan bir gündür (tarih de yazmaz).
 */
export const ANMA = {
  acik: true,
  /** Törenin başladığı saat (09.05). */
  saat: 9 + 5 / 60,
  /** Duruşun gerçek saniyesi (⏩ kısaltmaz). */
  sure: 10,
  /** Sağ üstteki yazı bu saate kadar kalır. */
  yaziBit: 12,
};

/** Yalnızca ekranda; okunmaz. */
export const ANMA_EKRAN = { yil: '1881 – ∞', durus: 'Saygı duruşu', etiket: '1881, sonsuzluk', saat: '09:05' };
