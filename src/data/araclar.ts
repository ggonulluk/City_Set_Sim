/**
 * Araç türleri ve yük trafiği ayarları.
 * uzunluk: kuyruktaki yer (otomobil = 1). hiz: yol hızına çarpan.
 */
export const AracTuru = { Otomobil: 0, Kamyonet: 1, Kamyon: 2, Tir: 3 } as const;
export type AracTuru = (typeof AracTuru)[keyof typeof AracTuru];

export const ARACLAR: Record<AracTuru, { ad: string; uzunluk: number; hiz: number }> = {
  0: { ad: 'Otomobil', uzunluk: 1, hiz: 1 },
  1: { ad: 'Kamyonet', uzunluk: 1.15, hiz: 0.95 },
  2: { ad: 'Kamyon', uzunluk: 1.45, hiz: 0.85 },
  3: { ad: 'Tır', uzunluk: 1.9, hiz: 0.75 },
};

/** Fabrikalardan çıkan yük seferleri. */
export const YUK = {
  /** Saniyede fabrika işçisi başına sefer (gündüz). */
  oran: 0.0035,
  /** Gece (21-06) yük trafiği bu kadarına düşer. */
  geceCarpani: 0.25,
  /** Şehir dışına bağlı yol varsa seferlerin bu kadarı dışarıya (ihracat). */
  disariPayi: 0.4,
};

/** Şehir dışı bağlantısı: harita kenarına ulaşan yol. */
export const DIS = {
  /** Kişi yolculuklarının bu kadarı şehir dışından gelip giden (işe gelenler, ziyaretçiler). */
  yolculukPayi: 0.15,
  /** Bağlantı varsa talep artışı: ticaret ziyaretçilerle, sanayi ihracatla canlanır. */
  talepTicaret: 0.1,
  talepSanayi: 0.15,
};
