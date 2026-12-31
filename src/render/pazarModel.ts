import * as THREE from 'three';
import type { BahceHal } from '../data/mevsim';
import { GeoBuilder } from './geo';

/** Meyve bahçesi ve semt pazarının ayrıntılı modelleri (SORULAR 316). Yakında bunlar, uzakta sade karşılıkları çizilir (`LOD.bina`). Biri false olursa o yapı eski hâline döner. */
export const PAZAR_MODEL = { bahce: true, pazar: true };

const BASE = '#9a968d';
const r01 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Eğik kutu: x ekseninde `ax`, z ekseninde `az` kadar yatık. */
const egik = (g: GeoBuilder, w: number, h: number, d: number, x: number, y: number, z: number, ax: number, az: number, c: string) =>
  g.add(new THREE.BoxGeometry(w, h, d).rotateX(ax).rotateZ(az).translate(x, y, z), c);
const top = (g: GeoBuilder, r: number, x: number, y: number, z: number, c: string) => g.add(new THREE.OctahedronGeometry(r, 0).rotateX(0.62).rotateZ(0.78).translate(x, y, z), c);
/** Yere yatık düz levha. */
const duz = (g: GeoBuilder, w: number, d: number, x: number, y: number, z: number, c: string) => g.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), c);
/** İçi meyve dolu tahta kasa. */
const kasa = (g: GeoBuilder, x: number, y: number, z: number, c: string, n = 1) => {
  g.box(0.13, 0.055, 0.1, x, y, z, '#b98a56');
  for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) top(g, 0.021, x - 0.04 + a * 0.04, y + 0.06, z - 0.022 + b * 0.044, (a + b + n) % 4 ? c : '#f0c04a');
};
const CICEK = [['#f6c9d6', '#fbe3ea'], ['#fbeef0', '#ffffff'], ['#f3b3c8', '#f9d5e0']];
/** Tahta gövdeli, geniş taçlı meyve ağacı; meyveler tacın yüzeyinde. */
function agac(g: GeoBuilder, x: number, z: number, s: number, yesil: string, acik: string, meyve: string, no: number, hal: BahceHal): void {
  g.add(new THREE.CylinderGeometry(0.018 * s, 0.03 * s, 0.17 * s, 5).translate(x, 0.02 + 0.085 * s, z), '#7a5534');
  for (const k of [-1, 1]) g.add(new THREE.CylinderGeometry(0.009 * s, 0.014 * s, 0.13 * s, 4).rotateZ(k * 0.75).translate(x - k * 0.04 * s, 0.02 + 0.19 * s, z), '#7a5534');
  if (hal === 'kis') {
    // Çıplak dallar: gövdeden dışa açılan yedi dal, uçlarında ince sürgünler
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + no, e = 0.55 + r01(no * 3 + k) * 0.5, L = (0.17 + r01(no + k * 5) * 0.05) * s, y0 = (0.17 + (k % 3) * 0.02) * s;
      g.add(new THREE.CylinderGeometry(0.004 * s, 0.011 * s, L, 4, 1, true).translate(0, L / 2, 0).rotateZ(-e).rotateY(-a).translate(x, 0.02 + y0, z), '#7a5534');
      for (const q of [-0.5, 0.5]) g.add(new THREE.CylinderGeometry(0.002 * s, 0.006 * s, L * 0.55, 3, 1, true).translate(0, L * 0.275, 0).rotateZ(-e + 0.35).rotateY(-a + q).translate(x + Math.cos(a) * Math.sin(e) * L * 0.6, 0.02 + y0 + Math.cos(e) * L * 0.6, z + Math.sin(a) * Math.sin(e) * L * 0.6), '#8a6a4a');
    }
    return;
  }
  const cicek = hal === 'cicek', C = CICEK[no % 3];
  const tac: [number, number, number, number, string][] = [[0, 0.33, 0, 0.145, yesil], [0.085, 0.27, 0.055, 0.1, acik], [-0.09, 0.28, 0.02, 0.095, acik]];
  for (const [dx, dy, dz, r, c] of tac) g.add(new THREE.IcosahedronGeometry(r * s, r > 0.12 ? 1 : 0).scale(1, 0.86, 1).rotateY(no + dx * 9).translate(x + dx * s, 0.02 + dy * s, z + dz * s), cicek ? (c === yesil ? C[0] : C[1]) : c);
  for (let k = 0; k < 9; k++) {
    const t = tac[k % 3], a = r01(no * 13 + k) * Math.PI * 2, e = 0.1 + r01(no * 7 + k * 3) * 0.75, R = t[3] * s * 0.97;
    top(g, 0.024 * s, x + t[0] * s + Math.cos(a) * Math.cos(e) * R, 0.02 + t[1] * s + Math.sin(e) * R * 0.86, z + t[2] * s + Math.sin(a) * Math.cos(e) * R, cicek ? (k % 3 ? '#fff6f8' : '#8fc46a') : meyve);
  }
  for (let k = 0; k < 3; k++) { const a = r01(no * 5 + k) * 6.28; top(g, 0.017, x + Math.cos(a) * 0.12, 0.034, z + Math.sin(a) * 0.12, cicek ? C[0] : meyve); } // yere düşenler (çiçekte taç yaprakları)
}
/** Bahçıvan ya da pazarcı: gövde, kollar, baş, şapka. */
export function kisi(g: GeoBuilder, x: number, z: number, renk: string, sapka: string | null, don = 0, onluk = false): void {
  const p = new GeoBuilder();
  p.box(0.018, 0.07, 0.022, -0.012, 0, 0, '#3b4a6b').box(0.018, 0.07, 0.022, 0.012, 0, 0, '#3b4a6b').box(0.05, 0.065, 0.032, 0, 0.07, 0, renk);
  for (const s of [-1, 1]) p.add(new THREE.BoxGeometry(0.014, 0.06, 0.016).rotateX(-0.6).translate(s * 0.032, 0.105, 0.014), renk);
  if (onluk) p.box(0.04, 0.075, 0.004, 0, 0.045, 0.018, '#fbf7ee');
  p.box(0.034, 0.036, 0.034, 0, 0.138, 0, '#e8b98f').box(0.038, 0.014, 0.038, 0, 0.168, 0, '#4a3222');
  if (sapka) p.cylinder(0.038, 0.007, 0, 0.176, 0, sapka, 8).cylinder(0.021, 0.02, 0, 0.18, 0, sapka, 7);
  g.addBuilt(p.build().rotateY(don).translate(x, 0.02, z));
}

/** `hal`: ilkbaharda çiçekli, yaz ve sonbaharda meyveli ve hasatta, kışın çıplak dallı (tezgâh ve kasalar boş, çalışan yok). */
export function bahce(hal: BahceHal = 'meyve'): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#93c56c');
  // Ağaç sıralarının altı çapalı toprak, aralar biçilmiş çim
  const X = [-0.68, -0.24, 0.2], Z = [-0.68, -0.23, 0.22];
  Z.forEach((z) => g.box(1.4, 0.006, 0.24, -0.23, 0.02, z, '#a98258'));
  for (const z of [-0.455, -0.005]) g.box(1.4, 0.004, 0.09, -0.23, 0.02, z, '#a9d680');
  g.box(0.2, 0.005, 1.86, 0.62, 0.02, 0, '#d8c49a').box(1.3, 0.005, 0.14, -0.13, 0.02, 0.55, '#d8c49a'); // toprak yol
  const tur = [['#4f9a3c', '#62ad49', '#e0392b'], ['#6aa544', '#7fb955', '#e6c62e'], ['#3f8a3a', '#529c45', '#b3202f']]; // elma, armut, kiraz
  Z.forEach((z, q) => X.forEach((x, k) => agac(g, x, z, 0.92 + r01(q * 3 + k) * 0.18, tur[q][0], tur[q][1], tur[q][2], q * 3 + k + 1, hal)));
  // Ahşap çit: iki sıra tahta, yola bakan yüzde kapı boşluğu
  const D = 0.92, T = '#c9a878';
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const u = -D + (k * 2 * D) / 5; g.box(0.028, 0.15, 0.028, s * D, 0.02, u, T); if (s < 0 || (k !== 4)) g.box(0.028, 0.15, 0.028, u, 0.02, s * D, T); }
  for (const y of [0.07, 0.125]) {
    for (const s of [-1, 1]) g.box(0.012, 0.02, 2 * D, s * D, y, 0, T);
    g.box(2 * D, 0.02, 0.012, 0, y, -D, T).box(1.1, 0.02, 0.012, -D + 0.55, y, D, T).box(0.24, 0.02, 0.012, 0.79, y, D, T);
  }
  // Depo: tahta duvar, beşik çatı, kapı, saçak altında kasalar
  const hx = 0.55, hz = -0.62;
  g.box(0.4, 0.25, 0.32, hx + 0.1, 0.02, hz, '#d9b98a');
  for (let k = 0; k < 4; k++) g.box(0.405, 0.006, 0.325, hx + 0.1, 0.07 + k * 0.05, hz, '#c2a071');
  for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(0.46, 0.018, 0.23).rotateX(s * 0.6).translate(hx + 0.1, 0.325, hz + s * 0.095), '#b9503f');
  g.add(new THREE.CylinderGeometry(0.185, 0.185, 0.39, 3, 1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).scale(1, 0.42, 1).translate(hx + 0.1, 0.3, hz), '#d9b98a');
  g.panel(0.13, 0.19, hx + 0.05, 0.02, hz + 0.164, '#7a4f30').panel(0.07, 0.07, hx + 0.22, 0.12, hz + 0.164, '#ffd98a', 1);
  const dolu = hal === 'meyve';
  if (dolu) { kasa(g, 0.8, 0.02, -0.36, '#e0392b'); kasa(g, 0.8, 0.02, -0.24, '#e6c62e', 2); kasa(g, 0.8, 0.09, -0.3, '#e0392b', 3); }
  else for (let k = 0; k < 4; k++) g.box(0.13, 0.055, 0.1, 0.8, 0.02 + (k % 3) * 0.06, k > 2 ? -0.22 : -0.34, k % 2 ? '#a3743f' : '#b98a56'); // boş kasalar
  // Arı kovanları: çiçekleri arılar döller
  ([['#f2c230', 0.76, 0.06], ['#5f9fc4', 0.76, 0.22], ['#f7f3e8', 0.76, 0.38]] as const).forEach(([c, x, z]) => g.box(0.1, 0.03, 0.1, x, 0.02, z, '#8a6a44').box(0.095, 0.075, 0.095, x, 0.05, z, c).box(0.115, 0.014, 0.115, x, 0.125, z, '#e9e4d6').box(0.05, 0.01, 0.006, x, 0.06, z + 0.05, '#3a3028'));
  // Ağaca dayalı merdiven, toplayan bahçıvan, el arabası
  if (dolu) for (const s of [-1, 1]) egik(g, 0.012, 0.36, 0.012, -0.24 + s * 0.045, 0.19, 0.4, -0.38, 0, '#d2a86a');
  if (dolu) for (let k = 0; k < 5; k++) g.box(0.09, 0.01, 0.012, -0.24, 0.07 + k * 0.058, 0.445 - k * 0.0235, '#d2a86a');
  if (dolu) kisi(g, -0.02, 0.5, '#d9643a', '#ecd9a0', 2.6);
  if (hal !== 'kis') kisi(g, 0.58, -0.3, '#3f7fb8', '#ecd9a0', 0.8);
  g.box(0.16, 0.05, 0.11, 0.24, 0.06, 0.58, '#3f8a5a'); if (dolu) for (let k = 0; k < 6; k++) top(g, 0.024, 0.19 + (k % 3) * 0.05, 0.118, 0.56 + (k > 2 ? 0.045 : 0), k % 2 ? '#e0392b' : '#e6c62e');
  g.add(new THREE.CylinderGeometry(0.035, 0.035, 0.018, 8).rotateX(Math.PI / 2).translate(0.35, 0.055, 0.58), '#3a3d40');
  for (const s of [-1, 1]) egik(g, 0.17, 0.01, 0.01, 0.09, 0.095, 0.58 + s * 0.045, 0, -0.12, '#8a5a3a').box(0.01, 0.05, 0.01, 0.18, 0.02, 0.58 + s * 0.04, '#5a5f63');
  // Yol kenarında satış tezgâhı
  g.box(0.42, 0.09, 0.13, -0.52, 0.02, 0.72, '#a97c4a');
  if (dolu) { kasa(g, -0.65, 0.11, 0.72, '#e0392b'); kasa(g, -0.52, 0.11, 0.72, '#e6c62e', 1); kasa(g, -0.39, 0.11, 0.72, '#b3202f', 2); }
  return g.build();
}

/** Uzaktan: aynı ağaç sıraları, çit ve depo; meyveler ağaç başına üç. */
export function bahceUzak(hal: BahceHal = 'meyve'): THREE.BufferGeometry {
  const g = new GeoBuilder().box(1.92, 0.59, 1.92, 0, -0.58, 0, BASE).box(1.9, 0.02, 1.9, 0, 0, 0, '#93c56c');
  const tur = [['#4f9a3c', '#e0392b'], ['#6aa544', '#e6c62e'], ['#3f8a3a', '#b3202f']];
  [-0.68, -0.23, 0.22].forEach((z, q) => {
    duz(g, 1.4, 0.24, -0.23, 0.026, z, '#a98258');
    [-0.68, -0.24, 0.2].forEach((x, k) => {
      const s = 0.92 + r01(q * 3 + k) * 0.18;
      g.add(new THREE.CylinderGeometry(0.018, 0.03, 0.2, 3, 1, true).translate(x, 0.12, z), '#7a5534');
      if (hal === 'kis') {
        for (let d = 0; d < 5; d++) { const a = (d / 5) * Math.PI * 2 + q + k; g.add(new THREE.CylinderGeometry(0.003, 0.012, 0.24 * s, 3, 1, true).translate(0, 0.12 * s, 0).rotateZ(-0.75).rotateY(-a).translate(x, 0.02 + 0.17 * s, z), '#7a5534'); }
        return;
      }
      const cicek = hal === 'cicek', C = CICEK[(q * 3 + k + 1) % 3];
      g.add(new THREE.IcosahedronGeometry(0.17 * s, 0).scale(1, 0.86, 1).rotateY(k + q).translate(x, 0.02 + 0.32 * s, z), cicek ? C[0] : tur[q][0]);
      for (const [dx, dy, dz] of [[0.11, 0.33, 0.1], [-0.08, 0.36, 0.13], [0.14, 0.27, -0.04]]) top(g, 0.03, x + dx * s, 0.02 + dy * s, z + dz * s, cicek ? '#ffffff' : tur[q][1]);
    });
  });
  duz(g, 0.2, 1.86, 0.62, 0.025, 0, '#d8c49a'); duz(g, 1.3, 0.14, -0.13, 0.025, 0.55, '#d8c49a');
  for (const s of [-1, 1]) g.box(0.014, 0.06, 1.84, s * 0.92, 0.09, 0, '#c9a878');
  g.box(1.84, 0.06, 0.014, 0, 0.09, -0.92, '#c9a878').box(1.1, 0.06, 0.014, -0.37, 0.09, 0.92, '#c9a878');
  g.box(0.4, 0.25, 0.32, 0.65, 0.02, -0.62, '#d9b98a');
  for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(0.46, 0.018, 0.23).rotateX(s * 0.6).translate(0.65, 0.325, -0.62 + s * 0.095), '#b9503f');
  (['#f2c230', '#5f9fc4', '#f7f3e8'] as const).forEach((c, k) => g.box(0.1, 0.11, 0.1, 0.76, 0.02, 0.06 + k * 0.16, c));
  return g.box(0.42, 0.11, 0.13, -0.52, 0.02, 0.72, hal === 'meyve' ? '#c0533a' : '#a97c4a').build();
}

const URUN = ['#e23b2e', '#f2902c', '#5fae3a', '#7d3f98', '#f2d23c', '#9cc654', '#c9372c', '#e9dcc0'];
const TENTE = ['#d9413a', '#2f8f83', '#e8b32e', '#3a78b5', '#e07a2f', '#4f9a4a'];
/** Pazarın zemini ve giriş takı: açık, kapalı ve uzak hâlde aynı. */
function pazarYeri(cizgi = true): GeoBuilder {
  const g = new GeoBuilder().box(1.94, 0.59, 0.94, 0, -0.58, 0, BASE).box(1.92, 0.02, 0.92, 0, 0, 0, '#cfc6b6');
  if (cizgi) {
    for (let k = 1; k < 8; k++) g.box(0.008, 0.003, 0.92, -0.96 + k * 0.24, 0.02, 0, '#b9b0a0');
    for (const z of [-0.23, 0, 0.23]) g.box(1.92, 0.003, 0.008, 0, 0.02, z, '#b9b0a0');
  }
  for (const z of [-0.12, 0.12]) g.box(0.03, 0.42, 0.03, -0.92, 0.02, z - 0.02, '#8a5a3a');
  return g.box(0.035, 0.1, 0.36, -0.92, 0.4, -0.02, '#d9413a').box(0.04, 0.02, 0.38, -0.92, 0.5, -0.02, '#f2c230');
}
/** Akşam: tezgâhlar katlanmış, brandalar sarılmış, boş kasalar istiflenmiş. */
export function pazarKapali(): THREE.BufferGeometry {
  const g = pazarYeri();
  for (const [x, z, n] of [[0.84, -0.34, 4], [0.68, -0.34, 3], [0.84, -0.21, 2], [-0.6, -0.34, 3], [-0.44, -0.34, 2]] as const)
    for (let k = 0; k < n; k++) g.box(0.135, 0.056, 0.105, x + (r01(k + x * 9) - 0.5) * 0.02, 0.02 + k * 0.06, z, k % 2 ? '#b98a56' : '#a3743f');
  TENTE.forEach((c, k) => {
    const y = 0.042 + (k > 2 ? 0.038 : 0), z = -0.38 + (k % 3) * 0.046 + (k > 2 ? 0.022 : 0);
    g.add(new THREE.CylinderGeometry(0.022, 0.022, 0.46, 6).rotateZ(Math.PI / 2).translate(0.08, y, z), c);
    for (const s of [-0.15, 0.15]) g.add(new THREE.CylinderGeometry(0.0235, 0.0235, 0.02, 6).rotateZ(Math.PI / 2).translate(0.08 + s, y, z), '#fbf7ee');
  });
  for (let k = 0; k < 3; k++) egik(g, 0.4, 0.24, 0.012, -0.16 + k * 0.012, 0.135, -0.4 + k * 0.022, -0.16, 0, '#b98a56'); // katlanmış tezgâh tablaları
  g.cylinder(0.035, 0.11, 0.86, 0.02, 0.32, '#4f7f5a', 8).cylinder(0.038, 0.014, 0.86, 0.13, 0.32, '#3f6a4a', 8); // çöp kovası
  for (const [x, z] of [[-0.3, 0.1], [0.24, 0.22], [0.5, -0.02]]) duz(g, 0.035, 0.02, x, 0.025, z, '#7fae5a'); // düşen marul yaprakları
  return g.build();
}
/** Uzaktan: aynı yerde aynı renkte brandalar ve ürün şeritleri. */
export function pazarUzak(): THREE.BufferGeometry {
  const g = pazarYeri(false);
  TENTE.forEach((c, k) => {
    const x = -0.52 + (k % 3) * 0.52 + (k < 3 ? 0.06 : -0.06), z = k < 3 ? -0.26 : 0.2;
    egik(g, 0.5, 0.012, 0.27, x, 0.35, z - 0.035, 0.29, 0, c);
    for (let q = 0; q < 3; q++) g.add(new THREE.PlaneGeometry(0.083, 0.27).rotateX(-Math.PI / 2).translate(0, 0.009, 0).rotateX(0.29).translate(x - 0.125 + q * 0.167, 0.35, z - 0.035), '#fbf7ee');
    for (const dx of [-0.22, 0.22]) g.box(0.012, 0.28, 0.012, x + dx, 0.02, z + 0.06, '#8f8a80');
    g.box(0.42, 0.09, 0.2, x, 0.02, z + 0.07, '#7a9a58');
    for (let m = 0; m < 4; m++) egik(g, 0.09, 0.03, 0.17, x - 0.158 + m * 0.105, 0.14, z + 0.085, 0.28, 0, URUN[(k * 3 + m) % URUN.length]);
  });
  return g.build();
}
/** Gündüz pazarı: iki sıra çizgili tezgâh, pazarcılar ve alışveriş edenler. */
export function pazar(): THREE.BufferGeometry {
  const g = pazarYeri();
  const renk = TENTE;
  const tezgah = (x: number, z: number, k: number) => {
    const c = renk[k], W = 0.46;
    for (const dx of [-W / 2 + 0.01, W / 2 - 0.01]) g.box(0.012, 0.36, 0.012, x + dx, 0.02, z - 0.15, '#8f8a80').box(0.012, 0.29, 0.012, x + dx, 0.02, z + 0.06, '#8f8a80');
    // Çizgili, öne eğik branda ve sarkan eteği
    const n = 6, w = (W + 0.04) / n, eg = 0.29;
    for (let q = 0; q < n; q++) {
      const px = x - (W + 0.04) / 2 + w * (q + 0.5), r = q % 2 ? '#fbf7ee' : c;
      egik(g, w, 0.01, 0.27, px, 0.35, z - 0.035, eg, 0, r);
      g.box(w * 0.96, 0.034, 0.008, px, 0.279, z + 0.094, r);
    }
    // Öne eğik tezgâh: örtü ve dört bölmede öbek öbek ürün
    g.box(W - 0.04, 0.09, 0.2, x, 0.02, z + 0.07, '#7a9a58'); egik(g, W - 0.02, 0.012, 0.24, x, 0.128, z + 0.075, 0.28, 0, '#b98a56');
    for (let m = 0; m < 4; m++) {
      const u = URUN[(k * 3 + m) % URUN.length], ux = x - 0.158 + m * 0.105;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) top(g, 0.027, ux - 0.022 + a * 0.044, 0.152 - b * 0.0165 + (a + b) % 2 * 0.005, z + 0.03 + b * 0.052, u);
      top(g, 0.026, ux, 0.172, z + 0.06, u);
    }
    for (const m of [0, 2]) g.box(0.045, 0.03, 0.004, x - 0.105 + m * 0.105, 0.165, z - 0.005, '#ffffff'); // fiyat etiketi
    kisi(g, x + (k % 2 ? 0.08 : -0.08), z - 0.1, ['#e8e1d3', '#6a8fb0', '#b5533c'][k % 3], null, 0, true);
  };
  [-0.52, 0, 0.52].forEach((x, k) => { tezgah(x + 0.06, -0.26, k); tezgah(x - 0.06, 0.2, k + 3); });
  // Yedek kasalar, yere serili karpuzlar
  kasa(g, 0.87, 0.02, -0.32, '#e23b2e'); kasa(g, 0.87, 0.085, -0.32, '#f2902c', 1); kasa(g, 0.8, 0.02, 0.15, '#5fae3a', 2);
  for (let k = 0; k < 7; k++) g.add(new THREE.IcosahedronGeometry(0.04, 0).scale(1.2, 0.9, 0.95).rotateY(k).translate(0.72 + (k % 3) * 0.075, 0.055 + (k > 5 ? 0.05 : 0), 0.33 + (Math.floor(k / 3) % 2) * 0.07), k % 2 ? '#3f7a3a' : '#5a9a48');
  // Alışveriş edenler; birinin pazar arabası var
  kisi(g, -0.3, -0.02, '#7a5fa8', null, 2.9); kisi(g, 0.33, 0.02, '#d9643a', null, 3.3); kisi(g, -0.16, 0.4, '#3f7fb8', '#ecd9a0', 3); kisi(g, 0.45, 0.42, '#c04a78', null, 2.6); kisi(g, -0.74, 0.4, '#4f9a4a', null, 3.4);
  g.box(0.06, 0.09, 0.04, -0.23, 0.035, 0.43, '#b23a5a').box(0.05, 0.02, 0.03, -0.23, 0.125, 0.43, '#5fae3a').box(0.006, 0.07, 0.006, -0.23, 0.1, 0.455, '#5a5f63').cylinder(0.014, 0.05, -0.23, 0.02, 0.43, '#3a3d40', 6);
  return g.build();
}
