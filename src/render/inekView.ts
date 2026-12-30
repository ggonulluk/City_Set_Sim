import * as THREE from 'three';
import { inek, KOY_MODEL } from './koyModel';
import { gorunur } from './gorus';
import { cornerHeight } from '../sim/terrain';
import type { World } from '../sim/world';

const DIR_X = [0, 1, 0, -1];
const DIR_Z = [1, 0, -1, 0];
const AZAMI = 160;
/** Her hayvanın kendi otlağı (yerel x, z aralığı): birbirine, çite, yalağa ve yemliğe değmezler. s: boy. */
export const OTLAK = [
  { x: [-0.62, -0.48], z: [0.4, 0.58], s: 0.8 },
  { x: [-0.22, -0.08], z: [0.4, 0.55], s: 0.8 },
  { x: [0.2, 0.3], z: [0.36, 0.66], s: 0.5 }, // buzağı
  { x: [0.55, 0.63], z: [0.5, 0.66], s: 0.8 },
] as const;
/** Bir tur (saniye): bu kadarının başında yürür, sonra otlar, en sonunda başını kaldırıp bakınır. */
const TUR = 26, YURU = 0.3, OTLA = 0.8;
/** Geceleyin dururlar (oyun saati). */
const GUNDUZ = [6, 20];

const h01 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** Otlaktaki yer (saf): `no` hayvanın, `cift` çiftliğin sırası, `t` saniye. yaw 0 = yerel +x. */
export function inekYolu(cift: number, no: number, t: number): { x: number; z: number; yaw: number; ot: boolean } {
  const o = OTLAK[no], tohum = cift * 7.3 + no * 31.7;
  const u = t / TUR + h01(tohum), n = Math.floor(u), f = u - n;
  const nokta = (k: number) => [o.x[0] + (o.x[1] - o.x[0]) * h01(tohum + k * 3.1), o.z[0] + (o.z[1] - o.z[0]) * h01(tohum + k * 5.7 + 1)];
  const yon = (k: number) => { const a = nokta(k), b = nokta(k + 1); return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); };
  const a = nokta(n), b = nokta(n + 1), y0 = yon(n - 1), y1 = yon(n);
  const yumusak = (q: number) => { const c = Math.min(1, Math.max(0, q)); return c * c * (3 - 2 * c); };
  const git = yumusak((f - YURU * 0.35) / (YURU * 0.65)), don = yumusak(f / (YURU * 0.35)); // önce döner, sonra yürür
  const fark = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
  return { x: a[0] + (b[0] - a[0]) * git, z: a[1] + (b[1] - a[1]) * git, yaw: y0 + fark * don, ot: f > YURU && f < OTLA };
}

/** Çiftlikte gezinen ve otlayan inekler (SORULAR 308; yalnızca görüntü). Uzakta sade çiftlik modelinin kendi inekleri görünür. */
export class InekView {
  readonly group = new THREE.Group();
  private ayakta: THREE.InstancedMesh;
  private otlayan: THREE.InstancedMesh;
  private t = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
    // Gölge haritası yalnızca şehir değişince yenilenir: hareketli gölge bırakmasın
    const yap = (ot: boolean) => { const x = new THREE.InstancedMesh(inek(0, 0, 0, 1, ot), mat, AZAMI); x.count = 0; x.castShadow = false; x.receiveShadow = true; x.frustumCulled = false; return x; };
    this.ayakta = yap(false);
    this.otlayan = yap(true);
    this.group.add(this.ayakta, this.otlayan);
  }

  /** dt: oyun hızıyla çarpılmış gerçek saniye; uzak: sade modeller çiziliyor. */
  update(dt: number, uzak: boolean): void {
    const w = this.world;
    if (w.hour >= GUNDUZ[0] && w.hour < GUNDUZ[1]) this.t += dt;
    let na = 0, no = 0;
    if (!uzak && KOY_MODEL.ciftlik && KOY_MODEL.gezen) for (const b of w.buildings.values()) {
      if (b.service !== 'ciftlik') continue;
      const n = b.w ?? 1, d = b.d ?? n;
      if (!gorunur(b.i + n / 2, b.j + d / 2, 2)) continue;
      let h = -Infinity;
      for (let dj = 0; dj <= d; dj++) for (let di = 0; di <= n; di++) h = Math.max(h, cornerHeight(w.terrain, b.i + di, b.j + dj));
      const bina = Math.atan2(DIR_X[b.facing], DIR_Z[b.facing]);
      for (let k = 0; k < OTLAK.length; k++) {
        const y = inekYolu(b.id, k, this.t), s = OTLAK[k].s;
        if ((y.ot ? no : na) >= AZAMI) continue;
        this.p.set(y.x, 0.02 - 0.02 * s, y.z).applyAxisAngle(this.up, bina);
        this.p.x += b.i + n / 2; this.p.y += h; this.p.z += b.j + d / 2;
        this.m.compose(this.p, this.q.setFromAxisAngle(this.up, bina + y.yaw), this.s.setScalar(s));
        if (y.ot) this.otlayan.setMatrixAt(no++, this.m); else this.ayakta.setMatrixAt(na++, this.m);
      }
    }
    for (const [x, c] of [[this.ayakta, na], [this.otlayan, no]] as const) { x.count = c; x.visible = c > 0; if (c) x.instanceMatrix.needsUpdate = true; }
  }

  dispose(): void {
    for (const x of [this.ayakta, this.otlayan]) { x.geometry.dispose(); x.dispose(); }
    (this.ayakta.material as THREE.Material).dispose();
  }
}
