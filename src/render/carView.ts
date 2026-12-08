import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { laneOffset, pose, type Pose } from '../sim/traffic';
import { TRAFIK } from '../data/yollar';
import { GeoBuilder } from './geo';

const CAR_COLORS = ['#e94b3c', '#2f80ed', '#f2c94c', '#27ae60', '#ffffff', '#9b51e0', '#f2994a', '#56ccf2'].map((c) => new THREE.Color(c));
const SHIRTS = ['#ef6f6c', '#5b8def', '#f7c548', '#4cc38a', '#b36ae2', '#ff9f5a', '#4fc1e9', '#f2f2f2'].map((c) => new THREE.Color(c));

/** Araçlar ve yayalar: her biri tek InstancedMesh. Konumlar tikler arasında yumuşatılır. */
export class CarView {
  readonly group = new THREE.Group();
  private cars: THREE.InstancedMesh;
  private walkers: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3(1, 1, 1);
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  private pose: Pose = { x: 0, z: 0, dx: 0, dz: 1 };

  constructor(private world: World, carCapacity: number, walkerCapacity: number) {
    const car = new GeoBuilder()
      .box(0.13, 0.06, 0.24, 0, 0.025, 0, '#ffffff')
      .box(0.11, 0.055, 0.12, 0, 0.085, -0.015, '#cfe3f2')
      .box(0.14, 0.03, 0.05, 0, 0.012, 0.075, '#2b2b2b')
      .box(0.14, 0.03, 0.05, 0, 0.012, -0.075, '#2b2b2b')
      .build();
    const person = new GeoBuilder()
      .box(0.035, 0.05, 0.03, 0, 0, 0, '#3b4a63')
      .box(0.045, 0.06, 0.035, 0, 0.05, 0, '#ffffff')
      .box(0.035, 0.035, 0.035, 0, 0.11, 0, '#f1c7a0')
      .build();
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    this.cars = new THREE.InstancedMesh(car, mat(), carCapacity);
    this.walkers = new THREE.InstancedMesh(person, mat(), walkerCapacity);
    for (const m of [this.cars, this.walkers]) {
      m.castShadow = false; // küçük araçların gölgesi görünmez; gölge haritası yalnızca şehir değişince yenilenir
      m.frustumCulled = false;
      m.count = 0;
      this.group.add(m);
    }
  }

  private place(mesh: THREE.InstancedMesh, k: number, ps: Pose, lift: number, color: THREE.Color): void {
    const t = this.world.terrain;
    this.p.set(ps.x, deckHeightAt(t, ps.x, ps.z) + lift, ps.z);
    this.q.setFromAxisAngle(this.up, Math.atan2(ps.dx, ps.dz));
    mesh.setMatrixAt(k, this.m.compose(this.p, this.q, this.s));
    mesh.setColorAt(k, color);
  }

  /** alpha: son tikten bu yana geçen süre / tik süresi (0..1). */
  update(alpha: number, tickDt: number): void {
    const w = this.world, N = w.size, tr = w.traffic;
    const cars = tr.cars;
    const n = Math.min(cars.length, this.cars.instanceMatrix.count);
    for (let k = 0; k < n; k++) {
      const c = cars[k];
      const tile = c.path[c.k];
      const tt = Math.min(0.999, c.t + c.v * tickDt * alpha);
      pose(N, c.path[c.k - 1] ?? -1, tile, c.path[c.k + 1] ?? -1, tt, laneOffset(w.roads[tile], c.lane), this.pose);
      this.place(this.cars, k, this.pose, 0.04, CAR_COLORS[c.color % CAR_COLORS.length]);
    }
    this.cars.count = n;

    const ws = tr.walkers;
    const m = Math.min(ws.length, this.walkers.instanceMatrix.count);
    for (let k = 0; k < m; k++) {
      const p = ws[k];
      const tt = Math.min(0.999, p.t + TRAFIK.yayaHizi * tickDt * alpha);
      pose(N, p.prev, p.cur, p.next, tt, TRAFIK.yayaOfset, this.pose);
      this.place(this.walkers, k, this.pose, 0.065, SHIRTS[p.color % SHIRTS.length]);
    }
    this.walkers.count = m;

    for (const mesh of [this.cars, this.walkers]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mesh of [this.cars, this.walkers]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    }
  }
}
