import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Tile, tileAt } from '../sim/terrain';
import { surfaceY } from './smoothTerrain';
import { GeoBuilder } from './geo';
import { VAPUR } from '../data/raylar';
import type { World } from '../sim/world';

/**
 * Vapur (Not 64): iskeleler ve hat boyunca şamandıralar. 1. adım yalnızca durağan görüntü;
 * vapurlar 2. adımda eklenir.
 */
export class VapurView {
  readonly group = new THREE.Group();
  private statics: THREE.Mesh;
  private seen = { r: -1, t: -1, c: '' };

  constructor(private world: World) {
    this.statics = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
    this.statics.castShadow = this.statics.receiveShadow = true;
    this.group.add(this.statics);
  }

  update(): void {
    const v = this.world.version;
    if (v.rails === this.seen.r && v.terrain === this.seen.t && this.world.cag === this.seen.c) return;
    if (v.terrain !== this.seen.t) this.world.vapurYenile(); // arazi değişince su yolu yeniden
    this.seen = { r: v.rails, t: v.terrain, c: this.world.cag };
    this.rebuild();
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size, W = t.waterLevel;
    const parts: THREE.BufferGeometry[] = [];
    const eski = w.cag === '1900';
    const buoys = new GeoBuilder();
    w.vapurlar.forEach(([a, b], n) => {
      const yol = w.vapurYollari[n] ?? [a, b];
      for (const [uc, komsu] of [[a, yol[1]], [b, yol[yol.length - 2]]]) {
        const i = uc % N, j = Math.floor(uc / N);
        // İskelenin yüzü: hattın ilk su karesine doğru (yoksa herhangi bir su komşusu)
        let ki = komsu % N, kj = Math.floor(komsu / N);
        if (komsu === undefined || Math.abs(ki - i) + Math.abs(kj - j) !== 1) {
          const s = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([di, dj]) => tileAt(t, i + di, j + dj) === Tile.Water) ?? [0, 1];
          ki = i + s[0]; kj = j + s[1];
        }
        parts.push(iskele(i + 0.5, surfaceY(t, i + 0.5, j + 0.5), j + 0.5, Math.atan2(ki - i, kj - j), W, eski));
      }
      // Şamandıralar: su karelerinde, aralıklı (iskelelerin hemen önü hariç)
      for (let k = 2; k < yol.length - 2; k += VAPUR.samandira) {
        const x = (yol[k] % N) + 0.5, z = Math.floor(yol[k] / N) + 0.5;
        buoys.cylinder(0.05, 0.08, x, W - 0.02, z, '#e8412c', 8).cylinder(0.035, 0.05, x, W + 0.06, z, '#f4f1ea', 8);
      }
    });
    if (w.vapurlar.length) parts.push(buoys.build());
    this.statics.geometry.dispose();
    this.statics.geometry = parts.length ? mergeGeometries(parts) ?? new THREE.BufferGeometry() : new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
  }

  dispose(): void {
    this.statics.geometry.dispose();
    (this.statics.material as THREE.Material).dispose();
  }
}

/**
 * İskele: karada bekleme salonu, suya uzanan ahşap iskele, babalar. Yerel +z suya doğru.
 * Günümüz: krem salon, kırmızı kiremit; 1900: ahşap salon, kurşuni çatı.
 */
export function iskele(x: number, y: number, z: number, yaw: number, W: number, eski: boolean): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const deck = Math.max(W + 0.08, y) - y; // iskele tahtası su üstünde, kara yüksekse karayla aynı
  g.box(0.9, 0.4, 0.9, 0, -0.38, 0, '#9a968d'); // taş rıhtım
  g.box(0.66, 0.34, 0.4, 0, 0.02, -0.18, eski ? '#b98d5e' : '#f1e6cf');
  g.roof(0.74, 0.16, 0.48, 0, 0.36, -0.18, eski ? '#6d767c' : '#b5533c');
  g.panel(0.14, 0.22, 0, 0.02, 0.021, '#5b4636').panel(0.12, 0.1, -0.2, 0.16, 0.021, '#86b7d6', 1).panel(0.12, 0.1, 0.2, 0.16, 0.021, '#86b7d6', 1);
  g.box(0.24, 0.07, 0.02, 0, 0.27, 0.025, '#2f6fb0'); // tabela
  g.box(0.46, 0.05, 1.05, 0, deck + 0.02, 0.55, '#8a6a46'); // suya uzanan iskele
  for (const sx of [-0.2, 0.2]) for (const sz of [0.45, 0.8, 1.05]) g.cylinder(0.03, 0.3, sx, deck - 0.28, sz, '#5e4630', 6); // kazık
  for (const sx of [-0.2, 0.2]) g.cylinder(0.03, 0.07, sx, deck + 0.07, 1.0, '#3d3a36', 6); // baba
  const geo = g.build();
  geo.rotateY(yaw);
  geo.translate(x, y, z);
  return geo;
}
