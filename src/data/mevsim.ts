/**
 * Mevsim görüntüsü (Not 54): yalnızca renk, oyunun hesabına girmez. Zaman, ay sırası + günün geçen payı
 * (AYLAR: 0 Mart .. 11 Şubat). Her eğri [zaman, değer] noktaları arasında yumuşak geçer.
 */
export const MEVSIM_GORUNUM = {
  /** Kar örtüsü: aralık başında yağar, şubat sonunda erir (kar yağışı da aralık-mart). */
  kar: [[9.15, 0], [9.8, 1], [11.4, 1], [11.95, 0]],
  /** Yaprak rengi: eylülde sararır, kışın soluk kalır, şubat sonunda yeşerir. */
  guz: [[6.2, 0], [7.4, 1], [9.2, 1], [9.8, 0.55], [11.4, 0.55], [11.95, 0]],
  /** Hizmet binalarının çatısında kar payı: renginden tanınsınlar diye evlerden az. */
  hizmetCati: 0.4,
  evCati: 0.8,
  /** Dik çatı (Haydarpaşa): kar eğik yüzde de görünsün. */
  dikCati: 0.75,
} as const;

function egri(n: readonly (readonly [number, number])[], x: number): number {
  if (x <= n[0][0]) return n[0][1];
  for (let k = 1; k < n.length; k++) if (x <= n[k][0]) {
    const f = (x - n[k - 1][0]) / (n[k][0] - n[k - 1][0]), s = f * f * (3 - 2 * f);
    return n[k - 1][1] + (n[k][1] - n[k - 1][1]) * s;
  }
  return n[n.length - 1][1];
}

/** Ay sırası (0-11) ve saatten (0-24) kar örtüsü ile yaprak sararması, ikisi de 0..1. */
export function mevsimGorunum(ay: number, saat: number): { kar: number; guz: number } {
  const x = ay + saat / 24;
  return { kar: egri(MEVSIM_GORUNUM.kar, x), guz: egri(MEVSIM_GORUNUM.guz, x) };
}

/**
 * Mevsim izleri (SORULAR 208, 1. adım): kardan adam ve yaprak yığınının boyu, 0 (yok) .. 1 (tam).
 * Ayrı takvimleri yok: kar örtüsü ve yaprak sararması eğrilerini izler. Yığın, kar yerleşmeden kaybolur.
 */
export function mevsimIzi(ay: number, saat: number): { kardan: number; yaprak: number } {
  const { kar, guz } = mevsimGorunum(ay, saat), k = (x: number) => Math.min(1, Math.max(0, x));
  // Kışın yaprak soluk kalır (guz 0,55) ama yerde yığın olmaz: kar eridikten sonra yeniden belirmesin
  return { kardan: k((kar - 0.35) / 0.5), yaprak: ay >= 6 && ay <= 9 ? k((guz - 0.55) / 0.4) * k(1 - kar * 3) : 0 };
}

export const MEVSIM_IZI = {
  /** Yığın bu boydan büyükse Gönüllü günü yaprak toplamaya döner. */
  yaprakEsik: 0.5,
  /** Yapraklar kaç saniyede toplanır (gönüllüler görünsün diye çöp toplamadan uzun). */
  sure: 9,
  /** Toplanan parkta yığın kaç oyun günü (ay) yeniden çıkmaz: o sonbahar temiz kalır. */
  temizGun: 6,
  /** Çocuklar kardan adamın yanında bu saatler arasında oynar. */
  oyunSaat: [9, 18],
} as const;

/** Meyve bahçesinin görünümü (SORULAR 316): ayların sırası Mart = 0. Yalnızca görüntü, üretim değişmez. `acik: false`: her mevsim meyveli. */
export const BAHCE_MEVSIM = { acik: true, cicek: [0, 1, 2], kis: [9, 10, 11] };
export type BahceHal = 'meyve' | 'cicek' | 'kis';
export const bahceHali = (ay: number): BahceHal => (!BAHCE_MEVSIM.acik ? 'meyve' : BAHCE_MEVSIM.cicek.includes(ay) ? 'cicek' : BAHCE_MEVSIM.kis.includes(ay) ? 'kis' : 'meyve');
