import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MAC } from '../data/araclar';
import { cornerHeight } from '../sim/terrain';
import type { World } from '../sim/world';
import { KULE, kusak, lamba, panoya } from './stadyum';

/** Maç akşamı ışık gücü 0..1: maçtan önce yavaşça yanar, taraftar dağılınca söner. */
export function macIsigi(w: World): number {
  if (w.day <= 0 || w.day % MAC.gun !== 0) return 0;
  const h = w.hour, { yak, son, gecis } = MAC.isik;
  return Math.max(0, Math.min(1, (h - yak) / gecis, (son - h) / gecis));
}

/** Toplamalı (additive) çizim: siyah görünmez, renk gücü saydamlık yerine geçer. */
function boya(g: THREE.BufferGeometry, renk: string, guc: (x: number, y: number, z: number) => number): THREE.BufferGeometry {
  const n = g.index ? g.toNonIndexed() : g, p = n.getAttribute('position'), c = new THREE.Color(renk), arr = new Float32Array(p.count * 3);
  for (let k = 0; k < p.count; k++) { const f = guc(p.getX(k), p.getY(k), p.getZ(k)); arr[k * 3] = c.r * f; arr[k * 3 + 1] = c.g * f; arr[k * 3 + 2] = c.b * f; }
  n.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  n.deleteAttribute('uv'); n.deleteAttribute('normal');
  return n;
}

/** Lambalar, hâleleri, saha ve tribün aydınlığı; huzme: kulelerden sahaya inen ışık (düşük grafikte yok). */
export function macIsikModel(huzme: boolean): THREE.BufferGeometry {
  const l: THREE.BufferGeometry[] = [];
  l.push(boya(kusak(-0.56, 0.05, 0.02, 0.05), '#c9f2a8', () => 0.22));
  l.push(boya(kusak(0.02, 0.12, 0.46, 0.45), '#fff0cc', () => 0.1));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    for (let k = 0; k < 6; k++) l.push(boya(panoya(lamba(k, 0.04), sx, sz, 0.024), '#fffbe8', () => 1));
    l.push(boya(panoya(new THREE.CircleGeometry(0.34, 18), sx, sz, 0.03), '#ffedb8', (x, y, z) => Math.max(0, 0.42 - 1.25 * Math.hypot(x - sx * KULE.x, y - KULE.y, z - sz * KULE.z))));
    if (!huzme) continue;
    // Koni: tepe lambada, taban sahada; aşağı indikçe söner
    const ust = new THREE.Vector3(sx * KULE.x, KULE.y, sz * KULE.z), alt = new THREE.Vector3(sx * 0.3, 0.06, sz * 0.16), boy = ust.distanceTo(alt);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ust.clone().sub(alt).normalize());
    // İç içe üç koni: kenar keskin bitmez, ortası daha aydınlık
    for (const r of [0.45, 0.72, 1]) {
      const koni = new THREE.CylinderGeometry(0.1 * r, 0.38 * r, boy, 16, 4, true).applyQuaternion(q).translate((ust.x + alt.x) / 2, (ust.y + alt.y) / 2, (ust.z + alt.z) / 2);
      l.push(boya(koni, '#fff3cf', (_x, y) => 0.034 * Math.max(0, Math.min(1, (y - 0.06) / (KULE.y - 0.06))) ** 1.4));
    }
  }
  const g = mergeGeometries(l)!;
  l.forEach((x) => x.dispose());
  return g;
}

/**
 * SORULAR 213: futbol akşamı stadyum ışıkları. Gerçek lamba yok (her yüzeyin boyanmasını pahalılaştırırdı);
 * bütün stadyumlar tek çizim çağrısı, maç yokken sıfır.
 */
export class MacIsikView {
  readonly group = new THREE.Group();
  private mesh: THREE.InstancedMesh | null = null;
  private mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  private anahtar = '';

  constructor(private world: World) { this.group.userData.noAO = true; }

  get sayi(): number { return this.mesh?.visible ? this.mesh.count : 0; }

  /** goster: kapsam görünümü ya da bölgeyi içini gösterme açıkken ışık gizlenir. */
  update(kalite: number, goster: boolean): void {
    const w = this.world, guc = goster ? macIsigi(w) : 0;
    if (guc <= 0) { if (this.mesh) this.mesh.visible = false; return; }
    const v = w.version, a = `${v.buildings}.${v.terrain}.${v.roads}.${kalite > 0}.${Math.floor(w.hour * 4)}.${w.events.karanlik.length}`;
    if (a !== this.anahtar) { this.anahtar = a; this.kur(kalite > 0); }
    if (!this.mesh) return;
    this.mesh.visible = true;
    // Son işlem (yüksek grafik) ışığı doğrusal toplar, doğrudan çizim ekran renginde: aynı güç orada çok parlak kalır
    this.mat.color.setScalar(guc * (kalite >= 2 ? 1.25 : 0.62));
  }

  private kur(huzme: boolean): void {
    this.sil();
    const w = this.world, l = [...w.buildings.values()].filter((b) => b.service === 'stadyum' && w.serviceConnected(b)
      && !w.events.karanlik.some(([x, z, r]) => Math.hypot(b.i + 1.5 - x, b.j + 1.5 - z) < r));
    if (!l.length) return;
    this.mesh = new THREE.InstancedMesh(macIsikModel(huzme), this.mat, l.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), bir = new THREE.Vector3(1, 1, 1), yukari = new THREE.Vector3(0, 1, 0);
    l.forEach((b, k) => {
      let h = -Infinity;
      for (let j = 0; j <= 3; j++) for (let i = 0; i <= 3; i++) h = Math.max(h, cornerHeight(w.terrain, b.i + i, b.j + j));
      this.mesh!.setMatrixAt(k, m.compose(p.set(b.i + 1.5, h, b.j + 1.5), q.setFromAxisAngle(yukari, (b.facing * Math.PI) / 2), bir));
    });
    this.mesh.computeBoundingSphere();
    this.group.add(this.mesh);
  }

  private sil(): void {
    if (!this.mesh) return;
    this.group.remove(this.mesh); this.mesh.geometry.dispose(); this.mesh.dispose(); this.mesh = null;
  }
  dispose(): void { this.sil(); this.mat.dispose(); }
}
