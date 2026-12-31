import * as THREE from 'three';
import type { World } from '../sim/world';
import { cornerHeight } from '../sim/terrain';
import { gorunur } from './gorus';
import { KAMU_MODEL, KULE_SAATI } from './kamuModel';

const YON = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; // facing: +z, +x, -z, -x
const AZAMI = 12 * 8; // on iki belediye, dört yüz, iki kol

/** Akrep ve yelkovanın saat yönündeki açısı (radyan); saat 0-24, ondalıklı. */
export const kolAcisi = (saat: number): [akrep: number, yelkovan: number] => [((saat % 12) / 12) * Math.PI * 2, (saat % 1) * Math.PI * 2];

/** Belediye kulesinin saati oyunun saatini gösterir (SORULAR 313, karar V). Hepsi tek çizim çağrısı, yalnızca yakında. */
export class KuleSaatiView {
  readonly group = new THREE.Group();
  private mat = new THREE.MeshStandardMaterial({ color: '#2a241a', roughness: 0.7 });
  private kol = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.4, 0), this.mat, AZAMI); // kökü ortada, ucu yukarı, arkaya biraz taşar
  private yuz = new THREE.Matrix4();
  private m = new THREE.Matrix4();
  private l = new THREE.Matrix4();

  constructor(private world: World) {
    this.kol.count = 0; this.kol.visible = this.kol.castShadow = this.kol.frustumCulled = false; // gölge haritası yalnızca şehir değişince yenilenir
    this.group.add(this.kol);
  }

  /** Bu karede çizilen kol sayısı (saat başına sekiz). */
  get sayi(): number { return this.kol.count; }

  update(uzak: boolean): void {
    const w = this.world, { y, z, on } = KULE_SAATI;
    let n = 0;
    if (!uzak && KAMU_MODEL.saat && KAMU_MODEL.belediye) for (const b of w.buildings.values()) {
      if (b.service !== 'belediye' || (b.cag ?? w.cag) === '1900' || w.koyHizmeti(b) || n + 8 > AZAMI || !gorunur(b.i + 1, b.j + 1, 2)) continue;
      let taban = -Infinity;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) taban = Math.max(taban, cornerHeight(w.terrain, b.i + i, b.j + j));
      const [akrep, yelkovan] = kolAcisi(w.hour);
      this.m.makeRotationY(YON[b.facing]).setPosition(b.i + 1, taban, b.j + 1).multiply(this.l.makeTranslation(0, y, z));
      for (let q = 0; q < 4; q++) {
        this.yuz.makeRotationY((q * Math.PI) / 2).premultiply(this.m);
        for (const [aci, en, boy, d] of [[akrep, 0.011, 0.052, 0.0036], [yelkovan, 0.0075, 0.078, 0.0044]])
          this.kol.setMatrixAt(n++, this.l.makeRotationZ(-aci).scale(OLCEK.set(en, boy, 1)).setPosition(0, 0, on + d).premultiply(this.yuz));
      }
    }
    this.kol.count = n; this.kol.visible = n > 0;
    if (n) this.kol.instanceMatrix.needsUpdate = true;
  }

  dispose(): void { this.kol.geometry.dispose(); this.kol.dispose(); this.mat.dispose(); }
}
const OLCEK = new THREE.Vector3();
