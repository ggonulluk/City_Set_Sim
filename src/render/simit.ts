import * as THREE from 'three';
import { GeoBuilder } from './geo';

/** Simit tezgâhı (SORULAR 245): kırmızı araba, camlı dolapta simitler, çizgili tente. +z müşteriye bakar. */
export function simitTezgahi(): THREE.BufferGeometry {
  const g = new GeoBuilder(), KIR = '#c8322b', KOYU = '#8f1f1b', ALTIN = '#e0b13c', SIMIT = '#c47a2c', CAM = '#d5ecf5';
  const W = 0.27, D = 0.13;
  // Araba kasası: kırmızı, altın çıtalı
  g.box(W, 0.055, D, 0, 0.038, 0, KIR).box(W + 0.008, 0.007, D + 0.008, 0, 0.09, 0, ALTIN).box(W + 0.004, 0.006, D + 0.004, 0, 0.038, 0, KOYU);
  for (const x of [-0.08, 0, 0.08]) g.box(0.055, 0.028, 0.003, x, 0.053, D / 2 + 0.001, '#f3dfae');
  // İki büyük tekerlek (ispitli) ve öndeki dayak
  for (const s of [-1, 1]) {
    g.add(new THREE.CylinderGeometry(0.036, 0.036, 0.008, 12).rotateX(Math.PI / 2).translate(-0.06, 0.036, s * (D / 2 + 0.007)), '#4a3222');
    g.add(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 8).rotateX(Math.PI / 2).translate(-0.06, 0.036, s * (D / 2 + 0.007)), ALTIN);
    g.box(0.01, 0.04, 0.01, 0.11, 0, s * 0.05, '#4a3222');
  }
  // İtme kolu
  g.box(0.06, 0.008, 0.008, -W / 2 - 0.03, 0.082, 0.045, '#7a5534').box(0.06, 0.008, 0.008, -W / 2 - 0.03, 0.082, -0.045, '#7a5534').box(0.008, 0.01, 0.1, -W / 2 - 0.06, 0.081, 0, '#7a5534');
  // Camlı dolap: arka ve yan camlar, önü açık görünür; içinde üst üste simitler
  const y0 = 0.097, h = 0.075;
  g.box(W - 0.02, h, 0.004, 0, y0, -D / 2 + 0.01, CAM);
  for (const s of [-1, 1]) g.box(0.004, h, D - 0.02, s * (W / 2 - 0.01), y0, 0, CAM);
  g.box(W - 0.02, 0.003, D - 0.03, 0, y0 + 0.036, -0.004, '#eef6f8').box(W - 0.01, 0.008, D - 0.01, 0, y0 + h, 0, ALTIN);
  for (const s of [-1, 1]) g.box(0.006, h, 0.006, s * (W / 2 - 0.01), y0, D / 2 - 0.01, ALTIN);
  for (const kat of [0, 1]) for (let k = 0; k < 5; k++)
    g.add(new THREE.TorusGeometry(0.018, 0.0075, 5, 9).rotateX(-0.95).translate((k - 2) * 0.047, y0 + 0.018 + kat * 0.037, 0.018), k % 2 ? '#b56a22' : SIMIT);
  // Tente: iki direk, kırmızı beyaz çizgili eğik örtü ve saçak
  for (const s of [-1, 1]) g.box(0.007, 0.14, 0.007, s * (W / 2 - 0.012), y0 + 0.075, -0.03, '#f4efe2');
  const n = 7, b = (W + 0.06) / n;
  for (let k = 0; k < n; k++) {
    const x = (k - (n - 1) / 2) * b, c = k % 2 ? '#fbf7ee' : KIR;
    g.add(new THREE.BoxGeometry(b, 0.008, 0.21).rotateX(0.28).translate(x, 0.302, 0.01), c);
    g.box(b, 0.022, 0.005, x, 0.252, 0.111, c);
  }
  return g.build();
}

/** Ayakta duran küçük kişi (~0,15 boy, +z'ye bakar): yayalarla aynı ölçüde, sade. */
export function kisi(g: GeoBuilder, x: number, z: number, don: number, gomlek: string, sac: string, boy = 1): void {
  const ekle = (o: THREE.BufferGeometry, c: string) => g.add(o.rotateY(don).scale(boy, boy, boy).translate(x, 0, z), c);
  for (const s of [-1, 1]) {
    ekle(new THREE.CylinderGeometry(0.009, 0.009, 0.052, 6).translate(s * 0.011, 0.026, 0), '#3b4a63');
    ekle(new THREE.CylinderGeometry(0.0075, 0.0075, 0.05, 6).rotateX(-0.6).translate(s * 0.028, 0.083, 0.012), gomlek);
  }
  ekle(new THREE.CylinderGeometry(0.018, 0.022, 0.058, 8).scale(1.1, 1, 0.8).translate(0, 0.08, 0), gomlek);
  ekle(new THREE.IcosahedronGeometry(0.022, 1).translate(0, 0.128, 0), '#f1c7a0');
  ekle(new THREE.IcosahedronGeometry(0.0235, 1).scale(1, 0.7, 1).translate(0, 0.138, -0.003), sac);
}

/** Simitçi: tezgâhın yanında, beyaz önlük ve kep. */
export function simitci(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  kisi(g, 0.185, 0.02, 0.35, '#3f7fc0', '#fbf7ee', 1.08);
  g.add(new THREE.BoxGeometry(0.036, 0.062, 0.006).rotateY(0.35).translate(0.185 + 0.0068, 0.072, 0.02 + 0.0195), '#fbf7ee');
  return g.build();
}

/** Müşteri çocuk: tezgâha bakar, elinde simit. */
export function simitMusteri(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  kisi(g, 0, 0, 0, '#ffc93c', '#4a3426', 0.82);
  g.add(new THREE.TorusGeometry(0.014, 0.006, 5, 8).translate(0.024, 0.066, 0.034), '#c47a2c');
  return g.build();
}
