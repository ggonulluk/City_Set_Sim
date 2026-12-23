import { ORGANIZE } from '../data/organize';
import { BINALAR } from '../data/binalar';
import type { World } from './world';

export interface Organize {
  /** Sanayi planı numarası → yola bağlı fabrika sayısı. */
  sayi: Map<number, number>;
  /** Evi fabrikasından az olmayan sanayi bölgeleri: organize olamaz (bütün şehri sanayi boyamak kazandırmasın). */
  evli: Set<number>;
  /** Organize olan bölgeler. */
  bolgeler: Set<number>;
  /** Organize bölgedeki fabrikaların kare dizinleri. */
  fabrikalar: Set<number>;
  /** Bu fabrikaların toplam işi. */
  isler: number;
}

/** Saf: planı ve fabrikaları okur (World sürümlere göre önbelleğe alır). */
export function organizeHesap(w: World): Organize {
  const o: Organize = { sayi: new Map(), evli: new Set(), bolgeler: new Set(), fabrikalar: new Set(), isler: 0 };
  for (const no of w.plan.numaralar) if (w.plan.sanayiBolgesi(no)) o.sayi.set(no, 0);
  if (!o.sayi.size) return o;
  const ev = new Map<number, number>();
  const aday: [number, number, number][] = [];
  for (const [k, b] of w.buildings) {
    if (b.service || (b.zone !== 3 && b.zone !== 1)) continue;
    const no = w.plan.kare[k];
    if (!o.sayi.has(no)) continue;
    if (b.zone === 1) { ev.set(no, (ev.get(no) ?? 0) + 1); continue; }
    const yol = w.roadAccess(b);
    if (yol < 0 || !w.onMainRoad(yol)) continue;
    o.sayi.set(no, o.sayi.get(no)! + 1);
    aday.push([k, no, BINALAR[3][b.level - 1].kapasite]);
  }
  for (const [no, n] of o.sayi) {
    if (n < ORGANIZE.enAz) continue;
    if ((ev.get(no) ?? 0) >= n) o.evli.add(no); else o.bolgeler.add(no);
  }
  for (const [k, no, is] of aday) if (o.bolgeler.has(no)) { o.fabrikalar.add(k); o.isler += is; }
  return o;
}
