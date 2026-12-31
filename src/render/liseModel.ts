import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { bayrak, cubuk, yazi, yer } from './kamuModel';
import { agac, bank, cam, kirma, sadeAgac } from './okulModel';
import { kisi } from './pazarModel';

/** Market ve lisenin ayrıntılı modelleri (SORULAR 316). Uzakta aynı biçimin sadesi çizilir (`LOD.bina`). Biri false olursa o yapı eski hâline döner. */
export const LISE_MODEL = { market: true, lise: true };

const METAL = '#9aa3aa', BEYAZ = '#f7f8f8', KREM = '#efe6d4';

/** Alışveriş arabası (tutamak −z). */
const araba = (g: GeoBuilder, x: number, z: number, don: number, dolu = false) => {
  const p = new GeoBuilder().box(0.05, 0.006, 0.075, 0, 0.032, 0, METAL);
  for (const s of [-1, 1]) { p.box(0.004, 0.036, 0.08, s * 0.027, 0.036, 0, '#c4cace').box(0.006, 0.05, 0.006, s * 0.024, 0.036, -0.045, METAL); for (const q of [-0.03, 0.03]) p.box(0.006, 0.014, 0.014, s * 0.02, 0.008, q, '#26292d').box(0.004, 0.014, 0.004, s * 0.02, 0.02, q, METAL); }
  p.box(0.054, 0.03, 0.004, 0, 0.036, 0.04, '#c4cace').box(0.054, 0.024, 0.004, 0, 0.036, -0.038, '#c4cace').box(0.058, 0.009, 0.009, 0, 0.085, -0.047, '#3f9a4a');
  if (dolu) p.box(0.022, 0.04, 0.025, -0.01, 0.04, 0.015, '#e8823a').box(0.02, 0.03, 0.022, 0.012, 0.04, -0.012, '#4f9fc4').box(0.014, 0.05, 0.014, 0.012, 0.04, 0.02, '#f2c230');
  g.addBuilt(p.build().rotateY(don).translate(x, 0.02, z));
};

/** Market: içinde rafları görünen camlı ön, kayar kapı, manav tezgâhı, araba sırası, çatıda klima ve sepet levhası. */
export function market(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#cfc9bc'), Y = '#3f9a4a', YK = '#2f7a3a', Z = 0.16, cz = -0.15;
  for (const z of [0.26, 0.37]) yer(g, 0.94, 0.005, 0, 0.0212, z, '#b8b2a4'); for (const x of [-0.24, 0.06, 0.3]) yer(g, 0.005, 0.3, x, 0.0212, 0.32, '#b8b2a4');
  g.box(0.88, 0.05, 0.64, 0, 0.02, cz, '#8d949a').box(0.86, 0.45, 0.62, 0, 0.07, cz, '#f4f1e6').box(0.9, 0.05, 0.66, 0, 0.5, cz, Y).box(0.84, 0.012, 0.6, 0, 0.55, cz, '#d5d9d6');
  for (const s of [-1, 1]) g.box(0.86, 0.02, 0.012, 0, 0.55, cz + s * 0.318, YK).box(0.012, 0.02, 0.62, s * 0.436, 0.55, cz, YK);
  // Camlı ön: sıcak ışık, arkasında iki raf ürün, doğramalar
  const URUN = ['#e8412c', '#f2c230', '#4f9fc4', '#6fae4f', '#e8823a', '#b05fc0'];
  for (const [x, w] of [[-0.27, 0.28], [0.32, 0.2]]) {
    g.panel(w + 0.02, 0.27, x, 0.07, Z + 0.001, '#6b7278').panel(w, 0.25, x, 0.08, Z + 0.002, '#ffe9b8', 2);
    for (let r = 0; r < 3; r++) { g.panel(w - 0.03, 0.006, x, 0.095 + r * 0.075, Z + 0.003, '#a98a5a'); const n = Math.round(w / 0.036); for (let k = 0; k < n; k++) g.panel(0.022, 0.03 + ((k * 7 + r * 5) % 3) * 0.009, x - w / 2 + 0.03 + k * ((w - 0.06) / (n - 1)), 0.101 + r * 0.075, Z + 0.0035, URUN[(k + r * 2) % 6]); }
    g.panel(0.008, 0.25, x, 0.08, Z + 0.0045, '#6b7278');
  }
  g.panel(0.21, 0.3, 0.05, 0.02, Z + 0.001, '#6b7278'); for (const s of [-1, 1]) g.panel(0.092, 0.28, 0.05 + s * 0.049, 0.025, Z + 0.002, '#cfe9f5', 2).box(0.006, 0.07, 0.006, 0.05 + s * 0.012, 0.13, Z + 0.006, METAL);
  g.panel(0.05, 0.022, 0.05, 0.2, Z + 0.003, Y); yer(g, 0.2, 0.09, 0.05, 0.0216, Z + 0.06, '#5a6066'); // otomatik kapı işareti, paspas
  // Saçak ve tabela
  g.box(0.88, 0.02, 0.17, 0, 0.35, Z + 0.075, Y).box(0.88, 0.035, 0.008, 0, 0.335, Z + 0.162, BEYAZ); for (let k = 0; k < 11; k++) if (k % 2 === 0) g.box(0.08, 0.036, 0.009, -0.4 + k * 0.08, 0.3345, Z + 0.1625, Y);
  g.box(0.6, 0.115, 0.022, 0.02, 0.385, Z + 0.011, YK).box(0.61, 0.012, 0.026, 0.02, 0.38, Z + 0.011, '#f2c230'); yazi(g, 'MARKET', 0.05, 0.402, Z + 0.0235, 0.0145, '#ffffff');
  g.panel(0.04, 0.022, -0.22, 0.43, Z + 0.0235, '#f2c230').panel(0.028, 0.007, -0.22, 0.421, Z + 0.0235, '#f2c230').panel(0.016, 0.006, -0.246, 0.451, Z + 0.0235, '#f2c230'); for (const s of [-1, 1]) g.add(new THREE.CircleGeometry(0.006, 7).translate(-0.22 + s * 0.011, 0.412, Z + 0.0235), '#f2c230');
  // Yan ve arka: yüksek pencereler, mal kabul kapısı
  for (const s of [1, 3]) for (const z of [-0.32, -0.04]) cam(g, 0.18, 0.1, s === 1 ? 0.43 : -0.43, 0.32, z, s, '#6b7278'); for (const x of [-0.28, 0.3]) cam(g, 0.18, 0.1, x, 0.32, -0.46, 2, '#6b7278');
  const arka = (w: number, h: number, x: number, y: number, o: number, c: string) => g.add(new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(x, y + h / 2, -0.46 - o), c); arka(0.2, 0.28, 0, 0.02, 0.0015, '#6b7278'); for (let k = 0; k < 5; k++) arka(0.18, 0.046, 0, 0.03 + k * 0.052, 0.0025, '#b9c0c4');
  // Çatı: klima, havalandırma, sepet biçimli levha
  for (const x of [-0.26, 0.06]) { g.box(0.15, 0.075, 0.13, x, 0.562, -0.26, '#c4cace').add(new THREE.CircleGeometry(0.045, 10).rotateX(-Math.PI / 2).translate(x, 0.6375, -0.26), '#5a6066'); for (let k = 0; k < 3; k++) g.panel(0.12, 0.008, x, 0.58 + k * 0.016, -0.1945, '#8d949a'); }
  g.cylinder(0.025, 0.07, 0.3, 0.562, -0.3, METAL, 8).cylinder(0.034, 0.012, 0.3, 0.632, -0.3, '#7d858c', 8);
  // Manav tezgâhı: eğik kasalarda meyve ve sebze
  const mz = 0.27; g.box(0.32, 0.07, 0.13, -0.27, 0.02, mz, '#8a5a34');
  [['#e8412c', '#c4301f'], ['#f28a2a', '#e07a1c'], ['#6fae4f', '#4f9a3c'], ['#f2d23a', '#e0b820']].forEach(([a, b], k) => { const x = -0.39 + k * 0.08; g.add(new THREE.BoxGeometry(0.074, 0.03, 0.13).rotateX(0.35).translate(x, 0.105, mz), '#c99a5f'); for (let q = 0; q < 6; q++) g.add(new THREE.OctahedronGeometry(0.0165, 0).translate(x - 0.018 + (q % 2) * 0.036, 0.142 - Math.floor(q / 2) * 0.0145, mz - 0.038 + Math.floor(q / 2) * 0.038), q % 3 ? a : b); });
  // Arabalar, kasa yığını, müşteri ve çalışan, saksı
  for (let k = 0; k < 4; k++) araba(g, 0.4 - k * 0.035, 0.26, Math.PI / 2); for (const x of [0.28, 0.46]) g.box(0.006, 0.07, 0.006, x, 0.02, 0.305, Y); g.box(0.186, 0.006, 0.006, 0.37, 0.085, 0.305, Y);
  for (let k = 0; k < 3; k++) g.box(0.075, 0.032, 0.06, -0.42 + (k % 2) * 0.006, 0.02 + k * 0.034, 0.41, ['#4f9fc4', '#e8823a', '#4f9fc4'][k]);
  kisi(g, 0.08, 0.36, '#e2703a', null, 0.9); araba(g, 0.16, 0.41, 0.9, true); kisi(g, -0.17, 0.39, Y, Y, -2.7, true);
  return g.build();
}

/** Marketin uzak hâli: aynı gövde, vitrin renkleri, tabela, tezgâh ve klimalar. */
export function marketUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#cfc9bc'), Y = '#3f9a4a', YK = '#2f7a3a', Z = 0.16, cz = -0.15;
  g.box(0.88, 0.05, 0.64, 0, 0.02, cz, '#8d949a').box(0.86, 0.45, 0.62, 0, 0.07, cz, '#f4f1e6').box(0.9, 0.07, 0.66, 0, 0.5, cz, Y).box(0.84, 0.004, 0.6, 0, 0.568, cz, '#d5d9d6');
  for (const [x, w] of [[-0.27, 0.28], [0.32, 0.2]]) { g.panel(w, 0.25, x, 0.08, Z + 0.002, '#ffe9b8', 2); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) g.panel(w / 4, 0.036, x + (k - 1) * (w / 3.4), 0.1 + r * 0.075, Z + 0.004, ['#e8412c', '#f2c230', '#4f9fc4', '#6fae4f', '#e8823a'][(k + r * 2) % 5]); }
  g.panel(0.2, 0.29, 0.05, 0.02, Z + 0.002, '#cfe9f5', 2);
  g.box(0.88, 0.036, 0.17, 0, 0.334, Z + 0.075, Y); for (let k = 0; k < 5; k++) g.panel(0.08, 0.036, -0.32 + k * 0.16, 0.334, Z + 0.1625, BEYAZ);
  g.box(0.6, 0.115, 0.022, 0.02, 0.385, Z + 0.011, YK).panel(0.32, 0.05, 0.05, 0.415, Z + 0.024, BEYAZ).panel(0.05, 0.045, -0.22, 0.415, Z + 0.024, '#f2c230');
  for (const s of [1, 3]) for (const z of [-0.32, -0.04]) cam(g, 0.18, 0.1, s === 1 ? 0.43 : -0.43, 0.32, z, s, null); for (const x of [-0.28, 0.3]) cam(g, 0.18, 0.1, x, 0.32, -0.46, 2, null);
  g.box(0.2, 0.28, 0.01, 0, 0.02, -0.462, '#b9c0c4'); for (const x of [-0.26, 0.06]) g.box(0.15, 0.075, 0.13, x, 0.562, -0.26, '#c4cace').box(0.08, 0.004, 0.08, x, 0.636, -0.26, '#5a6066'); g.box(0.05, 0.08, 0.05, 0.3, 0.562, -0.3, '#7d858c');
  g.box(0.32, 0.08, 0.13, -0.27, 0.02, 0.27, '#8a5a34'); ['#e8412c', '#f28a2a', '#6fae4f', '#f2d23a'].forEach((c, k) => g.add(new THREE.BoxGeometry(0.074, 0.03, 0.13).rotateX(0.35).translate(-0.39 + k * 0.08, 0.12, 0.27), c));
  g.box(0.18, 0.05, 0.06, 0.35, 0.05, 0.26, '#b4bcc1').box(0.075, 0.1, 0.06, -0.42, 0.02, 0.41, '#4f9fc4').box(0.05, 0.17, 0.035, 0.08, 0.02, 0.36, '#e2703a').box(0.05, 0.17, 0.035, -0.17, 0.02, 0.39, Y);
  return g.build();
}

/** Lise: üç katlı tuğla bina, saatli giriş kulesi, kemer çatılı spor salonu, koşu yolu ve futbol sahası, tribün, öğrenciler. */
export function lise(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#a5d07e');
  const T = '#b8674d', TK = '#a35640', TAS = '#d9d2c2', C = '#7d4a3a', L = '#2f5f8a', ax = -0.25, az = -0.64, W = 1.3, D = 0.46, H = 0.84, Z = az + D / 2;
  // Ana bina: taş subasman, kat kuşakları, tuğla ayaklar, saçak ve kırma çatı
  g.box(W + 0.02, 0.07, D + 0.02, ax, 0.02, az, TAS).box(W, H, D, ax, 0.08, az, T).box(W + 0.07, 0.03, D + 0.07, ax, 0.92, az, KREM); kirma(g, W + 0.09, D + 0.09, 0.15, ax, 0.95, az, C);
  for (const y of [0.345, 0.62]) g.box(W + 0.014, 0.02, D + 0.014, ax, y, az, KREM);
  const ex = 0.12, PX = [-0.8, -0.61, -0.42, -0.23, -0.04, 0.31];
  for (const [q, y] of [0.14, 0.415, 0.69].entries()) {
    for (const x of PX) { cam(g, 0.12, 0.15, x, y, Z); g.box(0.15, 0.012, 0.016, x, y - 0.02, Z + 0.006, KREM); }
    for (let k = 0; k < 6; k++) cam(g, 0.13, 0.14, -0.77 + k * 0.21, y, az - D / 2, 2); for (const z of [-0.74, -0.54]) { cam(g, 0.11, 0.14, -0.9, y, z, 3); if (q > 1) cam(g, 0.11, 0.14, 0.4, y, z, 1); }
  }
  for (const x of [-0.89, -0.705, -0.515, -0.325, -0.135]) g.box(0.03, H, 0.02, x, 0.08, Z + 0.008, TK);
  // Giriş kulesi: yüksek cam, saat, sivri çatı, basamaklar, LİSE tabelası
  const KZ = Z + 0.11; g.box(0.3, 1.02, 0.16, ex, 0.02, Z + 0.03, KREM).box(0.34, 0.025, 0.2, ex, 1.04, Z + 0.03, TAS); kirma(g, 0.36, 0.22, 0.09, ex, 1.065, Z + 0.03, C);
  g.add(new THREE.CircleGeometry(0.066, 16).translate(ex, 0.93, KZ + 0.001), L).add(new THREE.CircleGeometry(0.055, 16).translate(ex, 0.93, KZ + 0.002), '#ffffff').panel(0.007, 0.038, ex, 0.93, KZ + 0.003, '#2f3a42').add(new THREE.PlaneGeometry(0.03, 0.007).translate(ex + 0.013, 0.93, KZ + 0.0035), '#2f3a42');
  cam(g, 0.16, 0.27, ex, 0.56, KZ, 0, L, '#8fc1de', 2); for (const y of [0.65, 0.74]) g.panel(0.16, 0.007, ex, y, KZ + 0.0035, L);
  g.box(0.32, 0.11, 0.02, ex, 0.4, KZ + 0.01, L); yazi(g, 'LİSE', ex, 0.412, KZ + 0.0205, 0.015, '#ffffff');
  g.panel(0.2, 0.28, ex, 0.07, KZ + 0.001, '#3a4a56'); for (const s of [-1, 1]) g.panel(0.085, 0.25, ex + s * 0.047, 0.08, KZ + 0.002, '#cfe6f2', 2).box(0.007, 0.06, 0.007, ex + s * 0.01, 0.17, KZ + 0.005, '#e8c15a');
  g.box(0.34, 0.02, 0.13, ex, 0.37, KZ + 0.065, KREM); for (const s of [-1, 1]) cubuk(g, [ex + s * 0.145, 0.06, KZ + 0.11], [ex + s * 0.145, 0.37, KZ + 0.11], 0.011, BEYAZ, 7);
  g.box(0.36, 0.045, 0.15, ex, 0.02, KZ + 0.075, TAS).box(0.42, 0.03, 0.2, ex, 0.02, KZ + 0.1, '#c6bfae').box(0.48, 0.015, 0.25, ex, 0.02, KZ + 0.125, '#b7b0a0');
  // Spor salonu: kemer çatı, yüksek bant pencere, potalı ön yüz
  const sx = 0.67, sz = -0.42, SD = 0.9, SW = 0.5, SZ = sz + SD / 2;
  g.box(SW + 0.02, 0.07, SD + 0.02, sx, 0.02, sz, TAS).box(SW, 0.42, SD, sx, 0.08, sz, '#e6dcc6');
  g.add(new THREE.CylinderGeometry(0.27, 0.27, SD + 0.05, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(sx, 0.5, sz), '#4f86a8');
  for (let k = 0; k < 5; k++) g.add(new THREE.CylinderGeometry(0.274, 0.274, 0.014, 12, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(sx, 0.501, sz - 0.4 + k * 0.2), '#3f7090');
  for (let k = 0; k < 4; k++) { cam(g, 0.15, 0.1, sx + SW / 2, 0.35, -0.74 + k * 0.21, 1); g.box(0.012, 0.42, 0.03, sx + SW / 2 + 0.004, 0.08, -0.845 + k * 0.21, KREM); }
  cam(g, 0.3, 0.1, sx, 0.35, sz - SD / 2, 2, '#ffffff', '#8fc1de', 2); g.panel(0.22, 0.24, sx, 0.02, SZ + 0.001, L).panel(0.007, 0.24, sx, 0.02, SZ + 0.002, '#cfe6f2'); for (const s of [-1, 1]) cam(g, 0.09, 0.1, sx + s * 0.17, 0.3, SZ);
  g.add(new THREE.CircleGeometry(0.045, 14).translate(sx, 0.55, SZ + 0.027), '#e0682a').panel(0.09, 0.005, sx, 0.5475, SZ + 0.028, '#5a2f1a').panel(0.005, 0.09, sx, 0.505, SZ + 0.028, '#5a2f1a'); // basket topu amblemi
  g.box(0.3, 0.018, 0.1, sx, 0.28, SZ + 0.05, L);
  // Koşu yolu ve futbol sahası
  const fx = -0.47, fz = 0.42, oval = (r: number, b: number, y: number, c: string) => { yer(g, b, r * 2, fx, y, fz, c); for (const s of [-1, 1]) g.add(new THREE.CircleGeometry(r, 14, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(fx + s * (b / 2), y, fz), c); };
  oval(0.31, 0.27, 0.0215, '#c8603f'); oval(0.277, 0.27, 0.0225, '#f4e6dc'); oval(0.272, 0.27, 0.0235, '#c8603f'); oval(0.238, 0.27, 0.0245, '#4c9a45');
  for (let k = 0; k < 3; k++) yer(g, 0.09, 0.3, fx - 0.18 + k * 0.18, 0.0255, fz, '#5aab50');
  for (const s of [-1, 1]) { yer(g, 0.45, 0.007, fx, 0.0265, fz + s * 0.147, BEYAZ); yer(g, 0.007, 0.3, fx + s * 0.222, 0.0265, fz, BEYAZ); yer(g, 0.007, 0.14, fx + s * 0.165, 0.0265, fz, BEYAZ); for (const q of [-1, 1]) yer(g, 0.057, 0.007, fx + s * 0.194, 0.0265, fz + q * 0.067, BEYAZ); }
  yer(g, 0.007, 0.3, fx, 0.0265, fz, BEYAZ); g.add(new THREE.RingGeometry(0.043, 0.05, 16).rotateX(-Math.PI / 2).translate(fx, 0.0267, fz), BEYAZ);
  for (const s of [-1, 1]) { const x = fx + s * 0.23; for (const q of [-1, 1]) { cubuk(g, [x, 0.02, fz + q * 0.055], [x, 0.095, fz + q * 0.055], 0.005, BEYAZ, 5); cubuk(g, [x, 0.095, fz + q * 0.055], [x + s * 0.045, 0.025, fz + q * 0.055], 0.002, '#cfd6da', 3); } cubuk(g, [x, 0.095, fz - 0.055], [x, 0.095, fz + 0.055], 0.005, BEYAZ, 5); for (let k = 1; k < 4; k++) cubuk(g, [x, 0.095, fz - 0.055 + k * 0.0275], [x + s * 0.045, 0.025, fz - 0.055 + k * 0.0275], 0.0015, '#cfd6da', 3); }
  g.add(new THREE.IcosahedronGeometry(0.014, 1).translate(fx + 0.07, 0.04, fz + 0.05), '#ffffff');
  for (let k = 0; k < 3; k++) g.box(0.5, 0.03, 0.05, fx, 0.02 + k * 0.03, 0.045 - k * 0.05, k % 2 ? '#5b93b8' : L); // tribün
  kisi(g, fx + 0.02, fz + 0.04, '#d8412f', null, 1.2); kisi(g, fx + 0.14, fz - 0.05, '#2f7fc4', null, -1.4); kisi(g, fx - 0.13, fz - 0.03, '#d8412f', null, 0.6);
  // Bahçe: taş yol ve meydan, bayrak, ağaçlar, banklar, bisikletler, öğrenciler
  yer(g, 0.24, 1.04, ex, 0.0222, 0.42, '#d8cdb4'); yer(g, 0.5, 0.2, 0.48, 0.0222, 0.2, '#d8cdb4');
  g.cylinder(0.03, 0.03, 0.34, 0.02, 0.8, TAS, 10).cylinder(0.009, 0.95, 0.34, 0.02, 0.8, '#e4e6e8', 6); bayrak(g, 0.34, 0.87, 0.8, 0.95);
  agac(g, 0.8, 0.78, 1); agac(g, 0.84, 0.4, 0.75, '#5aa646', '#74bd58'); bank(g, 0.44, 0.42); bank(g, 0.46, 0.62, Math.PI);
  for (let k = 0; k < 4; k++) { const x = 0.52 + k * 0.075; for (const q of [-1, 1]) g.add(new THREE.TorusGeometry(0.024, 0.004, 4, 9).rotateY(Math.PI / 2).translate(x, 0.046, 0.17 + q * 0.036), '#26292d'); cubuk(g, [x, 0.046, 0.134], [x, 0.082, 0.155], 0.004, ['#e8412c', '#2f7fc4', '#f2c230', '#6fae4f'][k], 4); cubuk(g, [x, 0.082, 0.155], [x, 0.046, 0.206], 0.004, ['#e8412c', '#2f7fc4', '#f2c230', '#6fae4f'][k], 4); g.box(0.034, 0.005, 0.006, x, 0.09, 0.196, METAL).box(0.012, 0.007, 0.022, x, 0.085, 0.152, '#26292d'); }
  for (const [x, z, c, r] of [[0.06, 0.3, '#2f5f8a', 0.9], [0.13, 0.36, '#7a4f9a', -2.4], [0.16, 0.66, '#e8a02f', Math.PI]] as const) { kisi(g, x, z, c, null, r); g.box(0.034, 0.045, 0.02, x - Math.sin(r) * 0.026, 0.095, z - Math.cos(r) * 0.026, ['#e8412c', '#3f9a4a'][x > 0.1 ? 1 : 0]); }
  // Duvar, parmaklık, açık kapı
  for (const [x0, x1] of [[-0.94, -0.02], [0.26, 0.94]]) { const w = x1 - x0, m = (x0 + x1) / 2, n = Math.round(w / 0.1); g.box(w, 0.045, 0.03, m, 0.02, 0.93, TAS).box(w, 0.01, 0.012, m, 0.15, 0.93, L); for (let k = 0; k <= n; k++) g.box(0.008, 0.095, 0.008, x0 + (k * w) / n, 0.06, 0.93, L); }
  for (const x of [-0.02, 0.26]) g.box(0.05, 0.19, 0.05, x, 0.02, 0.92, T).box(0.064, 0.016, 0.064, x, 0.21, 0.92, KREM);
  return g.build();
}

/** Lisenin uzak hâli: aynı tuğla bina, kule, kemer çatılı salon, saha ve bayrak. */
export function liseUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#a5d07e');
  const TAS = '#d9d2c2', C = '#7d4a3a', L = '#2f5f8a', ax = -0.25, az = -0.64, W = 1.3, D = 0.46, Z = az + D / 2, ex = 0.12, KZ = Z + 0.11, sx = 0.67, sz = -0.42, SZ = 0.03;
  g.box(W + 0.02, 0.07, D + 0.02, ax, 0.02, az, TAS).box(W, 0.84, D, ax, 0.08, az, '#b8674d').box(W + 0.07, 0.03, D + 0.07, ax, 0.92, az, KREM); kirma(g, W + 0.09, D + 0.09, 0.15, ax, 0.95, az, C);
  for (const [q, y] of [0.14, 0.415, 0.69].entries()) {
    for (const x of [-0.8, -0.61, -0.42, -0.23, -0.04, 0.31]) cam(g, 0.12, 0.15, x, y, Z, 0, null); for (let k = 0; k < 6; k++) cam(g, 0.13, 0.14, -0.77 + k * 0.21, y, az - D / 2, 2, null);
    for (const z of [-0.74, -0.54]) { cam(g, 0.11, 0.14, -0.9, y, z, 3, null); if (q > 1) cam(g, 0.11, 0.14, 0.4, y, z, 1, null); }
  }
  for (const y of [0.345, 0.62]) g.panel(W, 0.02, ax, y, Z + 0.005, KREM);
  g.box(0.3, 1.02, 0.16, ex, 0.02, Z + 0.03, KREM).box(0.34, 0.025, 0.2, ex, 1.04, Z + 0.03, TAS); kirma(g, 0.36, 0.22, 0.09, ex, 1.065, Z + 0.03, C);
  g.add(new THREE.CircleGeometry(0.06, 8).translate(ex, 0.93, KZ + 0.002), '#ffffff'); cam(g, 0.16, 0.27, ex, 0.56, KZ, 0, null); g.box(0.32, 0.11, 0.02, ex, 0.4, KZ + 0.01, L).panel(0.2, 0.055, ex, 0.428, KZ + 0.0215, '#ffffff').panel(0.19, 0.27, ex, 0.07, KZ + 0.002, '#cfe6f2', 2);
  g.box(0.34, 0.02, 0.13, ex, 0.37, KZ + 0.065, KREM).box(0.36, 0.045, 0.15, ex, 0.02, KZ + 0.075, TAS);
  g.box(0.52, 0.07, 0.92, sx, 0.02, sz, TAS).box(0.5, 0.42, 0.9, sx, 0.08, sz, '#e6dcc6').add(new THREE.CylinderGeometry(0.27, 0.27, 0.95, 8, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).scale(1, 0.55, 1).translate(sx, 0.5, sz), '#4f86a8');
  for (let k = 0; k < 4; k++) cam(g, 0.15, 0.1, 0.92, 0.35, -0.74 + k * 0.21, 1, null); cam(g, 0.3, 0.1, sx, 0.35, -0.87, 2, null); g.panel(0.22, 0.24, sx, 0.02, SZ + 0.002, L).box(0.3, 0.018, 0.1, sx, 0.28, SZ + 0.05, L).add(new THREE.CircleGeometry(0.045, 6).translate(sx, 0.55, SZ + 0.028), '#e0682a'); for (const s of [-1, 1]) cam(g, 0.09, 0.1, sx + s * 0.17, 0.3, SZ, 0, null);
  const fx = -0.47, fz = 0.42; for (const [r, y, c] of [[0.31, 0.0225, '#c8603f'], [0.238, 0.0255, '#4c9a45']] as const) { yer(g, 0.27, r * 2, fx, y, fz, c); for (const s of [-1, 1]) g.add(new THREE.CircleGeometry(r, 6, s > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(fx + s * 0.135, y, fz), c); }
  yer(g, 0.012, 0.3, fx, 0.0285, fz, BEYAZ); for (const s of [-1, 1]) { yer(g, 0.45, 0.01, fx, 0.0285, fz + s * 0.147, BEYAZ); g.box(0.02, 0.07, 0.11, fx + s * 0.24, 0.02, fz, '#e6eaec'); }
  g.box(0.5, 0.05, 0.1, fx, 0.02, 0.02, L).box(0.5, 0.09, 0.05, fx, 0.02, -0.055, '#5b93b8'); for (const [x, z, c] of [[0.02, 0.04, '#d8412f'], [0.14, -0.05, '#2f7fc4'], [-0.13, -0.03, '#d8412f']] as const) g.box(0.045, 0.165, 0.035, fx + x, 0.02, fz + z, c);
  yer(g, 0.24, 1.04, ex, 0.0225, 0.42, '#d8cdb4'); yer(g, 0.26, 0.2, 0.37, 0.0225, 0.2, '#d8cdb4');
  g.cylinder(0.009, 0.95, 0.34, 0.02, 0.8, '#e4e6e8', 4); bayrak(g, 0.34, 0.87, 0.8, 0.95); sadeAgac(g, 0.8, 0.78, 1); sadeAgac(g, 0.84, 0.4, 0.75, '#5aa646');
  for (const [x0, x1] of [[-0.94, -0.02], [0.26, 0.94]]) g.box(x1 - x0, 0.045, 0.03, (x0 + x1) / 2, 0.02, 0.93, TAS).box(x1 - x0, 0.012, 0.014, (x0 + x1) / 2, 0.15, 0.93, L); for (const x of [-0.02, 0.26]) g.box(0.05, 0.19, 0.05, x, 0.02, 0.92, '#b8674d');
  return g.build();
}
