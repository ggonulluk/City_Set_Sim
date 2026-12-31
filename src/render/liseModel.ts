import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { yazi, yer } from './kamuModel';
import { cam } from './okulModel';
import { kisi } from './pazarModel';

/** Market ve lisenin ayrıntılı modelleri (SORULAR 316). Uzakta aynı biçimin sadesi çizilir (`LOD.bina`). Biri false olursa o yapı eski hâline döner. */
export const LISE_MODEL = { market: true };

const METAL = '#9aa3aa', BEYAZ = '#f7f8f8';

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
