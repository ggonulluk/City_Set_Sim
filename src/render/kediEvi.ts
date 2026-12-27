import * as THREE from 'three';
import type { World } from '../sim/world';
import { GeoBuilder } from './geo';

/** Süslerin yön sırası (dikkat: sim/world.ts `DIRS`ten farklı; `decorRot` bu sıranın üstüne sayar). */
export const SUS_YON: readonly [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/** Karenin yanındaki yol ya da patikanın yönü (SUS_YON sırası); yoksa -1. */
export const yolYonu = (w: World, i: number, j: number): number => SUS_YON.findIndex(([di, dj]) => w.isRoad(i + di, j + dj) || w.isPath(i + di, j + dj));

/** Patikadaki tezgâh ya da ev hangi kenarda dursun: patikanın uzanmadığı kenar (yürüyenlerin yolunu kesmesin); ↻ öteki boş kenara geçirir. */
export function patikaKenari(w: World, i: number, j: number): number {
  const bos = [3, 1, 2, 0].filter((d) => { const x = i + SUS_YON[d][0], y = j + SUS_YON[d][1]; return !w.isPath(x, y) && !w.isRoad(x, y); });
  return bos.length ? bos[w.decorRot[w.idx(i, j)] % bos.length] : (3 + w.decorRot[w.idx(i, j)]) % 4;
}

/** Kedi evinin yeri ve yönü: patikada kenarda durup patikaya bakar, başka yerde yola döner; ↻ yönü değiştirir. Kediler de bunu kullanır. */
export function kediEviYeri(w: World, i: number, j: number): { x: number; z: number; yon: number } {
  const patika = w.isPath(i, j), d = patika ? patikaKenari(w, i, j) : (Math.max(yolYonu(w, i, j), 0) + w.decorRot[w.idx(i, j)]) % 4, [di, dj] = SUS_YON[d], s = patika ? 0.36 : -0.14;
  return { x: i + 0.5 + di * s, z: j + 0.5 + dj * s, yon: patika ? Math.atan2(-di, -dj) : Math.atan2(di, dj) };
}

/** Kediler evin önünde gezinir: önden uzaklıklar (her kediye ayrı şerit) ve şeridin yarı boyu. */
export const KEDI_SERIT = { on: [0.17, 0.25, 0.33], onPatika: [0.15, 0.19, 0.23], yari: 0.3 };

/** Kedi evi (SORULAR 245): iki katlı ahşap ev ve yanında küçüğü, mama ve su kabı, damda uyuyan kedi. +z öne bakar. */
export function kediEvi(): THREE.BufferGeometry {
  const g = new GeoBuilder(), AHSAP = '#c98f55', KOYU = '#8a5a33', KAPI = '#3a271b', MAVI = '#2f8f9d', TURUNCU = '#e58a3a';
  const kapi = (x: number, y: number, z: number, r: number) => {
    // Üstü yuvarlak giriş: açık renkli çerçeve ve koyu iç
    g.add(new THREE.CylinderGeometry(r + 0.006, r + 0.006, 0.004, 12).rotateX(Math.PI / 2).translate(x, y + r, z), '#f3dfae').box((r + 0.006) * 2, r, 0.004, x, y, z, '#f3dfae');
    g.add(new THREE.CylinderGeometry(r, r, 0.006, 12).rotateX(Math.PI / 2).translate(x, y + r, z + 0.001), KAPI).box(r * 2, r, 0.006, x, y, z + 0.001, KAPI);
  };
  const dam = (x: number, y: number, w: number, d: number, c: string) => {
    for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(w * 0.62, 0.009, d).rotateZ(-s * 0.5).translate(x + s * w * 0.255, y + 0.018, 0), c);
  };
  // Ayaklar ve büyük ev: iki kat, arada raf
  for (const x of [-0.105, 0.035]) for (const z of [-0.045, 0.045]) g.box(0.012, 0.02, 0.012, x, 0, z, KOYU);
  g.box(0.16, 0.075, 0.12, -0.035, 0.02, 0, AHSAP).box(0.175, 0.007, 0.15, -0.035, 0.095, 0.008, KOYU).box(0.16, 0.065, 0.11, -0.035, 0.102, -0.003, '#d9a66c');
  for (const y of [0.045, 0.07]) g.box(0.162, 0.002, 0.122, -0.035, y, 0, KOYU);
  // Kalkan duvar (dam altı) ve dam
  g.box(0.1, 0.014, 0.108, -0.035, 0.167, -0.003, '#d9a66c');
  dam(-0.035, 0.172, 0.17, 0.145, MAVI);
  kapi(-0.075, 0.026, 0.061, 0.021); kapi(0.007, 0.026, 0.061, 0.021); kapi(-0.035, 0.106, 0.053, 0.021);
  // Yanındaki küçük ev
  g.box(0.085, 0.062, 0.1, 0.1, 0.006, -0.005, '#f0e2c4').box(0.09, 0.006, 0.105, 0.1, 0, -0.005, KOYU);
  dam(0.1, 0.066, 0.095, 0.12, TURUNCU);
  kapi(0.1, 0.01, 0.046, 0.019);
  // Mama ve su kabı
  for (const [x, c, ic] of [[0.075, '#d6453d', '#a8703c'], [0.125, '#3f7fc0', '#bfe6f5']] as const) {
    g.add(new THREE.CylinderGeometry(0.016, 0.02, 0.012, 10).translate(x, 0.006, 0.095), c);
    g.add(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 10).translate(x, 0.012, 0.095), ic);
  }
  // Rafta kıvrılıp uyuyan tekir
  g.add(new THREE.IcosahedronGeometry(0.02, 1).scale(1.35, 0.7, 0.95).translate(0.022, 0.115, 0.066), '#f0a050');
  g.add(new THREE.IcosahedronGeometry(0.0125, 1).translate(0.004, 0.115, 0.076), '#f0a050');
  for (const s of [-1, 1]) g.add(new THREE.ConeGeometry(0.0045, 0.009, 4).translate(0.004 + s * 0.007, 0.128, 0.075), '#d98a3c');
  g.add(new THREE.TorusGeometry(0.019, 0.0045, 4, 8, 2.6).rotateX(Math.PI / 2).translate(0.022, 0.107, 0.07), '#fbf7ee');
  return g.build();
}
