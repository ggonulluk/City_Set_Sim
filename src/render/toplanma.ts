import * as THREE from 'three';
import { GeoBuilder } from './geo';

/** Levha önce 0,95 boyundaydı; kullanıcı yarısını istedi (SORULAR 282). */
const BOY = 0.5;

/** Toplanma tabelası (SORULAR 270): yeşil levha, ortaya bakan dört ok ve üç kişi; iki yüzü de aynı. Ön yüz +z. */
export function toplanmaTabelasi(): THREE.BufferGeometry {
  // Dik levha yandan ışık alır: renkler parlak ki uzaktan okunsun
  const g = new GeoBuilder(), Y = 0.95, YESIL = new THREE.Color('#12a35a').multiplyScalar(1.9), BEYAZ = new THREE.Color(1.7, 1.7, 1.7);
  for (const x of [-0.2, 0.2]) g.cylinder(0.018, 0.66, x, 0, 0, '#8b939b', 6);
  g.box(0.66, 0.66, 0.034, 0, Y - 0.33, 0, BEYAZ).box(0.61, 0.61, 0.044, 0, Y - 0.305, 0, YESIL);
  for (const yuz of [0, Math.PI]) {
    const sekil = (p: [number, number][]) => {
      const s = new THREE.Shape(); // köşeler saat yönünün tersine: yüz dışarı baksın
      if (THREE.ShapeUtils.area(p.map(([a, b]) => new THREE.Vector2(a, b))) < 0) p.reverse();
      p.forEach(([a, b], n) => (n ? s.lineTo(a, b) : s.moveTo(a, b)));
      g.add(new THREE.ShapeGeometry(s).translate(0, Y, 0.0235).rotateY(yuz), BEYAZ);
    };
    for (const [u, v] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const f = (a: number, b: number): [number, number] => [u * a, v * b];
      sekil([f(0.15, 0.15), f(0.25, 0.15), f(0.15, 0.25)]);
      sekil([f(0.275, 0.24), f(0.24, 0.275), f(0.175, 0.21), f(0.21, 0.175)]);
    }
    for (const [x, b] of [[0, 1], [-0.092, 0.8], [0.092, 0.8]]) {
      g.add(new THREE.CircleGeometry(0.032 * b, 8).translate(x, 0.082 * b, 0).translate(0, Y, 0.0235).rotateY(yuz), BEYAZ);
      sekil([[x - 0.036 * b, 0.042 * b], [x + 0.036 * b, 0.042 * b], [x + 0.031 * b, -0.12], [x - 0.031 * b, -0.12]]);
    }
  }
  return g.build().scale(BOY, BOY, BOY);
}
