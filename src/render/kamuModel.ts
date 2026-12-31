import * as THREE from 'three';
import { BAYRAK, GeoBuilder } from './geo';

/**
 * İtfaiye, polis ve belediyenin ayrıntılı modelleri (SORULAR 313, docs/plan-kamu-model.md). Uzakta eski sade modeller çizilir
 * (`LOD.bina`). Biri false olursa o parça eski hâline döner. garaj: araçlar göreve çıkınca yerleri boşalır (garajView);
 * false ise araçlar modelde sabit durur.
 */
export const KAMU_MODEL = { itfaiye: true, polis: true, belediye: true, garaj: true, saat: true };
/** Garajdaki iki aracın yeri (binanın yerel ekseni, burun +z). */
export const ITFAIYE_ARAC: readonly (readonly [number, number])[] = [[-0.62, 0.02], [-0.2, -0.2]];

const KIR = '#d2402e', KOYU = '#8e2a1f', KREM = '#efe9dc', BETON = '#c3beb3', ASFALT = '#6a6f76', SARI = '#f2c230', CAM = '#8fc1de', METAL = '#9aa3aa', IC = '#d9d3c4';
type V = [number, number, number];
export const cubuk = (g: GeoBuilder, a: V, b: V, r: number, c: string, n = 5) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(new THREE.CylinderGeometry(r, r, d.length(), n, 1).applyQuaternion(q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c);
};
/** Yandan bakan pencere: +x yüzü. */
const yanPanel = (g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, c: string, glow = 0) => g.add(new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2).translate(x, y + h / 2, z), c, glow);
export const yer = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, c: string, a = 0) => g.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).rotateY(a).translate(x, y, z), c);
/** 3 x 5 noktalı harfler; yan yana noktalar tek şerit olur. */
const HARF: Record<string, string[]> = { ı: ['000', '010', '010', '010', '010', '010'], R: ['000', '110', '101', '110', '101', '101'], Z: ['000', '111', '001', '010', '100', '111'], İ: ['010', '000', '010', '010', '010', '010'], M: ['000', '101', '111', '111', '101', '101'], K: ['000', '101', '101', '110', '101', '101'], U: ['000', '101', '101', '101', '101', '111'], H: ['000', '101', '101', '111', '101', '101'], N: ['000', '111', '101', '101', '101', '101'], C: ['000', '111', '100', '100', '100', '111'], I: ['010', '000', '010', '010', '010', '010'], T: ['000', '111', '010', '010', '010', '010'], F: ['000', '111', '100', '110', '100', '100'], A: ['000', '010', '101', '111', '101', '101'], Y: ['000', '101', '101', '010', '010', '010'], E: ['000', '111', '100', '110', '100', '111'], P: ['000', '111', '101', '111', '100', '100'], O: ['000', '111', '101', '101', '101', '111'], L: ['000', '100', '100', '100', '100', '111'], S: ['000', '111', '100', '111', '001', '111'], B: ['000', '110', '101', '110', '101', '110'], D: ['000', '110', '101', '101', '101', '110'] };
export const yazi = (g: GeoBuilder, s: string, x: number, y: number, z: number, p: number, c: string) => {
  const w = s.length * 4 - 1;
  [...s].forEach((h, n) => HARF[h].forEach((sat, r) => { for (let k = 0; k < 3; k++) { if (sat[k] !== '1') continue; let e = k; while (sat[e + 1] === '1') e++; g.panel((e - k + 1) * p, p, x + (n * 4 + (k + e + 1) / 2 - w / 2) * p, y + (5 - r) * p, z, c); k = e; } }));
};
/** Türk bayrağı (iki yüz); x, z direğin yeri, y bayrağın ortası, direk boyu: 10 Kasım'da bez öteki bayraklarla birlikte yarıya iner. */
export const bayrak = (g: GeoBuilder, x: number, y: number, z: number, direk: number) => {
  for (const s of [1, -1]) { // Türk bayrağı, iki yüz
    const lev = (geo: THREE.BufferGeometry, dx: number, k: number, c: string) => g.add((s < 0 ? geo.rotateY(Math.PI) : geo).translate(x + dx, y, z + s * k), c, BAYRAK.isaret + direk * BAYRAK.boy);
    lev(new THREE.PlaneGeometry(0.24, 0.16), 0.125, 0.0005, '#e30a17'); lev(new THREE.CircleGeometry(0.04, 16), 0.085, 0.001, '#ffffff'); lev(new THREE.CircleGeometry(0.032, 16), 0.095, 0.0015, '#e30a17');
    lev(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, k) => { const a = Math.PI + k * Math.PI / 5, q = k % 2 ? 0.0085 : 0.022; return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q); }))), 0.142, 0.001, '#ffffff');
  }
};
/** Garajdaki araç: kabin +z'ye bakar. */
const arac = (g: GeoBuilder, x: number, z: number, merdiven: boolean) => {
  g.box(0.21, 0.13, 0.3, x, 0.075, z - 0.09, '#d63a28').box(0.2, 0.155, 0.13, x, 0.07, z + 0.135, '#e8412c');
  g.box(0.204, 0.055, 0.1, x, 0.15, z + 0.152, '#2f4a5e'); // ön cam
  g.panel(0.2, 0.022, x, 0.085, z + 0.2012, '#f4f4f0').panel(0.09, 0.03, x, 0.112, z + 0.2014, '#3a3f45');
  for (const s of [-1, 1]) { g.panel(0.03, 0.02, x + s * 0.078, 0.114, z + 0.2016, '#fff3c0', 1); yanPanel(g, 0.24, 0.05, x + 0.1056, 0.12, z - 0.09, '#c4c8cc'); g.box(0.05, 0.022, 0.03, x + s * 0.05, 0.225, z + 0.12, '#3f8cff');
    for (const q of [0.12, -0.05, -0.17]) g.add(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 9).rotateZ(Math.PI / 2).translate(x + s * 0.092, 0.06, z + q), '#26292d'); }
  if (merdiven) { for (const s of [-1, 1]) g.box(0.01, 0.012, 0.36, x + s * 0.032, 0.232, z - 0.06, '#dfe3e6'); for (let k = 0; k < 8; k++) g.box(0.06, 0.007, 0.008, x, 0.236, z - 0.22 + k * 0.044, '#dfe3e6'); }
};

/** Garajda duran araç (kökü yerde, burun +z). */
export function itfaiyeAraci(): THREE.BufferGeometry { const g = new GeoBuilder(); arac(g, 0, 0, true); return g.build(); }

/** İtfaiye: üç garaj (ikisi açık, içinde araç), üst kat, hortum kurutma kulesi, eğitim merdiveni, ön alan. */
export function itfaiye(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#b8b4ab');
  // Garaj holü: x -0.86..0.46, z -0.82..0.16
  const X0 = -0.86, X1 = 0.46, Z0 = -0.82, Z1 = 0.16, H = 0.5, EN = X1 - X0, OX = (X0 + X1) / 2, DZ = Z1 - Z0, OZ = (Z0 + Z1) / 2;
  g.add(new THREE.PlaneGeometry(EN - 0.06, DZ - 0.08).rotateX(-Math.PI / 2).translate(OX, 0.0215, OZ), '#8b8f94', 2); // gece içerisi ışıklı
  g.box(EN, H, 0.04, OX, 0.02, Z0 + 0.02, KIR).box(0.04, H, DZ, X0 + 0.02, 0.02, OZ, KIR).box(0.04, H, DZ, X1 - 0.02, 0.02, OZ, KIR);
  g.panel(EN - 0.08, H, OX, 0.02, Z0 + 0.0412, IC, 2); // arka duvarın içi: gece ışıklı
  const KAPI = 0.36, ORTA = [ITFAIYE_ARAC[0][0], ITFAIYE_ARAC[1][0], 0.22];
  for (const x of [-0.831, -0.41, 0.01, 0.431]) g.box(0.05, H, 0.06, x, 0.02, Z1 - 0.03, KREM);
  g.box(EN, 0.12, 0.08, OX, 0.42, Z1 - 0.03, KIR);
  ORTA.forEach((x, k) => {
    if (k < 2) { g.box(KAPI, 0.045, 0.03, x, 0.375, Z1 - 0.045, '#dfe3e6'); if (!KAMU_MODEL.garaj) arac(g, x, ITFAIYE_ARAC[k][1], true); g.box(0.2, 0.012, 0.05, x, 0.47, -0.3, '#fff3c8'); }
    else { g.box(KAPI, 0.4, 0.02, x, 0.02, Z1 - 0.04, '#e9ecee'); for (let r = 1; r < 5; r++) g.panel(KAPI, 0.006, x, 0.02 + r * 0.08, Z1 - 0.0292, '#b4babf'); for (let c = 0; c < 4; c++) g.panel(0.07, 0.05, x - 0.126 + c * 0.084, 0.275, Z1 - 0.029, CAM, 2); }
    yer(g, 0.016, 0.62, x - 0.19, 0.0232, 0.5, SARI); yer(g, 0.016, 0.62, x + 0.19, 0.0232, 0.5, SARI);
  });
  // Üst kat: dinlenme odası, geniş camlar, önde balkon
  g.box(EN + 0.04, 0.035, DZ + 0.06, OX, 0.52, OZ + 0.01, KOYU);
  g.box(EN, 0.36, DZ - 0.2, OX, 0.555, OZ - 0.1, KREM).box(EN + 0.05, 0.04, DZ - 0.15, OX, 0.915, OZ - 0.1, KOYU).box(EN - 0.06, 0.012, DZ - 0.26, OX, 0.955, OZ - 0.1, '#a9a498');
  const FZ = Z1 - 0.1988;
  for (let k = 0; k < 6; k++) { const x = X0 + 0.13 + k * 0.212; g.panel(0.15, 0.17, x, 0.635, FZ - 0.0002, '#ffffff').panel(0.13, 0.15, x, 0.645, FZ + 0.0008, CAM, 2).panel(0.008, 0.15, x, 0.645, FZ + 0.0018, '#ffffff'); }
  for (let k = 0; k < 3; k++) yanPanel(g, 0.13, 0.15, X1 + 0.0012, 0.645, -0.66 + k * 0.24, CAM, 2);
  const arka = (w: number, h: number, x: number, y: number, z: number, yon: number) => g.add(new THREE.PlaneGeometry(w, h).rotateY(yon).translate(x, y + h / 2, z), CAM, 2);
  for (let k = 0; k < 5; k++) arka(0.14, 0.15, X0 + 0.18 + k * 0.24, 0.645, Z0 - 0.0012, Math.PI);
  for (let k = 0; k < 4; k++) arka(0.2, 0.09, X0 + 0.2 + k * 0.31, 0.32, Z0 - 0.0012, Math.PI);
  for (let k = 0; k < 3; k++) arka(0.13, 0.15, X0 - 0.0012, 0.645, -0.66 + k * 0.24, -Math.PI / 2);
  g.box(EN, 0.008, 0.008, OX, 0.655, Z1 - 0.002, METAL); for (let k = 0; k < 12; k++) g.box(0.007, 0.1, 0.007, X0 + 0.01 + k * (EN - 0.02) / 11, 0.555, Z1 - 0.002, METAL);
  g.box(0.74, 0.15, 0.02, OX, 0.557, Z1 + 0.025, KIR); yazi(g, 'ITFAIYE', OX, 0.572, Z1 + 0.0362, 0.0195, '#ffffff');
  // Çatı: havalandırma, siren
  g.box(0.2, 0.09, 0.16, -0.5, 0.967, -0.5, '#c9ccce').box(0.14, 0.07, 0.12, -0.1, 0.967, -0.6, '#c9ccce').cylinder(0.012, 0.12, 0.2, 0.967, -0.15, METAL, 6);
  g.add(new THREE.ConeGeometry(0.05, 0.08, 9).rotateX(-Math.PI / 2).translate(0.2, 1.09, -0.13), SARI);
  // Yan bina: giriş, cam kapı, saçak
  g.box(0.42, 0.42, 0.5, 0.68, 0.02, -0.16, KREM).box(0.46, 0.035, 0.54, 0.68, 0.44, -0.16, KOYU);
  g.panel(0.17, 0.26, 0.64, 0.02, 0.0912, '#ffffff').panel(0.07, 0.235, 0.598, 0.024, 0.0922, CAM, 2).panel(0.07, 0.235, 0.682, 0.024, 0.0922, CAM, 2);
  g.box(0.24, 0.02, 0.12, 0.64, 0.3, 0.14, KIR).box(0.22, 0.012, 0.1, 0.64, 0.02, 0.14, BETON); g.panel(0.09, 0.12, 0.81, 0.13, 0.0912, CAM, 2);
  for (let k = 0; k < 2; k++) yanPanel(g, 0.13, 0.14, 0.8912, 0.15, -0.28 + k * 0.22, CAM, 2);
  // Hortum kurutma kulesi: önü açık, içinde asılı hortumlar
  const TX = 0.69, TZ = -0.64, T = 0.34, TH = 1.28;
  g.box(T, 0.44, T, TX, 0.02, TZ, KIR);
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.05, TH - 0.44, 0.05, TX + a * 0.145, 0.46, TZ + b * 0.145, KIR);
  g.box(T, TH - 0.44, 0.03, TX, 0.46, TZ - 0.155, KIR).box(0.03, TH - 0.44, T, TX - 0.155, 0.46, TZ, KIR);
  for (const y of [0.78, 1.12]) { g.box(T + 0.012, 0.035, 0.035, TX, y, TZ + 0.155, KREM).box(0.035, 0.035, T + 0.012, TX + 0.155, y, TZ, KREM); }
  [['#e8dcc0', -0.07], ['#e0b64a', -0.02], ['#e8dcc0', 0.03], ['#d8683a', 0.08]].forEach(([c, d], k) => { g.box(0.018, 0.7 - (k % 2) * 0.12, 0.018, TX + (d as number), 0.56 + (k % 2) * 0.12, TZ + 0.02 - k * 0.03, c as string); });
  g.box(T + 0.06, 0.05, T + 0.06, TX, 0.02 + TH, TZ, KOYU).add(new THREE.ConeGeometry(0.27, 0.16, 4).rotateY(Math.PI / 4).translate(TX, TH + 0.15, TZ), KOYU);
  g.cylinder(0.006, 0.14, TX, TH + 0.2, TZ, METAL, 4).box(0.03, 0.03, 0.03, TX, TH + 0.33, TZ, '#ff5a4a');
  // Eğitim merdiveni: kuleye dayalı
  for (const s of [-1, 1]) cubuk(g, [0.885, 0.02, TZ + 0.05 + s * 0.045], [0.868, 0.84, TZ + 0.05 + s * 0.045], 0.007, '#dfe3e6', 4);
  for (let k = 0; k < 11; k++) g.box(0.008, 0.008, 0.09, 0.884 - k * 0.0015, 0.07 + k * 0.07, TZ + 0.05, '#dfe3e6');
  // Ön alan: asfalt çıkış, sarı tarama, musluk, saksı, bayrak, kum kovaları
  yer(g, EN - 0.02, 0.77, OX, 0.0222, 0.555, ASFALT);
  for (let k = 0; k < 9; k++) yer(g, 0.02, 0.14, X0 + 0.13 + k * 0.133, 0.0234, 0.85, SARI, -0.6);
  yer(g, EN - 0.06, 0.012, OX, 0.0236, 0.775, SARI); yer(g, EN - 0.06, 0.012, OX, 0.0236, 0.925, SARI);
  g.cylinder(0.024, 0.075, 0.6, 0.02, 0.8, KIR, 8).add(new THREE.SphereGeometry(0.025, 8, 5).translate(0.6, 0.097, 0.8), KIR).box(0.075, 0.018, 0.018, 0.6, 0.062, 0.8, SARI).cylinder(0.032, 0.012, 0.6, 0.02, 0.8, KOYU, 8);
  yer(g, 0.4, 0.42, 0.72, 0.0222, 0.5, '#79b35a'); g.box(0.34, 0.07, 0.05, 0.72, 0.02, 0.33, '#3f8a3a');
  g.cylinder(0.018, 0.12, 0.8, 0.02, 0.52, '#7a5534', 6).add(new THREE.IcosahedronGeometry(0.1, 1).translate(0.8, 0.2, 0.52), '#4f9a3c').add(new THREE.IcosahedronGeometry(0.065, 1).translate(0.74, 0.17, 0.56), '#62b04a');
  g.cylinder(0.008, 0.46, -0.8, 0.955, -0.14, '#e4e6e8', 6);
  bayrak(g, -0.8, 1.325, -0.14, 0.5);
  g.box(0.02, 0.16, 0.22, -0.9, 0.02, 0.36, '#a8693a'); for (let k = 0; k < 3; k++) g.cylinder(0.022, 0.035, -0.873, 0.1, 0.29 + k * 0.07, KIR, 7);
  return g.build();
}

const BEYAZ = '#eef1f4', MAVI = '#2458b8', LACI = '#1c3a72', GRI = '#c9cfd6';
/** Önde duran iki ekip aracının yeri (burun +z). */
export const POLIS_ARAC: readonly (readonly [number, number])[] = [[-0.62, 0.47], [-0.3, 0.47]];
/** Ekip aracı: beyaz gövde, mavi şerit, tepe lambası (kökü yerde, burun +z). */
const ekipAraci = (g: GeoBuilder, x: number, z: number) => {
  g.box(0.16, 0.055, 0.35, x, 0.04, z, '#f6f8fa').box(0.162, 0.02, 0.352, x, 0.055, z, MAVI);
  g.add(new THREE.CylinderGeometry(0.088, 0.118, 0.055, 4).rotateY(Math.PI / 4).scale(0.9, 1, 1.3).translate(x, 0.122, z - 0.02), '#2f4a5e').box(0.108, 0.008, 0.15, x, 0.148, z - 0.02, '#f6f8fa');
  g.box(0.045, 0.02, 0.028, x - 0.026, 0.156, z - 0.02, '#e8332c').box(0.045, 0.02, 0.028, x + 0.026, 0.156, z - 0.02, '#2f6fff');
  g.panel(0.075, 0.022, x, 0.052, z + 0.1768, '#3a3f45');
  for (const s of [-1, 1]) { g.panel(0.032, 0.02, x + s * 0.058, 0.066, z + 0.1766, '#fff3c0', 1); for (const q of [0.11, -0.11]) g.add(new THREE.CylinderGeometry(0.034, 0.034, 0.026, 10).rotateZ(Math.PI / 2).translate(x + s * 0.072, 0.054, z + q), '#26292d').add(new THREE.CylinderGeometry(0.016, 0.016, 0.028, 7).rotateZ(Math.PI / 2).translate(x + s * 0.072, 0.054, z + q), '#b9bfc5'); }
};

/** Otoparkta duran ekip aracı (kökü yerde, burun +z). */
export function polisAraci(): THREE.BufferGeometry { const g = new GeoBuilder(); ekipAraci(g, 0, 0); return g.build(); }

/** Polis merkezi: mavi kuşaklı iki kat, camlı giriş, POLİS tabelası, çatıda anten, önde ekip araçları, nöbetçi kulübesi ve bariyer. */
export function polis(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#c2beb5');
  const pen = (w: number, h: number, x: number, y: number, z: number, yon: number) => g.add(new THREE.PlaneGeometry(w, h).rotateY(yon).translate(x, y + h / 2, z), CAM, 2);
  // Ana gövde: x -0.88..0.3, z -0.86..0.02, iki kat
  const X0 = -0.88, X1 = 0.3, Z0 = -0.86, Z1 = 0.02, EN = X1 - X0, OX = (X0 + X1) / 2, DZ = Z1 - Z0, OZ = (Z0 + Z1) / 2, H = 0.7;
  g.box(EN, H, DZ, OX, 0.02, OZ, BEYAZ).box(EN + 0.014, 0.07, DZ + 0.014, OX, 0.02, OZ, GRI);
  g.box(EN + 0.012, 0.075, DZ + 0.012, OX, 0.33, OZ, MAVI).box(EN + 0.014, 0.012, DZ + 0.014, OX, 0.414, OZ, MAVI);
  g.box(EN + 0.06, 0.04, DZ + 0.06, OX, 0.72, OZ, LACI).box(EN - 0.04, 0.012, DZ - 0.04, OX, 0.76, OZ, '#a9adb2');
  for (let k = 0; k < 6; k++) { const x = X0 + 0.11 + k * 0.176; for (const y of [0.13, 0.47]) { g.panel(0.132, 0.172, x, y - 0.006, Z1 + 0.0008, '#ffffff').panel(0.114, 0.154, x, y + 0.003, Z1 + 0.0018, CAM, 2).panel(0.007, 0.154, x, y + 0.003, Z1 + 0.0028, '#ffffff'); pen(0.114, 0.154, x, y, Z0 - 0.0012, Math.PI); } }
  for (let k = 0; k < 4; k++) for (const y of [0.13, 0.47]) { pen(0.114, 0.154, X0 - 0.0012, y, Z0 + 0.13 + k * 0.205, -Math.PI / 2); if (y > 0.4) pen(0.114, 0.154, X1 + 0.0012, y, Z0 + 0.13 + k * 0.205, Math.PI / 2); }
  // Giriş: öne çıkan camlı kule
  const GX = 0.5, GW = 0.46, G1 = 0.16;
  g.box(GW, 0.8, G1 - Z0 - 0.14, GX, 0.02, (G1 + Z0 + 0.14) / 2, '#3a62ad').box(GW + 0.05, 0.035, G1 - Z0 - 0.09, GX, 0.82, (G1 + Z0 + 0.14) / 2, BEYAZ);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) g.panel(0.088, 0.15, GX - 0.15 + c * 0.1, 0.37 + r * 0.165, G1 + 0.0012, CAM, 2);
  g.panel(0.2, 0.27, GX, 0.02, G1 + 0.0008, '#ffffff').panel(0.085, 0.25, GX - 0.046, 0.024, G1 + 0.0018, CAM, 2).panel(0.085, 0.25, GX + 0.046, 0.024, G1 + 0.0018, CAM, 2);
  for (const s of [-1, 1]) g.panel(0.07, 0.25, GX + s * 0.155, 0.024, G1 + 0.0018, CAM, 2);
  for (let k = 0; k < 3; k++) for (const y of [0.13, 0.47]) pen(0.12, 0.17, GX + GW / 2 + 0.0012, y, -0.6 + k * 0.25, Math.PI / 2);
  g.box(0.42, 0.022, 0.2, GX, 0.315, G1 + 0.09, MAVI); for (const s of [-1, 1]) g.cylinder(0.011, 0.295, GX + s * 0.18, 0.02, G1 + 0.17, '#e4e6e8', 7);
  g.box(0.44, 0.014, 0.24, GX, 0.02, G1 + 0.11, '#dcd8ce').box(0.36, 0.01, 0.06, GX, 0.02, G1 + 0.255, '#dcd8ce');
  // Tabela
  g.box(0.5, 0.15, 0.025, -0.5, 0.735, Z1 + 0.012, MAVI); yazi(g, 'POLIS', -0.5, 0.75, Z1 + 0.0256, 0.0195, '#ffffff');
  // Çatı: kafes anten, çanak, havalandırma
  const AX = -0.62, AZ = -0.62;
  for (let k = 0; k < 3; k++) { const a = k * 2.094, b = a + 2.094, p = (q: number, r: number, y: number): V => [AX + Math.cos(q) * r, y, AZ + Math.sin(q) * r]; cubuk(g, p(a, 0.05, 0.77), p(a, 0.014, 1.02), 0.005, '#d84a3a', 4); for (let n = 0; n < 3; n++) { const y = 0.79 + n * 0.075, r = 0.047 - n * 0.011; cubuk(g, p(a, r, y), p(b, r - 0.008, y + 0.06), 0.0032, '#e8eaec', 3); } }
  g.cylinder(0.004, 0.07, AX, 1.02, AZ, METAL, 4).box(0.022, 0.018, 0.022, AX, 1.07, AZ, '#ff5a4a');
  g.add(new THREE.SphereGeometry(0.075, 12, 5, 0, Math.PI * 2, 0, 0.95).rotateX(2.2).translate(-0.3, 0.9, -0.62), '#f1f3f5').cylinder(0.008, 0.09, -0.3, 0.77, -0.6, METAL, 5);
  g.box(0.18, 0.07, 0.14, 0.05, 0.772, -0.6, '#c9ccce').box(0.13, 0.055, 0.12, -0.05, 0.772, -0.3, '#c9ccce');
  // Ön alan: otopark, çizgiler, bariyer, nöbetçi kulübesi
  yer(g, 1.0, 0.78, -0.42, 0.0222, 0.55, ASFALT);
  for (let k = 0; k < 4; k++) yer(g, 0.012, 0.42, -0.78 + k * 0.32, 0.0234, 0.47, '#f4f4f0');
  yer(g, 0.972, 0.012, -0.41, 0.0236, 0.26, '#f4f4f0');
  if (!KAMU_MODEL.garaj) POLIS_ARAC.forEach(([x, z]) => ekipAraci(g, x, z));
  const KX = 0.2, KZ = 0.76;
  g.box(0.15, 0.24, 0.15, KX, 0.02, KZ, BEYAZ).box(0.153, 0.035, 0.153, KX, 0.07, KZ, MAVI).box(0.19, 0.022, 0.19, KX, 0.26, KZ, LACI);
  for (const y of [0, Math.PI]) pen(0.11, 0.09, KX, 0.145, KZ + (y ? -0.0762 : 0.0762), y); for (const s of [-1, 1]) pen(0.11, 0.09, KX + s * 0.0762, 0.145, KZ, s * Math.PI / 2);
  g.box(0.028, 0.1, 0.028, 0.09, 0.02, 0.86, '#f2c230'); for (let k = 0; k < 9; k++) g.box(0.1, 0.018, 0.014, 0.05 - k * 0.1, 0.1, 0.86, k % 2 ? '#ffffff' : '#e8332c'); g.box(0.02, 0.09, 0.02, -0.86, 0.02, 0.86, '#e4e6e8');
  // Bahçe, bayrak, saksılar
  yer(g, 0.52, 0.42, 0.65, 0.0222, 0.7, '#79b35a'); for (const [w, d, x, z] of [[0.52, 0.03, 0.65, 0.9], [0.03, 0.39, 0.895, 0.7]]) g.box(w, 0.06, d, x, 0.02, z, '#3f8a3a');
  g.cylinder(0.009, 1.0, 0.48, 0.02, 0.62, '#e4e6e8', 6); bayrak(g, 0.48, 0.93, 0.62, 1);
  g.cylinder(0.016, 0.1, 0.78, 0.02, 0.72, '#7a5534', 6).add(new THREE.IcosahedronGeometry(0.09, 1).translate(0.78, 0.18, 0.72), '#4f9a3c').add(new THREE.IcosahedronGeometry(0.06, 1).translate(0.72, 0.15, 0.76), '#62b04a');
  for (const s of [-1, 1]) g.cylinder(0.034, 0.05, GX + s * 0.17, 0.034, G1 + 0.09, '#b5653a', 8).add(new THREE.IcosahedronGeometry(0.042, 1).translate(GX + s * 0.17, 0.115, G1 + 0.09), '#3f8a3a');
  return g.build();
}

const TAS = '#efe6d2', TAS_A = '#faf6ec', TAS_K = '#cdbf9f', KURSUN = '#7d9a8a', CATI = '#a4523a';
/** Dilimli sütun: kaide, gövde, başlık. */
const sutun = (g: GeoBuilder, x: number, z: number, y: number, h: number, r = 0.036) => {
  g.box(r * 2.7, 0.022, r * 2.7, x, y, z, TAS_K).add(new THREE.CylinderGeometry(r * 0.86, r, h - 0.06, 10, 1, true).translate(x, y + 0.022 + (h - 0.06) / 2, z), TAS_A);
  g.add(new THREE.CylinderGeometry(r * 1.25, r * 0.86, 0.018, 10).translate(x, y + h - 0.029, z), TAS_A).box(r * 2.8, 0.02, r * 2.8, x, y + h - 0.02, z, TAS_A);
};

/** Kuledeki saatin ortası: y yükseklik, z kulenin ekseni, on eksenden yüze uzaklık. */
export const KULE_SAATI = { y: 1.2, z: -0.36, on: 0.145 };

/** Belediye: iki katlı taş bina, sütunlu ve üçgen alınlıklı giriş, geniş merdiven, dört yüzü saatli kule, ön meydan. */
export function belediye(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#b3a88e').box(1.9, 0.02, 1.9, 0, 0, 0, '#dccfae');
  // Gövde: z -0.86..0.06; ortası biraz önde
  const EN = 1.62, Z0 = -0.86, Z1 = 0.06, DZ = Z1 - Z0, OZ = (Z0 + Z1) / 2, H = 0.78, ZEM = 0.09;
  g.box(EN + 0.05, ZEM, DZ + 0.05, 0, 0.02, OZ, TAS_K).box(EN, H - ZEM, DZ, 0, 0.02 + ZEM, OZ, TAS);
  g.box(EN + 0.02, 0.022, DZ + 0.02, 0, 0.45, OZ, TAS_A).box(EN + 0.07, 0.035, DZ + 0.07, 0, 0.8, OZ, TAS_A).box(EN + 0.03, 0.03, DZ + 0.03, 0, 0.775, OZ, TAS_K);
  // Kırma çatı
  const cati = new THREE.CylinderGeometry(Math.SQRT1_2, 1, 1, 4, 1).rotateY(Math.PI / 4), cp = cati.getAttribute('position');
  for (let k = 0; k < cp.count; k++) { const ust = cp.getY(k) > 0, sx = Math.sign(cp.getX(k)), sz = Math.sign(cp.getZ(k)), orta = Math.abs(cp.getX(k)) < 1e-6; cp.setXYZ(k, orta ? 0 : sx * (ust ? 0.52 : EN / 2 + 0.01), ust ? 0.985 : 0.835, OZ + (orta ? 0 : sz * (ust ? 0.17 : DZ / 2 + 0.01))); }
  g.add(cati, CATI);
  // Pencereler: çerçeve, denizlik; üst katta küçük alınlık
  const pencere = (x: number, y: number, z: number, yon: number, h: number, alinlik: boolean) => {
    const P = (w: number, b: number, dy: number, d: number, c: string, glow = 0) => g.add(new THREE.PlaneGeometry(w, b).translate(0, dy + b / 2, d).rotateY(yon).translate(x, y, z), c, glow);
    P(0.128, h + 0.026, -0.012, 0.0012, TAS_A); P(0.096, h, 0, 0.0022, CAM, 2); P(0.007, h, 0, 0.0032, TAS_A); P(0.096, 0.007, h * 0.62, 0.0032, TAS_A);
    g.add(new THREE.BoxGeometry(0.145, 0.014, 0.022).translate(0, -0.018, 0.01).rotateY(yon).translate(x, y, z), TAS_A);
    if (alinlik) g.add(new THREE.BoxGeometry(0.145, 0.016, 0.024).translate(0, h + 0.022, 0.011).rotateY(yon).translate(x, y, z), TAS_A);
  };
  for (const y of [0.165, 0.525]) {
    for (const x of [-0.7, -0.52, 0.52, 0.7]) pencere(x, y, Z1, 0, y > 0.3 ? 0.19 : 0.21, y > 0.3);
    for (let k = 0; k < 7; k++) pencere(-0.66 + k * 0.22, y, Z0, Math.PI, 0.19, false);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) pencere(s * EN / 2, y, Z0 + 0.14 + k * 0.213, s * Math.PI / 2, 0.19, y > 0.3);
  }
  // Giriş: altı sütun, saçak ve üçgen alınlık
  const PZ = 0.27, PW = 0.8, KAT = 0.11;
  g.box(PW + 0.04, KAT - 0.02, PZ - Z1 + 0.05, 0, 0.02, (PZ + Z1) / 2 + 0.025, TAS_K);
  for (let k = 0; k < 6; k++) sutun(g, -PW / 2 + 0.055 + k * (PW - 0.11) / 5, PZ - 0.005, KAT, 0.6, 0.032);
  g.box(PW, 0.075, PZ - Z1 + 0.05, 0, KAT + 0.6, (PZ + Z1) / 2 + 0.025, TAS_A).box(PW + 0.05, 0.022, PZ - Z1 + 0.075, 0, KAT + 0.675, (PZ + Z1) / 2 + 0.03, TAS_K);
  const uc = (w: number, h: number, d: number) => new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]), { depth: d, bevelEnabled: false });
  g.add(uc(PW + 0.05, 0.17, PZ - Z1 + 0.06).translate(0, KAT + 0.697, Z1 + 0.005), TAS_A);
  g.add(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.3, 0), new THREE.Vector2(0.3, 0), new THREE.Vector2(0, 0.12)])).translate(0, KAT + 0.715, PZ + 0.0665), '#dccb9f');
  for (const s of [-1, 1]) { const b = Math.hypot(0.425, 0.17); g.add(new THREE.BoxGeometry(b + 0.02, 0.014, PZ - Z1 + 0.08).rotateZ(-s * Math.atan2(0.17, 0.425)).translate(s * 0.2145, KAT + 0.79, (PZ + Z1) / 2 + 0.035), CATI); }
  yazi(g, 'BELEDIYE', 0, KAT + 0.6055, PZ + 0.0512, 0.0115, '#6e5a34');
  // Sütunların arkasında kapı ve yan camlar
  g.panel(0.2, 0.36, 0, KAT, Z1 + 0.0012, TAS_A); for (const s of [-1, 1]) { g.panel(0.08, 0.27, s * 0.043, KAT, Z1 + 0.0022, '#7a4a2a').panel(0.052, 0.1, s * 0.043, KAT + 0.135, Z1 + 0.0032, CAM, 2); }
  g.panel(0.17, 0.06, 0, KAT + 0.285, Z1 + 0.0022, CAM, 2);
  for (const s of [-1, 1]) for (const x of [0.17, 0.3]) { g.panel(0.092, 0.24, s * x, KAT + 0.04, Z1 + 0.0012, TAS_A).panel(0.072, 0.22, s * x, KAT + 0.05, Z1 + 0.0022, CAM, 2); }
  for (let k = 0; k < 5; k++) g.panel(0.092, 0.17, -0.3 + k * 0.15, 0.525, Z1 + 0.0012, TAS_A).panel(0.072, 0.15, -0.3 + k * 0.15, 0.535, Z1 + 0.0022, CAM, 2);
  // Geniş merdiven ve yan duvarları
  for (let k = 0; k < 5; k++) g.box(0.66, 0.018, 0.2 - k * 0.04, 0, 0.02 + k * 0.018, PZ + 0.045 + (0.2 - k * 0.04) / 2, k % 2 ? '#e9e0c8' : TAS_A);
  for (const s of [-1, 1]) { g.box(0.06, 0.075, 0.23, s * 0.365, 0.02, PZ + 0.155, TAS_K).box(0.075, 0.014, 0.245, s * 0.365, 0.095, PZ + 0.155, TAS_A); g.cylinder(0.022, 0.034, s * 0.365, 0.109, PZ + 0.23, TAS_K, 8).add(new THREE.IcosahedronGeometry(0.034, 1).translate(s * 0.365, 0.165, PZ + 0.23), '#4f9a3c'); }
  // Saat kulesi: dört yüzde saat, küçük kubbe
  const KZ = KULE_SAATI.z, W = KULE_SAATI.on * 2;
  g.box(W, 0.42, W, 0, 0.9, KZ, TAS).box(W + 0.04, 0.02, W + 0.04, 0, 1.06, KZ, TAS_A).box(W + 0.05, 0.03, W + 0.05, 0, 1.32, KZ, TAS_A);
  for (let q = 0; q < 4; q++) {
    const yon = q * Math.PI / 2, P = (geo: THREE.BufferGeometry, d: number, c: string, glow = 0) => g.add(geo.translate(0, KULE_SAATI.y, W / 2 + d).rotateY(yon).translate(0, 0, KZ), c, glow);
    P(new THREE.CircleGeometry(0.098, 20), 0.0012, '#6e5a34'); P(new THREE.CircleGeometry(0.086, 20), 0.0022, '#fffdf4', 2);
    for (let k = 0; k < 12; k++) P(new THREE.PlaneGeometry(0.006, k % 3 ? 0.01 : 0.018).translate(0, 0.072, 0).rotateZ(k * Math.PI / 6), 0.003, '#3a3226');
    if (!KAMU_MODEL.saat) { P(new THREE.PlaneGeometry(0.01, 0.048).translate(0, 0.02, 0).rotateZ(1.05), 0.0036, '#2a241a'); P(new THREE.PlaneGeometry(0.007, 0.07).translate(0, 0.031, 0).rotateZ(-1.05), 0.0042, '#2a241a'); }
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(0.03, 0.26, 0.03, a * (W / 2 - 0.004), 1.07, KZ + b * (W / 2 - 0.004), TAS_A);
  g.cylinder(0.125, 0.05, 0, 1.35, KZ, TAS_A, 12).add(new THREE.SphereGeometry(0.13, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 1.4, KZ), KURSUN).cylinder(0.006, 0.13, 0, 1.52, KZ, '#c9a33a', 5).add(new THREE.SphereGeometry(0.014, 7, 5).translate(0, 1.65, KZ), '#e8c14a');
  // Ön meydan: döşeme deseni, tarhlar, bank, fener, bayrak
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) if ((i + j) % 2) yer(g, 0.098, 0.098, -0.4 + i * 0.1, 0.0218, 0.6 + j * 0.1 - 0.02, '#c9b88f');
  for (const s of [-1, 1]) {
    yer(g, 0.4, 0.62, s * 0.715, 0.0222, 0.58, '#79b35a');
    for (const [w, d, x, z] of [[0.4, 0.028, 0.715, 0.9], [0.4, 0.028, 0.715, 0.26], [0.028, 0.62, 0.915, 0.58]] as const) g.box(w, 0.055, d, s * x, 0.02, z, '#3f8a3a');
    g.add(new THREE.CylinderGeometry(0.085, 0.09, 0.024, 12).translate(s * 0.66, 0.032, 0.74), '#8a6a45');
    for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.072 * Math.sqrt((k + 0.4) / 11); g.add(new THREE.IcosahedronGeometry(0.017, 0).translate(s * 0.66 + Math.cos(a) * r, 0.056, 0.74 + Math.sin(a) * r), ['#e8524a', '#f7f3ea', '#f2c230'][k % 3]); }
    g.cylinder(0.014, 0.1, s * 0.76, 0.02, 0.42, '#7a5534', 6).add(new THREE.ConeGeometry(0.075, 0.3, 9).translate(s * 0.76, 0.25, 0.42), '#2f7a44');
    g.box(0.05, 0.012, 0.17, s * 0.49, 0.06, 0.6, '#a8693a').box(0.012, 0.05, 0.17, s * 0.516, 0.072, 0.6, '#a8693a'); for (const q of [-0.06, 0.06]) g.box(0.045, 0.04, 0.012, s * 0.49, 0.02, 0.6 + q, '#3a4a46');
    g.cylinder(0.016, 0.02, s * 0.49, 0.02, 0.84, '#3a4a46', 7).cylinder(0.006, 0.19, s * 0.49, 0.03, 0.84, '#3a4a46', 5).add(new THREE.SphereGeometry(0.024, 8, 6).translate(s * 0.49, 0.235, 0.84), '#fff3cf', 2);
  }
  g.cylinder(0.009, 0.98, 0.7, 0.02, 0.86, '#e4e6e8', 6); bayrak(g, 0.7, 0.9, 0.86, 0.98);
  return g.build();
}
