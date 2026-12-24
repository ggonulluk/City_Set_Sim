import * as THREE from 'three';
import { GOC } from '../data/goc';
import { gocVar, gocYolu, leylekYeri, type GocYolu } from '../sim/goc';
import type { World } from '../sim/world';
import { kanatAcisi, leylekMalzeme, leylekModel } from './leylek';

/** Göç eden leylekler: tek çizim çağrısı; göç yokken hiçbir şey çizilmez ve hesaplanmaz. */
export class GocView {
  readonly group = new THREE.Group();
  /** Bu karede gökteki leylekler (dokunma ve deneme için). */
  yerler: { x: number; y: number; z: number }[] = [];
  private mesh: THREE.InstancedMesh | null = null;
  private yol: GocYolu | null = null;
  /** Kanat açıları: omuz ve uç. */
  private cirp = new THREE.InstancedBufferAttribute(new Float32Array(GOC.sayi * 2), 2);
  private gun = -1;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler(0, 0, 0, 'YXZ');
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();

  constructor(private world: World) { this.group.userData.noAO = true; }

  /** saat: tikler arası da akan saat (0-24). */
  update(saat: number, time: number, viewH: number): void {
    const w = this.world;
    if (this.gun !== w.day) { this.gun = w.day; this.yol = gocYolu(w); }
    const y = this.yol && gocVar(this.yol, saat) ? this.yol : null;
    this.group.visible = !!y;
    if (!y) { this.yerler.length = 0; return; }
    if (!this.mesh) {
      this.mesh = new THREE.InstancedMesh(leylekModel(), leylekMalzeme(), GOC.sayi);
      this.mesh.geometry.setAttribute('cirp', this.cirp);
      this.mesh.frustumCulled = false;
      this.group.add(this.mesh);
    }
    // Uzaktan da seçilsin: görünüm genişledikçe biraz büyür
    const k = 1.3 * Math.min(2.2, Math.max(1, viewH / 18));
    const sonra = this.sonra;
    for (let n = 0; n < GOC.sayi; n++) {
      const a = (this.yerler[n] ??= { x: 0, y: 0, z: 0 });
      leylekYeri(y, n, saat, a);
      leylekYeri(y, n, saat + 0.01, sonra);
      const yon = Math.atan2(sonra.z - a.z, sonra.x - a.x);
      leylekYeri(y, n, saat + 0.03, sonra);
      let don = Math.atan2(sonra.z - a.z, sonra.x - a.x) - yon;
      don -= Math.round(don / (2 * Math.PI)) * 2 * Math.PI;
      // Dönüşe yatar; çoğunlukla süzülür, arada birkaç kez kanat çırpar
      this.e.set(Math.max(-0.45, Math.min(0.45, don * 4)), -yon, 0);
      this.cirp.setXY(n, ...kanatAcisi(n, time));
      this.s.set(k, k, k);
      this.mesh.setMatrixAt(n, this.m.compose(this.p.set(a.x, a.y, a.z), this.q.setFromEuler(this.e), this.s));
    }
    this.mesh.instanceMatrix.needsUpdate = this.cirp.needsUpdate = true;
  }
  /** Sürünün ortası (gökte değilse null). */
  orta(): THREE.Vector3 | null {
    const l = this.yerler;
    if (!l.length) return null;
    const v = new THREE.Vector3();
    for (const a of l) v.add(this.p.set(a.x, a.y, a.z));
    return v.divideScalar(l.length);
  }
  private sonra = { x: 0, y: 0, z: 0 };

  dispose(): void {
    if (this.mesh) { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
  }
}
