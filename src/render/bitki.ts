import * as THREE from 'three';
import { GeoBuilder } from './geo';

/**
 * Ayrıntılı süs ağaçları ve çiçekler (SORULAR 266). Taç renksizdir (örnek rengiyle boyanır), gövde ve yaprak kendi renginde.
 * `acik: false`: her yerde eski sade model. `yakin`: bu görüş yüksekliğinin altında ayrıntı; uzaklaşırken `pay` kadar gecikir (sınırda gidip gelmesin).
 */
export const BITKI = { acik: true, yakin: 30, pay: 2 };
/** Ayrıntılı model mi çizilsin; en düşük grafikte her zaman sade. */
export const bitkiYakin = (viewH: number, once: boolean, duzey: number): boolean => BITKI.acik && duzey > 0 && viewH < BITKI.yakin + (once ? BITKI.pay : 0);
export const AGAC_TUR = ['kiraz', 'erguvan', 'mimoza', 'salkim'] as const;
export const CICEK_TUR = ['lale', 'papatya', 'lavanta', 'gul'] as const;
/** AGAC_RENK sırasına göre tür. */
export const AGAC_ES = [0, 0, 1, 2, 1, 0, 3];
/** CICEK_RENK sırasına göre tür. */
export const CICEK_ES = [0, 0, 2, 1, 0, 0, 3, 2];
const T = Math.PI * 2;
const top = (r: number, x: number, y: number, z: number, sy = 0.8, yaw = 0) => new THREE.IcosahedronGeometry(r, 0).rotateY(yaw).scale(1, sy, 1).translate(x, y, z);
const damla = (r: number, x: number, y: number, z: number, sy = 1) => new THREE.OctahedronGeometry(r, 0).scale(1, sy, 1).translate(x, y, z);
/** İki nokta arasında incelen dal. */
function dal(g: GeoBuilder, a: number[], b: number[], r0: number, r1: number, renk: string, seg = 5): void {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(new THREE.CylinderGeometry(r1, r0, L, seg, 1, true).applyQuaternion(q).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), renk);
}
const TON = ['#ffffff', '#f3eef0', '#e6dfe3'];

export type BitkiModel = `${(typeof AGAC_TUR)[number] | (typeof CICEK_TUR)[number]}${'G' | 'T'}`;
/** G: gövde, sap ve yaprak; T: boyanan taç. */
export function bitki(ad: BitkiModel): THREE.BufferGeometry {
  const g = new GeoBuilder();
  switch (ad) {
    // Kiraz: yayvan şemsiye taç, ayrı bulutlar
    case 'kirazG':
      dal(g, [0, 0, 0], [0.01, 0.17, 0], 0.036, 0.024, '#6b4a3a', 6);
      for (let k = 0; k < 4; k++) { const t = k * T / 4 + 0.4; dal(g, [0.01, 0.16, 0], [Math.cos(t) * 0.13, 0.31, Math.sin(t) * 0.13], 0.018, 0.009, '#6b4a3a', 4); }
      break;
    case 'kirazT':
      for (let k = 0; k < 5; k++) { const t = k * T / 5 + 0.4; g.add(top(0.098 + (k % 2) * 0.014, Math.cos(t) * 0.14, 0.34 + (k % 3) * 0.018, Math.sin(t) * 0.14, 0.72, k), TON[k % 3]); }
      g.add(top(0.13, 0.01, 0.42, 0, 0.75, 1), '#ffffff');
      for (let k = 0; k < 9; k++) { const t = k * 2.4, r = 0.07 + (k % 3) * 0.062; g.add(damla(0.02, Math.cos(t) * r, 0.485 - r * 0.42, Math.sin(t) * r), '#ffffff'); }
      break;
    // Erguvan: dipten üç gövde, vazo gibi açılan dik taç
    case 'erguvanG':
      for (let k = 0; k < 3; k++) { const t = k * T / 3; dal(g, [Math.cos(t) * 0.015, 0, Math.sin(t) * 0.015], [Math.cos(t) * 0.1, 0.32, Math.sin(t) * 0.1], 0.016, 0.009, '#7a5a4a', 5); }
      break;
    case 'erguvanT':
      for (let k = 0; k < 6; k++) { const t = k * T / 6, r = k % 2 ? 0.12 : 0.085; g.add(top(0.078, Math.cos(t) * r, k % 2 ? 0.31 : 0.4, Math.sin(t) * r, 1.25, k), TON[k % 3]); }
      g.add(top(0.085, 0, 0.5, 0, 1.2), '#ffffff');
      for (let k = 0; k < 6; k++) { const t = k * 1.05 + 0.5; g.add(damla(0.018, Math.cos(t) * 0.055, 0.17 + (k % 3) * 0.035, Math.sin(t) * 0.055), '#ffffff'); }
      break;
    // Mimoza: ince gövde, sarkan ponponlar
    case 'mimozaG':
      dal(g, [0, 0, 0], [0.02, 0.26, 0.01], 0.03, 0.018, '#7d6a52', 6);
      for (let k = 0; k < 5; k++) { const t = k * T / 5; g.add(top(0.085, Math.cos(t) * 0.1, 0.34 + (k % 2) * 0.07, Math.sin(t) * 0.1, 0.7, k), k % 2 ? '#7fa06a' : '#6d9160'); }
      break;
    case 'mimozaT':
      g.add(top(0.1, 0.01, 0.45, 0, 0.8), '#ffffff');
      for (let k = 0; k < 20; k++) { const t = k * 2.4, y = 0.27 + (k / 20) * 0.2, r = 0.185 - Math.abs(y - 0.34) * 0.55; g.add(damla(0.03 + (k % 3) * 0.005, Math.cos(t) * r, y, Math.sin(t) * r), TON[k % 2]); }
      break;
    // Mor salkım: aşağı sarkan salkımlar
    case 'salkimG':
      dal(g, [0, 0, 0], [-0.02, 0.13, 0.01], 0.036, 0.028, '#6a5644', 6); dal(g, [-0.02, 0.13, 0.01], [0.015, 0.36, 0], 0.028, 0.018, '#6a5644', 6); g.add(damla(0.03, -0.02, 0.13, 0.01), '#6a5644');
      for (let k = 0; k < 4; k++) { const t = k * T / 4; g.add(top(0.09, Math.cos(t) * 0.09, 0.42, Math.sin(t) * 0.09, 0.5, k), k % 2 ? '#7ba358' : '#6b944c'); }
      break;
    case 'salkimT':
      g.add(top(0.12, 0, 0.45, 0, 0.55), '#ffffff');
      for (let k = 0; k < 9; k++) { const t = k * T / 9, r = 0.15 + (k % 2) * 0.03, n = 2 + (k % 2); for (let p = 0; p < n; p++) g.add(damla(0.04 - p * 0.009, Math.cos(t) * r, 0.385 - p * 0.052, Math.sin(t) * r, 1.15), TON[p]); }
      break;
    case 'laleG':
      for (let k = 0; k < 7; k++) { const [x, z, h] = yer(k); dal(g, [x, 0, z], [x, h, z], 0.006, 0.005, '#4b8a35', 3); const t = k * 1.9; g.add(yaprak(t, 0.075).translate(x, 0, z), '#4f9440'); g.add(yaprak(t + 2.8, 0.06).translate(x, 0, z), '#5fa54c'); }
      break;
    case 'laleT': // altıgen kadeh, ağzı sivri
      for (let k = 0; k < 7; k++) { const [x, z, h] = yer(k); g.add(new THREE.CylinderGeometry(0.019, 0.01, 0.034, 6, 1, true).translate(x, h + 0.015, z), TON[k % 2]); for (let p = 0; p < 3; p++) { const t = p * T / 3 + k; g.add(new THREE.ConeGeometry(0.0125, 0.026, 3).translate(x + Math.cos(t) * 0.01, h + 0.043, z + Math.sin(t) * 0.01), '#ffffff'); } }
      break;
    case 'papatyaG':
      for (let k = 0; k < 7; k++) { const [x, z, h] = yer(k); dal(g, [x, 0, z], [x, h, z], 0.005, 0.005, '#4b8a35', 3); g.add(yaprak(k * 1.9, 0.045).translate(x, 0, z), '#5a9a45'); g.add(damla(0.012, x, h + 0.008, z, 0.6), '#ffc81e'); }
      break;
    case 'papatyaT':
      for (let k = 0; k < 7; k++) { const [x, z, h] = yer(k); for (let p = 0; p < 7; p++) { const t = p * T / 7 + k; g.add(new THREE.CircleGeometry(0.0125, 4).scale(1.5, 1, 1).rotateX(-Math.PI / 2 + 0.0001).translate(0.022, 0, 0).rotateY(t).translate(x, h + 0.004, z), p % 2 ? '#ffffff' : '#f0eeea'); } }
      break;
    case 'lavantaG':
      g.add(top(0.055, 0, 0.012, 0, 0.5), '#6f9a62');
      for (let k = 0; k < 9; k++) { const [x, z, h] = yer(k); dal(g, [x * 0.5, 0, z * 0.5], [x * 1.05, h * 0.75, z * 1.05], 0.004, 0.004, '#6f9a62', 3); }
      break;
    case 'lavantaT':
      for (let k = 0; k < 9; k++) { const [x, z, h] = yer(k); for (let p = 0; p < 3; p++) g.add(damla(0.0145 - p * 0.003, x * 1.05, h * 0.75 + p * 0.019, z * 1.05, 1.1), TON[p]); }
      break;
    case 'gulG':
      for (let k = 0; k < 4; k++) { const t = k * T / 4; g.add(top(0.046, Math.cos(t) * 0.036, 0.04, Math.sin(t) * 0.036, 0.95, k), k % 2 ? '#3f7f35' : '#4a8d3d'); }
      break;
    case 'gulT':
      for (let k = 0; k < 7; k++) { const [x, z, h] = yer(k), y = 0.052 + (h - 0.075) * 0.9 + (k ? 0 : 0.018); g.add(top(0.02, x, y, z, 0.8, k), '#ececec'); g.add(damla(0.0125, x, y + 0.011, z), '#ffffff'); }
      break;
  }
  return g.build();
}
/** Öbekteki k. çiçeğin yeri ve boyu. */
function yer(k: number): [number, number, number] {
  const r = k === 0 ? 0 : k < 7 ? 0.058 : 0.03, t = k * 1.047 + (k > 6 ? 0.5 : 0);
  return [Math.cos(t) * r, Math.sin(t) * r, 0.085 + ((k * 5) % 7) * 0.006];
}
/** Dışa kıvrılan ince yaprak (iki yüzlü iki üçgen). */
function yaprak(t: number, h: number): THREE.BufferGeometry {
  const w = 0.011, p = [[-w, 0, 0], [w, 0, 0], [0, h, 0.03]], a = [...p, p[0], p[2], p[1]].flat();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals();
  return g.rotateY(t);
}
