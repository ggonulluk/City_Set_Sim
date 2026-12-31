import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { cubuk, yazi } from './kamuModel';
import { cam, kirma } from './okulModel';
import { kisi } from './pazarModel';

/** Fırın, balıkçı ve benzincinin ayrıntılı modelleri (SORULAR 316). Uzakta aynı biçimin sadesi çizilir (`LOD.bina`). Biri false olursa o yapı eski hâline döner. */
export const ESNAF_MODEL = { firin: true };

const METAL = '#9aa3aa', KREM = '#f7efdf', TAHTA = '#b9834f';
/** Çizgili eğik tente: arka kenarı y'de, öne doğru alçalır; ucunda etek. */
const tente = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, c: string, n = 8) => {
  const a = 0.38, s = w / n;
  for (let k = 0; k < n; k++) {
    const X = x - w / 2 + s * (k + 0.5), r = k % 2 ? KREM : c;
    g.add(new THREE.BoxGeometry(s, 0.008, d).translate(0, 0, d / 2).rotateX(a).translate(X, y, z), r);
    g.box(s, 0.026, 0.006, X, y - Math.sin(a) * d - 0.026, z + Math.cos(a) * d, r);
  }
  for (const k of [-1, 1]) cubuk(g, [x + k * (w / 2 - 0.01), y - 0.1, z], [x + k * (w / 2 - 0.01), y - Math.sin(a) * d, z + Math.cos(a) * d], 0.004, METAL, 4);
};
/** Uzaktaki tente: her çizgi tek levha. */
const tenteUzak = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, c: string, n: number) => {
  for (let k = 0; k < n; k++) for (const alt of [0, 1]) g.add(new THREE.PlaneGeometry(w / n, d).rotateX(alt ? Math.PI / 2 : -Math.PI / 2).translate(0, alt ? -0.004 : 0.004, d / 2).rotateX(0.38).translate(x - w / 2 + (w / n) * (k + 0.5), y, z), k % 2 ? KREM : c);
};
const somun = (g: GeoBuilder, x: number, y: number, z: number, L: number, don: number, c = '#d9993f') => g.add(new THREE.OctahedronGeometry(0.5, 1).scale(L, 0.03, 0.036).rotateY(don).translate(x, y, z), c);
const saksi = (g: GeoBuilder, x: number, z: number, c: string) => { g.cylinder(0.034, 0.05, x, 0.02, z, '#b5603c', 7).add(new THREE.IcosahedronGeometry(0.045, 0).translate(x, 0.1, z), '#4f9a3c'); for (const [a, b] of [[0.025, 0.02], [-0.028, 0.012], [0, -0.03]]) g.box(0.014, 0.014, 0.014, x + a, 0.13, z + b, c); };

/** Fırın: taş subasmanlı dükkân, kiremit çatı, yanda tuğla taş fırın ve bacası, odun yığını, ekmek tezgâhı. */
export function firin(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#cfc7b6'), D = '#f0d3a0', T = '#b9603f', TK = '#9c4c30', C = '#c4543a';
  for (const z of [0.24, 0.36]) g.add(new THREE.PlaneGeometry(0.94, 0.005).rotateX(-Math.PI / 2).translate(0, 0.0212, z), '#b8b09e');
  const cx = -0.1, cz = -0.14, W = 0.7, Z = 0.13;
  g.box(W + 0.02, 0.07, 0.56, cx, 0.02, cz, '#b7ab98').box(W, 0.49, 0.54, cx, 0.09, cz, D).box(W + 0.05, 0.025, 0.59, cx, 0.575, cz, KREM);
  kirma(g, W + 0.09, 0.63, 0.2, cx, 0.6, cz, C);
  // Yandaki tuğla fırın: kemerli ağız, içinde ateş, omuzlu baca
  const fx = 0.36;
  g.box(0.22, 0.34, 0.4, fx, 0.02, -0.2, T);
  g.add(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 10, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(fx, 0.36, -0.2), TK);
  g.box(0.13, 0.62, 0.13, fx, 0.4, -0.27, T).box(0.165, 0.035, 0.165, fx, 1.0, -0.27, TK).box(0.09, 0.03, 0.09, fx, 1.035, -0.27, '#4a3a34');
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) g.panel(0.05, 0.007, fx + s * (k % 2 ? 0.055 : 0.07), 0.07 + k * 0.06, 0.0008, '#d98c6a');
  for (let k = 0; k < 5; k++) g.panel(0.06, 0.007, fx + (k % 2 ? 0.02 : -0.02), 0.56 + k * 0.09, -0.2042, '#d98c6a');
  g.panel(0.125, 0.085, fx, 0.13, 0.0012, '#5a3a2c').add(new THREE.CircleGeometry(0.0625, 10, 0, Math.PI).translate(fx, 0.215, 0.0012), '#5a3a2c');
  g.panel(0.095, 0.075, fx, 0.135, 0.002, '#ff9a3d', 1).add(new THREE.CircleGeometry(0.0475, 10, 0, Math.PI).translate(fx, 0.21, 0.002), '#ffb84d', 1);
  g.box(0.16, 0.016, 0.06, fx, 0.112, 0.03, '#b7ab98'); // ağız taşı
  // Odun yığını
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const X = fx - 0.066 + k * 0.044 + r * 0.022, y = 0.042 + r * 0.038; g.add(new THREE.CylinderGeometry(0.021, 0.021, 0.12, 6).rotateX(Math.PI / 2).translate(X, y, 0.15), '#8a5c38').add(new THREE.CircleGeometry(0.018, 6).translate(X, y, 0.2106), '#e0bd8a'); }
  // Ön yüz: vitrin, kapı, tabela, tente
  cam(g, 0.34, 0.2, -0.24, 0.13, Z + 0.0005, 0, '#8a5232', '#ffd58a', 2);
  g.box(0.36, 0.1, 0.11, -0.24, 0.02, Z + 0.055, TAHTA).box(0.38, 0.012, 0.13, -0.24, 0.12, Z + 0.06, '#8a5232');
  for (let k = 0; k < 7; k++) somun(g, -0.385 + k * 0.048, 0.15, Z + 0.055, 0.095, Math.PI / 2 + (k % 3 - 1) * 0.12, k % 3 ? '#d9993f' : '#c27f2f');
  for (let k = 0; k < 4; k++) somun(g, -0.34 + k * 0.065, 0.175, Z + 0.05, 0.09, Math.PI / 2 - 0.2, '#e3ab55');
  g.panel(0.17, 0.3, 0.09, 0.02, Z + 0.001, '#8a5232'); cam(g, 0.11, 0.2, 0.09, 0.09, Z + 0.001, 0, null, '#ffd58a'); g.box(0.2, 0.018, 0.06, 0.09, 0.02, Z + 0.03, '#b7ab98').box(0.008, 0.03, 0.008, 0.155, 0.15, Z + 0.006, '#e8c15a');
  tente(g, 0.66, 0.17, cx, 0.42, Z, '#c8452f', 10);
  g.box(0.44, 0.105, 0.014, cx, 0.448, Z + 0.006, '#7a3d22'); yazi(g, 'FıRıN', cx, 0.462, Z + 0.0135, 0.0155, '#ffe7b0');
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) g.add(new THREE.OctahedronGeometry(0.5, 0).scale(0.03, 0.013, 0.008).rotateZ(s * 0.6).translate(cx + s * 0.18, 0.474 + k * 0.022, Z + 0.014), '#f2c230'); // başak
  // Yan ve arka pencereler
  cam(g, 0.16, 0.17, -0.4505, 0.26, -0.04, 3); cam(g, 0.16, 0.17, -0.4505, 0.26, -0.27, 3); cam(g, 0.18, 0.15, -0.25, 0.27, -0.4105, 2); cam(g, 0.18, 0.15, 0.05, 0.27, -0.4105, 2);
  // Un çuvalları, simit sehpası, saksı, fırıncı
  for (const [x, z, y] of [[-0.42, 0.36, 0], [-0.345, 0.39, 0], [-0.385, 0.37, 0.07]]) g.add(new THREE.OctahedronGeometry(0.5, 1).scale(0.085, 0.09, 0.07).translate(x, 0.06 + y, z), y ? '#fbf6ea' : '#efe4cc');
  const sx = 0.36, sz = 0.37; g.box(0.16, 0.012, 0.11, sx, 0.13, sz, '#e8412c'); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.01, 0.11, 0.01, sx + a * 0.065, 0.02, sz + b * 0.04, METAL);
  for (let k = 0; k < 5; k++) g.add(new THREE.TorusGeometry(0.02, 0.0075, 4, 8).rotateX(Math.PI / 2).translate(sx - 0.05 + (k % 3) * 0.05, 0.15 + Math.floor(k / 3) * 0.012, sz + (k < 3 ? 0.022 : -0.02)), '#b8702c');
  saksi(g, 0.225, 0.2, '#ff7fa0');
  kisi(g, 0.12, 0.33, '#ffffff', null, 0.2, true); g.cylinder(0.022, 0.022, 0.12, 0.198, 0.33, '#ffffff', 8).cylinder(0.029, 0.022, 0.12, 0.218, 0.33, '#ffffff', 8);
  return g.build();
}

/** Fırının uzak hâli: aynı gövde, çatı, taş fırın, baca, tente ve tezgâh. */
export function firinUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#cfc7b6'), cx = -0.1, cz = -0.14, Z = 0.13, fx = 0.36, T = '#b9603f', TK = '#9c4c30';
  g.box(0.72, 0.07, 0.56, cx, 0.02, cz, '#b7ab98').box(0.7, 0.49, 0.54, cx, 0.09, cz, '#f0d3a0').box(0.75, 0.025, 0.59, cx, 0.575, cz, KREM); kirma(g, 0.79, 0.63, 0.2, cx, 0.6, cz, '#c4543a');
  g.box(0.22, 0.34, 0.4, fx, 0.02, -0.2, T).add(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 6, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(fx, 0.36, -0.2), TK);
  g.box(0.13, 0.62, 0.13, fx, 0.4, -0.27, T).box(0.165, 0.035, 0.165, fx, 1.0, -0.27, TK).box(0.09, 0.03, 0.09, fx, 1.035, -0.27, '#4a3a34').panel(0.12, 0.12, fx, 0.13, 0.0015, '#5a3a2c').panel(0.09, 0.1, fx, 0.135, 0.003, '#ff9a3d', 1);
  g.box(0.17, 0.11, 0.12, fx, 0.02, 0.15, '#8a5c38').box(0.36, 0.11, 0.11, -0.24, 0.02, Z + 0.055, TAHTA).box(0.33, 0.035, 0.08, -0.24, 0.13, Z + 0.055, '#d9993f');
  cam(g, 0.34, 0.2, -0.24, 0.13, Z + 0.0005, 0, null, '#ffd58a'); g.panel(0.17, 0.3, 0.09, 0.02, Z + 0.001, '#8a5232');
  tenteUzak(g, 0.66, 0.17, cx, 0.42, Z, '#c8452f', 10); g.box(0.44, 0.105, 0.014, cx, 0.448, Z + 0.006, '#7a3d22').panel(0.3, 0.06, cx, 0.47, Z + 0.0145, '#ffe7b0');
  cam(g, 0.16, 0.17, -0.4505, 0.26, -0.04, 3, null); cam(g, 0.16, 0.17, -0.4505, 0.26, -0.27, 3, null); cam(g, 0.18, 0.15, -0.25, 0.27, -0.4105, 2, null); cam(g, 0.18, 0.15, 0.05, 0.27, -0.4105, 2, null);
  g.box(0.14, 0.12, 0.1, -0.385, 0.02, 0.37, '#efe4cc').box(0.16, 0.02, 0.11, 0.36, 0.125, 0.37, '#e8412c').box(0.02, 0.11, 0.02, 0.36, 0.02, 0.37, METAL).box(0.05, 0.19, 0.035, 0.12, 0.02, 0.33, '#ffffff');
  return g.build();
}
