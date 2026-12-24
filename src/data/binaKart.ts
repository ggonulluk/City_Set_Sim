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
  /** SORULAR 199: kazancın neden az olduğu; hem yazılır hem okunur. */
  kazancSoz: {
    kapali: 'Burası şimdi kapalı. Açılınca daha çok kazandıracak.',
    calisanAz: 'Şehirde çalışacak insan az. Ev kurarsan burası daha çok kazandırır.',
    depo: 'Depoda satılamayan mal bekliyor. Dükkân kurarsan burası daha çok kazandırır.',
  },
  ekran: {
    kisi: (n: number) => `👪 ${n} kişi oturuyor`,
    is: (n: number) => `👷 ${n} kişiye iş veriyor`,
    dolu: (n: number) => ` (şimdi ${n})`,
    kazanc: (n: number) => `🪙 Kasaya günde ${n} getiriyor`,
    isyeri: (n: number) => `iş yeri vergisi ${n}`,
    calisan: (n: number) => `çalışanların vergisi ${n}`,
    alisveris: (n: number) => `alışveriş vergisi ${n}`,
    sonra: (z: 1 | 2 | 3, n: number) => `⬆️ Büyüyünce ${z === 1 ? '👪' : '👷'} ${n}`,
  },
};
/**
 * Not 18: oyuncunun binaya verdiği renk. Kayda sırası yazılır (1'den başlar; 0 binanın kendi rengi):
 * yeni renk sona eklenir, sıra değişmez. `ad` okunur.
 */
export const BINA_RENK: { ad: string; renk: string }[] = [
  { ad: 'Kırmızı', renk: '#e8604f' },
  { ad: 'Turuncu', renk: '#f5a14b' },
  { ad: 'Sarı', renk: '#f7d654' },
  { ad: 'Yeşil', renk: '#7cc66b' },
  { ad: 'Mavi', renk: '#62a8e5' },
  { ad: 'Mor', renk: '#a884dd' },
  { ad: 'Pembe', renk: '#f49ac1' },
  { ad: 'Beyaz', renk: '#ffffff' },
];
export const BINA_RENK_METIN = {
  dugme: 'Boya',
  sor: 'Hangi renge boyayalım?',
  kendi: 'Kendi rengi',
};

/** Şehirdeki işlerin bundan azı doluysa kart “çalışan az” der. */
export const BINA_CALISAN_AZ = 0.9;

export type KazancNeden = keyof typeof BINA_KART.kazancSoz;
export type BinaDurum = 'eksik' | keyof typeof BINA_KART.soz;
