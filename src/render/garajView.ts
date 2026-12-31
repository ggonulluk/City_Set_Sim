import * as THREE from 'three';
import { AracTuru } from '../data/araclar';
import { disaridaki } from '../sim/garaj';
import type { World } from '../sim/world';
import { cornerHeight } from '../sim/terrain';
import { gorunur } from './gorus';
import { ITFAIYE_ARAC, KAMU_MODEL, itfaiyeAraci } from './kamuModel';

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
const AZAMI = 48;

/** Garajda duran itfaiye araçları (SORULAR 313): biri göreve çıkınca yeri boşalır, dönünce dolar. Tek çizim çağrısı, yalnızca yakında. */
export class GarajView {
  readonly group = new THREE.Group();
  private arac: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private l = new THREE.Matrix4();

  constructor(private world: World) {
    this.arac = new THREE.InstancedMesh(itfaiyeAraci(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true }), AZAMI);
    this.arac.count = 0; this.arac.visible = this.arac.castShadow = this.arac.frustumCulled = false; // gölge haritası yalnızca şehir değişince yenilenir
    this.group.add(this.arac);
  }

  /** Bu karede garajlarda duran araç sayısı. */
  get sayi(): number { return this.arac.count; }

  update(uzak: boolean): void {
    const w = this.world;
    let n = 0;
    if (!uzak && KAMU_MODEL.itfaiye && KAMU_MODEL.garaj && w.cag !== '1900') for (const b of w.buildings.values()) {
      if (b.service !== 'itfaiye' || w.koyHizmeti(b) || !gorunur(b.i + 1, b.j + 1, 2)) continue;
      let y = -Infinity;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) y = Math.max(y, cornerHeight(w.terrain, b.i + i, b.j + j));
      this.m.makeRotationY(Math.atan2(DIR_X[b.facing], DIR_Z[b.facing])).setPosition(b.i + 1, y, b.j + 1);
      for (let k = Math.min(ITFAIYE_ARAC.length, disaridaki(w, b, AracTuru.Itfaiye)); k < ITFAIYE_ARAC.length && n < AZAMI; k++)
        this.arac.setMatrixAt(n++, this.l.makeTranslation(ITFAIYE_ARAC[k][0], 0, ITFAIYE_ARAC[k][1]).premultiply(this.m));
    }
    this.arac.count = n; this.arac.visible = n > 0;
    if (n) this.arac.instanceMatrix.needsUpdate = true;
  }

  dispose(): void { this.arac.geometry.dispose(); (this.arac.material as THREE.Material).dispose(); this.arac.dispose(); }
}
