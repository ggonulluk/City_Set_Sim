import { Rng } from './rng';
import { createNoise2D, fbm } from './noise';
import { clamp, lerp, smoothstep } from './math';
import { ATOLYE, HARITALAR, type MapType } from '../data/haritalar';
import { ISTANBUL_VERI } from '../data/istanbul';
import { gercekVeri } from '../data/istanbulYer';

/** Kare (tile) türleri. Sayı olarak saklanır, böylece büyük haritalar az yer kaplar. */
export const Tile = {
  Water: 0,
  Sand: 1,
  Grass: 2,
  Forest: 3,
  Rock: 4,
  Snow: 5,
  /** Çöl (Not 39): yalnızca boyayla; bina kurulur, ağaç yetişmez. */
  Desert: 6,
} as const;
export type TileType = (typeof Tile)[keyof typeof Tile];

export const TreeKind = { Round: 0, Conifer: 1 } as const;
export type TreeKind = (typeof TreeKind)[keyof typeof TreeKind];

export interface Tree {
  x: number;
  z: number;
  kind: TreeKind;
  scale: number;
  rot: number;
}

export interface Vec2 {
  x: number;
  z: number;
}

/**
 * Arazi verisi. Saf veridir, grafik bilmez.
 * Kare (i, j) dünyada x ∈ [i, i+1], z ∈ [j, j+1] alanını kaplar.
 * Yükseklikler karelerin köşelerinde tutulur: (size+1) × (size+1) değer.
 */
export interface Terrain {
  seed: number;
  size: number;
  waterLevel: number;
  heights: Float32Array;
  tiles: Uint8Array;
  trees: Tree[];
  river: Vec2[];
  /** İnce dere: çayırın üstünde su şeridi (kare çayır kalır; bina kurulmaz, yol menfezle geçer). */
  streams: Uint8Array;
  /** Coğrafi boya (Not 39): 0 yok, yoksa ZEMIN_BOYA sırası + 1. Yükseklik değişse de kalır. */
  paint?: Uint8Array;
  /** Serbest boya (Not 43): her kare BOYA_INCE × BOYA_INCE alt hücre; karenin türü çoğunluktan (`paint`). */
  paintFine?: Uint8Array;
  /** Baraj gölü (SORULAR 269): göl karesinde göl yüzünün yüksekliği, başka yerde 0. Deniz ve nehirden ayrıdır. */
  gol?: Float32Array;
}

export const WATER_LEVEL = 0.5;
/** Bu eğimden dik karelere bina kurulamaz. */
export const MAX_BUILD_SLOPE = 0.35;

export function cornerHeight(t: Terrain, i: number, j: number): number {
  const s = t.size + 1;
  return t.heights[clamp(j, 0, t.size) * s + clamp(i, 0, t.size)];
}

/**
 * Herhangi bir noktadaki yükseklik. Arazi ağıyla birebir aynı üçgen bölünmesini kullanır,
 * böylece ağaçlar, yollar ve binalar yüzeye tam oturur.
 * Bölünme: (i+j) tekse köşegen (i,j)-(i+1,j+1), çiftse (i+1,j)-(i,j+1).
 */
export function heightAt(t: Terrain, x: number, z: number): number {
  const i = clamp(Math.floor(x), 0, t.size - 1);
  const j = clamp(Math.floor(z), 0, t.size - 1);
  const fx = clamp(x - i, 0, 1);
  const fz = clamp(z - j, 0, 1);
  const h00 = cornerHeight(t, i, j);
  const h10 = cornerHeight(t, i + 1, j);
  const h01 = cornerHeight(t, i, j + 1);
  const h11 = cornerHeight(t, i + 1, j + 1);
  if ((i + j) & 1) {
    return fx > fz ? h00 + (h10 - h00) * fx + (h11 - h10) * fz : h00 + (h01 - h00) * fz + (h11 - h01) * fx;
  }
  return fx + fz < 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
}

/** Yol/köprü yüzeyi: su üzerinde köprü seviyesine çıkar. */
export function deckHeightAt(t: Terrain, x: number, z: number): number {
  return Math.max(heightAt(t, x, z), t.waterLevel + 0.18);
}

/** Bir karedeki ağaçları kes; orman kareyi çayıra çevirir. Değiştiyse true. */
export function clearTrees(t: Terrain, i: number, j: number): boolean {
  const before = t.trees.length;
  t.trees = t.trees.filter((tr) => Math.floor(tr.x) !== i || Math.floor(tr.z) !== j);
  if (t.tiles[j * t.size + i] === Tile.Forest) t.tiles[j * t.size + i] = Tile.Grass;
  return t.trees.length !== before;
}

/** Karede küçük bir süse yer aç (SORULAR 279): ortadaki ağaçlar, çitte iki eksene yakın olanlar da kalkar; ötekiler durur. Aynı kare için sonuç hep aynıdır. */
export function agacAc(t: Terrain, i: number, j: number, cizgi: boolean): boolean {
  const once = t.trees.length;
  let kalan = 0;
  t.trees = t.trees.filter((tr) => {
    if (Math.floor(tr.x) !== i || Math.floor(tr.z) !== j) return true;
    const a = Math.abs(tr.x - i - 0.5), b = Math.abs(tr.z - j - 0.5);
    if (cizgi ? Math.min(a, b) < 0.16 : Math.hypot(a, b) < 0.34) return false;
    kalan++;
    return true;
  });
  if (!kalan && t.tiles[j * t.size + i] === Tile.Forest) t.tiles[j * t.size + i] = Tile.Grass;
  return t.trees.length !== once;
}

export function tileAt(t: Terrain, i: number, j: number): TileType {
  return t.tiles[j * t.size + i] as TileType;
}

export function tileSlope(t: Terrain, i: number, j: number): number {
  const a = cornerHeight(t, i, j);
  const b = cornerHeight(t, i + 1, j);
  const c = cornerHeight(t, i, j + 1);
  const d = cornerHeight(t, i + 1, j + 1);
  return Math.max(a, b, c, d) - Math.min(a, b, c, d);
}

/** Bina kurulabilir mi? (Orman kesilerek açılabilir.) */
export function isBuildable(t: Terrain, i: number, j: number): boolean {
  if (i < 0 || j < 0 || i >= t.size || j >= t.size) return false;
  const type = tileAt(t, i, j);
  if (t.streams[j * t.size + i]) return false;
  return (type === Tile.Grass || type === Tile.Forest || type === Tile.Desert) && tileSlope(t, i, j) <= MAX_BUILD_SLOPE;
}

const dist = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.z - b.z);

/** İki nokta arasında kıvrımlı bir nehir yolu: 0.5 kare aralıklı noktalar. */
function meanderPath(points: Vec2[], rng: Rng): Vec2[] {
  const noise = createNoise2D(rng);
  const out: Vec2[] = [];
  points.slice(0, -1).forEach((a, seg) => {
    const b = points[seg + 1];
    const len = dist(a, b);
    const steps = Math.ceil(len / 0.5);
    const px = -(b.z - a.z) / len;
    const pz = (b.x - a.x) / len;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      // Uçlarda sapma sıfır: parçalar birbirine kesintisiz bağlanır.
      const off = fbm(noise, t * len * 0.06 + seg * 17.3, 3.7, 3) * 7 * Math.sin(Math.PI * t);
      out.push({ x: lerp(a.x, b.x, t) + px * off, z: lerp(a.z, b.z, t) + pz * off });
    }
  });
  return out;
}

export function generateTerrain(seed: number, size = 64, type: MapType = 'vadi'): Terrain {
  if (type === 'ozel') return generateBlankTerrain(seed, size);
  const set = HARITALAR[type];
  const rng = new Rng(seed);
  const nBase = createNoise2D(rng);
  const nMask = createNoise2D(rng);
  const nRidge = createNoise2D(rng);
  const nLake = createNoise2D(rng);
  const nForest = createNoise2D(rng);
  const W = WATER_LEVEL;
  const C: Vec2 = { x: size / 2, z: size / 2 };

  // Dağlar haritanın bir kenarına yaslanır; göl karşı tarafa yakın, nehir dağdan göle, gölden kenara akar.
  const a = rng.range(0, Math.PI * 2);
  const dir = { x: Math.cos(a), z: Math.sin(a) };
  const mDist = set.ada ? 0.2 : 0.46; // adada dağ denize düşmesin
  const M: Vec2 = { x: C.x + dir.x * size * mDist, z: C.z + dir.z * size * mDist };
  const side = rng.chance(0.5) ? 1 : -1;
  const la = a + Math.PI + side * rng.range(0.5, 0.9);
  const L: Vec2 = { x: C.x + Math.cos(la) * size * 0.2, z: C.z + Math.sin(la) * size * 0.2 };
  const ea = a + Math.PI - side * rng.range(0.3, 0.6);
  const E: Vec2 = { x: C.x + Math.cos(ea) * size * 0.75, z: C.z + Math.sin(ea) * size * 0.75 };
  const source: Vec2 = { x: lerp(M.x, C.x, 0.3), z: lerp(M.z, C.z, 0.3) };
  const river = meanderPath([source, L, E], rng);
  const lakeR = size * rng.range(0.08, 0.11) * set.gol;

  const s = size + 1;
  const heights = set.gercek ? realHeights(size, type) : new Float32Array(s * s);
  if (set.gercek) river.length = 0;
  for (let j = 0; j <= size && !set.gercek; j++) {
    for (let i = 0; i <= size; i++) {
      const p = { x: i, z: j };

      // Ova: hafif dalgalı, bina kurmaya uygun.
      let h = 1.0 + fbm(nBase, i * 0.05, j * 0.05, 4) * 0.4;

      // Nehre en yakın uzaklık.
      let dr = Infinity;
      for (const q of river) dr = Math.min(dr, (q.x - i) ** 2 + (q.z - j) ** 2);
      dr = Math.sqrt(dr);

      // Dağ: maskeyle sınırlanan sırtlı gürültü; nehir vadisinde alçalır.
      const dm = dist(p, M) / size + fbm(nMask, i * 0.06, j * 0.06, 3) * 0.12;
      const mask = smoothstep(set.dagYaricap, 0.1, dm);
      let ridge = 1 - Math.abs(fbm(nRidge, i * 0.07, j * 0.07, 4));
      ridge *= ridge;
      h += mask * mask * (2.2 + ridge * 6.5) * set.dagYukseklik * smoothstep(1.5, 7, dr);

      // Ada: kenarlar denize iner, kıyı çizgisi gürültüyle kıvrılır.
      if (set.ada) {
        const de = dist(p, C) / (size / 2) + fbm(nMask, i * 0.08 + 40, j * 0.08, 3) * 0.18;
        h = lerp(h, W - 1.2, smoothstep(0.8, 1.0, de));
      }

      // Göl çanağı.
      if (lakeR > 0) {
        const dl = dist(p, L) + fbm(nLake, i * 0.15, j * 0.15, 2) * 3;
        h = Math.min(h, lerp(W - 0.9, h, smoothstep(lakeR * 0.5, lakeR * 1.5, dl)));
      }

      // Nehir yatağı.
      h = Math.min(h, lerp(W - 0.45, h, smoothstep(0.7, 2.6, dr)));

      heights[j * s + i] = h;
    }
  }

  const t: Terrain = { seed, size, waterLevel: W, heights, tiles: new Uint8Array(size * size), trees: [], river, streams: new Uint8Array(size * size) };

  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
      const avg = (c[0] + c[1] + c[2] + c[3]) / 4;
      const min = Math.min(...c);
      const slope = Math.max(...c) - min;
      const below = c.filter((h) => h < W).length;
      // Gerçek haritada gürültü kaydırılır: x = 0 sütununda gürültü düz bir şerit veriyordu
      const forest = set.gercek ? fbm(nForest, i * 0.09 + 3.7, j * 0.09 + 1.3, 3) : fbm(nForest, i * 0.09, j * 0.09, 3);

      let type: TileType;
      if (below >= 3 || avg < W) type = Tile.Water;
      else if (min < W + 0.15) type = Tile.Sand;
      else if (avg > 6.4) type = Tile.Snow;
      else if (slope > 1.2 || (avg > 4.3 && slope > MAX_BUILD_SLOPE)) type = Tile.Rock; // yayla çayırdır
      else if (avg > 2.0 && slope < 1.0 && forest > (set.dagOrman ?? -0.25)) type = Tile.Forest; // dağ eteği ormanı
      else if (forest > (set.ormanKuzey === undefined ? set.orman : lerp(set.ormanKuzey, set.orman, j / size)) && slope < 0.9) type = Tile.Forest;
      else type = Tile.Grass;
      t.tiles[j * size + i] = type;

      // Ağaçlar
      if (type === Tile.Forest) {
        const n = rng.int(2, 3);
        for (let k = 0; k < n; k++) {
          t.trees.push({
            x: i + rng.range(0.15, 0.85),
            z: j + rng.range(0.15, 0.85),
            kind: avg > 2.0 || rng.chance(0.25) ? TreeKind.Conifer : TreeKind.Round,
            scale: rng.range(0.8, 1.25),
            rot: rng.range(0, Math.PI * 2),
          });
        }
      } else if (type === Tile.Grass && rng.chance(0.03)) {
        t.trees.push({ x: i + rng.range(0.25, 0.75), z: j + rng.range(0.25, 0.75), kind: TreeKind.Round, scale: rng.range(0.9, 1.3), rot: rng.range(0, Math.PI * 2) });
      }
    }
  }
  return t;
}

/** Gerçek harita (Not 44) köşe yükseklikleri: veri ızgarasından çift doğrusal örnekleme. */
const realCache = new Map<string, Uint8Array>();
export function realHeights(size: number, type = 'istanbul'): Float32Array {
  const V = gercekVeri(type) ?? ISTANBUL_VERI, G = V.boyut;
  let q = realCache.get(type);
  if (!q) {
    const bin = atob(V.veri);
    realCache.set(type, q = new Uint8Array(bin.length));
    for (let k = 0; k < bin.length; k++) q[k] = bin.charCodeAt(k);
  }
  const d = q, s = size + 1, out = new Float32Array(s * s);
  const ham = (i: number, j: number) => V.taban + d[j * G + i] / V.olcek;
  // Denizsiz şehrin ince çayı seyrek örneklemede kopmasın: komşusu su olan köşe de su sayılır
  const ince = HARITALAR[type as MapType]?.denizsiz && size < G - 1;
  const at = (i: number, j: number) => {
    let h = ham(i, j);
    if (ince) for (let b = Math.max(0, j - 1); b <= Math.min(G - 1, j + 1); b++) for (let a = Math.max(0, i - 1); a <= Math.min(G - 1, i + 1); a++) { const s = ham(a, b); if (s < WATER_LEVEL && s < h) h = s; }
    return h;
  };
  for (let j = 0; j <= size; j++) for (let i = 0; i <= size; i++) {
    const x = (i / size) * (G - 1), z = (j / size) * (G - 1);
    const i0 = Math.min(G - 2, Math.floor(x)), j0 = Math.min(G - 2, Math.floor(z)), fx = x - i0, fz = z - j0;
    out[j * s + i] = lerp(lerp(at(i0, j0), at(i0 + 1, j0), fx), lerp(at(i0, j0 + 1), at(i0 + 1, j0 + 1), fx), fz);
  }
  return out;
}

/** Düz, ağaçsız çayır: testler ve deneme için. */
export function generateFlatTerrain(size = 64): Terrain {
  const heights = new Float32Array((size + 1) * (size + 1)).fill(1);
  return { seed: 0, size, waterLevel: WATER_LEVEL, heights, tiles: new Uint8Array(size * size).fill(Tile.Grass), trees: [], river: [], streams: new Uint8Array(size * size) };
}

/** Harita atölyesinin boş tuvali: düz çayır, ağaçsız. */
export function generateBlankTerrain(seed: number, size = 64): Terrain {
  const heights = new Float32Array((size + 1) * (size + 1)).fill(ATOLYE.taban);
  return { seed, size, waterLevel: WATER_LEVEL, heights, tiles: new Uint8Array(size * size).fill(Tile.Grass), trees: [], river: [], streams: new Uint8Array(size * size) };
}

/**
 * Bir karenin türü yüksekliklerden (harita atölyesi). Üreticiyle aynı kurallar; orman ise
 * gürültüden değil, karenin önceki hâlinden gelir (çocuk boyadıysa orman kalır).
 */
/** Dağ ormanı (Not 33): kaya ve karda ağaç bu eğime kadar tutunur; kar sınırına yakın çamlar karlı görünür. */
export const DAG_ORMANI = { enDik: 1.6, karBasi: 4.9, karTam: 6.0 };

/** Bu karede (kaya ya da kar) ağaç tutunur mu: çok dik değil. */
export function mountainTreeOk(t: Terrain, i: number, j: number): boolean {
  const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
  return Math.max(...c) - Math.min(...c) <= DAG_ORMANI.enDik;
}

/** Serbest boya: bir kare kenarında kaç alt hücre (Not 43). */
export const BOYA_INCE = 4;

/** İnce boya ızgarası; yoksa kare boyasından genişletilmiş kopya (eski kayıtlar). Terrain'e yazmaz. */
export function fineView(t: Terrain): Uint8Array | null {
  if (t.paintFine) return t.paintFine;
  if (!t.paint?.some((x) => x)) return null;
  const F = BOYA_INCE, N = t.size, M = N * F, out = new Uint8Array(M * M);
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) out[y * M + x] = t.paint[Math.floor(y / F) * N + Math.floor(x / F)];
  return out;
}

/** İnce boya ızgarasını hazırla (yoksa kare boyasından üret). */
export function fineOf(t: Terrain): Uint8Array {
  if (!t.paint) t.paint = new Uint8Array(t.size * t.size);
  if (!t.paintFine) t.paintFine = fineView(t) ?? new Uint8Array(t.size * t.size * BOYA_INCE * BOYA_INCE);
  return t.paintFine;
}

/** Bu nokta kar boyalı mı? (Karla boyanan yerdeki ağaçlar karlanır.) İnce ızgara yoksa kare boyası. */
export function karBoyali(t: Terrain, x: number, z: number): boolean {
  const kar = BOYA_TUR.indexOf(Tile.Snow) + 1;
  const N = t.size;
  if (x < 0 || z < 0 || x >= N || z >= N) return false;
  if (t.paintFine) {
    const F = BOYA_INCE, M = N * F;
    return t.paintFine[Math.floor(z * F) * M + Math.floor(x * F)] === kar;
  }
  return t.paint?.[Math.floor(z) * N + Math.floor(x)] === kar;
}

/** Karenin boyası alt hücrelerinin çoğunluğu: en çok olan boya, boyasızdan az değilse. */
export function tileFromFine(t: Terrain, i: number, j: number): number {
  const F = BOYA_INCE, M = t.size * F, f = t.paintFine!;
  const n = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) n[f[(j * F + y) * M + i * F + x]]++;
  let best = 0;
  for (let v = 1; v < n.length; v++) if (n[v] > n[best] || (n[v] === n[best] && best === 0 && n[v] > 0)) best = v;
  return best;
}

/** Coğrafi boya türleri (sıra kayıtta saklanır: yalnızca sona ekle). */
export const BOYA_TUR: TileType[] = [Tile.Snow, Tile.Rock, Tile.Grass, Tile.Sand, Tile.Desert];

/** Karenin türü. ignorePaint: boyasız doğal tür (serbest boya görüntüsünün zemini, Not 43). */
export function classifyTile(t: Terrain, i: number, j: number, wasForest: boolean, ignorePaint = false): TileType {
  if (t.gol?.[j * t.size + i]) return Tile.Sand; // baraj gölünün yatağı
  const W = t.waterLevel;
  const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
  const avg = (c[0] + c[1] + c[2] + c[3]) / 4;
  const min = Math.min(...c);
  const slope = Math.max(...c) - min;
  const below = c.filter((h) => h < W).length;
  if (below >= 3 || avg < W) return Tile.Water;
  // Coğrafi boya (Not 39): karadaki karenin türünü belirler (çayır ormanı korur)
  const p = ignorePaint ? 0 : t.paint?.[j * t.size + i];
  if (p) { const b = BOYA_TUR[p - 1]; return b === Tile.Grass && wasForest ? Tile.Forest : b; }
  if (min < W + 0.15) return Tile.Sand;
  if (avg > 6.4) return Tile.Snow;
  // Yüksek ama düz yer (yayla) çayırdır; kayalık yalnızca dik ya da yüksek ve eğimli yerde
  if (slope > 1.2 || (avg > 4.3 && slope > MAX_BUILD_SLOPE)) return Tile.Rock;
  return wasForest && slope < 1.0 ? Tile.Forest : Tile.Grass;
}
