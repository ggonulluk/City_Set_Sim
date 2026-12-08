import * as THREE from 'three';
import { deckHeightAt, heightAt } from '../sim/terrain';
import { DIRS, Zone, type World } from '../sim/world';
import { SurfaceQuads } from './geo';

const COL = {
  asphalt: new THREE.Color('#50565d'),
  bridge: new THREE.Color('#6b6f75'),
  stripe: new THREE.Color('#f4ecc9'),
  sidewalk: new THREE.Color('#cfccc3'),
  pillar: new THREE.Color('#a39f96'),
  zone: {
    [Zone.Residential]: new THREE.Color('#5fd36b'),
    [Zone.Commercial]: new THREE.Color('#4aa8f0'),
    [Zone.Industrial]: new THREE.Color('#f2c53d'),
  } as Record<number, THREE.Color>,
  ok: new THREE.Color('#ffffff'),
  bad: new THREE.Color('#ff5a4f'),
};

const SIDE = 0.12;

/** Yollar ve bölge zeminleri. Dünya değiştikçe (version) yeniden kurulur. */
export class CityView {
  readonly group = new THREE.Group();
  private roads: THREE.Mesh;
  private zones: THREE.Mesh;
  private preview: THREE.Mesh;
  private seen = { roads: -1, zones: -1, buildings: -1 };

  constructor(private world: World) {
    const roadMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.roads = new THREE.Mesh(new THREE.BufferGeometry(), roadMat);
    this.roads.receiveShadow = true;

    const overlay = (opacity: number) =>
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.zones = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.42));
    this.zones.renderOrder = 1;
    this.preview = new THREE.Mesh(new THREE.BufferGeometry(), overlay(0.55));
    this.preview.renderOrder = 3;
    this.group.add(this.roads, this.zones, this.preview);
  }

  update(): void {
    const v = this.world.version;
    if (v.roads !== this.seen.roads) { this.seen.roads = v.roads; this.buildRoads(); }
    if (v.zones !== this.seen.zones || v.buildings !== this.seen.buildings) {
      this.seen.zones = v.zones; this.seen.buildings = v.buildings; this.buildZones();
    }
  }

  private buildRoads(): void {
    const w = this.world, t = w.terrain;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    const under = new SurfaceQuads((x, z) => heightAt(t, x, z));
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        if (!w.isRoad(i, j)) continue;
        const m = w.roadMask(i, j);
        const bridge = heightAt(t, i + 0.5, j + 0.5) < t.waterLevel + 0.18;
        q.quad(i, j, i + 1, j + 1, 0.03, bridge ? COL.bridge : COL.asphalt, 2);
        // Kaldırımlar: bağlantı olmayan kenarlar + köşeler
        const s = SIDE;
        if (!(m & 1)) q.quad(i, j + 1 - s, i + 1, j + 1, 0.06, COL.sidewalk);
        if (!(m & 2)) q.quad(i + 1 - s, j, i + 1, j + 1, 0.06, COL.sidewalk);
        if (!(m & 4)) q.quad(i, j, i + 1, j + s, 0.06, COL.sidewalk);
        if (!(m & 8)) q.quad(i, j, i + s, j + 1, 0.06, COL.sidewalk);
        q.quad(i, j, i + s, j + s, 0.06, COL.sidewalk);
        q.quad(i + 1 - s, j, i + 1, j + s, 0.06, COL.sidewalk);
        q.quad(i, j + 1 - s, i + s, j + 1, 0.06, COL.sidewalk);
        q.quad(i + 1 - s, j + 1 - s, i + 1, j + 1, 0.06, COL.sidewalk);
        // Orta şerit çizgileri: merkezden bağlantılı yönlere kesik çizgi
        const cx = i + 0.5, cz = j + 0.5, hw = 0.025;
        DIRS.forEach(([di, dj], d) => {
          if (!(m & (1 << d))) return;
          for (const [a, b] of [[0.08, 0.22], [0.32, 0.46]]) {
            const x0 = cx + di * a, x1 = cx + di * b, z0 = cz + dj * a, z1 = cz + dj * b;
            q.quad(Math.min(x0, x1) - (di ? 0 : hw), Math.min(z0, z1) - (dj ? 0 : hw), Math.max(x0, x1) + (di ? 0 : hw), Math.max(z0, z1) + (dj ? 0 : hw), 0.045, COL.stripe);
          }
        });
        // Köprü ayağı
        if (bridge && (i + j) % 2 === 0) {
          const top = deckHeightAt(t, cx, cz);
          const bottom = heightAt(t, cx, cz);
          pillar(under, cx, cz, bottom, top);
        }
      }
    }
    q.pos.push(...under.pos);
    q.col.push(...under.col);
    this.roads.geometry.dispose();
    this.roads.geometry = q.toGeometry();
  }

  private buildZones(): void {
    const w = this.world, t = w.terrain;
    const q = new SurfaceQuads((x, z) => heightAt(t, x, z));
    for (let j = 0; j < w.size; j++) {
      for (let i = 0; i < w.size; i++) {
        const z = w.zones[w.idx(i, j)];
        if (!z) continue;
        const c = COL.zone[z];
        if (w.buildingAt(i, j)) {
          // Binalı karelerde yalnızca ince bir kenar şeridi
          q.quad(i + 0.04, j + 0.04, i + 0.96, j + 0.12, 0.03, c);
        } else {
          q.quad(i + 0.06, j + 0.06, i + 0.94, j + 0.94, 0.03, c, 2);
        }
      }
    }
    this.zones.geometry.dispose();
    this.zones.geometry = q.toGeometry();
  }

  /** Kurma önizlemesi: geçerli kareler beyaz, geçersizler kırmızı. */
  setPreview(tiles: { i: number; j: number; ok: boolean }[], tint?: THREE.Color): void {
    const t = this.world.terrain;
    const q = new SurfaceQuads((x, z) => deckHeightAt(t, x, z));
    for (const { i, j, ok } of tiles) q.quad(i + 0.03, j + 0.03, i + 0.97, j + 0.97, 0.09, ok ? tint ?? COL.ok : COL.bad, 2);
    this.preview.geometry.dispose();
    this.preview.geometry = q.toGeometry();
  }

  static zoneColor(z: number): THREE.Color {
    return COL.zone[z];
  }

  dispose(): void {
    [this.roads, this.zones, this.preview].forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
  }
}

/** Köprü ayağı: dört yan yüzlü dikey sütun. */
function pillar(q: SurfaceQuads, x: number, z: number, bottom: number, top: number): void {
  const r = 0.08, c = COL.pillar;
  const pts: [number, number][] = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r], [x - r, z - r]];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = pts[k], [bx, bz] = pts[k + 1];
    q.pos.push(ax, top, az, bx, top, bz, ax, bottom, az, bx, top, bz, bx, bottom, bz, ax, bottom, az);
    for (let n = 0; n < 6; n++) q.col.push(c.r, c.g, c.b);
  }
}
