import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Park, çocuk oyun alanı ve çeşmenin ayrıntılı modelleri (SORULAR 310, docs/plan-park-model.md). Uzakta eski sade modeller
 * çizilir (`LOD.bina`). Biri false olursa o parça eski hâline döner. su: yaylar akar, kışın durur; false ise modelde donuk durur.
 * cocuk: salıncak sallanır, çocuklar oynar (render/parkView.ts).
 */
export const PARK_MODEL = { park: true, oyun: true, cesme: true, su: true, cocuk: true };
/** Salıncağın iki oturağı (oyun alanının yerel ekseni): askı yüksekliği ve ip boyu. */
export const SALINCAK = { x: [0.13, 0.27], y: 0.34, z: 0.16, ip: 0.225 };
/** Kaydırak kulesi: yeri, platform yüksekliği ve yarı eni, merdivenin dibi, geri dönüş yolu. */
export const KAYDIRAK = { x: -0.26, z: -0.26, yari: 0.085, ust: 0.204, dip: -0.075, donus: -0.13 };
/** Kaydırağın üst yüzü (yerel x, y), t 0..1. */
export const kaydirakYolu = (t: number): [number, number] => [KAYDIRAK.x + KAYDIRAK.yari + 0.02 + t * 0.34, 0.2 * (1 - t) ** 1.5 + 0.035 * t ** 3 + 0.005];
const TAS = '#e4ddcd', TAS2 = '#cbc3b1', SU = '#58b7e6', SU2 = '#bfe6f8', METAL = '#3a4a46', AHSAP = '#a8693a';
type V = [number, number, number];
/** İki nokta arasında çubuk. */
const cubuk = (g: GeoBuilder, a: V, b: V, r: number, c: string, n = 5, glow = 0, keep = 0) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(new THREE.CylinderGeometry(r, r, d.length(), n, 1, true).applyQuaternion(q).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), c, glow, 0, keep);
};
const donel = (g: GeoBuilder, nokta: [number, number][], x: number, y: number, z: number, c: string, n = 12) =>
  g.add(new THREE.LatheGeometry(nokta.map(([r, h]) => new THREE.Vector2(r, h)), n).translate(x, y, z), c);
const disk = (g: GeoBuilder, r: number, x: number, y: number, z: number, c: string, n = 14) => g.add(new THREE.CircleGeometry(r, n).rotateX(-Math.PI / 2).translate(x, y, z), c);
const agac = (g: GeoBuilder, x: number, z: number, s: number, c = '#4f9a3c', c2 = '#62b04a') => {
  g.cylinder(0.02 * s, 0.17 * s, x, 0.02, z, '#7a5534', 6);
  g.add(new THREE.IcosahedronGeometry(0.105 * s, 1).scale(1, 0.95, 1).translate(x, 0.26 * s, z), c);
  g.add(new THREE.IcosahedronGeometry(0.07 * s, 1).translate(x + 0.065 * s, 0.215 * s, z + 0.035 * s), c2);
  g.add(new THREE.IcosahedronGeometry(0.06 * s, 0).translate(x - 0.06 * s, 0.22 * s, z - 0.03 * s), c2);
};
/** Arkalıklı park bankı; oturanın baktığı yön a (0 = +z). */
const bank = (g: GeoBuilder, x: number, z: number, a: number, w = 0.17) => {
  const p = (lx: number, lz: number): [number, number] => [x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a)];
  const tahta = (y: number, lz: number, h: number, d: number, e = 0) => g.add(new THREE.BoxGeometry(w, h, d).rotateX(e).translate(0, y, lz).rotateY(a).translate(x, 0, z), AHSAP);
  tahta(0.068, 0.018, 0.009, 0.02); tahta(0.068, -0.006, 0.009, 0.02); tahta(0.092, -0.026, 0.018, 0.008, -0.2); tahta(0.117, -0.031, 0.018, 0.008, -0.2);
  for (const s of [-1, 1]) { const [bx, bz] = p(s * w * 0.4, 0.004); g.add(new THREE.BoxGeometry(0.01, 0.045, 0.05).rotateY(a).translate(bx, 0.042, bz), METAL); }
};
const cicekler = (g: GeoBuilder, x: number, z: number, r: number, renk: string[], n = 7) => {
  g.add(new THREE.CylinderGeometry(r, r * 1.1, 0.018, 9).translate(x, 0.028, z), '#7a5a3a');
  for (let k = 0; k < n; k++) { const a = k * 2.4, q = r * 0.85 * Math.sqrt((k + 0.4) / n); g.add(new THREE.IcosahedronGeometry(0.016, 0).translate(x + Math.cos(a) * q, 0.05, z + Math.sin(a) * q), renk[k % renk.length]); }
};
/** Su yayı: ortadan dışa düşen ince şerit. */
const yay = (g: GeoBuilder, a: number, r0: number, y0: number, r1: number, y1: number, tepe: number, kal: number) => {
  const n = 5, p = Array.from({ length: n + 1 }, (_, k) => { const t = k / n, r = r0 + (r1 - r0) * t; return [Math.cos(a) * r, y0 + (y1 - y0) * t + tepe * 4 * t * (1 - t), Math.sin(a) * r] as V; });
  for (let k = 0; k < n; k++) cubuk(g, p[k], p[k + 1], kal * (1 - 0.08 * k), SU2, 4, 1);
};

const cesmeSu = (g: GeoBuilder) => {
  g.add(new THREE.ConeGeometry(0.012, 0.1, 6).translate(0, 0.475, 0), SU2, 1);
  for (let k = 0; k < 8; k++) yay(g, (k / 8) * Math.PI * 2 + 0.2, 0.165, 0.29, 0.25, 0.095, 0.02, 0.0075);
  for (let k = 0; k < 6; k++) yay(g, (k / 6) * Math.PI * 2, 0.01, 0.43, 0.12, 0.29, 0.045, 0.006);
};
const parkSu = (g: GeoBuilder) => {
  g.add(new THREE.ConeGeometry(0.009, 0.06, 5).translate(0, 0.155, 0), SU2, 1);
  for (let k = 0; k < 5; k++) yay(g, k * 1.257, 0.006, 0.14, 0.075, 0.064, 0.02, 0.0045);
};
/** Akan su ve suda büyüyen halkalar (parkView gölgelendiricisi: glow 1 yay, 2 ve üstü halka). */
export function fiskiye(tur: 'cesme' | 'park'): THREE.BufferGeometry {
  const g = new GeoBuilder(), c = tur === 'cesme', r = c ? 0.3 : 0.092, y = c ? 0.095 : 0.0645;
  if (c) cesmeSu(g); else parkSu(g);
  for (const e of [0, 0.5]) g.add(new THREE.RingGeometry(r * 0.93, r, 16).rotateX(-Math.PI / 2).translate(0, y + e * 0.001, 0), SU2, 2 + e);
  return g.build();
}

/** Meydan çeşmesi: basamak, sekizgen havuz, iki katlı kurna, su yayları. */
export function cesme(): THREE.BufferGeometry {
  const g = new GeoBuilder(), E = 8;
  g.cylinder(0.42, 0.022, 0, 0, 0, TAS2, E);
  donel(g, [[0.37, 0.02], [0.37, 0.045], [0.35, 0.05], [0.35, 0.095], [0.375, 0.1], [0.375, 0.122], [0.315, 0.122], [0.31, 0.05]], 0, 0, 0, TAS, E);
  for (let k = 0; k < E; k++) { const a = (k / E) * Math.PI * 2; g.add(new THREE.BoxGeometry(0.05, 0.1, 0.05).rotateY(a).translate(Math.sin(a) * 0.36, 0.072, Math.cos(a) * 0.36), TAS2); }
  disk(g, 0.33, 0, 0.092, 0, SU, 16);
  donel(g, [[0.075, 0.08], [0.075, 0.12], [0.045, 0.14], [0.035, 0.2], [0.05, 0.235], [0.16, 0.27], [0.175, 0.29], [0.165, 0.295], [0.12, 0.28]], 0, 0, 0, TAS, 14);
  disk(g, 0.16, 0, 0.286, 0, SU, 14);
  donel(g, [[0.03, 0.28], [0.022, 0.34], [0.03, 0.375], [0.085, 0.395], [0.092, 0.41], [0.06, 0.402]], 0, 0, 0, TAS, 12);
  disk(g, 0.082, 0, 0.404, 0, SU, 12);
  g.add(new THREE.SphereGeometry(0.018, 7, 5).translate(0, 0.42, 0), TAS2);
  if (!PARK_MODEL.su) cesmeSu(g);
  return g.build();
}

/** Park fenerlerinin yerleri (kare ortasından); ışık haritası da buradan okur (SORULAR 312). */
export const PARK_FENER: readonly (readonly [number, number])[] = [[-0.17, 0.2], [0.17, -0.19]];

/** Mahalle parkı: kavisli havuz meydanı, bordürlü yollar, çeşitli ağaç, bank, çiçek, fener. Ön yol (z 0,29) boş kalır: kardan adam ve yaprak yığını oraya gelir. */
export function park(): THREE.BufferGeometry {
  const g = new GeoBuilder().box(0.96, 0.6, 0.96, 0, -0.58, 0, '#8fbf6a'), YOL = '#e6d9b8';
  for (const [w, d] of [[0.96, 0.15], [0.15, 0.96]]) g.box(w, 0.006, d, 0, w > d ? 0.019 : 0.0185, 0, YOL);
  g.add(new THREE.CylinderGeometry(0.235, 0.235, 0.008, 18).translate(0, 0.0235, 0), YOL).add(new THREE.RingGeometry(0.195, 0.21, 18).rotateX(-Math.PI / 2).translate(0, 0.0285, 0), '#cdbb93');
  for (const s of [-1, 1]) for (const q of [-1, 1]) { g.box(0.24, 0.012, 0.01, q * 0.345, 0.02, s * 0.08, TAS); g.box(0.01, 0.012, 0.24, s * 0.08, 0.02, q * 0.345, TAS); }
  // Alçak yeşil çit: dört köşede, yol ağızları açık
  for (const s of [-1, 1]) for (const q of [-1, 1]) { g.box(0.33, 0.05, 0.035, q * 0.295, 0.02, s * 0.452, '#3f8a3a'); g.box(0.035, 0.05, 0.33, s * 0.452, 0.02, q * 0.295, '#3f8a3a'); }
  // Süs havuzu
  donel(g, [[0.12, 0.02], [0.12, 0.06], [0.128, 0.064], [0.128, 0.074], [0.1, 0.074], [0.098, 0.04]], 0, 0, 0, TAS, 14); disk(g, 0.105, 0, 0.062, 0, SU, 14);
  donel(g, [[0.022, 0.05], [0.014, 0.1], [0.045, 0.118], [0.05, 0.128], [0.02, 0.122]], 0, 0, 0, TAS, 9);
  if (!PARK_MODEL.su) parkSu(g);
  // Dört köşe
  agac(g, -0.31, -0.32, 1.3); agac(g, 0.34, -0.33, 1.05, '#d98aa8', '#eba9c0'); agac(g, -0.35, 0.34, 1);
  g.cylinder(0.014, 0.05, 0.36, 0.02, 0.36, '#6a4a30', 5).add(new THREE.ConeGeometry(0.075, 0.2, 9).translate(0.36, 0.15, 0.36), '#2f7a44').add(new THREE.ConeGeometry(0.055, 0.17, 9).translate(0.36, 0.245, 0.36), '#358650');
  cicekler(g, 0.2, 0.33, 0.055, ['#f2c230', '#e8524a', '#ffffff']); cicekler(g, -0.33, 0.16, 0.05, ['#b06ad0', '#ffffff', '#f08ab0'], 6); cicekler(g, 0.18, -0.3, 0.05, ['#e8524a', '#f2c230'], 6);
  bank(g, 0.29, 0.125, Math.PI); bank(g, -0.24, -0.125, 0);
  // Fener (gece yanar)
  for (const [x, z] of PARK_FENER) { g.cylinder(0.014, 0.02, x, 0.02, z, METAL, 6).cylinder(0.006, 0.17, x, 0.03, z, METAL, 5); g.add(new THREE.BoxGeometry(0.03, 0.036, 0.03).translate(x, 0.218, z), '#ffe9b0', 1); g.add(new THREE.ConeGeometry(0.03, 0.02, 4).rotateY(Math.PI / 4).translate(x, 0.246, z), METAL); }
  return g.build();
}

/** Bir salıncak: iki zincir ve oturak; kökü askı noktası. Beyaz oturak örnek rengine boyanır. */
export function salincakModel(): THREE.BufferGeometry {
  const g = new GeoBuilder(true);
  for (const s of [-1, 1]) cubuk(g, [s * 0.026, 0, 0], [s * 0.026, -SALINCAK.ip, 0], 0.0032, '#5a636b', 4, 0, 1);
  return g.box(0.066, 0.009, 0.032, 0, -SALINCAK.ip - 0.009, 0, '#ffffff').build();
}

/** Çocuk oyun alanı: yumuşak zemin, çatılı kule + kaydırak, salıncak, tahterevalli, kum havuzu. */
export function oyun(): THREE.BufferGeometry {
  const g = new GeoBuilder(), KIR = '#e4523f', SARI = '#f5c32e', MAVI = '#3d8fd6', YES = '#4bb06a';
  g.box(0.9, 0.02, 0.9, 0, 0, 0, '#7fc6a4'); disk(g, 0.24, -0.2, 0.0215, -0.2, '#f0a35a', 18); disk(g, 0.17, 0.27, 0.0218, -0.25, '#6fb0e0', 16);
  // Kule: dört direk, platform, korkuluk, piramit çatı
  const { x: X, z: Z, yari: W } = KAYDIRAK;
  for (const a of [-1, 1]) for (const b of [-1, 1]) cubuk(g, [X + a * W, 0.02, Z + b * W], [X + a * W, 0.4, Z + b * W], 0.011, MAVI, 6);
  g.box(0.2, 0.014, 0.2, X, 0.19, Z, AHSAP);
  g.box(0.17, 0.05, 0.008, X, 0.215, Z - W, SARI).box(0.008, 0.05, 0.17, X - W, 0.215, Z, YES);
  g.add(new THREE.ConeGeometry(0.17, 0.11, 4).rotateY(Math.PI / 4).translate(X, 0.45, Z), KIR); g.add(new THREE.SphereGeometry(0.014, 6, 4).translate(X, 0.51, Z), SARI);
  // Kaydırak: kavisli oluk, iki yan kenar
  const kay = kaydirakYolu;
  for (let k = 0; k < 7; k++) { const [x0, y0] = kay(k / 7), [x1, y1] = kay((k + 1) / 7), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
    g.add(new THREE.BoxGeometry(L * 1.04, 0.008, 0.085).rotateZ(a).translate((x0 + x1) / 2, (y0 + y1) / 2, Z), SARI);
    for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(L * 1.04, 0.028, 0.008).rotateZ(a).translate((x0 + x1) / 2, (y0 + y1) / 2 + 0.012, Z + s * 0.044), KIR); }
  // Merdiven
  for (const s of [-1, 1]) cubuk(g, [X + s * 0.05, 0.02, Z + W + 0.09], [X + s * 0.05, 0.27, Z + W], 0.007, KIR); for (let k = 0; k < 4; k++) g.box(0.1, 0.009, 0.018, X, 0.055 + k * 0.04, Z + W + 0.077 - k * 0.0145, SARI);
  // Salıncak: A ayaklar, iki oturak
  const SX = (SALINCAK.x[0] + SALINCAK.x[1]) / 2, SZ = SALINCAK.z;
  for (const s of [-1, 1]) for (const q of [-1, 1]) cubuk(g, [SX + s * 0.17, 0.02, SZ + q * 0.075], [SX + s * 0.155, 0.34, SZ], 0.009, YES, 6);
  cubuk(g, [SX - 0.175, 0.34, SZ], [SX + 0.175, 0.34, SZ], 0.01, YES, 6);
  if (!PARK_MODEL.cocuk) for (const [x, e, c] of [[-0.07, 0.035, KIR], [0.07, -0.045, MAVI]] as [number, number, string][]) { for (const s of [-1, 1]) cubuk(g, [SX + x + s * 0.026, 0.34, SZ], [SX + x + s * 0.026, 0.112, SZ + e], 0.0032, '#5a636b', 4); g.add(new THREE.BoxGeometry(0.066, 0.009, 0.032).rotateX(-e * 4).translate(SX + x, 0.11, SZ + e), c); }
  // Tahterevalli
  g.add(new THREE.CylinderGeometry(0.022, 0.034, 0.055, 7).translate(-0.24, 0.047, 0.12), MAVI); g.add(new THREE.BoxGeometry(0.3, 0.012, 0.034).rotateZ(0.2).translate(-0.24, 0.083, 0.12), KIR);
  for (const s of [-1, 1]) { const y = 0.083 + s * 0.026; g.add(new THREE.BoxGeometry(0.045, 0.01, 0.045).translate(-0.24 + s * 0.13, y + 0.01, 0.12), SARI); cubuk(g, [-0.24 + s * 0.095, y, 0.105], [-0.24 + s * 0.095, y + 0.035, 0.105], 0.004, METAL, 4); cubuk(g, [-0.24 + s * 0.095, y, 0.135], [-0.24 + s * 0.095, y + 0.035, 0.135], 0.004, METAL, 4); cubuk(g, [-0.24 + s * 0.095, y + 0.035, 0.1], [-0.24 + s * 0.095, y + 0.035, 0.14], 0.005, METAL, 4); }
  // Kum havuzu: ahşap kenar, kum kalesi, kova
  for (const s of [-1, 1]) { g.box(0.24, 0.032, 0.022, -0.26, 0.02, 0.32 + s * 0.09, AHSAP); g.box(0.022, 0.032, 0.2, -0.26 + s * 0.11, 0.02, 0.32, AHSAP); }
  g.box(0.21, 0.018, 0.17, -0.26, 0.02, 0.32, '#f0dca0'); for (const [x, z, h] of [[-0.3, 0.3, 0.035], [-0.27, 0.32, 0.05], [-0.3, 0.345, 0.03]]) g.add(new THREE.CylinderGeometry(0.012, 0.017, h, 7).translate(x, 0.038 + h / 2, z), '#e2c880');
  g.add(new THREE.CylinderGeometry(0.014, 0.01, 0.024, 8).translate(-0.2, 0.05, 0.35), KIR);
  // Yaylı at
  g.cylinder(0.012, 0.04, 0.28, 0.02, -0.26, '#5a636b', 6); g.add(new THREE.SphereGeometry(0.035, 8, 5).scale(1.5, 0.8, 0.7).translate(0.28, 0.085, -0.26), SARI); g.add(new THREE.SphereGeometry(0.022, 7, 5).scale(1.1, 1.2, 0.8).translate(0.33, 0.125, -0.26), SARI); g.add(new THREE.BoxGeometry(0.008, 0.008, 0.06).translate(0.31, 0.12, -0.26), KIR);
  bank(g, 0.24, 0.38, Math.PI, 0.18);
  return g.build();
}
