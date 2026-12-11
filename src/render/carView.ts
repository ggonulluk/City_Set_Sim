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
/** 1900'ler: koyu boyalı otomobiller, doğal ahşap arabalar. */
const CAR_COLORS_1900 = ['#2b2b2b', '#2f4f3a', '#6b2a2a', '#22344f', '#2b2b2b', '#4a3a2a', '#3d3d48', '#5a2f3f'].map((c) => new THREE.Color(c));
const CAR_COLORS_1950 = ['#7fc8b8', '#e8746a', '#f2d06b', '#6fa8dc', '#f4f1ea', '#c9496a', '#9ad0a0', '#2f4f6f'].map((c) => new THREE.Color(c));
const CART_COLORS_1900 = ['#ffffff', '#efe2c8', '#e6d3b3', '#ffffff', '#d9c7a6', '#f2e8d4', '#ffffff', '#e8dcc4'].map((c) => new THREE.Color(c));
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
    const old = world.cag === '1900' ? oldVehicles() : null;
    this.old = !!old;
    // 1950'ler: yuvarlak hatlı araçlar (görev araçları günümüzdeki gibi)
    const f = world.cag === '1950' ? fiftiesVehicles() : null;
    this.fifties = !!f;
    this.kinds = [old?.car ?? f?.car ?? car, old?.carriage ?? f?.van ?? van, old?.truck ?? f?.truck ?? truck, old?.cart ?? tir, old?.fire ?? fire, old?.ambulance ?? ambulance, old?.police ?? police, old?.omnibus ?? f?.bus ?? bus, old?.repair ?? repair, old?.school ?? school, old?.omnibus ?? f?.bus ?? cityBus, old?.garbage ?? garbage, old?.mixer ?? mixerGeo, old?.post ?? post, old?.cargo ?? cargo].map((g, k) => new THREE.InstancedMesh(g, mat(), k < 4 ? carCapacity : 24));
    this.walkers = new THREE.InstancedMesh(person, mat(), walkerCapacity);
    for (const m of [...this.kinds, this.walkers]) {
      m.castShadow = false; // küçük araçların gölgesi görünmez; gölge haritası yalnızca şehir değişince yenilenir
      m.frustumCulled = false;
      m.count = 0;
      this.group.add(m);
    }
  }

  /** 1900 araçları (Not 2, 40). */
  private old = false;
  private fifties = false;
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
      this.place(mesh, n, this.pose, 0.04, c.kind >= 4 ? WHITE : (this.old ? (c.kind === 0 ? CAR_COLORS_1900 : CART_COLORS_1900) : c.kind === 0 ? (this.fifties ? CAR_COLORS_1950 : CAR_COLORS) : TRUCK_COLORS)[c.color % 8]);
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

/** Atın gövdesi, bacakları, boynu ve başı; +z yönüne bakar. */
function horse(g: GeoBuilder, x: number, z: number, color = '#7a4a2a'): GeoBuilder {
  g.box(0.045, 0.05, 0.12, x, 0.06, z, color);
  for (const [dx, dz] of [[-0.015, 0.045], [0.015, 0.045], [-0.015, -0.045], [0.015, -0.045]]) g.box(0.012, 0.06, 0.012, x + dx, 0, z + dz, '#4a2f1c');
  g.add(new THREE.BoxGeometry(0.03, 0.07, 0.03).rotateX(-0.5).translate(x, 0.13, z + 0.07), color);
  return g.box(0.03, 0.03, 0.06, x, 0.15, z + 0.1, color);
}

/** 1900'lerin araçları: eski otomobil, fayton, eski kamyon, at arabası, atlı omnibüs. Kasa beyaz: örnek rengiyle boyanır. */
function oldVehicles() {
  const spoke = (g: GeoBuilder, zs: number[], r = 0.035, w = 0.14) => {
    for (const z of zs) g.add(new THREE.CylinderGeometry(r, r, w, 10).rotateZ(Math.PI / 2).translate(0, r, z), '#3a2a1e');
    return g;
  };
  // Eski otomobil: uzun motor kaputu, yüksek kabin, siyah tente
  const car = spoke(new GeoBuilder()
    .box(0.11, 0.05, 0.1, 0, 0.04, 0.07, '#ffffff')
    .box(0.12, 0.07, 0.12, 0, 0.04, -0.04, '#ffffff')
    .box(0.125, 0.015, 0.13, 0, 0.14, -0.045, '#1e1e1e')
    .box(0.01, 0.05, 0.01, 0.055, 0.09, 0.01, '#1e1e1e').box(0.01, 0.05, 0.01, -0.055, 0.09, 0.01, '#1e1e1e')
    .box(0.03, 0.02, 0.01, 0, 0.06, 0.125, '#d8b25a'), [0.08, -0.07]).build();
  // Fayton: önde at, arkada açık iki tekerli araba
  const carriage = spoke(horse(new GeoBuilder(), 0, 0.12)
    .box(0.12, 0.05, 0.13, 0, 0.05, -0.07, '#ffffff')
    .box(0.11, 0.04, 0.03, 0, 0.1, -0.12, '#5a2f1f')
    .box(0.005, 0.005, 0.12, 0.03, 0.07, 0.05, '#3a2a1e').box(0.005, 0.005, 0.12, -0.03, 0.07, 0.05, '#3a2a1e'), [-0.07], 0.05, 0.15).build();
  // Eski kamyon: küçük kabin, tahta kasa
  const truck = spoke(new GeoBuilder()
    .box(0.12, 0.05, 0.08, 0, 0.04, 0.13, '#ffffff')
    .box(0.13, 0.08, 0.07, 0, 0.04, 0.06, '#2b2b2b')
    .box(0.15, 0.06, 0.2, 0, 0.05, -0.08, '#b98a52')
    .box(0.15, 0.02, 0.2, 0, 0.11, -0.08, '#8a6a44'), [0.12, -0.12], 0.035, 0.15).build();
  // Yük arabası: iki at, tahta kasada çuvallar
  const cart = spoke(horse(horse(new GeoBuilder(), -0.03, 0.2), 0.03, 0.2)
    .box(0.15, 0.04, 0.24, 0, 0.06, -0.06, '#ffffff')
    .box(0.15, 0.05, 0.01, 0, 0.1, -0.18, '#8a6a44')
    .box(0.06, 0.05, 0.08, -0.03, 0.1, -0.08, '#d9c79a').box(0.06, 0.05, 0.08, 0.035, 0.1, -0.02, '#cdb98a'), [0.02, -0.14], 0.045, 0.16).build();
  // Atlı omnibüs: iki at, kapalı yolcu arabası, pencereler
  const omnibus = spoke(horse(horse(new GeoBuilder(), -0.03, 0.26), 0.03, 0.26)
    .box(0.15, 0.13, 0.3, 0, 0.05, -0.04, '#c8423a')
    .box(0.152, 0.04, 0.26, 0, 0.11, -0.04, '#e8d8a8')
    .box(0.16, 0.015, 0.32, 0, 0.18, -0.04, '#3d3a36'), [0.07, -0.15], 0.045, 0.16).build();
  // Görev araçları (renkleri sabit). İtfaiye: atlı tulumba arabası, pirinç kazan ve merdiven
  const wagon = (color: string, z0 = -0.06, len = 0.22) =>
    spoke(horse(horse(new GeoBuilder(), -0.03, 0.2), 0.03, 0.2).box(0.15, 0.06, len, 0, 0.06, z0, color), [z0 + len / 2 - 0.04, z0 - len / 2 + 0.04], 0.045, 0.16);
  const fire = wagon('#c0302a')
    .cylinder(0.04, 0.1, 0, 0.12, -0.1, '#d8b25a', 10)
    .box(0.02, 0.015, 0.26, 0.05, 0.13, -0.04, '#8a6a44').box(0.02, 0.015, 0.26, -0.05, 0.13, -0.04, '#8a6a44').build();
  // Hasta arabası: beyaz kapalı kasa, kırmızı haç
  const ambulance = wagon('#f2f2ee', -0.06, 0.24)
    .box(0.15, 0.08, 0.2, 0, 0.12, -0.07, '#f2f2ee')
    .panel(0.05, 0.05, 0, 0.14, 0.031, '#d0302a')
    .box(0.16, 0.012, 0.22, 0, 0.2, -0.07, '#9a968d').build();
  // Polis: tek atlı kapalı siyah araba, fener
  const police = spoke(horse(new GeoBuilder(), 0, 0.14)
    .box(0.13, 0.12, 0.16, 0, 0.05, -0.06, '#24324a')
    .box(0.14, 0.012, 0.17, 0, 0.17, -0.06, '#1e1e1e')
    .box(0.03, 0.03, 0.03, 0, 0.18, -0.02, '#f2d64a'), [-0.06], 0.05, 0.15).build();
  // Tamirci: eski kamyon, kasada merdiven
  const repair = spoke(new GeoBuilder()
    .box(0.12, 0.05, 0.08, 0, 0.04, 0.13, '#e8a23a')
    .box(0.13, 0.08, 0.07, 0, 0.04, 0.06, '#2b2b2b')
    .box(0.15, 0.05, 0.2, 0, 0.05, -0.08, '#e8a23a')
    .box(0.02, 0.015, 0.24, 0.04, 0.12, -0.06, '#8a6a44').box(0.02, 0.015, 0.24, -0.04, 0.12, -0.06, '#8a6a44'), [0.12, -0.12], 0.035, 0.15).build();
  // Okul arabası: sarı atlı yolcu arabası
  const school = spoke(horse(horse(new GeoBuilder(), -0.03, 0.24), 0.03, 0.24)
    .box(0.15, 0.11, 0.26, 0, 0.05, -0.04, '#e8b82a')
    .box(0.152, 0.035, 0.22, 0, 0.1, -0.04, '#f2ead0')
    .box(0.16, 0.015, 0.28, 0, 0.16, -0.04, '#3d3a36'), [0.06, -0.13], 0.045, 0.16).build();
  // Çöp: yeşil kasalı at arabası
  const garbage = wagon('#3f6b4a').box(0.13, 0.04, 0.18, 0, 0.12, -0.06, '#5a5a52').build();
  // İnşaat: taş yüklü öküz arabası yerine at arabası (mikser yok)
  const mixer = wagon('#8a6a44').box(0.06, 0.05, 0.06, -0.03, 0.12, -0.1, '#b9b4aa').box(0.06, 0.05, 0.06, 0.035, 0.12, -0.03, '#a8a39a').build();
  // Posta arabası: kırmızı kapalı kasa, sarı şerit
  const post = spoke(horse(new GeoBuilder(), 0, 0.14)
    .box(0.13, 0.11, 0.16, 0, 0.05, -0.06, '#c0302a')
    .box(0.132, 0.02, 0.16, 0, 0.12, -0.06, '#f2c230'), [-0.06], 0.05, 0.15).build();
  // Nakliye: brandalı yük arabası
  const cargo = wagon('#8a6a44', -0.06, 0.24)
    .box(0.14, 0.06, 0.22, 0, 0.12, -0.06, '#e8dcc0').box(0.1, 0.02, 0.22, 0, 0.18, -0.06, '#e8dcc0').build();
  return { car, carriage, truck, cart, omnibus, fire, ambulance, police, repair, school, garbage, mixer, post, cargo };
}

/** 1950'ler araçları: yuvarlak tavanlı otomobil (krom şerit), kamyonet, burunlu kamyon, burunlu otobüs. */
function fiftiesVehicles() {
  const wheels = (g: GeoBuilder, zs: number[], w = 0.14) => { for (const z of zs) g.box(w, 0.035, 0.05, 0, 0.012, z, '#2b2b2b'); return g; };
  const car = wheels(new GeoBuilder()
    .box(0.13, 0.055, 0.26, 0, 0.025, 0, '#ffffff')
    .add(new THREE.CylinderGeometry(0.055, 0.055, 0.11, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.9, 1.1).translate(0, 0.08, -0.02), '#ffffff')
    .panel(0.1, 0.035, 0, 0.085, 0.041, '#cfe3f2')
    .box(0.132, 0.012, 0.262, 0, 0.05, 0, '#d8dde2'), [0.08, -0.08]).build();
  const van = wheels(new GeoBuilder()
    .box(0.14, 0.11, 0.26, 0, 0.025, -0.01, '#ffffff')
    .add(new THREE.CylinderGeometry(0.07, 0.07, 0.14, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.4, 1).translate(0, 0.135, -0.01), '#ffffff')
    .panel(0.12, 0.045, 0, 0.085, 0.121, '#cfe3f2'), [0.085, -0.085], 0.15).build();
  const truck = wheels(new GeoBuilder()
    .box(0.12, 0.05, 0.08, 0, 0.03, 0.16, '#ffffff')
    .box(0.15, 0.11, 0.09, 0, 0.025, 0.08, '#ffffff').panel(0.13, 0.04, 0, 0.09, 0.126, '#cfe3f2')
    .box(0.16, 0.12, 0.22, 0, 0.035, -0.09, '#9a8f80'), [0.15, -0.04, -0.14], 0.16).build();
  const bus = wheels(new GeoBuilder()
    .box(0.12, 0.06, 0.08, 0, 0.03, 0.22, '#e8b82a')
    .box(0.16, 0.16, 0.42, 0, 0.025, -0.04, '#e8b82a')
    .box(0.162, 0.045, 0.38, 0, 0.11, -0.05, '#cfe3f2')
    .add(new THREE.CylinderGeometry(0.08, 0.08, 0.42, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.3, 1).translate(0, 0.185, -0.04), '#f4f1ea'), [0.17, -0.18], 0.16).build();
  return { car, van, truck, bus };
}
