/**
 * Elektrik mevsimi (SORULAR 293): yalnızca Usta Başkan'ın gerçek ekonomisinde güneş yazın, rüzgâr kışın çok üretir.
 * Aylar AYLAR sırası (Mart = 0); iki dizinin de yıl ortalaması 1. `acik: false`: üretim yıl boyu aynı.
 * Güneşin payı %40 dolayındayken toplam yıl boyu düz kalır.
 */
export const ELEKTRIK_MEVSIM = {
  acik: true,
  gunes: [1, 1.1, 1.2, 1.3, 1.35, 1.25, 1.1, 0.9, 0.7, 0.6, 0.65, 0.85],
  ruzgar: [1.1, 1, 0.9, 0.8, 0.75, 0.8, 0.9, 1.05, 1.15, 1.25, 1.2, 1.1],
  /** Var olan şehirde bu kadar oyun saati sonra başlar (bir yıl); `nufus`tan küçük şehirde hemen. */
  gecis: { saat: 288, nufus: 250 },
};
/** Okunan cümleler. */
export const ELEKTRIK_METIN = {
  haberGecis: '⚡ Elektrikte yeni dönem yaklaşıyor! Bir yıl sonra güneş paneli yazın, rüzgâr gülü kışın daha çok üretecek. İkisini birlikte kur',
  haberBasladi: '⚡ Elektrikte yeni dönem başladı! Güneş yazın, rüzgâr kışın daha çok üretir',
  yazAz: 'Elektrik şimdi yetiyor ama yazın rüzgâr azalınca yetmeyecek. Güneş paneli ekle.',
  kisAz: 'Elektrik şimdi yetiyor ama kışın güneş azalınca yetmeyecek. Rüzgâr gülü ekle.',
  yedekAz: 'Elektrik şimdi yetiyor ama başka bir mevsimde yetmeyecek. Biraz yedek kur.',
};
/** Yalnızca ekranda yazar. */
export const ELEKTRIK_KART = {
  baslik: 'Bir yılda elektrik',
  istenen: 'istenen',
  verim: { gunes: '☀️ Güneş bu ay', ruzgar: '🌬️ Rüzgâr bu ay' },
  enAz: (ay: string, n: string) => `En az üretilen ay: <b>${ay}</b>, ${n}`,
  secim: (y: number) => `Bu ay verimi %${y}`,
  gecis: (ay: number) => `📅 ${ay} ay sonra güneş yazın, rüzgâr kışın daha çok üretecek`,
  oku: (ay: string, n: string, i: string) => `12 aylık elektrik üretimi. En az ${ay} ayında: ${n}. İstenen: ${i}.`,
};
