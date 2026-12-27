import { AKTARMA } from '../data/topluTasima';

/** Yolculuğun bir binişi: bindiği ve indiği durak (anahtar, sim/yolcu.ts). */
export interface Bacak { bin: number; in: number }

/**
 * Aktarmalı yolculuklar (SORULAR 236), saf: s durağından kalkıp hat değiştirerek gidilebilen duraklar, her biri en az
 * binişle. Kendi hattıyla doğrudan gidilenler listede yoktur. `yakin`: yürünerek geçilen öteki duraklar ve uzaklığı.
 */
export function aktarmaYollari(
  s: number,
  hat: (d: number) => readonly number[] | undefined,
  yakin: (d: number) => readonly { d: number; uz: number }[],
  hedef: (d: number) => boolean,
): Bacak[][] {
  const bas = hat(s);
  if (!bas) return [];
  const gorulen = new Set(bas), out: Bacak[][] = [];
  let kat: { bin: number; once: Bacak[] }[] = [{ bin: s, once: [] }];
  for (let n = 1; n <= AKTARMA.enCok && kat.length; n++) {
    const sonra: typeof kat = [];
    for (const { bin, once } of kat) {
      const inilen = (hat(bin) ?? []).filter((x) => x !== bin);
      if (n > 1) for (const x of inilen) if (hedef(x)) out.push([...once, { bin, in: x }]);
      if (n === AKTARMA.enCok) continue;
      // Her yeni hatta en kısa yürüyüşle geçilir
      const gecis = inilen.flatMap((x) => yakin(x).map((y) => ({ x, ...y }))).sort((a, b) => a.uz - b.uz || a.d - b.d || a.x - b.x);
      for (const g of gecis) {
        if (gorulen.has(g.d)) continue;
        for (const y of hat(g.d) ?? []) gorulen.add(y);
        gorulen.add(g.d);
        sonra.push({ bin: g.d, once: [...once, { bin, in: g.x }] });
      }
    }
    kat = sonra;
  }
  return out;
}
