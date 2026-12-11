/** Hava olayları (Not 50, 2. yarı). Yalnızca görüntü: oyun kurallarını değiştirmez. */
export type HavaTur = 'acik' | 'bulutlu' | 'yagmur' | 'kar';

export const HAVA = {
  /** Bir hava diliminin süresi (oyun saati): günde 4 dilim. */
  dilim: 6,
  /** Dilimler arası geçiş süresi (oyun saati). */
  gecis: 1,
  /** Mevsime göre olasılıklar (MEVSIM sırası: ilkbahar, yaz, sonbahar, kış). Kalan açık. Kışta yağış kar olur. */
  olasilik: [
    { bulutlu: 0.25, yagis: 0.22 },
    { bulutlu: 0.15, yagis: 0.08 },
    { bulutlu: 0.3, yagis: 0.25 },
    { bulutlu: 0.25, yagis: 0.3 },
  ],
  /** Türün bulutluluğu (0 açık .. 1 kapalı). */
  bulut: { acik: 0, bulutlu: 0.55, yagmur: 1, kar: 0.85 } as Record<HavaTur, number>,
  /** Yağmurdan sonra açan havada gökkuşağı kaç saat görünür (yalnızca gündüz). */
  gokkusagi: { saat: 2.5, gunBasi: 7, gunSonu: 18 },
  ikon: { acik: '', bulutlu: '⛅', yagmur: '🌧️', kar: '🌨️', gokkusagi: '🌈' },
};
