import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { kisi } from './simit';

/**
 * Çay bahçesi (SORULAR 272): çınar gölgesinde kareli örtülü masalar, çay ocağı, ampul dizisi. Bir kareyi kaplar, +z yola bakar.
 * Her şey ±0,38 içinde: meydanda ve kordonda yayalar karenin köşelerinden geçer.
 */
const AHSAP = '#9c6a3e', KOYU = '#6b452a', BEYAZ = '#fbf7ee', KIR = '#cf3b32', CAY = '#b5431a';
/** Masalar: yer ve oturanların yönleri (masadan dışarı, radyan). */
const MASA: [number, number, number[]][] = [[-0.2, 0.2, [Math.PI / 2, -Math.PI / 2]], [0.2, 0.22, [0.6, Math.PI + 0.6]], [0.02, -0.06, [1.1, Math.PI + 1.1]]];
const UZAK = 0.092;
/** Ampul dizisinin direkleri. */
const DIREK: [number, number][] = [[-0.36, 0.34], [0.36, 0.34], [0.36, -0.12]];
/** Seki, karenin en yüksek köşesine oturur (bu kadar içeriden ölçülür). */
export const CAY_SEKI = 0.38;
const BOY = 0.36, AGAC = [-0.22, -0.25] as const, AGAC_TEL = 0.4;

const ince = (g: GeoBuilder, a: THREE.Vector3, b: THREE.Vector3, r: number, c: string) => {
  const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  g.add(new THREE.CylinderGeometry(r, r, d.length(), 4, 1, true).applyQuaternion(q).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), c);
};
/** Telin noktaları: ağaçtan direklere, ortası sarkar. */
function teller(): THREE.Vector3[][] {
  const uc = [new THREE.Vector3(AGAC[0], AGAC_TEL, AGAC[1]), ...DIREK.map(([x, z]) => new THREE.Vector3(x, BOY, z))];
  return [[0, 1], [1, 2], [2, 3], [3, 0]].map(([a, b]) => Array.from({ length: 6 }, (_, k) => { const p = uc[a].clone().lerp(uc[b], k / 5); p.y -= 0.06 * 4 * (k / 5) * (1 - k / 5); return p; }));
}

export function cayBahcesi(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  // Düz taş seki: düzlükte ince döşeme, yamaçta teras (kenarı toprağa iner)
  g.box(0.78, 0.6, 0.78, 0, -0.604, 0, '#a99f8c').box(0.8, 0.006, 0.8, 0, -0.002, 0, '#dccfb2');
  // Çınar gövdesi ve dalları, dibinde taş halka
  const [ax, az] = AGAC;
  g.add(new THREE.CylinderGeometry(0.03, 0.045, 0.42, 7).translate(ax, 0.21, az), '#a58f74').add(new THREE.CylinderGeometry(0.075, 0.08, 0.025, 10).translate(ax, 0.0125, az), '#cfc7b6');
  ince(g, new THREE.Vector3(ax, 0.34, az), new THREE.Vector3(ax + 0.13, 0.5, az + 0.03), 0.014, '#a58f74');
  ince(g, new THREE.Vector3(ax, 0.32, az), new THREE.Vector3(ax - 0.07, 0.48, az + 0.1), 0.014, '#a58f74');
  // Masalar: kareli örtü, ince belli bardaklar; hasır tabureler
  for (const [x, z, yon] of MASA) {
    g.box(0.012, 0.066, 0.012, x, 0, z, KOYU).box(0.05, 0.006, 0.05, x, 0, z, KOYU);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) g.add(new THREE.PlaneGeometry(0.034, 0.034).rotateX(-Math.PI / 2).translate(x + (a - 1) * 0.034, 0.073, z + (b - 1) * 0.034), (a + b) % 2 ? BEYAZ : KIR);
    for (const s of [-1, 1]) g.box(0.102, 0.023, 0.002, x, 0.05, z + s * 0.051, KIR).box(0.002, 0.023, 0.102, x + s * 0.051, 0.05, z, KIR);
    for (const d of yon) {
      const px = x + Math.sin(d) * UZAK, pz = z + Math.cos(d) * UZAK;
      g.add(new THREE.CylinderGeometry(0.024, 0.02, 0.012, 8).translate(px, 0.042, pz), '#d9b26a').box(0.03, 0.036, 0.03, px, 0, pz, AHSAP);
      const bx = x + Math.sin(d) * 0.03, bz = z + Math.cos(d) * 0.03;
      g.add(new THREE.CylinderGeometry(0.011, 0.011, 0.002, 8).translate(bx, 0.074, bz), BEYAZ).add(new THREE.CylinderGeometry(0.0065, 0.005, 0.016, 6).translate(bx, 0.083, bz), CAY);
    }
  }
  // Çay ocağı: ahşap tezgâh, çizgili tente, büyük çaydanlık ve demlik, dizili bardaklar
  const ox = 0.22, oz = -0.29;
  g.box(0.24, 0.085, 0.09, ox, 0, oz, AHSAP).box(0.26, 0.01, 0.11, ox, 0.085, oz, KOYU);
  for (let k = -2; k <= 2; k++) g.box(0.003, 0.08, 0.002, ox + k * 0.045, 0.002, oz + 0.046, KOYU);
  for (const s of [-1, 1]) g.box(0.008, 0.29, 0.008, ox + s * 0.12, 0, oz - 0.05, KOYU);
  for (let k = 0; k < 7; k++) g.add(new THREE.BoxGeometry(0.041, 0.007, 0.17).rotateX(0.3).translate(ox + (k - 3) * 0.041, 0.285, oz + 0.02), k % 2 ? BEYAZ : '#2f7d6b');
  const cx = ox - 0.06, cy = 0.095;
  g.add(new THREE.CylinderGeometry(0.022, 0.026, 0.034, 10).translate(cx, cy + 0.017, oz), '#c9ced4').add(new THREE.CylinderGeometry(0.014, 0.017, 0.022, 10).translate(cx, cy + 0.045, oz), '#e3e6ea');
  g.add(new THREE.SphereGeometry(0.005, 6, 4).translate(cx, cy + 0.059, oz), '#2b2b2b').box(0.018, 0.006, 0.006, cx + 0.031, cy + 0.02, oz, '#c9ced4').box(0.006, 0.022, 0.006, cx - 0.03, cy + 0.006, oz, '#2b2b2b');
  for (let k = 0; k < 6; k++) g.add(new THREE.CylinderGeometry(0.0065, 0.005, 0.015, 6).translate(ox + 0.015 + (k % 3) * 0.024, cy + 0.0075, oz - 0.014 + (k > 2 ? 0.026 : 0)), k % 3 ? '#e8f3f7' : CAY);
  // Ampul dizisinin direkleri ve teli
  for (const [x, z] of DIREK) g.box(0.01, BOY, 0.01, x, 0, z, KOYU);
  for (const t of teller()) for (let k = 1; k < t.length; k++) ince(g, t[k - 1], t[k], 0.0018, '#3a3a3a');
  // Saksıda sardunya: girişin iki yanı
  for (const s of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(0.022, 0.016, 0.03, 8).translate(s * 0.05, 0.015, 0.35), '#b5653a').add(new THREE.IcosahedronGeometry(0.022, 0).scale(1, 0.75, 1).translate(s * 0.05, 0.04, 0.35), '#4f8a34');
    for (let k = 0; k < 3; k++) g.add(new THREE.IcosahedronGeometry(0.008, 0).translate(s * 0.05 + Math.sin(k * 2.1) * 0.013, 0.056, 0.35 + Math.cos(k * 2.1) * 0.013), '#e8395c');
  }
  return g.build();
}

/** Çınarın yaprakları: ayrı malzeme (sonbaharda sararır, kışın karlanır). */
export function cayYaprak(): THREE.BufferGeometry {
  const g = new GeoBuilder(), [ax, az] = AGAC;
  for (const [x, y, z, r, c] of [[0, 0.6, 0, 0.17, '#6ba03f'], [0.13, 0.55, 0.03, 0.115, '#78ad48'], [-0.08, 0.53, 0.1, 0.105, '#5f9338'], [0.03, 0.55, -0.1, 0.1, '#5f9338'], [0.05, 0.71, 0.02, 0.105, '#82b850']] as const)
    g.add(new THREE.IcosahedronGeometry(r, 1).scale(1, 0.78, 1).translate(ax + x, y, az + z), c);
  return g.build();
}

/** Ampuller (fener başıyla aynı malzeme: gece yanar). */
export function cayAmpul(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  for (const t of teller()) for (let k = 1; k < 5; k++) g.add(new THREE.OctahedronGeometry(0.009, 0).translate(t[k].x, t[k].y - 0.01, t[k].z), '#ffffff');
  return g.build();
}

/** Taburede oturan kişi: `yon` baktığı yön; bir eli bardağa uzanır. */
function oturan(g: GeoBuilder, x: number, z: number, yon: number, gomlek: string, sac: string): void {
  const ekle = (o: THREE.BufferGeometry, c: string) => g.add(o.rotateY(yon).translate(x, 0, z), c);
  for (const s of [-1, 1]) {
    ekle(new THREE.CylinderGeometry(0.009, 0.009, 0.036, 5, 1, true).rotateX(Math.PI / 2).translate(s * 0.011, 0.054, 0.018), '#3b4a63');
    ekle(new THREE.CylinderGeometry(0.0085, 0.0085, 0.05, 5, 1, true).translate(s * 0.011, 0.025, 0.034), '#3b4a63');
  }
  ekle(new THREE.CylinderGeometry(0.0075, 0.0075, 0.046, 5, 1, true).rotateX(-1.15).translate(0.026, 0.09, 0.02), gomlek);
  ekle(new THREE.CylinderGeometry(0.0075, 0.0075, 0.046, 5, 1, true).rotateX(-0.6).translate(-0.027, 0.084, 0.012), gomlek);
  ekle(new THREE.CylinderGeometry(0.018, 0.022, 0.056, 8).scale(1.1, 1, 0.8).translate(0, 0.078, 0), gomlek);
  ekle(new THREE.IcosahedronGeometry(0.022, 1).translate(0, 0.126, 0), '#f1c7a0');
  ekle(new THREE.IcosahedronGeometry(0.0235, 1).scale(1, 0.7, 1).translate(0, 0.136, -0.003), sac);
}

/** Oturanlar, ocağın başındaki çaycı ve askılı tepsili garson. */
export function cayKisi(): THREE.BufferGeometry {
  const g = new GeoBuilder(), RENK = [['#e07a3f', '#4a3426'], ['#4f7fc0', '#d9d4cc'], ['#8a5fae', '#2f241c'], ['#3f9a78', '#6b4a2f'], ['#d8b23a', '#3a2a1e'], ['#c4566f', '#e2ded6']];
  let n = 0;
  for (const [x, z, yon] of MASA) for (const d of yon) { const [c, s] = RENK[n++]; oturan(g, x + Math.sin(d) * UZAK, z + Math.cos(d) * UZAK, d + Math.PI, c, s); }
  kisi(g, 0.25, -0.36, 0, BEYAZ, '#3a2a1e', 1.05);
  const gx = 0.02, gz = 0.14, don = -0.5;
  kisi(g, gx, gz, don, '#2b2f3a', '#3a2a1e', 1.05);
  // Askılı tepsi: üç askı, halka, iki bardak
  const tx = gx + Math.sin(don) * 0.034 + Math.cos(don) * 0.03, tz = gz + Math.cos(don) * 0.034 - Math.sin(don) * 0.03, ty = 0.05;
  g.add(new THREE.CylinderGeometry(0.02, 0.02, 0.003, 10).translate(tx, ty, tz), '#d9dde2');
  for (let k = 0; k < 3; k++) ince(g, new THREE.Vector3(tx + Math.sin(k * 2.094) * 0.018, ty, tz + Math.cos(k * 2.094) * 0.018), new THREE.Vector3(tx, ty + 0.034, tz), 0.0012, '#b9bec5');
  for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(0.0055, 0.0045, 0.013, 6).translate(tx + s * 0.008, ty + 0.008, tz), CAY);
  return g.build();
}
