import { KORULUK } from '../data/koruluk';
import { OTOYOL } from '../data/yollar';
import type { World } from './world';

export interface KorulukDurum { agac: number; bina: number; oldu: boolean; /** Yürüyüşe gelinebiliyor: evlere yakın patika ya da yol var. */ yol: boolean }

export interface Koruluk {
  /** Doğa planı numarası → koşulların durumu. */
  durum: Map<number, KorulukDurum>;
  /** Korulukların ağaçlı kareleri (0/1); koruluk yoksa null. */
  agaclar: Uint8Array | null;
  /** Yürüyüş kareleri: içindeki ya da bitişiğindeki patikalar, patika yoksa yollar. */
  yollar: number[];
}

/** Saf: planı, ağaçları ve yolları okur (World sürümlere göre önbelleğe alır). */
export function korulukHesap(w: World): Koruluk {
  const o: Koruluk = { durum: new Map(), agaclar: null, yollar: [] };
  for (const no of w.plan.numaralar) if (w.plan.dogaBolgesi(no)) o.durum.set(no, { agac: 0, bina: 0, oldu: false, yol: false });
  if (!o.durum.size) return o;
  const N = w.size, kare = w.plan.kare;
  for (let k = 0; k < N * N; k++) { const d = o.durum.get(kare[k]); if (d && w.agacVar(k)) d.agac++; }
  // Bölgeye taşan büyük bina da sayılır
  for (const b of w.buildings.values()) {
    if (b.service === 'park') continue;
    const gor = new Set<number>(), n = b.w ?? 1, m = b.d ?? n;
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) if (w.inBounds(b.i + x, b.j + y)) gor.add(kare[w.idx(b.i + x, b.j + y)]);
    for (const no of gor) { const d = o.durum.get(no); if (d) d.bina++; }
  }
  const evler = [...w.buildings.values()].filter((b) => b.zone === 1);
  for (const [no, d] of o.durum) {
    d.oldu = d.agac >= KORULUK.enAz && !d.bina;
    if (!d.oldu) continue;
    o.agaclar ??= new Uint8Array(N * N);
    const patika: number[] = [], yol: number[] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, icinde = kare[k] === no;
      if (icinde && w.agacVar(k)) o.agaclar[k] = 1;
      if (!w.paths[k] && (!w.roads[k] || w.roads[k] === OTOYOL.tur)) continue;
      if (!icinde && !([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([x, y]) => w.inBounds(i + x, j + y) && kare[k + y * N + x] === no)) continue;
      if (evler.some((b) => Math.abs(b.i - i) + Math.abs(b.j - j) <= KORULUK.uzak)) (w.paths[k] ? patika : yol).push(k);
    }
    const l = patika.length ? patika : yol;
    d.yol = l.length > 0;
    o.yollar.push(...l);
  }
  return o;
}
