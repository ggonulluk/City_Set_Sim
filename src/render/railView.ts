import { SEFER } from '../data/sefer';
import { GAR, GAR_TUR } from '../data/gar';
import * as THREE from 'three';
import { deckHeightAt, heightAt, Tile, tileAt } from '../sim/terrain';
import { DIRS, type World } from '../sim/world';
import { GeoBuilder, SurfaceQuads } from './geo';
import { cornerArc, softCorner } from './cityView';
import { RAY, RAYLAR, Ray } from '../data/raylar';

const COL = {
  ballast: new THREE.Color('#9a9187'),
  sleeper: new THREE.Color('#6e5a46'),
  rail: new THREE.Color('#c9ccd1'),
  tramRail: new THREE.Color('#9da3aa'),
  metro: new THREE.Color('#7a5cff'),
  metroStop: new THREE.Color('#2f6fe0'),
};

/** Metro girişindeki M tabelası: direk boyu ve küpün kenarı (kare). */
const METRO_TABELA = { direk: 0.44, boy: 0.26 };

/** Ortası sıfırda, +z'ye bakan düz M harfi (kenarı boy). */
function harfM(boy: number): THREE.BufferGeometry {
  const n: [number, number][] = [[-0.5, -0.5], [-0.5, 0.5], [-0.27, 0.5], [0, 0.06], [0.27, 0.5], [0.5, 0.5], [0.5, -0.5], [0.27, -0.5], [0.27, 0.12], [0, -0.32], [-0.27, 0.12], [-0.27, -0.5]];
  return new THREE.ShapeGeometry(new THREE.Shape(n.map(([x, y]) => new THREE.Vector2(x * boy, y * boy))));
}

/** Kare merkezinden d yönüne giden şerit (cityView'deki yol çizgileriyle aynı mantık). */
function arm(q: SurfaceQuads, i: number, j: number, di: number, dj: number, a: number, b: number, off: number, hw: number, lift: number, c: THREE.Color): void {
  const cx = i + 0.5, cz = j + 0.5, px = -dj * off, pz = di * off;
  const x0 = cx + px + di * a, x1 = cx + px + di * b, z0 = cz + pz + dj * a, z1 = cz + pz + dj * b;
  q.quad(Math.min(x0, x1) - (di ? 0 : hw), Math.min(z0, z1) - (dj ? 0 : hw), Math.max(x0, x1) + (di ? 0 : hw), Math.max(z0, z1) + (dj ? 0 : hw), lift, c);
}

/** Dönen rayın yayı: merkez, başlangıç açısı, tarama ve uzunluk (m: iki dik kol, R: yarıçap). */
function rayYayi(i: number, j: number, m: number, R: number): { cx: number; cz: number; a0: number; sweep: number; boy: number } {
  const c = cornerArc(i, j, softCorner(m)!); // merkezi yarım kareye göre: köşeden aynı yönde R'ye taşınır
  return { ...c, cx: i + 0.5 + (c.cx - i - 0.5) * 2 * R, cz: j + 0.5 + (c.cz - j - 0.5) * 2 * R, boy: Math.abs(c.sweep) * R };
}

/**
 * Raylar, istasyonlar, hemzemin geçit bariyerleri ve trenler.
 * Raylar ve istasyonlar ray/yol/arazi değişince yeniden kurulur; trenler ve bariyerler her karede.
 * Metro yer altındadır: hatları ve trenleri yalnızca Ray aracı seçiliyken (yer altı görünümü) görünür.
 */
export class RailView {
  readonly group = new THREE.Group();
  private tracks: THREE.Mesh;
  private statics: THREE.Mesh;
  private under: THREE.Mesh;
  private arms: THREE.InstancedMesh;
  private cars: Record<'loco' | 'wagon' | 'tram' | 'metro', THREE.InstancedMesh>;
  /** Bariyer: [yol karesi, direk x, z, kolun yönü (rad)]; açı yumuşatılır. */
  private barriers: { k: number; x: number; z: number; yaw: number; a: number }[] = [];
  private seen = { r: -1, roads: -1, t: -1, gar: '' };
  private m = new THREE.Matrix4();
  private m2 = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private up = new THREE.Vector3(0, 1, 0);

  constructor(private world: World) {
    const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true });
    this.tracks = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    this.tracks.receiveShadow = true;
    this.statics = new THREE.Mesh(new THREE.BufferGeometry(), mat());
    this.statics.castShadow = true;
    this.statics.receiveShadow = true;
    this.under = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    this.under.renderOrder = 4;
    this.under.visible = false;
    this.arms = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.025, 0.025).translate(0.21, 0, 0), new THREE.MeshStandardMaterial({ color: '#e8412c', roughness: 0.6 }), 256);
    this.arms.count = 0;
    this.arms.frustumCulled = false;

    let old = false;
    // Vagonlar +z yönüne bakar (araçlarla aynı); boy ≈ RAY.vagonBoy
    const L = RAY.vagonBoy - 0.04;
    const wheels = (g: GeoBuilder) => g.box(0.16, 0.03, L * 0.8, 0, 0, 0, '#2b2b2b');
    let loco = wheels(new GeoBuilder())
      .box(0.19, 0.15, L, 0, 0.03, 0, '#e8412c').box(0.195, 0.03, L, 0, 0.1, 0, '#ffffff')
      .panel(0.15, 0.05, 0, 0.12, L / 2 + 0.001, '#cfe3f2').box(0.17, 0.02, L * 0.9, 0, 0.18, 0, '#9a2a1e').build();
    let wagon = wheels(new GeoBuilder())
      .box(0.19, 0.15, L, 0, 0.03, 0, '#3f8f5a').box(0.195, 0.035, L * 0.92, 0, 0.11, 0, '#f2ead2').box(0.17, 0.02, L * 0.95, 0, 0.18, 0, '#2c6a42').build();
    let tram = new GeoBuilder().box(0.17, 0.02, L * 0.8, 0, 0, 0, '#2b2b2b')
      .box(0.18, 0.15, L, 0, 0.02, 0, '#f5c518').box(0.185, 0.045, L * 0.94, 0, 0.1, 0, '#cfe3f2').box(0.12, 0.02, 0.1, 0, 0.17, 0, '#555555').build();
    let metro = new GeoBuilder().box(0.18, 0.15, L, 0, 0.02, 0, '#d9dde3').box(0.185, 0.03, L, 0, 0.06, 0, '#2f6fe0').box(0.185, 0.04, L * 0.94, 0, 0.11, 0, '#cfe3f2').build();
    // 1900 (Not 2, 40): buharlı lokomotif, ahşap vagon, açık tramvay, koyu kırmızı metro
    if (world.cag === '1900') {
      old = true;
      loco = new GeoBuilder().box(0.15, 0.04, L, 0, 0, 0, '#2b2b2b')
        .add(new THREE.CylinderGeometry(0.065, 0.065, L * 0.62, 12).rotateX(Math.PI / 2).translate(0, 0.11, L * 0.17), '#1f1f22')
        .box(0.17, 0.15, L * 0.34, 0, 0.04, -L * 0.32, '#1f1f22').box(0.18, 0.02, L * 0.38, 0, 0.19, -L * 0.32, '#6b2a22')
        .panel(0.1, 0.05, 0, 0.12, -L * 0.15 + 0.001, '#e0b866')
        .cylinder(0.025, 0.09, 0, 0.16, L * 0.4, '#1f1f22', 8).cylinder(0.035, 0.02, 0, 0.25, L * 0.4, '#1f1f22', 8)
        .cylinder(0.03, 0.04, 0, 0.17, L * 0.12, '#c9a43a', 8)
        .box(0.19, 0.03, 0.02, 0, 0.02, L / 2, '#c0302a').build();
      wagon = wheels(new GeoBuilder())
        .box(0.18, 0.14, L, 0, 0.03, 0, '#7a4f2e').box(0.185, 0.04, L * 0.9, 0, 0.1, 0, '#e8d8a8')
        .box(0.19, 0.02, L * 1.02, 0, 0.17, 0, '#3d3a36').build();
      tram = new GeoBuilder().box(0.15, 0.02, L * 0.8, 0, 0, 0, '#2b2b2b')
        .box(0.16, 0.06, L * 0.9, 0, 0.02, 0, '#8a2a22').box(0.165, 0.02, L * 0.9, 0, 0.08, 0, '#e8d8a8')
        .box(0.17, 0.02, L * 0.95, 0, 0.17, 0, '#e8d8a8')
        .box(0.012, 0.09, 0.012, 0.075, 0.08, L * 0.4, '#8a2a22').box(0.012, 0.09, 0.012, -0.075, 0.08, L * 0.4, '#8a2a22')
        .box(0.012, 0.09, 0.012, 0.075, 0.08, -L * 0.4, '#8a2a22').box(0.012, 0.09, 0.012, -0.075, 0.08, -L * 0.4, '#8a2a22')
        .add(new THREE.BoxGeometry(0.01, 0.01, 0.2).rotateX(0.5).translate(0, 0.23, -0.05), '#3d3a36').build();
      metro = new GeoBuilder().box(0.18, 0.15, L, 0, 0.02, 0, '#7a2a24').box(0.185, 0.04, L * 0.94, 0, 0.11, 0, '#e0b866').build();
    }
    const inst = (g: THREE.BufferGeometry, n: number, opacity = 1) => {
      const mm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, flatShading: true, transparent: opacity < 1, opacity });
      const im = new THREE.InstancedMesh(g, mm, n);
      im.count = 0;
      im.frustumCulled = false;
      return im;
    };
    this.old = old;
    this.cars = { loco: inst(loco, 64), wagon: inst(wagon, 64), tram: inst(tram, 64), metro: inst(metro, 64, 0.7) };
    this.group.add(this.tracks, this.statics, this.under, this.arms, ...Object.values(this.cars));
  }

  private old = false;

  /** Yer altı görünümü (Ray aracı): metro hatları ve trenleri. */
  setUnderground(on: boolean): void {
    this.under.visible = on;
  }

  update(alpha: number): void {
    const v = this.world.version;
    if (v.rails !== this.seen.r || v.roads !== this.seen.roads || v.terrain !== this.seen.t || this.garIz() !== this.seen.gar) {
      this.seen = { r: v.rails, roads: v.roads, t: v.terrain, gar: this.garIz() };
      this.rebuild();
    }
    this.updateBarriers();
    this.updateTrains(alpha);
  }

  private garB = -1;
  private garS = '';
  /** Garların yeri: değişince istasyonun sundurması yeniden çizilir. */
  private garIz(): string {
    const w = this.world;
    if (GAR.acik && this.garB !== w.version.buildings) {
      this.garB = w.version.buildings;
      this.garS = [...w.buildings.values()].filter((b) => b.service && GAR_TUR[b.service]).map((b) => `${b.i}.${b.j}.${b.facing}`).join();
    }
    return this.garS;
  }

  private rebuild(): void {
    const w = this.world, t = w.terrain, N = w.size, net = w.railNet;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const u = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const g = new GeoBuilder();
    let parts = 0;
    this.barriers = [];
    this.garli = new Set(GAR.acik ? [...w.buildings.values()].filter((b) => b.service && GAR_TUR[b.service]).map((b) => w.garDurak(b)) : []);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = w.idx(i, j), r = w.rails[k];
      if (w.metro[k]) {
        // Metro: yer altı görünümünde mor kesikli hat
        const mm = net.mask(k, Ray.Metro);
        const R = net.donus(k, Ray.Metro);
        if (R) {
          const y = rayYayi(i, j, mm, R), n = Math.round((y.boy + 0.1) / 0.3);
          for (let f = 0; f < n; f++) u.ring(y.cx, y.cz, R - 0.05, R + 0.05, y.a0 + (y.sweep * (f + 0.17)) / n, (y.sweep * 0.66) / n, 0.08, COL.metro, 4);
        } else {
          const bas = DIRS.map((_, d) => net.kolBasi(k, d, Ray.Metro));
          DIRS.forEach(([di, dj], d) => { if (mm & (1 << d)) for (const [a, b] of [[0, 0.2], [0.3, 0.5]]) if (b > bas[d]) arm(u, i, j, di, dj, Math.max(a, bas[d]), b, 0, 0.05, 0.08, COL.metro); });
          if (!bas.some((b) => b)) u.quad(i + 0.38, j + 0.38, i + 0.62, j + 0.62, 0.08, w.metroStops[k] ? COL.metroStop : COL.metro);
        }
        if (w.metroStops[k]) { this.metroEntrance(g, i, j); parts++; }
      }
      if (!r) continue;
      const m = net.mask(k), road = w.roads[k] !== 0;
      const arms = DIRS.map(([di, dj], d) => [di, dj, d] as const).filter(([, , d]) => m & (1 << d));
      const cikis = SEFER.acik && r === Ray.Tren && net.disUc(k);
      if (cikis) { // şehir dışına açılan uç: ray kenara kadar sürer, yanında yeşil tabela
        const d = (arms[0][2] + 2) % 4, [ox, oz] = DIRS[d], sx = i + 0.5 - oz * 0.4 + ox * 0.3, sz = j + 0.5 + ox * 0.4 + oz * 0.3, y = deckHeightAt(t, sx, sz);
        arms.push([ox, oz, d]);
        g.cylinder(0.015, 0.36, sx, y, sz, '#6b7178', 5);
        g.add(new THREE.BoxGeometry(0.26, 0.13, 0.02).rotateY(Math.atan2(ox, oz)).translate(sx, y + 0.4, sz), '#1f8a4c');
        parts++;
      }
      const lone = !arms.length;
      // Dönen tren rayı (Not 36): çeyrek yay, yer varsa komşu düz karelere de yayılır. İstasyon karesi düz kalır.
      const R = r === Ray.Tren && !road ? net.donus(k) : 0;
      if (R) {
        const { cx, cz, a0, sweep, boy } = rayYayi(i, j, m, R), n = Math.round(boy / 0.125), seg = R > 0.5 ? 16 : 8;
        q.ring(cx, cz, R - 0.2, R + 0.2, a0, sweep, 0.02, COL.ballast, seg);
        for (let f = 0; f < n; f++) q.ring(cx, cz, R - 0.15, R + 0.15, a0 + (sweep * (f + 0.32)) / n, (sweep * 0.36) / n, 0.03, COL.sleeper, 1);
        for (const off of [0.08, -0.08]) q.ring(cx, cz, R + off - 0.014, R + off + 0.014, a0, sweep, 0.045, COL.rail, seg);
        if (tileAt(t, i, j) === Tile.Water) { // köprü ayağı rayın altında: yayın ortası
          const ic = R * (1 - Math.SQRT1_2), x = i + 0.5 + Math.sign(cx - i - 0.5) * ic, z = j + 0.5 + Math.sign(cz - j - 0.5) * ic;
          const bottom = heightAt(t, x, z) - 0.2;
          g.box(0.12, deckHeightAt(t, x, z) - bottom, 0.12, x, bottom, z, '#a39f96'); parts++;
        }
        continue;
      }
      const corner = r === Ray.Tramvay && !w.stops[k] && tileAt(t, i, j) !== Tile.Water ? softCorner(m) : null;
      if (corner) {
        const { cx, cz, a0, sweep } = cornerArc(i, j, corner);
        for (const off of [0.07, 0.15, -0.07, -0.15]) q.ring(cx, cz, 0.5 + off - 0.01, 0.5 + off + 0.01, a0, sweep, 0.058, COL.tramRail);
        continue;
      }
      if (r === Ray.Tren) {
        // Komşu dönüşün yayı bu kareye uzandıysa kollar yayın bittiği yerden başlar
        const bas = DIRS.map((_, d) => net.kolBasi(k, d));
        if (!road && !bas.some((b) => b)) q.quad(i + 0.3, j + 0.3, i + 0.7, j + 0.7, 0.02, COL.ballast);
        for (const [di, dj, d] of arms) if (!road && bas[d] < 0.5) arm(q, i, j, di, dj, bas[d], 0.5, 0, 0.2, 0.02, COL.ballast);
        // Traversler ve raylar
        for (const [di, dj, d] of lone ? [[1, 0, 1], [-1, 0, 3]] as const : arms) {
          const b = bas[d];
          if (b >= 0.5) continue;
          for (let a = 0.06; a < 0.5; a += 0.125) if (a >= b) arm(q, i, j, di, dj, a, a + 0.045, 0, 0.15, road ? 0.05 : 0.03, COL.sleeper);
          arm(q, i, j, di, dj, b, 0.5, 0.08, 0.014, road ? 0.06 : 0.045, COL.rail);
          arm(q, i, j, di, dj, b, 0.5, -0.08, 0.014, road ? 0.06 : 0.045, COL.rail);
        }
        // Köprü ayakları
        if (tileAt(t, i, j) === Tile.Water) {
          const top = deckHeightAt(t, i + 0.5, j + 0.5), bottom = heightAt(t, i + 0.5, j + 0.5) - 0.2;
          g.box(0.12, top - bottom, 0.12, i + 0.5, bottom, j + 0.5, '#a39f96'); parts++;
        }
        if (road) this.addBarriers(i, j, (w.roadMask(i, j) & 0b1010) === 0, g);
        if (w.stops[k]) { this.trainStation(g, i, j, (m & 0b1010) !== 0); parts++; }
      } else {
        for (const [di, dj] of lone ? [[1, 0], [-1, 0]] as const : arms) {
          for (const off of [0.07, 0.15, -0.07, -0.15]) arm(q, i, j, di, dj, 0, 0.5, off, 0.01, 0.058, COL.tramRail);
        }
        if (w.stops[k]) { this.tramStop(g, i, j, ((road ? w.roadMask(i, j) : m) & 0b1010) !== 0); parts++; } // yolsuz hatta rayın yönü
      }
    }
    if (this.barriers.length) parts++;
    q.toGeometry(this.tracks.geometry);
    u.toGeometry(this.under.geometry);
    this.statics.geometry.dispose();
    this.statics.geometry = parts ? g.build() : new THREE.BufferGeometry();
  }

  /** Hemzemin geçit: yolun iki yanında direk ve kol. roadNS: yol kuzey-güney (ray doğu-batı). */
  private addBarriers(i: number, j: number, roadNS: boolean, g: GeoBuilder): void {
    const t = this.world.terrain, k = this.world.idx(i, j);
    // Kollar rayın iki yanında, yolu yarı yarıya kapatır
    const posts: [number, number, number][] = roadNS
      ? [[i + 0.06, j + 0.2, 0], [i + 0.94, j + 0.8, Math.PI]]
      : [[i + 0.2, j + 0.94, Math.PI / 2], [i + 0.8, j + 0.06, -Math.PI / 2]];
    for (const [x, z, yaw] of posts) {
      const y = deckHeightAt(t, x, z);
      g.box(0.04, 0.16, 0.04, x, y, z, '#f4f4f4').box(0.05, 0.04, 0.05, x, y + 0.16, z, '#e8412c');
      this.barriers.push({ k, x, z, yaw, a: Math.PI / 2 });
    }
  }

  /** Garı olan istasyonlar. */
  private garli = new Set<number>();

  private trainStation(g: GeoBuilder, i: number, j: number, ew: boolean): void {
    const t = this.world.terrain, cx = i + 0.5, cz = j + 0.5, y = heightAt(t, cx, cz);
    // Perondan perona: rayın iki yanında beton peron, birinin üstünde saçak
    const along = (len: number, wide: number, h: number, off: number, yy: number, c: string) =>
      ew ? g.box(len, h, wide, cx, yy, cz + off, c) : g.box(wide, h, len, cx + off, yy, cz, c);
    const o = this.old; // 1900: taş peron, yeşil dökme demir direk, kiremit saçak, krem tabela
    along(0.96, 0.18, 0.07, 0.36, y, o ? '#c9bda6' : '#d8d3c8');
    along(0.96, 0.18, 0.07, -0.36, y, o ? '#c9bda6' : '#d8d3c8');
    if (this.garli.has(this.world.idx(i, j))) return; // garın kendi sundurması var
    for (const s of [-0.38, 0.38]) {
      const px = ew ? cx + s : cx + 0.4, pz = ew ? cz + 0.4 : cz + s;
      g.box(0.03, 0.26, 0.03, px, y + 0.07, pz, o ? '#2f4a3a' : '#7a7f86');
    }
    along(1, 0.26, 0.03, 0.37, y + 0.33, o ? '#b5523a' : '#c8553d');
    along(0.3, 0.02, 0.08, 0.45, y + 0.2, o ? '#efe6d2' : '#2f6fe0'); // tabela
  }

  private tramStop(g: GeoBuilder, i: number, j: number, ew: boolean): void {
    const t = this.world.terrain, cx = i + 0.5, cz = j + 0.5, y = deckHeightAt(t, cx, cz);
    const at = (dx: number, dz: number) => (ew ? [cx + dx, cz + dz] : [cx + dz, cz + dx]) as [number, number];
    for (const side of [-1, 1]) {
      const [x, z] = at(0, side * 0.44);
      const [bx, bz] = at(0, side * 0.47);
      g.box(ew ? 0.36 : 0.02, 0.16, ew ? 0.02 : 0.36, bx, y + 0.06, bz, this.old ? '#7a4f2e' : '#cfe3f2');
      g.box(ew ? 0.4 : 0.12, 0.02, ew ? 0.12 : 0.4, x, y + 0.22, z, this.old ? '#2f4a3a' : '#f5c518');
    }
  }

  private metroEntrance(g: GeoBuilder, i: number, j: number): void {
    const t = this.world.terrain, cx = i + 0.5, cz = j + 0.5, y = heightAt(t, cx, cz);
    g.box(0.7, 0.03, 0.7, cx, y, cz, '#d8d3c8');
    g.box(0.36, 0.05, 0.5, cx, y + 0.01, cz + 0.05, '#4a4f57'); // merdiven boşluğu
    g.box(0.42, 0.02, 0.56, cx, y + 0.26, cz + 0.05, '#2f6fe0'); // saçak
    for (const [dx, dz] of [[-0.19, -0.2], [0.19, -0.2], [-0.19, 0.3], [0.19, 0.3]]) g.box(0.025, 0.25, 0.025, cx + dx, y + 0.02, cz + dz, '#7a7f86');
    // Direkte dört yüzünde M harfi olan tabela: kamera hangi yana dönerse dönsün okunur
    const S = METRO_TABELA, sx = cx - 0.3, sz = cz - 0.3, sy = y + S.direk + S.boy / 2;
    g.box(0.03, S.direk, 0.03, sx, y, sz, '#7a7f86').box(S.boy, S.boy, S.boy, sx, y + S.direk, sz, '#2f6fe0');
    for (let d = 0; d < 4; d++) g.add(harfM(S.boy * 0.7).translate(0, 0, S.boy / 2 + 0.004).rotateY(d * Math.PI / 2).translate(sx, sy, sz), '#ffffff');
  }

  /** Bariyer kolları: bariyer inince yatay, kalkınca dik (yumuşak). */
  private updateBarriers(): void {
    const t = this.world.terrain, net = this.world.railNet;
    let n = 0;
    for (const b of this.barriers) {
      const want = net.closedCrossing(b.k) ? 0 : Math.PI / 2 - 0.15;
      b.a += (want - b.a) * 0.12;
      if (n >= this.arms.instanceMatrix.count) break;
      this.q.setFromAxisAngle(this.up, b.yaw);
      this.m.compose(this.p.set(b.x, deckHeightAt(t, b.x, b.z) + 0.13, b.z), this.q, this.s);
      this.m2.makeRotationZ(b.a);
      this.arms.setMatrixAt(n++, this.m.multiply(this.m2));
    }
    this.arms.count = n;
    this.arms.instanceMatrix.needsUpdate = true;
  }

  private updateTrains(alpha: number): void {
    const w = this.world, t = w.terrain, net = w.railNet;
    const counts = { loco: 0, wagon: 0, tram: 0, metro: 0 };
    const under = this.under.visible;
    for (const tr of net.trains) {
      const def = RAYLAR[tr.kind];
      if (tr.kind === Ray.Metro && !under) continue;
      for (let v = 0; v < def.vagon; v++) {
        const key = tr.kind === Ray.Tren ? (v === 0 || v === def.vagon - 1 ? 'loco' : 'wagon') : tr.kind === Ray.Tramvay ? 'tram' : 'metro';
        const mesh = this.cars[key];
        if (counts[key] >= mesh.instanceMatrix.count) continue;
        if (net.gizliMi(tr, v * RAY.vagonBoy, alpha)) continue;
        const [x, z, dx, dz] = net.pose(tr, v * RAY.vagonBoy, alpha);
        const lift = tr.kind === Ray.Tren ? 0.05 : tr.kind === Ray.Tramvay ? 0.05 : 0.1;
        // İki başlı tren: arka lokomotif geriye bakar
        const yaw = Math.atan2(dx, dz) + (tr.kind === Ray.Tren && v === def.vagon - 1 && v > 0 ? Math.PI : 0);
        this.q.setFromAxisAngle(this.up, yaw);
        mesh.setMatrixAt(counts[key]++, this.m.compose(this.p.set(x, deckHeightAt(t, x, z) + lift, z), this.q, this.s));
      }
    }
    for (const key of Object.keys(this.cars) as (keyof typeof this.cars)[]) {
      this.cars[key].count = counts[key];
      this.cars[key].instanceMatrix.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const m of [this.tracks, this.statics, this.under, this.arms, ...Object.values(this.cars)]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  }
}
