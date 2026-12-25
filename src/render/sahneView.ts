import * as THREE from 'three';
import { OLAYLAR } from '../data/olaylar';
import { MERKEZ, SAHNE } from '../data/merkez';
import type { Cagri } from '../sim/merkez';
import { HASTA_YER, hastaPoz, olayYeri, type OlayYeri } from '../sim/olayYeri';
import { deckHeightAt } from '../sim/terrain';
import type { World } from '../sim/world';
import { HUMAN_GAIT, addWalkAttr, walkMaterial, walkerModel } from './figures';
import { GeoBuilder } from './geo';

/** Kaldırım kenarında duran araç: yanından geçenler ona yer açar (carView). */
export interface ParkEden { x: number; z: number; vx: number; vz: number }

const EKIP = new THREE.Color('#f0672a'), TISORT = ['#6a8fd8', '#4aa37a', '#c9a13a', '#c25a9a', '#7a6ad0', '#4f9fb5'].map((c) => new THREE.Color(c));
const KISI = 40, ARAC = 9, UZAK = 16;

function sedyeModeli(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  g.box(0.066, 0.008, 0.21, 0, 0.05, 0, '#f0a020').box(0.058, 0.012, 0.19, 0, 0.058, 0, '#f2f3f7').box(0.05, 0.01, 0.04, 0, 0.069, -0.07, '#ffffff');
  for (const x of [-0.024, 0.024]) for (const z of [-0.075, 0.075]) g.box(0.006, 0.05, 0.006, x, 0.004, z, '#8a9098').box(0.008, 0.014, 0.014, x, 0, z, '#2d3238');
  return g.build();
}

/** Görev Merkezi'nde olay yeri (SORULAR 219): park eden ekipler; hasta çağrısında görevliler, sedye, hasta ve komşular. Yalnızca görüntü. */
export class SahneView {
  readonly group = new THREE.Group();
  readonly park: ParkEden[] = [];
  private araclar = new Map<number, THREE.InstancedMesh>();
  private mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true });
  private kisiler: THREE.InstancedMesh;
  private yuru: THREE.InstancedBufferAttribute;
  private sedye: THREE.InstancedMesh;
  private ortu: THREE.InstancedMesh;
  private kapi: THREE.InstancedMesh;
  private yerler = new WeakMap<Cagri, OlayYeri>();
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private yatik = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private bir = new THREE.Vector3(1, 1, 1);
  private yukari = new THREE.Vector3(0, 1, 0);
  private yanal = new THREE.Vector3(1, 0, 0);

  constructor(private world: World, private model: (arac: number) => THREE.BufferGeometry) {
    this.kisiler = this.ekle(new THREE.InstancedMesh(walkerModel(), walkMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true }), HUMAN_GAIT), KISI));
    this.yuru = addWalkAttr(this.kisiler);
    this.sedye = this.ekle(new THREE.InstancedMesh(sedyeModeli(), this.mat, ARAC));
    this.ortu = this.ekle(new THREE.InstancedMesh(new GeoBuilder().box(0.06, 0.03, 0.1, 0, 0, 0, '#8fc7e8').build(), this.mat, ARAC));
    this.kapi = this.ekle(new THREE.InstancedMesh(new GeoBuilder().box(0.005, 0.1, 0.06, 0, 0, 0, '#f2f3f4').build(), this.mat, ARAC * 2));
  }

  private ekle(m: THREE.InstancedMesh): THREE.InstancedMesh {
    m.count = 0; m.visible = false; m.frustumCulled = false;
    this.group.add(m);
    return m;
  }

  /** Çağrının olay yeri; binası ya da yolu yoksa null. */
  yer(c: Cagri): OlayYeri | null {
    let y = this.yerler.get(c);
    const b = this.world.buildings.get(c.olay.key);
    if (!y && b) { const r = c.rota && c.rota.length > 1 ? c.rota : c.enHizli; this.yerler.set(c, (y = olayYeri(this.world, b, c.son, r[r.length - 2]))); }
    // Gönderilmeden önce geliş yönü değişebilir
    if (c.evre === 'ekip' || c.evre === 'yol') this.yerler.delete(c);
    return y ?? null;
  }

  private koy(mesh: THREE.InstancedMesh, y: OlayYeri, u: number, v: number, kalk: number, q: THREE.Quaternion): number {
    const x = y.x + y.ux * u + y.vx * v, z = y.z + y.uz * u + y.vz * v;
    this.p.set(x, deckHeightAt(this.world.terrain, x, z) + kalk, z);
    mesh.setMatrixAt(mesh.count, this.m.compose(this.p, q, this.bir));
    return mesh.count++;
  }
  private yon(y: OlayYeri, u: number, v: number): THREE.Quaternion {
    return this.q.setFromAxisAngle(this.yukari, Math.atan2(y.ux * u + y.vx * v, y.uz * u + y.vz * v));
  }
  private kisi(y: OlayYeri, u: number, v: number, yu: number, yv: number, yuru: boolean, renk: THREE.Color): void {
    if (this.kisiler.count >= KISI) return;
    const n = this.koy(this.kisiler, y, u, v, 0.055, this.yon(y, yu, yv));
    this.kisiler.setColorAt(n, renk);
    this.yuru.setXY(n, n * 1.37, yuru ? 1 : 0);
  }

  /** ek: son tikten bu yana geçen oyun süresi (sn): hareket akıcı olsun. */
  update(ek: number, viewH: number): void {
    const g = this.world.merkez, yakin = viewH < UZAK;
    this.park.length = 0;
    const hepsi = [this.kisiler, this.sedye, this.ortu, this.kapi, ...this.araclar.values()];
    for (const m of hepsi) m.count = 0;
    if (g) {
      for (const c of g.sahneler) this.araclariKoy(c, ek);
      if (yakin) for (const c of new Set([...g.cagrilar, ...g.sahneler])) if (c.isler.length && c.olay.tur === 'hastalik') this.hasta(c, ek);
    }
    for (const m of new Set([...hepsi, ...this.araclar.values()])) {
      m.visible = m.count > 0;
      if (!m.visible) continue;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    this.yuru.needsUpdate = true;
  }

  private araclariKoy(c: Cagri, ek: number): void {
    const y = this.yer(c), arac = OLAYLAR[c.olay.tur].arac;
    if (!y) return;
    let mesh = this.araclar.get(arac);
    if (!mesh) { mesh = this.ekle(new THREE.InstancedMesh(this.model(arac), this.mat, ARAC)); this.araclar.set(arac, mesh); }
    // Yolun sağ şeridi binanın yanında mı: araç gelirken ve giderken o şeritte
    const sag = -y.uz * y.vx + y.ux * y.vz > 0 ? 1 : -1, yumusat = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
    for (let k = 0; k < c.varan && mesh.count < ARAC; k++) {
      const du = y.dur[Math.min(k, y.dur.length - 1)], gel = yumusat((c.gecen + ek - c.geldi[k]) / SAHNE.park);
      const kalan = c.evre === 'bitti' ? 1 + k * MERKEZ.aralik - c.biten - ek : Infinity;
      if (kalan <= 0) continue;
      const git = kalan === Infinity ? 0 : yumusat(1 - kalan / 0.9), a = gel * (1 - git);
      const u = du * a, v = sag * 0.2 + (SAHNE.kenar - sag * 0.2) * a;
      this.koy(mesh, y, u, v, 0.04, this.yon(y, 1, Math.sin(a * Math.PI) * 0.3 * (git ? -sag : 1) * (du < 0 ? -1 : 1)));
      this.park.push({ x: y.x + y.ux * u + y.vx * v, z: y.z + y.uz * u + y.vz * v, vx: y.vx, vz: y.vz });
    }
  }

  private hasta(c: Cagri, ek: number): void {
    const y = this.yer(c);
    if (!y) return;
    const renk = (n: number) => TISORT[(c.olay.id * 5 + n) % TISORT.length], yer = (k: number) => y.dur[Math.min(k, y.dur.length - 1)];
    c.isler.forEach((is, h) => {
      const suruyor = is.ekip >= 0 && is.t < MERKEZ.isBirim && c.evre !== 'bitti', t = is.t + (suruyor ? ek : 0), ev = yer(h) + HASTA_YER.u;
      // Yakını kapıda; ilk evin yanında meraklı bir komşu
      this.kisi(y, ev + 0.15, 0.63, -0.6, -1, false, renk(h + 3));
      if (!h) this.kisi(y, ev + 0.62, 0.52, -1, -0.4, false, renk(1));
      if (is.t >= MERKEZ.isBirim || c.evre === 'bitti') return; // ambulansta
      if (is.ekip < 0) { this.kisi(y, ev, HASTA_YER.v, 0, -1, false, renk(h)); return; }
      const d = yer(is.ekip), P = hastaPoz(t), S = P.sedye, hu = d + HASTA_YER.u;
      for (const e of P.ekip) if (e.var) this.kisi(y, d + e.u, e.v, e.yu, e.yv, e.yuru, EKIP);
      if (S.var) this.koy(this.sedye, y, d + S.u, S.v, 0.045, this.yon(y, 1, 0));
      if (P.kapi) for (const yan of [-1, 1]) this.koy(this.kapi, y, d - 0.155 + (yan > 0 ? -0.03 : -0.03), SAHNE.kenar + yan * 0.075, 0.09, this.yon(y, 1, 0));
      if (P.yat <= 0) { // başka evdeyse ambulansın yanına yürür
        const x = Math.min(1, t / SAHNE.git), u = ev + (hu - ev) * x, yol = Math.abs(hu - ev) > 0.01 && x < 1;
        this.kisi(y, u, HASTA_YER.v, yol ? Math.sign(hu - ev) : 0, yol ? 0 : -1, yol, renk(h));
      } else if (S.var && this.kisiler.count < KISI) {
        // Ayakta → sırtüstü: başı aracın gerisinde
        const a = P.yat, n = this.kisiler.count, u = hu + (d + S.u + 0.07 - hu) * a, v = HASTA_YER.v + (S.v - HASTA_YER.v) * a;
        this.yon(y, a, a - 1).multiply(this.yatik.setFromAxisAngle(this.yanal, -Math.PI / 2 * a));
        this.koy(this.kisiler, y, u, v, 0.055 + 0.075 * a, this.q);
        this.kisiler.setColorAt(n, renk(h)); this.yuru.setXY(n, 0, 0);
        if (a >= 1) this.koy(this.ortu, y, d + S.u + 0.035, S.v, 0.116, this.yon(y, 1, 0));
      }
    });
  }

  dispose(): void {
    for (const m of [this.kisiler, this.sedye, this.ortu, this.kapi]) { m.geometry.dispose(); m.dispose(); }
    for (const m of this.araclar.values()) m.dispose(); // modeli carView'in
    (this.kisiler.material as THREE.Material).dispose();
    this.mat.dispose();
  }
}

/** Park eden aracın yanından geçerken yana açılma (saf): konumu değiştirir. */
export function yanindanGec(park: readonly ParkEden[], p: { x: number; z: number }): void {
  for (const a of park) {
    const dx = p.x - a.x, dz = p.z - a.z, v = dx * a.vx + dz * a.vz, u = Math.abs(dx * a.vz - dz * a.vx);
    if (u > 0.75 || v < -0.24 || v > 0.2) continue;
    const x = Math.min(1, (0.75 - u) / 0.4), it = (-0.24 - v) * x * x * (3 - 2 * x);
    p.x += a.vx * it; p.z += a.vz * it;
    return;
  }
}
