import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { SurfaceQuads } from './geo';

const RENK = new THREE.Color('#ffb020');

/** Oylama yapılan mahallenin haritadaki çerçevesi (SORULAR 277). Alan ya da arazi değişince yeniden kurulur. */
export class OylamaView {
  readonly group = new THREE.Group();
  private readonly dolgu: THREE.Mesh;
  private readonly kenar: THREE.Mesh;
  private seen = '';

  constructor(private readonly world: World) {
    const mat = (depthTest: boolean) => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, depthTest, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
    this.dolgu = new THREE.Mesh(new THREE.BufferGeometry(), mat(true));
    this.kenar = new THREE.Mesh(new THREE.BufferGeometry(), mat(false)); // çerçeve binaların ardında da görünsün
    this.dolgu.renderOrder = 3;
    this.kenar.renderOrder = 5;
    this.group.add(this.dolgu, this.kenar);
    this.group.visible = false;
  }

  /** `anahtar` alanı tanımlar; değişmedikçe yeniden kurulmaz. null: gizle. */
  update(alan: (() => Set<number>) | null, anahtar: string, now: number): void {
    this.group.visible = !!alan;
    if (!alan) return;
    (this.dolgu.material as THREE.MeshBasicMaterial).opacity = 0.2 + 0.06 * Math.sin(now * 3);
    (this.kenar.material as THREE.MeshBasicMaterial).opacity = 0.75 + 0.2 * Math.sin(now * 3);
    const w = this.world, key = `${anahtar}.${w.version.terrain}`;
    if (key === this.seen) return;
    this.seen = key;
    const N = w.size, K = 0.16, L = 0.12, s = alan();
    const d = new SurfaceQuads((x, z) => deckHeightAt(w.terrain, x, z)), e = new SurfaceQuads((x, z) => deckHeightAt(w.terrain, x, z));
    for (const k of s) {
      const i = k % N, j = Math.floor(k / N);
      d.quad(i, j, i + 1, j + 1, L, RENK);
      if (!s.has(k - N)) e.quad(i, j, i + 1, j + K, L + 0.01, RENK);
      if (!s.has(k + N)) e.quad(i, j + 1 - K, i + 1, j + 1, L + 0.01, RENK);
      if (i === 0 || !s.has(k - 1)) e.quad(i, j, i + K, j + 1, L + 0.01, RENK);
      if (i === N - 1 || !s.has(k + 1)) e.quad(i + 1 - K, j, i + 1, j + 1, L + 0.01, RENK);
    }
    this.dolgu.geometry.dispose(); this.dolgu.geometry = d.toGeometry();
    this.kenar.geometry.dispose(); this.kenar.geometry = e.toGeometry();
  }

  dispose(): void {
    for (const m of [this.dolgu, this.kenar]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
  }
}
