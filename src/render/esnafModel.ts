import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { cubuk, yazi, yer } from './kamuModel';
import { cam, kirma } from './okulModel';
import { kisi } from './pazarModel';

/** Fırın, balıkçı ve benzincinin ayrıntılı modelleri (SORULAR 316). Uzakta aynı biçimin sadesi çizilir (`LOD.bina`). Biri false olursa o yapı eski hâline döner. */
export const ESNAF_MODEL = { firin: true, balikci: true, benzinci: true };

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

/** Kayık gövdesi: burnu +z; alttan üste genişleyen kabuk. */
function kayik(g: GeoBuilder, L: number, W: number, H: number, x: number, y: number, z: number, c: string, serit: string): void {
  const P: [number, number][] = [[0, 0.5], [0.24, 0.32], [0.42, 0.1], [0.5, -0.15], [0.44, -0.5], [-0.44, -0.5], [-0.5, -0.15], [-0.42, 0.1], [-0.24, 0.32]];
  const halka = (s: number, h: number) => P.map(([a, b]) => [x + a * W * s, y + h + Math.max(0, b) * 0.09 * (h / H), z + b * L * (0.8 + 0.2 * s)] as const);
  const bant = (a: ReturnType<typeof halka>, b: ReturnType<typeof halka>, r: string) => {
    const v: number[] = []; for (let k = 0; k < P.length; k++) { const n = (k + 1) % P.length; v.push(...a[k], ...a[n], ...b[k], ...b[k], ...a[n], ...b[n]); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.computeVertexNormals(); g.add(q, r);
  };
  const A = halka(0.5, 0), B = halka(0.92, H * 0.66), C = halka(1, H), I = halka(0.86, H), T = halka(0.8, H * 0.72);
  bant(A, B, c); bant(B, C, serit); bant(C, I, '#8a5a3a'); bant(I, T, '#d9b98a');
  const v: number[] = []; for (let k = 1; k < P.length - 1; k++) v.push(...T[0], ...T[k + 1], ...T[k]);
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.computeVertexNormals(); const n = q.getAttribute('normal'); if (n.getY(0) < 0) { const w: number[] = []; for (let k = 1; k < P.length - 1; k++) w.push(...T[0], ...T[k], ...T[k + 1]); q.setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); q.computeVertexNormals(); }
  g.add(q, '#c79a66');
}
const balik = (g: GeoBuilder, x: number, y: number, z: number, L: number, don: number, c: string) => {
  const p = new GeoBuilder().add(new THREE.OctahedronGeometry(0.5, 0).scale(L, 0.02, L * 0.36), c); p.add(new THREE.ConeGeometry(L * 0.2, L * 0.3, 3).scale(1, 1, 0.3).rotateX(Math.PI / 2).rotateY(Math.PI / 2).translate(-L * 0.52, 0, 0), c);
  g.addBuilt(p.build().rotateY(don).translate(x, y, z));
};

/** Balıkçı: tahta kulübe ve buzlu tezgâh; sağda kızağa çekilmiş tekne, arkada kuruyan ağlar. Su tarafı arka (−z). */
export function balikci(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#dccf9f'), D = '#4f93bd', DK = '#3f7da3', B = '#f7f8f8';
  yer(g, 0.62, 0.3, -0.16, 0.0212, 0.33, '#c9a878'); for (let k = 0; k < 5; k++) yer(g, 0.005, 0.3, -0.36 + k * 0.1, 0.0218, 0.33, '#a07848'); // tahta döşeme
  // Kulübe: enine tahtalar, beyaz köşeler, kırma çatı
  const cx = -0.18, cz = -0.02, W = 0.54, Z = 0.17;
  g.box(W, 0.4, 0.38, cx, 0.02, cz, D);
  for (let k = 0; k < 5; k++) g.box(W + 0.006, 0.006, 0.386, cx, 0.085 + k * 0.062, cz, DK);
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.022, 0.4, 0.022, cx + a * (W / 2 - 0.004), 0.02, cz + b * 0.186, B);
  g.box(W + 0.04, 0.02, 0.42, cx, 0.42, cz, B); kirma(g, W + 0.09, 0.47, 0.17, cx, 0.44, cz, '#6d7f8c');
  // Ön yüz: tezgâh penceresi, kapı, tabela, tente
  g.panel(0.3, 0.17, -0.27, 0.13, Z + 0.004, '#2f4a5e').panel(0.26, 0.13, -0.27, 0.15, Z + 0.0045, '#ffd58a', 1);
  g.panel(0.125, 0.27, 0.0, 0.02, Z + 0.004, B).panel(0.1, 0.25, 0.0, 0.02, Z + 0.0045, '#2f6f95').box(0.007, 0.02, 0.007, 0.035, 0.13, Z + 0.007, '#e8c15a');
  tente(g, 0.36, 0.15, -0.27, 0.315, Z, '#2f7fb8', 8);
  g.box(0.34, 0.085, 0.034, cx, 0.32, Z + 0.021, B); yazi(g, 'BALıK', cx - 0.03, 0.33, Z + 0.0385, 0.0125, '#1f5f8c'); balik(g, cx + 0.128, 0.362, Z + 0.041, 0.06, 0, '#e8823a');
  // Tezgâh: eğik buz yatağı, balıklar, fiyat etiketleri
  g.box(0.36, 0.1, 0.09, -0.27, 0.02, 0.255, B).box(0.362, 0.018, 0.092, -0.27, 0.06, 0.255, '#2f7fb8');
  g.add(new THREE.BoxGeometry(0.36, 0.014, 0.11).rotateX(0.35).translate(-0.27, 0.135, 0.255), '#e6f4fb');
  for (let k = 0; k < 8; k++) balik(g, -0.415 + k * 0.042, 0.152 - (k % 2) * 0.018, 0.235 + (k % 2) * 0.05, 0.062, Math.PI / 2 + 0.15, ['#9fb4c2', '#e0785a', '#7f9bb0', '#c4ced6'][k % 4]);
  // Kızakta tekne: burnu karada, kıçı suya bakar
  const tx = 0.3;
  for (const s of [-1, 1]) g.box(0.022, 0.025, 0.9, tx + s * 0.06, 0.02, -0.01, '#8a6a44'); for (let k = 0; k < 6; k++) g.box(0.2, 0.014, 0.03, tx, 0.018, -0.4 + k * 0.155, '#a07848');
  kayik(g, 0.66, 0.25, 0.13, tx, 0.05, -0.08, '#f7f8f8', '#d8412f');
  g.box(0.12, 0.1, 0.13, tx, 0.15, -0.16, B).box(0.15, 0.012, 0.17, tx, 0.25, -0.155, '#2f7fb8').panel(0.095, 0.045, tx, 0.19, -0.0945, '#2f4a5e');
  for (const s of [1, 3]) cam(g, 0.09, 0.045, tx + (s === 1 ? 0.0605 : -0.0605), 0.19, -0.16, s, null, '#2f4a5e');
  cubuk(g, [tx, 0.26, -0.2], [tx, 0.5, -0.2], 0.005, '#8a5a3a'); cubuk(g, [tx, 0.48, -0.2], [tx, 0.2, 0.2], 0.0022, '#6b6f74', 3); g.box(0.022, 0.022, 0.022, tx, 0.5, -0.2, '#ffe08a');
  g.box(0.045, 0.06, 0.04, tx, 0.14, -0.425, '#3a3f45').cylinder(0.05, 0.03, tx, 0.145, 0.06, '#3f9a7a', 8); // motor, toplanmış ağ
  for (const [a, z] of [[-1, 0.02], [1, -0.08], [-1, -0.25], [1, -0.3]]) g.add(new THREE.OctahedronGeometry(0.02, 0).translate(tx + a * 0.13, 0.13, z), '#f28a2a'); // usturmaçalar
  // Kuruyan ağ: iki direk, ip, ağ gözleri, mantar şamandıralar
  const nz = -0.4;
  for (const x of [-0.42, 0.02]) g.cylinder(0.01, 0.3, x, 0.02, nz, '#7a5534', 5); cubuk(g, [-0.42, 0.31, nz], [0.02, 0.31, nz], 0.004, '#7a5534', 4);
  for (let k = 0; k <= 9; k++) cubuk(g, [-0.41 + k * 0.047, 0.31, nz], [-0.4 + k * 0.045, 0.08, nz + 0.03], 0.002, '#3f8a72', 3); for (let k = 1; k < 5; k++) cubuk(g, [-0.415, 0.31 - k * 0.05, nz + k * 0.007], [0.015, 0.31 - k * 0.05, nz + k * 0.007], 0.002, '#3f8a72', 3);
  for (let k = 0; k < 5; k++) g.add(new THREE.OctahedronGeometry(0.014, 0).translate(-0.38 + k * 0.09, 0.08, nz + 0.032), '#f28a2a');
  // Can simidi, kasalar, kova, martı, balıkçı, kedi
  g.add(new THREE.TorusGeometry(0.036, 0.012, 5, 12).translate(0.066, 0.24, Z + 0.004).scale(1, 1, 1), '#f2f2ee');
  for (const [x, z, y, r] of [[0.13, 0.36, 0, 0.2], [0.14, 0.355, 0.05, -0.1]]) { const p = new GeoBuilder().box(0.11, 0.045, 0.08, 0, 0, 0, y ? '#3f9fd0' : '#e8823a'); if (y) { p.box(0.095, 0.004, 0.065, 0, 0.045, 0, '#e6f4fb'); balik(p, 0, 0.056, 0.012, 0.07, 0.2, '#9fb4c2'); balik(p, 0.004, 0.056, -0.015, 0.07, -0.15, '#e0785a'); } g.addBuilt(p.build().rotateY(r).translate(x, 0.02 + y, z)); }
  g.box(0.04, 0.03, 0.022, cx + 0.05, 0.605, cz, B).box(0.02, 0.02, 0.02, cx + 0.072, 0.628, cz, B).box(0.014, 0.006, 0.008, cx + 0.088, 0.633, cz, '#f2a01f').box(0.034, 0.012, 0.026, cx + 0.04, 0.622, cz, '#9aa7b0');
  kisi(g, -0.13, 0.37, '#f2c230', '#f2c230', -0.35, false);
  g.box(0.026, 0.026, 0.05, -0.36, 0.034, 0.41, '#e39a4a').box(0.024, 0.024, 0.024, -0.36, 0.056, 0.383, '#e39a4a').box(0.007, 0.01, 0.006, -0.368, 0.08, 0.383, '#c97f35').box(0.007, 0.01, 0.006, -0.352, 0.08, 0.383, '#c97f35').box(0.008, 0.045, 0.008, -0.36, 0.05, 0.437, '#c97f35');
  for (const a of [-0.008, 0.008]) for (const b of [-0.018, 0.018]) g.box(0.007, 0.016, 0.007, -0.36 + a, 0.02, 0.41 + b, '#fbf3e0');
  return g.build();
}

/** Balıkçının uzak hâli: aynı kulübe, tezgâh, kızakta tekne ve ağ direkleri. */
export function balikciUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#dccf9f'), cx = -0.18, cz = -0.02, Z = 0.17, B = '#f7f8f8', tx = 0.3;
  yer(g, 0.62, 0.3, -0.16, 0.0212, 0.33, '#c9a878');
  g.box(0.54, 0.4, 0.38, cx, 0.02, cz, '#4f93bd').box(0.58, 0.02, 0.42, cx, 0.42, cz, B); kirma(g, 0.63, 0.47, 0.17, cx, 0.44, cz, '#6d7f8c');
  g.panel(0.3, 0.17, -0.27, 0.13, Z + 0.004, '#2f4a5e').panel(0.26, 0.13, -0.27, 0.15, Z + 0.006, '#ffd58a', 1).panel(0.125, 0.27, 0.0, 0.02, Z + 0.004, '#2f6f95');
  tenteUzak(g, 0.36, 0.15, -0.27, 0.315, Z, '#2f7fb8', 8); g.box(0.34, 0.085, 0.034, cx, 0.32, Z + 0.021, B).panel(0.22, 0.05, cx - 0.03, 0.338, Z + 0.04, '#1f5f8c');
  g.box(0.36, 0.1, 0.09, -0.27, 0.02, 0.255, B).add(new THREE.BoxGeometry(0.36, 0.014, 0.11).rotateX(0.35).translate(-0.27, 0.135, 0.255), '#c9dbe5');
  for (const s of [-1, 1]) g.box(0.022, 0.025, 0.9, tx + s * 0.06, 0.02, -0.01, '#8a6a44');
  kayik(g, 0.66, 0.25, 0.13, tx, 0.05, -0.08, B, '#d8412f'); g.box(0.12, 0.1, 0.13, tx, 0.15, -0.16, B).box(0.15, 0.012, 0.17, tx, 0.25, -0.155, '#2f7fb8').panel(0.095, 0.045, tx, 0.19, -0.0925, '#2f4a5e').box(0.01, 0.25, 0.01, tx, 0.26, -0.2, '#8a5a3a');
  for (const x of [-0.42, 0.02]) g.box(0.016, 0.3, 0.016, x, 0.02, -0.4, '#7a5534'); g.box(0.44, 0.012, 0.01, -0.2, 0.305, -0.4, '#3f8a72').box(0.44, 0.012, 0.01, -0.2, 0.1, -0.375, '#3f8a72');
  g.box(0.11, 0.095, 0.08, 0.135, 0.02, 0.36, '#3f9fd0').box(0.045, 0.17, 0.03, -0.13, 0.02, 0.37, '#f2c230');
  return g.build();
}

/** Duran otomobil: burnu +z. */
const oto = (g: GeoBuilder, x: number, z: number, c: string) => {
  g.box(0.155, 0.052, 0.34, x, 0.045, z, c).box(0.135, 0.052, 0.17, x, 0.097, z - 0.02, '#2f4a5e').box(0.125, 0.007, 0.15, x, 0.149, z - 0.02, c);
  for (const s of [-1, 1]) { g.panel(0.03, 0.017, x + s * 0.055, 0.066, z + 0.1705, '#fff3c0', 1); g.box(0.028, 0.017, 0.004, x + s * 0.055, 0.066, z - 0.171, '#c0281c'); for (const q of [0.1, -0.1]) g.add(new THREE.CylinderGeometry(0.03, 0.03, 0.024, 9).rotateZ(Math.PI / 2).translate(x + s * 0.07, 0.05, z + q), '#26292d').add(new THREE.CircleGeometry(0.015, 7).rotateY((s * Math.PI) / 2).translate(x + s * 0.0825, 0.05, z + q), '#c4c8cc'); }
};

/** Benzinci: ışıklı saçak altında iki ada ve dört pompa, camlı market, oto yıkama, fiyat levhası. */
export function benzinci(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#7b8087'), K = '#d8402e', B = '#f7f8f8', BET = '#c9c5bb';
  yer(g, 1.5, 0.92, -0.02, 0.0208, 0.36, '#c3bfb5'); for (const z of [0.05, 0.36, 0.67]) yer(g, 1.5, 0.005, -0.02, 0.0212, z, '#aba79d'); for (const x of [-0.4, 0.36]) yer(g, 0.005, 0.92, x, 0.0212, 0.36, '#aba79d');
  // Saçak: dört direk, kırmızı kuşak, altında ışık bandı, üstünde kenar
  const cz = 0.34, H = 0.6;
  for (const x of [-0.36, 0.36]) for (const z of [0.12, 0.56]) g.box(0.045, H - 0.02, 0.045, x, 0.02, z, B).box(0.055, 0.1, 0.055, x, 0.055, z, K);
  g.box(1.4, 0.03, 0.84, 0, H, cz, B).box(1.42, 0.095, 0.86, 0, H + 0.03, cz, K).box(1.36, 0.012, 0.8, 0, H + 0.125, cz, '#e6e8e8').box(1.426, 0.014, 0.866, 0, H + 0.03, cz, '#ffffff');
  g.panel(1.4, 0.018, 0, H + 0.006, cz + 0.4205, '#fff1c4', 1); for (const s of [-1, 1]) g.add(new THREE.PlaneGeometry(0.84, 0.018).rotateY((s * Math.PI) / 2).translate(s * 0.7005, H + 0.015, cz), '#fff1c4', 1);
  yazi(g, 'BENZİN', -0.06, H + 0.049, cz + 0.4335, 0.0125, '#ffffff'); for (const x of [-0.45, 0.4]) g.panel(0.24, 0.01, x, H + 0.075, cz + 0.4335, '#f2c230');
  for (const x of [-0.4, 0, 0.4]) g.box(0.2, 0.03, 0.14, x, H + 0.137, cz - 0.12, '#c4c8cc');
  // Adalar ve pompalar: ekran, tabanca, hortum
  for (const x of [-0.36, 0.36]) {
    g.box(0.15, 0.035, 0.66, x, 0.02, cz, BET).box(0.154, 0.012, 0.664, x, 0.045, cz, '#f2c230');
    for (const z of [cz - 0.12, cz + 0.12]) {
      g.box(0.085, 0.2, 0.07, x, 0.057, z, B).box(0.09, 0.05, 0.075, x, 0.257, z, K).box(0.088, 0.03, 0.073, x, 0.057, z, '#4a5056');
      for (const s of [-1, 1]) {
        const yan = (w: number, h: number, y: number, dz: number, c: string, gl = 0) => g.add(new THREE.PlaneGeometry(w, h).rotateY((s * Math.PI) / 2).translate(x + s * 0.0432, y, z + dz), c, gl);
        yan(0.05, 0.036, 0.215, 0, '#26323a'); yan(0.036, 0.012, 0.22, 0, '#9df0b0', 1);
        ['#3f9a4a', '#f2c230', '#2f6fe0'].forEach((c, k) => { yan(0.014, 0.03, 0.155, -0.02 + k * 0.02, '#26292d'); yan(0.012, 0.008, 0.18, -0.02 + k * 0.02, c); });
        g.add(new THREE.TorusGeometry(0.034, 0.005, 4, 8, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2).translate(x + s * 0.052, 0.135, z), '#26292d');
      }
    }
  }
  oto(g, 0.02, 0.36, '#2f7fc4'); oto(g, 0.6, 0.2, '#f2c230');
  // Market: camlı ön, otomatik kapı, tabela, çatıda klima
  const mx = -0.36, mz = -0.68, MZ = -0.45;
  g.box(1.08, 0.38, 0.46, mx, 0.02, mz, B).box(1.1, 0.05, 0.48, mx, 0.02, mz, '#8d949a').box(1.12, 0.1, 0.5, mx, 0.36, mz, K).box(1.04, 0.012, 0.42, mx, 0.46, mz, '#dfe2e3');
  cam(g, 0.4, 0.22, -0.62, 0.09, MZ, 0, '#6b7278', '#bfe0ee', 3); cam(g, 0.28, 0.22, 0.0, 0.09, MZ, 0, '#6b7278', '#bfe0ee', 2); cam(g, 0.2, 0.27, -0.28, 0.03, MZ, 0, '#6b7278', '#d9eef7', 1);
  for (const x of [-0.76, -0.66, -0.56, -0.46, -0.06, 0.05]) g.panel(0.07, 0.05, x, 0.1, MZ + 0.0045, ['#e8823a', '#6fae4f', '#f2c230', '#4f9fc4'][Math.abs(Math.round(x * 50)) % 4]);
  yazi(g, 'MARKET', mx, 0.375, mz + 0.2515, 0.0145, '#ffffff');
  cam(g, 0.2, 0.14, -0.901, 0.18, -0.68, 3); g.box(0.16, 0.08, 0.14, -0.6, 0.47, -0.72, '#b9c0c4').box(0.12, 0.06, 0.12, -0.2, 0.47, -0.74, '#b9c0c4').add(new THREE.CircleGeometry(0.045, 10).rotateX(-Math.PI / 2).translate(-0.6, 0.551, -0.72), '#6b7278');
  g.box(0.13, 0.13, 0.08, 0.02, 0.02, -0.39, '#4f9fc4').panel(0.1, 0.05, 0.02, 0.08, -0.3495, '#ffffff'); for (let k = 0; k < 3; k++) g.cylinder(0.02, 0.055, -0.72 + k * 0.045, 0.02, -0.4, ['#e8823a', '#3f7fbf', '#e8823a'][k], 7); // buz dolabı, tüpler
  // Oto yıkama: iki ucu açık tünel, dönen fırçalar, ıslak zemin
  const yx = 0.62;
  yer(g, 0.36, 0.95, yx, 0.0214, -0.42, '#6b8494');
  for (const s of [-1, 1]) g.box(0.045, 0.4, 0.5, yx + s * 0.225, 0.02, -0.66, '#4fb0d4').box(0.049, 0.05, 0.504, yx + s * 0.225, 0.02, -0.66, '#2f7fa8');
  g.box(0.54, 0.08, 0.54, yx, 0.4, -0.66, B).box(0.545, 0.03, 0.545, yx, 0.425, -0.66, '#2f7fc4');
  for (const s of [-1, 1]) for (let q = 0; q < 2; q++) { g.cylinder(0.05, 0.3, yx + s * 0.135, 0.05, -0.5 - q * 0.22, q ? '#f2c230' : '#e8412c', 9); for (let k = 0; k < 3; k++) g.cylinder(0.056, 0.02, yx + s * 0.135, 0.09 + k * 0.09, -0.5 - q * 0.22, q ? '#e0a818' : '#c0301f', 9); }
  for (const [x, y, r] of [[-0.12, 0.455, 0.022], [-0.06, 0.448, 0.015], [0.1, 0.452, 0.019], [0.02, 0.458, 0.012]]) g.add(new THREE.CircleGeometry(r, 10).translate(yx + x, y - 0.012, -0.3865), '#bfe6f5');
  // Fiyat levhası, hava ve su, depo kapakları, ok, çalılar
  const tx = 0.84, tz = 0.82;
  g.box(0.03, 0.4, 0.03, tx - 0.07, 0.02, tz, METAL).box(0.03, 0.4, 0.03, tx + 0.03, 0.02, tz, METAL).box(0.19, 0.56, 0.05, tx - 0.02, 0.42, tz, B).box(0.194, 0.13, 0.054, tx - 0.02, 0.86, tz, K);
  g.box(0.045, 0.06, 0.004, tx - 0.03, 0.892, tz + 0.028, '#ffffff').box(0.03, 0.02, 0.005, tx - 0.03, 0.925, tz + 0.029, K).box(0.01, 0.045, 0.004, tx + 0.008, 0.9, tz + 0.028, '#ffffff');
  for (let k = 0; k < 4; k++) { g.panel(0.16, 0.075, tx - 0.02, 0.45 + k * 0.1, tz + 0.0255, '#26323a').panel(0.035, 0.05, tx - 0.07, 0.4625 + k * 0.1, tz + 0.026, ['#3f9a4a', '#f2c230', '#2f6fe0', '#e8823a'][k]); for (let q = 0; q < 3; q++) g.panel(0.018, 0.035, tx - 0.028 + q * 0.028, 0.47 + k * 0.1, tz + 0.026, '#ffd76a', 1); }
  g.box(0.07, 0.17, 0.06, -0.86, 0.02, 0.0, '#2f7fc4').panel(0.045, 0.045, -0.86, 0.12, 0.0305, '#ffffff').add(new THREE.TorusGeometry(0.028, 0.006, 4, 9).translate(-0.86, 0.08, 0.034), '#26292d');
  for (const z of [0.3, 0.42, 0.54]) g.add(new THREE.CircleGeometry(0.035, 10).rotateX(-Math.PI / 2).translate(-0.86, 0.0215, z), '#8d949a');
  for (const x of [-0.6, 0.0]) { yer(g, 0.022, 0.09, x, 0.0218, 0.84, '#f4f4f0'); g.add(new THREE.CircleGeometry(0.04, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(x, 0.0219, 0.785), '#f4f4f0'); }
  g.box(0.3, 0.035, 0.1, 0.72, 0.02, tz, BET).box(0.1, 0.035, 0.5, -0.88, 0.02, 0.68, BET); for (let k = 0; k < 4; k++) g.add(new THREE.IcosahedronGeometry(0.055, 0).translate(-0.88, 0.085, 0.5 + k * 0.12), k % 2 ? '#4f9a3c' : '#62b04a'); g.add(new THREE.IcosahedronGeometry(0.05, 0).translate(0.63, 0.08, tz), '#4f9a3c');
  kisi(g, -0.19, 0.5, '#d8402e', '#d8402e', 1.2, false);
  return g.build();
}

/** Benzincinin uzak hâli: aynı saçak, pompalar, market, oto yıkama, levha ve arabalar. */
export function benzinciUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#7b8087'), K = '#d8402e', B = '#f7f8f8', cz = 0.34, H = 0.6, yx = 0.62, tx = 0.82, tz = 0.82;
  yer(g, 1.5, 0.92, -0.02, 0.0225, 0.36, '#c3bfb5'); yer(g, 0.36, 0.95, yx, 0.025, -0.42, '#6b8494');
  for (const x of [-0.36, 0.36]) { g.box(0.15, 0.035, 0.66, x, 0.02, cz, '#f2c230'); for (const z of [0.12, 0.56]) g.box(0.045, H - 0.02, 0.045, x, 0.02, z, B); for (const z of [cz - 0.12, cz + 0.12]) g.box(0.085, 0.2, 0.07, x, 0.057, z, B).box(0.09, 0.05, 0.075, x, 0.257, z, K); }
  g.box(1.4, 0.03, 0.84, 0, H, cz, B).box(1.42, 0.095, 0.86, 0, H + 0.03, cz, K).box(1.36, 0.012, 0.8, 0, H + 0.125, cz, '#e6e8e8').panel(1.4, 0.018, 0, H + 0.006, cz + 0.4215, '#fff1c4', 1).panel(0.28, 0.055, -0.06, H + 0.05, cz + 0.4325, '#ffffff');
  for (const s of [-1, 1]) g.add(new THREE.PlaneGeometry(0.84, 0.018).rotateY((s * Math.PI) / 2).translate(s * 0.7015, H + 0.015, cz), '#fff1c4', 1);
  for (const [x, z, c] of [[0.02, 0.36, '#2f7fc4'], [0.6, 0.2, '#f2c230']] as const) g.box(0.155, 0.07, 0.34, x, 0.027, z, c).box(0.135, 0.052, 0.17, x, 0.097, z - 0.02, '#2f4a5e').box(0.125, 0.007, 0.15, x, 0.149, z - 0.02, c);
  g.box(1.08, 0.38, 0.46, -0.36, 0.02, -0.68, B).box(1.12, 0.1, 0.5, -0.36, 0.36, -0.68, K).box(1.04, 0.012, 0.42, -0.36, 0.46, -0.68, '#dfe2e3').box(0.16, 0.08, 0.14, -0.6, 0.47, -0.72, '#b9c0c4').box(0.12, 0.06, 0.12, -0.2, 0.47, -0.74, '#b9c0c4');
  cam(g, 0.96, 0.24, -0.36, 0.06, -0.449, 0, null, '#bfe0ee'); cam(g, 0.2, 0.14, -0.901, 0.18, -0.68, 3, null);
  for (const s of [-1, 1]) g.box(0.045, 0.4, 0.5, yx + s * 0.225, 0.02, -0.66, '#4fb0d4').box(0.09, 0.3, 0.09, yx + s * 0.135, 0.05, -0.5, '#e8412c'); g.box(0.54, 0.08, 0.54, yx, 0.4, -0.66, B).box(0.545, 0.03, 0.545, yx, 0.425, -0.66, '#2f7fc4');
  g.box(0.1, 0.4, 0.03, tx, 0.02, tz, METAL).box(0.19, 0.56, 0.05, tx, 0.42, tz, B).box(0.194, 0.13, 0.054, tx, 0.86, tz, K).panel(0.16, 0.37, tx, 0.45, tz + 0.0265, '#26323a').panel(0.07, 0.32, tx + 0.025, 0.475, tz + 0.028, '#ffd76a', 1);
  g.box(0.1, 0.035, 0.5, -0.88, 0.02, 0.68, '#c9c5bb').box(0.09, 0.09, 0.44, -0.88, 0.05, 0.68, '#4f9a3c').box(0.07, 0.17, 0.06, -0.86, 0.02, 0.0, '#2f7fc4').box(0.05, 0.18, 0.035, -0.19, 0.02, 0.5, K);
  return g.build();
}
