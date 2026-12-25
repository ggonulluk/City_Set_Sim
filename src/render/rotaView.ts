import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';

export interface RotaCizgi { yol: number[]; renk: number; kalin?: number; soluk?: boolean; kay?: number }

/** Görev Merkezi (SORULAR 160): haritadaki rota çizgileri, dokunulacak kavşaklar (sarı) ve çıkış halkası. Yola yatık şerit, binaların ardında kalmaz. */
export class RotaView {
  readonly group = new THREE.Group();
  private mats = new Map<string, THREE.MeshBasicMaterial>();

  constructor() { this.group.renderOrder = 21; }

  private mat(renk: number, op: number): THREE.MeshBasicMaterial {
    const k = `${renk}.${op}`;
    let m = this.mats.get(k);
    if (!m) this.mats.set(k, (m = new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: op, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })));
    return m;
  }

  /** `olcek`: uzaktan bakınca şerit kalınlaşır. */
  goster(w: World, cizgiler: RotaCizgi[], noktalar: number[], bas: number, olcek: number): void {
    this.temizle();
    const N = w.size, orta = (k: number): [number, number] => [(k % N) + 0.5, Math.floor(k / N) + 0.5];
    const y = (x: number, z: number, axis: number) => deckHeightAt(w.terrain, x, z) + w.katliLift(x, z, axis) + 0.1;
    cizgiler.forEach((c, sira) => {
      // Önce koyu kenar, üstüne renk: her zeminde seçilsin
      for (const [ek, renk, op] of [[0.1, 0x1f3442, c.soluk ? 0.3 : 0.6], [0, c.renk, c.soluk ? 0.55 : 1]] as const) {
        const h = ((c.kalin ?? 0.3) + ek) * olcek / 2, kay = (c.kay ?? 0) * olcek, pos: number[] = [];
        for (let q = 1; q < c.yol.length; q++) {
          const [ax, az] = orta(c.yol[q - 1]), [bx, bz] = orta(c.yol[q]), ux = Math.sign(bx - ax), uz = Math.sign(bz - az), axis = uz ? 0 : 1;
          const nx = -uz, nz = ux;
          // İki yarım: eğimli yolda yere yakın kalsın; uçlar yarım şerit uzar ki köşeler dolsun
          for (const [s0, s1] of [[-h, 0.5], [0.5, 1 + h]]) {
            const p = (s: number, d: number) => { const x = ax + ux * s + nx * (kay + d), z = az + uz * s + nz * (kay + d); return [x, y(ax + ux * Math.min(1, Math.max(0, s)), az + uz * Math.min(1, Math.max(0, s)), axis), z]; };
            const [a, b, e, f] = [p(s0, h), p(s0, -h), p(s1, h), p(s1, -h)];
            pos.push(...a, ...b, ...e, ...e, ...b, ...f);
          }
        }
        this.ekle(pos, this.mat(renk, op), 21 + sira * 2 + (ek ? 0 : 1));
      }
    });
    const daire = (k: number, r: number, renk: number, sira: number) => {
      const [x, z] = orta(k), yy = y(x, z, 0) + 0.02, pos: number[] = [];
      for (let a = 0; a < 20; a++) for (const t of [null, a, a + 1]) pos.push(x + (t === null ? 0 : Math.cos(t / 10 * Math.PI) * r), yy, z + (t === null ? 0 : Math.sin(t / 10 * Math.PI) * r));
      this.ekle(pos, this.mat(renk, 1), sira);
    };
    for (const [k, r] of [[bas, 0.55], ...noktalar.map((k) => [k, 0.62])] as [number, number][]) { daire(k, r * olcek, 0x1f3442, 40); daire(k, r * 0.78 * olcek, r > 0.6 ? 0xffd23a : 0xffffff, 41); }
  }

  private ekle(pos: number[], m: THREE.Material, sira: number): void {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const o = new THREE.Mesh(g, m);
    o.renderOrder = sira; o.frustumCulled = false;
    this.group.add(o);
  }

  temizle(): void {
    for (const c of [...this.group.children]) { (c as THREE.Mesh).geometry.dispose(); this.group.remove(c); }
  }
}
