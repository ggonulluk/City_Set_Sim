import * as THREE from 'three';
import { AracTuru } from '../data/araclar';
import { disaridaki } from '../sim/garaj';
import type { World } from '../sim/world';
import { cornerHeight } from '../sim/terrain';
import { gorunur } from './gorus';
import { ITFAIYE_ARAC, KAMU_MODEL, POLIS_ARAC, itfaiyeAraci, polisAraci } from './kamuModel';
import { HASTANE_ARAC, OKUL_MODEL, ambulansAraci } from './okulModel';

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
const AZAMI = 48;
const TURLER = [
  { hizmet: 'itfaiye', arac: AracTuru.Itfaiye, yer: ITFAIYE_ARAC, model: itfaiyeAraci, acik: () => KAMU_MODEL.garaj && KAMU_MODEL.itfaiye },
  { hizmet: 'polis', arac: AracTuru.Polis, yer: POLIS_ARAC, model: polisAraci, acik: () => KAMU_MODEL.garaj && KAMU_MODEL.polis },
  { hizmet: 'hastane', arac: AracTuru.Ambulans, yer: HASTANE_ARAC, model: ambulansAraci, acik: () => OKUL_MODEL.ambulans && OKUL_MODEL.hastane },
] as const;

/** İstasyonda duran itfaiye ve ekip araçları (SORULAR 313), hastane kapısındaki ambulans (316): biri göreve çıkınca yeri boşalır, dönünce dolar. Tür başına bir çizim çağrısı, yalnızca yakında. */
export class GarajView {
  readonly group = new THREE.Group();
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
  private arac: THREE.InstancedMesh[];
  private m = new THREE.Matrix4();
  private l = new THREE.Matrix4();

  constructor(private world: World) {
    this.arac = TURLER.map((t) => {
      const x = new THREE.InstancedMesh(t.model(), this.mat, AZAMI);
      x.count = 0; x.visible = x.castShadow = x.frustumCulled = false; // gölge haritası yalnızca şehir değişince yenilenir
      this.group.add(x);
      return x;
    });
  }

  /** Bu karede istasyonda duran araç sayısı. */
  duran(hizmet: 'itfaiye' | 'polis' | 'hastane'): number { return this.arac[TURLER.findIndex((t) => t.hizmet === hizmet)].count; }

  update(uzak: boolean): void {
    const w = this.world, n = TURLER.map(() => 0);
    if (!uzak) for (const b of w.buildings.values()) {
      const t = TURLER.findIndex((x) => x.hizmet === b.service);
      if (t < 0 || !TURLER[t].acik() || (b.cag ?? w.cag) === '1900' || w.koyHizmeti(b) || !gorunur(b.i + 1, b.j + 1, 2)) continue;
      const { yer, arac } = TURLER[t];
      let y = -Infinity;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 2; i++) y = Math.max(y, cornerHeight(w.terrain, b.i + i, b.j + j));
      this.m.makeRotationY(Math.atan2(DIR_X[b.facing], DIR_Z[b.facing])).setPosition(b.i + 1, y, b.j + 1);
      for (let k = Math.min(yer.length, disaridaki(w, b, arac)); k < yer.length && n[t] < AZAMI; k++)
        this.arac[t].setMatrixAt(n[t]++, this.l.makeTranslation(yer[k][0], 0, yer[k][1]).premultiply(this.m));
    }
    this.arac.forEach((x, t) => { x.count = n[t]; x.visible = n[t] > 0; if (n[t]) x.instanceMatrix.needsUpdate = true; });
  }

  dispose(): void { for (const x of this.arac) { x.geometry.dispose(); x.dispose(); } this.mat.dispose(); }
}
