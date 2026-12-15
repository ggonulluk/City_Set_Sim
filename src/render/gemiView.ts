import * as THREE from 'three';
import { GeoBuilder } from './geo';
import { tekneGovde, yuvarlakKutu } from './tekne';
import { gorunur } from './gorus';
import type { Gemi } from '../sim/gemi';
import type { World } from '../sim/world';

/** Bir geminin görüntü yolu: kare ortalarından yumuşatılmış çizgi (uçlar harita dışına 1 kare uzar). */
interface Yol { pts: THREE.Vector3[]; acc: number[]; len: number; shown: number; /** Kare yolundaki her adımın çizgideki uzaklığı. */ adim: number[] }

/**
 * Ticaret gemileri (Not 74, yalnızca görüntü): simülasyondaki gemileri (`world.gemi.gemiler`) yollarında çizer.
 * Günümüz ve 1950 konteyner gemisi, 1900 buharlı yük gemisi. Yol başı ve sonunda gemi büyüyüp küçülür (kenardan gelir).
 */
export class GemiView {
  readonly group = new THREE.Group();
  private gemiler: Record<'yeni' | 'eski', THREE.InstancedMesh>;
  private yollar = new WeakMap<Gemi, Yol>();
  private time = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, flatShading: true });
    const yap = (g: THREE.BufferGeometry) => { const x = new THREE.InstancedMesh(g, mat, 8); x.count = 0; x.castShadow = true; x.frustumCulled = false; return x; };
    this.gemiler = { yeni: yap(konteynerGemisi()), eski: yap(buharliGemi()) };
    this.group.add(this.gemiler.yeni, this.gemiler.eski);
  }

  update(dt = 0): void {
    this.time += dt;
    const w = this.world, eski = w.cag === '1900', mesh = this.gemiler[eski ? 'eski' : 'yeni'];
    this.gemiler[eski ? 'yeni' : 'eski'].count = 0;
    const W = w.terrain.waterLevel, N = w.size;
    let n = 0;
    for (const g of w.gemi.gemiler) {
      let y = this.yollar.get(g);
      if (!y) { y = yolYap(g.yol, N, W); y.shown = g.d; this.yollar.set(g, y); }
      // Simülasyon tikle ilerler (kare adımı); görüntü yumuşak yetişir, adım çizgideki uzaklığa çevrilir
      y.shown += (g.d - y.shown) * Math.min(1, dt * 6);
      const a = Math.max(0, Math.min(y.adim.length - 1, y.shown)), a0 = Math.floor(a), a1 = Math.min(y.adim.length - 1, a0 + 1);
      const d = Math.min(y.len, y.adim[a0] + (y.adim[a1] - y.adim[a0]) * (a - a0));
      konum(y, d, this.p);
      if (!gorunur(this.p.x, this.p.z, 1.5)) continue;
      konum(y, Math.min(y.len, d + 0.1), tmpA); konum(y, Math.max(0, d - 0.1), tmpB);
      const yaw = Math.atan2(tmpA.x - tmpB.x, tmpA.z - tmpB.z);
      this.p.y = W + 0.012 * Math.sin(this.time * 1.3 + g.no * 2.3); // hafif dalga
      const olcek = Math.max(0.05, Math.min(1, d / 1.2, (y.len - d) / 1.2)); // kenarda büyür/küçülür
      this.s.setScalar(olcek);
      this.q.setFromAxisAngle(this.up, yaw);
      if (n < 8) mesh.setMatrixAt(n++, this.m.compose(this.p, this.q, this.s));
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    for (const g of Object.values(this.gemiler)) g.geometry.dispose();
    (this.gemiler.yeni.material as THREE.Material).dispose();
  }
}

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();

/** Kare yolu → yumuşak çizgi; iki uç kenardan dışarıya 1 kare uzatılır (gemi haritaya dışarıdan girer). */
function yolYap(yol: number[], N: number, W: number): Yol {
  let p: [number, number][] = yol.map((k) => [(k % N) + 0.5, Math.floor(k / N) + 0.5]);
  const dis = (a: [number, number]): [number, number] => {
    const [x, z] = a;
    const dx = x < 1 ? -1 : x > N - 1 ? 1 : 0, dz = z < 1 ? -1 : z > N - 1 ? 1 : 0;
    return [x + dx, z + dz];
  };
  p = [dis(p[0]), ...p, dis(p[p.length - 1])];
  for (let r = 0; r < 3 && p.length > 2; r++) {
    const q: [number, number][] = [p[0]];
    for (let k = 0; k < p.length - 1; k++) {
      const [ax, az] = p[k], [bx, bz] = p[k + 1];
      if (k > 0) q.push([ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25]);
      if (k < p.length - 2) q.push([ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75]);
    }
    q.push(p[p.length - 1]);
    p = q;
  }
  const pts = p.map(([x, z]) => new THREE.Vector3(x, W, z));
  const acc = [0];
  for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + pts[k].distanceTo(pts[k - 1]));
  // Her kare ortasına en yakın çizgi noktası (sırayla ilerleyerek): adım → uzaklık
  const adim: number[] = [];
  let s = 0;
  for (const k of yol) {
    const x = (k % N) + 0.5, z = Math.floor(k / N) + 0.5;
    let en = s, enD = Infinity;
    for (let t = s; t < pts.length; t++) { const dd = (pts[t].x - x) ** 2 + (pts[t].z - z) ** 2; if (dd < enD) { enD = dd; en = t; } else if (dd > enD + 4) break; }
    adim.push(acc[en]); s = en;
  }
  // Uçlar harita dışındaki uzantıya kadar: gemi dışarıdan girip dışarıya çıkar
  adim[0] = 0; adim[adim.length - 1] = acc[acc.length - 1];
  return { pts, acc, len: acc[acc.length - 1], shown: 0, adim };
}

function konum(h: Yol, d: number, out: THREE.Vector3): THREE.Vector3 {
  let k = 1;
  while (k < h.acc.length - 1 && h.acc[k] < d) k++;
  const a = h.pts[k - 1], b = h.pts[k], L = h.acc[k] - h.acc[k - 1] || 1;
  return out.lerpVectors(a, b, Math.max(0, Math.min(1, (d - h.acc[k - 1]) / L)));
}

/** Konteyner gemisi (günümüz, 1950): koyu kırmızı gövde, sivri baş, yuvarlak kıç, renkli konteynerler, kıçta beyaz köprü üstü. Boy +z ~1.6 kare. */
export function konteynerGemisi(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const tek = { bas: 0.42, kic: 0.12 };
  g.add(tekneGovde(0.37, 1.56, 0.06, { ...tek, r: 0.02 }).translate(0, -0.05, 0.1), '#23272c'); // su hattı
  g.add(tekneGovde(0.4, 1.6, 0.13, { ...tek, r: 0.025 }).translate(0, 0.0, 0.1), '#9b2f2a'); // gövde
  g.add(tekneGovde(0.37, 1.54, 0.012, { ...tek, r: 0.004 }).translate(0, 0.125, 0.1), '#6b6f73'); // güverte
  const renk = ['#2f6fb0', '#e8a23a', '#3f9b4a', '#d0433a', '#e4e1d6', '#8b4fa0'];
  let n = 0;
  for (let z = 0.45; z >= -0.25; z -= 0.175) for (let x = -0.11; x <= 0.12; x += 0.11) for (let k = 0; k < 2; k++)
    g.box(0.1, 0.07, 0.16, x, 0.137 + k * 0.072, z, renk[(n++ * 7 + k) % renk.length]);
  yuvarlakKutu(g, 0.32, 0.2, 0.15, 0, 0.137, -0.53, 0.03, '#f2f2ee'); // köprü üstü
  yuvarlakKutu(g, 0.36, 0.035, 0.07, 0, 0.3, -0.49, 0.015, '#2c4a66'); // köprü camı
  g.add(new THREE.CylinderGeometry(0.035, 0.045, 0.13, 10).translate(0, 0.4, -0.6), '#d0433a'); // baca
  return g.build();
}

/** 1900 buharlı yük gemisi: siyah gövde, kırmızı su hattı, ortada beyaz köşk, uzun baca, iki direk, ambar kapakları. */
export function buharliGemi(): THREE.BufferGeometry {
  const g = new GeoBuilder();
  const tek = { bas: 0.34, kic: 0.14 };
  g.add(tekneGovde(0.31, 1.46, 0.07, { ...tek, r: 0.02 }).translate(0, -0.06, 0.06), '#9b2f2a'); // su hattı
  g.add(tekneGovde(0.34, 1.5, 0.14, { ...tek, r: 0.025 }).translate(0, 0.0, 0.06), '#1f1d1b'); // gövde
  g.add(tekneGovde(0.31, 1.44, 0.012, { ...tek, r: 0.004 }).translate(0, 0.135, 0.06), '#8a6a46'); // güverte
  yuvarlakKutu(g, 0.2, 0.12, 0.26, 0, 0.147, -0.05, 0.025, '#efe9dc'); // köşk
  yuvarlakKutu(g, 0.21, 0.03, 0.23, 0, 0.215, -0.05, 0.012, '#5b4636');
  g.add(new THREE.CylinderGeometry(0.04, 0.048, 0.3, 10).translate(0, 0.39, -0.05), '#1f1d1b'); // baca
  g.cylinder(0.05, 0.04, 0, 0.5, -0.05, '#b8893e', 10);
  for (const z of [0.35, -0.4]) g.cylinder(0.015, 0.5, 0, 0.14, z, '#5b4636', 6).box(0.22, 0.01, 0.01, 0, 0.5, z, '#5b4636'); // direk, seren
  for (const z of [0.2, -0.25]) yuvarlakKutu(g, 0.16, 0.03, 0.12, 0, 0.147, z, 0.01, '#6d5a3e'); // ambar kapağı
  return g.build();
}
