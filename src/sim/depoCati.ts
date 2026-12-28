import { SU_YONETIM } from '../data/suYonetim';
import type { World } from './world';

/** Bir deponun çevresindeki çatılar (SORULAR 274, 2. adım). */
export interface DepoCati {
  /** Çatılı karelerin sıra numaraları. */
  catilar: number[];
  /** Bunlardan kaçı başka bir depoyla ortak. */
  ortak: number;
  /** Bu depoya düşen çatı (ortak çatının suyu eşit bölünür). */
  pay: number;
  /** Topladığı su: 0 hiç, 1 tam (`depo.cati.tam` çatı). */
  oran: number;
}

/** (i, j) çevresinde, depoya su verebilecek ev, dükkân ve fabrika kareleri. */
export function yakinCatilar(w: World, i: number, j: number): number[] {
  const C = SU_YONETIM.depo.cati, R = C.yaricap, out: number[] = [];
  for (let y = Math.max(0, j - R); y <= Math.min(w.size - 1, j + R); y++) for (let x = Math.max(0, i - R); x <= Math.min(w.size - 1, i + R); x++) {
    if (Math.hypot(x - i, y - j) > R + 0.01) continue;
    const b = w.buildingAt(x, y);
    if (b && !b.service) out.push(w.idx(x, y));
  }
  return out;
}

/** Şehirdeki depoların kareleri. */
function depolar(w: World): number[] {
  const out: number[] = [];
  for (const b of w.buildings.values()) if (b.service === 'yagmurdeposu') out.push(w.idx(b.i, b.j));
  return out;
}

function hesap(catilar: number[], kac: Map<number, number>): DepoCati {
  let ortak = 0, pay = 0;
  for (const k of catilar) { const n = kac.get(k) ?? 1; if (n > 1) ortak++; pay += 1 / n; }
  return { catilar, ortak, pay, oran: Math.min(1, pay / SU_YONETIM.depo.cati.tam) };
}

/** Her deponun çatı payı. `yeni`: kurulsa ne olurdu diye bakılan kare. */
export function depoCatilari(w: World, yeni = -1): Map<number, DepoCati> {
  const l = depolar(w);
  if (yeni >= 0 && !l.includes(yeni)) l.push(yeni);
  const yakin = l.map((k) => yakinCatilar(w, k % w.size, Math.floor(k / w.size))), kac = new Map<number, number>();
  for (const c of yakin) for (const k of c) kac.set(k, (kac.get(k) ?? 0) + 1);
  return new Map(l.map((k, n) => [k, hesap(yakin[n], kac)]));
}

/** Depoların birlikte topladığı su, tam çalışan depo sayısıyla. `calisan`: arızalı depo sayılmaz. */
export function depoToplama(w: World, calisan = false): number {
  const say = (k: number) => !calisan || !w.events?.broken(k);
  if (!SU_YONETIM.depo.cati.acik) return depolar(w).filter(say).length;
  let t = 0;
  for (const [k, d] of depoCatilari(w)) if (say(k)) t += d.oran;
  return t;
}

/** Yeni depo için yola bitişik, bölgesiz ve çatısı bol yer; eşitse (i, j)'ye yakın olan. */
export function depoYeri(w: World, i: number, j: number): [number, number] | null {
  const N = w.size, kac = new Map<number, number>();
  for (const k of depolar(w)) for (const c of yakinCatilar(w, k % N, Math.floor(k / N))) kac.set(c, (kac.get(c) ?? 1) + 1);
  let en: [number, number] | null = null, puan = -Infinity;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (w.zones[w.idx(x, y)] || !([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).some(([a, b]) => w.inBounds(x + a, y + b) && w.isRoad(x + a, y + b))) continue;
    const p = hesap(yakinCatilar(w, x, y), kac).oran - Math.hypot(x - i, y - j) * 0.002;
    if (p > puan && w.canService(x, y, 'yagmurdeposu')) { puan = p; en = [x, y]; }
  }
  return en;
}
