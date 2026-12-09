import type { HizmetId } from './hizmetler';

/**
 * Simülasyon modu ekonomisi (🪙). Serbest modda hiçbiri uygulanmaz.
 * Gelir ve giderler "günlük" tanımlıdır; her oyun saatinde 1/24'ü işlenir (para gözle görülür akar).
 * Denge (testlerde): 1000 kişilik orta şehir günde yaklaşık +2000 kazanır; başlangıç parası ilk yollara ve 3-4 hizmete yeter.
 */
export type Mod = 'serbest' | 'simulasyon';

export const EKONOMI = {
  baslangic: 10000,
  /** Yol karesi fiyatı (türüne göre); suda köprü katı. */
  yol: { 1: 10, 2: 25, 3: 50 } as Record<number, number>,
  kopruCarpani: 3,
  patika: 5,
  /** Kavşak düzeni: 0 yol ver (bedava), 1 ışık, 2 göbek. */
  kavsak: { 0: 0, 1: 100, 2: 200 } as Record<number, number>,
  yikim: 5,
  /** Günlük vergi: kişi / iş başına. */
  vergi: { konut: 2, ticaret: 3, sanayi: 3 },
  /** Vergi kademesi: 0 düşük, 1 normal, 2 yüksek → gelir çarpanı ve talebe etkisi. */
  vergiKademe: [
    { carpan: 0.7, talep: 0.1 },
    { carpan: 1, talep: 0 },
    { carpan: 1.3, talep: -0.15 },
  ],
  /** Günlük yol bakımı (kare başına). */
  yolBakim: 0.5,
  /** Para eksiye düşerse günde bir kez destek: para bu seviyeye çıkar. */
  destek: 1000,
};

/** Hizmet binalarının fiyatı, günlük bakımı ve (varsa) günlük turizm geliri. */
export const HIZMET_FIYAT: Record<HizmetId, { fiyat: number; bakim: number; turizm?: number }> = {
  park: { fiyat: 100, bakim: 20 },
  okul: { fiyat: 1000, bakim: 150 },
  lise: { fiyat: 1500, bakim: 200 },
  universite: { fiyat: 4000, bakim: 500 },
  hastane: { fiyat: 2500, bakim: 300 },
  itfaiye: { fiyat: 1200, bakim: 150 },
  polis: { fiyat: 1200, bakim: 150 },
  belediye: { fiyat: 2000, bakim: 200 },
  banka: { fiyat: 800, bakim: 50 },
  cami: { fiyat: 800, bakim: 30 },
  kilise: { fiyat: 800, bakim: 30 },
  sukulesi: { fiyat: 500, bakim: 60 },
  aritma: { fiyat: 2000, bakim: 200 },
  ruzgar: { fiyat: 600, bakim: 50 },
  gunes: { fiyat: 2000, bakim: 150 },
  otogar: { fiyat: 1500, bakim: 150, turizm: 250 },
  lunapark: { fiyat: 4000, bakim: 300, turizm: 600 },
  stadyum: { fiyat: 5000, bakim: 300, turizm: 400 },
};
