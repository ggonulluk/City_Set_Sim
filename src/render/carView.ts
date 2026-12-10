import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { laneOffset, pose, walkerPose, type Pose } from '../sim/traffic';
import { TRAFIK } from '../data/yollar';
import { GeoBuilder } from './geo';

const CAR_COLORS = ['#e94b3c', '#2f80ed', '#f2c94c', '#27ae60', '#ffffff', '#9b51e0', '#f2994a', '#56ccf2'].map((c) => new THREE.Color(c));
const WHITE = new THREE.Color('#ffffff');
/** Ticari araçlar daha sade renklerde. */
const TRUCK_COLORS = ['#ffffff', '#f2c94c', '#e94b3c', '#2f80ed', '#ffffff', '#6fcf97', '#f2994a', '#bdbdbd'].map((c) => new THREE.Color(c));
const SHIRTS = ['#ef6f6c', '#5b8def', '#f7c548', '#4cc38a', '#b36ae2', '#ff9f5a', '#4fc1e9', '#f2f2f2'].map((c) => new THREE.Color(c));

/** Araçlar ve yayalar: her biri tek InstancedMesh. Konumlar tikler arasında yumuşatılır. */
export class CarView {
  readonly group = new THREE.Group();
  /** Araç türü başına bir InstancedMesh (otomobil, kamyonet, kamyon, tır). */
  private kinds: THREE.InstancedMesh[] = [];
  private walkers: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3(1, 1, 1);
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  private pose: Pose = { x: 0, z: 0, dx: 0, dz: 1 };

  constructor(private world: World, carCapacity: number, walkerCapacity: number) {
    const wheels = (g: GeoBuilder, zs: number[], w = 0.14) => { for (const z of zs) g.box(w, 0.03, 0.05, 0, 0.012, z, '#2b2b2b'); return g; };
    const car = wheels(new GeoBuilder()
      .box(0.13, 0.06, 0.24, 0, 0.025, 0, '#ffffff')
      .box(0.11, 0.055, 0.12, 0, 0.085, -0.015, '#cfe3f2'), [0.075, -0.075]).build();
    // Kamyonet: yüksek gövde, öne eğik cam
    const van = wheels(new GeoBuilder()
      .box(0.14, 0.12, 0.27, 0, 0.025, -0.01, '#ffffff')
      .panel(0.12, 0.05, 0, 0.09, 0.126, '#cfe3f2'), [0.085, -0.085], 0.15).build();
    // Kamyon: kabin + kasa
    const truck = wheels(new GeoBuilder()
      .box(0.15, 0.11, 0.1, 0, 0.025, 0.12, '#ffffff')
      .panel(0.13, 0.045, 0, 0.085, 0.171, '#cfe3f2')
      .box(0.16, 0.15, 0.24, 0, 0.03, -0.06, '#e8e4da'), [0.12, -0.02, -0.13], 0.16).build();
    // Tır: çekici + uzun dorse
    const tir = wheels(new GeoBuilder()
      .box(0.15, 0.12, 0.1, 0, 0.025, 0.2, '#ffffff')
      .panel(0.13, 0.05, 0, 0.09, 0.251, '#cfe3f2')
      .box(0.16, 0.16, 0.36, 0, 0.035, -0.05, '#f1efe8'), [0.2, 0.08, -0.12, -0.2], 0.16).build();
    // Görev araçları: renkleri modelde (örnek rengi beyaz), tepede kırmızı-mavi tepe lambası
    const fire = wheels(new GeoBuilder()
      .box(0.16, 0.13, 0.11, 0, 0.025, 0.14, '#e8412c')
      .panel(0.13, 0.05, 0, 0.095, 0.196, '#cfe3f2')
      .box(0.17, 0.14, 0.26, 0, 0.03, -0.06, '#d63a28')
      .box(0.05, 0.03, 0.28, 0, 0.17, -0.06, '#d8d8d8') // merdiven
      .box(0.04, 0.025, 0.03, -0.04, 0.155, 0.14, '#ff3b3b').box(0.04, 0.025, 0.03, 0.04, 0.155, 0.14, '#3b7bff'), [0.14, -0.02, -0.14], 0.17).build();
    const ambulance = wheels(new GeoBuilder()
      .box(0.15, 0.13, 0.28, 0, 0.025, -0.01, '#f7f7f4')
      .panel(0.12, 0.05, 0, 0.1, 0.131, '#cfe3f2')
      .box(0.152, 0.025, 0.2, 0, 0.08, -0.04, '#e8412c')
      .box(0.04, 0.025, 0.03, -0.04, 0.155, 0.08, '#ff3b3b').box(0.04, 0.025, 0.03, 0.04, 0.155, 0.08, '#3b7bff'), [0.085, -0.085], 0.16).build();
    const police = wheels(new GeoBuilder()
      .box(0.13, 0.06, 0.24, 0, 0.025, 0, '#f7f7f4')
      .box(0.132, 0.025, 0.12, 0, 0.04, 0, '#2f5fb8')
      .box(0.11, 0.055, 0.12, 0, 0.085, -0.015, '#cfe3f2')
      .box(0.04, 0.025, 0.03, -0.03, 0.14, -0.015, '#ff3b3b').box(0.04, 0.025, 0.03, 0.03, 0.14, -0.015, '#3b7bff'), [0.075, -0.075]).build();
    const bus = wheels(new GeoBuilder()
      .box(0.16, 0.17, 0.4, 0, 0.025, 0, '#2f6fb8')
      .box(0.162, 0.06, 0.36, 0, 0.11, -0.01, '#cfe3f2')
      .panel(0.13, 0.08, 0, 0.09, 0.201, '#cfe3f2'), [0.13, -0.13], 0.17).build();
    const beacon = (g: GeoBuilder, z: number, y = 0.155) => g.box(0.08, 0.025, 0.03, 0, y, z, '#ffb020');
    const repair = wheels(beacon(new GeoBuilder()
      .box(0.14, 0.12, 0.27, 0, 0.025, -0.01, '#f08a24')
      .box(0.142, 0.02, 0.27, 0, 0.08, -0.01, '#ffffff')
      .panel(0.12, 0.05, 0, 0.09, 0.126, '#cfe3f2'), 0.05), [0.085, -0.085], 0.15).build();
    const school = wheels(new GeoBuilder()
      .box(0.15, 0.15, 0.32, 0, 0.025, 0, '#f6c21c')
      .box(0.152, 0.05, 0.28, 0, 0.11, -0.01, '#cfe3f2')
      .box(0.152, 0.015, 0.3, 0, 0.07, 0, '#2b2b2b')
      .panel(0.12, 0.07, 0, 0.09, 0.161, '#cfe3f2'), [0.1, -0.1], 0.16).build();
    const cityBus = wheels(new GeoBuilder()
      .box(0.16, 0.17, 0.4, 0, 0.025, 0, '#3fae6a')
      .box(0.162, 0.06, 0.36, 0, 0.11, -0.01, '#cfe3f2')
      .box(0.162, 0.02, 0.4, 0, 0.18, 0, '#f2f2ee')
      .panel(0.13, 0.08, 0, 0.09, 0.201, '#cfe3f2'), [0.13, -0.13], 0.17).build();
    const garbage = wheels(new GeoBuilder()
      .box(0.15, 0.11, 0.1, 0, 0.025, 0.12, '#f2f2ee')
      .panel(0.13, 0.045, 0, 0.085, 0.171, '#cfe3f2')
      .box(0.16, 0.16, 0.24, 0, 0.03, -0.06, '#3f8f4f')
      .box(0.162, 0.03, 0.05, 0, 0.12, -0.17, '#2f6f3f'), [0.12, -0.02, -0.13], 0.16).build();
    const mixer = wheels(new GeoBuilder()
      .box(0.15, 0.11, 0.1, 0, 0.025, 0.12, '#f2f2ee')
      .panel(0.13, 0.045, 0, 0.085, 0.171, '#cfe3f2')
      .box(0.15, 0.03, 0.26, 0, 0.025, -0.06, '#7a7a7a'), [0.12, -0.02, -0.13], 0.16);
    mixer.add(new THREE.CylinderGeometry(0.07, 0.05, 0.22, 10).rotateX(Math.PI / 2 - 0.25).translate(0, 0.13, -0.06), '#e8e4da');
    const mixerGeo = mixer.build();
    const person = new GeoBuilder()
      .box(0.035, 0.05, 0.03, 0, 0, 0, '#3b4a63')
      .box(0.045, 0.06, 0.035, 0, 0.05, 0, '#ffffff')
      .box(0.035, 0.035, 0.035, 0, 0.11, 0, '#f1c7a0')
      .build();
    // Not 37: posta aracı (sarı küçük minibüs, zarf şeridi), kargo kamyoneti (turuncu kasa)
    const post = wheels(new GeoBuilder()
      .box(0.13, 0.11, 0.24, 0, 0.025, -0.01, '#f2c230')
      .box(0.132, 0.025, 0.2, 0, 0.07, -0.03, '#2f5fb8')
      .panel(0.11, 0.045, 0, 0.085, 0.111, '#cfe3f2'), [0.075, -0.075], 0.14).build();
    const cargo = wheels(new GeoBuilder()
      .box(0.14, 0.1, 0.09, 0, 0.025, 0.12, '#f2f2ee')
      .panel(0.12, 0.045, 0, 0.08, 0.166, '#cfe3f2')
      .box(0.15, 0.14, 0.2, 0, 0.03, -0.05, '#d9822b')
      .box(0.152, 0.03, 0.08, 0, 0.09, -0.05, '#8a4f1a'), [0.11, -0.02, -0.11], 0.15).build();
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    this.kinds = [car, van, truck, tir, fire, ambulance, police, bus, repair, school, cityBus, garbage, mixerGeo, post, cargo].map((g, k) => new THREE.InstancedMesh(g, mat(), k < 4 ? carCapacity : 24));
    this.walkers = new THREE.InstancedMesh(person, mat(), walkerCapacity);
    for (const m of [...this.kinds, this.walkers]) {
      m.castShadow = false; // küçük araçların gölgesi görünmez; gölge haritası yalnızca şehir değişince yenilenir
      m.frustumCulled = false;
      m.count = 0;
      this.group.add(m);
    }
  }

  private katli = false;
  private seenJ = -1;

  private place(mesh: THREE.InstancedMesh, k: number, ps: Pose, lift: number, color: THREE.Color): void {
    const t = this.world.terrain;
    // Katlı kavşak: üst eksende giden araç köprüye çıkar
    const up = this.katli ? this.world.katliLift(ps.x, ps.z, Math.abs(ps.dz) > Math.abs(ps.dx) ? 0 : 1) : 0;
    this.p.set(ps.x, deckHeightAt(t, ps.x, ps.z) + lift + up, ps.z);
    this.q.setFromAxisAngle(this.up, Math.atan2(ps.dx, ps.dz));
    mesh.setMatrixAt(k, this.m.compose(this.p, this.q, this.s));
    mesh.setColorAt(k, color);
  }

  /** alpha: son tikten bu yana geçen süre / tik süresi (0..1). */
  update(alpha: number, tickDt: number): void {
    const w = this.world, N = w.size, tr = w.traffic;
    if (w.version.junctions !== this.seenJ) { this.seenJ = w.version.junctions; this.katli = w.katliCount() > 0; }
    const counts = this.kinds.map(() => 0);
    for (const c of tr.cars) {
      const mesh = this.kinds[c.kind];
      const n = counts[c.kind];
      if (n >= mesh.instanceMatrix.count) continue;
      const tile = c.path[c.k];
      if (w.tunnels[tile]) continue; // tünelde görünmez
      const tt = Math.min(0.999, c.t + c.v * tickDt * alpha);
      pose(N, c.path[c.k - 1] ?? -1, tile, c.path[c.k + 1] ?? -1, tt, laneOffset(w.roads[tile], c.lane), this.pose);
      this.place(mesh, n, this.pose, 0.04, c.kind >= 4 ? WHITE : (c.kind === 0 ? CAR_COLORS : TRUCK_COLORS)[c.color % 8]);
      counts[c.kind]++;
    }
    this.kinds.forEach((m, k) => { m.count = counts[k]; });

    const ws = tr.walkers;
    const cap = this.walkers.instanceMatrix.count;
    let m = 0;
    for (let k = 0; k < ws.length && m < cap; k++) {
      const p = ws[k];
      walkerPose(w, p, p.wait > 0 && p.t === 0 ? 0 : TRAFIK.yayaHizi * tickDt * alpha, this.pose);
      if (w.tunnels[Math.floor(this.pose.z) * N + Math.floor(this.pose.x)]) continue;
      this.place(this.walkers, m++, this.pose, 0.065, SHIRTS[p.color % SHIRTS.length]);
    }
    this.walkers.count = m;

    for (const mesh of [...this.kinds, this.walkers]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mesh of [...this.kinds, this.walkers]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    }
  }
}
