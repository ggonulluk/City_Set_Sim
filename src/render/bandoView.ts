import * as THREE from 'three';
import { BANDO, BANDO_DIZI, type Calgi } from '../data/bando';
import { bandoCalar, bandoMeydani, bandoPay, bandoYeri, izleyiciSayisi, izleyiciler, type BandoYeri } from '../sim/bando';
import type { DuranKisi } from '../sim/kentMeydani';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { HUMAN_GAIT, addWalkAttr, ortaAyrinti, walkMaterial, walkerModel } from './figures';
import { GeoBuilder } from './geo';
import { gorunur } from './gorus';
import { karPoz, type Poz } from './isHareketi';
import { gfx } from './quality';

const UZAK = 24, SAYI = BANDO_DIZI.length;
const RENK = ['#4f8fd6', '#f0a04b', '#7cb36b', '#b978c9', '#f4d35e', '#5fb3b3'], UNIFORMA = '#c1121f', PIRINC = '#f2c94c';
const CALGILAR: Calgi[] = ['sef', 'trampet', 'davul', 'boru', 'zil'];

function calgiModeli(c: Calgi): THREE.BufferGeometry {
  const g = new GeoBuilder();
  if (c === 'trampet') g.cylinder(0.032, 0.03, 0, 0.062, 0.052, '#f4f4f4', 12).cylinder(0.0335, 0.006, 0, 0.062, 0.052, '#d62839', 12).cylinder(0.0335, 0.006, 0, 0.088, 0.052, '#d62839', 12);
  if (c === 'davul') g.add(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16).rotateZ(Math.PI / 2).translate(0, 0.085, 0.066), '#f4f4f4').add(new THREE.CylinderGeometry(0.057, 0.057, 0.012, 16).rotateZ(Math.PI / 2).translate(0, 0.085, 0.066), '#d62839');
  if (c === 'boru') g.add(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 6).rotateX(Math.PI / 2).translate(0, 0.122, 0.075), '#e2b23c').add(new THREE.CylinderGeometry(0.02, 0.004, 0.035, 10, 1).rotateX(Math.PI / 2).translate(0, 0.122, 0.135), PIRINC);
  if (c === 'zil') for (const s of [-1, 1]) g.add(new THREE.CylinderGeometry(0.024, 0.024, 0.004, 14).rotateZ(Math.PI / 2).translate(s * 0.012, 0.1, 0.055), PIRINC);
  if (c === 'sef') g.cylinder(0.004, 0.2, 0.03, 0.07, 0.05, '#e8e8e8', 6).add(new THREE.SphereGeometry(0.011, 8, 6).translate(0.03, 0.275, 0.05), PIRINC);
  return g.build();
}
const sapka = () => new GeoBuilder().cylinder(0.021, 0.024, 0, 0.143, -0.002, '#ffffff', 10).cylinder(0.0225, 0.006, 0, 0.143, -0.002, UNIFORMA, 10).box(0.026, 0.003, 0.014, 0, 0.143, 0.022, '#1f2430').build();

/** Çalgıcının duruşu. v: vuruş (kesirli); cal 0..1: dinlenmeden çalmaya geçiş. */
export function calgiPoz(c: Calgi, v: number, cal: number, no: number): Poz {
  const s = Math.sin(v * Math.PI * 2), in2 = (a: number) => Math.max(0, Math.cos((v + a) * Math.PI)) ** 3;
  const p: Poz = c === 'trampet' ? { sol: 0.95 + s * 0.14, sag: 0.95 - s * 0.14, egim: 0.04, kapa: 0.75 }
    : c === 'davul' ? { sol: 1.1 + in2(1) * 0.35, sag: 1.1 + in2(0) * 0.35, egim: 0, kapa: 0.1 }
      : c === 'boru' ? { sol: 1.75, sag: 1.75, egim: Math.sin(v * Math.PI / 2 + no) * 0.03, kapa: 1 }
        : c === 'zil' ? { sol: 1.3 + in2(0) * 0.12, sag: 1.3 - in2(0) * 0.12, egim: 0, kapa: 0.35 + in2(0) * 0.5 }
          : { sol: 0.5 + s * 0.25, sag: 2.2 + s * 0.3, egim: 0, kapa: 0.3 };
  const dinlen: Poz = c === 'boru' ? { sol: 0.7, sag: 0.7, egim: 0, kapa: 1 } : c === 'sef' ? { sol: 0, sag: 0.8, egim: 0, kapa: 0.3 } : { sol: 0.75, sag: 0.75, egim: 0, kapa: 0.7 };
  return karPoz(dinlen, p, cal);
}

/** Bayramda kent meydanındaki bando ve izleyiciler (SORULAR 252). En çok 7 çizim çağrısı, başka gün sıfır. */
export class BandoView {
  readonly group = new THREE.Group();
  /** Deneme ve test için: çizilen çalgıcı ve izleyici. */
  readonly sayi = { bando: 0, izleyici: 0 };
  private kisi: THREE.InstancedMesh;
  private poz: THREE.InstancedBufferAttribute;
  private calgi = {} as Record<Calgi, THREE.InstancedMesh>;
  private sapka: THREE.InstancedMesh;
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, flatShading: true });
  private yer: BandoYeri | null = null;
  private izle: DuranKisi[] = [];
  private surum = '';
  private cal = 0;
  private vurus = 0;
  private o = new THREE.Object3D();
  private c = new THREE.Color();

  constructor(private world: World) {
    const en = SAYI + BANDO.izleyici, ekle = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
      const x = new THREE.InstancedMesh(g, m, n);
      x.count = 0; x.visible = false; x.frustumCulled = false; this.group.add(x);
      return x;
    };
    this.kisi = ekle(ortaAyrinti(walkerModel), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), HUMAN_GAIT, true), en);
    const yuru = addWalkAttr(this.kisi);
    this.poz = new THREE.InstancedBufferAttribute(new Float32Array(en * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    this.kisi.geometry.setAttribute('aPoz', this.poz);
    for (let k = 0; k < en; k++) yuru.setXY(k, 0, 0);
    for (const c of CALGILAR) this.calgi[c] = ekle(calgiModeli(c), this.mat, BANDO_DIZI.filter(([x]) => x === c).length);
    this.sapka = ekle(sapka(), this.mat, SAYI);
  }

  /**
   * dt: gerçek saniye (şehir dururken 0). muzik: çalan marşın vuruşu, duyulmuyorsa null: o zaman bando kendi temposunu tutar.
   */
  update(dt: number, viewH: number, muzik: number | null): void {
    const w = this.world, S = this.sayi, m = viewH < UZAK ? bandoMeydani(w) : null;
    const pay = m && gorunur(...m.orta, 3) ? bandoPay(w.hour) : 0;
    S.bando = Math.ceil(SAYI * pay); S.izleyici = 0;
    if (m && pay) {
      const v = w.version, a = `${v.decor}|${v.terrain}|${v.paths}|${v.buildings}|${v.roads}`;
      if (a !== this.surum || !this.yer) { this.surum = a; this.yer = bandoYeri(w, m); this.izle = izleyiciler(w, m, this.yer); }
      this.cal += ((bandoCalar(w.hour) ? 1 : 0) - this.cal) * Math.min(1, dt * 5);
      this.vurus = muzik ?? this.vurus + dt * 1.87;
      S.izleyici = gfx.level > 0 ? Math.min(this.izle.length, izleyiciSayisi(w.hour)) : 0;
      this.ciz(this.yer);
    }
    for (const x of [this.kisi, this.sapka, ...CALGILAR.map((c) => this.calgi[c])]) {
      if (!pay) x.count = 0;
      x.visible = x.count > 0;
      if (x.visible) { x.instanceMatrix.needsUpdate = true; if (x.instanceColor) x.instanceColor.needsUpdate = true; }
    }
    if (pay) this.poz.needsUpdate = true;
  }

  private koy(x: number, z: number, yon: number, boy: number, zipla: number): THREE.Matrix4 {
    const o = this.o;
    o.position.set(x, deckHeightAt(this.world.terrain, x, z) + 0.03 + zipla, z); o.rotation.y = yon; o.scale.setScalar(boy); o.updateMatrix();
    return o.matrix;
  }

  private ciz(y: BandoYeri): void {
    const S = this.sayi, v = this.vurus, n: Record<Calgi, number> = { sef: 0, trampet: 0, davul: 0, boru: 0, zil: 0 };
    for (let k = 0; k < S.bando; k++) {
      const [c] = BANDO_DIZI[k], q = y.kisi[k];
      // Şef bandoya bakar; ötekiler öne
      const mat = this.koy(q.x, q.z, y.yon + (c === 'sef' ? Math.PI : 0), 1.12, Math.abs(Math.sin(v * Math.PI)) * 0.006 * this.cal);
      this.kisi.setMatrixAt(k, mat); this.kisi.setColorAt(k, this.c.set(UNIFORMA));
      this.sapka.setMatrixAt(k, mat); this.calgi[c].setMatrixAt(n[c]++, mat);
      const p = calgiPoz(c, v, this.cal, k);
      this.poz.setXYZW(k, p.sol, p.sag, p.egim, p.kapa);
    }
    for (let k = 0; k < S.izleyici; k++) {
      const q = this.izle[k], i = S.bando + k, tur = k % 4, s = Math.sin(v * Math.PI * 2 + (k % 3));
      this.kisi.setMatrixAt(i, this.koy(q.x, q.z, q.yon, k % 5 === 1 ? 0.8 : 1, tur === 1 ? Math.max(0, s) * 0.012 * this.cal : 0));
      this.kisi.setColorAt(i, this.c.set(RENK[k % RENK.length]));
      // Kimi tempo tutar (el çırpar), kimi el sallar, kimi yalnızca dinler
      if (tur < 2) this.poz.setXYZW(i, 1.4 * this.cal, 1.4 * this.cal, 0, (0.55 + 0.45 * s) * this.cal);
      else if (tur === 2) this.poz.setXYZW(i, 0, (2.6 + s * 0.3) * this.cal, 0, 0);
      else this.poz.setXYZW(i, 0, 0, 0, 0);
    }
    this.kisi.count = S.bando + S.izleyici; this.sapka.count = S.bando;
    for (const c of CALGILAR) this.calgi[c].count = n[c];
  }

  dispose(): void {
    for (const x of [this.kisi, this.sapka, ...CALGILAR.map((c) => this.calgi[c])]) { x.geometry.dispose(); x.dispose(); }
    (this.kisi.material as THREE.Material).dispose(); this.mat.dispose();
  }
}
