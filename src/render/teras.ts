import * as THREE from 'three';
import { SUS_SIRASI, TERAS } from '../data/suslar';
import { cornerHeight, heightAt, Tile, type Terrain } from '../sim/terrain';
import type { World } from '../sim/world';
import { SUS_YON } from './kediEvi';

/**
 * Taş teras (SORULAR 278): yamaç, yüksekliği sabit basamaklara çevrilir; duvarlar eş yükselti eğrisini izler.
 * Yalnızca görüntü: arazinin kendisi değişmez. Kare iki düz üçgen olduğu için eğri her üçgende tek doğru parçasıdır.
 */
export const TERAS_NO = SUS_SIRASI.indexOf('teras') + 1;
/** `tas` özniteliğinin üçüncü sayısı: taş duvar (x: duvar boyunca yer, y: yükseklik) ve çim. */
export const TERAS_KOD = { duvar: 1024, cim: 2048 };

type P = [number, number, number];
type Yaz = (p: P[], renk: THREE.Color, tas: (p: P) => P) => void;
const CIM = ['#86b84f', '#7fb14a'].map((c) => new THREE.Color(c)), COL = ['#e3c98c', '#dcc083'].map((c) => new THREE.Color(c));
const DUVAR = new THREE.Color('#a49b88'), KAPAK = new THREE.Color('#cdc4b0'), KAPAK_YAN = new THREE.Color('#b8ae99');
const DUZ = (): P => [0, 0, -1];

/** Basamakların başladığı yer: suyun hemen üstü. */
const kiyi = (t: Terrain) => t.waterLevel + 0.03;
/** Bu yükseklikteki yerin basamak üstü (bütün şehirde aynı basamaklar, komşu kareler birleşir). */
const ustu = (h: number): number => (Math.floor(h / TERAS.basamak + 1e-6) + 1) * TERAS.basamak;

/** Teras karesinde basamağın üstü; teras değilse ya da suyun altındaysa null. */
export function terasUst(w: World, x: number, z: number): number | null {
  const i = Math.floor(x), j = Math.floor(z);
  if (!w.inBounds(i, j) || w.ground[w.idx(i, j)] !== TERAS_NO) return null;
  const h = heightAt(w.terrain, x, z);
  return h < kiyi(w.terrain) ? null : ustu(h);
}

/** Dokunma: araziye (`uz` uzaklığında) değen ışın daha önce bir teras basamağına çarpıyorsa çarptığı yer. */
export function terasIsabet(w: World, o: P, d: P, uz: number): { x: number; z: number } | null {
  if (d[1] > -0.05) return null;
  const pay = TERAS.basamak / -d[1], n = 24;
  for (let a = n; a > 0; a--) {
    const s = uz - pay * a / n, x = o[0] + d[0] * s, z = o[2] + d[2] * s;
    if (o[1] + d[1] * s <= (terasUst(w, x, z) ?? -Infinity)) return { x, z };
  }
  return null;
}

/** Terastaki süsün yeri: istenen noktaya en yakın, duvara değmeyen ve dolu olmayan yer. Bulunmazsa istenen nokta. */
export function terasYer(w: World, x: number, z: number, dolu: [number, number][] = [], r = 0.15): [number, number] {
  const i = Math.floor(x), j = Math.floor(z);
  const y0 = terasUst(w, x, z);
  if (y0 === null && w.ground[w.idx(i, j)] !== TERAS_NO) return [x, z];
  let en: [number, number] = [x, z], eu = Infinity;
  for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) {
    const px = i + 0.14 + a * 0.09, pz = j + 0.14 + b * 0.09, u = Math.hypot(px - x, pz - z);
    if (u >= eu || dolu.some(([dx, dz]) => Math.hypot(dx - px, dz - pz) < 0.24)) continue;
    const y = terasUst(w, px, pz);
    if (y === null) continue;
    let acik = true;
    for (let s = 0; s < 8 && acik; s++) {
      const h = heightAt(w.terrain, px + Math.cos(s * Math.PI / 4) * r, pz + Math.sin(s * Math.PI / 4) * r);
      acik = h >= kiyi(w.terrain) && ustu(h) === y;
    }
    if (acik) { en = [px, pz]; eu = u; }
  }
  return en;
}

/** Bir teras karesini çiz. */
export function terasCiz(w: World, i: number, j: number, yaz: Yaz): void {
  const t = w.terrain, B = TERAS.basamak, SU = kiyi(t), N = t.size;
  const V = (a: number, b: number): P => [i + a, cornerHeight(t, i + a, j + b), j + b];
  const renk = (t.tiles[j * N + i] === Tile.Desert ? COL : CIM)[(i * 7 + j * 3) & 1];

  /** Duvar ve kapak taşı. (gx, gz): yokuş yukarı; ön yüz aşağı bakar. */
  const duvar = (a: P, b: P, ya: number, yb: number, ust: number, gx: number, gz: number) => {
    const uz = Math.hypot(b[0] - a[0], b[2] - a[2]), g = Math.hypot(gx, gz) || 1;
    if (uz < 1e-4 || ust - Math.min(ya, yb) < 0.02) return;
    gx /= g; gz /= g;
    // Ön yüz: (b − a) × yukarı, yokuş aşağı baksın
    if ((b[0] - a[0]) * gz - (b[2] - a[2]) * gx < 0) { [a, b] = [b, a]; [ya, yb] = [yb, ya]; }
    const dx = (b[0] - a[0]) / uz, dz = (b[2] - a[2]) / uz, yer = (p: P): P => [p[0] * dx + p[2] * dz, p[1], TERAS_KOD.duvar];
    yaz([[a[0], ya, a[2]], [a[0], ust, a[2]], [b[0], ust, b[2]], [b[0], yb, b[2]]], DUVAR, yer);
    const y = ust + 0.03, on = (p: P, y: number): P => [p[0] - gx * 0.02, y, p[2] - gz * 0.02], ar = (p: P, y: number): P => [p[0] + gx * 0.075, y, p[2] + gz * 0.075];
    yaz([on(a, y), ar(a, y), ar(b, y), on(b, y)], KAPAK, DUZ);
    yaz([on(a, ust - 0.02), on(a, y), on(b, y), on(b, ust - 0.02)], KAPAK_YAN, DUZ);
    yaz([ar(b, ust - 0.01), ar(b, y), ar(a, y), ar(a, ust - 0.01)], KAPAK_YAN, DUZ);
  };
  const ara = (p: P, q: P, L: number): P => { const u = (L - p[1]) / (q[1] - p[1]); return [p[0] + (q[0] - p[0]) * u, L, p[2] + (q[2] - p[2]) * u]; };
  const kes = (l: P[], L: number, ustte: boolean): P[] => {
    const o: P[] = [], ic = (p: P) => (ustte ? p[1] >= L : p[1] < L);
    l.forEach((p, n) => { const q = l[(n + 1) % l.length]; if (ic(p)) o.push(p); if (ic(p) !== ic(q)) o.push(ara(p, q, L)); });
    return o;
  };

  const p00 = V(0, 0), p10 = V(1, 0), p01 = V(0, 1), p11 = V(1, 1);
  for (const uc of (i + j) & 1 ? [[p00, p01, p11], [p00, p11, p10]] : [[p00, p01, p10], [p10, p01, p11]]) {
    const lo = Math.min(...uc.map((p) => p[1])), hi = Math.max(...uc.map((p) => p[1]));
    if (hi <= SU) continue;
    // Düzlemin eğimi (yokuş yukarı)
    const [a, b, c] = uc, ux = b[0] - a[0], uz = b[2] - a[2], uy = b[1] - a[1], vx = c[0] - a[0], vz = c[2] - a[2], vy = c[1] - a[1], D = ux * vz - uz * vx;
    const gx = (uy * vz - uz * vy) / D, gz = (ux * vy - uy * vx) / D;
    for (let L = Math.max(SU, ustu(lo) - B); L < hi; L = ustu(L)) {
      const ust = ustu(L), l = kes(kes(uc, L, true), ust, false);
      if (l.length < 3) continue;
      yaz(l.map((p) => [p[0], ust, p[2]] as P), renk, (p) => [p[0] - i, p[2] - j, TERAS_KOD.cim]);
      if (lo >= L) continue;
      const cizgi: P[] = [];
      uc.forEach((p, n) => { const q = uc[(n + 1) % 3]; if ((p[1] >= L) !== (q[1] >= L)) cizgi.push(ara(p, q, L)); });
      const alt = L === SU ? SU - 0.25 : L; // kıyıda duvar suya iner
      if (cizgi.length === 2) duvar(cizgi[0], cizgi[1], alt, alt, ust, gx, gz);
    }
  }
  // Terasın bittiği yan: duvar yere iner
  for (const [di, dj] of SUS_YON) {
    const a = i + di, b = j + dj;
    if (w.inBounds(a, b) && w.ground[w.idx(a, b)] === TERAS_NO) continue;
    let p = V(di > 0 ? 1 : 0, dj > 0 ? 1 : 0), q = V(di ? (di > 0 ? 1 : 0) : 1, dj ? (dj > 0 ? 1 : 0) : 1);
    if (p[1] > q[1]) [p, q] = [q, p];
    if (q[1] <= SU) continue;
    for (let L = Math.max(SU, ustu(p[1]) - B); L === Math.max(SU, ustu(p[1]) - B) || L < q[1]; L = ustu(L)) {
      const ust = ustu(L), x = p[1] < L ? ara(p, q, L) : p, y = q[1] > ust ? ara(p, q, ust) : q;
      duvar(x, y, x[1] - 0.05, y[1] - 0.05, ust, -di, -dj);
    }
  }
}
