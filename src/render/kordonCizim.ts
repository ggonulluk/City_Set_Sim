import { KORDON } from '../data/kordon';
import { kordonEgri, KORDON_NO, type KordonDugum, type KordonEgri } from '../sim/kordon';
import { heightAt } from '../sim/terrain';
import type { World } from '../sim/world';

/** Bir karede kaç bölme (kenar bu ızgarada kesilir ama doğrusal aradeğerle yumuşak kalır). */
const BOL = 4;

/** Kordonun şeridi: bir noktanın orta çizgiye uzaklığı ve yüksekliği. */
export class KordonSerit {
  readonly egri: KordonEgri;
  private parca = new Map<number, [KordonDugum, KordonDugum][]>();
  private yakin = new Map<number, [KordonDugum, KordonDugum][]>();

  constructor(private w: World) {
    this.egri = kordonEgri(w);
    const ekle = (k: number, s: [KordonDugum, KordonDugum]) => (this.parca.get(k) ?? this.parca.set(k, []).get(k)!).push(s);
    const bagli = new Set<number>();
    for (const [a, b] of this.egri.kenar) { ekle(a, [this.egri.dugum.get(a)!, this.egri.dugum.get(b)!]); bagli.add(a).add(b); }
    for (const [k, p] of this.egri.dugum) if (!bagli.has(k)) ekle(k, [p, p]);
  }

  get bos(): boolean { return !this.egri.dugum.size; }

  private parcalar(i: number, j: number): [KordonDugum, KordonDugum][] {
    const N = this.w.size, k = j * N + i;
    let l = this.yakin.get(k);
    if (!l) {
      l = [];
      for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (i + a >= 0 && i + a < N && j + b >= 0 && j + b < N) l.push(...(this.parca.get((j + b) * N + i + a) ?? []));
      this.yakin.set(k, l);
    }
    return l;
  }

  /** d: orta çizgiye uzaklık; y: o noktada kordonun üstü (arazi içinden çıkmaz). */
  nokta(x: number, z: number, i = Math.floor(x), j = Math.floor(z)): { d: number; y: number } {
    let d = Infinity, y = 0;
    for (const [p, q] of this.parcalar(i, j)) {
      const dx = q.x - p.x, dz = q.z - p.z, u = dx * dx + dz * dz;
      const s = u ? Math.max(0, Math.min(1, ((x - p.x) * dx + (z - p.z) * dz) / u)) : 0;
      const m = Math.hypot(x - p.x - dx * s, z - p.z - dz * s);
      if (m < d) { d = m; y = p.y + (q.y - p.y) * s; }
    }
    return { d, y: Math.max(y, heightAt(this.w.terrain, x, z) + KORDON.pay) };
  }

  /** Eğri kareden kaydığı için: şeridin üstündeki noktaya en yakın kordon karesi (yoksa -1). Karenin kendi süsü daha yakınsa o seçilir. */
  kare(x: number, z: number): number {
    const w = this.w, N = w.size, i = Math.floor(x), j = Math.floor(z), k = j * N + i;
    if (this.bos || !w.inBounds(i, j) || (w.ground[k] !== KORDON_NO && this.engel(k))) return -1;
    let en = -1, u = KORDON.yari;
    if (w.ground[k] !== KORDON_NO && (w.decor[k] || w.setler[k])) u = Math.min(u, Math.hypot(x - i - 0.5, z - j - 0.5));
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const m = k + b * N + a, p = w.inBounds(i + a, j + b) && w.ground[m] === KORDON_NO ? this.egri.dugum.get(m) : undefined, d = p ? Math.hypot(p.x - x, p.z - z) : Infinity;
      if (d <= u) { u = d; en = m; }
    }
    return en;
  }
  /** Şerit bu kareye taşmaz: orada başka bir şey var. */
  engel(k: number): boolean {
    const w = this.w, N = w.size;
    return !!(w.roads[k] || w.paths[k] || w.rails[k] || w.zones[k] || w.ground[k] || w.ucDurak(k) || w.buildingAt(k % N, Math.floor(k / N)));
  }

  /** Şeridin üstündeyse yüksekliği, değilse -Infinity. */
  ust(x: number, z: number): number {
    if (this.bos) return -Infinity;
    const n = this.nokta(x, z);
    return n.d <= KORDON.yari ? n.y : -Infinity;
  }
}

type V = [x: number, y: number, z: number, d: number];
/** Üçgeni d = s çizgisinde kes: s'den küçük (ic) ya da büyük kalan çokgen. */
function kes(l: V[], s: number, ic: boolean): V[] {
  const out: V[] = [], uy = (v: V) => (ic ? v[3] <= s : v[3] >= s);
  l.forEach((a, n) => {
    const b = l[(n + 1) % l.length];
    if (uy(a)) out.push(a);
    if (uy(a) !== uy(b)) { const t = (s - a[3]) / (b[3] - a[3]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, s]); }
  });
  return out;
}

export type KordonYuz = 'tas' | 'kenar' | 'duvar';
/** Kordonu üçgenlere böl. `yaz` her üçgen için çağrılır: köşeler, kare ve yüzün türü. Döner: üçgen sayısı. */
export function kordonCiz(w: World, s: KordonSerit, yaz: (v: [V, V, V], i: number, j: number, yuz: KordonYuz) => void): number {
  const N = w.size, R = KORDON.yari, kareler = new Set<number>();
  let say = 0;
  for (const k of s.egri.dugum.keys()) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const i = (k % N) + a, j = Math.floor(k / N) + b;
    if (i >= 0 && j >= 0 && i < N && j < N) kareler.add(j * N + i);
  }
  for (const k of kareler) {
    const i = k % N, j = Math.floor(k / N);
    // Şerit komşu kareye biraz taşar; orada başka şey varsa kenarında durur
    if (w.ground[k] !== KORDON_NO && s.engel(k)) continue;
    const V: V[] = [];
    let en = Infinity;
    for (let b = 0; b <= BOL; b++) for (let a = 0; a <= BOL; a++) { const x = i + a / BOL, z = j + b / BOL, n = s.nokta(x, z, i, j); V.push([x, n.y, z, n.d]); en = Math.min(en, n.d); }
    if (en > R) continue;
    const poli = (l: V[], yuz: KordonYuz) => { for (let n = 2; n < l.length; n++) { yaz([l[0], l[n - 1], l[n]], i, j, yuz); say++; } };
    for (let b = 0; b < BOL; b++) for (let a = 0; a < BOL; a++) {
      const o = b * (BOL + 1) + a, p = V[o], q = V[o + 1], r = V[o + BOL + 1], u = V[o + BOL + 2];
      for (const uc of [[p, r, q], [q, r, u]]) {
        if (uc.every((v) => v[3] >= R)) continue;
        const ic = kes(uc, R, true);
        poli(kes(ic, R - KORDON.kenar, true), 'tas');
        poli(kes(ic, R - KORDON.kenar, false), 'kenar');
        // Dış kenar: suya inen duvar (karada toprağın içinde kalır)
        ic.forEach((v, n) => {
          const z = ic[(n + 1) % ic.length];
          if (v[3] !== R || z[3] !== R || uc.includes(v) && uc.includes(z)) return;
          const alt = Math.min(w.terrain.waterLevel - 0.2, v[1], z[1]);
          const A: V = [v[0], alt, v[2], R], B: V = [z[0], alt, z[2], R];
          yaz([v, A, z], i, j, 'duvar'); yaz([z, A, B], i, j, 'duvar'); say += 2;
        });
      }
    }
  }
  return say;
}
