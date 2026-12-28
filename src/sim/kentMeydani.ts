import { KENT_MEYDANI } from '../data/kentMeydani';
import { SUS_SIRASI } from '../data/suslar';
import { OTOYOL } from '../data/yollar';
import { hash2 } from './rng';
import type { World } from './world';

const TAS = SUS_SIRASI.indexOf('meydan') + 1, CESME = SUS_SIRASI.indexOf('cesme') + 1, CAY = SUS_SIRASI.indexOf('cayBahcesi') + 1;
const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const;

export interface Meydan {
  /** Yan yana bütün taş kareler (kare sırası). */
  kareler: number[];
  /** Üç koşul: 3×3 dolu alan, simge, yola bağlantı. */
  alan: boolean; simge: boolean; yol: boolean;
  /** Orta nokta (kesirli): varsa ilk dolu alanın ortası. */
  orta: [number, number];
  /** Sağlanan koşul sayısı; üçü de varsa kent meydanıdır. */
  puan: number;
}

/** Bütün taş alanlar, en iyisi önce (koşul, sonra büyüklük). Önbellek: `world.meydanlar`. */
export function meydanlarHesap(w: World): Meydan[] {
  const N = w.size, gor = new Uint8Array(N * N), out: Meydan[] = [], K = KENT_MEYDANI.kenar;
  for (let bas = 0; bas < N * N; bas++) {
    if (w.ground[bas] !== TAS || gor[bas]) continue;
    const kareler = [bas]; gor[bas] = 1;
    let simge = false, yol = false;
    for (let q = 0; q < kareler.length; q++) {
      const k = kareler[q], i = k % N, j = Math.floor(k / N);
      if (w.decor[k] === CESME) simge = true;
      for (const [di, dj] of YON) {
        const x = i + di, y = j + dj;
        if (!w.inBounds(x, y)) continue;
        const n = w.idx(x, y);
        if (w.ground[n] === TAS) { if (!gor[n]) { gor[n] = 1; kareler.push(n); } continue; }
        if (w.decor[n] === CESME) simge = true;
        const b = w.buildingAt(x, y);
        if (b?.service && KENT_MEYDANI.simge.includes(b.service)) simge = true;
        if (w.surfaceRoad(x, y) && w.roads[n] !== OTOYOL.tur && w.onMainRoad(n)) yol = true;
        else if (w.paths[n] && w.onMainPath(n)) yol = true;
      }
    }
    const kume = new Set(kareler), dolu = [...kareler].sort((a, b) => a - b).filter((k) => {
      if ((k % N) + K > N) return false;
      for (let b = 0; b < K; b++) for (let a = 0; a < K; a++) if (!kume.has(k + a + b * N)) return false;
      return true;
    });
    const mx = kareler.reduce((t, k) => t + (k % N) + 0.5, 0) / kareler.length, mz = kareler.reduce((t, k) => t + Math.floor(k / N) + 0.5, 0) / kareler.length;
    // Birden çok dolu alan varsa meydanın ortasına en yakını
    const uz = (k: number) => Math.hypot((k % N) + K / 2 - mx, Math.floor(k / N) + K / 2 - mz);
    const m = dolu.length ? dolu.reduce((a, b) => (uz(b) < uz(a) - 1e-9 ? b : a)) : -1;
    const alan = m >= 0;
    out.push({ kareler, alan, simge, yol, orta: alan ? [(m % N) + K / 2, Math.floor(m / N) + K / 2] : [mx, mz], puan: +alan + +simge + +yol });
  }
  return out.sort((a, b) => b.puan - a.puan || b.kareler.length - a.kareler.length);
}

/** Tamam olan en büyük kent meydanı (yoksa null). */
export function kentMeydani(w: World): Meydan | null {
  const m = KENT_MEYDANI.acik ? w.meydanlar[0] : undefined;
  return m && m.puan === 3 ? m : null;
}

/** Görev için yer: bağlı bir yola bitişik, düz ve boş 3×3; şehrin ortasına en yakını (yoksa null). Orta kareyi verir. */
export function meydanYeri(w: World): [number, number] | null {
  const N = w.size, K = KENT_MEYDANI.kenar, R = (K - 1) / 2, evler = [...w.buildings.values()].filter((b) => b.zone === 1 && !b.service);
  if (!evler.length) return null;
  const mx = evler.reduce((t, b) => t + b.i, 0) / evler.length, mz = evler.reduce((t, b) => t + b.j, 0) / evler.length;
  let yer: [number, number] | null = null, en = Infinity;
  for (let k = 0; k < N * N; k++) {
    const i = k % N, j = Math.floor(k / N);
    if (!w.surfaceRoad(i, j) || w.roads[k] === OTOYOL.tur || !w.onMainRoad(k)) continue;
    for (const [di, dj] of YON) {
      const ci = i + di * (R + 1), cj = j + dj * (R + 1), d = Math.hypot(ci - mx, cj - mz);
      if (d >= en) continue;
      let uy = true;
      for (let b = -R; b <= R && uy; b++) for (let a = -R; a <= R && uy; a++) uy = w.canDecor(ci + a, cj + b, 'meydan') && !w.decorAt(ci + a, cj + b);
      if (uy) { en = d; yer = [ci, cj]; }
    }
  }
  return yer;
}

export interface DuranKisi { x: number; z: number; yon: number; no: number }
/**
 * Meydanda duracak kişilerin yerleri (yalnızca görüntü; yaya sayısına ve trafiğe girmez). Süslü karede yalnızca
 * köşelere, boş karede ızgaraya; hepsi ortaya bakar. Sıra rastgele ama tohumlu: kalabalık her yere dağılır.
 */
export function duranlar(w: World, m: Meydan, enCok: number): DuranKisi[] {
  const N = w.size, l: DuranKisi[] = [], [ox, oz] = m.orta;
  for (const k of m.kareler) {
    if (w.paths[k] || w.buildingAt(k % N, Math.floor(k / N))) continue;
    const yer = w.decor[k] === CAY ? [[0.04, 0.04], [0.96, 0.96]] : w.decor[k] ? [[0.1, 0.1], [0.9, 0.9]] : [[0.22, 0.25], [0.55, 0.3], [0.85, 0.22], [0.3, 0.7], [0.66, 0.75]];
    yer.forEach(([a, b], n) => {
      const s = k * 8 + n, x = (k % N) + a + (hash2(s, 1, 252) - 0.5) * 0.08, z = Math.floor(k / N) + b + (hash2(s, 2, 252) - 0.5) * 0.08;
      if (Math.hypot(x - ox, z - oz) > 0.35 && Math.hypot(x - ox, z - oz) < 3) l.push({ x, z, yon: Math.atan2(ox - x, oz - z), no: s });
    });
  }
  return l.sort((a, b) => hash2(a.no, 3, 252) - hash2(b.no, 3, 252)).slice(0, enCok);
}

/** 10 Kasım'da o saatte meydanda duran kişi sayısı: birer birer toplanır, törenden sonra dağılırlar. */
export function anmaKisi(saat: number): number {
  const { kisi, gel, git } = KENT_MEYDANI.anma;
  const pay = saat < gel[1] ? (saat - gel[0]) / (gel[1] - gel[0]) : (git[1] - saat) / (git[1] - git[0]);
  return Math.round(kisi * Math.max(0, Math.min(1, pay)));
}
