import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import type { AcilirAciklik } from '../sim/acilirKopru';
import { ACILIR } from '../data/kopruler';

/**
 * Açılır köprü kanatları (Not 125, 3. adım): her açıklıkta iki kanat menteşesinden kalkar
 * (sim `world.acilir.lift`). Gemi yokken açılınca altından küçük bir yelkenli geçer.
 */
export class AcilirView {
  readonly group = new THREE.Group();
  private kanatlar: { a: AcilirAciklik; sol: THREE.Group; sag: THREE.Group; tekne: THREE.Group }[] = [];
  private son: AcilirAciklik[] | null = null;
  private mats = {
    asfalt: new THREE.MeshStandardMaterial({ color: '#5b6168', roughness: 0.9 }),
    cizgi: new THREE.MeshStandardMaterial({ color: '#f2d24b', roughness: 0.8 }),
    celik: new THREE.MeshStandardMaterial({ color: '#c4412f', roughness: 0.6 }),
    govde: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.7 }),
    yelken: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide }),
    serit: new THREE.MeshStandardMaterial({ color: '#3a7bd5', roughness: 0.7 }),
  };
  private geos: THREE.BufferGeometry[] = [];

  constructor(private world: World) {}

  private kutu(g: THREE.Object3D, sx: number, sy: number, sz: number, x: number, y: number, z: number, m: THREE.Material): void {
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    this.geos.push(geo);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
  }

  /** Kanat: menteşe başta, +x yönüne uzanır (yerel), boy kare. */
  private kanat(boy: number): THREE.Group {
    const g = new THREE.Group();
    this.kutu(g, boy, 0.06, 0.94, boy / 2, -0.0, 0, this.mats.asfalt);
    for (let s = 0.12; s < boy - 0.1; s += 0.3) this.kutu(g, 0.16, 0.065, 0.035, s + 0.08, 0.002, 0, this.mats.cizgi);
    for (const z of [-0.47, 0.47]) this.kutu(g, boy, 0.08, 0.04, boy / 2, 0.06, z, this.mats.celik);
    return g;
  }

  private yelkenli(): THREE.Group {
    const g = new THREE.Group();
    this.kutu(g, 0.34, 0.08, 0.13, 0, 0.02, 0, this.mats.govde);
    this.kutu(g, 0.35, 0.02, 0.135, 0, 0.0, 0, this.mats.serit);
    this.kutu(g, 0.015, 0.36, 0.015, 0.02, 0.24, 0, this.mats.govde);
    const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 0.32), new THREE.Vector2(0.2, 0.02)]);
    const geo = new THREE.ShapeGeometry(sh);
    this.geos.push(geo);
    const yelken = new THREE.Mesh(geo, this.mats.yelken);
    yelken.position.set(0.03, 0.08, 0);
    g.add(yelken);
    return g;
  }

  private kur(): void {
    for (const k of this.kanatlar) this.group.remove(k.sol, k.sag, k.tekne);
    for (const g of this.geos) g.dispose();
    this.geos = [];
    this.kanatlar = [];
    const w = this.world, t = w.terrain;
    for (const a of w.acilir.acikliklar) {
      const boy = (a.b1 - a.b0) / 2;
      const nokta = (s: number): [number, number] => (a.eksen === 0 ? [a.i + s, a.j + 0.5] : [a.i + 0.5, a.j + s]);
      const sol = new THREE.Group(), sag = new THREE.Group(), tekne = new THREE.Group();
      sol.add(this.kanat(boy));
      const ic = this.kanat(boy); ic.rotation.y = Math.PI; sag.add(ic); // sağ kanat geriye (−x) uzanır
      const [x0, z0] = nokta(a.b0), [x1, z1] = nokta(a.b1);
      sol.position.set(x0, deckHeightAt(t, x0, z0) + 0.0, z0);
      sag.position.set(x1, deckHeightAt(t, x1, z1) + 0.0, z1);
      // z boyunca açıklıkta yerel +x dünya +z olsun
      if (a.eksen === 1) { sol.rotation.y = -Math.PI / 2; sag.rotation.y = -Math.PI / 2; }
      sol.rotation.order = sag.rotation.order = 'YZX';
      tekne.add(this.yelkenli());
      tekne.visible = false;
      this.group.add(sol, sag, tekne);
      this.kanatlar.push({ a, sol, sag, tekne });
    }
  }

  update(): void {
    const w = this.world;
    w.acilir.yenile();
    if (this.son !== w.acilir.acikliklar) { this.son = w.acilir.acikliklar; this.kur(); }
    const t = w.terrain;
    for (const k of this.kanatlar) {
      const aci = ACILIR.aci * w.acilir.lift(k.a.no);
      k.sol.rotation.z = aci;
      k.sag.rotation.z = -aci;
      const y = w.acilir.yelkenli(k.a.no);
      k.tekne.visible = y >= 0;
      if (y >= 0) {
        // Açıklığın ortasından dik geçer
        const s = (k.a.b0 + k.a.b1) / 2, yan = -2.5 + 5 * y;
        const [x, z] = k.a.eksen === 0 ? [k.a.i + s, k.a.j + 0.5 + yan] : [k.a.i + 0.5 + yan, k.a.j + s];
        k.tekne.position.set(x, t.waterLevel, z);
        k.tekne.rotation.y = k.a.eksen === 0 ? -Math.PI / 2 : 0;
      }
    }
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    for (const m of Object.values(this.mats)) m.dispose();
  }
}
