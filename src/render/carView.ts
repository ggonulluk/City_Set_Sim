import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { GeoBuilder } from './geo';

const COLORS = ['#e94b3c', '#2f80ed', '#f2c94c', '#27ae60', '#ffffff', '#9b51e0', '#f2994a', '#56ccf2'].map((c) => new THREE.Color(c));
const LANE = 0.2;

/** Araçlar: tek InstancedMesh. Konumlar simülasyon tikleri arasında yumuşatılır. */
export class CarView {
  readonly mesh: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3(1, 1, 1);
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World, capacity: number) {
    const g = new GeoBuilder()
      .box(0.13, 0.06, 0.24, 0, 0.025, 0, '#ffffff')
      .box(0.11, 0.055, 0.12, 0, 0.085, -0.015, '#cfe3f2')
      .box(0.14, 0.03, 0.05, 0, 0.012, 0.075, '#2b2b2b')
      .box(0.14, 0.03, 0.05, 0, 0.012, -0.075, '#2b2b2b')
      .build();
    this.mesh = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, flatShading: true }), capacity);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
  }

  /** alpha: son tikten bu yana geçen süre / tik süresi (0..1). */
  update(alpha: number, tickDt: number): void {
    const w = this.world, t = w.terrain, N = w.size;
    const cars = w.cars;
    const n = Math.min(cars.length, this.mesh.instanceMatrix.count);
    for (let k = 0; k < n; k++) {
      const c = cars[k];
      const fx = (c.from % N) + 0.5, fz = Math.floor(c.from / N) + 0.5;
      const tx = (c.to % N) + 0.5, tz = Math.floor(c.to / N) + 0.5;
      const tt = Math.min(0.999, c.t + c.speed * tickDt * alpha);
      const dx = tx - fx, dz = tz - fz;
      // Sağ şerit: yönün sağına kaydır
      const x = fx + dx * tt - dz * LANE;
      const z = fz + dz * tt + dx * LANE;
      this.p.set(x, deckHeightAt(t, x, z) + 0.04, z);
      this.q.setFromAxisAngle(this.up, Math.atan2(dx, dz));
      this.mesh.setMatrixAt(k, this.m.compose(this.p, this.q, this.s));
      this.mesh.setColorAt(k, COLORS[c.color % COLORS.length]);
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
    this.mesh.dispose();
  }
}
