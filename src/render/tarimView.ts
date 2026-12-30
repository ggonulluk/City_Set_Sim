import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { KOY_MODEL, traktor as traktorYakin } from './koyModel';
import { gorunur } from './gorus';
import { cornerHeight } from '../sim/terrain';
import { KOY } from '../data/koy';
import { GUN } from '../data/zaman';
import type { World } from '../sim/world';

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
const AZAMI = 64;
/** Tarla modelinde ekin sıraları: yerel x aralığı ve sıraların z konumu (buildingView 'hizmet-tarla' ile aynı). */
const X0 = -0.2, X1 = 0.8, SIRA_Z0 = -0.8, SIRA_ARA = 0.23, SIRA = 7, EKIN_Y = 0.02;
/** Traktörün dinlendiği yer (ahırın önü). */
const PARK: [number, number] = [-0.62, 0.78];
/** Bir sıranın kaç oyun saatinde geçildiği (traktör, biçerdöver). */
const SURE_TRAKTOR = 0.9, SURE_BICER = 1.6;
/** Sıra sonunda bir sonrakine kayma payı (sıranın son bölümü). */
const DONUS = 0.18;
/** Traktör ekin sıralarının arasından (karıktan) geçer; biçerdöver sıranın üstünden biçer. */
const KARIK = SIRA_ARA / 2;

/**
 * Köy 4. aşama (Not 114): tarlada çalışan traktör ve hasat ayında biçerdöver (yalnızca görüntü).
 * Gündüz traktör sıraları gidip gelir; hasat ayında biçerdöver çalışır, traktör ahırın önünde bekler.
 * Gece, kışın ve 1900'de traktör ahır önünde durur.
 */
export class TarimView {
  readonly group = new THREE.Group();
  private yakin: THREE.BufferGeometry;
  private sade: THREE.BufferGeometry;
  private traktor: THREE.InstancedMesh;
  private bicer: THREE.InstancedMesh;
  private saat = 0;
  private m = new THREE.Matrix4();
  private qB = new THREE.Quaternion();
  private qL = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private merkez = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, flatShading: true });
    const yap = (g: THREE.BufferGeometry) => { const x = new THREE.InstancedMesh(g, mat, AZAMI); x.count = 0; x.castShadow = false; x.frustumCulled = false; return x; };
    this.sade = traktorModel();
    this.yakin = KOY_MODEL.traktor ? traktorYakin() : this.sade;
    this.traktor = yap(this.yakin);
    this.bicer = yap(bicerdoverModel());
    this.group.add(this.traktor, this.bicer);
  }

  /** dt: oyun hızıyla çarpılmış gerçek saniye. */
  update(dt = 0, uzak = false): void {
    this.traktor.geometry = uzak ? this.sade : this.yakin;
    this.saat += dt / (GUN.saniye / 24);
    const w = this.world, saat = w.hour;
    const gunduz = saat >= KOY.calismaSaat[0] && saat < KOY.calismaSaat[1];
    const calisir = gunduz && !w.kis && w.cag !== '1900';
    const hasat = calisir && w.hasat;
    let nt = 0, nb = 0;
    for (const b of w.buildings.values()) {
      if (b.service !== 'tarla' || nt >= AZAMI) continue;
      const n = b.w ?? 1, m = b.d ?? n;
      if (!gorunur(b.i + n / 2, b.j + m / 2, 3)) continue;
      let h = -Infinity;
      for (let dj = 0; dj <= m; dj++) for (let di = 0; di <= n; di++) h = Math.max(h, cornerHeight(w.terrain, b.i + di, b.j + dj));
      this.merkez.set(b.i + n / 2, h, b.j + m / 2);
      this.qB.setFromAxisAngle(this.up, Math.atan2(DIR_X[b.facing], DIR_Z[b.facing]));
      const koy = (mesh: THREE.InstancedMesh, k: number, x: number, z: number, yaw: number) => {
        this.p.set(x, EKIN_Y, z).applyQuaternion(this.qB).add(this.merkez);
        this.qL.setFromAxisAngle(this.up, yaw).premultiply(this.qB);
        mesh.setMatrixAt(k, this.m.compose(this.p, this.qL, this.s));
      };
      const kay = (b.id % 5) * 1.3;
      if (calisir && !hasat) { const [x, z, yaw] = siraYolu(this.saat / SURE_TRAKTOR + kay); koy(this.traktor, nt++, x, z + KARIK, yaw); }
      else koy(this.traktor, nt++, PARK[0], PARK[1], Math.PI);
      if (hasat && nb < AZAMI) { const [x, z, yaw] = siraYolu(this.saat / SURE_BICER + kay); koy(this.bicer, nb++, x, z, yaw); }
    }
    this.traktor.count = nt;
    this.bicer.count = nb;
    if (nt) this.traktor.instanceMatrix.needsUpdate = true;
    if (nb) this.bicer.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const x of [this.traktor, this.bicer]) { x.geometry.dispose(); x.dispose(); }
    this.yakin.dispose(); this.sade.dispose();
    (this.traktor.material as THREE.Material).dispose();
  }
}

/**
 * Sıraları gidip gelme yolu (saf): t sıra cinsinden zaman. Sıra sıra ileri, sonra geri döner.
 * Sıranın son DONUS bölümünde bir sonraki sıraya kayar. [x, z, yaw] yerel eksende (yaw 0 = +z).
 */
export function siraYolu(t: number): [number, number, number] {
  const tur = 2 * (SIRA - 1);
  const u = ((t % tur) + tur) % tur;
  const k = Math.floor(u), f = u - k;
  const sira = k < SIRA - 1 ? k : tur - k; // 0..6..1
  const sonraki = k < SIRA - 1 ? sira + 1 : sira - 1;
  const ileri = k % 2 === 0;
  const x = ileri ? X0 + (X1 - X0) * f : X1 - (X1 - X0) * f;
  const g = f > 1 - DONUS ? (f - (1 - DONUS)) / DONUS : 0;
  const z = SIRA_Z0 + SIRA_ARA * (sira + (sonraki - sira) * g);
  const yaw = (ileri ? Math.PI / 2 : -Math.PI / 2) + (sonraki > sira ? -1 : 1) * (ileri ? 1 : -1) * g * 0.6;
  return [x, z, yaw];
}

/** Silindir tekerlek: aks x ekseninde. */
const teker = (g: GeoBuilder, r: number, en: number, x: number, z: number, renk = '#2d2d2d') =>
  g.add(new THREE.CylinderGeometry(r, r, en, 12).rotateZ(Math.PI / 2).translate(x, r, z), renk);

/** Kırmızı traktör (+z ileri): büyük arka tekerlek, kabin, egzoz. */
function traktorModel(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.box(0.12, 0.08, 0.2, 0, 0.05, 0.02, '#d2402e'); // gövde
  g.box(0.1, 0.06, 0.1, 0, 0.1, 0.08, '#c23a2a'); // motor kaputu
  g.box(0.13, 0.1, 0.1, 0, 0.13, -0.05, '#f4f1e6'); // kabin
  g.box(0.12, 0.07, 0.08, 0, 0.14, -0.05, '#86b7d6'); // cam
  g.box(0.15, 0.015, 0.12, 0, 0.23, -0.05, '#d2402e'); // tavan
  g.cylinder(0.012, 0.07, 0.035, 0.13, 0.11, '#3a3a3a', 6); // egzoz
  teker(g, 0.065, 0.045, 0.085, -0.06); teker(g, 0.065, 0.045, -0.085, -0.06);
  teker(g, 0.035, 0.03, 0.06, 0.1); teker(g, 0.035, 0.03, -0.06, 0.1);
  return g.build();
}

/** Yeşil-sarı biçerdöver (+z ileri): önde geniş tırpan tablası, kabin, boşaltma borusu. */
function bicerdoverModel(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.box(0.2, 0.15, 0.3, 0, 0.05, -0.02, '#4f9a3c'); // gövde
  g.box(0.16, 0.06, 0.2, 0, 0.2, -0.06, '#3f8a30'); // tahıl deposu
  g.box(0.12, 0.1, 0.1, 0, 0.2, 0.08, '#f4f1e6'); // kabin
  g.box(0.11, 0.07, 0.08, 0, 0.21, 0.09, '#86b7d6');
  g.box(0.42, 0.05, 0.09, 0, 0.03, 0.2, '#f2c230'); // tırpan tablası
  for (const x of [-0.15, -0.05, 0.05, 0.15]) g.box(0.012, 0.04, 0.05, x, 0.02, 0.25, '#c9a020');
  g.add(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 6).rotateZ(Math.PI / 2 - 0.25).translate(0.17, 0.27, -0.08), '#3f8a30'); // boşaltma borusu
  teker(g, 0.075, 0.05, 0.12, 0.04); teker(g, 0.075, 0.05, -0.12, 0.04);
  teker(g, 0.045, 0.035, 0.09, -0.13); teker(g, 0.045, 0.035, -0.09, -0.13);
  return g.build();
}
