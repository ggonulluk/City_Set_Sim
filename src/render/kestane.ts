import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { kisi } from './simit';

/** Mangalın ortası ve üstü (tezgâhın yerel ölçüsü): kestane, köz ve duman buraya göre durur. */
export const MANGAL = { x: -0.045, y: 0.128, r: 0.068 };

/** Kestaneci tezgâhı (SORULAR 245): koyu ahşap araba, bakır mangal, yuvarlak şemsiye. +z müşteriye bakar. */
export function kestaneTezgahi(): THREE.BufferGeometry {
  const g = new GeoBuilder(), AHSAP = '#6b4226', KOYU = '#4a2c18', BAKIR = '#c9783a', M = MANGAL;
  const W = 0.25, D = 0.14;
  g.box(W, 0.05, D, 0, 0.04, 0, AHSAP).box(W + 0.01, 0.008, D + 0.01, 0, 0.088, 0, '#8a5a34').box(W + 0.004, 0.006, D + 0.004, 0, 0.04, 0, KOYU);
  for (const x of [-0.08, 0, 0.08]) g.box(0.05, 0.026, 0.003, x, 0.053, D / 2 + 0.001, '#d9a441');
  for (const s of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(0.036, 0.036, 0.008, 12).rotateX(Math.PI / 2).translate(0.06, 0.036, s * (D / 2 + 0.007)), KOYU);
    g.add(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 8).rotateX(Math.PI / 2).translate(0.06, 0.036, s * (D / 2 + 0.007)), '#d9a441');
    g.box(0.01, 0.04, 0.01, -0.1, 0, s * 0.05, KOYU);
    g.box(0.06, 0.008, 0.008, W / 2 + 0.03, 0.082, s * 0.045, '#8a5a34');
  }
  g.box(0.008, 0.01, 0.1, W / 2 + 0.06, 0.081, 0, '#8a5a34');
  // Bakır mangal: gövde, ızgara tablası; közün göründüğü aralık ayrı modelde
  g.cylinder(M.r - 0.012, 0.022, M.x, 0.096, 0, BAKIR, 14).cylinder(M.r, 0.006, M.x, M.y - 0.006, 0, '#2b2826', 14);
  g.add(new THREE.TorusGeometry(M.r, 0.004, 5, 16).rotateX(Math.PI / 2).translate(M.x, M.y, 0), BAKIR);
  // Terazi yerine kâğıt külahlar ve maşa
  for (const [x, z] of [[0.05, 0.025], [0.078, 0.02], [0.064, -0.012]]) g.add(new THREE.ConeGeometry(0.013, 0.04, 7).rotateX(Math.PI).translate(x, 0.118, z), '#f3ead2');
  g.box(0.05, 0.004, 0.006, 0.06, 0.097, 0.052, '#b9bec4');
  // Yuvarlak şemsiye: sekiz dilim, iki renk
  g.cylinder(0.005, 0.25, 0.03, 0.09, -0.045, '#e9dfc8', 6);
  for (let k = 0; k < 8; k++)
    g.add(new THREE.ConeGeometry(0.185, 0.07, 2, 1, true, k * Math.PI / 4, Math.PI / 4).translate(0, 0.352, -0.01), k % 2 ? '#f6ecd2' : '#2f7a55');
  g.add(new THREE.SphereGeometry(0.009, 6, 4).translate(0, 0.39, -0.01), '#d9a441');
  return g.build();
}

/** Izgaranın üstünde iki halka kestane, ortada birkaç tane. */
export function kestaneler(): THREE.BufferGeometry {
  const g = new GeoBuilder(), M = MANGAL;
  const tane = (r: number, a: number, k: number) => {
    const x = M.x + Math.cos(a) * r, z = Math.sin(a) * r;
    g.add(new THREE.IcosahedronGeometry(0.0095, 0).scale(1, 0.75, 1).translate(x, M.y + 0.006, z), k % 3 ? '#6e3517' : '#874520');
    g.box(0.0085, 0.002, 0.003, x, M.y + 0.012, z, '#f0d9a0'); // kabuğun çiziği
  };
  for (let k = 0; k < 12; k++) tane(0.054, k * Math.PI / 6, k);
  for (let k = 0; k < 7; k++) tane(0.031, k * Math.PI * 2 / 7, k);
  tane(0.004, 0, 1);
  return g.build();
}

/** Yazın aynı ızgarada yan yana mısır koçanları. */
export function misirlar(): THREE.BufferGeometry {
  const g = new GeoBuilder(), M = MANGAL;
  for (let k = 0; k < 4; k++) {
    const z = (k - 1.5) * 0.028;
    g.add(new THREE.CylinderGeometry(0.0075, 0.0105, 0.07, 7).rotateZ(Math.PI / 2).translate(M.x - 0.008, M.y + 0.011, z), k % 2 ? '#f2c230' : '#e8ab22');
    g.add(new THREE.ConeGeometry(0.009, 0.03, 5).rotateZ(-Math.PI / 2).translate(M.x + 0.04, M.y + 0.011, z), '#8fae4b');
  }
  return g.build();
}

/** Mangalın yanlarından görünen köz (gece parlar). */
export function koz(): THREE.BufferGeometry {
  return new GeoBuilder().cylinder(MANGAL.r - 0.006, 0.013, MANGAL.x, 0.108, 0, '#ff7a2a', 14).build();
}

/** Gece mangalın yere vuran ışığı: ortası parlak, kenarı söner. */
export function kozIsigi(): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(0.26, 24).rotateX(-Math.PI / 2).translate(0, 0.045, 0.04), n = g.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  c.fill(1, 0, 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

/** Kestaneci: koyu yelek, kasket. */
export function kestaneci(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  kisi(g, -0.18, -0.01, -0.25, '#5a4632', '#3c3c44', 1.08);
  return g.build();
}

/** Müşteri: elinde kâğıt külah. */
export function kestaneMusteri(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  kisi(g, 0, 0, 0, '#c0504a', '#2f2a28', 0.9);
  g.add(new THREE.ConeGeometry(0.01, 0.03, 7).rotateX(Math.PI).translate(0.022, 0.082, 0.036), '#f3ead2');
  return g.build();
}

export const DUMAN = { adet: 7, sure: 3.6, boy: 0.3, kayma: 0.16 };
/** Dumanın `n`. topağı: yükseklik (0..boy), yana kayma ve büyüklük. Saf: yalnızca zamana bağlı. */
export function dumanYeri(time: number, n: number, evre: number): { y: number; x: number; s: number } {
  const p = (((time / DUMAN.sure + n / DUMAN.adet + evre) % 1) + 1) % 1;
  return { y: p * DUMAN.boy, x: DUMAN.kayma * p * p + Math.sin(p * 5 + evre * 9) * 0.012 * p, s: Math.sin(p * Math.PI) * (0.35 + 0.8 * p) };
}
