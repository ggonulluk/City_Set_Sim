import { ARAZI_MEVSIM, agacMevsim, mevsimEkle } from './mevsimBoya';
import type { Highlight } from './highlight';
import * as THREE from 'three';
import { lambaMalzeme } from './lambaIsik';
import { smoothstep } from '../sim/math';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BOYA_INCE, BOYA_TUR, classifyTile, cornerHeight, DAG_ORMANI, fineView, heightAt, karBoyali, Tile, TreeKind, type Terrain } from '../sim/terrain';
import { hash2 } from '../sim/rng';
import { setActiveSurface, SmoothSurface, surfaceY } from './smoothTerrain';
import { depthTexture, waterMaterial, type WaterUniforms } from './water';
import { Suzgec } from './gorus';

const SKIRT_BOTTOM = -3;

const C = {
  bed: new THREE.Color('#b8a77c'),
  bedDeep: new THREE.Color('#6f8f8a'),
  sand: new THREE.Color('#e8d6a2'),
  desert: new THREE.Color('#e2b36a'),
  desertDark: new THREE.Color('#d39b52'),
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

/**
 * İnce dere: her dere karesinin ortasından komşu dere (ya da su) karelerine kıvrımlı kollar.
 * Kumlu bir kenar ve üstünde su şeridi; yüzeye oturur, kare çayır kalır.
 */
/** agiz: suya giden kolun uzunluğu (kare merkezinden; 0.5 = kenar). */
const STREAM = { yari: 0.15, kenar: 0.05, kivrim: 0.14, adim: 6, agiz: 0.95 };
const streamWater = new THREE.Color('#5ab4e6');
const streamBank = new THREE.Color('#c9b98a');

/** kalinlik: karenin suyunun kalınlığı (baraj deresi kurakta incelir; yatağı aynı kalır). */
export function buildStreams(t: Terrain, kalinlik?: (k: number) => number): THREE.BufferGeometry | null {
  const N = t.size, st = t.streams;
  const pos: number[] = [], col: number[] = [];
  const y = (x: number, z: number, lift: number) => surfaceY(t, x, z) + lift;
  const W = t.waterLevel;
  const tri = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, lift: number, c: THREE.Color) => {
    const ya = y(ax, az, lift), yb = y(bx, bz, lift), yc = y(cx, cz, lift);
    // Su yüzeyinin altında kalan parça çizilmez: dere kıyıda biter, ana suya karışır (Not 62)
    if (Math.max(ya, yb, yc) - lift < W) return;
    pos.push(ax, ya, az, bx, yb, bz, cx, yc, cz);
    for (let n = 0; n < 3; n++) col.push(c.r, c.g, c.b);
  };
  const disc = (x: number, z: number, r: number, lift: number, c: THREE.Color) => {
    for (let a = 0; a < 8; a++) {
      const a0 = (a / 8) * Math.PI * 2, a1 = ((a + 1) / 8) * Math.PI * 2;
      tri(x, z, x + Math.cos(a1) * r, z + Math.sin(a1) * r, x + Math.cos(a0) * r, z + Math.sin(a0) * r, lift, c);
    }
  };
  let any = false;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    // Su karesindeki dere çizilmez (eski kayıtlar; Not 62)
    if (!st[j * N + i] || t.tiles[j * N + i] === Tile.Water) continue;
    any = true;
    const cx = i + 0.5, cz = j + 0.5;
    const arms: [number, number, number][] = [];
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
      const kk = jj * N + ii;
      // Suya giden kol su karesinin içine uzar: yüzeyin altına dalar, ana suyla birleşir (Not 62)
      if (t.tiles[kk] === Tile.Water) arms.push([di, dj, STREAM.agiz]);
      else if (st[kk]) arms.push([di, dj, 0.5]);
    }
    const kal = kalinlik?.(j * N + i) ?? 1;
    for (const [layer, hw, lift, c] of [[0, STREAM.yari + STREAM.kenar, 0.018, streamBank], [1, STREAM.yari * kal, 0.026, streamWater]] as const) {
      disc(cx, cz, arms.length ? hw : hw + 0.08, lift, c);
      for (const [di, dj, L] of arms) {
        // Kıvrım: iki ucu sıfır, ortası yana kayık; yön kenara göre tohumlu (komşu karede aynı kenar aynı kalır)
        const ex = cx + di * 0.5, ez = cz + dj * 0.5;
        const sgn = hash2(Math.floor(ex * 2), Math.floor(ez * 2), 31) < 0.5 ? -1 : 1;
        const amp = STREAM.kivrim * (0.6 + 0.4 * hash2(i, j, di * 3 + dj + 40)) * sgn;
        const nx = -dj, nz = di; // yana dik
        let px = cx, pz = cz;
        for (let s = 1; s <= STREAM.adim; s++) {
          const u = s / STREAM.adim;
          const off = amp * Math.sin(Math.PI * u) * (di + dj > 0 ? 1 : -1);
          const qx = cx + di * L * u + nx * off, qz = cz + dj * L * u + nz * off;
          const a1x = px + nx * hw, a1z = pz + nz * hw, a2x = px - nx * hw, a2z = pz - nz * hw;
          const b1x = qx + nx * hw, b1z = qz + nz * hw, b2x = qx - nx * hw, b2z = qz - nz * hw;
          tri(a1x, a1z, b1x, b1z, a2x, a2z, lift, c);
          tri(a2x, a2z, b1x, b1z, b2x, b2z, lift, c);
          px = qx; pz = qz;
        }
      }
      void layer;
    }
  }
  if (!any) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Bir üçgenin rengi: kare türü + yükseklik + eğim + küçük rastgele ton farkı. */
function triColor(t: Terrain, type: number, h: number, ny: number, i: number, j: number, k: number, out: THREE.Color, usePaint = true) {
  const W = t.waterLevel;
  const painted = usePaint && t.paint?.[j * t.size + i];
  if (type === Tile.Water) out.copy(C.bed).lerp(C.bedDeep, Math.min(1, (W - h) / 0.8));
  else if (type === Tile.Desert) out.copy(C.desert).lerp(C.desertDark, hash2(i, j, k + 3) * 0.6);
  else if (type === Tile.Sand) out.copy(C.sand);
  // Coğrafi boya (Not 39): yükseklikten bağımsız renk
  else if (painted && type === Tile.Snow) out.copy(C.snow);
  else if (painted && type === Tile.Rock) out.copy(C.rock).lerp(C.rockDark, hash2(i, j, k + 7));
  else if (painted && type === Tile.Grass) out.copy(C.grass).lerp(C.grassHigh, Math.min(1, Math.max(0, (h - 1.2) / 1.5)));
  else if (h > 6.2 && type !== Tile.Grass && type !== Tile.Forest) out.copy(ny > 0.55 ? C.snow : C.rock);
  else if (ny < 0.72 || (h > 4.3 && type !== Tile.Grass && type !== Tile.Forest)) out.copy(C.rock).lerp(C.rockDark, hash2(i, j, k + 7));
  else if (type === Tile.Forest) out.copy(C.forest);
  else out.copy(C.grass).lerp(C.grassHigh, Math.min(1, Math.max(0, (h - 1.2) / 1.5)));
  out.offsetHSL(0, 0, (hash2(i, j, k) - 0.5) * 0.035);
}

/**
 * Serbest boya dokusu (Not 43): kare başına 4×4 piksel, doğrusal süzgeçle yumuşak kenar.
 * Renk önceden alfa ile çarpılı (kenarda kararma olmaz); su karesi boş. Renkler doğrusal uzayda (köşe renkleri gibi).
 */
function paintTexture(t: Terrain, tex: THREE.DataTexture | null): THREE.DataTexture {
  const fine = fineView(t);
  const F = BOYA_INCE, N = t.size, M = fine ? N * F : 1;
  const data = new Uint8Array(M * M * 4);
  const c = new THREE.Color();
  if (fine) for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const v = fine[y * M + x];
    const i = Math.floor(x / F), j = Math.floor(y / F);
    if (!v || t.tiles[j * N + i] === Tile.Water || t.gol?.[j * N + i]) continue;
    const type = BOYA_TUR[v - 1];
    if (type === Tile.Snow) c.copy(C.snow);
    else if (type === Tile.Rock) c.copy(C.rock).lerp(C.rockDark, hash2(x, y, 7) * 0.8);
    else if (type === Tile.Sand) c.copy(C.sand);
    else if (type === Tile.Desert) c.copy(C.desert).lerp(C.desertDark, hash2(x, y, 3) * 0.6);
    else c.copy(C.grass).lerp(C.grassHigh, Math.min(1, Math.max(0, (heightAt(t, (x + 0.5) / F, (y + 0.5) / F) - 1.2) / 1.5)));
    c.offsetHSL(0, 0, (hash2(x, y, 11) - 0.5) * 0.03);
    const o = (y * M + x) * 4;
    data[o] = Math.round(c.r * 255); data[o + 1] = Math.round(c.g * 255); data[o + 2] = Math.round(c.b * 255); data[o + 3] = 255;
  }
  if (tex && tex.image.width === M) { (tex.image.data as Uint8Array).set(data); tex.needsUpdate = true; return tex; }
  tex?.dispose();
  const nt = new THREE.DataTexture(data, M, M, THREE.RGBAFormat);
  nt.magFilter = nt.minFilter = THREE.LinearFilter;
  nt.generateMipmaps = false;
  nt.wrapS = nt.wrapT = THREE.ClampToEdgeWrapping;
  nt.colorSpace = THREE.NoColorSpace;
  nt.needsUpdate = true;
  return nt;
}

/** Arazi malzemesine serbest boya dokusunu kat: dünya xz / N ile örnekle, köşe renginin üstüne karıştır. */
type PaintUni = { uPaint: { value: THREE.Texture }; uPaintN: { value: number }; uCloud: { value: number }; uCloudT: { value: number } };

function withPaint(mat: THREE.MeshStandardMaterial, uni: PaintUni): void {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uPaintN;\nvarying vec2 vPaintUv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaintUv = (modelMatrix * vec4(transformed, 1.0)).xz / uPaintN;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uPaint;\nuniform float uPaintN;\nuniform float uCloud;\nuniform float uCloudT;\nvarying vec2 vPaintUv;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 pc = texture2D(uPaint, vPaintUv);
        diffuseColor.rgb = diffuseColor.rgb * (1.0 - pc.a) + pc.rgb;${ARAZI_MEVSIM}
        // Bulut gölgesi (Not 50): rüzgârla kayan yumuşak lekeler
        if (uCloud > 0.0) {
          vec2 cp = vPaintUv * uPaintN * 0.09 + vec2(uCloudT * 0.06, uCloudT * 0.025);
          float n = sin(cp.x + 1.7 * sin(cp.y * 0.8)) * sin(cp.y * 1.1 + 1.3 * sin(cp.x * 0.6)) + 0.5 * sin((cp.x + cp.y) * 0.5);
          diffuseColor.rgb *= 1.0 - uCloud * 0.32 * smoothstep(0.1, 0.7, n);
        }`);
    mevsimEkle(sh);
  };
  mat.customProgramCacheKey = () => 'arazi-boya-bulut';
}

/** Arazi yüzeyi: her kare 2 üçgen, köşeli (low-poly) görünüm için paylaşımsız köşeler. */
function buildSurface(t: Terrain): THREE.BufferGeometry {
  const N = t.size;
  const fine = fineView(t);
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
      let type = t.tiles[j * N + i];
      // Serbest boya varsa köşe renkleri doğal türden; boya üstüne dokuyla gelir (paintTexture)
      if (fine && t.paint?.[j * N + i] && type !== Tile.Water) type = classifyTile(t, i, j, type === Tile.Forest, true);
      tris.forEach((tri, k) => {
        a.subVectors(tri[1], tri[0]);
        b.subVectors(tri[2], tri[0]);
        d.crossVectors(a, b).normalize();
        const h = (tri[0].y + tri[1].y + tri[2].y) / 3;
        triColor(t, type, h, d.y, i, j, k, c, !fine);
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

/**
 * Yumuşak arazi yüzeyi (Not 52): ince ızgara, paylaşılan köşeler, yumuşak normaller (eğimden), köşe başına renk.
 * Üçgen bölünmesi karenin köşegen yönünde: kilitli kareler eski düzlemlerinde kalır (bkz. SmoothSurface).
 */
function buildSmoothSurface(t: Terrain, sm: SmoothSurface): THREE.BufferGeometry {
  const N = t.size, S = sm.S, M = sm.M, W = M + 1, H = sm.H;
  const fine = fineView(t);
  const pos = new Float32Array(W * W * 3), nor = new Float32Array(W * W * 3), col = new Float32Array(W * W * 3);
  const c = new THREE.Color(), n = new THREE.Vector3();
  const types = new Int16Array(N * N).fill(-1);
  const tileType = (i: number, j: number): number => {
    const k = j * N + i;
    if (types[k] < 0) {
      let type = t.tiles[k];
      if (fine && t.paint?.[k] && type !== Tile.Water) type = classifyTile(t, i, j, type === Tile.Forest, true);
      types[k] = type;
    }
    return types[k];
  };
  const hAt = (a: number, b: number) => H[Math.min(Math.max(b, 0), M) * W + Math.min(Math.max(a, 0), M)];
  for (let b = 0; b <= M; b++) for (let a = 0; a <= M; a++) {
    const o = (b * W + a) * 3, h = H[b * W + a];
    pos[o] = a / S; pos[o + 1] = h; pos[o + 2] = b / S;
    n.set(-(hAt(a + 1, b) - hAt(a - 1, b)) * S / 2, 1, -(hAt(a, b + 1) - hAt(a, b - 1)) * S / 2).normalize();
    nor[o] = n.x; nor[o + 1] = n.y; nor[o + 2] = n.z;
    // Renk, çevredeki 4 karenin türünden (kare ortalarına göre) karıştırılır: kar/kaya/kum sınırları
    // kare kenarında testere dişi yapmasın. Her tür bu köşenin kendi yüksekliği ve eğimiyle boyanır.
    const u = a / S - 0.5, w = b / S - 0.5;
    const i0 = Math.floor(u), j0 = Math.floor(w), fx = u - i0, fz = w - j0;
    let r = 0, gg = 0, bb = 0, gol = 0, yakin = 0;
    for (let k = 0; k < 4; k++) {
      const i = Math.min(Math.max(i0 + (k & 1), 0), N - 1), j = Math.min(Math.max(j0 + (k >> 1), 0), N - 1);
      const wt = ((k & 1) ? fx : 1 - fx) * ((k >> 1) ? fz : 1 - fz);
      if (wt <= 0) continue;
      const L = t.gol?.[j * N + i] ?? 0;
      gol = Math.max(gol, L); if (L) yakin += wt;
      triColor(t, L ? Tile.Grass : tileType(i, j), h, L ? 1 : n.y, i, j, 0, c, !fine); // ton farkı kare başına (ince köşede kumlanma olmasın)
      r += c.r * wt; gg += c.g * wt; bb += c.b * wt;
    }
    // Baraj gölü: kum kare kare değil yüksekliğe göre, suyun çevresinde kesintisiz bir şerit
    if (gol) { const u = (1 - smoothstep(gol + 0.02, gol + 0.14, h)) * smoothstep(0.2, 0.5, yakin); r += (C.sand.r - r) * u; gg += (C.sand.g - gg) * u; bb += (C.sand.b - bb) * u; }
    col[o] = r; col[o + 1] = gg; col[o + 2] = bb;
  }
  const idx = new Uint32Array(M * M * 6);
  let q = 0;
  for (let b = 0; b < M; b++) for (let a = 0; a < M; a++) {
    const v00 = b * W + a, v10 = v00 + 1, v01 = v00 + W, v11 = v01 + 1;
    const i = Math.floor(a / S), j = Math.floor(b / S);
    const tri = (i + j) & 1 ? [v00, v01, v11, v00, v11, v10] : [v00, v01, v10, v10, v01, v11];
    for (const v of tri) idx[q++] = v;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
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

/** Görüntüdeki ağaç türü: 2 = karlı çam (Not 33). */
const KARLI = 2;
/** Karla boyanmış yerdeki yuvarlak ağaç: tepesi karlı. */
const KARLI_YUV = 3;
type AgacGorunum = TreeKind | typeof KARLI | typeof KARLI_YUV;

function treeGeometry(kind: AgacGorunum): THREE.BufferGeometry {
  const trunk = colored(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 5).translate(0, 0.15, 0), '#7a5534');
  if (kind === TreeKind.Round) {
    const crown = colored(new THREE.IcosahedronGeometry(0.28, 0).scale(1, 1.1, 1).translate(0, 0.55, 0), '#5aa83f');
    return mergeGeometries([trunk, crown])!;
  }
  if (kind === KARLI_YUV) {
    const crown = colored(new THREE.IcosahedronGeometry(0.28, 0).scale(1, 1.1, 1).translate(0, 0.55, 0), '#3f8a3a');
    const cap = colored(new THREE.IcosahedronGeometry(0.22, 0).scale(1, 0.55, 1).translate(0, 0.74, 0), '#f4f8fb');
    return mergeGeometries([trunk, crown, cap])!;
  }
  if (kind === KARLI) {
    // Koyu çam, katların üstü ve tepe karlı
    const d1 = colored(new THREE.ConeGeometry(0.27, 0.5, 6).translate(0, 0.48, 0), '#2a6a42');
    const s1 = colored(new THREE.ConeGeometry(0.2, 0.16, 6).translate(0, 0.66, 0), '#f4f8fb');
    const d2 = colored(new THREE.ConeGeometry(0.19, 0.38, 6).translate(0, 0.78, 0), '#2f7349');
    const s2 = colored(new THREE.ConeGeometry(0.12, 0.17, 6).translate(0, 0.9, 0), '#ffffff');
    return mergeGeometries([trunk, d1, s1, d2, s2])!;
  }
  const c1 = colored(new THREE.ConeGeometry(0.27, 0.5, 6).translate(0, 0.48, 0), '#2f7d47');
  const c2 = colored(new THREE.ConeGeometry(0.19, 0.38, 6).translate(0, 0.78, 0), '#358a4f');
  return mergeGeometries([trunk, c1, c2])!;
}

/** Yuvarlak kenarlı bir çam katı (Not 53): altı tombul, tepesi yumuşak. */
function puffTier(R: number, y0: number, h: number, hex: string, seg = 7): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.001, y0), new THREE.Vector2(R * 0.85, y0), new THREE.Vector2(R, y0 + h * 0.1), new THREE.Vector2(R * 0.88, y0 + h * 0.3), new THREE.Vector2(R * 0.55, y0 + h * 0.62),
    new THREE.Vector2(R * 0.22, y0 + h * 0.9), new THREE.Vector2(0.001, y0 + h),
  ];
  return colored(new THREE.LatheGeometry(pts, seg), hex);
}

/** Tombul, yuvarlak ağaçlar (Not 53): orta ve yüksek grafikte, yumuşak gölgelemeyle. */
function roundTreeGeometry(kind: AgacGorunum): THREE.BufferGeometry {
  const trunk = colored(new THREE.CylinderGeometry(0.045, 0.065, 0.3, 6).translate(0, 0.15, 0), '#80583a');
  if (kind === TreeKind.Round) {
    // Ana tepe + iki küçük öbek: pamuk şeker gibi
    const a = colored(new THREE.IcosahedronGeometry(0.27, 1).scale(1, 0.95, 1).translate(0, 0.56, 0), '#62b347');
    const b = colored(new THREE.IcosahedronGeometry(0.17, 1).translate(0.17, 0.46, 0.08), '#5aa83f');
    const c = colored(new THREE.IcosahedronGeometry(0.15, 1).translate(-0.12, 0.44, -0.14), '#6cbb4e');
    return mergeGeometries([trunk, a, b, c])!;
  }
  if (kind === KARLI_YUV) {
    // Aynı tombul ağaç, öbeklerin üstünde kar başlıkları
    const a = colored(new THREE.IcosahedronGeometry(0.27, 1).scale(1, 0.95, 1).translate(0, 0.56, 0), '#4c9440');
    const b = colored(new THREE.IcosahedronGeometry(0.17, 1).translate(0.17, 0.46, 0.08), '#468a3a');
    const c = colored(new THREE.IcosahedronGeometry(0.15, 1).translate(-0.12, 0.44, -0.14), '#549c46');
    const sa = colored(new THREE.SphereGeometry(0.235, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.42).translate(0, 0.6, 0), '#f6f9fc');
    const sb = colored(new THREE.SphereGeometry(0.15, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.4).translate(0.17, 0.49, 0.08), '#ffffff');
    const sc = colored(new THREE.SphereGeometry(0.13, 8, 3, 0, Math.PI * 2, 0, Math.PI * 0.4).translate(-0.12, 0.47, -0.14), '#ffffff');
    return mergeGeometries([trunk, a, b, c, sa, sb, sc])!;
  }
  if (kind === KARLI) {
    return mergeGeometries([trunk,
      puffTier(0.29, 0.24, 0.42, '#2a6a42'), puffTier(0.2, 0.5, 0.17, '#f4f8fb'),
      puffTier(0.21, 0.56, 0.34, '#2f7349'), puffTier(0.13, 0.78, 0.15, '#ffffff'),
      colored(new THREE.IcosahedronGeometry(0.045, 0).translate(0, 0.93, 0), '#ffffff')])!;
  }
  return mergeGeometries([trunk,
    puffTier(0.3, 0.24, 0.42, '#2f7d47'), puffTier(0.22, 0.48, 0.36, '#358a4f'), puffTier(0.14, 0.7, 0.26, '#3c9556'),
    colored(new THREE.IcosahedronGeometry(0.04, 0).translate(0, 0.95, 0), '#3c9556')])!;
}

/**
 * Her ağacın görünümü. Kar sınırına yaklaştıkça çamlar karlanır (geçiş kuşağında karışık);
 * karla boyanan yerdeki her ağaç karlıdır (çam karlı çam, yuvarlak ağaç tepesi karlı).
 */
export function treeLooks(t: Terrain): AgacGorunum[] {
  return t.trees.map((tr) => {
    if (karBoyali(t, tr.x, tr.z)) return tr.kind === TreeKind.Conifer ? KARLI : KARLI_YUV;
    if (tr.kind !== TreeKind.Conifer) return tr.kind;
    const h = heightAt(t, tr.x, tr.z), v = hash2(Math.floor(tr.x * 7), Math.floor(tr.z * 7), 41);
    return h > DAG_ORMANI.karBasi + (DAG_ORMANI.karTam - DAG_ORMANI.karBasi) * v ? KARLI : tr.kind;
  });
}

/** Ağaçlar: her tür için tek bir InstancedMesh (binlerce ağaç, tek çizim çağrısı). */
function buildTrees(t: Terrain, material: THREE.Material, round = false): THREE.InstancedMesh[] {
  const meshes: THREE.InstancedMesh[] = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const tint = new THREE.Color();
  // Kar sınırına yaklaştıkça çamlar karlanır (geçiş kuşağında karışık)
  const looks = treeLooks(t);
  for (const kind of [TreeKind.Round, TreeKind.Conifer, KARLI, KARLI_YUV] as const) {
    const list = t.trees.filter((_, k) => looks[k] === kind);
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(round ? roundTreeGeometry(kind) : treeGeometry(kind), material, list.length);
    list.forEach((tr, k) => {
      p.set(tr.x, surfaceY(t, tr.x, tr.z) - 0.02, tr.z);
      q.setFromAxisAngle(up, tr.rot);
      s.setScalar(tr.scale);
      mesh.setMatrixAt(k, m.compose(p, q, s));
      const v = hash2(k, kind, 99);
      if (kind === KARLI || kind === KARLI_YUV) tint.setRGB(1, 1, 1); else tint.setHSL(0.25 + (v - 0.5) * 0.06, 0.15, 0.85 + v * 0.25);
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
  /** Su malzemesi (baraj gölü de bununla çizilir). */
  /** Baraj gölünün suyu: denizle aynı dalga, renk ve köpük; yalnızca kendi alçalması var. */
  golMalzemesi(uAlcal: { value: number }): THREE.Material { return waterMaterial(C.water, { ...this.waterUni, uAlcal }); }
  private akis = 1;
  /** Baraj derelerinin su kalınlığı değişince yalnızca dereler yeniden kurulur. */
  setAkis(akis: number, kareler: Set<number>): void {
    if (akis === this.akis && kareler.size === this.baraj.size && [...kareler].every((k) => this.baraj.has(k))) return;
    this.akis = akis; this.baraj = kareler;
    this.syncStreams();
  }
  private baraj = new Set<number>();
  private depthTex: THREE.DataTexture;
  private waterUni: WaterUniforms;
  private hover: THREE.Mesh;
  private treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
  private trees: THREE.InstancedMesh[] = [];
  /** Uzak görünüm ağaçları (performans): sade, köşeli; yakında tombul ağaçlar. */
  private farTrees: THREE.InstancedMesh[] = [];
  private farTreeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true });
  /** Not 79: Yık aracında kesilecek ağaçlar kırmızı parlar (main atar, ilk çizimden önce). */
  highlight: Highlight | null = null;

  private treeSuzgec = new Map<THREE.InstancedMesh, Suzgec>();
  private treeFar = false;
  private treeVersion = 0;
  private treeLookKey = '';
  private terrainVersion = 0;
  private soil!: THREE.Mesh;
  private waterSide!: THREE.Mesh;
  private streams: THREE.Mesh;
  private paintTex: THREE.DataTexture;
  private paintUni: PaintUni;
  private landMat: THREE.MeshStandardMaterial;
  /** Yumuşak arazi (Not 52): ince hücre sayısı (1 = kapalı) ve kilitli kareler. */
  private steps = 1;
  private locked: Uint8Array | null = null;
  private smooth: SmoothSurface | null = null;

  constructor(private t: Terrain) {
    for (const m of [this.treeMat, this.farTreeMat]) {
      m.onBeforeCompile = (sh) => { this.highlight?.inject(sh); agacMevsim(sh); };
      m.customProgramCacheKey = () => 'agac-mevsim';
      lambaMalzeme(m); // uzak ağaçlar sahneye sonra girer
    }
    const landMat = this.landMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true });
    this.paintTex = paintTexture(t, null);
    this.paintUni = { uPaint: { value: this.paintTex }, uPaintN: { value: t.size }, uCloud: { value: 0 }, uCloudT: { value: 0 } };
    withPaint(landMat, this.paintUni);
    this.surface = new THREE.Mesh(buildSurface(t), landMat);
    this.surface.receiveShadow = true;
    this.surface.castShadow = true;

    const sides = buildSides(t);
    const soil = this.soil = new THREE.Mesh(sides.soil, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, side: THREE.DoubleSide }));

    // Su (Not 50): dalga, derinlik rengi, köpük ve parıltı gölgelendiricide (render/water.ts)
    this.depthTex = depthTexture(t, null, null);
    this.waterUni = { uTime: { value: 0 }, uFirtina: { value: 0 }, uDepth: { value: this.depthTex }, uDepthW: { value: this.depthTex.image.width }, uDepthS: { value: 1 }, uFx: { value: 1 }, uSun: { value: 1 }, uAlcal: { value: 0 } };
    const waterMat = waterMaterial(C.water, this.waterUni);
    const wg = new THREE.PlaneGeometry(t.size, t.size, t.size, t.size).rotateX(-Math.PI / 2).translate(t.size / 2, t.waterLevel, t.size / 2);
    this.waterSurface = new THREE.Mesh(wg, waterMat);
    this.waterSurface.receiveShadow = true;
    const sideMat = new THREE.MeshStandardMaterial({ color: C.water, transparent: true, opacity: 0.82, roughness: 0.15, metalness: 0.05, flatShading: true, side: THREE.DoubleSide });
    const waterSide = this.waterSide = new THREE.Mesh(sides.water, sideMat);


    this.hover = new THREE.Mesh(
      new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)),
      new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    this.hover.visible = false;
    this.hover.renderOrder = 2;

    this.streams = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.35, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }));
    this.streams.receiveShadow = true;
    this.syncStreams();

    this.group.add(this.surface, soil, this.waterSurface, waterSide, this.streams, this.hover);
    this.rebuildTrees();
  }

  /** Ağaçlar kesildiyse (yol, bina) yeniden kur. */
  /** Arazi yükseklikleri değiştiyse (yol düzleme) yüzeyi ve kenarları yeniden kur. */
  syncTerrain(version: number): void {
    if (version === this.terrainVersion) return;
    this.terrainVersion = version;
    this.rebuildSurface();
    this.paintTex = paintTexture(this.t, this.paintTex);
    this.paintUni.uPaint.value = this.paintTex;
    const sides = buildSides(this.t);
    this.soil.geometry.dispose();
    this.soil.geometry = sides.soil;
    this.waterSide.geometry.dispose();
    this.waterSide.geometry = sides.water;
    this.syncStreams();
    // Kar boyası ağaçları karlatır: görünüm değiştiyse ağaçları yeniden kur
    if (this.lookKey() !== this.treeLookKey) this.rebuildTrees();
  }

  /** Ağaç görünümlerinin kısa imzası (yalnızca karlı olanların sırası). */
  private lookKey(): string {
    const l = treeLooks(this.t);
    let h = 0;
    for (let k = 0; k < l.length; k++) h = (Math.imul(h, 31) + (l[k] >= KARLI ? k * 4 + l[k] : 0)) | 0;
    return `${l.length}:${h}`;
  }

  /**
   * Yumuşak arazi ayarı: ince hücre sayısı (grafik düzeyinden) ve kilitli kareler (şehir öğeleri).
   * Yalnızca bir şey değiştiyse yeniden kurar (bina büyümesi kilitli kümeyi çoğu zaman değiştirmez).
   */
  syncDetail(steps: number, locked: Uint8Array): void {
    const same = steps === this.steps && (steps === 1 || (this.locked && this.locked.length === locked.length && this.locked.every((v, k) => v === locked[k])));
    this.locked = locked;
    if (same) return;
    this.steps = steps;
    this.rebuildSurface();
    this.syncStreams();
    this.rebuildTrees();
  }

  private rebuildSurface(): void {
    this.smooth = this.steps > 1 && this.locked ? new SmoothSurface(this.t, this.steps, this.locked) : null;
    setActiveSurface(this.smooth);
    this.surface.geometry.dispose();
    this.surface.geometry = this.smooth ? buildSmoothSurface(this.t, this.smooth) : buildSurface(this.t);
    if (this.landMat.flatShading !== !this.smooth) { this.landMat.flatShading = !this.smooth; this.landMat.needsUpdate = true; }
    this.depthTex = depthTexture(this.t, this.smooth, this.depthTex);
    this.waterUni.uDepth.value = this.depthTex;
    this.waterUni.uDepthW.value = this.depthTex.image.width;
    this.waterUni.uDepthS.value = this.smooth ? this.smooth.S : 1;
  }

  private syncStreams(): void {
    const g = buildStreams(this.t, (k) => this.baraj.has(k) ? this.akis : 1);
    this.streams.geometry.dispose();
    this.streams.geometry = g ?? new THREE.BufferGeometry();
    this.streams.visible = !!g;
  }

  syncTrees(version: number): void {
    if (version === this.treeVersion) return;
    this.treeVersion = version;
    this.rebuildTrees();
  }

  private rebuildTrees(): void {
    for (const m of [...this.trees, ...this.farTrees]) { this.group.remove(m); m.geometry.dispose(); m.dispose(); }
    // Orta/yüksek grafikte (yumuşak arazi açıkken) tombul ağaçlar, yumuşak gölgeleme
    const round = this.steps > 1;
    if (this.treeMat.flatShading !== !round) { this.treeMat.flatShading = !round; this.treeMat.needsUpdate = true; }
    this.trees = buildTrees(this.t, this.treeMat, round);
    // Uzakta sade ağaç (tombul ağacın ~1/6 üçgeni); düşük grafikte zaten sade
    this.farTrees = round ? buildTrees(this.t, this.farTreeMat, false) : [];
    this.treeLookKey = this.lookKey();
    this.treeSuzgec.clear();
    for (const m of [...this.trees, ...this.farTrees]) { const f = new Suzgec(m); f.yakala(m.count); this.treeSuzgec.set(m, f); }
    this.group.add(...this.trees, ...this.farTrees);
    this.setTreeView(this.treeFar, true);
  }

  /**
   * Ağaç görünümü (performans 2. adım): uzakta sade ağaçlar, yakında tombul; yalnızca görüş dairesindekiler çizilir.
   * main her karede çağırır; görüş değişmediyse iş yapmaz.
   */
  setTreeView(far: boolean, force = false): void {
    const useFar = far && this.farTrees.length > 0;
    if (useFar !== this.treeFar || force) {
      this.treeFar = useFar;
      for (const m of this.trees) m.visible = !useFar;
      for (const m of this.farTrees) m.visible = useFar;
    }
    for (const m of useFar ? this.farTrees : this.trees) this.treeSuzgec.get(m)?.uygula(force);
  }

  /** Bir ekran ışınının değdiği kare. */
  pick(raycaster: THREE.Raycaster): { i: number; j: number; x: number; z: number } | null {
    const hit = raycaster.intersectObject(this.surface, false)[0];
    if (!hit) return null;
    const n = this.t.size - 1;
    return { i: Math.min(n, Math.max(0, Math.floor(hit.point.x))), j: Math.min(n, Math.max(0, Math.floor(hit.point.z))), x: hit.point.x, z: hit.point.z };
  }

  /** Su: dalga zamanı, efektler (orta/yüksek) ve güneş (gece parıltı yok). */
  update(time: number, fx = 1, sun = 1, cloud = 0, firtina = 0): void {
    this.waterUni.uFirtina.value = firtina;
    this.waterUni.uTime.value = time;
    this.paintUni.uCloud.value = fx ? cloud : 0;
    this.paintUni.uCloudT.value = time;
    this.waterUni.uFx.value = fx;
    this.waterUni.uSun.value = sun;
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
    this.farTreeMat.dispose();
    this.depthTex.dispose();
    this.paintUni.uPaint.value.dispose();
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
      }
    });
  }
}
