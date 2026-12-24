import { OKUL_YOLU } from '../data/okulYolu';
import type { Building, World } from './world';

export interface OkulYoluDurum { okul: boolean; ev: number; fabrika: boolean; oldu: boolean }

export interface OkulYolu {
  /** Okul mahallesi planı numarası → koşulların durumu. */
  durum: Map<number, OkulYoluDurum>;
  /** Yürünen okul (kare dizini) → çocukların yürüdüğü evler. Bu okullara servis çıkmaz. */
  okullar: Map<number, Building[]>;
}

/** Saf: planı ve binaları okur (World sürümlere göre önbelleğe alır). `menzil`: yayanın yürüdüğü en uzak kare. */
export function okulYoluHesap(w: World, menzil: number): OkulYolu {
  const o: OkulYolu = { durum: new Map(), okullar: new Map() };
  for (const no of w.plan.numaralar) if (w.plan.okulBolgesi(no)) o.durum.set(no, { okul: false, ev: 0, fabrika: false, oldu: false });
  if (!o.durum.size) return o;
  const okul = new Map<number, [number, Building][]>(), ev = new Map<number, Building[]>();
  const ekle = <T>(m: Map<number, T[]>, no: number, x: T) => { const l = m.get(no); if (l) l.push(x); else m.set(no, [x]); };
  for (const [k, b] of w.buildings) {
    const no = w.plan.kare[k], d = o.durum.get(no);
    if (!d) continue;
    if (b.zone === 3) d.fabrika = true;
    else if (b.service === 'okul' || b.service === 'lise') { if (w.roadAccess(b) >= 0) { d.okul = true; ekle(okul, no, [k, b]); } }
    else if (b.zone === 1 && w.walkAccess(b) >= 0) ekle(ev, no, b);
  }
  for (const [no, d] of o.durum) {
    const yakin = new Set<Building>(), l: [number, Building[]][] = [];
    for (const [k, b] of okul.get(no) ?? []) {
      const e = (ev.get(no) ?? []).filter((x) => Math.abs(x.i - b.i) + Math.abs(x.j - b.j) <= menzil);
      if (e.length) l.push([k, e]);
      for (const x of e) yakin.add(x);
    }
    d.ev = yakin.size;
    d.oldu = d.ev >= OKUL_YOLU.enAz && !d.fabrika;
    if (d.oldu) for (const [k, e] of l) o.okullar.set(k, e);
  }
  return o;
}
