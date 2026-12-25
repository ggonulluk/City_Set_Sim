import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { cornerHeight } from '../sim/terrain';
import { FIRLATMA, UYDU_RENK } from '../data/uzay';
import { rampaOlan, roketRampada } from '../sim/uzay';
import type { Building, World } from '../sim/world';

/** Kalkıştan sonra roketin rampadan yüksekliği: yavaş başlar, hızlanır. t: kalkıştan beri geçen saniye. */
export const roketYukseklik = (t: number): number => (t <= 0 ? 0 : 0.32 * t ** 2.25);

/** Dik duran roket; burnunda uydunun rengi. Tabanı y = 0. */
export function roketModel(uydu: string): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const top = (r: number, y: number, sy: number, renk: string, x = 0, z = 0) => g.add(new THREE.SphereGeometry(r, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, sy, 1).translate(x, y, z), renk);
  g.cylinder(0.12, 0.1, 0, 0.06, 0, '#4a5259', 14).cylinder(0.17, 1.15, 0, 0.16, 0, '#f7f7f4', 22);
  g.cylinder(0.174, 0.05, 0, 0.55, 0, '#2f6fb8', 22).cylinder(0.174, 0.2, 0, 0.92, 0, uydu, 22);
  top(0.17, 1.31, 1.9, '#e2483d');
  for (const a of [0, Math.PI]) g.add(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 14).rotateX(Math.PI / 2).translate(0, 1.19, 0.17).rotateY(a + Math.PI / 4), '#7fc4ea');
  for (let q = 0; q < 3; q++) g.add(new THREE.BoxGeometry(0.03, 0.34, 0.17).translate(0, 0.27, 0.22).rotateY(q * 2.094 + 0.5), '#e2483d');
  for (const s of [-1, 1]) { g.cylinder(0.075, 0.62, s * 0.235, 0.14, 0, '#e9ecef', 14); top(0.075, 0.76, 2, '#2f6fb8', s * 0.235); }
  return g.build();
}

const YER = 46, IZ = 44, ALEV = 4, AZAMI = YER + IZ + ALEV;
/** Rampa modelinin üstü: roket bu yükseklikte durur. */
const TABAN = 0.12;

/**
 * SORULAR 207, 2. adım: rampada bekleyen roket ve kalkış. Kalkış gerçek saniyeyle oynar (hızlı oyunda da izlenir);
 * oyunun durumu düğmeye basınca değişmiştir, burası yalnızca gösterir. Roket 1, duman ile alev 1 çizim çağrısı.
 */
export class FirlatmaView {
  readonly group = new THREE.Group();
  /** Geri sayımın başından beri geçen saniye; null: kalkış yok. */
  t: number | null = null;
  readonly yer = new THREE.Vector3();
  private roket: THREE.Mesh | null = null;
  private duman: THREE.InstancedMesh | null = null;
  private renk = -1;
  private rampa: Building | null = null;
  private surum = '';
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private c = new THREE.Color();

  constructor(private world: World) { this.group.userData.noAO = true; }

  basla(): void { this.t = 0; }
  bitir(): void { this.t = null; if (this.duman) this.duman.visible = false; }

  /** dt: gerçek saniye. kalite 0'da duman yarı yarıya. */
  update(dt: number, kalite: number): void {
    const w = this.world, v = w.version, anahtar = `${v.buildings}.${v.terrain}`;
    if (this.surum !== anahtar) {
      this.surum = anahtar;
      const b = this.rampa = rampaOlan(w) ?? null;
      if (b) {
        const n = b.w ?? 1, m = b.d ?? n;
        let h = -Infinity;
        for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) h = Math.max(h, cornerHeight(w.terrain, b.i + i, b.j + j));
        this.yer.set(b.i + n / 2, h + TABAN, b.j + m / 2);
      }
    }
    if (this.t !== null) this.t += dt;
    const ucus = this.t === null ? 0 : roketYukseklik(this.t - FIRLATMA.sayim);
    const gorun = !!this.rampa && (this.t !== null ? ucus < FIRLATMA.kaybol : roketRampada(w));
    if (gorun && (!this.roket || this.renk !== w.uzay.renk)) {
      this.roketSil();
      this.renk = w.uzay.renk;
      this.roket = new THREE.Mesh(roketModel(UYDU_RENK[this.renk].renk), new THREE.MeshLambertMaterial({ vertexColors: true }));
      this.group.add(this.roket);
    }
    if (this.roket) {
      this.roket.visible = gorun;
      // Motor çalışınca hafif titrer
      const titre = this.t !== null && this.t > FIRLATMA.atesle && ucus < 1 ? 0.008 : 0;
      this.roket.position.set(this.yer.x + Math.sin((this.t ?? 0) * 71) * titre, this.yer.y + ucus, this.yer.z + Math.cos((this.t ?? 0) * 63) * titre);
    }
    this.dumanCiz(ucus, kalite);
  }

  private dumanCiz(ucus: number, kalite: number): void {
    const t = this.t === null ? -1 : this.t - FIRLATMA.atesle;
    if (t < 0) { if (this.duman) this.duman.visible = false; return; }
    if (!this.duman) {
      this.duman = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 11, 8), new THREE.MeshLambertMaterial({ emissive: '#4a4c4e' }), AZAMI);
      this.duman.frustumCulled = false;
      this.group.add(this.duman);
    }
    this.duman.visible = true;
    const adim = kalite === 0 ? 2 : 1, kalkis = FIRLATMA.sayim - FIRLATMA.atesle, { x, y, z } = this.yer;
    let n = 0;
    const koy = (dx: number, dy: number, dz: number, r: number, ry: number, renk: string, isik = 1) => {
      if (r <= 0.005) return;
      this.p.set(x + dx, y + dy, z + dz); this.s.set(r, ry, r);
      this.duman!.setMatrixAt(n, this.m.compose(this.p, this.q, this.s));
      this.duman!.setColorAt(n++, this.c.set(renk).multiplyScalar(isik));
    };
    // Büyür, sonra küçülerek dağılır (saydamlık yok: sıralama ve ek çizim gerekmez)
    const sis = (yas: number, omur: number) => (yas < 0 || yas > omur ? 0 : Math.min(1, yas / 0.5) * Math.min(1, (omur - yas) / (omur * 0.55)));
    for (let k = 0; k < YER; k += adim) {
      const yas = t - (k / YER) * 4.2, a = k * 2.4, R = 0.35 + 1.35 * (1 - Math.exp(-Math.max(0, yas) * 0.9)) * (0.6 + 0.4 * Math.sin(k * 1.3) ** 2);
      koy(Math.cos(a) * R, 0.05 + Math.max(0, yas) * 0.07, Math.sin(a) * R, sis(yas, 4.6) * (0.2 + 0.16 * Math.sin(k * 1.7) ** 2) * (adim === 2 ? 1.3 : 1), sis(yas, 4.6) * 0.24, k % 4 ? '#f6f6f4' : '#dde1e4');
    }
    // İz: roketin geçtiği yükseklikte kalır
    for (let k = 0; k < IZ; k += adim) {
      const cikis = 0.15 + (k / IZ) * 5.2, yas = t - kalkis - cikis, h = roketYukseklik(cikis), r = sis(yas, 3.4) * (0.15 + 0.022 * h) * (1 + Math.max(0, yas) * 0.25);
      koy(Math.sin(k * 2.1) * 0.05 * (1 + Math.max(0, yas)), h - 0.1, Math.cos(k * 1.7) * 0.05 * (1 + Math.max(0, yas)), r, r * 1.25, k % 3 ? '#f6f6f4' : '#e6e9eb');
    }
    if (ucus < FIRLATMA.kaybol) {
      const boy = ucus > 0 ? 1 : 0.45, k = 1 + 0.16 * Math.sin(t * 47);
      koy(0, ucus - 0.24 * boy, 0, 0.13, 0.42 * boy * k, '#ff8a1f', 2.2);
      koy(0, ucus - 0.12 * boy, 0, 0.09, 0.3 * boy * k, '#ffd95a', 2.6);
      for (const s of [-1, 1]) koy(s * 0.235, ucus - 0.08 * boy, 0, 0.06, 0.24 * boy * k, '#ffb52e', 2.2);
    }
    this.duman.count = n;
    this.duman.instanceMatrix.needsUpdate = true;
    if (this.duman.instanceColor) this.duman.instanceColor.needsUpdate = true;
  }

  private roketSil(): void {
    if (!this.roket) return;
    this.group.remove(this.roket); this.roket.geometry.dispose(); (this.roket.material as THREE.Material).dispose(); this.roket = null;
  }
  dispose(): void {
    this.roketSil();
    if (this.duman) { this.duman.geometry.dispose(); (this.duman.material as THREE.Material).dispose(); this.duman.dispose(); }
  }
}
