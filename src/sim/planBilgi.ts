import { Zone, type World } from './world';
import { BINALAR } from '../data/binalar';
import { HIZMETLER, YETERLI, type Kapsam } from '../data/hizmetler';
import { PLAN } from '../data/plan';

export interface BolgeBilgi {
  ev: number;
  nufus: number;
  is: number;
  /** Evlerin yarısından çoğuna yetmeyen hizmetler (sıra PLAN.eksikKapsam). */
  eksik: Kapsam[];
}

/** Bir plan bölgesinin kısa bilgisi (Not 112, 2. adım). Saf: yalnızca dünyayı okur; kart açıkken çağrılır. */
export function bolgeBilgi(w: World, no: number): BolgeBilgi {
  const N = w.size, kare = w.plan.kare;
  let nufus = 0, is = 0;
  const evler: [number, number][] = [];
  for (const b of w.buildings.values()) {
    if (kare[b.j * N + b.i] !== no) continue; // binanın köşe karesi bölgedeyse
    if (b.service) { is += HIZMETLER[b.service].calisan; continue; }
    if (!b.zone) continue;
    const cap = BINALAR[b.zone as 1 | 2 | 3][b.level - 1].kapasite;
    if (b.zone === Zone.Residential) { nufus += cap; evler.push([b.i, b.j]); } else is += cap;
  }
  const eksik = evler.length
    ? PLAN.eksikKapsam.filter((k) => evler.filter(([i, j]) => w.coverageAt(i, j, k) >= YETERLI).length < evler.length * PLAN.eksikPay)
    : [];
  return { ev: evler.length, nufus, is, eksik };
}
