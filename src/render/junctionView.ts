import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import { Junction, type World } from '../sim/world';
import { GeoBuilder } from './geo';

const GREEN = new THREE.Color('#3dff6a');
const RED = new THREE.Color('#ff3b2f');
const AMBER = new THREE.Color('#ffb020');

/**
 * Kavşak süsleri: trafik ışıkları (direk + renkli lamba) ve göbek adası.
 * Lambalar her karede simülasyonun ışık evresine göre boyanır.
 */
export class JunctionView {
  readonly group = new THREE.Group();
  private static: THREE.Mesh;
  private lamps: THREE.InstancedMesh;
  private lampAxis: number[] = [];
  private lampTile: number[] = [];
  private seen = { j: -1, r: -1, t: -1 };
  private staticMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });

  constructor(private world: World) {
    this.static = new THREE.Mesh(new THREE.BufferGeometry(), this.staticMat);
    this.static.castShadow = true;
    this.static.receiveShadow = true;
    this.lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 512);
    this.lamps.count = 0;
    this.lamps.frustumCulled = false;
    this.group.add(this.static, this.lamps);
  }

  update(): void {
    const v = this.world.version;
    if (v.junctions !== this.seen.j || v.roads !== this.seen.r || v.terrain !== this.seen.t) {
      this.seen = { j: v.junctions, r: v.roads, t: v.terrain };
      this.rebuild();
    }
    // Lamba renkleri
    const tr = this.world.traffic;
    for (let k = 0; k < this.lamps.count; k++) {
      const a = tr.lightAxis(this.lampTile[k]);
      this.lamps.setColorAt(k, a === -1 ? AMBER : a === this.lampAxis[k] ? GREEN : RED);
    }
    if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const g = new GeoBuilder();
    let parts = 0;
    const m = new THREE.Matrix4();
    let lamp = 0;
    this.lampAxis = [];
    this.lampTile = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = w.idx(i, j);
        if (!w.isJunction(i, j)) continue;
        const type = w.junctions[k];
        const cx = i + 0.5, cz = j + 0.5;
        const y = deckHeightAt(t, cx, cz);
        if (type === Junction.Roundabout) {
          g.cylinder(0.14, 0.05, cx, y + 0.02, cz, '#e2ded4', 16);
          g.cylinder(0.12, 0.06, cx, y + 0.03, cz, '#6fbf4f', 16);
          g.add(new THREE.IcosahedronGeometry(0.06, 0).translate(cx, y + 0.14, cz), '#4f9a3c');
          g.cylinder(0.012, 0.06, cx, y + 0.07, cz, '#7a5534', 5);
          parts++;
        } else if (type === Junction.Light) {
          // Köşelerde direk: iki köşe kuzey-güney trafiğine (eksen 0), iki köşe doğu-batı trafiğine (eksen 1) bakar
          const corners: [number, number, number][] = [[0.1, 0.1, 0], [0.9, 0.9, 0], [0.9, 0.1, 1], [0.1, 0.9, 1]];
          for (const [ox, oz, axis] of corners) {
            const px = i + ox, pz = j + oz, py = deckHeightAt(t, px, pz);
            g.cylinder(0.012, 0.32, px, py + 0.05, pz, '#3a3f45', 5);
            g.box(0.07, 0.08, 0.07, px, py + 0.37, pz, '#2a2d31');
            if (lamp < this.lamps.instanceMatrix.count) {
              this.lamps.setMatrixAt(lamp, m.makeTranslation(px, py + 0.48, pz));
              this.lampAxis.push(axis);
              this.lampTile.push(k);
              lamp++;
            }
            parts++;
          }
        }
      }
    }
    // Şehir dışı bağlantısı: harita kenarındaki yolda yeşil yön tabelası
    if (w.traffic.connected) for (const k of w.traffic.edges) {
      const i = k % N, j = Math.floor(k / N);
      const out = i === 0 ? [-1, 0] : i === N - 1 ? [1, 0] : j === 0 ? [0, -1] : [0, 1];
      // Tabela yolun sağında, şehre girene dönük
      const sx = i + 0.5 - out[1] * 0.45, sz = j + 0.5 + out[0] * 0.45;
      const py = deckHeightAt(t, sx, sz);
      g.cylinder(0.015, 0.36, sx, py, sz, '#6b7178', 5);
      const board = new THREE.BoxGeometry(0.26, 0.13, 0.02).rotateY(Math.atan2(out[0], out[1])).translate(sx, py + 0.4, sz);
      g.add(board, '#1f8a4c');
      parts++;
    }
    this.static.geometry.dispose();
    this.static.geometry = parts ? g.build() : new THREE.BufferGeometry();
    this.lamps.count = lamp;
    this.lamps.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.static.geometry.dispose();
    this.staticMat.dispose();
    this.lamps.geometry.dispose();
    (this.lamps.material as THREE.Material).dispose();
    this.lamps.dispose();
  }
}
