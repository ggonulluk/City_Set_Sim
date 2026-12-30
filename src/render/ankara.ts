import * as THREE from 'three';
import { BAYRAK } from './buildingView';
import { GeoBuilder } from './geo';

/** Ankara'nın yapıları (SORULAR 254). Ölçü ve düzen kaynaklardan (docs/plan-sehirler.md); modeller bize ait; ön yüz +z. */
const BASE = '#9a968d';
type P2 = readonly [number, number];
const duz = (geo: THREE.BufferGeometry): THREE.BufferGeometry => { const n = geo.index ? geo.toNonIndexed() : geo; n.computeVertexNormals(); return n; };
const levha = (g: GeoBuilder, x: number, y: number, z: number, r: number, w: number, h: number, c: string, glow = 0) =>
  g.add(new THREE.PlaneGeometry(w, h).rotateY(r).translate(x, y + h / 2, z), c, glow);
const cali = (g: GeoBuilder, x: number, y: number, z: number, s: number, c = '#4f9a3c') => g.add(new THREE.IcosahedronGeometry(s, 0).translate(x, y + s * 0.7, z), c);
const agac = (g: GeoBuilder, x: number, z: number, s: number, y = 0) => { g.cylinder(0.025 * s, 0.12 * s, x, y, z, '#7a5534', 5); cali(g, x, y + 0.1 * s, z, 0.12 * s); };
const cam = (g: GeoBuilder, x: number, z: number, s: number, y = 0) => {
  g.cylinder(0.02 * s, 0.08 * s, x, y, z, '#7a5534', 4);
  g.add(new THREE.ConeGeometry(0.095 * s, 0.34 * s, 6).translate(x, y + 0.24 * s, z), '#3f7d45');
};
/** Bayrak direği; bez 10 Kasım'da öteki bayraklarla birlikte yarıya iner. */
const direk = (g: GeoBuilder, x: number, y: number, z: number, h: number, w = 0.2) => {
  g.cylinder(0.01, h, x, y, z, '#e4e0d6', 5);
  const G = w * 0.66, cy = y + h - w * 0.36, isaret = BAYRAK.isaret + Math.min(1, h) * BAYRAK.boy; // işaret: 10 Kasım'da birlikte iner
  g.add(new THREE.BoxGeometry(w, G, 0.01).translate(x + w / 2, cy, z), '#d0302a', isaret);
  const ay = new THREE.Shape(), R = G / 4, r = G / 5, k = G / 16, a = Math.acos((R * R + k * k - r * r) / (2 * R * k)), b = Math.acos((R * R - k * k - r * r) / (2 * r * k));
  ay.absarc(0, 0, R, a, Math.PI * 2 - a, false); ay.absarc(k, 0, r, Math.PI * 2 - b, b, true);
  const yil = new THREE.Shape(Array.from({ length: 10 }, (_, q) => { const u = (q / 10) * Math.PI * 2 + Math.PI, s = (q % 2 ? 0.382 : 1) * G / 8; return new THREE.Vector2(Math.cos(u) * s, Math.sin(u) * s); }));
  for (const yuz of [0, Math.PI]) for (const [s, u] of [[ay, G / 2], [yil, G * 0.82]] as const)
    g.add(new THREE.ShapeGeometry(s, 6).translate(yuz ? -(x + u) : x + u, 0, 0).rotateY(yuz).translate(0, cy, z + (yuz ? -0.0065 : 0.0065)), '#ffffff', isaret);
};
/** Çokgen tabanlı, yukarı doğru daralan kütle (kayalık tepe). */
const kutle = (g: GeoBuilder, p: readonly P2[], y0: number, y1: number, s0: number, s1: number, yan: string, ust: string) => {
  const v: number[] = [], t: number[] = [];
  p.forEach(([ax, az], k) => {
    const [bx, bz] = p[(k + 1) % p.length], A = [ax * s0, y0, az * s0], B = [bx * s0, y0, bz * s0], C = [bx * s1, y1, bz * s1], D = [ax * s1, y1, az * s1];
    v.push(...A, ...B, ...C, ...A, ...C, ...D); t.push(...D, ...C, 0, y1, 0);
  });
  for (const [l, c] of [[v, yan], [t, ust]] as const) g.add(duz(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3))), c);
};
/** Kırma çatı: mahyası uzun kenar boyunca. */
const kirma = (g: GeoBuilder, w: number, h: number, d: number, x: number, y: number, z: number, c: string) => {
  const a = w / 2, b = d / 2, m = Math.max(0.001, a - b), L = [-a, 0, b], R = [a, 0, b], r = [a, 0, -b], l = [-a, 0, -b], M = [-m, h, 0], N = [m, h, 0];
  g.add(duz(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([L, R, N, L, N, M, r, l, M, r, M, N, R, r, N, l, L, M].flat(), 3))).translate(x, y, z), c);
};

/**
 * Anıtkabir: sola uzanan Aslanlı Yol (iki yanda 24 aslan), revaklarla çevrili tören meydanı, 42 basamağın
 * ardında önü ve arkası 8, yanları 14 sütunlu mozole, 10 kule, karşı uçta bayrak direği, çevrede Barış Parkı.
 */
export const anitkabirModel = () => {
  const g = new GeoBuilder().box(2.96, 0.6, 2.96, 0, -0.58, 0, BASE).box(2.94, 0.03, 2.94, 0, 0, 0, '#86ad5c');
  const TR = '#ecdcb2', AK = '#f3e8c8', KOYU = '#d3c092', IC = '#b89f6c', TAS = '#d9cfba', KIR = '#a8604c', CATI = '#b9a67c', TUNC = '#7d6a3c';
  const Y = 0.1, YZ = 0.35; // meydan yüksekliği, Aslanlı Yol'un ekseni
  // Meydan ve taş döşemesindeki kilim desenleri
  g.box(1.74, 0.08, 1.12, 0.46, 0.02, YZ + 0.02, KOYU).box(1.62, 0.01, 0.8, 0.46, Y, YZ, TAS);
  for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) {
    const x = -0.18 + a * 0.32, z = YZ - 0.18 + b * 0.36;
    g.add(new THREE.PlaneGeometry(0.2, 0.2).rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(x, Y + 0.013, z), KIR);
    g.add(new THREE.PlaneGeometry(0.13, 0.13).rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(x, Y + 0.016, z), TAS);
    g.add(new THREE.PlaneGeometry(0.06, 0.06).rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(x, Y + 0.019, z), '#5d5148');
  }
  // Mozole
  const MX = 0.46, MZ = -0.86, W = 0.78, D = 1.08, T = 0.22;
  g.box(W + 0.14, T - 0.02, D + 0.1, MX, 0.02, MZ, KOYU);
  for (let k = 0; k < 6; k++) g.box(0.62, (T - Y) * (6 - k) / 6, 0.034, MX, Y, MZ + D / 2 + 0.067 + k * 0.034, k % 2 ? TR : AK);
  for (const s of [-1, 1]) { g.box(0.09, 0.13, 0.2, MX + s * 0.36, Y, MZ + D / 2 + 0.15, TR); levha(g, MX + s * 0.36, Y + 0.02, MZ + D / 2 + 0.252, 0, 0.075, 0.09, IC); } // kabartmalar
  g.box(0.07, 0.05, 0.03, MX, Y + 0.05, MZ + D / 2 + 0.2, AK); // hitabet kürsüsü
  const H = 0.32;
  g.box(W - 0.2, H, D - 0.2, MX, T, MZ, '#d9c693');
  // Gece mozole ışıklandırılır: sütunlar ve arkalarındaki duvar
  for (const s of [-1, 1]) { levha(g, MX + s * ((W - 0.2) / 2 + 0.002), T, MZ, s * Math.PI / 2, D - 0.2, H, '#ecd9a4', 2); levha(g, MX, T, MZ + s * ((D - 0.2) / 2 + 0.002), s > 0 ? 0 : Math.PI, W - 0.2, H, '#ecd9a4', 2); }
  levha(g, MX, T, MZ + (D - 0.2) / 2 + 0.004, 0, 0.14, 0.26, '#6b5a36');
  for (const s of [-1, 1]) levha(g, MX + s * 0.19, T + 0.05, MZ + (D - 0.2) / 2 + 0.004, 0, 0.14, 0.2, IC);
  const sutun = (x: number, z: number) => g.add(new THREE.BoxGeometry(0.044, H, 0.044).translate(x, T + H / 2, z), AK, 2);
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) sutun(MX - W / 2 + 0.022 + k * (W - 0.044) / 7, MZ + s * (D / 2 - 0.022));
  for (let k = 1; k < 13; k++) for (const s of [-1, 1]) sutun(MX + s * (W / 2 - 0.022), MZ - D / 2 + 0.022 + k * (D - 0.044) / 13);
  g.box(W + 0.03, 0.03, D + 0.03, MX, T + H, MZ, KOYU).box(W + 0.01, 0.06, D + 0.01, MX, T + H + 0.03, MZ, AK).box(W + 0.05, 0.018, D + 0.05, MX, T + H + 0.09, MZ, KOYU);
  g.box(W - 0.18, 0.06, D - 0.18, MX, T + H + 0.1, MZ, TR).box(W - 0.15, 0.014, D - 0.15, MX, T + H + 0.16, MZ, KOYU);
  // Kuleler: piramit çatı, tepesinde tunç mızrak ucu
  const kule = (x: number, z: number, y = Y) => {
    g.box(0.18, 0.15, 0.18, x, y, z, TR).box(0.2, 0.014, 0.2, x, y + 0.15, z, KOYU).roof(0.19, 0.075, 0.19, x, y + 0.164, z, CATI);
    g.add(new THREE.ConeGeometry(0.009, 0.05, 4).translate(x, y + 0.26, z), TUNC);
    levha(g, x, y, z + 0.091, 0, 0.055, 0.1, '#6b5a36');
  };
  for (const s of [-1, 1]) { kule(-1.36, YZ + s * 0.22, 0.05); kule(-0.42, YZ + s * 0.22); kule(1.31, YZ + s * 0.22); }
  for (const x of [-0.26, 1.18]) { kule(x, YZ + 0.52); kule(x, YZ - 0.52); }
  // Revaklar: mozolenin karşısında uzun, yanlarda kısa
  g.box(1.26, 0.02, 0.13, 0.46, Y + 0.12, YZ + 0.52, AK).box(1.26, 0.12, 0.02, 0.46, Y, YZ + 0.58, TR);
  for (let k = 0; k < 13; k++) g.box(0.022, 0.12, 0.022, -0.13 + k * 0.0985, Y, YZ + 0.465, AK);
  for (const x of [-0.3, 1.22]) for (const s of [-1, 1]) {
    g.box(0.09, 0.02, 0.18, x, Y + 0.12, YZ + s * 0.34, AK);
    for (const q of [-0.05, 0.05]) g.box(0.022, 0.12, 0.022, x + (x < 0 ? 0.034 : -0.034), Y, YZ + s * 0.34 + q, AK);
  }
  // Aslanlı Yol: her yanda ikişerli altı küme aslan, arkada ağaçlar
  g.box(0.94, 0.045, 0.3, -0.9, 0.03, YZ, TAS).box(0.06, 0.03, 0.3, -1.42, 0.03, YZ, KOYU);
  for (const s of [-1, 1]) {
    g.box(0.86, 0.012, 0.055, -0.9, 0.075, YZ + s * 0.12, KOYU);
    for (let k = 0; k < 6; k++) {
      for (const q of [-0.024, 0.024]) {
        const x = -1.21 + k * 0.124 + q, z = YZ + s * 0.12;
        g.box(0.026, 0.026, 0.05, x, 0.087, z, AK).box(0.026, 0.026, 0.022, x, 0.103, z - s * 0.025, TR);
      }
      cam(g, -1.21 + k * 0.124, YZ + s * 0.27, 0.42, 0.03);
    }
  }
  // Bayrak: Aslanlı Yol'un karşı ucundaki merdivenin ortasında
  for (let k = 0; k < 3; k++) g.box(0.05, 0.075 - k * 0.022, 0.24, 1.36 + k * 0.04, 0.03, YZ, k % 2 ? TR : KOYU);
  direk(g, 1.3, Y, YZ, 0.86, 0.22);
  // Barış Parkı
  for (const [x, z, s] of [[-1.3, -1.3, 1], [-0.95, -1.15, 0.9], [-0.6, -1.32, 1], [-1.2, -0.85, 0.85], [-0.72, -0.82, 1], [-0.35, -1.05, 0.9], [-0.3, -0.62, 0.8], [-1.32, -0.38, 0.9], [-0.9, -0.42, 0.8],
    [1.3, -1.3, 0.9], [1.12, -0.95, 0.9], [1.34, -0.6, 0.85], [-1.3, 1.02, 0.95], [-0.95, 1.3, 1], [-0.6, 1.02, 0.85], [-0.2, 1.3, 0.9], [0.55, 1.32, 0.9], [1.28, 1.28, 1]] as const) cam(g, x, z, s, 0.03);
  for (const [x, z, s] of [[-1.05, -0.65, 1], [-0.55, -0.5, 0.9], [-1.1, -1.35, 0.9], [1.32, -0.98, 0.8], [-0.72, 1.3, 0.9], [0.18, 1.18, 0.9], [0.9, 1.22, 1], [-1.05, 0.95, 0.8]] as const) agac(g, x, z, s, 0.03);
  return g.build();
};

/** Ankara Kalesi: kayalık tepede sık dizilmiş 42 beşgen burçlu iç kale, köşede Akkale; içinde ve eteğinde eski Ankara evleri. */
export const ankaraKalesiModel = () => {
  const g = new GeoBuilder().box(2.96, 0.6, 2.96, 0, -0.58, 0, BASE).box(2.94, 0.03, 2.94, 0, 0, 0, '#a3ad66');
  const AND = '#a08a80', ACIK = '#cbbfae', TUG = '#a9664c', KAYA = '#8d7d72', KIR = '#b5523c', YOL = '#cdbf9f';
  const S: P2[] = [[-1.1, 0.42], [-0.95, 0.6], [0.1, 0.66], [0.95, 0.56], [1.1, 0.3], [1.08, -0.56], [0.2, -0.64], [-0.85, -0.56], [-1.08, -0.3]];
  const Y = 0.34, KZ = -0.18;
  const kay = new GeoBuilder();
  kutle(kay, S, 0.03, 0.2, 1.28, 1.17, KAYA, '#9aa062'); kutle(kay, S, 0.2, Y, 1.13, 1.04, '#9c8b7e', '#a9a06e');
  g.addBuilt(kay.build().translate(0, 0, KZ));
  // Yamaçta çıkıntı yapan kayalar
  for (let k = 0; k < 26; k++) { const u = k * 2.4, e = S[k % 9], f = S[(k + 1) % 9], m = (k * 0.37) % 1, s = 1.1 + (k % 4) * 0.045; if (e[1] > 0.5 && m * (f[0] - e[0]) + e[0] > -0.05 && m * (f[0] - e[0]) + e[0] < 0.55) continue; g.add(duz(new THREE.IcosahedronGeometry(0.07 + (k % 3) * 0.022, 0).scale(1, 0.75, 1).rotateY(u).translate((e[0] + (f[0] - e[0]) * m) * s, 0.3 - (s - 1.1) * 1.5, (e[1] + (f[1] - e[1]) * m) * s + KZ)), ['#8d7d72', '#9c8b7e', '#7f7068'][k % 3]); }
  // Surun çevresini 42 eşit parçaya böl: her birinde bir burç
  const kenar = S.map((a, k) => { const b = S[(k + 1) % S.length]; return { a, b, L: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  const top = kenar.reduce((s, e) => s + e.L, 0), nokta: P2[] = [];
  for (let n = 0; n < 42; n++) {
    let u = (n / 42) * top, k = 0;
    while (u > kenar[k].L) u -= kenar[k++].L;
    const { a, b, L } = kenar[k]; nokta.push([a[0] + (b[0] - a[0]) * u / L, a[1] + (b[1] - a[1]) * u / L]);
  }
  const burc = (() => { const s = new THREE.Shape(); s.moveTo(-0.058, -0.03); s.lineTo(0.058, -0.03); s.lineTo(0.058, 0.045); s.lineTo(0, 0.1); s.lineTo(-0.058, 0.045); s.closePath(); return s; })();
  nokta.forEach((p, n) => {
    const o = nokta[(n + 41) % 42], q = nokta[(n + 1) % 42], r = Math.atan2(-(q[1] - o[1]), q[0] - o[0]), h = 0.235 + ((n * 7) % 5) * 0.008;
    const kat = (y0: number, y1: number, c: string) => g.add(new THREE.ExtrudeGeometry(burc, { depth: y1 - y0, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y1, 0).rotateY(r).translate(p[0], 0, p[1] + KZ), c);
    kat(Y - 0.05, Y + 0.09, n % 3 ? ACIK : '#d9d2c4'); kat(Y + 0.09, Y + h, n % 4 ? AND : '#ab958a');
    kat(Y + h, Y + h + 0.014, n % 2 ? TUG : '#c4a897');
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), rr = Math.atan2(-(q[1] - p[1]), q[0] - p[0]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2 + KZ;
    g.add(new THREE.BoxGeometry(L, 0.1, 0.045).translate(0, Y + 0.05, 0).rotateY(rr).translate(mx, 0, mz), ACIK);
    g.add(new THREE.BoxGeometry(L, 0.1, 0.045).translate(0, Y + 0.15, 0).rotateY(rr).translate(mx, 0, mz), AND);
  });
  // Akkale: köşedeki en yüksek burç, bayrak
  const AX = 0.86, AZ = -0.4 + KZ;
  g.box(0.34, 0.5, 0.3, AX, Y, AZ, AND).box(0.35, 0.14, 0.31, AX, Y, AZ, ACIK).box(0.355, 0.02, 0.315, AX, Y + 0.36, AZ, TUG);
  for (const [x, z] of [[-0.14, 0.13], [0, 0.13], [0.14, 0.13], [-0.14, -0.13], [0, -0.13], [0.14, -0.13], [-0.15, 0], [0.15, 0]]) g.box(0.06, 0.05, 0.04, AX + x, Y + 0.5, AZ + z, AND);
  for (const x of [-0.08, 0.08]) levha(g, AX + x, Y + 0.26, AZ + 0.152, 0, 0.022, 0.07, '#4a3a34');
  direk(g, AX, Y + 0.5, AZ, 0.42, 0.2);
  // Eski Ankara evi: taş alt kat, taşan ahşap çatkılı üst kat, kiremit çatı
  const ev = (x: number, y: number, z: number, s = 1, c = '#f1e8d8') => {
    g.box(0.17 * s, 0.07 * s, 0.14 * s, x, y, z, '#a5968a').box(0.2 * s, 0.09 * s, 0.17 * s, x, y + 0.07 * s, z, c);
    kirma(g, 0.25 * s, 0.055 * s, 0.22 * s, x, y + 0.16 * s, z, KIR);
    for (const q of [-0.05, 0.05]) levha(g, x + q * s, y + 0.085 * s, z + 0.087 * s, 0, 0.036 * s, 0.055 * s, '#6d4a33');
  };
  for (const [x, z, c] of [[-0.8, 0.2], [-0.48, 0.32], [-0.14, 0.34, '#ecd9b4'], [0.52, 0.3], [0.8, 0.2, '#ecd9b4'], [-0.62, -0.12, '#ecd9b4'], [-0.24, 0.0], [0.42, -0.05], [-0.55, -0.4], [0.05, -0.38]] as [number, number, string?][]) ev(x, Y, z + KZ, 0.92, c);
  // Kale kapısı ve yukarı kıvrılan yol
  g.box(0.2, 0.3, 0.1, 0.24, Y - 0.04, 0.65 + KZ, ACIK).box(0.22, 0.03, 0.12, 0.24, Y + 0.26, 0.65 + KZ, TUG);
  levha(g, 0.24, Y - 0.04, 0.702 + KZ, 0, 0.1, 0.2, '#4a3a34');
  for (let k = 0; k < 8; k++) g.box(0.17, 0.03, 0.12, 0.24 + Math.sin(k * 0.55) * 0.1, 0.3 - k * 0.037, 0.58 + k * 0.105, YOL);
  // Etek: evler ve bozkır ağaçları
  for (const [x, z, s, c] of [[-1.2, 0.98, 1], [-0.86, 1.06, 1.05, '#ecd9b4'], [-0.5, 1.0, 1], [-0.14, 1.14, 1], [0.72, 1.02, 1.05], [1.06, 1.0, 1, '#ecd9b4'], [-1.02, 1.32, 1, '#ecd9b4'], [-0.62, 1.32, 1], [0.6, 1.32, 1, '#ecd9b4'], [1.0, 1.33, 1]] as [number, number, number, string?][]) ev(x, 0.03, z, s, c);
  for (const [x, z, s] of [[-1.34, 0.72, 0.8], [1.34, 0.72, 0.9], [-0.3, 1.36, 0.8], [1.34, 1.3, 0.8], [-1.32, -1.25, 1], [0.3, -1.3, 0.9], [1.3, -1.28, 0.9], [-0.6, -1.32, 0.8]]) agac(g, x, z, s, 0.03);
  return g.build();
};

/** Birinci Meclis (22 × 43 m): bodrum üstünde tek kat, Ankara taşı, ikili üçlü sivri kemerler, iki balkon, ahşap konsollu geniş saçak. */
export const birinciMeclisModel = () => {
  const g = new GeoBuilder().box(1.96, 0.59, 1.96, 0, -0.58, 0, BASE).box(1.94, 0.02, 1.94, 0, 0, 0, '#86ad5c');
  const PEM = '#b08d8a', KOYU = '#937271', ACIK = '#d9c6ba', AH = '#6d4a33', CAM = '#86b7d6', KIR = '#b5523c', TAS = '#d2c9b8';
  const W = 1.62, D = 0.83, Z = -0.3, B = 0.13, H = 0.38, ON = Z + D / 2;
  g.box(W + 0.04, B, D + 0.04, 0, 0.02, Z, KOYU).box(W, H, D, 0, 0.02 + B, Z, PEM).box(W + 0.03, 0.02, D + 0.03, 0, 0.02 + B, Z, ACIK);
  for (let k = 1; k < 5; k++) g.box(W + 0.004, 0.005, D + 0.004, 0, 0.17 + k * 0.066, Z, '#a07d7a'); // taş sıraları
  const YK = 0.02 + B + H;
  /** Sivri Osmanlı kemerli açıklık: açık taş söve, içinde cam ya da kapı. */
  const sivri = (x: number, y: number, z: number, r: number, w: number, h: number, c = CAM, glow = 1) => {
    for (const [e, renk, o, gl] of [[0.014, ACIK, 0.003, 0], [0, c, 0.006, glow]] as const) {
      const a = w / 2 + e, u = h + e, s = new THREE.Shape();
      s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, u - a * 1.15); s.quadraticCurveTo(a, u - a * 0.45, 0, u); s.quadraticCurveTo(-a, u - a * 0.45, -a, u - a * 1.15);
      g.add(new THREE.ShapeGeometry(s, 4).translate(0, 0, o).rotateY(r).translate(x, y, z), renk, gl);
    }
  };
  const P = 0.02 + B + 0.06;
  // Ön yüz: ortada kapı, iki yanda balkonlu üçlü kemer, uçlarda ikili kemer
  g.box(0.36, H + 0.02, 0.05, 0, 0.02 + B, ON + 0.02, '#b8958f');
  sivri(0, 0.02 + B, ON + 0.047, 0, 0.12, 0.27, '#5b3d2a', 0);
  for (const s of [-1, 1]) {
    sivri(s * 0.125, P - 0.02, ON + 0.047, 0, 0.055, 0.18);
    for (const q of [-0.09, 0, 0.09]) sivri(s * 0.37 + q, P - 0.035, ON + 0.001, 0, 0.066, 0.22);
    for (const q of [-0.05, 0.05]) sivri(s * 0.67 + q, P - 0.02, ON + 0.001, 0, 0.066, 0.2);
    g.box(0.3, 0.02, 0.1, s * 0.37, 0.02 + B, ON + 0.05, ACIK).box(0.3, 0.012, 0.012, s * 0.37, 0.24, ON + 0.095, AH);
    for (let k = 0; k < 7; k++) g.box(0.01, 0.075, 0.01, s * 0.37 - 0.144 + k * 0.048, 0.168, ON + 0.095, AH);
    for (const q of [-0.1, 0.1]) g.box(0.025, 0.05, 0.07, s * 0.37 + q, 0.1, ON + 0.04, ACIK);
    for (const q of [-0.09, 0.09, 0.3]) levha(g, s * (0.37 + q), 0.055, ON + 0.022, 0, 0.055, 0.055, '#4c4146');
    // Yan ve arka yüzler
    for (const q of [-0.27, -0.17, 0.17, 0.27]) sivri(s * (W / 2 + 0.001), P, Z + q, s * Math.PI / 2, 0.066, 0.2);
    for (const x of [0.12, 0.22, 0.42, 0.52, 0.67]) sivri(s * x, P, Z - D / 2 - 0.001, Math.PI, 0.066, 0.22);
  }
  // Geniş saçak, ahşap konsollar, kiremit çatı
  for (let k = 0; k < 15; k++) for (const s of [-1, 1]) g.box(0.018, 0.05, 0.1, -0.77 + k * 0.11, YK - 0.05, Z + s * (D / 2 + 0.05), AH);
  for (let k = 0; k < 7; k++) for (const s of [-1, 1]) g.box(0.1, 0.05, 0.018, s * (W / 2 + 0.05), YK - 0.05, Z - 0.36 + k * 0.12, AH);
  g.box(W + 0.17, 0.022, D + 0.17, 0, YK, Z, AH); kirma(g, W + 0.18, 0.2, D + 0.18, 0, YK + 0.022, Z, KIR);
  for (const [x, z] of [[-0.45, Z + 0.12], [0.45, Z + 0.12], [0.1, Z - 0.16]]) g.box(0.06, 0.16, 0.06, x, YK + 0.09, z, PEM);
  // Merdiven, bahçe yolu, alçak duvar, bayrak
  for (let k = 0; k < 4; k++) g.box(0.3 + k * 0.02, B * (4 - k) / 4, 0.045, 0, 0.02, ON + 0.067 + k * 0.045, k % 2 ? TAS : ACIK);
  g.box(0.24, 0.012, 0.62, 0, 0.02, 0.63, TAS).box(1.8, 0.012, 0.1, 0, 0.02, 0.42, TAS);
  for (const s of [-1, 1]) { g.box(0.8, 0.07, 0.04, s * 0.54, 0.02, 0.92, KOYU).box(0.8, 0.014, 0.05, s * 0.54, 0.09, 0.92, ACIK).box(0.06, 0.12, 0.06, s * 0.15, 0.02, 0.92, PEM); }
  direk(g, 0.62, 0.02, 0.6, 0.85, 0.2);
  for (const [x, z, s] of [[-0.75, 0.68, 1.3], [-0.38, 0.72, 1], [0.78, 0.7, 1.3], [0.4, 0.78, 0.8], [-0.86, -0.86, 1], [0.86, -0.86, 1]]) agac(g, x, z, s, 0.02);
  for (const x of [-0.6, -0.2, 0.2, 0.62]) cali(g, x, 0.02, 0.32, 0.035);
  return g.build();
};
