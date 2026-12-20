import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { SurfaceQuads } from './geo';
import { PLAN } from '../data/plan';

/**
 * Bölge planı görünümü (Not 112): yarı saydam renk ve bölge sınırında kenar şeridi.
 * Yalnızca açıkken (Planla aracı) ve plan ya da arazi değişince yeniden kurulur.
 */
export class PlanView {
  readonly group = new THREE.Group();
  private dolgu: THREE.Mesh;
  private kenar: THREE.Mesh;
  private seen = '';

  constructor(private readonly world: World) {
    const mat = (opacity: number) =>
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    this.dolgu = new THREE.Mesh(new THREE.BufferGeometry(), mat(PLAN.saydam));
    this.kenar = new THREE.Mesh(new THREE.BufferGeometry(), mat(0.95));
    this.dolgu.renderOrder = this.kenar.renderOrder = 3;
    this.group.add(this.dolgu, this.kenar);
    this.group.visible = false;
  }

  update(on: boolean): void {
    this.group.visible = on;
    if (!on) return;
    const w = this.world, p = w.plan, N = w.size;
    const key = `${p.surum}.${w.version.terrain}`;
    if (key === this.seen) return;
    this.seen = key;
    const t = w.terrain;
    const d = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const e = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const renk = PLAN.renkler.map((r) => new THREE.Color(r));
    const K = PLAN.kenar, L = 0.1;
    for (let k = 0; k < p.kare.length; k++) {
      const no = p.kare[k];
      if (!no) continue;
      const b = p.bolge(no);
      if (!b) continue;
      const i = k % N, j = Math.floor(k / N), c = renk[b.renk];
      d.quad(i, j, i + 1, j + 1, L, c);
      const ayri = (di: number, dj: number) => {
        const a = i + di, bj = j + dj;
        return a < 0 || bj < 0 || a >= N || bj >= N || p.kare[bj * N + a] !== no;
      };
      if (ayri(0, -1)) e.quad(i, j, i + 1, j + K, L + 0.01, c);
      if (ayri(0, 1)) e.quad(i, j + 1 - K, i + 1, j + 1, L + 0.01, c);
      if (ayri(-1, 0)) e.quad(i, j, i + K, j + 1, L + 0.01, c);
      if (ayri(1, 0)) e.quad(i + 1 - K, j, i + 1, j + 1, L + 0.01, c);
    }
    this.dolgu.geometry.dispose();
    this.dolgu.geometry = d.toGeometry();
    this.kenar.geometry.dispose();
    this.kenar.geometry = e.toGeometry();
  }

  dispose(): void {
    this.dolgu.geometry.dispose();
    this.kenar.geometry.dispose();
    (this.dolgu.material as THREE.Material).dispose();
    (this.kenar.material as THREE.Material).dispose();
  }
}
