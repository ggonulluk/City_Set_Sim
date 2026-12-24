/** Hava olayları (Not 50, 2. yarı). Yalnızca görüntü: oyun kurallarını değiştirmez. */
export type HavaTur = 'acik' | 'bulutlu' | 'yagmur' | 'kar';

export const HAVA = {
  /** Bir hava diliminin süresi (oyun saati): günde 4 dilim. */
  dilim: 6,
  /** Dilimler arası geçiş süresi (oyun saati). */
  gecis: 1,
  /**
   * Aya göre olasılıklar (Not 70, AYLAR sırası: Mart ... Şubat). Kalan açık. kar: yağışın kar olma payı.
   * Geçiş ayları karışık: kar Aralık'ta başlar, en geç Mart'ta biter (SORULAR 185); kışın yağış çoğunlukla kar.
   */
  ay: [
    { bulutlu: 0.25, yagis: 0.22, kar: 0.3 }, // Mart
    { bulutlu: 0.25, yagis: 0.22, kar: 0 }, // Nisan
    { bulutlu: 0.2, yagis: 0.15, kar: 0 }, // Mayıs
    { bulutlu: 0.15, yagis: 0.08, kar: 0 }, // Haziran
    { bulutlu: 0.12, yagis: 0.06, kar: 0 }, // Temmuz
    { bulutlu: 0.15, yagis: 0.08, kar: 0 }, // Ağustos
    { bulutlu: 0.25, yagis: 0.18, kar: 0 }, // Eylül
    { bulutlu: 0.3, yagis: 0.25, kar: 0 }, // Ekim
    { bulutlu: 0.3, yagis: 0.28, kar: 0 }, // Kasım
    { bulutlu: 0.25, yagis: 0.3, kar: 0.75 }, // Aralık
    { bulutlu: 0.25, yagis: 0.3, kar: 1 }, // Ocak
    { bulutlu: 0.25, yagis: 0.3, kar: 0.85 }, // Şubat
  ],
  /** Türün bulutluluğu (0 açık .. 1 kapalı). */
  bulut: { acik: 0, bulutlu: 0.55, yagmur: 1, kar: 0.85 } as Record<HavaTur, number>,
  /** Yağmurdan sonra açan havada gökkuşağı kaç saat görünür (yalnızca gündüz). */
  gokkusagi: { saat: 2.5, gunBasi: 7, gunSonu: 18 },
  /**
   * Sabah sisi: ay başına olasılık (Mart ... Şubat). `bas`ta çöker, `tam`-`bit` arası tam, `son`da dağılır.
   * Yağış olan sabah sis olmaz.
   */
  sis: { ay: [0.2, 0.1, 0.05, 0, 0, 0, 0.15, 0.35, 0.45, 0.3, 0.25, 0.25], bas: 4.5, tam: 6, bit: 8.5, son: 10 },
  /** Islak yol: yağmurda bu kadar oyun saatinde ıslanır, dindikten sonra bu kadarda kurur. */
  islak: { islan: 0.4, kuru: 2.5 },
  ikon: { sis: '🌫️', acik: '', bulutlu: '⛅', yagmur: '🌧️', kar: '🌨️', gokkusagi: '🌈' },
};
