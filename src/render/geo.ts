import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Modelin büyük gövdeleri ve ön yüz camları (yan ve arka pencereler için, render/cevrePencere.ts). engel: silindir, pencere taşımaz. */
export interface Kutu { x: number; y: number; z: number; w: number; h: number; d: number; engel?: boolean }
export interface Cam { x: number; y: number; z: number; w: number; h: number; renk: THREE.ColorRepresentation }

/** Bayrak bezi (SORULAR 251): `glow` ara değeri direğin boyunu taşır, 10 Kasım'da gölgelendirici bezi yarıya indirir. */
export const BAYRAK = { isaret: 0.03, boy: 0.004, in: 0.4 };

/** Renkli (vertex color) parçaları birleştirip tek geometri yapan küçük yardımcı. */
export class GeoBuilder {
  private parts: THREE.BufferGeometry[] = [];
  private kutular: Kutu[] = [];
  private camlar: Cam[] = [];

  /** limbs: parçalara 'limb' özniteliği (uzuv kodu, örnek rengini alma) eklenir: yürüyen figürler (render/figures.ts). */
  constructor(private limbs = false) {}

  /**
   * glow: 1 olan parçalar (pencereler) gece ışık saçar (buildingView'daki gölgelendirici).
   * limb (yalnızca limbs açıkken): ±1 bacak, ±2 kol; keep: 1 ise örnek rengiyle boyanmaz (ten, saç, pantolon).
   */
  add(g: THREE.BufferGeometry, color: THREE.ColorRepresentation, glow = 0, limb = 0, keep = 0): this {
    const ng = g.index ? g.toNonIndexed() : g;
    ng.deleteAttribute('uv');
    const c = new THREE.Color(color);
    const n = ng.getAttribute('position').count;
    const arr = new Float32Array(n * 3);
    for (let k = 0; k < n; k++) { arr[k * 3] = c.r; arr[k * 3 + 1] = c.g; arr[k * 3 + 2] = c.b; }
    ng.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    ng.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n).fill(glow), 1));
    if (this.limbs) {
      const l = new Float32Array(n * 2);
      for (let k = 0; k < n; k++) { l[k * 2] = limb; l[k * 2 + 1] = keep; }
      ng.setAttribute('limb', new THREE.BufferAttribute(l, 2));
    }
    this.parts.push(ng);
    return this;
  }

  /** Başka bir GeoBuilder'dan çıkmış (renkleri hazır) geometriyi olduğu gibi ekle. */
  addBuilt(g: THREE.BufferGeometry): this {
    this.parts.push(g);
    return this;
  }

  /** Kutu: (x, z) taban merkezi, y taban yüksekliği. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: THREE.ColorRepresentation): this {
    if (y >= 0 && Math.min(w, h, d) >= 0.25) this.kutular.push({ x, y, z, w, h, d });
    return this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color);
  }

  /**
   * Ön yüze (+z) bakan düz levha: pencere, kapı, tabela. Kutu 12 üçgen, levha 2 üçgen.
   * (x, z) taban merkezi, y taban yüksekliği.
   */
  panel(w: number, h: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, glow = 0): this {
    if (glow) this.camlar.push({ x, y, z, w, h, renk: color });
    return this.add(new THREE.PlaneGeometry(w, h).translate(x, y + h / 2, z), color, glow);
  }

  /** Dört yüzlü (piramit) çatı. */
  roof(w: number, h: number, d: number, x: number, y: number, z: number, color: THREE.ColorRepresentation): this {
    const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(w, h, d).translate(x, y + h / 2, z);
    return this.add(g, color);
  }

  cylinder(r: number, h: number, x: number, y: number, z: number, color: THREE.ColorRepresentation, seg = 8): this {
    if (y >= 0 && Math.min(r * 2, h) >= 0.2) this.kutular.push({ x, y, z, w: r * 2, h, d: r * 2, engel: true });
    return this.add(new THREE.CylinderGeometry(r, r, h, seg).translate(x, y + h / 2, z), color);
  }

  build(): THREE.BufferGeometry {
    const g = mergeGeometries(this.parts)!;
    this.parts.forEach((p) => p.dispose());
    this.parts = [];
    g.userData = { kutular: this.kutular, camlar: this.camlar };
    return g;
  }
}

/** Arazi yüzeyini izleyen düz dörtgenleri biriktirir (yollar, bölgeler, önizleme). */
export class SurfaceQuads {
  pos: number[] = [];
  col: number[] = [];

  constructor(private heightFn: (x: number, z: number) => number) {}

  /** Alt bölümlere ayırarak (sub) yüzeye daha iyi oturan dörtgen. */
  quad(x0: number, z0: number, x1: number, z1: number, lift: number, color: THREE.Color, sub = 1): void {
    for (let a = 0; a < sub; a++) {
      for (let b = 0; b < sub; b++) {
        const ax = x0 + ((x1 - x0) * a) / sub, bx = x0 + ((x1 - x0) * (a + 1)) / sub;
        const az = z0 + ((z1 - z0) * b) / sub, bz = z0 + ((z1 - z0) * (b + 1)) / sub;
        const p = (x: number, z: number) => { this.pos.push(x, this.heightFn(x, z) + lift, z); this.col.push(color.r, color.g, color.b); };
        p(ax, az); p(ax, bz); p(bx, az);
        p(bx, az); p(ax, bz); p(bx, bz);
      }
    }
  }

  /**
   * Halka dilimi (yumuşak köşe, Not 14): (cx, cz) merkezli, r0..r1 yarıçaplı, a0'dan sweep kadar açı.
   * seg parçaya bölünür; her parça zemine oturan iki üçgen.
   */
  ring(cx: number, cz: number, r0: number, r1: number, a0: number, sweep: number, lift: number, color: THREE.Color, seg = 8): void {
    const p = (r: number, a: number) => {
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      this.pos.push(x, this.heightFn(x, z) + lift, z); this.col.push(color.r, color.g, color.b);
    };
    for (let k = 0; k < seg; k++) {
      const a = a0 + (sweep * k) / seg, b = a0 + (sweep * (k + 1)) / seg;
      // Yön: yukarıya bakan yüz (üçgen sırası sweep işaretine göre)
      if (sweep > 0) { p(r0, a); p(r0, b); p(r1, a); p(r1, a); p(r0, b); p(r1, b); }
      else { p(r0, a); p(r1, a); p(r0, b); p(r0, b); p(r1, a); p(r1, b); }
    }
  }

  toGeometry(g = new THREE.BufferGeometry()): THREE.BufferGeometry {
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}
