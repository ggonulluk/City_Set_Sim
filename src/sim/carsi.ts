import { CARSI } from '../data/carsi';
import { BINALAR } from '../data/binalar';
import type { World } from './world';

export interface CarsiDurum { dukkan: number; bulusma: boolean; fabrika: boolean; oldu: boolean }

export interface Carsi {
  /** Merkez planı numarası → koşulların durumu. */
  durum: Map<number, CarsiDurum>;
  /** Kazandıran tek çarşı (dükkân işi en çok olan); yoksa 0. */
  kazanan: number;
  /** Kazandıran çarşının dükkânları (kare dizini). */
  dukkanlar: number[];
}

/** Saf: planı ve binaları okur (World sürümlere göre önbelleğe alır). */
export function carsiHesap(w: World): Carsi {
  const c: Carsi = { durum: new Map(), kazanan: 0, dukkanlar: [] };
  for (const no of w.plan.numaralar) if (w.plan.merkezBolgesi(no)) c.durum.set(no, { dukkan: 0, bulusma: false, fabrika: false, oldu: false });
  if (!c.durum.size) return c;
  const dukkan = new Map<number, number[]>(), is = new Map<number, number>();
  for (const [k, b] of w.buildings) {
    const no = w.plan.kare[k], d = c.durum.get(no);
    if (!d) continue;
    if (b.zone === 3) { d.fabrika = true; continue; }
    const bulusma = !!b.service && CARSI.bulusma.includes(b.service);
    if (!bulusma && b.zone !== 2) continue;
    const yol = w.roadAccess(b);
    if (yol < 0 || !w.onMainRoad(yol)) continue;
    if (bulusma) { d.bulusma = true; continue; }
    d.dukkan++;
    dukkan.set(no, [...(dukkan.get(no) ?? []), k]);
    is.set(no, (is.get(no) ?? 0) + BINALAR[2][b.level - 1].kapasite);
  }
  for (const [no, d] of c.durum) {
    d.oldu = d.dukkan >= CARSI.enAz && d.bulusma && !d.fabrika;
    if (d.oldu && (!c.kazanan || is.get(no)! > is.get(c.kazanan)!)) c.kazanan = no;
  }
  if (c.kazanan) c.dukkanlar = dukkan.get(c.kazanan)!;
  return c;
}
