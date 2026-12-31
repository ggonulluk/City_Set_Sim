import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * İtfaiye, polis ve belediyenin ayrıntılı modelleri (SORULAR 313, docs/plan-kamu-model.md). Uzakta eski sade modeller çizilir
 * (`LOD.bina`). Biri false olursa o parça eski hâline döner. garaj: araçlar göreve çıkınca yerleri boşalır (garajView);
 * false ise araçlar modelde sabit durur.
 */
export const KAMU_MODEL = { itfaiye: true, garaj: true };
/** Garajdaki iki aracın yeri (binanın yerel ekseni, burun +z). */
export const ITFAIYE_ARAC: readonly (readonly [number, number])[] = [[-0.62, 0.02], [-0.2, -0.2]];

const KIR = '#d2402e', KOYU = '#8e2a1f', KREM = '#efe9dc', BETON = '#c3beb3', ASFALT = '#6a6f76', SARI = '#f2c230', CAM = '#8fc1de', METAL = '#9aa3aa', IC = '#d9d3c4';
type V = [number, number, number];
const cubuk = (g: GeoBuilder, a: V, b: V, r: number, c: string, n = 5) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(new THREE.CylinderGeometry(r, r, d.length(), n, 1).applyQuaternion(q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c);
};
/** Yandan bakan pencere: +x yüzü. */
const yanPanel = (g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, c: string, glow = 0) => g.add(new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2).translate(x, y + h / 2, z), c, glow);
const yer = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, c: string, a = 0) => g.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).rotateY(a).translate(x, y, z), c);
/** 3 x 5 noktalı harfler; yan yana noktalar tek şerit olur. */
const HARF: Record<string, string[]> = { I: ['010', '000', '010', '010', '010', '010'], T: ['000', '111', '010', '010', '010', '010'], F: ['000', '111', '100', '110', '100', '100'], A: ['000', '010', '101', '111', '101', '101'], Y: ['000', '101', '101', '010', '010', '010'], E: ['000', '111', '100', '110', '100', '111'] };
const yazi = (g: GeoBuilder, s: string, x: number, y: number, z: number, p: number, c: string) => {
  const w = s.length * 4 - 1;
  [...s].forEach((h, n) => HARF[h].forEach((sat, r) => { for (let k = 0; k < 3; k++) { if (sat[k] !== '1') continue; let e = k; while (sat[e + 1] === '1') e++; g.panel((e - k + 1) * p, p, x + (n * 4 + (k + e + 1) / 2 - w / 2) * p, y + (5 - r) * p, z, c); k = e; } }));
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
  for (const s of [1, -1]) { // Türk bayrağı, iki yüz
    const lev = (geo: THREE.BufferGeometry, dx: number, k: number, c: string) => g.add((s < 0 ? geo.rotateY(Math.PI) : geo).translate(-0.8 + dx, 1.325, -0.14 + s * k), c);
    lev(new THREE.PlaneGeometry(0.24, 0.16), 0.125, 0.0005, '#e30a17'); lev(new THREE.CircleGeometry(0.04, 16), 0.085, 0.001, '#ffffff'); lev(new THREE.CircleGeometry(0.032, 16), 0.095, 0.0015, '#e30a17');
    lev(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, k) => { const a = Math.PI + k * Math.PI / 5, q = k % 2 ? 0.0085 : 0.022; return new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q); }))), 0.142, 0.001, '#ffffff');
  }
  g.box(0.02, 0.16, 0.22, -0.9, 0.02, 0.36, '#a8693a'); for (let k = 0; k < 3; k++) g.cylinder(0.022, 0.035, -0.873, 0.1, 0.29 + k * 0.07, KIR, 7);
  return g.build();
}
