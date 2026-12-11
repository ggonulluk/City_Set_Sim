import * as THREE from 'three';
import { cornerHeight, Tile, tileAt } from '../sim/terrain';
import { surfaceY } from './smoothTerrain';
import type { World } from '../sim/world';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GeoBuilder } from './geo';
import { PIST, TELEFERIK } from '../data/raylar';
import { hash2 } from '../sim/rng';

/** İstasyonun halat çıkış yüksekliği (temelin üstünden). */
const HEAD = 0.85;
/** Halatın araziden en az yüksekliği. */
const CLEAR = 1.1;
/** İki halat arası (gidiş ve dönüş). */
const GAP = 0.14;
/** Kayakçı hızı (kare / saniye). */
const SKI_SPEED = 0.7;

interface Line {
  /** Halat noktaları (istasyon başı, direk tepeleri, istasyon başı). */
  pts: THREE.Vector3[];
  /** Noktalardaki birikmiş uzunluk. */
  acc: number[];
  len: number;
  /** Yatay birim yön (x, z). */
  dx: number;
  dz: number;
}

interface Skier { path: THREE.Vector3[]; s: number; speed: number; color: THREE.Color }

/**
 * Teleferik (istasyonlar, direkler, halat, kabinler) ve kayak merkezlerinin çevresinde kayan kayakçılar.
 * Yalnızca görüntü: kabin ve kayakçı simülasyonda yok.
 */
export class CableView {
  readonly group = new THREE.Group();
  private statics: THREE.Mesh;
  /** Kayak pistleri (Not 35): ezilmiş kar şeridi. */
  private pisteMesh: THREE.Mesh;
  private cabins: THREE.InstancedMesh;
  private skiers: THREE.InstancedMesh;
  private lines: Line[] = [];
  private skierList: Skier[] = [];
  private seen = { r: -1, t: -1, b: -1 };
  private time = 0;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, flatShading: true });
    this.statics = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    this.statics.castShadow = this.statics.receiveShadow = true;
    // Kabin: askı kolu yukarı (halata), gövde aşağıda. Ön yüz +z.
    const cabin = new GeoBuilder()
      .box(0.015, 0.18, 0.015, 0, -0.18, 0, '#55595e')
      .box(0.17, 0.15, 0.2, 0, -0.33, 0, '#e8412c')
      .box(0.175, 0.06, 0.205, 0, -0.27, 0, '#cfe3f2')
      .box(0.19, 0.02, 0.22, 0, -0.19, 0, '#f2f2ee').build();
    this.cabins = new THREE.InstancedMesh(cabin, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true }), 128);
    this.cabins.count = 0;
    this.cabins.castShadow = true;
    this.cabins.frustumCulled = false;
    // Kayakçı: kayaklar, beyaz pantolon, renkli mont (örnek rengi), kask.
    const skier = new GeoBuilder()
      .box(0.03, 0.008, 0.22, -0.025, 0, 0, '#3d3a36').box(0.03, 0.008, 0.22, 0.025, 0, 0, '#3d3a36')
      .box(0.07, 0.07, 0.05, 0, 0.008, 0, '#3d4a5c')
      .box(0.08, 0.08, 0.06, 0, 0.075, 0.01, '#ffffff')
      .box(0.055, 0.05, 0.05, 0, 0.155, 0.015, '#f1c9a5')
      .box(0.06, 0.02, 0.055, 0, 0.2, 0.015, '#ffffff').build();
    this.skiers = new THREE.InstancedMesh(skier, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true }), 64);
    this.skiers.count = 0;
    this.skiers.frustumCulled = false;
    this.pisteMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }));
    this.pisteMesh.receiveShadow = true;
    this.group.add(this.statics, this.pisteMesh, this.cabins, this.skiers);
  }

  update(dt: number): void {
    const v = this.world.version;
    const railsChanged = v.rails !== this.seen.r, terrainChanged = v.terrain !== this.seen.t;
    if (railsChanged || terrainChanged) {
      this.seen.r = v.rails;
      this.seen.t = v.terrain;
      this.rebuild();
    }
    if (v.buildings !== this.seen.b || railsChanged || terrainChanged) {
      this.seen.b = v.buildings;
      this.buildSkiers();
    }
    this.time += dt;
    this.writeCabins();
    this.writeSkiers(dt);
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const g = new GeoBuilder();
    const parts: THREE.BufferGeometry[] = [];
    this.lines = [];
    for (const [a, b] of w.cables) {
      const ai = a % N, aj = Math.floor(a / N), bi = b % N, bj = Math.floor(b / N);
      const ax = ai + 0.5, az = aj + 0.5, bx = bi + 0.5, bz = bj + 0.5;
      const ha = top(t, ai, aj), hb = top(t, bi, bj);
      const yaw = Math.atan2(bx - ax, bz - az);
      parts.push(station(ax, ha, az, yaw, low(t, ai, aj)), station(bx, hb, bz, yaw + Math.PI, low(t, bi, bj)));
      // Direkler: düz halat araziye çok yaklaşıyorsa ya da aralık dolunca
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(len / TELEFERIK.direkAra));
      const pts = [new THREE.Vector3(ax, ha + HEAD, az)];
      for (let k = 1; k < n; k++) {
        const f = k / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f;
        const ground = surfaceY(t, x, z);
        const y = Math.max(ha + HEAD + (hb - ha) * f, ground + CLEAR + 0.4);
        parts.push(tower(x, ground, z, y, yaw));
        pts.push(new THREE.Vector3(x, y, z));
      }
      pts.push(new THREE.Vector3(bx, hb + HEAD, bz));
      const acc = [0];
      for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + pts[k].distanceTo(pts[k - 1]));
      const dx = (bx - ax) / len, dz = (bz - az) / len;
      // Halatlar: iki yanda ince kutular
      for (const side of [-1, 1]) {
        const ox = -dz * GAP * side, oz = dx * GAP * side;
        for (let k = 1; k < pts.length; k++) {
          const p0 = pts[k - 1], p1 = pts[k], L = p0.distanceTo(p1);
          const geo = new THREE.BoxGeometry(0.012, 0.012, L);
          const mid = new THREE.Vector3((p0.x + p1.x) / 2 + ox, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2 + oz);
          geo.lookAt(new THREE.Vector3().subVectors(p1, p0));
          geo.translate(mid.x, mid.y, mid.z);
          g.add(geo, '#3d3a36');
        }
      }
      this.lines.push({ pts, acc, len: acc[acc.length - 1], dx, dz });
    }
    // Kayak pistleri (Not 35): şerit ayrı ağ, bayraklar statiklere
    if (w.pistes.length) {
      const fg = new GeoBuilder();
      const pos: number[] = [], col: number[] = [];
      const snow = new THREE.Color('#dbe8f7'), edge = new THREE.Color('#a9c3e0');
      for (const p of w.pistes) {
        const path = pistePath(w, p);
        const lvl = PIST.seviye[w.pisteLevel(p)].renk;
        ribbon(t, path, 0.66, snow, edge, pos, col);
        // Bayraklar: kenarlarda sırayla sağ-sol, zorluk renginde
        for (let n = 2; n < path.length - 1; n += 6) {
          const a = path[n], b = path[n + 1], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
          const side = (n / 6) % 2 < 1 ? 1 : -1, x = a.x + (-dz / L) * 0.36 * side, z = a.z + (dx / L) * 0.36 * side, y = surfaceY(t, x, z);
          fg.box(0.018, 0.26, 0.018, x, y, z, '#3d3a36').box(0.012, 0.08, 0.1, x, y + 0.17, z + 0.05, lvl);
        }
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      pg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      pg.computeVertexNormals();
      this.pisteMesh.geometry.dispose();
      this.pisteMesh.geometry = pg;
      parts.push(fg.build());
    } else if (this.pisteMesh.geometry.getAttribute('position')) {
      this.pisteMesh.geometry.dispose();
      this.pisteMesh.geometry = new THREE.BufferGeometry();
    }
    this.statics.geometry.dispose();
    if (w.cables.length) parts.push(g.build());
    this.statics.geometry = parts.length ? mergeGeometries(parts)! : new THREE.BufferGeometry();
    parts.forEach((p) => p.dispose());
  }

  /** Kabinler: bir halatta yukarı, öbüründe aşağı; kabin aralığı sabit. */
  private writeCabins(): void {
    let c = 0;
    const max = this.cabins.instanceMatrix.count;
    for (const L of this.lines) {
      const n = Math.max(2, Math.floor(L.len / TELEFERIK.kabinAra));
      for (const side of [-1, 1]) {
        for (let k = 0; k < n && c < max; k++) {
          let s = ((this.time * TELEFERIK.hiz) / L.len + k / n) % 1;
          if (side > 0) s = 1 - s;
          const d = s * L.len;
          let seg = 1;
          while (seg < L.acc.length - 1 && L.acc[seg] < d) seg++;
          const p0 = L.pts[seg - 1], p1 = L.pts[seg];
          const f = (d - L.acc[seg - 1]) / Math.max(1e-6, L.acc[seg] - L.acc[seg - 1]);
          this.p.lerpVectors(p0, p1, f);
          this.p.x += -L.dz * GAP * side;
          this.p.z += L.dx * GAP * side;
          this.q.setFromAxisAngle(this.up, Math.atan2(L.dx, L.dz));
          this.cabins.setMatrixAt(c++, this.m.compose(this.p, this.q, this.s));
        }
      }
    }
    this.cabins.count = c;
    this.cabins.instanceMatrix.needsUpdate = true;
  }

  /**
   * Kayakçılar (Not 35): pist varsa pisti yukarıdan aşağı izler (sonda teleferikle yeniden çıkmış gibi baştan).
   * Pistsiz kayak merkezinde birkaç kişi merkezin yanındaki kısa yamaçta alıştırma yapar (uzağa gitmez).
   */
  private buildSkiers(): void {
    const w = this.world, t = w.terrain;
    this.skierList = [];
    const colors = ['#e8412c', '#2f6fe0', '#f2c230', '#4cc38a', '#e2649b', '#7a5cff'];
    w.pistes.forEach((p, n) => {
      const path = pistePath(w, p);
      if (path.length < 2) return; // çok kısa pist: kayakçı yok (yoksa yol noktası taşar)
      const count = Math.min(5, Math.max(2, Math.round(p.length / 3)));
      for (let k = 0; k < count; k++)
        this.skierList.push({ path, s: hash2(n * 13 + k, 5) * path.length, speed: SKI_SPEED * (0.8 + hash2(k, n + 9) * 0.4), color: new THREE.Color(colors[(n + k) % colors.length]) });
    });
    for (const b of w.buildings.values()) {
      if (b.service !== 'kayak' || w.pistes.some((p) => w.pisteResort(p[0]) === b)) continue;
      const tops: [number, number][] = [];
      for (let j = b.j - 3; j <= b.j + 4; j++) for (let i = b.i - 3; i <= b.i + 4; i++)
        if (w.inBounds(i, j) && tileAt(t, i, j) === Tile.Snow && !w.buildingAt(i, j)) tops.push([i, j]);
      if (!tops.length) continue;
      tops.sort((p, q) => cornerHeight(t, q[0], q[1]) - cornerHeight(t, p[0], p[1]));
      for (let k = 0; k < 3; k++) {
        const [i, j] = tops[Math.floor(hash2(b.id * 7 + k, 11) * Math.min(tops.length, 6))];
        const path = descent(w, i + 0.2 + hash2(k, b.id) * 0.6, j + 0.2 + hash2(b.id, k) * 0.6).slice(0, 10); // en çok 2.5 kare
        if (path.length < 4) continue;
        this.skierList.push({ path, s: hash2(k, 5) * path.length, speed: SKI_SPEED * 0.5, color: new THREE.Color(colors[(b.id + k) % colors.length]) });
      }
    }
  }

  private writeSkiers(dt: number): void {
    let c = 0;
    for (const sk of this.skierList) {
      if (c >= this.skiers.instanceMatrix.count) break;
      // Yol noktaları 0.25 kare aralıklı; sona varınca baştan (teleferikle yeniden çıkmış gibi)
      sk.s = (sk.s + (dt * sk.speed) / 0.25) % (sk.path.length - 1);
      if (!(sk.s >= 0)) sk.s = 0;
      const k = Math.floor(sk.s), f = sk.s - k, a = sk.path[k], b = sk.path[k + 1];
      this.p.lerpVectors(a, b, f);
      // Kıvrıla kıvrıla in: yola dik küçük salınım
      const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
      const wig = Math.sin(sk.s * 0.9) * 0.18;
      this.p.x += (-dz / L) * wig;
      this.p.z += (dx / L) * wig;
      this.p.y = surfaceY(this.world.terrain, this.p.x, this.p.z) + 0.01;
      this.q.setFromAxisAngle(this.up, Math.atan2(dx, dz) + Math.cos(sk.s * 0.9) * 0.5);
      this.skiers.setMatrixAt(c, this.m.compose(this.p, this.q, this.s));
      this.skiers.setColorAt(c, sk.color);
      c++;
    }
    this.skiers.count = c;
    this.skiers.instanceMatrix.needsUpdate = true;
    if (this.skiers.instanceColor) this.skiers.instanceColor.needsUpdate = true;
  }

  dispose(): void {
    for (const m of [this.statics, this.pisteMesh, this.cabins, this.skiers]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}

/** İstasyonun oturduğu yükseklik ve karenin en alçak köşesi. */
function top(t: World['terrain'], i: number, j: number): number {
  const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
  return Math.min(Math.max(...c), (c[0] + c[1] + c[2] + c[3]) / 4 + 0.2); // yamaçta ortalamaya otur
}
function low(t: World['terrain'], i: number, j: number): number {
  return Math.min(cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1));
}

/** İstasyon: taş temel (yamaçta aşağı uzanır), bekleme evi, büyük çark. Ön yüz halata (yaw) bakar. */
function station(x: number, h: number, z: number, yaw: number, lo: number): THREE.BufferGeometry {
  const sg = new GeoBuilder();
  const base = h - lo + 0.3;
  sg.box(0.9, base, 0.9, 0, -base, 0, '#8f8a80');
  sg.box(0.8, 0.5, 0.6, 0, 0, -0.12, '#f2ead8').roof(0.95, 0.3, 0.75, 0, 0.5, -0.12, '#3f7fbf');
  sg.panel(0.5, 0.18, 0, 0.22, 0.181, '#86b7d6', 1).panel(0.16, 0.26, 0.25, 0, 0.181, '#3d3a36');
  // Çark ve taşıyıcı
  sg.box(0.06, HEAD - 0.05, 0.06, -0.3, 0, 0.3, '#8c949c').box(0.06, HEAD - 0.05, 0.06, 0.3, 0, 0.3, '#8c949c');
  sg.add(new THREE.TorusGeometry(GAP + 0.02, 0.02, 5, 18).rotateX(Math.PI / 2).translate(0, HEAD, 0.3), '#e8412c');
  sg.box(0.66, 0.04, 0.08, 0, HEAD - 0.06, 0.3, '#55595e');
  const geo = sg.build();
  return geo.rotateY(yaw).translate(x, h, z);
}

/** Direk: kafes görünümlü ince kule, tepesinde halatları taşıyan kol. */
function tower(x: number, ground: number, z: number, y: number, yaw: number): THREE.BufferGeometry {
  const tg = new GeoBuilder();
  const h = y - ground;
  tg.box(0.12, h, 0.12, 0, 0, 0, '#9aa1a8').box(0.2, 0.08, 0.2, 0, 0, 0, '#8f8a80');
  tg.box(GAP * 2 + 0.12, 0.04, 0.05, 0, h - 0.02, 0, '#55595e');
  const geo = tg.build();
  return geo.rotateY(yaw).translate(x, ground, z);
}

/** Karlı yamaçta en dik inişi izleyen yol (0.25 kare adım). Kar bitince ya da düzlükte durur. */
function descent(w: World, x: number, z: number): THREE.Vector3[] {
  const t = w.terrain, out: THREE.Vector3[] = [];
  const e = 0.3;
  let px = 0, pz = 0;
  for (let n = 0; n < 120; n++) {
    out.push(new THREE.Vector3(x, surfaceY(t, x, z), z));
    let gx = surfaceY(t, x + e, z) - surfaceY(t, x - e, z);
    let gz = surfaceY(t, x, z + e) - surfaceY(t, x, z - e);
    const L = Math.hypot(gx, gz);
    if (L < 0.02) break;
    gx /= L; gz /= L;
    // Biraz önceki yönü koru: zikzak titremesin
    const dx = -gx * 0.7 + px * 0.3, dz = -gz * 0.7 + pz * 0.3, D = Math.hypot(dx, dz) || 1;
    px = dx / D; pz = dz / D;
    x += px * 0.25; z += pz * 0.25;
    const i = Math.floor(x), j = Math.floor(z);
    if (!w.inBounds(i, j) || tileAt(t, i, j) === Tile.Water) break;
    const g = tileAt(t, i, j);
    if (g !== Tile.Snow && g !== Tile.Rock) break;
  }
  return out;
}

/** Pistin yumuşak yolu (Not 35): kare merkezlerinden geçen eğri, 0.25 kare aralıklı noktalar. */
function pistePath(w: World, p: number[]): THREE.Vector3[] {
  const N = w.size;
  const ctrl = p.map((k) => new THREE.Vector3((k % N) + 0.5, 0, Math.floor(k / N) + 0.5));
  if (ctrl.length < 2) return ctrl;
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const pts = curve.getSpacedPoints(Math.max(4, Math.round(curve.getLength() / 0.25)));
  for (const v of pts) v.y = surfaceY(w.terrain, v.x, v.z);
  return pts;
}

/** Yol boyunca araziye oturan şerit (genişlik w); kenarlar biraz koyu. */
function ribbon(t: World['terrain'], path: THREE.Vector3[], wd: number, mid: THREE.Color, edge: THREE.Color, pos: number[], col: number[]): void {
  const side = (n: number): [number, number] => {
    const a = path[Math.max(0, n - 1)], b = path[Math.min(path.length - 1, n + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
    return [-dz / L, dx / L];
  };
  // Her kesitte üç nokta: sol kenar, orta, sağ kenar
  const row = (n: number) => {
    const [nx, nz] = side(n), c = path[n];
    return [-1, 0, 1].map((f) => {
      const x = c.x + nx * f * wd / 2, z = c.z + nz * f * wd / 2;
      return [x, surfaceY(t, x, z) + 0.035, z, f === 0 ? 0 : 1] as const;
    });
  };
  let prev = row(0);
  for (let n = 1; n < path.length; n++) {
    const cur = row(n);
    for (let s = 0; s < 2; s++) {
      const a = prev[s], b = prev[s + 1], c = cur[s], d = cur[s + 1];
      for (const v of [a, b, c, b, d, c]) {
        pos.push(v[0], v[1], v[2]);
        const k = v[3] ? edge : mid;
        col.push(k.r, k.g, k.b);
      }
    }
    prev = cur;
  }
}
