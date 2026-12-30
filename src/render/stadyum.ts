import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * SORULAR 213: oval stadyum (3 × 3 kare). Halkalar aynı merkezden `d` kadar dışa büyüyen, köşesi yumuşak
 * dikdörtgenlerdir (süper elips); tribün, dış cephe ve saçak bunlardan çıkar.
 */
const YON = 44, US = 2 / 2.7;
const EN = 0.79, BOY = 0.57;
/** Işık kulelerinin yeri ve lamba yüksekliği; maç ışıkları da (macIsikView) bunları kullanır. */
export const KULE = { x: 1.27, z: 1.2, y: 1.42 };

export function ovalNokta(a: number, d: number): [number, number] {
  const c = Math.cos(a), s = Math.sin(a);
  return [Math.sign(c) * Math.abs(c) ** US * (EN + d), Math.sign(s) * Math.abs(s) ** US * (BOY + d)];
}
const aci = (k: number, n = YON) => (k / n) * Math.PI * 2;

/** (d0, y0) çizgisinden (d1, y1) çizgisine oval kuşak. Görünen yüz: içten dışa gidişte üst, yukarı gidişte iç. */
export function kusak(d0: number, y0: number, d1: number, y1: number, k0 = 0, k1 = YON, n = YON): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], v = new THREE.Vector3(), t = new THREE.Vector3(), e = new THREE.Vector3();
  const kose = (k: number, d: number, y: number) => {
    const a = aci(k, n), [x, z] = ovalNokta(a, d), p = ovalNokta(a - 0.03, d), q = ovalNokta(a + 0.03, d);
    pos.push(x, y, z);
    // Yüzey normali: teğet × kesit yönü (yuvarlak gövde düz yüzlü görünmesin)
    const [ax, az] = ovalNokta(a, d0), [bx, bz] = ovalNokta(a, d1);
    e.set(bx - ax, y1 - y0, bz - az); t.set(q[0] - p[0], 0, q[1] - p[1]);
    v.crossVectors(t, e).normalize();
    nor.push(v.x, v.y, v.z);
  };
  for (let k = k0; k < k1; k++) {
    kose(k, d0, y0); kose(k + 1, d0, y0); kose(k, d1, y1);
    kose(k + 1, d0, y0); kose(k + 1, d1, y1); kose(k, d1, y1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

export function stadyumModel(taban: string): THREE.BufferGeometry {
  const g = new GeoBuilder().box(2.9, 0.59, 2.9, 0, -0.58, 0, taban).box(2.88, 0.02, 2.88, 0, 0, 0, '#c4c0b6');
  // Koşu yolu ve biçilmiş çim
  g.add(kusak(-0.56, 0.026, 0.02, 0.026), '#b9654a');
  for (let k = 0; k < 8; k++) g.box(0.155, 0.015, 0.8, (k - 3.5) * 0.155, 0.02, 0, k % 2 ? '#3f9e5f' : '#4bb06c');
  const cizgi = (w: number, d: number, x: number, z: number) => g.add(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, 0.038, z), '#ffffff');
  cizgi(0.014, 0.74, 0, 0);
  g.add(new THREE.RingGeometry(0.115, 0.13, 20).rotateX(-Math.PI / 2).translate(0, 0.038, 0), '#ffffff');
  for (const s of [-1, 1]) {
    cizgi(1.18, 0.014, 0, s * 0.37); cizgi(0.014, 0.74, s * 0.585, 0);
    cizgi(0.014, 0.38, s * 0.42, 0); for (const z of [-0.19, 0.19]) cizgi(0.165, 0.014, s * 0.502, z);
    // Kale: iki direk ve üst direk
    for (const z of [-0.075, 0.075]) g.box(0.014, 0.075, 0.014, s * 0.592, 0.03, z, '#ffffff');
    g.box(0.014, 0.014, 0.164, s * 0.592, 0.1, 0, '#ffffff');
  }
  // Tribün: dört basamak, renk blokları arasında merdiven boşluğu
  const renk = ['#e8412c', '#f4f4f0', '#2f6fb8', '#f4f4f0'], SIRA = 4, D = 0.115, H = 0.085;
  g.add(kusak(0.02, 0.02, 0.02, 0.09), '#e9ecef');
  for (let s = 0; s < SIRA; s++) {
    const d = 0.02 + s * D, y = 0.09 + s * H;
    for (let b = 0; b < YON / 11 * 2; b++) {
      const k0 = b * 5.5; // blok sınırları tam sayıya yuvarlanır
      const a = Math.round(k0), z = Math.round(k0 + 5.5);
      g.add(kusak(d, y, d + D, y, a, z - 1), renk[b % 4]).add(kusak(d, y, d + D, y, z - 1, z), '#aab0b6');
    }
    g.add(kusak(d + D, y, d + D, y + H), '#c9ced3');
  }
  // Dış cephe: beyaz gövde, mavi cam kuşak
  const dis = 0.02 + SIRA * D + 0.05, ust = 0.09 + SIRA * H + 0.06;
  g.add(kusak(dis, 0.14, dis, 0.02), '#dfe3e6').add(kusak(dis, 0.26, dis, 0.14), '#5d87a8').add(kusak(dis, ust, dis, 0.26), '#e6e8e6');
  // Saçak: üstü ve altı (karşı tribünden altı görünür), içeri doğru hafif yükselir
  const ic = dis - 0.21, acik = dis + 0.035;
  g.add(kusak(ic, ust + 0.055, acik, ust), '#e3e6e5').add(kusak(acik, ust - 0.012, ic, ust + 0.043), '#b9c0c6');
  g.add(kusak(ic, ust + 0.043, ic, ust + 0.055), '#e8412c').add(kusak(acik, ust, acik, ust - 0.012), '#d5dade');
  // Kapılar ve ışık kuleleri
  for (const z of [1, -1]) g.box(0.34, 0.2, 0.06, 0, 0.02, z * (BOY + dis + 0.01), '#2f6fb8').box(0.4, 0.035, 0.1, 0, 0.22, z * (BOY + dis + 0.02), '#e8412c');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(0.018, 0.034, KULE.y - 0.08, 7).translate(sx * KULE.x, KULE.y / 2 - 0.02, sz * KULE.z), '#8c949c');
    g.add(panoya(new THREE.BoxGeometry(0.3, 0.17, 0.035), sx, sz, 0), '#737b83');
    for (let k = 0; k < 6; k++) g.add(panoya(lamba(k, 0.036), sx, sz, 0.019), '#f3efd2');
  }
  return g.build();
}

/** Panodaki k. lamba (3 × 2). */
export const lamba = (k: number, r: number): THREE.BufferGeometry => new THREE.CircleGeometry(r, 8).translate(((k % 3) - 1) * 0.092, (k < 3 ? 0.5 : -0.5) * 0.084, 0);
/** Parçayı kulenin tepesine, sahaya bakacak biçimde koy (öne eğik). */
export function panoya(g: THREE.BufferGeometry, sx: number, sz: number, ileri: number): THREE.BufferGeometry {
  return g.translate(0, 0, ileri).rotateX(0.5).rotateY(Math.atan2(-sx * KULE.x, -sz * KULE.z)).translate(sx * KULE.x, KULE.y, sz * KULE.z);
}
