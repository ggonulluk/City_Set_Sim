import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Düğün süsü (SORULAR 208): kaputta kurdele, tavanda çiçek, arkada balonlar. Arabanın boyuna göre konur,
 * böylece her çağın otomobiline oturur. +z ön.
 */
export function dugunSusu(gelin: boolean, araba: THREE.BufferGeometry): THREE.BufferGeometry {
  araba.computeBoundingBox();
  const b = araba.boundingBox!, tavan = b.max.y, on = b.max.z, arka = b.min.z, g = new GeoBuilder();
  const top = (r: number, x: number, y: number, z: number, renk: string) => g.add(new THREE.SphereGeometry(r, 8, 6).translate(x, y, z), renk);
  // Kaputta V kurdele ve fiyonk
  const kaput = tavan * 0.72;
  for (const s of [-1, 1]) g.add(new THREE.BoxGeometry(0.014, 0.008, on * 0.75).rotateY(s * 0.42).translate(s * 0.026, kaput, on * 0.62), gelin ? '#ff5f9e' : '#ffffff');
  top(gelin ? 0.022 : 0.016, 0, kaput + 0.008, on * 0.95, gelin ? '#ff3d84' : '#ffd21f');
  // Tavanda çiçekler (gelin arabasında çelenk)
  const cicek = gelin ? ['#ff5f9e', '#ffffff', '#ffd21f', '#ff5f9e', '#ffffff', '#ffd21f', '#ff8fbd'] : ['#ff5f9e', '#ffffff', '#ffd21f'];
  cicek.forEach((r, k) => {
    const a = (k / cicek.length) * Math.PI * 2, R = gelin ? 0.036 : 0.02;
    top(gelin ? 0.017 : 0.014, Math.cos(a) * R, tavan + 0.008, Math.sin(a) * R - 0.01, r);
  });
  // Arkada ipli balonlar
  const balon: [number, number, number, string][] = gelin
    ? [[-0.045, 0.13, 0, '#ff5f9e'], [0.045, 0.14, 0.01, '#ffffff'], [0, 0.175, -0.02, '#ff3d84'], [-0.03, 0.2, 0.03, '#ffffff'], [0.04, 0.205, -0.03, '#ff8fbd']]
    : [[-0.03, 0.11, 0, '#ffffff'], [0.032, 0.13, -0.01, '#ff5f9e']];
  for (const [x, y, z, renk] of balon) {
    g.box(0.004, y, 0.004, x * 0.5, tavan - 0.02, arka * 0.7 + z * 0.5, '#f4f1ea');
    top(gelin ? 0.036 : 0.03, x, tavan + y, arka * 0.7 + z, renk);
  }
  return g.build();
}
