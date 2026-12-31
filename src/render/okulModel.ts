import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { harfH } from './isaret';
import { bayrak, cubuk, yazi, yer } from './kamuModel';

/** İlkokul ve hastanenin ayrıntılı modelleri (SORULAR 316). Uzakta aynı biçimin sadesi çizilir (`LOD.bina`). Biri false olursa o yapı her uzaklıkta eski hâline döner. ambulans: göreve çıkınca kapıdaki yeri boşalır (garajView); false ise araç modelde sabit durur. */
export const OKUL_MODEL = { okul: true, hastane: true, ambulans: true };

const CAM = '#8fc1de', METAL = '#9aa3aa', BEYAZ = '#f7f8f8';
/** Çerçeveli pencere; `yon` 0 ön, 1 sağ, 2 arka, 3 sol. (x, z) camın ortası, y altı. */
export const cam = (g: GeoBuilder, w: number, h: number, x: number, y: number, z: number, yon = 0, cer: string | null = '#ffffff', c = CAM, bol = 1) => {
  const a = (yon * Math.PI) / 2, nx = Math.sin(a), nz = Math.cos(a);
  const lev = (ww: number, hh: number, dx: number, yy: number, o: number, cc: string, glow = 0) => g.add(new THREE.PlaneGeometry(ww, hh).rotateY(a).translate(x + nx * o + nz * dx, yy + hh / 2, z + nz * o - nx * dx), cc, glow);
  if (cer) lev(w + 0.022, h + 0.022, 0, y - 0.011, 0.001, cer);
  lev(w, h, 0, y, 0.002, c, 2);
  if (cer) for (let k = 1; k <= bol; k++) lev(0.008, h, -w / 2 + (k * w) / (bol + 1), y, 0.003, cer);
};
/** Kırma çatı: mahya uzun kenar boyunca, saçaklı. */
export const kirma = (g: GeoBuilder, w: number, d: number, h: number, x: number, y: number, z: number, c: string) => {
  const X = w / 2, Z = d / 2, m = Math.max(0, Math.abs(w - d) / 2), A = w >= d ? [-m, 0] : [0, -m], B = [-A[0], -A[1]];
  const p = [[-X, 0, Z], [X, 0, Z], [X, 0, -Z], [-X, 0, -Z], [A[0], h, A[1]], [B[0], h, B[1]]], yz = w >= d ? [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4]] : [[1, 2, 4], [1, 4, 5], [0, 1, 5], [3, 0, 5], [3, 5, 4], [2, 3, 4]];
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(yz.flatMap((t) => t.flatMap((k) => p[k])), 3)); b.computeVertexNormals();
  g.add(b.translate(x, y, z), c);
};
export const agac = (g: GeoBuilder, x: number, z: number, s: number, c = '#4f9a3c', c2 = '#62b04a') => {
  g.cylinder(0.02 * s, 0.17 * s, x, 0.02, z, '#7a5534', 6).add(new THREE.IcosahedronGeometry(0.13 * s, 1).translate(x, 0.02 + 0.27 * s, z), c).add(new THREE.IcosahedronGeometry(0.085 * s, 1).translate(x + 0.08 * s, 0.02 + 0.21 * s, z + 0.05 * s), c2);
};
export const bank = (g: GeoBuilder, x: number, z: number, don = 0) => {
  const p = new GeoBuilder().box(0.2, 0.012, 0.028, 0, 0.055, 0.018, '#b9834f').box(0.2, 0.012, 0.028, 0, 0.055, -0.018, '#b9834f').box(0.2, 0.04, 0.01, 0, 0.085, -0.04, '#b9834f');
  for (const s of [-0.075, 0.075]) p.box(0.014, 0.055, 0.07, s, 0, -0.004, '#4a5056');
  g.addBuilt(p.build().rotateY(don).translate(x, 0.02, z));
};

/** İlkokul: L biçimli iki kat, kiremit çatı, saatli giriş, bahçede basket sahası, seksek, bayrak ve bisikletlik. */
export function okul(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#a5d07e');
  const D = '#f4c56a', K = '#fbf3e0', S = '#e2703a', C = '#c4543a', TAS = '#d9d2c2';
  // Ana kanat x -0.9..0.5, yan kanat x 0.5..0.9; taş subasman, kat silmesi, saçak
  const ana = [1.4, 0.5, -0.2, -0.62], yan = [0.42, 0.9, 0.7, -0.42];
  for (const [w, d, x, z] of [ana, yan]) {
    g.box(w + 0.02, 0.07, d + 0.02, x, 0.02, z, TAS).box(w, 0.6, d, x, 0.09, z, D).box(w + 0.014, 0.022, d + 0.014, x, 0.375, z, K).box(w + 0.07, 0.03, d + 0.07, x, 0.68, z, K);
    kirma(g, w + 0.09, d + 0.09, 0.17, x, 0.71, z, C);
  }
  // Sınıf pencereleri: iki katta, altlarında renkli dolgular
  const RENK = ['#4f9fc4', '#e2703a', '#6fae4f', '#d9a92e'];
  for (const [q, y] of [0.155, 0.43].entries()) {
    for (let k = 0; k < 4; k++) { cam(g, 0.19, 0.16, -0.78 + k * 0.235, y, -0.37); if (q) g.panel(0.21, 0.03, -0.78 + k * 0.235, y - 0.043, -0.3685, RENK[k]); }
    for (let k = 0; k < 3; k++) cam(g, 0.19, 0.16, 0.91, y, -0.7 + k * 0.28, 1);
    cam(g, 0.24, 0.16, 0.7, y, 0.03, 0, '#ffffff', CAM, 2);
    for (let k = 0; k < 5; k++) cam(g, 0.17, 0.14, -0.72 + k * 0.29, y, -0.87, 2);
    cam(g, 0.2, 0.14, -0.9, y, -0.62, 3);
    cam(g, 0.16, 0.16, 0.49, y, -0.12, 3);
  }
  // Giriş: öne çıkan alınlık, saat, çift kapı, basamak ve saçak
  const ex = 0.2;
  g.box(0.34, 0.76, 0.1, ex, 0.02, -0.33, K);
  g.add(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 0.55, 1).translate(ex, 0.835, -0.33), C);
  g.add(new THREE.CircleGeometry(0.062, 16).translate(ex, 0.68, -0.2785), '#3f5a6b').add(new THREE.CircleGeometry(0.052, 16).translate(ex, 0.68, -0.2775), '#ffffff');
  g.panel(0.007, 0.036, ex, 0.68, -0.2765, '#2f3a42').add(new THREE.PlaneGeometry(0.03, 0.007).translate(ex + 0.013, 0.68, -0.276), '#2f3a42');
  g.box(0.3, 0.095, 0.012, ex, 0.455, -0.275, S); yazi(g, 'OKUL', ex, 0.466, -0.2685, 0.0145, '#ffffff');
  g.panel(0.2, 0.27, ex, 0.05, -0.2795, '#8a4a2a'); for (const s of [-1, 1]) { g.panel(0.082, 0.17, ex + s * 0.046, 0.125, -0.2785, CAM, 2); g.box(0.008, 0.05, 0.008, ex + s * 0.012, 0.12, -0.276, '#f2d27a'); }
  g.box(0.34, 0.022, 0.15, ex, 0.35, -0.21, S); for (const s of [-1, 1]) cubuk(g, [ex + s * 0.145, 0.05, -0.15], [ex + s * 0.145, 0.35, -0.15], 0.009, K, 6);
  g.box(0.4, 0.03, 0.18, ex, 0.02, -0.2, TAS).box(0.46, 0.015, 0.24, ex, 0.02, -0.18, '#c6bfae');
  // Bahçe: taş yol, turuncu basket sahası, seksek
  yer(g, 0.2, 1.02, ex, 0.0222, 0.43, '#d8cdb4');
  yer(g, 0.88, 0.62, -0.42, 0.0222, 0.52, '#4f8fb8'); yer(g, 0.8, 0.54, -0.42, 0.0232, 0.52, '#dd7a45');
  for (const s of [-1, 1]) { yer(g, 0.8, 0.01, -0.42, 0.0242, 0.52 + s * 0.255, '#ffffff'); yer(g, 0.01, 0.52, -0.42 + s * 0.395, 0.0242, 0.52, '#ffffff'); yer(g, 0.15, 0.16, -0.42 + s * 0.315, 0.0238, 0.52, '#4f8fb8'); }
  yer(g, 0.01, 0.52, -0.42, 0.0242, 0.52, '#ffffff'); g.add(new THREE.RingGeometry(0.075, 0.085, 18).rotateX(-Math.PI / 2).translate(-0.42, 0.0244, 0.52), '#ffffff');
  for (const s of [-1, 1]) {
    const x = -0.42 + s * 0.43;
    cubuk(g, [x, 0.02, 0.52], [x, 0.3, 0.52], 0.01, '#5a6670', 6); g.box(0.012, 0.1, 0.16, x - s * 0.02, 0.27, 0.52, '#ffffff').box(0.014, 0.035, 0.05, x - s * 0.021, 0.285, 0.52, S);
    g.add(new THREE.TorusGeometry(0.03, 0.005, 4, 10).rotateX(Math.PI / 2).translate(x - s * 0.058, 0.285, 0.52), S);
  }
  g.add(new THREE.IcosahedronGeometry(0.02, 1).translate(-0.3, 0.043, 0.62), '#e0682a');
  for (const [k, [a, b]] of ([[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [-0.5, 4], [0.5, 4]] as const).entries()) { yer(g, 0.056, 0.056, 0.4 + a * 0.06, 0.0232, 0.86 - b * 0.06, '#ffffff'); yer(g, 0.046, 0.046, 0.4 + a * 0.06, 0.0242, 0.86 - b * 0.06, RENK[k % 4]); }
  // Bayrak, çiçekli çalılar, ağaçlar, bank, bisikletlik
  g.cylinder(0.03, 0.03, 0.54, 0.02, 0.2, TAS, 10).cylinder(0.009, 0.86, 0.54, 0.02, 0.2, '#e4e6e8', 6); bayrak(g, 0.54, 0.78, 0.2, 0.86);
  for (let k = 0; k < 5; k++) { const x = -0.8 + k * 0.15; g.add(new THREE.IcosahedronGeometry(0.05, 0).scale(1.2, 0.8, 0.8).translate(x, 0.05, -0.3), k % 2 ? '#4f9a3c' : '#5fae48'); g.add(new THREE.OctahedronGeometry(0.017, 0).translate(x + 0.02, 0.092, -0.28), ['#e8412c', '#f2c230', '#ffffff'][k % 3]); }
  agac(g, 0.78, 0.8, 1.1); agac(g, -0.8, 0.05, 1, '#5aa646', '#74bd58'); bank(g, 0.72, 0.52); bank(g, -0.4, 0.09);
  for (let k = 0; k < 4; k++) g.add(new THREE.TorusGeometry(0.04, 0.005, 4, 8, Math.PI).translate(0, 0.02, 0).rotateY(Math.PI / 2).translate(0.52 + k * 0.05, 0.02, 0.68), METAL);
  // Bahçe duvarı ve parmaklık, açık kapı
  for (const [x0, x1] of [[-0.94, 0.08], [0.32, 0.94]]) { const w = x1 - x0, m = (x0 + x1) / 2, n = Math.round(w / 0.085); g.box(w, 0.045, 0.03, m, 0.02, 0.93, TAS).box(w, 0.01, 0.012, m, 0.15, 0.93, '#3f7a9b'); for (let k = 0; k <= n; k++) g.box(0.008, 0.095, 0.008, x0 + (k * w) / n, 0.06, 0.93, '#3f7a9b'); }
  for (const x of [0.08, 0.32]) g.box(0.05, 0.19, 0.05, x, 0.02, 0.92, K).box(0.064, 0.016, 0.064, x, 0.21, 0.92, S);
  return g.build();
}

const MAVI = '#2f6fb8', KIRMIZI = '#d9382c';
/** Acilin önünde duran ambulansın yeri (burun +z). */
export const HASTANE_ARAC: readonly (readonly [number, number])[] = [[0.62, 0.45]];
/** Kapıda duran ambulans (kökü yerde, burun +z). */
export function ambulansAraci(): THREE.BufferGeometry { const g = new GeoBuilder(); ambulans(g, 0, 0); return g.build(); }
/** Ambulans (kökü yerde, burun +z): beyaz kasa, kırmızı şerit, mavi tepe lambası. Haç yok: korunan işaret. */
const ambulans = (g: GeoBuilder, x: number, z: number) => {
  g.box(0.17, 0.15, 0.25, x, 0.05, z - 0.07, BEYAZ).box(0.165, 0.075, 0.12, x, 0.05, z + 0.11, BEYAZ);
  g.add(new THREE.BoxGeometry(0.155, 0.075, 0.075).rotateX(-0.35).translate(x, 0.145, z + 0.062), '#2f4a5e').box(0.172, 0.028, 0.252, x, 0.095, z - 0.07, KIRMIZI);
  g.box(0.12, 0.018, 0.03, x, 0.2, z + 0.02, '#2f8fff'); g.panel(0.13, 0.024, x, 0.06, z + 0.1712, '#3a3f45');
  for (const s of [-1, 1]) { g.panel(0.028, 0.018, x + s * 0.062, 0.09, z + 0.1714, '#fff3c0', 1); for (const q of [0.1, -0.12]) g.add(new THREE.CylinderGeometry(0.034, 0.034, 0.024, 10).rotateZ(Math.PI / 2).translate(x + s * 0.077, 0.054, z + q), '#26292d'); }
};
/** Hastane: beş katlı yatak kulesi, çatıda helikopter pisti ve H levhası, camlı giriş, ayrı acil kapısı ve önünde ambulans. */
export function hastane(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#cfd3d4');
  // Kule x -0.88..0.34, z -0.88..-0.26; beş kat, her katta mavi-gri kuşak ve pencere sırası
  const TX = -0.27, TZ = -0.57, W = 1.22, D = 0.62, H = 1.3;
  g.box(W, H, D, TX, 0.02, TZ, BEYAZ).box(0.16, H + 0.12, D + 0.05, TX + 0.36, 0.02, TZ, '#5b93b8'); // merdiven kovası
  for (let q = 0; q < 5; q++) {
    const y = 0.1 + q * 0.255;
    g.box(W + 0.014, 0.022, D + 0.014, TX, y - 0.045, TZ, '#b9d3e2');
    for (let k = 0; k < 5; k++) { if (q || k > 3) cam(g, 0.115, 0.13, TX - 0.54 + k * 0.165, y, -0.26); }
    cam(g, 0.075, 0.13, TX + 0.54, y, -0.26);
    for (let k = 0; k < 6; k++) cam(g, 0.12, 0.13, TX - 0.5 + k * 0.17, y, -0.88, 2, null);
    for (const z of [-0.72, -0.44]) { cam(g, 0.14, 0.13, -0.88, y, z, 3); if (q > 1) cam(g, 0.14, 0.13, 0.34, y, z, 1); }
    cam(g, 0.07, 0.17, TX + 0.36, y - 0.02, -0.235, 0, null, '#cfe6f2');
  }
  // Çatı: korkuluk, helikopter pisti, havalandırma, H levhası
  const CY = 0.02 + H;
  g.box(W + 0.03, 0.02, D + 0.03, TX, CY, TZ, '#dfe3e5'); for (const s of [-1, 1]) g.box(W + 0.03, 0.05, 0.02, TX, CY + 0.02, TZ + s * (D / 2 + 0.005), BEYAZ);
  g.cylinder(0.235, 0.035, TX - 0.24, CY + 0.02, TZ - 0.02, '#8b9398', 20); g.add(new THREE.RingGeometry(0.18, 0.2, 24).rotateX(-Math.PI / 2).translate(TX - 0.24, CY + 0.0562, TZ - 0.02), '#f2c230').add(harfH(0.2).rotateX(-Math.PI / 2).translate(TX - 0.24, CY + 0.0562, TZ - 0.02), '#ffffff');
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.add(new THREE.BoxGeometry(0.016, 0.012, 0.016).translate(TX - 0.24 + Math.cos(a) * 0.222, CY + 0.06, TZ - 0.02 + Math.sin(a) * 0.222), '#fff3c0', 1); }
  g.box(0.14, 0.09, 0.12, TX + 0.12, CY + 0.02, TZ - 0.2, '#c9ced1').box(0.1, 0.07, 0.1, TX + 0.12, CY + 0.02, TZ - 0.02, '#c9ced1');
  g.box(0.3, 0.3, 0.035, TX + 0.36, CY + 0.13, TZ + 0.29, MAVI); g.add(harfH(0.22).translate(TX + 0.36, CY + 0.28, TZ + 0.3085), '#ffffff');
  // Acil kanadı: iki kat, kırmızı kuşak, saçak ve ayaklar
  const AX = 0.62, AZ = -0.39;
  g.box(0.52, 0.55, 0.98, AX, 0.02, AZ, '#eef1f2').box(0.55, 0.03, 1.01, AX, 0.57, AZ, '#dfe3e5').box(0.53, 0.022, 0.99, AX, 0.285, AZ, '#b9d3e2');
  for (let k = 0; k < 4; k++) for (const y of [0.1, 0.355]) cam(g, 0.14, 0.13, 0.88, y, -0.74 + k * 0.23, 1);
  for (let k = 0; k < 3; k++) cam(g, 0.11, 0.12, AX - 0.16 + k * 0.16, 0.4, 0.1);
  for (let k = 0; k < 3; k++) for (const y of [0.1, 0.355]) cam(g, 0.11, 0.12, AX - 0.16 + k * 0.16, y, -0.88, 2, null);
  g.panel(0.3, 0.22, AX, 0.02, 0.1012, '#ffffff'); for (const s of [-1, 1]) g.panel(0.135, 0.205, AX + s * 0.072, 0.022, 0.1022, CAM, 2);
  g.box(0.48, 0.035, 0.24, AX, 0.27, 0.22, KIRMIZI).box(0.4, 0.09, 0.014, AX, 0.29, 0.345, KIRMIZI); yazi(g, 'ACIL', AX, 0.298, 0.3525, 0.0145, '#ffffff');
  for (const s of [-1, 1]) cubuk(g, [AX + s * 0.21, 0.02, 0.32], [AX + s * 0.21, 0.27, 0.32], 0.011, '#dfe3e6', 6);
  for (const [x, z] of [[0.5, -0.6], [0.72, -0.3]]) g.box(0.13, 0.08, 0.13, x, 0.6, z, '#c9ced1');
  // Ana giriş: camlı lobi, beyaz saçak, HASTANE yazısı, rampa
  const LX = -0.4;
  g.box(0.74, 0.3, 0.3, LX, 0.02, -0.11, '#dfe8ec').box(0.84, 0.03, 0.46, LX, 0.32, -0.06, BEYAZ).box(0.84, 0.012, 0.462, LX, 0.35, -0.06, MAVI);
  for (let k = 0; k < 6; k++) cam(g, 0.105, 0.24, LX - 0.3 + k * 0.12, 0.045, 0.04, 0, '#ffffff', k === 2 || k === 3 ? '#cfe6f2' : CAM, 0);
  for (const s of [1, 3]) cam(g, 0.22, 0.22, LX + (s === 1 ? 0.37 : -0.37), 0.045, -0.1, s, '#ffffff');
  for (const s of [-1, 1]) cubuk(g, [LX + s * 0.38, 0.02, 0.14], [LX + s * 0.38, 0.32, 0.14], 0.012, BEYAZ, 8);
  g.box(0.62, 0.085, 0.016, LX, 0.362, 0.155, MAVI); yazi(g, 'HASTANE', LX, 0.369, 0.1635, 0.0135, '#ffffff');
  // Ön alan: acil yolu, yaya yolu, çim, ağaç, bank, park yeri
  yer(g, 0.54, 0.84, 0.64, 0.0222, 0.53, '#6a6f76'); for (const s of [-1, 1]) yer(g, 0.014, 0.5, 0.62 + s * 0.13, 0.0234, 0.46, '#ffffff'); yer(g, 0.24, 0.02, 0.62, 0.0234, 0.74, KIRMIZI);
  yer(g, 0.24, 0.8, LX, 0.0222, 0.55, '#e3dccb');
  for (const [x, w] of [[-0.74, 0.38], [0.04, 0.54]]) { yer(g, w, 0.62, x, 0.0222, 0.6, '#93c56c'); g.box(w, 0.055, 0.045, x, 0.02, 0.92, '#4c8f3f'); }
  agac(g, -0.78, 0.7, 1.05); agac(g, 0.14, 0.72, 1.1, '#5aa646', '#74bd58'); agac(g, -0.04, 0.42, 0.8); bank(g, -0.72, 0.42); bank(g, -0.12, 0.72, -Math.PI / 2);
  for (let k = 0; k < 6; k++) { const a = k * 1.05; g.add(new THREE.OctahedronGeometry(0.022, 0).translate(-0.86 + (k % 3) * 0.05, 0.045, 0.36 + Math.sin(a) * 0.04 + (k > 2 ? 0.2 : 0)), ['#e8412c', '#f2c230', '#ffffff'][k % 3]); }
  for (const x of [-0.56, -0.24]) g.cylinder(0.008, 0.26, x, 0.02, 0.8, '#5a6670', 6).add(new THREE.IcosahedronGeometry(0.026, 1).translate(x, 0.3, 0.8), '#fff3c0', 1);
  if (!OKUL_MODEL.ambulans) for (const [x, z] of HASTANE_ARAC) ambulans(g, x, z);
  return g.build();
}

export const sadeAgac = (g: GeoBuilder, x: number, z: number, s: number, c = '#4f9a3c') => { g.cylinder(0.02 * s, 0.17 * s, x, 0.02, z, '#7a5534', 4).add(new THREE.IcosahedronGeometry(0.14 * s, 0).translate(x, 0.02 + 0.26 * s, z), c); };

/** İlkokulun uzak hâli: aynı duvar, çatı, pencere ve saha; çerçeve, oyuncak ve bitki ayrıntısı yok. */
export function okulUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#a5d07e');
  const C = '#c4543a', K = '#fbf3e0', TAS = '#d9d2c2', ex = 0.2;
  for (const [w, d, x, z] of [[1.4, 0.5, -0.2, -0.62], [0.42, 0.9, 0.7, -0.42]]) { g.box(w + 0.02, 0.07, d + 0.02, x, 0.02, z, TAS).box(w, 0.6, d, x, 0.09, z, '#f4c56a').box(w + 0.07, 0.03, d + 0.07, x, 0.68, z, K); kirma(g, w + 0.09, d + 0.09, 0.17, x, 0.71, z, C); }
  for (const y of [0.155, 0.43]) {
    for (let k = 0; k < 4; k++) cam(g, 0.19, 0.16, -0.78 + k * 0.235, y, -0.37, 0, null);
    for (let k = 0; k < 3; k++) cam(g, 0.19, 0.16, 0.91, y, -0.7 + k * 0.28, 1, null);
    for (let k = 0; k < 5; k++) cam(g, 0.17, 0.14, -0.72 + k * 0.29, y, -0.87, 2, null);
    cam(g, 0.24, 0.16, 0.7, y, 0.03, 0, null); cam(g, 0.2, 0.14, -0.9, y, -0.62, 3, null); cam(g, 0.16, 0.16, 0.49, y, -0.12, 3, null);
  }
  g.box(0.34, 0.76, 0.1, ex, 0.02, -0.33, K).add(new THREE.CylinderGeometry(0.21, 0.21, 0.12, 3, 1).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, 0.55, 1).translate(ex, 0.835, -0.33), C);
  g.add(new THREE.CircleGeometry(0.058, 8).translate(ex, 0.68, -0.2785), '#ffffff').panel(0.3, 0.09, ex, 0.455, -0.2785, '#e2703a').panel(0.2, 0.27, ex, 0.05, -0.2795, '#8a4a2a').box(0.34, 0.022, 0.15, ex, 0.35, -0.21, '#e2703a');
  yer(g, 0.2, 1.02, ex, 0.0222, 0.43, '#d8cdb4'); yer(g, 0.88, 0.62, -0.42, 0.0222, 0.52, '#4f8fb8'); yer(g, 0.8, 0.54, -0.42, 0.0245, 0.52, '#dd7a45'); yer(g, 0.02, 0.52, -0.42, 0.027, 0.52, '#ffffff');
  for (const s of [-1, 1]) g.box(0.016, 0.28, 0.016, -0.42 + s * 0.43, 0.02, 0.52, '#5a6670').box(0.012, 0.1, 0.16, -0.42 + s * 0.41, 0.27, 0.52, '#ffffff');
  g.cylinder(0.009, 0.86, 0.54, 0.02, 0.2, '#e4e6e8', 4); bayrak(g, 0.54, 0.78, 0.2, 0.86);
  g.box(0.66, 0.05, 0.08, -0.5, 0.02, -0.3, '#4f9a3c'); sadeAgac(g, 0.78, 0.8, 1.1); sadeAgac(g, -0.8, 0.05, 1, '#5aa646');
  for (const [x0, x1] of [[-0.94, 0.08], [0.32, 0.94]]) g.box(x1 - x0, 0.045, 0.03, (x0 + x1) / 2, 0.02, 0.93, TAS).box(x1 - x0, 0.012, 0.014, (x0 + x1) / 2, 0.15, 0.93, '#3f7a9b');
  return g.build();
}

/** Hastanenin uzak hâli: aynı kule, kanat, pist ve H levhası. */
export function hastaneUzak(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, '#a7a296').box(1.9, 0.02, 1.9, 0, 0, 0, '#cfd3d4');
  const TX = -0.27, TZ = -0.57, W = 1.22, D = 0.62, H = 1.3, CY = 0.02 + H, AX = 0.62, AZ = -0.39, LX = -0.4;
  g.box(W, H, D, TX, 0.02, TZ, BEYAZ).box(0.16, H + 0.12, D + 0.05, TX + 0.36, 0.02, TZ, '#5b93b8').box(W + 0.03, 0.07, 0.02, TX, CY, TZ + D / 2 + 0.005, BEYAZ);
  for (let q = 0; q < 5; q++) {
    const y = 0.1 + q * 0.255;
    if (q) for (let k = 0; k < 5; k++) cam(g, 0.115, 0.13, TX - 0.54 + k * 0.165, y, -0.26, 0, null);
    cam(g, 0.075, 0.13, TX + 0.54, y, -0.26, 0, null); cam(g, 0.07, 0.17, TX + 0.36, y - 0.02, -0.235, 0, null, '#cfe6f2');
    for (let k = 0; k < 6; k++) cam(g, 0.12, 0.13, TX - 0.5 + k * 0.17, y, -0.88, 2, null);
    for (const z of [-0.72, -0.44]) { cam(g, 0.14, 0.13, -0.88, y, z, 3, null); if (q > 1) cam(g, 0.14, 0.13, 0.34, y, z, 1, null); }
  }
  g.cylinder(0.235, 0.035, TX - 0.24, CY + 0.005, TZ - 0.02, '#8b9398', 12).add(harfH(0.22).rotateX(-Math.PI / 2).translate(TX - 0.24, CY + 0.043, TZ - 0.02), '#ffffff');
  g.box(0.3, 0.3, 0.035, TX + 0.36, CY + 0.13, TZ + 0.29, MAVI).add(harfH(0.22).translate(TX + 0.36, CY + 0.28, TZ + 0.31), '#ffffff');
  g.box(0.52, 0.55, 0.98, AX, 0.02, AZ, '#eef1f2').box(0.55, 0.03, 1.01, AX, 0.57, AZ, '#dfe3e5');
  for (const y of [0.1, 0.355]) { for (let k = 0; k < 4; k++) cam(g, 0.14, 0.13, 0.88, y, -0.74 + k * 0.23, 1, null); for (let k = 0; k < 3; k++) cam(g, 0.11, 0.12, AX - 0.16 + k * 0.16, y, -0.88, 2, null); }
  for (let k = 0; k < 3; k++) cam(g, 0.11, 0.12, AX - 0.16 + k * 0.16, 0.4, 0.1, 0, null);
  cam(g, 0.28, 0.205, AX, 0.022, 0.1, 0, null); g.box(0.48, 0.05, 0.24, AX, 0.27, 0.22, KIRMIZI).box(0.4, 0.07, 0.014, AX, 0.31, 0.345, KIRMIZI);
  g.box(0.74, 0.3, 0.3, LX, 0.02, -0.11, '#dfe8ec').box(0.84, 0.042, 0.46, LX, 0.32, -0.06, MAVI); cam(g, 0.7, 0.24, LX, 0.045, 0.04, 0, null); g.box(0.62, 0.085, 0.016, LX, 0.362, 0.155, MAVI).panel(0.5, 0.03, LX, 0.39, 0.166, '#ffffff');
  yer(g, 0.54, 0.84, 0.64, 0.0222, 0.53, '#6a6f76'); yer(g, 0.24, 0.8, LX, 0.0222, 0.55, '#e3dccb');
  for (const [x, w] of [[-0.74, 0.38], [0.04, 0.54]]) { yer(g, w, 0.62, x, 0.0222, 0.6, '#93c56c'); g.box(w, 0.055, 0.045, x, 0.02, 0.92, '#4c8f3f'); }
  sadeAgac(g, -0.78, 0.7, 1.05); sadeAgac(g, 0.14, 0.72, 1.1, '#5aa646'); sadeAgac(g, -0.04, 0.42, 0.8);
  return g.build();
}
