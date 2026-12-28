import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { kisi } from './simit';
import { tekneCizgi, tekneGovde } from './tekne';

/**
 * Balık ekmek teknesi (SORULAR 273): kırmızı gövde, altın çıtalar, kıvrık baş ve kıç, saçaklı çatı. Boyu x boyunca, +z kıyıya bakar;
 * iki yanı aynı, bu yüzden ters de bağlanır. y = 0 su yüzü. Kendi çizimimiz, belirli bir teknenin kopyası değil.
 */
const KIR = '#b3262a', KOYU = '#6f1518', ALTIN = '#e3b341', BEYAZ = '#fbf7ee', AHSAP = '#9c6a3e', YESIL = '#3f8f4a', MAVI = '#1f6f8b';
/** Yarım en (kıyıya yanaşma payı bununla hesaplanır) ve mangalın yeri. */
export const TEKNE = { yariEn: 0.15, mangal: { x: -0.17, y: 0.155 } };
const G = 0.075; // güverte
const DIREK = [-0.23, 0, 0.23], CATI = 0.315;

/** Tekne biçiminde ince dilim (pahsız: az üçgen). */
function dilim(w: number, L: number, h: number, y: number): THREE.BufferGeometry {
  return new THREE.ExtrudeGeometry(tekneCizgi(w, L, L * 0.385, L * 0.385, true), { depth: h, bevelEnabled: false, curveSegments: 5 }).rotateX(-Math.PI / 2).rotateY(Math.PI / 2).translate(0, y, 0);
}

export function balikTekne(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  // Gövde: koyu su kesimi, kırmızı borda, altın küpeşte, ahşap güverte
  g.add(dilim(0.26, 0.7, 0.05, -0.035), KOYU).add(dilim(0.306, 0.8, 0.006, 0.045), ALTIN).add(dilim(0.268, 0.72, 0.006, G - 0.004), AHSAP);
  g.add(tekneGovde(0.3, 0.78, 0.06, { bas: 0.3, kic: 0.3, ikiBas: true, r: 0.01 }).rotateY(Math.PI / 2).translate(0, 0.012, 0), KIR);
  for (const s of [-1, 1]) {
    // Yukarı kıvrılan baş ve kıç, ucunda altın top
    g.add(new THREE.TorusGeometry(0.085, 0.012, 5, 8, Math.PI * 0.85).rotateZ(-Math.PI / 3).rotateY(s > 0 ? 0 : Math.PI).translate(s * 0.312, 0.145, 0), ALTIN);
    g.add(new THREE.IcosahedronGeometry(0.02, 1).translate(s * 0.3, 0.232, 0), ALTIN);
    // Bordada altın baklavalar
    for (let k = -1; k <= 1; k++) g.add(new THREE.BoxGeometry(0.022, 0.022, 0.004).rotateZ(Math.PI / 4).translate(k * 0.085, 0.034, s * 0.15), ALTIN);
    // Tezgâhlar iki yanda: üstünde yarım ekmekler, limon ve yeşillik
    g.box(0.44, 0.04, 0.035, 0.01, G, s * 0.108, MAVI).box(0.46, 0.007, 0.05, 0.01, G + 0.04, s * 0.108, BEYAZ);
    for (let k = 0; k < 5; k++) {
      const x = -0.03 + k * 0.048;
      g.add(new THREE.CapsuleGeometry(0.009, 0.02, 1, 5).rotateX(Math.PI / 2).translate(x, G + 0.055, s * 0.108), '#d99a4e');
      if (k % 2) g.box(0.008, 0.005, 0.03, x, G + 0.062, s * 0.108, YESIL);
    }
    for (let k = 0; k < 3; k++) g.add(new THREE.IcosahedronGeometry(0.008, 0).translate(0.2 + (k % 2) * 0.014, G + 0.053, s * (0.1 + k * 0.008)), '#f4d03a');
    // Lastik usturmaçalar
    for (const x of [-0.2, 0.2]) g.add(new THREE.TorusGeometry(0.021, 0.008, 4, 8).translate(x, 0.03, s * 0.158), '#2b2b2b');
  }
  // Mangal: ızgarada balıklar
  const m = TEKNE.mangal;
  g.box(0.13, 0.05, 0.1, m.x, G, 0, '#3a3a3a').box(0.115, 0.006, 0.085, m.x, G + 0.048, 0, '#ff7a2a');
  for (let k = 0; k < 6; k++) g.box(0.12, 0.003, 0.003, m.x, G + 0.056, -0.038 + k * 0.015, '#8c9298');
  for (let k = 0; k < 3; k++) {
    const x = m.x - 0.036 + k * 0.036;
    g.add(new THREE.IcosahedronGeometry(0.013, 0).scale(0.7, 0.45, 2).translate(x, G + 0.065, 0.004), k % 2 ? '#c98f4a' : '#b9c4cc');
    g.add(new THREE.ConeGeometry(0.009, 0.014, 3).rotateX(Math.PI / 2).translate(x, G + 0.065, -0.026), k % 2 ? '#b57a38' : '#a3b0b9');
  }
  // Direkler ve iki yana eğimli çatı, altın saçak dilimleri
  for (const x of DIREK) for (const s of [-1, 1]) g.box(0.011, CATI - G, 0.011, x, G, s * 0.125, ALTIN);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) g.add(new THREE.BoxGeometry(0.069, 0.008, 0.172).rotateX(s * 0.36).translate((k - 3.5) * 0.069, CATI + 0.027, s * 0.078), k % 2 ? BEYAZ : KIR);
    for (let k = 0; k < 11; k++) g.add(new THREE.CylinderGeometry(0.0245, 0.0245, 0.004, 4, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate((k - 5) * 0.05, CATI - 0.004, s * 0.158), k % 2 ? KIR : ALTIN);
  }
  g.box(0.57, 0.012, 0.014, 0, CATI + 0.054, 0, ALTIN);
  // Balık tabelası (yazısız)
  for (const s of [-1, 1]) g.add(new THREE.IcosahedronGeometry(0.03, 1).scale(1.7, 0.75, 0.3).translate(0.01, CATI + 0.092, s * 0.004), '#dfe9ee');
  g.add(new THREE.ConeGeometry(0.024, 0.036, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.3).translate(-0.05, CATI + 0.092, 0), '#c5d4dc').add(new THREE.IcosahedronGeometry(0.005, 0).scale(1, 1, 2.6).translate(0.04, CATI + 0.098, 0), '#22303a');
  return g.build();
}

/** Çatının altındaki fenerler (gece yanar; fener başıyla aynı malzeme). */
export function balikFener(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  for (const x of [-0.17, -0.06, 0.06, 0.17]) for (const s of [-1, 1]) g.add(new THREE.OctahedronGeometry(0.013, 0).scale(1, 1.25, 1).translate(x, CATI - 0.036, s * 0.14), '#ffffff');
  return g.build();
}

/** İki usta: biri mangalın başında, biri ekmek uzatıyor. +z kıyıya. */
export function balikUsta(): THREE.BufferGeometry {
  const a = new GeoBuilder();
  for (const [x, z, don] of [[-0.075, 0.0, -Math.PI / 2], [0.09, 0.025, 0]]) {
    const u = new GeoBuilder();
    kisi(u, 0, 0, 0, x < 0 ? '#2f5d8c' : BEYAZ, x < 0 ? '#3a2a1e' : KIR, 1.02);
    u.box(0.034, 0.05, 0.005, 0, 0.052, 0.0185, x < 0 ? BEYAZ : KIR);
    a.addBuilt(u.build().rotateY(don).translate(x, G, z));
  }
  return a.build();
}

/** Kıyıda ekmeğini alan müşteri: +z tekneye bakar. */
export function balikMusteri(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  kisi(g, 0, 0, 0, '#3f9a78', '#4a3426', 0.95);
  g.add(new THREE.CapsuleGeometry(0.009, 0.022, 2, 6).rotateZ(Math.PI / 2).translate(0, 0.072, 0.034), '#d99a4e').box(0.026, 0.004, 0.012, 0, 0.078, 0.036, YESIL);
  return g.build();
}

/**
 * Teknenin kıyıya göre yeri. `zemin(x, z)` basılan yükseklik, (di, dj) kıyının yönü, `acik`: arka kare de su (tekne biraz taşabilir).
 * Tekne kıyı çizgisine paralel durur: (nx, nz) çizgiye dik yön. `s` karenin ortasından kıyıya, `c` teknenin ortasına uzaklık.
 * `musteri(y)`: teknenin boyunca y kadar ötede kıyıda basılacak nokta; orada kıyı uzaksa null.
 */
export function yanas(zemin: (x: number, z: number) => number, su: number, cx: number, cz: number, di: number, dj: number, acik: boolean) {
  const kuru = (x: number, z: number) => zemin(x, z) > su + 0.02;
  // (nx, nz) yönünde, yana y kaymış çizgide ilk kuru nokta
  const ilk = (nx: number, nz: number, y: number) => { let u = -0.4; while (u < 1.2 && !kuru(cx + nx * u + nz * y, cz + nz * u - nx * y)) u += 0.03; return u; };
  const e = Math.max(-0.8, Math.min(0.8, (ilk(di, dj, 0.28) - ilk(di, dj, -0.28)) / 0.56)), b = Math.hypot(1, e);
  const nx = (di - e * dj) / b, nz = (dj + e * di) / b;
  const s = Math.min(...[-0.32, -0.16, 0, 0.16, 0.32].map((y) => ilk(nx, nz, y)));
  const c = Math.max(acik ? -0.6 : -0.25, Math.min(0.42, s - TEKNE.yariEn - 0.05));
  const musteri = (y: number): [number, number] | null => {
    const u = ilk(nx, nz, y) + 0.06, x = cx + nx * u + nz * y, z = cz + nz * u - nx * y;
    return u < c + 0.75 && kuru(x, z) ? [x, z] : null;
  };
  return { s, c, nx, nz, musteri };
}
