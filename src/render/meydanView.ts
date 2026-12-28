import * as THREE from 'three';
import { KENT_MEYDANI } from '../data/kentMeydani';
import { anmaKisi, duranlar, kentMeydani, type DuranKisi } from '../sim/kentMeydani';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { HUMAN_GAIT, addWalkAttr, ortaAyrinti, walkMaterial, walkerModel } from './figures';
import { gorunur } from './gorus';
import { gfx } from './quality';

const UZAK = 22;
const RENK = ['#56657a', '#6b5f58', '#4c5b4f', '#7a6a80', '#3f4a5c'];

/** SORULAR 251 + 252: 10 Kasım sabahı kent meydanında sessizce duran insanlar. Tek çizim çağrısı, başka gün sıfır. */
export class MeydanView {
  readonly group = new THREE.Group();
  private kisi: THREE.InstancedMesh;
  private yerler: DuranKisi[] = [];
  private surum = '';

  constructor(private world: World) {
    this.kisi = new THREE.InstancedMesh(ortaAyrinti(walkerModel), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), HUMAN_GAIT), KENT_MEYDANI.anma.kisi);
    const yuru = addWalkAttr(this.kisi), c = new THREE.Color();
    for (let k = 0; k < KENT_MEYDANI.anma.kisi; k++) { this.kisi.setColorAt(k, c.set(RENK[k % RENK.length])); yuru.setXY(k, 0, 0); }
    this.kisi.count = 0; this.kisi.visible = false; this.kisi.frustumCulled = false;
    this.group.add(this.kisi);
  }

  get sayi(): number { return this.kisi.visible ? this.kisi.count : 0; }

  update(viewH: number): void {
    const w = this.world, m = !w.merkez && gfx.level > 0 && viewH < UZAK && w.takvimOlay?.id === 'anma' ? kentMeydani(w) : null;
    const n = m && gorunur(...m.orta, 3) ? anmaKisi(w.hour) : 0;
    this.kisi.visible = n > 0;
    if (!n || !m) return;
    const v = w.version, a = `${v.decor}|${v.terrain}|${v.paths}|${v.buildings}|${v.roads}`;
    if (a !== this.surum) {
      this.surum = a;
      this.yerler = duranlar(w, m, KENT_MEYDANI.anma.kisi);
      const o = new THREE.Object3D();
      this.yerler.forEach((y, k) => { o.position.set(y.x, deckHeightAt(w.terrain, y.x, y.z) + 0.03, y.z); o.rotation.y = y.yon; o.updateMatrix(); this.kisi.setMatrixAt(k, o.matrix); });
      this.kisi.instanceMatrix.needsUpdate = true;
    }
    this.kisi.count = Math.min(n, this.yerler.length);
  }

  dispose(): void { this.kisi.geometry.dispose(); (this.kisi.material as THREE.Material).dispose(); this.kisi.dispose(); }
}
