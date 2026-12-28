import * as THREE from 'three';

/** Sağlık işareti: öne (+z) bakan kalp, ortası sıfırda. Kırmızı haç korunan bir işarettir, kullanılmaz (SORULAR 253). */
export function kalpGeo(b: number, derin = 0.02): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -b); s.bezierCurveTo(-b * 1.5, 0, -b * 0.9, b * 1.1, 0, b * 0.45); s.bezierCurveTo(b * 0.9, b * 1.1, b * 1.5, 0, 0, -b);
  return new THREE.ExtrudeGeometry(s, { depth: derin, bevelEnabled: false, curveSegments: 8 });
}

/** Hastane işareti: öne (+z) bakan düz H harfi, ortası sıfırda; boy yüksekliği. */
export function harfH(boy: number): THREE.BufferGeometry {
  const n: [number, number][] = [[-0.4, -0.5], [-0.4, 0.5], [-0.17, 0.5], [-0.17, 0.12], [0.17, 0.12], [0.17, 0.5], [0.4, 0.5], [0.4, -0.5], [0.17, -0.5], [0.17, -0.12], [-0.17, -0.12], [-0.17, -0.5]];
  return new THREE.ShapeGeometry(new THREE.Shape(n.map(([x, y]) => new THREE.Vector2(x * boy, y * boy))));
}
