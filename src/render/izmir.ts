import * as THREE from 'three';
import { GeoBuilder } from './geo';

/** İzmir'in ikonik yapıları (SORULAR 254). Modeller bize ait; ön yüz +z. */
const BASE = '#9a968d';
const YUZLER = [[0, 0, 1], [Math.PI, 0, -1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]] as const;
/** Duvara yapışık levha; y: alt kenar, r: yüzün baktığı yön (0 = +z). */
const levha = (g: GeoBuilder, x: number, y: number, z: number, r: number, w: number, h: number, c: string, glow = 0) =>
  g.add(new THREE.PlaneGeometry(w, h).rotateY(r).translate(x, y + h / 2, z), c, glow);
/** Kemerli pencere: levha ve üstünde yarım daire. */
const kemer = (g: GeoBuilder, x: number, y: number, z: number, r: number, w: number, h: number, c: string, glow = 0) => {
  levha(g, x, y, z, r, w, h - w / 2, c, glow);
  g.add(new THREE.CircleGeometry(w / 2, 8, 0, Math.PI).rotateY(r).translate(x, y + h - w / 2, z), c, glow);
};
const cali = (g: GeoBuilder, x: number, y: number, z: number, s: number, c = '#4f9a3c') => g.add(new THREE.IcosahedronGeometry(s, 0).translate(x, y + s * 0.7, z), c);
const agac = (g: GeoBuilder, x: number, z: number, s: number, y = 0) => { g.cylinder(0.025 * s, 0.12 * s, x, y, z, '#7a5534', 5); cali(g, x, y + 0.1 * s, z, 0.12 * s); };

/** İzmir Saat Kulesi: sekizgen basamaklar, dört köşede sütunlu çeşme, ince kule, dört yüzde saat, küçük kubbe. */
export const izmirSaatModel = () => {
  const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#e3dccb');
  const AK = '#f3ecdd', KOYU = '#dccfb4', PEN = '#5a4a3a', KUR = '#8aa39a', SUTUN = '#b5452f', ALTIN = '#c9b26a';
  for (let k = 0; k < 4; k++) g.cylinder(0.44 - k * 0.035, 0.03, 0, 0.02 + k * 0.03, 0, k % 2 ? KOYU : AK, 8);
  g.cylinder(0.2, 0.34, 0, 0.14, 0, AK, 8);
  for (const [x, z] of [[0.27, 0], [-0.27, 0], [0, 0.27], [0, -0.27]]) {
    for (let q = 0; q < 6; q++) { const a = (q / 6) * Math.PI * 2; g.cylinder(0.012, 0.18, x + Math.cos(a) * 0.075, 0.14, z + Math.sin(a) * 0.075, SUTUN, 5); }
    g.cylinder(0.055, 0.06, x, 0.14, z, AK, 8).cylinder(0.1, 0.05, x, 0.32, z, AK, 8);
    g.add(new THREE.SphereGeometry(0.095, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, 0.37, z), KUR);
    g.cylinder(0.005, 0.05, x, 0.46, z, ALTIN, 3);
  }
  g.cylinder(0.23, 0.03, 0, 0.48, 0, KOYU, 8).box(0.24, 0.62, 0.24, 0, 0.5, 0, AK);
  for (const [r, x, z] of YUZLER) {
    for (const y of [0.56, 0.8]) kemer(g, x * 0.122, y, z * 0.122, r, 0.075, 0.18, PEN);
    g.add(new THREE.CircleGeometry(0.07, 16).rotateY(r).translate(x * 0.153, 1.23, z * 0.153), '#fffdf6', 1);
    g.add(new THREE.PlaneGeometry(0.01, 0.055).translate(0, 0.022, 0.002).rotateY(r).translate(x * 0.153, 1.23, z * 0.153), '#222');
    g.add(new THREE.PlaneGeometry(0.045, 0.01).translate(0.018, 0, 0.002).rotateY(r).translate(x * 0.153, 1.23, z * 0.153), '#222');
  }
  g.box(0.3, 0.03, 0.3, 0, 1.1, 0, KOYU).box(0.3, 0.2, 0.3, 0, 1.13, 0, AK).box(0.36, 0.03, 0.36, 0, 1.33, 0, KOYU);
  for (let q = 0; q < 8; q++) { const a = (q / 8) * Math.PI * 2; g.cylinder(0.012, 0.2, Math.cos(a) * 0.11, 1.36, Math.sin(a) * 0.11, AK, 5); }
  g.cylinder(0.07, 0.2, 0, 1.36, 0, KOYU, 8).cylinder(0.145, 0.03, 0, 1.56, 0, AK, 8);
  g.add(new THREE.SphereGeometry(0.125, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1).translate(0, 1.59, 0), KUR);
  g.cylinder(0.008, 0.12, 0, 1.74, 0, ALTIN, 4);
  return g.build();
};

/** Tarihî Asansör: önde aşağı sokak ve tuğla kule, arkada kayalık yamaç; tepede yamaca köprüyle bağlanan seyir terası. */
export const asansorModel = () => {
  const g = new GeoBuilder().box(0.96, 0.59, 0.96, 0, -0.58, 0, BASE).box(0.94, 0.02, 0.94, 0, 0, 0, '#cfc6b4');
  const TUGLA = '#b8664a', KOYU = '#96503a', TAS = '#e6d9c0', KAYA = '#a89a84', CAM = '#86b7d6';
  // Yamaç: kat kat daralan kaya, üstünde yukarı sokak ve küçük ev
  g.box(0.94, 0.42, 0.42, 0, 0.02, -0.26, KAYA).box(0.92, 0.36, 0.36, 0, 0.44, -0.285, '#b5a78f').box(0.9, 0.26, 0.31, 0, 0.8, -0.31, KAYA);
  g.box(0.9, 0.02, 0.31, 0, 1.06, -0.31, '#7fae5a').box(0.9, 0.012, 0.1, 0, 1.08, -0.22, '#cfc6b4');
  for (const [x, y, z, s] of [[-0.38, 0.42, -0.08, 0.05], [0.32, 0.42, -0.08, 0.06], [-0.24, 0.8, -0.13, 0.05], [0.4, 0.8, -0.13, 0.045], [-0.42, 0.02, -0.02, 0.06], [0.42, 0.02, -0.02, 0.05]]) cali(g, x, y, z, s);
  g.box(0.22, 0.16, 0.13, 0.31, 1.08, -0.38, '#f0dfb8').roof(0.25, 0.08, 0.16, 0.31, 1.24, -0.38, '#b5523c');
  levha(g, 0.27, 1.13, -0.314, 0, 0.04, 0.06, CAM, 1); levha(g, 0.35, 1.13, -0.314, 0, 0.04, 0.06, CAM, 1);
  agac(g, -0.34, -0.38, 0.9, 1.08);
  // Kule: tuğla gövde, taş kuşaklar, kat kat kemerli pencere
  const Z = 0.1;
  g.box(0.36, 0.1, 0.32, 0, 0.02, Z, TAS).box(0.3, 1.0, 0.26, 0, 0.12, Z, TUGLA);
  for (const x of [-0.15, 0.15]) for (const z of [-0.13, 0.13]) g.box(0.04, 1.0, 0.04, x, 0.12, Z + z, KOYU);
  for (const y of [0.4, 0.66, 0.92]) g.box(0.33, 0.022, 0.29, 0, y, Z, TAS);
  for (const y of [0.45, 0.71, 0.96]) {
    for (const x of [-0.055, 0.055]) kemer(g, x, y, Z + 0.132, 0, 0.06, 0.15, CAM, 1);
    for (const s of [-1, 1]) kemer(g, s * 0.152, y, Z, s * Math.PI / 2, 0.06, 0.15, CAM, 1);
  }
  kemer(g, 0, 0.12, Z + 0.162, 0, 0.13, 0.2, '#5b4636'); // aşağı sokağın kapısı
  // Tepe: salon, geniş teras, korkuluk ve yamaca köprü
  g.box(0.5, 0.035, 0.42, 0, 1.12, Z, TAS).box(0.26, 0.2, 0.22, 0, 1.155, Z - 0.02, '#f0e4cc');
  for (const x of [-0.07, 0, 0.07]) kemer(g, x, 1.18, Z + 0.092, 0, 0.05, 0.13, CAM, 1);
  g.box(0.3, 0.02, 0.26, 0, 1.355, Z - 0.02, KOYU).roof(0.3, 0.09, 0.26, 0, 1.375, Z - 0.02, '#b5523c');
  g.box(0.14, 0.03, 0.2, 0, 1.1, -0.15, TAS);
  for (const [w, d, x, z] of [[0.5, 0.01, 0, Z + 0.205], [0.01, 0.42, -0.245, Z], [0.01, 0.42, 0.245, Z]]) g.box(w, 0.012, d, x, 1.215, z, '#3f4a50');
  for (let k = 0; k < 6; k++) g.box(0.01, 0.065, 0.01, -0.245 + k * 0.098, 1.15, Z + 0.205, '#3f4a50');
  for (const s of [-1, 1]) for (const z of [-0.2, -0.07, 0.07]) g.box(0.01, 0.065, 0.01, s * 0.245, 1.15, Z + z, '#3f4a50');
  // Aşağı sokak: fener ve saksılar
  g.cylinder(0.01, 0.24, -0.34, 0.02, 0.36, '#3f4a50', 5); g.add(new THREE.SphereGeometry(0.026, 6, 5).translate(-0.34, 0.28, 0.36), '#fff1c4', 1);
  agac(g, 0.36, 0.34, 0.8);
  for (const x of [-0.12, 0.12]) { g.cylinder(0.025, 0.035, x, 0.02, 0.32, '#c0613f', 6); cali(g, x, 0.05, 0.32, 0.03, '#d0476a'); }
  return g.build();
};

/** Kadifekale: çimenli tepede yarı yıkık taş surlar, beş kule, kemerli eski sarnıç. */
export const kadifekaleModel = () => {
  const g = new GeoBuilder().box(1.96, 0.6, 1.96, 0, -0.58, 0, BASE).box(1.94, 0.03, 1.94, 0, 0, 0, '#8fb661');
  const TAS = '#b9aa8c', KOYU = '#9c8d70', TUGLA = '#b0704f';
  /** Sur parçası: a → b, h yüksekliğinde; dişleri kısmen eksik. */
  const sur = (ax: number, az: number, bx: number, bz: number, h: number, eksik: number[] = []) => {
    const L = Math.hypot(bx - ax, bz - az), r = Math.atan2(-(bz - az), bx - ax), koy = (w: number, y: number, yh: number, d: number, u: number, c: string) =>
      g.add(new THREE.BoxGeometry(w, yh, d).translate(u, y + yh / 2, 0).rotateY(r).translate((ax + bx) / 2, 0, (az + bz) / 2), c);
    koy(L, 0.03, h, 0.1, 0, TAS); koy(L, 0.03 + h * 0.45, 0.02, 0.106, 0, KOYU);
    const n = Math.floor(L / 0.13);
    for (let k = 0; k < n; k++) if (!eksik.includes(k)) koy(0.07, 0.03 + h, 0.06, 0.1, (k + 0.5) * (L / n) - L / 2, TAS);
  };
  const kule = (x: number, z: number, r: number, h: number, yikik = false) => {
    g.cylinder(r * 1.12, 0.1, x, 0.03, z, KOYU, 10).cylinder(r, h, x, 0.03, z, TAS, 10);
    for (const y of [0.35, 0.68]) g.cylinder(r * 1.03, 0.02, x, 0.03 + h * y, z, KOYU, 10);
    if (yikik) { g.box(r, 0.08, r * 0.8, x - r * 0.3, 0.03 + h, z, TAS); return; }
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; g.add(new THREE.BoxGeometry(0.07, 0.07, 0.04).rotateY(a).translate(x + Math.sin(a) * r * 0.86, 0.065 + h, z + Math.cos(a) * r * 0.86), TAS); }
    for (const a of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) levha(g, x + Math.sin(a) * r * 1.005, h * 0.5, z + Math.cos(a) * r * 1.005, a, 0.025, 0.1, '#4a3a2c');
  };
  const K = [[-0.78, 0.62], [-0.28, 0.8], [0.34, 0.78], [0.8, 0.42], [0.72, -0.5], [-0.1, -0.8], [-0.78, -0.42]];
  sur(K[0][0], K[0][1], K[1][0], K[1][1], 0.36); sur(K[2][0], K[2][1], K[3][0], K[3][1], 0.38, [2]);
  sur(K[3][0], K[3][1], K[4][0], K[4][1], 0.34, [4, 5]); sur(K[4][0], K[4][1], K[5][0], K[5][1], 0.24, [1, 2, 5]); // arka yan yarı yıkık
  sur(K[5][0], K[5][1], K[6][0], K[6][1], 0.16, [0, 1, 3, 4]); sur(K[6][0], K[6][1], K[0][0], K[0][1], 0.34, [3]);
  kule(K[0][0], K[0][1], 0.14, 0.58); kule(K[1][0], K[1][1], 0.13, 0.66); kule(K[2][0], K[2][1], 0.13, 0.66); kule(K[3][0], K[3][1], 0.14, 0.56);
  kule(K[4][0], K[4][1], 0.13, 0.4, true); kule(K[6][0], K[6][1], 0.13, 0.34, true);
  // İki orta kulenin arasında kapı: taş kemer, içeri giden yol
  g.box(0.14, 0.42, 0.1, -0.1, 0.03, 0.79, TAS).box(0.14, 0.42, 0.1, 0.16, 0.03, 0.79, TAS).box(0.42, 0.12, 0.1, 0.03, 0.4, 0.79, TAS);
  g.box(0.18, 0.012, 1.0, 0.03, 0.03, 0.46, '#d8c9a4').box(0.5, 0.012, 0.16, 0.2, 0.03, 0.04, '#d8c9a4');
  // Sarnıç: yarı gömülü tuğla kemerler
  g.box(0.56, 0.16, 0.34, 0.32, 0.03, -0.26, KOYU).box(0.58, 0.02, 0.36, 0.32, 0.19, -0.26, '#a3b873');
  for (const x of [0.13, 0.32, 0.51]) { kemer(g, x, 0.03, -0.088, 0, 0.15, 0.15, TUGLA); kemer(g, x, 0.03, -0.086, 0, 0.11, 0.125, '#3d3128'); }
  for (const [x, z, s] of [[-0.45, 0.3, 1.3], [-0.5, -0.12, 1.5], [-0.2, -0.42, 1.2], [0.52, 0.34, 1.1], [0.88, 0.86, 1], [-0.88, 0.88, 1.1], [0.86, -0.86, 1.2]]) agac(g, x, z, s, 0.03);
  for (const [x, z, s] of [[0.3, -0.62, 0.05], [0.42, -0.58, 0.035], [-0.42, -0.72, 0.05], [-0.3, 0.42, 0.03]]) g.add(new THREE.DodecahedronGeometry(s, 0).translate(x, 0.05, z), KOYU); // düşmüş taşlar
  return g.build();
};
