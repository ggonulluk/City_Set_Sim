import * as THREE from 'three';
import { animalModel, ANIMAL_GAIT, addWalkAttr, walkMaterial } from './figures';
import { yolBoyu, yolNokta } from '../sim/boru';
import { deckHeightAt } from '../sim/terrain';
import { KEDI } from '../data/olaylar';
import type { World } from '../sim/world';

/** Aynı anda izlenen kedi ve iz sayısı. */
const KEDI_AZAMI = 4, IZ_AZAMI = 260, ARA = 0.42, HALKA = 8;

export interface KediYeri { x: number; y: number; z: number; id: number }

/**
 * Kayıp kedi (SORULAR 208, 2. adım): evden kediye parlayan pati izleri ve bekleyen kedi. Bulununca kedi izlerin
 * üstünden eve yürür. İki çizim çağrısı; izler binaların ardında da görünür ki yol kopmasın.
 */
export class KediIzView {
  readonly group = new THREE.Group();
  /** Dokunulabilir kediler (main bakar). */
  yerler: KediYeri[] = [];
  private iz: THREE.InstancedMesh;
  private kedi: THREE.InstancedMesh;
  private yuru: THREE.InstancedBufferAttribute;
  /** Bulunan kedinin eve dönüşü: olay kimliği → geçen süre (sn). */
  private donus = new Map<number, number>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
    this.iz = new THREE.InstancedMesh(patiModel(), mat, IZ_AZAMI);
    this.iz.renderOrder = 19;
    this.kedi = new THREE.InstancedMesh(animalModel('kedi'), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), ANIMAL_GAIT.kedi), KEDI_AZAMI);
    this.yuru = addWalkAttr(this.kedi);
    const c = new THREE.Color('#f0a050');
    for (let k = 0; k < KEDI_AZAMI; k++) this.kedi.setColorAt(k, c);
    for (const x of [this.iz, this.kedi]) { x.count = 0; x.visible = false; x.frustumCulled = false; this.group.add(x); }
  }

  private y(x: number, z: number): number {
    const t = this.world.terrain;
    return deckHeightAt(t, Math.max(0, Math.min(t.size - 0.01, x)), Math.max(0, Math.min(t.size - 0.01, z)));
  }

  private koy(mesh: THREE.InstancedMesh, n: number, x: number, dy: number, z: number, yon: number, boy: number): void {
    this.q.setFromAxisAngle(this.up, yon);
    mesh.setMatrixAt(n, this.m.compose(this.p.set(x, this.y(x, z) + dy, z), this.q, this.s.setScalar(boy)));
  }

  /** time: gerçek saniye; dt: oyun hızıyla çarpılmış saniye. */
  update(time: number, dt: number): void {
    let ni = 0, nk = 0;
    this.yerler = [];
    for (const e of this.world.events.list) {
      if (!e.iz || !(e.ara || e.bulan) || nk >= KEDI_AZAMI) continue;
      const yol = e.iz.yol, boy = yolBoyu(yol), son = yol[yol.length - 1];
      let kadar = boy, x = son[0], z = son[1], yon = time * 0.3;
      if (e.bulan) {
        const g = (this.donus.get(e.id) ?? 0) + dt;
        this.donus.set(e.id, g);
        kadar = boy * Math.max(0, 1 - g / KEDI.donus);
        [x, z] = yolNokta(yol, kadar / boy);
        const [ax, az] = yolNokta(yol, Math.max(0, kadar - 0.1) / boy);
        if (ax !== x || az !== z) yon = Math.atan2(-(az - z), ax - x);
      }
      this.yuru.setXY(nk, 0, e.bulan && dt > 0 && kadar > 0 ? 1 : 0);
      this.koy(this.kedi, nk++, x, 0.05, z, yon, 2.6);
      if (e.ara) this.yerler.push({ x, y: this.y(x, z) + 0.15, z, id: e.id });
      // İzler: sağ ve sol pati sırayla; parıltı evden kediye doğru akar
      for (let d = ARA, k = 0; d < kadar - 0.25 && ni < IZ_AZAMI; d += ARA, k++) {
        const [px, pz] = yolNokta(yol, d / boy), [qx, qz] = yolNokta(yol, Math.min(1, (d + 0.05) / boy));
        const a = Math.atan2(-(qz - pz), qx - px), yan = k % 2 ? 0.06 : -0.06;
        const dalga = Math.max(0, Math.sin(d * 0.9 - time * 4));
        this.koy(this.iz, ni++, px + Math.sin(a) * yan, 0.07, pz + Math.cos(a) * yan, a, 0.95 + dalga * 0.55);
      }
      // Kedinin çevresinde dönen pati halkası: binanın ardında kalsa da yeri belli
      if (e.ara) for (let k = 0; k < HALKA && ni < IZ_AZAMI; k++) {
        const a = time * 0.8 + (k / HALKA) * Math.PI * 2, r = 0.42 + 0.03 * Math.sin(time * 4);
        this.koy(this.iz, ni++, x + Math.cos(a) * r, 0.07, z - Math.sin(a) * r, a + Math.PI / 2, 0.9);
      }
    }
    for (const id of this.donus.keys()) if (!this.world.events.list.some((e) => e.id === id)) this.donus.delete(id);
    for (const [x, n] of [[this.iz, ni], [this.kedi, nk]] as const) {
      x.visible = n > 0; x.count = n;
      if (n) x.instanceMatrix.needsUpdate = true;
    }
    if (nk) this.yuru.needsUpdate = true;
  }

  dispose(): void {
    for (const x of [this.iz, this.kedi]) { x.geometry.dispose(); (x.material as THREE.Material).dispose(); x.dispose(); }
  }
}

/** Yere yatık pati izi, +x yönüne bakar: bir taban, dört parmak; koyu kenar açık kaldırımda da seçilsin diye. */
export function patiModel(): THREE.BufferGeometry {
  const pos: number[] = [], renk: number[] = [];
  for (const [kenar, c] of [[0.02, new THREE.Color('#5a2f00')], [0, new THREE.Color('#ffd21f')]] as const) {
    for (const [x, z, r0] of [[0, 0, 0.055], [0.072, -0.062, 0.026], [0.098, -0.022, 0.026], [0.098, 0.022, 0.026], [0.072, 0.062, 0.026]]) for (let k = 0; k < 9; k++) {
      const a = (k / 9) * Math.PI * 2, b = ((k + 1) / 9) * Math.PI * 2, r = r0 + kenar;
      pos.push(x, 0, z, x + Math.cos(b) * r, 0, z + Math.sin(b) * r, x + Math.cos(a) * r, 0, z + Math.sin(a) * r);
      for (let q = 0; q < 3; q++) renk.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(renk, 3));
  return g;
}
