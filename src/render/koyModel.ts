import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Cami, çiftlik, tarla ve traktörün ayrıntılı modelleri (SORULAR 308, docs/plan-koy-model.md). Yakında bunlar, uzakta
 * eski sade modeller çizilir (`LOD.bina`). Biri false olursa o yapı her yerde eski hâliyle çizilir.
 * gezen: inekler merada gezinip otlar (render/inekView.ts); false ise çiftlik modelinin içinde durur.
 */
export const KOY_MODEL = { cami: true, ciftlik: true, tarla: true, traktor: true, gezen: true };
/** Üçgen bütçesi (test bekçisi): ayrıntılı model, sade karşılığı. */
export const KOY_BUTCE = { yakin: 4500, uzak: 700 };

const BASE = '#9a968d';
const taban = (c: string) => new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, c);
const r01 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const levha = (g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, ry: number, c: string, glow = 0) =>
  g.add(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, y + h / 2, z), c, glow);
/** Kemerli açıklık: levha + yarım daire. */
const kemer = (g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, ry: number, c: string, glow = 0) => {
  levha(g, w, h, x, y, z, ry, c, glow);
  g.add(new THREE.CircleGeometry(w / 2, 8, 0, Math.PI).rotateY(ry).translate(x, y + h, z), c, glow);
};
const kubbe = (g: GeoBuilder, r: number, x: number, y: number, z: number, c: string, seg = 12, sy = 0.85) =>
  g.add(new THREE.SphereGeometry(r, seg, Math.max(3, Math.round(seg / 3)), 0, Math.PI * 2, 0, Math.PI / 2).scale(1, sy, 1).translate(x, y, z), c);
const alem = (g: GeoBuilder, x: number, y: number, z: number, s = 1) => {
  g.cylinder(0.008 * s, 0.09 * s, x, y, z, '#c9a24a', 5);
  g.add(new THREE.SphereGeometry(0.018 * s, 6, 4).translate(x, y + 0.045 * s, z), '#c9a24a');
  g.add(new THREE.TorusGeometry(0.022 * s, 0.006 * s, 4, 10, Math.PI * 1.45).rotateZ(-Math.PI * 0.22 + Math.PI / 2 + Math.PI * 0.77).translate(x, y + 0.11 * s, z), '#c9a24a');
};
const yaprak = (g: GeoBuilder, x: number, z: number, s = 1) => {
  g.cylinder(0.022 * s, 0.16 * s, x, 0, z, '#7a5534', 6);
  g.add(new THREE.IcosahedronGeometry(0.11 * s, 1).translate(x, 0.24 * s, z), '#4f9a3c');
  g.add(new THREE.IcosahedronGeometry(0.075 * s, 0).translate(x + 0.06 * s, 0.19 * s, z + 0.03 * s), '#5fae48');
};
const servi = (g: GeoBuilder, x: number, z: number, s = 1) => {
  g.cylinder(0.018 * s, 0.08 * s, x, 0, z, '#6a4a30', 5);
  g.add(new THREE.ConeGeometry(0.075 * s, 0.5 * s, 8, 2).translate(x, 0.31 * s, z), '#2f6b3c');
};

/** Mahalle camisi: tek kubbe, üç kubbeli son cemaat yeri, minare, şadırvanlı avlu. */
export function cami(): THREE.BufferGeometry {
  const g = taban('#ddd5c2'), T = '#f1ebdd', K = '#ddd2bd', KUR = '#8499a6', CAM = '#ffd98a', Z = -0.3;
  // Avlu döşemesi, yeşil kenar, alçak duvar ve kapı
  for (const s of [-1, 1]) g.box(0.2, 0.012, 0.9, s * 0.8, 0.02, 0.42, '#8dbb6a');
  g.box(0.22, 0.008, 0.5, 0, 0.02, 0.68, '#c9bfa8');
  for (const s of [-1, 1]) g.box(0.72, 0.1, 0.035, s * 0.55, 0.02, 0.92, K).box(0.74, 0.015, 0.05, s * 0.55, 0.12, 0.92, T).box(0.06, 0.2, 0.06, s * 0.17, 0.02, 0.92, K).box(0.075, 0.02, 0.075, s * 0.17, 0.22, 0.92, T);
  // Gövde, silmeler, kubbeyi taşıyan kat
  g.box(1.08, 0.05, 0.98, 0, 0.02, Z, K).box(1.02, 0.5, 0.92, 0, 0.07, Z, T).box(1.08, 0.03, 0.98, 0, 0.57, Z, K);
  g.box(0.86, 0.09, 0.8, 0, 0.6, Z, T);
  // Köşe ağırlık kuleleri
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { g.cylinder(0.06, 0.12, sx * 0.44, 0.6, Z + sz * 0.39, T, 8); kubbe(g, 0.07, sx * 0.44, 0.72, Z + sz * 0.39, KUR, 8, 1); }
  // Kasnak: pencere halkası; kurşun kubbe
  g.cylinder(0.39, 0.13, 0, 0.69, Z, T, 16).cylinder(0.41, 0.02, 0, 0.82, Z, K, 16);
  for (let k = 0; k < 16; k++) { const a = ((k + 0.5) / 16) * Math.PI * 2; levha(g, 0.055, 0.08, Math.sin(a) * 0.388, 0.715, Z + Math.cos(a) * 0.388, a, CAM, 1); }
  kubbe(g, 0.4, 0, 0.84, Z, KUR, 24, 0.86); alem(g, 0, 1.18, Z);
  // Pencereler: altta dikdörtgen, üstte kemerli
  for (const s of [-1, 1]) for (const z of [-0.32, 0, 0.32]) { levha(g, 0.13, 0.17, s * 0.512, 0.13, Z + z, s * Math.PI / 2, K); levha(g, 0.09, 0.13, s * 0.514, 0.15, Z + z, s * Math.PI / 2, CAM, 1); kemer(g, 0.08, 0.08, s * 0.514, 0.39, Z + z, s * Math.PI / 2, CAM, 1); }
  for (const x of [-0.34, 0, 0.34]) { levha(g, 0.09, 0.13, x, 0.15, Z - 0.464, Math.PI, CAM, 1); kemer(g, 0.08, 0.08, x, 0.39, Z - 0.464, Math.PI, CAM, 1); }
  // Son cemaat yeri: dört sütun, kemer hattı, üç küçük kubbe
  const P = Z + 0.46;
  g.box(1.02, 0.03, 0.26, 0, 0.02, P + 0.13, K).box(1.04, 0.06, 0.28, 0, 0.38, P + 0.13, T).box(1.07, 0.02, 0.3, 0, 0.44, P + 0.13, K);
  for (const x of [-0.48, -0.16, 0.16, 0.48]) g.cylinder(0.022, 0.29, x, 0.05, P + 0.23, '#cfc6b4', 8).box(0.065, 0.04, 0.065, x, 0.34, P + 0.23, T);
  for (const x of [-0.32, 0, 0.32]) { kubbe(g, 0.125, x, 0.46, P + 0.13, KUR, 12, 0.8); g.add(new THREE.SphereGeometry(0.012, 5, 3).translate(x, 0.568, P + 0.13), '#c9a24a'); }
  // Taç kapı
  levha(g, 0.24, 0.3, 0, 0.05, P + 0.003, 0, K); kemer(g, 0.17, 0.18, 0, 0.05, P + 0.006, 0, '#6b4a2f'); levha(g, 0.008, 0.2, 0, 0.05, P + 0.009, 0, '#3f2a1a');
  for (const x of [-0.32, 0.32]) levha(g, 0.1, 0.15, x, 0.13, P + 0.004, 0, CAM, 1);
  // Minare
  const mx = 0.66, mz = 0.06;
  g.box(0.19, 0.24, 0.19, mx, 0.02, mz, T).box(0.21, 0.02, 0.21, mx, 0.26, mz, K);
  g.add(new THREE.CylinderGeometry(0.062, 0.1, 0.1, 12).translate(mx, 0.33, mz), T);
  g.cylinder(0.058, 1.02, mx, 0.38, mz, T, 12);
  g.add(new THREE.CylinderGeometry(0.1, 0.06, 0.06, 12).translate(mx, 1.34, mz), K);
  g.cylinder(0.105, 0.05, mx, 1.37, mz, T, 12).cylinder(0.11, 0.012, mx, 1.42, mz, K, 12);
  levha(g, 0.04, 0.09, mx, 1.42, mz + 0.053, 0, '#6b4a2f');
  g.cylinder(0.048, 0.22, mx, 1.42, mz, T, 12).cylinder(0.056, 0.02, mx, 1.64, mz, K, 12);
  g.add(new THREE.ConeGeometry(0.066, 0.3, 12).translate(mx, 1.81, mz), KUR); alem(g, mx, 1.95, mz, 0.8);
  // Şadırvan
  const sx = -0.42, sz = 0.6;
  g.cylinder(0.17, 0.02, sx, 0.02, sz, K, 8).cylinder(0.085, 0.09, sx, 0.04, sz, T, 8).cylinder(0.07, 0.008, sx, 0.126, sz, '#6fb7d6', 8);
  for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * Math.PI * 2; g.cylinder(0.009, 0.2, sx + Math.sin(a) * 0.145, 0.04, sz + Math.cos(a) * 0.145, T, 5); }
  g.add(new THREE.ConeGeometry(0.2, 0.11, 8).rotateY(Math.PI / 8).translate(sx, 0.295, sz), KUR); alem(g, sx, 0.345, sz, 0.5);
  servi(g, 0.82, 0.62); servi(g, 0.82, 0.36, 0.85); yaprak(g, -0.8, 0.76); yaprak(g, -0.8, 0.3, 0.85); yaprak(g, 0.5, 0.74, 0.8);
  return g.build();
}

/** Kırık çatılı ahır (gambrel); mahya z yönünde. */
function ahir(g: GeoBuilder, w: number, h: number, d: number, x: number, z: number, cati: number, kir: string, catiR: string): void {
  const y = 0.02, a = w / 2, sh = new THREE.Shape();
  sh.moveTo(-a, 0); sh.lineTo(a, 0); sh.lineTo(a, h); sh.lineTo(a * 0.62, h + cati * 0.68); sh.lineTo(0, h + cati); sh.lineTo(-a * 0.62, h + cati * 0.68); sh.lineTo(-a, h); sh.closePath();
  g.add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(x, y, z - d / 2), kir);
  const pay = (x0: number, y0: number, x1: number, y1: number) => { // çatı levhası: iki nokta arası kalın dilim
    const L = Math.hypot(x1 - x0, y1 - y0), an = Math.atan2(y1 - y0, x1 - x0);
    g.add(new THREE.BoxGeometry(L + 0.02, 0.022, d + 0.08).rotateZ(an).translate(x + (x0 + x1) / 2, y + (y0 + y1) / 2 + 0.01, z), catiR);
  };
  for (const s of [-1, 1]) { pay(s * (a + 0.03), h - 0.035, s * a * 0.62, h + cati * 0.68); pay(s * a * 0.62, h + cati * 0.68, 0, h + cati); }
  const F = z + d / 2;
  for (const s of [-1, 1]) g.box(0.025, h, 0.012, x + s * (a - 0.012), y, F, '#f4f1ea');
  // Çift kanat kapı: beyaz çerçeve, X
  const kw = w * 0.4, kh = h * 0.8;
  levha(g, kw + 0.04, kh + 0.03, x, y, F + 0.003, 0, '#f4f1ea');
  for (const s of [-1, 1]) {
    levha(g, kw / 2 - 0.012, kh, x + s * kw / 4, y, F + 0.006, 0, '#8f2f24');
    for (const e of [-1, 1]) { const an = Math.atan2(kh, kw / 2) * e; g.add(new THREE.PlaneGeometry(Math.hypot(kh, kw / 2) * 0.94, 0.014).rotateZ(an).translate(x + s * kw / 4, y + kh / 2, F + 0.009), '#f4f1ea'); }
  }
  levha(g, 0.15, 0.13, x, y + h + cati * 0.2, F + 0.003, 0, '#f4f1ea'); levha(g, 0.12, 0.1, x, y + h + cati * 0.2 + 0.015, F + 0.006, 0, '#4a3222');
  // Yan pencereler ve tahta çizgileri
  for (const s of [-1, 1]) {
    for (let k = 1; k < 9; k++) levha(g, 0.006, h, x + s * (a + 0.002), y, z - d / 2 + (d * k) / 9, s * Math.PI / 2, '#a53226');
    for (const dz of [-0.28, 0.02, 0.3]) { levha(g, 0.1, 0.1, x + s * (a + 0.004), y + h * 0.45, z + dz * d, s * Math.PI / 2, '#f4f1ea'); levha(g, 0.075, 0.075, x + s * (a + 0.007), y + h * 0.45 + 0.0125, z + dz * d, s * Math.PI / 2, '#ffd98a', 1); }
  }
}
/** Direkli çit: iki sıra tahta. */
const cit = (g: GeoBuilder, x0: number, z0: number, x1: number, z1: number, ara = 0.2) => {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / ara)), a = Math.atan2(x1 - x0, z1 - z0);
  for (let k = 0; k <= n; k++) g.box(0.022, 0.12, 0.022, x0 + ((x1 - x0) * k) / n, 0.02, z0 + ((z1 - z0) * k) / n, '#efe9da');
  for (const y of [0.055, 0.1]) g.add(new THREE.BoxGeometry(0.012, 0.018, L).rotateY(a).translate((x0 + x1) / 2, 0.02 + y, (z0 + z1) / 2), '#f7f3e8');
};
const balya = (g: GeoBuilder, x: number, z: number, y = 0.02, ry = 0) => {
  g.add(new THREE.CylinderGeometry(0.075, 0.075, 0.13, 14).rotateZ(Math.PI / 2).rotateY(ry).translate(x, y + 0.075, z), '#e2c766');
  for (const s of [-1, 1]) g.add(new THREE.RingGeometry(0.025, 0.04, 10).rotateY(s * Math.PI / 2).translate(s * 0.066, 0, 0).rotateY(ry).translate(x, y + 0.075, z), '#c4a545');
};
/** Sade yuvarlak inek (+x ileri); şehirdekinin (1.952) altıda biri. ot: başı otta. */
export function inek(x: number, z: number, a: number, s = 0.8, ot = false): THREE.BufferGeometry {
  const g = new GeoBuilder(), B = '#f6f3ee', L = 0.07;
  const k = (r: number, sx: number, sy: number, sz: number, px: number, py: number, pz: number, c: string, n = 8, m = 5) => g.add(new THREE.SphereGeometry(r, n, m).scale(sx, sy, sz).translate(px, py, pz), c);
  k(0.06, 1.85, 0.98, 0.98, 0, L + 0.042, 0, B, 9, 6); k(0.05, 1, 1, 1.02, -0.055, L + 0.045, 0, B, 7, 4); 
  const bx = ot ? 0.155 : 0.14, by = ot ? L - 0.005 : L + 0.085;
  g.add(new THREE.CylinderGeometry(0.026, 0.038, 0.08, 7, 1, true).rotateZ(ot ? -2.0 : -0.9).translate((0.085 + bx) / 2, (L + 0.05 + by) / 2, 0), B);
  k(0.035, 1.15, 0.95, 0.9, bx, by, 0, B, 7, 5); k(0.024, 1, 0.85, 1.15, bx + 0.035, by - 0.012, 0, '#f2b0b0', 7, 4);
  for (const q of [-1, 1]) {
    g.add(new THREE.ConeGeometry(0.006, 0.026, 4).rotateX(q * 0.6).translate(bx - 0.008, by + 0.04, q * 0.02), '#e0d3b4');
    k(0.012, 0.5, 0.7, 1.5, bx - 0.016, by + 0.018, q * 0.038, '#3a3230', 5, 3);
    g.box(0.007, 0.009, 0.004, bx + 0.018, by + 0.008, q * 0.029, '#222222');
  }
  k(0.03, 1.1, 0.8, 0.3, -0.045, L + 0.055, 0.047, '#3a3230', 6, 3); k(0.026, 1, 0.8, 0.3, 0.035, L + 0.05, -0.05, '#3a3230', 6, 3); k(0.028, 1.2, 0.35, 0.9, 0.02, L + 0.092, 0.01, '#3a3230', 6, 3);
  for (const [lx, lz] of [[0.07, 0.034], [0.07, -0.034], [-0.07, 0.034], [-0.07, -0.034]]) { g.add(new THREE.CylinderGeometry(0.014, 0.01, L + 0.01, 5, 1, true).translate(lx, L / 2 + 0.01, lz), B); }
  k(0.017, 1, 0.7, 1, -0.05, L - 0.012, 0, '#f2b0b0', 6, 3);
  g.add(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 4, 1, true).rotateZ(-0.2).translate(-0.116, L + 0.015, 0), B); k(0.009, 0.8, 1.5, 0.8, -0.124, L - 0.03, 0, '#3a3230', 5, 3);
  return g.build().scale(s, s, s).rotateY(a).translate(x, 0.02, z);
}
/** Meradaki üç inek ve buzağı. */
export const suru = () => [inek(-0.45, 0.5, -0.25), inek(0.05, 0.66, -0.1, 0.8, true), inek(0.5, 0.52, -1.35), inek(-0.2, 0.38, -0.9, 0.5)];
export function ciftlik(): THREE.BufferGeometry {
  const g = taban('#9cc87c');
  g.box(0.5, 0.008, 0.42, -0.42, 0.02, 0.0, '#c9ab7c').box(0.22, 0.008, 0.78, -0.02, 0.019, 0.52, '#c9ab7c'); // toprak yol
  ahir(g, 0.78, 0.36, 0.72, -0.45, -0.5, 0.3, '#c0392b', '#5f5a56');
  g.box(0.1, 0.09, 0.1, -0.45, 0.69, -0.5, '#f4f1ea').roof(0.15, 0.07, 0.15, -0.45, 0.78, -0.5, '#5f5a56'); // havalandırma kulesi
  g.cylinder(0.005, 0.1, -0.45, 0.84, -0.5, '#3a3a3a', 4).box(0.09, 0.012, 0.006, -0.45, 0.92, -0.5, '#3a3a3a');
  // Çift silo: bilezikli
  for (const [x, z, h, r] of [[0.16, -0.68, 0.92, 0.14], [0.46, -0.7, 0.7, 0.12]]) {
    g.cylinder(r, h, x, 0.02, z, '#d3d7d8', 14); for (let k = 1; k < 5; k++) g.add(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.016, 14, 1, true).translate(x, 0.028 + (h * k) / 5, z), '#aeb5b8');
    kubbe(g, r + 0.004, x, 0.02 + h, z, '#8c979e', 14, 0.75); g.box(0.03, h, 0.012, x, 0.02, z + r, '#8c979e');
  }
  // Mera
  g.box(1.72, 0.006, 0.66, 0, 0.02, 0.54, '#8fbf6c');
  cit(g, -0.86, 0.22, 0.86, 0.22); cit(g, -0.86, 0.87, 0.86, 0.87); cit(g, -0.86, 0.22, -0.86, 0.87); cit(g, 0.86, 0.22, 0.86, 0.87);
  for (let k = 0; k < 16; k++) { const x = -0.8 + r01(k) * 1.6, z = 0.28 + r01(k + 50) * 0.54; g.add(new THREE.ConeGeometry(0.014, 0.028, 4).translate(x, 0.04, z), k % 3 ? '#a4d67c' : '#c3e59b'); }
  // Yemlik, yalak, balyalar, el arabası yerine süt güğümleri
  g.box(0.3, 0.05, 0.09, 0.55, 0.03, 0.3, '#8a6a44').box(0.27, 0.02, 0.06, 0.55, 0.07, 0.3, '#e2c766');
  g.box(0.24, 0.06, 0.1, -0.66, 0.02, 0.78, '#9aa3a6').box(0.2, 0.006, 0.07, -0.66, 0.078, 0.78, '#6fb7d6');
  balya(g, 0.1, -0.28, 0.02, 0.4); balya(g, 0.26, -0.24, 0.02, 0.1); balya(g, 0.18, -0.26, 0.145, 0.25);
  for (const x of [-0.12, -0.06]) g.cylinder(0.02, 0.05, x - 0.02, 0.02, -0.02, '#c9d0d3', 8).cylinder(0.012, 0.02, x - 0.02, 0.07, -0.02, '#aab3b7', 8);
  // Küçük sebze bahçesi ve ağaç
  for (let k = 0; k < 3; k++) { g.box(0.36, 0.02, 0.06, 0.68, 0.02, -0.32 + k * 0.11, '#7a5636'); for (let m = 0; m < 5; m++) g.add(new THREE.IcosahedronGeometry(0.022, 0).translate(0.54 + m * 0.07, 0.05, -0.32 + k * 0.11), k % 2 ? '#d9553f' : '#5aa84a'); }
  yaprak(g, 0.78, -0.72, 1.15);
  if (!KOY_MODEL.gezen) for (const x of suru()) g.addBuilt(x);
  return g.build();
}

/** Buğday: dalgalı sıra şeridi (kesiti trapez) ve üstünde seyrek başak öbekleri. */
function bugdaySirasi(g: GeoBuilder, x0: number, x1: number, z: number, no: number): void {
  const n = 12, R = [['#e3bd48', '#d9ae38'], ['#dcb33e', '#e8c656']][no % 2];
  for (let c = 0; c < 2; c++) {
    const p: number[] = [];
    for (let k = c; k < n; k += 2) {
      const a = x0 + ((x1 - x0) * k) / n, b = x0 + ((x1 - x0) * (k + 1)) / n, H = (q: number) => 0.105 + r01(no * 31 + q) * 0.04, h0 = H(k), h1 = H(k + 1), t = 0.045, al = 0.07;
      const D = (P: number[][]) => p.push(...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]);
      D([[a, h0, z + t], [b, h1, z + t], [b, h1, z - t], [a, h0, z - t]]);
      D([[a, 0.02, z + al], [b, 0.02, z + al], [b, h1, z + t], [a, h0, z + t]]);
      D([[b, 0.02, z - al], [a, 0.02, z - al], [a, h0, z - t], [b, h1, z - t]]);
      if (k === 0) D([[a, 0.02, z - al], [a, 0.02, z + al], [a, h0, z + t], [a, h0, z - t]]);
      if (k === n - 1) D([[b, 0.02, z + al], [b, 0.02, z - al], [b, h1, z - t], [b, h1, z + t]]);
    }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); g.add(q, R[c]);
  }
  for (let k = 0; k < 26; k++) {
    const x = x0 + 0.02 + ((x1 - x0 - 0.04) * k) / 25, e = r01(no * 17 + k) - 0.5, y = r01(no * 7 + k * 3) * 0.02;
    g.add(new THREE.OctahedronGeometry(0.017, 0).scale(0.95, 1.35, 0.95).rotateZ(e * 0.7).rotateX(e * 0.9).translate(x, 0.116 + y, z + e * 0.075), k % 3 ? '#f7d777' : '#e6bb4c');
  }
}
export function tarla(): THREE.BufferGeometry {
  const g = taban('#8f6d42');
  g.box(1.24, 0.006, 1.74, 0.3, 0.02, -0.08, '#7d5c36').box(0.46, 0.008, 1.0, -0.64, 0.02, 0.4, '#a98658');
  for (let k = 0; k < 7; k++) bugdaySirasi(g, -0.25, 0.85, -0.8 + k * 0.23, k);
  ahir(g, 0.5, 0.26, 0.56, -0.64, -0.55, 0.2, '#b8452e', '#6e3a2a');
  balya(g, -0.78, 0.0, 0.02, 0.2); balya(g, -0.8, 0.2, 0.02, 1.4); balya(g, -0.76, 0.4, 0.02, 0.1);
  // Korkuluk
  const kx = 0.3, kz = -0.225;
  g.cylinder(0.009, 0.3, kx, 0.02, kz, '#6e4d2c', 5).box(0.24, 0.014, 0.014, kx, 0.235, kz, '#6e4d2c').box(0.09, 0.11, 0.05, kx, 0.16, kz, '#3f73b8');
  for (const s of [-1, 1]) g.box(0.07, 0.035, 0.035, kx + s * 0.075, 0.226, kz, '#3f73b8');
  g.add(new THREE.IcosahedronGeometry(0.036, 1).translate(kx, 0.31, kz), '#ead7a4'); g.cylinder(0.06, 0.008, kx, 0.332, kz, '#b98a3a', 10); g.add(new THREE.ConeGeometry(0.035, 0.05, 8).translate(kx, 0.363, kz), '#b98a3a');
  cit(g, -0.9, 0.9, 0.9, 0.9, 0.225); yaprak(g, -0.84, -0.12, 0.9);
  return g.build();
}

/** Traktör (+z ileri): jantlı tekerlekler, çamurluk, ızgaralı kaput, direkli kabin, far, egzoz. */
export function traktor(): THREE.BufferGeometry {
  const g = new GeoBuilder(), K = '#d2402e', KO = '#a82f22', J = '#f2c230', S = '#2b2b2b';
  const teker = (r: number, en: number, x: number, z: number, dis: number) => { // dis: lastik dişi sayısı
    g.add(new THREE.CylinderGeometry(r, r, en, 16).rotateZ(Math.PI / 2).translate(x, r, z), S);
    g.add(new THREE.CylinderGeometry(r * 0.6, r * 0.6, en + 0.008, 12).rotateZ(Math.PI / 2).translate(x, r, z), J);
    g.add(new THREE.CylinderGeometry(r * 0.2, r * 0.2, en + 0.02, 6).rotateZ(Math.PI / 2).translate(x, r, z), '#8a8f92');
    for (let k = 0; k < dis; k++) { const a = (k / dis) * Math.PI * 2; g.add(new THREE.BoxGeometry(en * 0.95, 0.008, 0.012).translate(0, r + 0.002, 0).rotateX(a).translate(x, r, z), '#3a3a3a'); }
  };
  teker(0.068, 0.045, 0.085, -0.06, 14); teker(0.068, 0.045, -0.085, -0.06, 14); teker(0.038, 0.028, 0.062, 0.105, 0); teker(0.038, 0.028, -0.062, 0.105, 0);
  g.box(0.07, 0.035, 0.22, 0, 0.045, 0.02, '#4a4f52'); // şasi
  g.box(0.085, 0.06, 0.13, 0, 0.075, 0.075, K); g.add(new THREE.CylinderGeometry(0.0425, 0.0425, 0.13, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.5, 1).translate(0, 0.135, 0.075), K);
  g.panel(0.065, 0.05, 0, 0.08, 0.141, S); for (let k = 0; k < 4; k++) g.panel(0.06, 0.004, 0, 0.087 + k * 0.011, 0.143, '#9aa0a3');
  for (const s of [-1, 1]) {
    g.panel(0.016, 0.014, s * 0.024, 0.134, 0.142, '#fff3c4');
    for (let k = 0; k < 3; k++) g.add(new THREE.PlaneGeometry(0.02, 0.006).rotateY(s * Math.PI / 2).translate(s * 0.0435, 0.1 + k * 0.012, 0.07), KO);
    // Çamurluk
    g.add(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2 + Math.PI).translate(s * 0.085, 0.068, -0.06), K);
    g.add(new THREE.CylinderGeometry(0.079, 0.079, 0.05, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2 + Math.PI).scale(-1, 1, 1).translate(s * 0.085, 0.068, -0.06), KO);
  }
  // Kabin: direkler, camlar, tavan
  g.box(0.11, 0.05, 0.1, 0, 0.08, -0.05, KO);
  g.box(0.1, 0.08, 0.09, 0, 0.135, -0.05, '#9fcbe2');
  for (const x of [-0.052, 0.052]) for (const z of [-0.096, -0.004]) g.box(0.009, 0.09, 0.009, x, 0.13, z, S);
  g.box(0.13, 0.014, 0.125, 0, 0.218, -0.05, K).box(0.1, 0.008, 0.095, 0, 0.232, -0.05, '#e8604c');
  g.cylinder(0.007, 0.08, 0.03, 0.15, 0.1, '#3a3a3a', 6).cylinder(0.01, 0.03, 0.03, 0.17, 0.1, '#6a6f72', 6);
  g.box(0.02, 0.012, 0.05, 0, 0.05, -0.135, '#4a4f52'); // çeki demiri
  return g.build();
}
