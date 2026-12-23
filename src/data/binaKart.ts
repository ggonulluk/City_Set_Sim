/**
 * Bina bilgi kartı (Not 119): Gez'de eve, dükkâna, fabrikaya dokununca açılır.
 * `ad` ve `soz` okunur (sayı yok, kayda uygun); `ekran` yalnızca görünür.
 */
export const BINA_KART = {
  /** [bölge][seviye-1] */
  ad: {
    1: ['Ev', 'Apartman', 'Yüksek apartman'],
    2: ['Küçük dükkân', 'Dükkân', 'Büyük mağaza'],
    3: ['Atölye', 'Fabrika', 'Büyük fabrika'],
  } as Record<1 | 2 | 3, [string, string, string]>,
  /** Kırsal yoğunlukta (köy). */
  koyAd: { 1: 'Köy evi', 2: 'Köy dükkânı', 3: 'Köy çiftliği' } as Record<1 | 2 | 3, string>,
  isaret: { 1: '🏠', 2: '🏪', 3: '🏭' } as Record<1 | 2 | 3, string>,
  koyIsaret: '🏡',
  soz: {
    hazir: 'Her şeyi tamam. Şehrin büyüdükçe o da büyüyecek.',
    enBuyuk: 'Bu bina en büyük hâline ulaştı.',
    kasaba: 'Burası kasaba, binalar alçak kalır.',
    koy: 'Burası köy, binalar hep alçak kalır.',
  },
  ekran: {
    kisi: (n: number) => `👪 ${n} kişi oturuyor`,
    is: (n: number) => `👷 ${n} kişiye iş veriyor`,
    sonra: (z: 1 | 2 | 3, n: number) => `⬆️ Büyüyünce ${z === 1 ? '👪' : '👷'} ${n}`,
  },
};
export type BinaDurum = 'eksik' | keyof typeof BINA_KART.soz;
