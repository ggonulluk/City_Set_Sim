import { disTabelalar, disYon } from '../sim/disTabela';
import * as THREE from 'three';
import { deckHeightAt } from '../sim/terrain';
import { Junction, isikli, type World } from '../sim/world';
import { KATLI } from '../data/yollar';
import { GeoBuilder } from './geo';
import { rampaAna } from '../sim/rampa';

const GREEN = new THREE.Color('#3dff6a');
const RED = new THREE.Color('#ff3b2f');
const AMBER = new THREE.Color('#ffb020');

/**
 * Kavşak süsleri: trafik ışıkları (direk + renkli lamba) ve göbek adası.
 * Lambalar her karede simülasyonun ışık evresine göre boyanır.
 */
export class JunctionView {
  readonly group = new THREE.Group();
  private static: THREE.Mesh;
  private lamps: THREE.InstancedMesh;
  private lampAxis: number[] = [];
  private lampTile: number[] = [];
  private seen = { j: -1, r: -1, t: -1 };
  private staticMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, flatShading: true });

  constructor(private world: World) {
    this.static = new THREE.Mesh(new THREE.BufferGeometry(), this.staticMat);
    this.static.castShadow = true;
    this.static.receiveShadow = true;
    this.lamps = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.06, 0.08), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 512);
    this.lamps.count = 0;
    this.lamps.frustumCulled = false;
    this.group.add(this.static, this.lamps);
  }

  update(): void {
    const v = this.world.version;
    const rk = v.roads + v.rails * 1e6;
    if (v.junctions !== this.seen.j || rk !== this.seen.r || v.terrain !== this.seen.t) {
      this.seen = { j: v.junctions, r: rk, t: v.terrain };
      this.rebuild();
    }
    // Lamba renkleri
    const tr = this.world.traffic;
    for (let k = 0; k < this.lamps.count; k++) {
      const a = tr.lightAxis(this.lampTile[k]);
      this.lamps.setColorAt(k, a === -1 ? AMBER : a === this.lampAxis[k] ? GREEN : RED);
    }
    if (this.lamps.instanceColor) this.lamps.instanceColor.needsUpdate = true;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size;
    const g = new GeoBuilder();
    let parts = 0;
    const m = new THREE.Matrix4();
    let lamp = 0;
    this.lampAxis = [];
    this.lampTile = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = w.idx(i, j);
        if (w.viaduct[k]) { viaduct(g, w, i, j); parts++; continue; }
        if (w.junctions[k] === Junction.Katli) {
          const axis = w.overAxis(i, j);
          if (axis >= 0) { bridge(g, w, i, j, axis); parts++; }
          continue;
        }
        if (!w.isJunction(i, j)) continue;
        const type = w.junctions[k];
        const cx = i + 0.5, cz = j + 0.5;
        const y = deckHeightAt(t, cx, cz);
        if (type === Junction.Roundabout) {
          g.cylinder(0.14, 0.05, cx, y + 0.02, cz, '#e2ded4', 16);
          g.cylinder(0.12, 0.06, cx, y + 0.03, cz, '#6fbf4f', 16);
          g.add(new THREE.IcosahedronGeometry(0.06, 0).translate(cx, y + 0.14, cz), '#4f9a3c');
          g.cylinder(0.012, 0.06, cx, y + 0.07, cz, '#7a5534', 5);
          parts++;
        } else if (type === Junction.Rampa) {
          // Not 90b: yan yolun girişinde beyaz yol ver dişleri (ucu gelen araca dönük)
          const ana = rampaAna(N, w.roads, k, w.tekYon);
          for (const s of [-1, 1]) {
            const ii = ana === 0 ? i + s : i, jj = ana === 1 ? j + s : j;
            if (!w.isRoad(ii, jj) || !w.stepOk(w.idx(ii, jj), 1 - ana, k)) continue; // yalnızca kavşağa giren kol
            const ry = ana === 0 ? (s > 0 ? 0 : Math.PI) : (s > 0 ? -Math.PI / 2 : Math.PI / 2);
            for (const o of [-0.27, -0.09, 0.09, 0.27]) {
              const px = ana === 0 ? cx + s * 0.4 : cx + o, pz = ana === 0 ? cz + o : cz + s * 0.4;
              const tri = new THREE.CircleGeometry(0.07, 3).rotateX(-Math.PI / 2).rotateY(ry).translate(px, deckHeightAt(t, px, pz) + 0.048, pz);
              g.add(tri, '#f4f4f0');
            }
            parts++;
          }
        } else if (isikli(type)) {
          // Köşelerde direk: iki köşe kuzey-güney trafiğine (eksen 0), iki köşe doğu-batı trafiğine (eksen 1) bakar
          const corners: [number, number, number][] = [[0.1, 0.1, 0], [0.9, 0.9, 0], [0.9, 0.1, 1], [0.1, 0.9, 1]];
          for (const [ox, oz, axis] of corners) {
            const px = i + ox, pz = j + oz, py = deckHeightAt(t, px, pz);
            const old = w.cag === '1900'; // 1900: yeşil dökme demir direk, pirinç kasa
            g.cylinder(old ? 0.018 : 0.012, 0.32, px, py + 0.05, pz, old ? '#2f4a3a' : '#3a3f45', old ? 8 : 5);
            g.box(0.07, 0.08, 0.07, px, py + 0.37, pz, old ? '#8a6a3a' : '#2a2d31');
            if (type === Junction.Akilli && axis === 0) g.box(0.04, 0.12, 0.04, px, py + 0.5, pz, '#dfe6ec').box(0.13, 0.07, 0.09, px, py + 0.6, pz, '#f4f7fa').box(0.05, 0.05, 0.1, px, py + 0.61, pz, '#2f7fd0'); // sayan kamera
            if (lamp < this.lamps.instanceMatrix.count) {
              this.lamps.setMatrixAt(lamp, m.makeTranslation(px, py + 0.48, pz));
              this.lampAxis.push(axis);
              this.lampTile.push(k);
              lamp++;
            }
            parts++;
          }
        }
      }
    }
    // Tünel ağızları: tünel karesinin yüzey yoluna bakan kenarında kemer
    for (let k = 0; k < N * N; k++) {
      if (!w.tunnels[k]) continue;
      const i = k % N, j = Math.floor(k / N);
      for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        if (!w.surfaceRoad(i + di, j + dj)) continue;
        portal(g, w, i, j, di, dj);
        parts++;
      }
    }
    // Şehir dışı bağlantısı: harita kenarındaki yolda yeşil yön tabelası
    if (w.traffic.connected) for (const k of disTabelalar(w.traffic.edges, N)) {
      const i = k % N, j = Math.floor(k / N);
      const out = disYon(k, N);
      // Tabela yolun sağında, şehre girene dönük
      const sx = i + 0.5 - out[1] * 0.45, sz = j + 0.5 + out[0] * 0.45;
      const py = deckHeightAt(t, sx, sz);
      g.cylinder(0.015, 0.36, sx, py, sz, '#6b7178', 5);
      const board = new THREE.BoxGeometry(0.26, 0.13, 0.02).rotateY(Math.atan2(out[0], out[1])).translate(sx, py + 0.4, sz);
      g.add(board, '#1f8a4c');
      parts++;
    }
    this.static.geometry.dispose();
    this.static.geometry = parts ? g.build() : new THREE.BufferGeometry();
    this.lamps.count = lamp;
    this.lamps.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.static.geometry.dispose();
    this.staticMat.dispose();
    this.lamps.geometry.dispose();
    (this.lamps.material as THREE.Material).dispose();
    this.lamps.dispose();
  }
}

/** İki nokta arasında eğik kutu (köprü tablası, rampa, korkuluk). off: yana kaydırma. */
function slab(g: GeoBuilder, a: THREE.Vector3, b: THREE.Vector3, w: number, th: number, color: string, off = 0, lift = 0): void {
  const d = new THREE.Vector3().subVectors(b, a);
  const L = d.length();
  const side = new THREE.Vector3(-d.z, 0, d.x).normalize().multiplyScalar(off);
  const geo = new THREE.BoxGeometry(w, th, L);
  geo.lookAt(d);
  geo.translate((a.x + b.x) / 2 + side.x, (a.y + b.y) / 2 + lift - th / 2, (a.z + b.z) / 2 + side.z);
  g.add(geo, color);
}

/** Katlı kavşak: üst eksende köprü tablası, iki yanda rampa, korkuluklar ve ayaklar. */
function bridge(g: GeoBuilder, w: World, i: number, j: number, axis: number): void {
  const t = w.terrain, H = KATLI.yukseklik;
  const [di, dj] = axis === 0 ? [0, 1] : [1, 0];
  const cx = i + 0.5, cz = j + 0.5, y0 = deckHeightAt(t, cx, cz) + H;
  const at = (s: number, y: number) => new THREE.Vector3(cx + di * s, y, cz + dj * s);
  const ground = (s: number) => deckHeightAt(t, cx + di * s, cz + dj * s) + 0.02;
  const pts = [at(-1.5, ground(-1.45)), at(-0.5, y0), at(0.5, y0), at(1.5, ground(1.45))];
  for (let n = 1; n < pts.length; n++) {
    slab(g, pts[n - 1], pts[n], 0.8, 0.07, '#4a4f56', 0, 0.03); // asfalt
    slab(g, pts[n - 1], pts[n], 0.02, 0.012, '#f2d64a', 0, 0.042); // orta çizgi
    for (const side of [-0.42, 0.42]) slab(g, pts[n - 1], pts[n], 0.04, 0.08, '#d8d4cc', side, 0.1); // korkuluk
  }
  // Tabla altı ve ayaklar (alttan geçen yolun iki yanında)
  slab(g, pts[1], pts[2], 0.86, 0.1, '#b9b4aa', 0, -0.04);
  for (const s of [-0.45, 0.45]) for (const o of [-0.38, 0.38]) {
    const x = cx + di * s - dj * o, z = cz + dj * s + di * o, base = deckHeightAt(t, x, z);
    g.cylinder(0.035, y0 - base - 0.1, x, base, z, '#9aa1a8', 6);
  }
}

/**
 * Üst geçidin bir karesi (Not 38): kare boyu tabla, korkuluk, ayak (altından yol geçmiyorsa);
 * geçidin ucundaysa yandaki yol karesine rampa.
 */
function viaduct(g: GeoBuilder, w: World, i: number, j: number): void {
  const t = w.terrain, H = KATLI.yukseklik, axis = w.viaAxis(w.idx(i, j));
  const [di, dj] = axis === 0 ? [0, 1] : [1, 0];
  const cx = i + 0.5, cz = j + 0.5;
  const at = (s: number) => { const x = cx + di * s, z = cz + dj * s; return new THREE.Vector3(x, deckHeightAt(t, x, z) + H, z); };
  const road = (a: THREE.Vector3, b: THREE.Vector3) => {
    slab(g, a, b, 0.8, 0.07, '#4a4f56', 0, 0.03); // asfalt
    slab(g, a, b, 0.02, 0.012, '#f2d64a', 0, 0.042); // orta çizgi
    for (const side of [-0.42, 0.42]) slab(g, a, b, 0.04, 0.08, '#d8d4cc', side, 0.1); // korkuluk
  };
  const a = at(-0.5), m = at(0), b = at(0.5);
  road(a, m); road(m, b);
  slab(g, a, b, 0.86, 0.1, '#b9b4aa', 0, -0.04); // tabla altı
  if (!(w.viaduct[w.idx(i, j)] & 4)) {
    // Ayaklar karenin ortasında, iki yanda (altı boş: su, çayır)
    for (const o of [-0.3, 0.3]) {
      const x = cx - dj * o, z = cz + di * o, base = Math.max(t.waterLevel - 0.05, deckHeightAt(t, x, z) - 0.05);
      g.cylinder(0.04, m.y - base - 0.1, x, base, z, '#9aa1a8', 6);
    }
  }
  // Uçta rampa: yandaki yol karesinin dış kenarından (yerde) geçidin kenarına (H)
  for (const s of [-1, 1]) {
    const ni = i + di * s, nj = j + dj * s;
    if (!w.inBounds(ni, nj) || w.viaAxis(w.idx(ni, nj)) === axis) continue;
    const ex = cx + di * s * 1.5, ez = cz + dj * s * 1.5;
    const low = new THREE.Vector3(ex, deckHeightAt(t, ex - di * s * 0.05, ez - dj * s * 0.05) + 0.02, ez);
    if (s < 0) road(low, a); else road(b, low);
  }
}

/** Tünel ağzı: (i, j) tünel karesinin (di, dj) yönündeki kenarında taş kemer ve karanlık giriş. */
function portal(g: GeoBuilder, w: World, i: number, j: number, di: number, dj: number): void {
  const t = w.terrain;
  const ex = i + 0.5 + di * 0.5, ez = j + 0.5 + dj * 0.5; // kenar ortası
  const y = deckHeightAt(t, ex + di * 0.05, ez + dj * 0.05);
  const yaw = Math.atan2(di, dj);
  const pg = new GeoBuilder();
  // Arka duvar (dağa gömülü), iki yan ayak, üst kemer, karanlık ağız
  pg.box(1.1, 0.75, 0.5, 0, -0.3, -0.27, '#8f8a80');
  pg.box(0.14, 0.5, 0.12, -0.42, 0, 0.02, '#b9b4aa').box(0.14, 0.5, 0.12, 0.42, 0, 0.02, '#b9b4aa');
  pg.add(new THREE.CylinderGeometry(0.49, 0.49, 0.12, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.5, 0.02), '#b9b4aa');
  pg.add(new THREE.CylinderGeometry(0.36, 0.36, 0.13, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0.5, 0.03), '#1d1f22');
  pg.box(0.72, 0.5, 0.02, 0, 0, 0.09, '#1d1f22');
  pg.box(0.36, 0.08, 0.02, 0, 0.68, 0.09, '#f2c230'); // tabela
  const geo = pg.build();
  g.addBuilt(geo.rotateY(yaw).translate(ex, y, ez));
}
