// Yaşayan şehir E: bütçe kartındaki kumbara (gelen ve giden kavanozları). Saf.
export type KumbaraDurum = 'doluyor' | 'bosaliyor' | 'dengede';
export interface Kumbara { gelen: number; giden: number; durum: KumbaraDurum }

/** Kavanoz doluluğu (0..1, büyük olan tam dolu) ve durum. Fark küçükse dengede sayılır. */
export function kumbara(gelir: number, gider: number, denge = 0.05): Kumbara {
  const m = Math.max(gelir, gider, 1);
  const fark = (gelir - gider) / m;
  return { gelen: Math.max(0, gelir) / m, giden: Math.max(0, gider) / m, durum: Math.abs(fark) < denge ? 'dengede' : fark > 0 ? 'doluyor' : 'bosaliyor' };
}
