import * as THREE from 'three';
import { kalpGeo } from './isaret';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { aracOfset, pose, walkerPose, type Car, type Pose } from '../sim/traffic';
import { yayaZemin } from '../sim/yayaUst';
import { RAY } from '../data/raylar';
import { durakTuru } from '../sim/yolcu';
import { TRAFIK } from '../data/yollar';
import { yanindanGec, type ParkEden } from './sahneView';
import { HUMAN_GAIT, addWalkAttr, keepColorMaterial, ortaAyrinti, roundMissionVehicles, roundVehicles, taraftarSusu, walkClock, walkMaterial, walkerModel } from './figures';
import { ARAC_AKIS, AracTuru, GEZI } from '../data/araclar';
import { AracAkisi } from './aracAkisi';
import { gfx } from './quality';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';
import { dugunSusu } from './dugunSus';
import { TAKIM_RENK, TARAFTAR } from '../data/taraftar';
import { DUGUN } from '../data/dugun';
import { lodUzak, lodYakin, sadeArac, sadeYaya } from './lod';

/** Sivil otomobiller (SORULAR 128): canlı renklerin yanında beyaz, gümüş, lacivert gibi gerçekte çok görülenler. */
export const CAR_COLORS = ['#e94b3c', '#ffffff', '#2f80ed', '#c3cad1', '#f2c94c', '#2c3e57', '#27ae60', '#f6efe0', '#9b51e0', '#8b2f3c', '#56ccf2', '#59636e', '#f2994a', '#1f8a8a', '#f7a6b8', '#a9bf6a'].map((c) => new THREE.Color(c));
const WHITE = new THREE.Color('#ffffff');
/** Ticari araçlar daha sade renklerde. */
const TRUCK_COLORS = ['#f1efe8', '#d9b45a', '#c2625a', '#5b86b8', '#f1efe8', '#7fa884', '#d08a58', '#a9b0b6'].map((c) => new THREE.Color(c));
/** SORULAR 159: kargo kamyonetinin kasası araçtan araca değişir (öteki hizmet araçları renginden tanınır, sabit). */
export const CARGO_COLORS = ['#d9822b', '#3f7fc4', '#4f9d69', '#b8504a', '#7a62b0', '#2f9c9c', '#c9a23a', '#7d8794'].map((c) => new THREE.Color(c));
/** 1900'ler: koyu boyalı otomobiller, doğal ahşap arabalar. */
const CAR_COLORS_1900 = ['#2b2b2b', '#2f4f3a', '#6b2a2a', '#22344f', '#2b2b2b', '#4a3a2a', '#3d3d48', '#5a2f3f'].map((c) => new THREE.Color(c));
const CAR_COLORS_1950 = ['#7fc8b8', '#e8746a', '#f2d06b', '#6fa8dc', '#f4f1ea', '#c9496a', '#9ad0a0', '#2f4f6f'].map((c) => new THREE.Color(c));
const CART_COLORS_1900 = ['#ffffff', '#efe2c8', '#e6d3b3', '#ffffff', '#d9c7a6', '#f2e8d4', '#ffffff', '#e8dcc4'].map((c) => new THREE.Color(c));
const SHIRTS = ['#ef6f6c', '#5b8def', '#f7c548', '#4cc38a', '#b36ae2', '#ff9f5a', '#4fc1e9', '#f2f2f2'].map((c) => new THREE.Color(c));

const TAKIM_RENKLERI = TAKIM_RENK.map((c) => new THREE.Color(c));

/** Araçlar ve yayalar: her biri tek InstancedMesh. Konumlar tikler arasında yumuşatılır. */
/**
 * Her araç türüne tam yer (Not 120): eskiden görev ve hizmet araçlarına 24 yer vardı; kargo kamyonetleri
 * (kargo, buğday, ekmek, ürün) 100'ü geçince çoğu görünmüyordu, takip edilen araç da kayboluyordu.
 * Pay: trafik, az sayıdaki araçlara tavanın 20 üstüne kadar izin veriyor (traffic `room`).
 */
export const CAR_PAY = 40;
/** Otomobilin gövdesi kimliğinden: yarısı sedan (0), kalanı arazi aracı (16) ve küçük araba (17). Yalnızca görüntü. */
const GOVDE = [0, 16, 0, 17];

export class CarView {
  readonly group = new THREE.Group();
  /** Araç türü başına bir InstancedMesh (otomobil, kamyonet, kamyon, tır). */
  private kinds: THREE.InstancedMesh[] = [];
  private walkers: THREE.InstancedMesh;
  /** Uzak görünüm (render/lod.ts): aynı sırada sade araç modelleri ve sade yaya. */
  private lowKinds: THREE.InstancedMesh[] = [];
  private lowWalkers: THREE.InstancedMesh;
  /** Orta mesafe (çoğu oyun): aynı modeller daha az kenarla (figures `ortaAyrinti`). */
  private midKinds: THREE.InstancedMesh[] = [];
  private midWalkers: THREE.InstancedMesh;
  /** Şu an sade modeller mi çiziliyor (histerezisli). */
  uzak = false;
  /** Çok yakında tam ayrıntı. */
  yakin = false;
  /** Yayaların örnek başına (faz, yürüyor) özniteliği: tam ve orta ayrıntı. */
  private walk: THREE.InstancedBufferAttribute;
  private midWalk: THREE.InstancedBufferAttribute;
  /** Düğün konvoyunun süsleri (SORULAR 208): gelin arabası ve arkadaşları; arabayla aynı konumda. */
  private sus: THREE.InstancedMesh[] = [];
  /** Taraftarların atkı ve bayrakları (SORULAR 210): maç yokken çizilmez. */
  private atki: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3(1, 1, 1);
  private p = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  private pose: Pose = { x: 0, z: 0, dx: 0, dz: 1 };

  constructor(private world: World, carCapacity: number, walkerCapacity: number) {
    // Görsel paket 2: görev araçları yuvarlak (render/figures.ts); renkler modelde, örnek rengi beyaz
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    const old = world.cag === '1900' ? oldVehicles() : null;
    this.old = !!old;
    // 1950'ler: yuvarlak hatlı araçlar (görev araçları günümüzdeki gibi)
    const f = world.cag === '1950' ? fiftiesVehicles() : null;
    this.fifties = !!f;
    const kur = () => {
      const mv = roundMissionVehicles();
      // Görsel paket 1: günümüzün yaygın araçları yuvarlak hatlı (render/figures.ts)
      const r = roundVehicles();
      return [old?.car ?? f?.car ?? r.car, old?.carriage ?? f?.van ?? r.van, old?.truck ?? f?.truck ?? r.truck, old?.cart ?? r.tir, old?.fire ?? mv.fire, old?.ambulance ?? mv.ambulance, old?.police ?? mv.police, old?.omnibus ?? f?.bus ?? r.bus, old?.repair ?? mv.repair, old?.school ?? mv.school, old?.omnibus ?? f?.bus ?? r.cityBus, old?.garbage ?? mv.garbage, old?.mixer ?? mv.mixer, old?.post ?? mv.post, old?.cargo ?? mv.cargo, old?.omnibus ?? mv.isci]
        
        .concat(old?.car ?? f?.car ?? r.suv, old?.car ?? f?.car ?? r.mini)
        .map((g) => new THREE.InstancedMesh(g, g.getAttribute('limb') ? keepColorMaterial(mat()) : mat(), carCapacity + CAR_PAY));
    };
    this.kinds = kur();
    this.midKinds = ortaAyrinti(kur);
    this.walkers = new THREE.InstancedMesh(walkerModel(), walkMaterial(mat(), HUMAN_GAIT), walkerCapacity);
    this.walk = addWalkAttr(this.walkers);
    this.midWalkers = new THREE.InstancedMesh(ortaAyrinti(walkerModel), walkMaterial(mat(), HUMAN_GAIT), walkerCapacity);
    this.midWalk = addWalkAttr(this.midWalkers);
    this.lowKinds = this.kinds.map((m) => new THREE.InstancedMesh(sadeArac(m.geometry), keepColorMaterial(mat()), m.instanceMatrix.count));
    this.sus = [true, false].map((gelin) => new THREE.InstancedMesh(dugunSusu(gelin, this.kinds[0].geometry), mat(), DUGUN.araba));
    for (const m of this.sus) { m.frustumCulled = false; m.count = 0; m.visible = false; this.group.add(m); }
    this.atki = new THREE.InstancedMesh(taraftarSusu(), keepColorMaterial(mat()), (TARAFTAR.stadyum + TARAFTAR.saha + TARAFTAR.destekEk) * 2);
    this.atki.frustumCulled = false; this.atki.count = 0; this.atki.visible = false; this.group.add(this.atki);
    this.lowWalkers = new THREE.InstancedMesh(sadeYaya(), keepColorMaterial(mat()), walkerCapacity);
    for (const m of [...this.kinds, this.walkers, ...this.midKinds, this.midWalkers, ...this.lowKinds, this.lowWalkers]) {
      m.castShadow = false; // küçük araçların gölgesi görünmez; gölge haritası yalnızca şehir değişince yenilenir
      m.frustumCulled = false;
      m.count = 0;
      this.group.add(m);
    }
  }

  /** Olay yerinde duran ekipler (SORULAR 219); sahneView yazar. */
  park: readonly ParkEden[] = [];
  model(arac: number): THREE.BufferGeometry { return this.kinds[arac].geometry; }

  /** Araçların akıcı yeri (SORULAR 250). */
  private akis = new AracAkisi();
  /** Araç ekranda nerede görünüyor (kapalıysa ya da hiç çizilmediyse false: simülasyondaki yeri kullanılır). */
  aracYeri(c: Car, out: Pose): boolean { return ARAC_AKIS.acik && this.akis.gorunen(c, out); }

  /** 1900 araçları (Not 2, 40). */
  private old = false;
  private fifties = false;
  private katli = false;
  private seenJ = -1;

  /** Yol yüzeyi: arazi (köprüde su üstü) ve katlı kavşak/üst geçit yükseltisi. */
  private yolY(x: number, z: number, axis: number): number {
    return deckHeightAt(this.world.terrain, x, z) + (this.katli ? this.world.katliLift(x, z, axis) : 0);
  }
  private e = new THREE.Euler(0, 0, 0, 'YXZ');

  /** yatik: araç yolun eğimine göre burnunu kaldırır ya da indirir (SORULAR 161). on, yan: gövdenin yatması (SORULAR 250). */
  private place(mesh: THREE.InstancedMesh, k: number, ps: Pose, lift: number, color: THREE.Color, yatik = false, boy = 1, on = 0, yan = 0): void {
    // Katlı kavşak: üst eksende giden araç köprüye çıkar
    const axis = Math.abs(ps.dz) > Math.abs(ps.dx) ? 0 : 1, yaw = Math.atan2(ps.dx, ps.dz);
    let y = this.yolY(ps.x, ps.z, axis);
    if (yatik) {
      const d = 0.12, L = Math.hypot(ps.dx, ps.dz) || 1, ux = ps.dx / L * d, uz = ps.dz / L * d;
      const on = this.yolY(ps.x + ux, ps.z + uz, axis), arka = this.yolY(ps.x - ux, ps.z - uz, axis);
      y = Math.max(y, (on + arka) / 2); // çukurda tekerlekler yola gömülmesin
      this.q.setFromEuler(this.e.set(-Math.atan2(on - arka, 2 * d), yaw, 0));
    } else this.q.setFromAxisAngle(this.up, yaw);
    this.p.set(ps.x, y + lift, ps.z);
    this.m.compose(this.p, this.q, this.s.setScalar(boy));
    // Yatma: yükseldikçe kayar, yerdeki tekerlek oynamaz (dikey eksene ön ve yan eksenden pay)
    if (on || yan) { const e = this.m.elements; for (let q = 0; q < 3; q++) e[4 + q] += yan * e[q] + on * e[8 + q]; }
    mesh.setMatrixAt(k, this.m);
    mesh.setColorAt(k, color);
  }

  /** alpha: son tikten bu yana geçen süre / tik süresi (0..1). */
  /** walkDt: oyun hızıyla geçen süre (adım animasyonu için; duraklatınca 0). */
  /** viewH: kamera görüş yüksekliği; uzaktayken sade modeller (yalnızca görüntü). */
  update(alpha: number, tickDt: number, walkDt = 0, viewH = 0): void {
    walkClock.value += walkDt;
    const w = this.world, N = w.size, tr = w.traffic;
    this.uzak = lodUzak(viewH, this.uzak, gfx.level === 0);
    this.yakin = !this.uzak && lodYakin(viewH, this.yakin);
    // Üç ayrıntı: çok yakında tam, arada orta, uzakta sade (performans)
    const kinds = this.uzak ? this.lowKinds : this.yakin ? this.kinds : this.midKinds;
    const walkers = this.uzak ? this.lowWalkers : this.yakin ? this.walkers : this.midWalkers;
    const walk = this.yakin ? this.walk : this.midWalk;
    for (const m of [...this.kinds, this.walkers, ...this.midKinds, this.midWalkers, ...this.lowKinds, this.lowWalkers]) if (m !== walkers && !kinds.includes(m)) m.count = 0;
    if (w.version.junctions !== this.seenJ) { this.seenJ = w.version.junctions; this.katli = w.katliCount() > 0; }
    const counts = this.kinds.map(() => 0), susSay = [0, 0];
    const ara = Math.min(1, alpha), an = (w.tick + ara) * tickDt;
    for (const c of tr.cars) {
      const slot = c.dugun !== undefined ? 0 : c.kind === AracTuru.Otomobil ? GOVDE[c.id % GOVDE.length] : c.kind;
      const mesh = kinds[slot];
      const n = counts[slot];
      if (n >= mesh.instanceMatrix.count) continue;
      const tile = ARAC_AKIS.acik ? this.akis.yer(w, c, an, (1 - ara) * tickDt, this.pose) : c.path[c.k];
      if (w.tunnels[tile]) continue; // tünelde görünmez
      if (!ARAC_AKIS.acik) pose(N, c.path[c.k - 1] ?? -1, tile, c.path[c.k + 1] ?? -1, Math.min(0.999, c.t + c.v * tickDt * alpha), aracOfset(w.roads[tile], !!w.tekYon[tile], c), this.pose, w.gobekMi(tile));
      if (!gorunur(this.pose.x, this.pose.z)) continue; // ekran dışı: çizilmez
      if (this.park.length) yanindanGec(this.park, this.pose);
      // Atlı arabalar yatmaz
      const yat = !this.uzak && ARAC_AKIS.acik && !(this.old && slot), on = yat ? this.akis.on : 0, yan = yat ? this.akis.yan : 0;
      if (c.dugun !== undefined) { const q = c.dugun ? 1 : 0; if (susSay[q] < DUGUN.araba) this.place(this.sus[q], susSay[q]++, this.pose, 0.04, WHITE, !this.uzak, 1, on, yan); }
      this.place(mesh, n, this.pose, 0.04, c.dugun === 0 ? WHITE : c.kind === AracTuru.Kargo && !this.old ? CARGO_COLORS[c.color % 8] : c.kind >= 4 ? WHITE : !this.old && !this.fifties && c.kind === 0 ? CAR_COLORS[(c.color + (c.id & 1) * 8) % 16] : (this.old ? (c.kind === 0 ? CAR_COLORS_1900 : CART_COLORS_1900) : c.kind === 0 ? CAR_COLORS_1950 : TRUCK_COLORS)[c.color % 8], !this.uzak, 1, on, yan);
      counts[slot]++;
    }
    kinds.forEach((m, k) => { m.count = counts[k]; });
    this.sus.forEach((m, k) => { m.count = susSay[k]; m.visible = susSay[k] > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; });

    const ws = tr.walkers;
    const cap = walkers.instanceMatrix.count;
    let m = 0, ta = 0;
    // Düşük grafikte yayaların yalnızca bir kısmı çizilir (yalnızca görüntü; yaya simülasyonda yine var)
    const every = gfx.crowd >= 1 ? 1 : Math.round(1 / gfx.crowd);
    for (let k = 0; k < ws.length && m < cap; k++) {
      const p = ws[k];
      if (p.gizli || (every > 1 && p.id % every)) continue;
      walkerPose(w, p, p.wait > 0 && p.t === 0 ? 0 : TRAFIK.yayaHizi * tickDt * alpha, this.pose);
      if (w.tunnels[Math.floor(this.pose.z) * N + Math.floor(this.pose.x)] || !gorunur(this.pose.x, this.pose.z)) continue;
      if (!this.uzak) walk.setXY(m, p.id * 1.37, p.wait > 0 || walkDt === 0 || !gfx.walk ? 0 : 1);
      // Taraftar takım renginde; sahanın kenarında ara sıra zıplar
      const renk = p.taraftar ? TAKIM_RENKLERI[((w.takimlar.get(p.taraftar)?.ad || 1) - 1) % TAKIM_RENKLERI.length] : null;
      const ust = this.pose.ust || this.pose.kotPay ? yayaZemin(w.terrain, this.pose) - deckHeightAt(w.terrain, this.pose.x, this.pose.z) : 0; // üst geçitte (SORULAR 230)
      const isk = p.iskele !== undefined ? w.vapurSefer.yukseklik(p.iskele, this.pose.x, this.pose.z) - deckHeightAt(w.terrain, this.pose.x, this.pose.z) : 0;
      const zip = p.hal === 'seyir' && p.wait > 0 && gfx.walk ? Math.max(0, Math.sin(walkClock.value * 7 + p.id * 1.9)) * 0.022 : 0;
      if (renk && !this.uzak && ta < this.atki.instanceMatrix.count) this.place(this.atki, ta++, this.pose, 0.065 + zip + ust, renk);
      this.place(walkers, m++, this.pose, 0.065 + zip + ust + isk + (p.yer && p.hal !== 'yuru' && p.durak !== undefined && durakTuru(p.durak) === 1 ? RAY.peronY : 0), renk ?? SHIRTS[p.color % SHIRTS.length], false, p.cocuk ? GEZI.cocukBoy : 1);
    }
    walkers.count = m;
    this.atki.count = ta; this.atki.visible = ta > 0;
    if (ta) { this.atki.instanceMatrix.needsUpdate = true; this.atki.instanceColor!.needsUpdate = true; }
    if (!this.uzak) walk.needsUpdate = true;

    for (const mesh of [...kinds, walkers]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const mesh of [this.atki, ...this.sus, ...this.kinds, this.walkers, ...this.midKinds, this.midWalkers, ...this.lowKinds, this.lowWalkers]) {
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
  // Hasta arabası: beyaz kapalı kasa, önünde kalp
  const ambulance = wagon('#f2f2ee', -0.06, 0.24)
    .box(0.15, 0.08, 0.2, 0, 0.12, -0.07, '#f2f2ee')
    .add(kalpGeo(0.026, 0.004).translate(0, 0.165, 0.03), '#e2574c')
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
