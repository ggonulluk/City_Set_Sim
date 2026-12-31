import * as THREE from 'three';
import { ARSA_YAPI } from '../data/arsa';
import { DIRS, type World } from '../sim/world';
import type { Arsa } from '../sim/arsa';
import { hash2 } from '../sim/rng';
import { deckHeightAt } from '../sim/terrain';
import { GeoBuilder, SurfaceQuads } from './geo';

/** Arsanın yola bakan kenarı (DIRS sırası) ve kapının karesi. */
export function arsaKapi(w: World, a: { i: number; j: number; n: number }): { i: number; j: number; facing: number } {
  const o = Math.floor(a.n / 2), kenar = DIRS.map(([dx, dz]) => [a.i + (dx > 0 ? a.n - 1 : dx < 0 ? 0 : o), a.j + (dz > 0 ? a.n - 1 : dz < 0 ? 0 : o)] as const);
  const yol = (r: number) => DIRS.findIndex(([dx, dz], d) => w.binaYolu(kenar[d][0] + dx * r, kenar[d][1] + dz * r));
  const f = [yol(1), yol(2), yol(3)].find((d) => d >= 0) ?? 0;
  return { i: kenar[f][0], j: kenar[f][1], facing: f };
}

type Kenar = (u0: number, u1: number, d: number, kapida: boolean) => void;
/** Dört kenarı yarım karelik parçalarla gezer: u kenar boyunca (0..n), d kenar yönü; yola bakan karelerin ortası açık kalır. */
function cevre(w: World, a: Arsa, kapi: number, acik: boolean, yap: Kenar): void {
  for (let d = 0; d < 4; d++) for (let t = 0; t < a.n; t++) {
    const [dx, dz] = DIRS[d], x = a.i + (dx > 0 ? a.n - 1 : dx < 0 ? 0 : t), z = a.j + (dz > 0 ? a.n - 1 : dz < 0 ? 0 : t);
    const kapida = d === kapi && t === Math.floor(a.n / 2), bos = kapida || (acik && w.isRoad(x + dx, z + dz));
    if (bos) { yap(t, t + 0.31, d, kapida); yap(t + 0.69, t + 1, d, kapida); } else yap(t, t + 1, d, false);
  }
}

/** Tek arsanın çevre düzeni: şantiye, boş bekleyen yer ya da kurulmuş site, çarşı ve atölyenin çevresi. Binaları buildingView çizer. */
export function arsaGeo(w: World, a: Arsa, g: GeoBuilder): void {
  const y = (x: number, z: number) => deckHeightAt(w.terrain, x, z), kapi = arsaKapi(w, a), P = 0.035;
  /** Kenardaki noktanın dünya yeri (içeriye P kadar). */
  const nokta = (u: number, d: number): [number, number] => { const [dx, dz] = DIRS[d]; return dx ? [a.i + (dx > 0 ? a.n - P : P), a.j + u] : [a.i + u, a.j + (dz > 0 ? a.n - P : P)]; };
  /** Kenar boyunca uzanan eğime uyan kutu; `yon`: enine kalınlık. */
  const duvar = (u0: number, u1: number, d: number, alt: number, boy: number, kal: number, renk: string) => {
    const [x0, z0] = nokta(u0, d), [x1, z1] = nokta(u1, d), y0 = y(x0, z0), y1 = y(x1, z1), L = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    g.add(new THREE.BoxGeometry(L, boy, kal).translate(0, alt + boy / 2, 0).rotateZ(Math.atan2(y1 - y0, Math.hypot(x1 - x0, z1 - z0))).rotateY(DIRS[d][0] ? -Math.PI / 2 : 0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), renk);
  };
  const direk = (u: number, d: number, boy: number, r: number, renk: string, egik = 0) => { const [x, z] = nokta(u, d); g.add(new THREE.BoxGeometry(r, boy, r).translate(0, boy / 2, 0).rotateZ(egik).translate(x, y(x, z), z), renk); };
  const kutu = (x: number, z: number, en: number, boy: number, derin: number, alt: number, renk: string, don = 0) => g.add(new THREE.BoxGeometry(en, boy, derin).rotateY(don).translate(x, y(x, z) + alt + boy / 2, z), renk);
  const r = (k: number) => hash2(a.no, k, 315);
  const ic: [number, number][] = []; // karelerin buluştuğu iç köşeler: binaların arası
  for (let q = 1; q < a.n; q++) for (let p = 1; p < a.n; p++) ic.push([a.i + p, a.j + q]);

  if (!a.kuruldu && a.bekleten) {
    // Boş bekleyen arsa: eğri direkli tel çit, kuru ot öbekleri, moloz ve eski lastik
    cevre(w, a, kapi.facing, false, (u0, u1, d) => { direk(u0 + 0.02, d, 0.26, 0.03, '#7d6a55', (r(u0 * 7 + d) - 0.5) * 0.35); for (const h of [0.1, 0.19]) duvar(u0, u1, d, h, 0.008, 0.008, '#9aa0a4'); });
    for (let k = 0; k < a.n * a.n * 3; k++) {
      const x = a.i + 0.15 + r(k + 20) * (a.n - 0.3), z = a.j + 0.15 + r(k + 90) * (a.n - 0.3), s = 0.5 + r(k + 160);
      for (const q of [-1, 0, 1]) g.add(new THREE.ConeGeometry(0.022 * s, 0.17 * s, 3).translate(0, 0.085 * s, 0).rotateZ(q * 0.35).translate(x + q * 0.025, y(x, z), z), k % 3 ? '#a59a55' : '#7f8f4a');
    }
    const mx = a.i + a.n * 0.68, mz = a.j + a.n * 0.3;
    for (let k = 0; k < 7; k++) kutu(mx + (r(k) - 0.5) * 0.45, mz + (r(k + 9) - 0.5) * 0.35, 0.07 + r(k + 3) * 0.08, 0.05 + r(k + 5) * 0.05, 0.08, 0, ['#a9a39a', '#b5735a', '#8f8a83'][k % 3], r(k + 7) * 3);
    const lx = a.i + a.n * 0.28, lz = a.j + a.n * 0.62;
    for (const k of [0, 1]) g.add(new THREE.TorusGeometry(0.07, 0.028, 5, 10).rotateX(Math.PI / 2).translate(lx + k * 0.03, y(lx, lz) + 0.03 + k * 0.055, lz), '#33363a');
    return;
  }
  if (!a.kuruldu) {
    // Şantiye: tahta perde, temel, filiz demirler, toprak yığını ve vinç
    cevre(w, a, kapi.facing, false, (u0, u1, d) => { const n = u1 - u0 > 0.9 ? 4 : 1; for (let k = 0; k < n; k++) duvar(u0 + ((u1 - u0) * k) / n, u0 + ((u1 - u0) * (k + 1)) / n, d, 0, 0.24, 0.018, (k + Math.floor(u0) * 4) % 2 ? '#f1f4f6' : '#3f7fb8'); });
    for (let q = 0; q < a.n; q++) for (let p = 0; p < a.n; p++) {
      const x = a.i + p + 0.5, z = a.j + q + 0.5;
      if (p === 0 && q === 0) { g.add(new THREE.ConeGeometry(0.3, 0.26, 7).translate(x, y(x, z) + 0.13, z), '#96704a'); continue; }
      kutu(x, z, 0.7, 0.1, 0.66, -0.02, '#b9bcbd');
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kutu(x + sx * 0.27, z + sz * 0.25, 0.045, 0.2 + ((p + q) % 2) * 0.16, 0.045, 0.08, '#a3a7a9');
    }
    const vx = a.i + a.n - 0.95, vz = kapi.facing === 2 ? a.j + a.n - 0.98 : a.j + 0.98, vy = y(vx, vz), B = 1.75;
    g.box(0.3, 0.06, 0.3, vx, vy, vz, '#8f9497').box(0.075, B, 0.075, vx, vy, vz, '#f0b429').box(0.12, 0.13, 0.12, vx, vy + B, vz, '#f7f3e8');
    g.box(1.35, 0.05, 0.05, vx - 0.42, vy + B + 0.13, vz, '#f0b429').box(0.16, 0.13, 0.12, vx + 0.24, vy + B + 0.02, vz, '#6f767b').box(0.012, 0.75, 0.012, vx - 0.85, vy + B - 0.62, vz, '#40464a').box(0.2, 0.05, 0.12, vx - 0.85, vy + B - 0.67, vz, '#b5735a');
    return;
  }
  const kapiYer = (u: number) => nokta(Math.floor(a.n / 2) + u, kapi.facing);
  /** Girişteki iki direk ve üstündeki kiriş. */
  const giris = (boy: number, renk: string, kiris: string) => {
    const [x0, z0] = kapiYer(0.31), [x1, z1] = kapiYer(0.69), yy = Math.max(y(x0, z0), y(x1, z1)), yatay = !DIRS[kapi.facing][0];
    for (const [x, z] of [[x0, z0], [x1, z1]]) g.box(0.06, boy, 0.06, x, yy, z, renk);
    g.box(yatay ? 0.5 : 0.05, 0.07, yatay ? 0.05 : 0.5, (x0 + x1) / 2, yy + boy, (z0 + z1) / 2, kiris);
  };
  if (a.bolge === 1) {
    // Site: taş duvar üstünde çit bitkisi, kemerli giriş, binaların arasında servi ve lamba
    cevre(w, a, kapi.facing, true, (u0, u1, d) => { duvar(u0, u1, d, 0, 0.07, 0.05, '#d9cfbb'); duvar(u0 + 0.02, u1 - 0.02, d, 0.07, 0.07, 0.045, '#5d8f45'); });
    giris(0.34, '#e9e0cc', '#4a7a9b');
    ic.forEach(([x, z], k) => (k % 2 ? g.cylinder(0.012, 0.42, x, y(x, z), z, '#4a5056', 5).box(0.05, 0.04, 0.05, x, y(x, z) + 0.42, z, '#ffe9ae') : g.add(new THREE.ConeGeometry(0.075, 0.5, 6).translate(x, y(x, z) + 0.29, z), '#3f7a45').cylinder(0.018, 0.06, x, y(x, z), z, '#6b4a33', 5)));
  } else if (a.bolge === 2) {
    // Çarşı: duvarsız; girişte renkli kiriş, kenarda çiçeklikler, binaların arasında bank ve ağaç
    giris(0.46, '#c9553d', '#f2c14e');
    cevre(w, a, kapi.facing, true, (u0, u1, d, kapida) => { if (kapida) return; const [x, z] = nokta((u0 + u1) / 2, d), c = ['#d9534f', '#f2c14e', '#b86fc6'][Math.floor(u0 + d) % 3]; kutu(x, z, 0.15, 0.06, 0.07, 0, '#b08a63', DIRS[d][0] ? Math.PI / 2 : 0); for (const q of [-0.04, 0, 0.04]) kutu(x + (DIRS[d][0] ? 0 : q), z + (DIRS[d][0] ? q : 0), 0.03, 0.035, 0.03, 0.06, c); });
    ic.forEach(([x, z]) => g.cylinder(0.018, 0.2, x, y(x, z), z, '#6b4a33', 5).add(new THREE.IcosahedronGeometry(0.11, 0).translate(x, y(x, z) + 0.27, z), '#5a9a48'));
  } else {
    // Atölye: tel örgü çit, girişte bariyer, binaların arasında palet ve varil
    cevre(w, a, kapi.facing, true, (u0, u1, d) => { direk(u0 + 0.02, d, 0.22, 0.022, '#6f767b'); direk(u1 - 0.02, d, 0.22, 0.022, '#6f767b'); for (const h of [0.06, 0.13, 0.2]) duvar(u0, u1, d, h, 0.008, 0.008, '#9aa0a4'); });
    const [x0, z0] = kapiYer(0.31), [x1, z1] = kapiYer(0.69), yatay = !DIRS[kapi.facing][0];
    kutu(x0, z0, 0.06, 0.13, 0.06, 0, '#f0b429');
    for (let k = 0; k < 4; k++) kutu(x0 + ((x1 - x0) * (k + 0.5)) / 4, z0 + ((z1 - z0) * (k + 0.5)) / 4, yatay ? 0.095 : 0.02, 0.025, yatay ? 0.02 : 0.095, 0.16, k % 2 ? '#f4f6f7' : '#d9413a');
    ic.forEach(([x, z], k) => { if (k % 2) for (const q of [-0.05, 0.05]) g.cylinder(0.04, 0.12, x + q, y(x, z), z, q > 0 ? '#3f7fb8' : '#c9553d', 7); else { kutu(x, z, 0.16, 0.02, 0.16, 0, '#a9814f'); kutu(x, z, 0.12, 0.1, 0.12, 0.02, '#c69a62'); } });
  }
}

/** Satılan arsaların çevresi (SORULAR 315, 3. adım): bütün arsalar iki ağ (zemin ve nesneler). Arsa, yol ya da arazi değişince yeniden kurulur. */
export class ArsaYapiView {
  readonly group = new THREE.Group();
  /** Gölge haritası bununla yenilenir. */
  surum = '';
  private nesne: THREE.Mesh;
  private zemin: THREE.Mesh;
  constructor(private readonly world: World) {
    this.nesne = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }));
    this.nesne.castShadow = this.nesne.receiveShadow = true;
    this.zemin = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    this.zemin.receiveShadow = true; this.zemin.renderOrder = 1;
    this.group.add(this.zemin, this.nesne);
    this.group.visible = false;
  }
  get ucgen(): number { return this.group.visible ? this.nesne.geometry.getAttribute('position').count / 3 : 0; }
  update(): void {
    const w = this.world, L = ARSA_YAPI.acik ? w.arsalar : [];
    this.group.visible = L.length > 0;
    if (!L.length) { this.surum = ''; return; }
    const key = `${L.map((a) => `${a.no}${a.kuruldu ? 'k' : ''}`)}|${w.version.terrain}|${w.version.roads}`;
    if (key === this.surum) return;
    this.surum = key;
    const g = new GeoBuilder(), q = new SurfaceQuads((x, z) => deckHeightAt(w.terrain, x, z));
    for (const a of L) {
      arsaGeo(w, a, g);
      const c = new THREE.Color(ARSA_YAPI.zemin[a.kuruldu ? a.bolge : a.bekleten ? 0 : 4]);
      for (let y = 0; y < a.n; y++) for (let x = 0; x < a.n; x++) q.quad(a.i + x, a.j + y, a.i + x + 1, a.j + y + 1, 0.02, c, 2);
    }
    this.nesne.geometry.dispose(); this.nesne.geometry = g.build();
    const z = q.toGeometry();
    if (!z.getAttribute('normal')) z.computeVertexNormals();
    this.zemin.geometry.dispose(); this.zemin.geometry = z;
  }
  dispose(): void { for (const m of [this.nesne, this.zemin]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
