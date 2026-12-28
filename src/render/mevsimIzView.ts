import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';
import { gfx } from './quality';
import { HUMAN_GAIT, addWalkAttr, ortaAyrinti, walkMaterial, walkerModel } from './figures';
import { cornerHeight } from '../sim/terrain';
import { MEVSIM_IZI, mevsimIzi } from '../data/mevsim';
import { SUS_SIRASI } from '../data/suslar';
import type { World } from '../sim/world';

/** Aynı anda çizilen en çok iz ve figür: etki başına 20 bin üçgen sınırı (tests/mevsim-izi.test.ts). */
export const AZAMI = 24;
export const FIGUR = 27;
/** Kardan adamın çevresinde oynayan çocuk, yığının çevresindeki gönüllü sayısı. */
const COCUK = 3;
/** Bu görüş yüksekliğinden uzakta figürler seçilmez, çizilmez. */
const UZAK = 22;
const TISORT = ['#e8b23a', '#4aa06a', '#d85a7a', '#4a8fd0', '#c9583a'];
const DIR_X = [0, 1, 0, -1], DIR_Z = [1, 0, -1, 0];
/** Park yolunun ön ucu: dört ağacın ve havuzun arasında kalan boş yer (buildingView 'hizmet-park'). */
export const PARK_ONU = 0.29;

interface Yer { x: number; y: number; z: number; yon: number; key: number; olcek: number; park: boolean }

/**
 * Mevsim izleri (SORULAR 208, 1. adım; yalnızca görüntü): kışın parkta ve çeşmeli meydanda kardan adam,
 * sonbaharda parkta yaprak yığını. Boyları mevsim eğrilerinden gelir. Her iz en çok iki çizim çağrısıdır.
 */
export class MevsimIzView {
  readonly group = new THREE.Group();
  /** Deneme ve test için: çizilen kardan adam, yığın, çocuk ve gönüllü sayısı. */
  readonly sayi = { kardan: 0, yaprak: 0, cocuk: 0, gonullu: 0 };
  private kardan: THREE.InstancedMesh;
  private yaprak: THREE.InstancedMesh;
  private cocuk: THREE.InstancedMesh;
  private gonullu: THREE.InstancedMesh;
  private yerler: Yer[] = [];
  private surum = '';
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
    const yap = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
      const x = new THREE.InstancedMesh(g, m, n);
      x.count = 0; x.visible = false; x.frustumCulled = false; this.group.add(x);
      return x;
    };
    const yaprakMat = mat(); yaprakMat.side = THREE.DoubleSide;
    this.kardan = yap(kardanAdamModel(), mat(), AZAMI); this.kardan.castShadow = true;
    this.yaprak = yap(yaprakModel(), yaprakMat, AZAMI);
    this.cocuk = yap(ortaAyrinti(walkerModel), walkMaterial(mat(), HUMAN_GAIT), FIGUR);
    this.gonullu = yap(tirmikliModel(), walkMaterial(mat(), HUMAN_GAIT), FIGUR);
    const c = new THREE.Color();
    for (const x of [this.cocuk, this.gonullu]) {
      const a = addWalkAttr(x);
      for (let k = 0; k < FIGUR; k++) { x.setColorAt(k, c.set(TISORT[k % TISORT.length])); a.setXY(k, k * 2.1, 1); }
    }
  }

  private topla(): void {
    const w = this.world, N = w.size;
    this.yerler = [];
    for (const b of w.buildings.values()) if (b.service === 'park') {
      const f = b.facing;
      const y = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, c]) => cornerHeight(w.terrain, b.i + a, b.j + c)));
      this.yerler.push({ x: b.i + 0.5 + DIR_X[f] * PARK_ONU, y: y + 0.03, z: b.j + 0.5 + DIR_Z[f] * PARK_ONU, yon: Math.atan2(DIR_X[f], DIR_Z[f]), key: w.idx(b.i, b.j), olcek: 0.95, park: true });
    }
    // Çeşmeli meydan: süsler karelerin ortasında durur, dört meydan karesinin birleştiği köşe boştur. Çeşme başına bir tane.
    const cesme = SUS_SIRASI.indexOf('cesme') + 1, meydan = SUS_SIRASI.indexOf('meydan') + 1, cay = SUS_SIRASI.indexOf('cayBahcesi') + 1;
    const bos = (x: number, z: number) => {
      const n = z * N + x;
      return x >= 0 && z >= 0 && x < N && z < N && w.ground[n] === meydan && w.decor[n] !== cay && !w.roads[n] && !w.paths[n] && !w.buildingAt(x, z);
    };
    for (let k = 0; k < N * N; k++) {
      if (w.decor[k] !== cesme) continue;
      const i = k % N, j = Math.floor(k / N);
      const kose = [[1, 0], [0, 1], [1, 1], [0, 0]].map(([a, b]) => [i + a, j + b])
        .find(([x, z]) => bos(x, z) && bos(x - 1, z) && bos(x, z - 1) && bos(x - 1, z - 1));
      if (kose) this.yerler.push({ x: kose[0], y: cornerHeight(w.terrain, kose[0], kose[1]) + 0.03, z: kose[1], yon: Math.PI / 4, key: k, olcek: 1.35, park: false });
    }
  }

  private koy(mesh: THREE.InstancedMesh, n: number, x: number, y: number, z: number, yon: number, boy: number): void {
    this.q.setFromAxisAngle(this.up, yon);
    mesh.setMatrixAt(n, this.m.compose(this.p.set(x, y, z), this.q, this.s.setScalar(boy)));
  }

  /** time: gerçek saniye; goster: kapsam görünümü açıkken kar boyası da kapalıdır, izler de gizlenir. */
  update(time: number, viewH: number, goster: boolean): void {
    const w = this.world, S = this.sayi, iz = mevsimIzi(w.ay, w.hour);
    S.kardan = S.yaprak = S.cocuk = S.gonullu = 0;
    if (goster && (iz.kardan > 0.02 || iz.yaprak > 0.02)) {
      const v = w.version, key = `${v.buildings}|${v.terrain}|${v.decor}|${v.roads}|${v.paths}`;
      if (key !== this.surum) { this.surum = key; this.topla(); }
      const figur = gfx.level > 0 && viewH < UZAK;
      const oyun = figur && iz.kardan > 0.8 && !w.hava?.yagmur && w.hour >= MEVSIM_IZI.oyunSaat[0] && w.hour < MEVSIM_IZI.oyunSaat[1];
      for (const y of this.yerler) {
        if (!gorunur(y.x, y.z, 1)) continue;
        if (iz.kardan > 0.02 && S.kardan < AZAMI) {
          this.koy(this.kardan, S.kardan++, y.x, y.y, y.z, y.yon, y.olcek * iz.kardan);
          // Elele dönen çocuklar: park küçük, çember dar
          if (oyun && S.cocuk + COCUK <= FIGUR) for (let c = 0; c < COCUK; c++) {
            const a = time * 0.9 + y.key + (c / COCUK) * Math.PI * 2, r = 0.2 * Math.min(1.1, y.olcek);
            this.koy(this.cocuk, S.cocuk++, y.x + Math.sin(a) * r, y.y, y.z + Math.cos(a) * r, a + Math.PI / 2, 0.95);
          }
        }
        if (iz.yaprak > 0.02 && y.park && S.yaprak < AZAMI) {
          const ev = w.events.list.find((e) => e.yaprak && e.key === y.key);
          let boy = w.yaprakBoyu(y.key);
          if (ev?.durum === 'mudahale') {
            boy *= Math.min(1, Math.max(0, ev.kalan / MEVSIM_IZI.sure)) * 0.85 + 0.15;
            if (figur && S.gonullu + COCUK <= FIGUR) for (let c = 0; c < COCUK; c++) {
              const a = y.yon + (c / COCUK) * Math.PI * 2 + 0.6;
              this.koy(this.gonullu, S.gonullu++, y.x + Math.sin(a) * 0.19, y.y, y.z + Math.cos(a) * 0.19, a + Math.PI, 1.05);
            }
          }
          if (boy > 0.02) this.koy(this.yaprak, S.yaprak++, y.x, y.y, y.z, y.key, boy);
        }
      }
    }
    for (const [x, n] of [[this.kardan, S.kardan], [this.yaprak, S.yaprak], [this.cocuk, S.cocuk], [this.gonullu, S.gonullu]] as const) {
      x.visible = n > 0; x.count = n;
      if (n) x.instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const x of [this.kardan, this.yaprak, this.cocuk, this.gonullu]) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); x.dispose(); }
  }
}

const kure = (r: number, x: number, y: number, z: number, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b).translate(x, y, z);

/** Kardan adam (+z'ye bakar, ~0,42 boy): atkı, şapka, havuç burun, dal kollar. */
export function kardanAdamModel(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.add(kure(0.105, 0, 0.085, 0, 10, 7), '#f4f9ff').add(kure(0.078, 0, 0.225, 0, 10, 7), '#f4f9ff').add(kure(0.058, 0, 0.33, 0, 10, 6), '#f4f9ff');
  g.add(new THREE.ConeGeometry(0.013, 0.07, 6).rotateX(Math.PI / 2).translate(0, 0.33, 0.085), '#f08a2a');
  for (const s of [-1, 1]) {
    g.add(kure(0.009, s * 0.022, 0.35, 0.05, 5, 4), '#22303a');
    g.add(new THREE.CylinderGeometry(0.005, 0.007, 0.13, 5).rotateZ(-s * 1.05).translate(s * 0.125, 0.265, 0), '#7a5232');
  }
  for (const y of [0.2, 0.25]) g.add(kure(0.009, 0, y, 0.076, 5, 4), '#22303a');
  g.add(new THREE.TorusGeometry(0.052, 0.016, 5, 12).rotateX(Math.PI / 2).translate(0, 0.285, 0), '#d8433b');
  g.box(0.028, 0.08, 0.014, 0.03, 0.205, 0.068, '#d8433b');
  g.cylinder(0.062, 0.01, 0, 0.37, 0, '#33404a', 10).cylinder(0.038, 0.06, 0, 0.375, 0, '#33404a', 10);
  return g.build();
}

/** Yaprak yığını (~0,34 en): kahverengi tümsek, üstünde dört renkte yaprak. */
export function yaprakModel(): THREE.BufferGeometry {
  const g = new GeoBuilder(), renk = ['#d9772b', '#c9542a', '#e3a93a', '#b8472a'], R = 0.17, H = 0.1, n = 64;
  g.add(new THREE.SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(R * 0.9, H * 0.9, R * 0.9), '#b4602a');
  for (let k = 0; k < n; k++) {
    const t = k * 2.4, r = Math.sqrt((k + 0.5) / n) * R * 1.12, y = H * Math.max(0.06, 1 - (r / R) ** 2);
    g.add(new THREE.CircleGeometry(0.03, 5).rotateX(-Math.PI / 2 + Math.sin(k * 1.7) * 0.5).rotateY(k).translate(Math.cos(t) * r, y + 0.006, Math.sin(t) * r), renk[k % 4]);
  }
  return g.build();
}

/** Tırmıklı gönüllü: tırmık koldan sayılır, yürüyüş hareketiyle ileri geri çeker. */
export function tirmikliModel(): THREE.BufferGeometry {
  const g = new GeoBuilder(true).addBuilt(ortaAyrinti(walkerModel));
  g.add(new THREE.CylinderGeometry(0.0035, 0.0035, 0.15, 5).rotateX(-0.75).translate(0.028, 0.06, 0.05), '#9a6a3a', 0, 2, 1);
  g.add(new THREE.BoxGeometry(0.05, 0.006, 0.01).translate(0.028, 0.007, 0.1), '#5a6a72', 0, 2, 1);
  return g.build();
}
