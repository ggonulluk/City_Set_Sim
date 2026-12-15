import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';
import { ucakGovde } from './buildingView';
import { kanat, yuvarlakKutu } from './tekne';
import { cornerHeight } from '../sim/terrain';
import { HAVALIMANI } from '../data/havalimani';
import { GUN } from '../data/zaman';
import type { World } from '../sim/world';

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
/** Pistin modeldeki yeri (yerel z) ve uçak ölçeği (apronda duran uçakla aynı). */
const PIST_Z = -0.85, OLCEK = 0.55, AZAMI = 16;

/**
 * Not 77: havalimanında inen ve kalkan uçaklar (yalnızca görüntü, simülasyon durumu yok).
 * Her havalimanı HAVALIMANI.dongu oyun saatinde bir iniş ve bir kalkış yapar; 1900'de zeplin gelir, kuleye bağlanır, ayrılır.
 * Konumlar binanın yerel ekseninde (uzun kenar x, pist z = PIST_Z) hesaplanır, sonra binanın yönüyle döndürülür.
 */
export class UcakView {
  readonly group = new THREE.Group();
  private ucak: THREE.InstancedMesh;
  private zeplin: THREE.InstancedMesh;
  private saat = 0;
  private m = new THREE.Matrix4();
  private qB = new THREE.Quaternion();
  private qL = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
    const yap = (g: THREE.BufferGeometry) => { const x = new THREE.InstancedMesh(g, mat, AZAMI); x.count = 0; x.castShadow = true; x.frustumCulled = false; return x; };
    this.ucak = yap(ucakGovde(new GeoBuilder(), 0, 0, 0, 1).build());
    this.zeplin = yap(zeplinModel());
    this.group.add(this.ucak, this.zeplin);
  }

  /** dt: oyun hızıyla çarpılmış gerçek saniye. */
  update(dt = 0): void {
    this.saat += dt / (GUN.saniye / 24);
    const w = this.world, eski = w.cag === '1900';
    let nu = 0, nz = 0;
    for (const b of w.buildings.values()) {
      if (b.service !== 'havalimani') continue;
      const bw = b.w ?? 1, bd = b.d ?? 1;
      if (!gorunur(b.i + bw / 2, b.j + bd / 2, 14)) continue;
      let h = 0;
      for (const [x, z] of [[0, 0], [bw, 0], [0, bd], [bw, bd]]) h += cornerHeight(w.terrain, b.i + x, b.j + z) / 4;
      this.qB.setFromAxisAngle(this.up, Math.atan2(DIR_X[b.facing], DIR_Z[b.facing]));
      const f = ((this.saat + (b.id % 7) * 0.37) / HAVALIMANI.dongu) % 1;
      const koy = (mesh: THREE.InstancedMesh, n: number, x: number, y: number, z: number, yaw: number, egim: number, olcek: number) => {
        this.p.set(x, y, z).applyQuaternion(this.qB).add(new THREE.Vector3(b.i + bw / 2, h, b.j + bd / 2));
        this.qL.setFromEuler(this.e.set(0, yaw, egim, 'YZX')).premultiply(this.qB);
        this.s.setScalar(olcek);
        mesh.setMatrixAt(n, this.m.compose(this.p, this.qL, this.s));
      };
      if (eski) {
        const z = zeplinYeri(f);
        if (z && nz < AZAMI) koy(this.zeplin, nz++, z.x, z.y, -0.75, 0, 0, z.olcek);
        continue;
      }
      for (const u of [inis(f), kalkis(f)]) if (u && nu < AZAMI) koy(this.ucak, nu++, u.x, u.y + 0.02, PIST_Z, u.yaw, u.egim, OLCEK * u.olcek);
    }
    this.ucak.count = nu; this.zeplin.count = nz;
    this.ucak.instanceMatrix.needsUpdate = this.zeplin.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.ucak.geometry.dispose(); this.zeplin.geometry.dispose();
    (this.ucak.material as THREE.Material).dispose();
  }
}

type Konum = { x: number; y: number; yaw: number; egim: number; olcek: number } | null;
const uzakOlcek = (x: number) => Math.max(0.05, Math.min(1, (14 - Math.abs(x)) / 4));

/** İniş (döngünün ilk %30'u): +x yönünden süzülür, pistin ucuna değer, yavaşlayarak durur. Burun -x. */
export function inis(f: number): Konum {
  if (f >= 0.3) return null;
  const u = f / 0.3;
  if (u < 0.6) { const v = u / 0.6, x = 14 - (14 - 3.6) * v; return { x, y: 3 * (1 - v), yaw: Math.PI, egim: 0.06, olcek: uzakOlcek(x) }; }
  const v = (u - 0.6) / 0.4;
  return { x: 3.6 - 4.6 * (1 - (1 - v) ** 2), y: 0, yaw: Math.PI, egim: 0, olcek: 1 };
}

/** Kalkış (döngünün %55-85'i): pistin batı ucundan hızlanır, havalanır, +x yönünde uzaklaşır. */
export function kalkis(f: number): Konum {
  if (f < 0.55 || f >= 0.85) return null;
  const v = (f - 0.55) / 0.3;
  if (v < 0.5) return { x: -3.4 + 5 * (v / 0.5) ** 2, y: 0, yaw: 0, egim: 0, olcek: 1 };
  const k = (v - 0.5) / 0.5, x = 1.6 + 12.4 * k;
  return { x, y: 3 * k ** 1.5, yaw: 0, egim: 0.18, olcek: uzakOlcek(x) };
}

/** Zeplin (1900): uzaktan gelir, kuleye (yerel x 1.8) burnuyla bağlanır, bekler, geri geri ayrılır. */
export function zeplinYeri(f: number): { x: number; y: number; olcek: number } | null {
  const bagli = 1.8 - 1.15;
  if (f < 0.35) { const v = f / 0.35, x = -14 + (14 + bagli) * (1 - (1 - v) ** 2); return { x, y: 2.6 - 0.5 * v, olcek: uzakOlcek(x) }; }
  if (f < 0.7) return { x: bagli, y: 2.1, olcek: 1 };
  if (f < 0.95) { const v = (f - 0.7) / 0.25, x = bagli - 14 * v * v; return { x, y: 2.1 + 1.2 * v, olcek: uzakOlcek(x) }; }
  return null;
}

/** Zeplin: uzun gümüş balon (burun +x), altında sepet, kuyrukta dört yüzgeç. */
function zeplinModel(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.add(new THREE.SphereGeometry(0.4, 18, 10).scale(2.9, 1, 1), '#c8ccd0');
  g.add(new THREE.CylinderGeometry(0.405, 0.405, 0.06, 18).rotateZ(Math.PI / 2).translate(0.4, 0, 0), '#d0433a');
  yuvarlakKutu(g, 0.5, 0.12, 0.16, 0.1, -0.5, 0, 0.04, '#7a5230'); // kabin
  yuvarlakKutu(g, 0.4, 0.035, 0.165, 0.1, -0.45, 0, 0.012, '#2c3e50'); // kabin camı
  g.cylinder(0.01, 0.1, -0.05, -0.4, 0, '#3d3a36', 6).cylinder(0.01, 0.1, 0.25, -0.4, 0, '#3d3a36', 6);
  // Kuyruk yüzgeçleri: dört yöne, oklu
  const fin = () => kanat(0.42, 0.2, 0.36, 0.16, 0.03);
  g.add(fin().translate(-0.95, -0.015, 0), '#9aa0a6');
  g.add(fin().rotateX(Math.PI).translate(-0.95, 0.015, 0), '#9aa0a6');
  g.add(fin().rotateX(-Math.PI / 2).translate(-0.95, 0, 0.015), '#9aa0a6');
  g.add(fin().rotateX(Math.PI / 2).translate(-0.95, 0, -0.015), '#9aa0a6');
  return g.build();
}
