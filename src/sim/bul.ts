import { SUSLAR, SUS_SIRASI, type SusId } from '../data/suslar';
import type { HizmetId } from '../data/hizmetler';
import type { Building, World } from './world';

/** Not 92: kurulan binaları bulma. Bu türden bütün binalar, harita sırasıyla (sıra taşıma ve yüklemede değişmesin). */
export function kurulanlar(w: World, id: HizmetId): Building[] {
  return [...w.buildings.values()].filter((b) => b.service === id).sort((a, b) => a.j - b.j || a.i - b.i);
}

/**
 * Sıradaki örnek. `once` (son gösterilen) hâlâ duruyorsa ondan sonraki; yoksa verilen noktaya en yakın olan.
 * Hiç yoksa null. `sira` 1'den başlar.
 */
export function siradaki(w: World, id: HizmetId, once: { i: number; j: number } | null, yakin: { x: number; z: number }): { b: Building; sira: number; adet: number } | null {
  const l = kurulanlar(w, id);
  if (!l.length) return null;
  let k = once ? l.findIndex((b) => b.i === once.i && b.j === once.j) : -1;
  if (k >= 0) k = (k + 1) % l.length;
  else {
    const uzak = (b: Building) => Math.hypot(b.i + (b.w ?? 1) / 2 - yakin.x, b.j + (b.d ?? b.w ?? 1) / 2 - yakin.z);
    k = l.reduce((en, b, n) => (uzak(b) < uzak(l[en]) ? n : en), 0);
  }
  return { b: l[k], sira: k + 1, adet: l.length };
}

/** Çevresinde (3 kare) bu süsten en az olan bina: "okul yolları çiçeklensin" ricasında henüz süslenmemiş okul. */
export function enSussuz(w: World, id: HizmetId, sus: SusId, r = 3): Building | null {
  const v = SUS_SIRASI.indexOf(sus) + 1, kat = SUSLAR[sus].katman === 'zemin' ? w.ground : w.decor;
  let en: Building | null = null, enAz = Infinity;
  for (const b of kurulanlar(w, id)) {
    const n = b.w ?? 1, m = b.d ?? n;
    let c = 0;
    for (let j = Math.max(0, b.j - r); j < Math.min(w.size, b.j + m + r); j++)
      for (let i = Math.max(0, b.i - r); i < Math.min(w.size, b.i + n + r); i++) if (kat[w.idx(i, j)] === v) c++;
    if (c < enAz) { enAz = c; en = b; }
  }
  return en;
}
