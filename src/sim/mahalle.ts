import type { Building, World } from './world';
import { YETERLI } from '../data/hizmetler';
import { MAHALLE as M, MAHALLE_SIRASI, type MahalleOlcut } from '../data/mahalle';
import { DOGA } from '../data/refah';
import { evlerOf, yakinlik, yesilIzgara } from './refah';

export interface Mahalle {
  /** Mahalle sütun ve satırı (kenar karelik ızgarada). */
  mi: number; mj: number;
  /** Ortadaki ev (kamera için). */
  i: number; j: number;
  ev: number;
  /** Ölçüt başına tutan ev payı (0..1). */
  pay: Record<MahalleOlcut, number>;
  gecen: MahalleOlcut[];
  yildiz: number;
}

/** Evi yeterli olan mahallelerin puanı (Not 104). Saf: yalnızca dünyayı okur. */
export function mahalleler(w: World): Mahalle[] {
  const N = w.size, K = M.kenar;
  const is = new Uint8Array(N * N), fab = new Uint8Array(N * N);
  for (const b of w.buildings.values()) {
    if (b.service) continue;
    if (b.zone === 2 || b.zone === 3) is[b.j * N + b.i] = 1;
    if (b.zone === 3) fab[b.j * N + b.i] = 1;
  }
  const isYakin = yakinlik(N, is), fabYakin = yakinlik(N, fab), yesil = yakinlik(N, yesilIzgara(w));
  const gruplar = new Map<number, Building[]>();
  const MW = Math.ceil(N / K);
  for (const h of evlerOf(w)) {
    const k = Math.floor(h.j / K) * MW + Math.floor(h.i / K);
    let g = gruplar.get(k);
    if (!g) gruplar.set(k, (g = []));
    g.push(h);
  }
  const out: Mahalle[] = [];
  for (const [k, evler] of gruplar) {
    if (evler.length < M.enAzEv) continue;
    const say: Record<MahalleOlcut, number> = { karisim: 0, hizmet: 0, yesil: 0, sessiz: 0 };
    for (const h of evler) {
      if (isYakin(h.i, h.j, M.isYaricap)) say.karisim++;
      if (w.coverageAt(h.i, h.j, 'egitim') >= YETERLI && w.coverageAt(h.i, h.j, 'saglik') >= YETERLI) say.hizmet++;
      if (yesil(h.i, h.j, DOGA.yaricap)) say.yesil++;
      if (!fabYakin(h.i, h.j, M.fabrikaYaricap)) say.sessiz++;
    }
    const pay = Object.fromEntries(MAHALLE_SIRASI.map((o) => [o, say[o] / evler.length])) as Record<MahalleOlcut, number>;
    const gecen = MAHALLE_SIRASI.filter((o) => pay[o] >= (o === 'sessiz' ? M.sessizPay : M.pay));
    const orta = evler.reduce((a, b) => a + b.i, 0) / evler.length, ortj = evler.reduce((a, b) => a + b.j, 0) / evler.length;
    const merkez = evler.reduce((a, b) => (Math.hypot(b.i - orta, b.j - ortj) < Math.hypot(a.i - orta, a.j - ortj) ? b : a));
    out.push({ mi: k % MW, mj: Math.floor(k / MW), i: merkez.i, j: merkez.j, ev: evler.length, pay, gecen, yildiz: M.yildiz[gecen.length] });
  }
  // Kuzeybatıdan güneydoğuya: numaralar kararlı kalsın
  return out.sort((a, b) => a.mj - b.mj || a.mi - b.mi);
}

/** Üç yıldızlı (örnek) mahalle sayısı. */
export const ornekMahalle = (w: World): number => mahalleler(w).filter((m) => m.yildiz === 3).length;
