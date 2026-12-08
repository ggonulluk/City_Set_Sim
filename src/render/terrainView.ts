import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cornerHeight, heightAt, Tile, TreeKind, type Terrain } from '../sim/terrain';
import { hash2 } from '../sim/rng';

const SKIRT_BOTTOM = -3;

const C = {
  bed: new THREE.Color('#b8a77c'),
  bedDeep: new THREE.Color('#6f8f8a'),
  sand: new THREE.Color('#e8d6a2'),
  grass: new THREE.Color('#82c45a'),
  grassHigh: new THREE.Color('#9bb35a'),
  forest: new THREE.Color('#5d9e45'),
  rock: new THREE.Color('#8e8a80'),
  rockDark: new THREE.Color('#6f6b63'),
  snow: new THREE.Color('#f4f7fa'),
  soilTop: new THREE.Color('#9a7550'),
  soilBottom: new THREE.Color('#5a4230'),
  water: new THREE.Color('#3f9fd6'),
};

/** Bir üçgenin rengi: kare türü + yükseklik + eğim + küçük rastgele ton farkı. */
function triColor(t: Terrain, type: number, h: number, ny: number, i: number, j: number, k: number, out: THREE.Color) {
  const W = t.waterLevel;
  if (type === Tile.Water) out.copy(C.bed).lerp(C.bedDeep, Math.min(1, (W - h) / 0.8));
  else if (type === Tile.Sand) out.copy(C.sand);
  else if (h > 6.2) out.copy(ny > 0.55 ? C.snow : C.rock);
  else if (ny < 0.72 || h > 4.3) out.copy(C.rock).lerp(C.rockDark, hash2(i, j, k + 7));
  else if (type === Tile.Forest) out.copy(C.forest);
  else out.copy(C.grass).lerp(C.grassHigh, Math.min(1, Math.max(0, (h - 1.2) / 1.5)));
  out.offsetHSL(0, 0, (hash2(i, j, k) - 0.5) * 0.035);
}

/** Arazi yüzeyi: her kare 2 üçgen, köşeli (low-poly) görünüm için paylaşımsız köşeler. */
function buildSurface(t: Terrain): THREE.BufferGeometry {
  const N = t.size;
  const pos = new Float32Array(N * N * 18);
  const col = new Float32Array(N * N * 18);
  const c = new THREE.Color();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  let o = 0;
  const put = (p: THREE.Vector3, color: THREE.Color) => {
    pos[o] = p.x; pos[o + 1] = p.y; pos[o + 2] = p.z;
    col[o] = color.r; col[o + 1] = color.g; col[o + 2] = color.b;
    o += 3;
  };
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const p00 = new THREE.Vector3(i, cornerHeight(t, i, j), j);
      const p10 = new THREE.Vector3(i + 1, cornerHeight(t, i + 1, j), j);
      const p01 = new THREE.Vector3(i, cornerHeight(t, i, j + 1), j + 1);
      const p11 = new THREE.Vector3(i + 1, cornerHeight(t, i + 1, j + 1), j + 1);
      const tris = (i + j) & 1 ? [[p00, p01, p11], [p00, p11, p10]] : [[p00, p01, p10], [p10, p01, p11]];
      const type = t.tiles[j * N + i];
      tris.forEach((tri, k) => {
        a.subVectors(tri[1], tri[0]);
        b.subVectors(tri[2], tri[0]);
        d.crossVectors(a, b).normalize();
        const h = (tri[0].y + tri[1].y + tri[2].y) / 3;
        triColor(t, type, h, d.y, i, j, k, c);
        tri.forEach((p) => put(p, c));
      });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Haritanın kenar noktaları, saat yönünde: maketin yan duvarları için. */
function edgeLoop(N: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < N; i++) pts.push([i, 0]);
  for (let j = 0; j < N; j++) pts.push([N, j]);
  for (let i = N; i > 0; i--) pts.push([i, N]);
  for (let j = N; j > 0; j--) pts.push([0, j]);
  pts.push([0, 0]);
  return pts;
}

/** Maket görünümü: toprak yan duvarlar ve suyun yan yüzeyi. */
function buildSides(t: Terrain): { soil: THREE.BufferGeometry; water: THREE.BufferGeometry } {
  const soilPos: number[] = [], soilCol: number[] = [], waterPos: number[] = [];
  const loop = edgeLoop(t.size);
  const W = t.waterLevel;
  const quad = (arr: number[], x0: number, z0: number, x1: number, z1: number, top0: number, top1: number, bot0: number, bot1: number, colors?: number[]) => {
    arr.push(x0, top0, z0, x1, top1, z1, x0, bot0, z0, x1, top1, z1, x1, bot1, z1, x0, bot0, z0);
    if (colors) {
      const T = C.soilTop, B = C.soilBottom;
      colors.push(T.r, T.g, T.b, T.r, T.g, T.b, B.r, B.g, B.b, T.r, T.g, T.b, B.r, B.g, B.b, B.r, B.g, B.b);
    }
  };
  for (let k = 0; k < loop.length - 1; k++) {
    const [x0, z0] = loop[k];
    const [x1, z1] = loop[k + 1];
    const h0 = cornerHeight(t, x0, z0);
    const h1 = cornerHeight(t, x1, z1);
    quad(soilPos, x0, z0, x1, z1, h0, h1, SKIRT_BOTTOM, SKIRT_BOTTOM, soilCol);
    if (h0 < W || h1 < W) quad(waterPos, x0, z0, x1, z1, W, W, Math.min(h0, W), Math.min(h1, W));
  }
  const soil = new THREE.BufferGeometry();
  soil.setAttribute('position', new THREE.Float32BufferAttribute(soilPos, 3));
  soil.setAttribute('color', new THREE.Float32BufferAttribute(soilCol, 3));
  soil.computeVertexNormals();
  const water = new THREE.BufferGeometry();
  water.setAttribute('position', new THREE.Float32BufferAttribute(waterPos, 3));
  water.computeVertexNormals();
  return { soil, water };
}

function colored(g: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const ng = g.index ? g.toNonIndexed() : g;
  const c = new THREE.Color(hex);
  const n = ng.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let k = 0; k < n; k++) arr.set([c.r, c.g, c.b], k * 3);
  ng.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  ng.deleteAttribute('uv');
  return ng;
}

function treeGeometry(kind: TreeKind): THREE.BufferGeometry {
  const trunk = colored(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 5).translate(0, 0.15, 0), '#7a5534');
  if (kind === TreeKind.Round) {
    const crown = colored(new THREE.IcosahedronGeometry(0.28, 0).scale(1, 1.1, 1).translate(0, 0.55, 0), '#5aa83f');
    return mergeGeometries([trunk, crown])!;
  }
  const c1 = colored(new THREE.ConeGeometry(0.27, 0.5, 6).translate(0, 0.48, 0), '#2f7d47');
  const c2 = colored(new THREE.ConeGeometry(0.19, 0.38, 6).translate(0, 0.78, 0), '#358a4f');
  return mergeGeometries([trunk, c1, c2])!;
}

/** Ağaçlar: her tür için tek bir InstancedMesh (binlerce ağaç, tek çizim çağrısı). */
function buildTrees(t: Terrain, material: THREE.Material): THREE.InstancedMesh[] {
  const meshes: THREE.InstancedMesh[] = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const tint = new THREE.Color();
  for (const kind of [TreeKind.Round, TreeKind.Conifer]) {
    const list = t.trees.filter((tr) => tr.kind === kind);
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(treeGeometry(kind), material, list.length);
    list.forEach((tr, k) => {
      p.set(tr.x, heightAt(t, tr.x, tr.z) - 0.02, tr.z);
      q.setFromAxisAngle(up, tr.rot);
      s.setScalar(tr.scale);
      mesh.setMatrixAt(k, m.compose(p, q, s));
      const v = hash2(k, kind, 99);
      tint.setHSL(0.25 + (v - 0.5) * 0.06, 0.15, 0.85 + v * 0.25);
      mesh.setColorAt(k, tint);
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    meshes.push(mesh);
  }
  return meshes;
}

/** Arazinin sahnedeki görüntüsü. Yeni harita gelince dispose() ile temizlenir. */
export class TerrainView {
  readonly group = new THREE.Group();
  readonly surface: THREE.Mesh;
  private waterSurface: THREE.Mesh;
  private waterBase: Float32Array;
  private hover: THREE.Mesh;
  private treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
  private trees: THREE.InstancedMesh[] = [];
  private treeVersion = 0;
  private terrainVersion = 0;
  private soil!: THREE.Mesh;
  private waterSide!: THREE.Mesh;

  constructor(private t: Terrain) {
    const landMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
    this.surface = new THREE.Mesh(buildSurface(t), landMat);
    this.surface.receiveShadow = true;
    this.surface.castShadow = true;

    const sides = buildSides(t);
    const soil = this.soil = new THREE.Mesh(sides.soil, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }));

    const waterMat = new THREE.MeshStandardMaterial({
      color: C.water, transparent: true, opacity: 0.82, roughness: 0.15, metalness: 0.05, flatShading: true, side: THREE.DoubleSide,
    });
    const wg = new THREE.PlaneGeometry(t.size, t.size, t.size, t.size).rotateX(-Math.PI / 2).translate(t.size / 2, t.waterLevel, t.size / 2);
    this.waterBase = (wg.getAttribute('position').array as Float32Array).slice();
    this.waterSurface = new THREE.Mesh(wg, waterMat);
    this.waterSurface.receiveShadow = true;
    const waterSide = this.waterSide = new THREE.Mesh(sides.water, waterMat);


    this.hover = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    this.hover.visible = false;
    this.hover.renderOrder = 2;

    this.group.add(this.surface, soil, this.waterSurface, waterSide, this.hover);
    this.rebuildTrees();
  }

  /** Ağaçlar kesildiyse (yol, bina) yeniden kur. */
  /** Arazi yükseklikleri değiştiyse (yol düzleme) yüzeyi ve kenarları yeniden kur. */
  syncTerrain(version: number): void {
    if (version === this.terrainVersion) return;
    this.terrainVersion = version;
    this.surface.geometry.dispose();
    this.surface.geometry = buildSurface(this.t);
    const sides = buildSides(this.t);
    this.soil.geometry.dispose();
    this.soil.geometry = sides.soil;
    this.waterSide.geometry.dispose();
    this.waterSide.geometry = sides.water;
  }

  syncTrees(version: number): void {
    if (version === this.treeVersion) return;
    this.treeVersion = version;
    this.rebuildTrees();
  }

  private rebuildTrees(): void {
    for (const m of this.trees) { this.group.remove(m); m.geometry.dispose(); m.dispose(); }
    this.trees = buildTrees(this.t, this.treeMat);
    this.group.add(...this.trees);
  }

  /** Bir ekran ışınının değdiği kare. */
  pick(raycaster: THREE.Raycaster): { i: number; j: number } | null {
    const hit = raycaster.intersectObject(this.surface, false)[0];
    if (!hit) return null;
    const n = this.t.size - 1;
    return { i: Math.min(n, Math.max(0, Math.floor(hit.point.x))), j: Math.min(n, Math.max(0, Math.floor(hit.point.z))) };
  }

  /** Hafif dalgalanan su. */
  update(time: number): void {
    const attr = this.waterSurface.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const base = this.waterBase;
    for (let k = 0; k < arr.length; k += 3) {
      const x = base[k], z = base[k + 2];
      arr[k + 1] = base[k + 1] + Math.sin(x * 1.3 + time * 1.1) * 0.025 + Math.cos(z * 1.1 + time * 0.8) * 0.025;
    }
    attr.needsUpdate = true;
  }

  /** Fare altındaki kareyi vurgula (null: gizle). */
  setHover(tile: { i: number; j: number } | null): void {
    if (!tile) { this.hover.visible = false; return; }
    const { i, j } = tile;
    const t = this.t;
    const y = (a: number, b: number) => Math.max(cornerHeight(t, a, b), t.waterLevel) + 0.03;
    const arr = (this.hover.geometry.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
    arr.set([i, y(i, j), j, i, y(i, j + 1), j + 1, i + 1, y(i + 1, j), j, i + 1, y(i + 1, j), j, i, y(i, j + 1), j + 1, i + 1, y(i + 1, j + 1), j + 1]);
    this.hover.geometry.getAttribute('position').needsUpdate = true;
    this.hover.geometry.computeBoundingSphere();
    this.hover.visible = true;
  }

  dispose(): void {
    this.treeMat.dispose();
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      }
    });
  }
}
