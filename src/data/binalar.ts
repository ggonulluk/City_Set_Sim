/**
 * Bina tanımları. Denge değerleri burada toplanır.
 * `cag`: ileride çağ sistemi (1900 → günümüz → gelecek) için; şimdilik hepsi günümüz.
 */
export type Cag = '1900' | '1950' | 'gunumuz' | 'gelecek';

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
