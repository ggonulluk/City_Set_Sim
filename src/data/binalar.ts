/**
 * Bina tanımları. Denge değerleri burada toplanır.
 * `cag`: bina tanımının çağı. Görüntü şehrin çağına göre model seçer (`<model>@<çağ>` varsa o, yoksa günümüz).
 */
export type Cag = '1900' | '1950' | 'gunumuz' | 'gelecek';

/** Yeni şehirde seçilebilen çağlar (Not 2, 40). İlk adım yalnızca görüntü: binalar, araçlar, yol kaplaması. */
export const CAG_SECIM: Cag[] = ['1900', '1950', 'gunumuz'];

/** Çağ bilgisi (Not 2, 40). */
export const CAG_BILGI: Record<Cag, { ad: string; ikon: string }> = {
  '1900': { ad: '1900\'ler', ikon: '🕰️' },
  '1950': { ad: '1950\'ler', ikon: '📻' },
  gunumuz: { ad: 'Günümüz', ikon: '🏙️' },
  gelecek: { ad: 'Gelecek', ikon: '🚀' },
};

/**
 * Çağ atlama (Not 2, 40), 3. adım. Sıradaki çağ `CAG_SECIM` sırasından (henüz modeli olmayan çağlar atlanır).
 * Eşikler çağa göre (`esik`). Arcade: nüfus `arcadeNufus` olunca düğme çıkar, oyuncu ne zaman isterse geçer.
 * Sim: nüfus `simNufus` ve gün `simGun` olunca kendiliğinden geçer.
 * Geçişte binalar eski çağda kalır; her oyun saatinde kalanların `yenileOran` kadarı (en az 1) yenilenir. Büyüyen bina hemen yenilenir.
 */
export const CAG_GECIS = {
  /** Bu çağdan sonrakine geçiş şartı. */
  esik: {
    '1900': { arcadeNufus: 400, simNufus: 1500, simGun: 10 },
    '1950': { arcadeNufus: 1200, simNufus: 3500, simGun: 25 },
    gunumuz: { arcadeNufus: 3000, simNufus: 8000, simGun: 50 },
    gelecek: { arcadeNufus: Infinity, simNufus: Infinity, simGun: Infinity },
  } as Record<Cag, { arcadeNufus: number; simNufus: number; simGun: number }>,
  yenileOran: 0.1,
};

export function sonrakiCag(c: Cag): Cag | null {
  const k = CAG_SECIM.indexOf(c);
  return k >= 0 && k < CAG_SECIM.length - 1 ? CAG_SECIM[k + 1] : null;
}

export interface BinaTanimi {
  /** Görsel modelin anahtarı (render katmanı bununla model seçer). */
  model: string;
  /** Konut: kişi sayısı. Ticaret/Sanayi: iş sayısı. */
  kapasite: number;
  /** Konut: kişi başı araç çarpanı (müstakil evlerde çoğu hanenin 2 arabası var, apartmanda daha az). */
  arac?: number;
  cag: Cag;
}

/** [bölge][seviye-1] */
export const BINALAR: Record<1 | 2 | 3, BinaTanimi[]> = {
  1: [
    { model: 'konut-1', kapasite: 4, arac: 1.4, cag: 'gunumuz' },
    { model: 'konut-2', kapasite: 12, arac: 1.0, cag: 'gunumuz' },
    { model: 'konut-3', kapasite: 30, arac: 0.75, cag: 'gunumuz' },
  ],
  2: [
    { model: 'ticaret-1', kapasite: 3, cag: 'gunumuz' },
    { model: 'ticaret-2', kapasite: 8, cag: 'gunumuz' },
    { model: 'ticaret-3', kapasite: 20, cag: 'gunumuz' },
  ],
  3: [
    { model: 'sanayi-1', kapasite: 5, cag: 'gunumuz' },
    { model: 'sanayi-2', kapasite: 12, cag: 'gunumuz' },
    { model: 'sanayi-3', kapasite: 25, cag: 'gunumuz' },
  ],
};

/** Büyüme ayarları. */
export const BUYUME = {
  /** Kaç tikte bir büyüme kontrolü yapılır (10 tik = 1 sn). */
  aralikTik: 5,
  /** Bir binanın seviye atlamadan önce en az yaşı (tik). */
  seviyeIcinYas: 300,
  /** Araç sayısı sınırı. */
  azamiArac: 300,
};

/**
 * Yoğunluk (Not 31): bölge boyarken seçilir, kareye yazılır. Binalar bu seviyeden yükseğe çıkmaz.
 * Kırsalda bina köy evi / çiftlik olarak görünür (hizmet ne kadar iyi olursa olsun gökdelen olmaz).
 */
export const YOGUNLUK = [
  { ad: 'Şehir', ikon: '🏙️', enCok: 3, ipucu: 'Şehir: binalar hizmet gelince apartman ve gökdelen olur' },
  { ad: 'Kasaba', ikon: '🏘️', enCok: 2, ipucu: 'Kasaba: binalar en çok iki katlı kalır' },
  { ad: 'Kırsal', ikon: '🏡', enCok: 1, ipucu: 'Kırsal: bahçeli köy evleri ve çiftlikler, hep alçak kalır' },
] as const;
export type Yogunluk = 0 | 1 | 2;

/** Not 147: bölge çizerken ekranda görünen tahmin (okunmaz): bütün kareler dolup büyüyünce. */
export const BOLGE_TAHMIN = {
  kisi: (n: number) => `👪 En çok ${n.toLocaleString('tr-TR')} kişi`,
  is: (n: number) => `💼 En çok ${n.toLocaleString('tr-TR')} iş`,
  /** Ev büyüyünce üstünde uçan sayı. */
  buyudu: (n: number) => `+${n} 👪`,
};
/** Boyanan `kare` kare bu yoğunlukta en çok kaç kişilik ev ya da iş olur (her karede bir bina). */
export function bolgeTahmin(zone: number, yogunluk: Yogunluk, kare: number): number {
  return (BINALAR as Record<number, readonly { kapasite: number }[]>)[zone][YOGUNLUK[yogunluk].enCok - 1].kapasite * kare;
}
