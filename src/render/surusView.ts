import * as THREE from 'three';
import { SURUS } from '../data/surus';
import type { Surus } from '../sim/surus';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { bikeModel, riderModel } from './bikeView';

/** Sürülen bisikletli (SORULAR 222): bisiklet, binici ve ayağının altında gece de seçilen halka; 4 çizim çağrısı. */
export class SurusView {
  readonly group = new THREE.Group();
  private kisi = new THREE.Group();
  private halka: THREE.Mesh;
  private hedef: THREE.Mesh;
  private aci = 0;

  constructor(private world: World) {
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });
    const binici = mat(); binici.color.set('#ff9a7a');
    this.kisi.add(new THREE.Mesh(bikeModel(), mat()), new THREE.Mesh(riderModel(), binici));
    this.kisi.scale.setScalar(SURUS.boy);
    const ring = (r: string) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: r, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }));
      m.renderOrder = 18;
      return m;
    };
    this.halka = ring('#ff9f1c'); this.hedef = ring('#ffffff');
    this.group.add(this.kisi, this.halka, this.hedef);
    this.group.visible = false;
  }

  /** Zemin (katlı kavşakta üst yol). */
  y(x: number, z: number, axis = 0): number { return deckHeightAt(this.world.terrain, x, z) + this.world.katliLift(x, z, axis); }

  /** hedef: dokunulan yer (dünya x, z); dt: gerçek saniye. */
  update(s: Surus | null, hedef: [number, number] | null, time: number, dt: number, ilk = false): void {
    this.group.visible = !!s;
    if (!s) return;
    const p = s.konum, y = this.y(p.x, p.z, Math.abs(p.dz) > Math.abs(p.dx) ? 0 : 1);
    const ac = Math.atan2(-p.dz, p.dx), fark = Math.atan2(Math.sin(ac - this.aci), Math.cos(ac - this.aci));
    this.aci += ilk ? fark : fark * (1 - Math.exp(-dt * 12));
    this.kisi.position.set(p.x, y + 0.035, p.z);
    this.kisi.rotation.y = this.aci;
    this.halka.position.set(p.x, y + 0.045, p.z);
    this.hedef.visible = !!hedef;
    if (hedef) { this.hedef.position.set(hedef[0], this.y(hedef[0], hedef[1]) + 0.05, hedef[1]); this.hedef.scale.setScalar(1.3 + 0.25 * Math.sin(time * 5)); }
  }

  dispose(): void {
    this.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  }
}
