import { HIZMETLER, type HizmetId } from '../data/hizmetler';
import { RoadType } from '../data/yollar';
import { hash2 } from './rng';
import { Tile, isBuildable, tileAt } from './terrain';
import { Junction, World, Zone } from './world';

/**
 * Görev Merkezi'nin hazır şehri (SORULAR 160): deneme şehrinden küçük, düzgün ama tekdüze değil.
 * Aralıkları farklı sokaklar, bir bulvar, iki cadde ve ırmağın iki yakası: en kısa yol her zaman en hızlısı olmasın.
 */
export const MERKEZ_SEHIR = {
  seed: 18, map: 'ova' as const,
  x: [12, 17, 23, 28, 34, 39, 45, 50], y: [13, 18, 24, 29, 35, 40, 46],
  /** Yolun türü çizgi başına (gerisi sokak). */
  bulvar: { x: 28, y: 29 }, cadde: { x: [12, 50], y: [13, 46] },
  /** Sokağın olmadığı aralıklar: [dikey mi, çizgi, başlangıç, bitiş]. */
  bosluk: [[true, 17, 24, 29], [true, 39, 13, 18], [false, 18, 34, 39], [false, 40, 17, 23], [true, 23, 40, 46], [false, 24, 45, 50]] as [boolean, number, number, number][],
};

/** Hizmetler ve bulundukları blok (x, y çizgi sırası): ekip merkezleri şehrin farklı köşelerinde. */
const YERLER: [HizmetId, number, number][] = [
  ['itfaiye', 1, 1], ['hastane', 5, 4], ['polis', 4, 1], ['belediye', 2, 4], ['barinak', 6, 2],
  ['park', 3, 3], ['okul', 1, 3], ['lise', 5, 1], ['market', 2, 2], ['firin', 6, 4], ['kutuphane', 4, 4], ['postane', 3, 1],
  ['sukulesi', 0, 0], ['aritma', 6, 5], ['ruzgar', 0, 5], ['gunes', 0, 4], ['basketbol', 0, 2], ['cami', 4, 3], ['restoran', 3, 2], ['banka', 2, 3], ['benzinci', 6, 0],
];

export function buildMerkezSehir(): World {
  const M = MERKEZ_SEHIR, w = new World(M.seed, 64, { map: M.map });
  const x0 = M.x[0], x1 = M.x[M.x.length - 1], y0 = M.y[0], y1 = M.y[M.y.length - 1];
  const ciz = (dik: boolean, c: number): [number, number][] => {
    const [a, b] = dik ? [y0, y1] : [x0, x1], t: [number, number][] = [];
    for (let k = a; k <= b; k++) if (!M.bosluk.some(([d, l, s, e]) => d === dik && l === c && k > s && k < e)) t.push(dik ? [c, k] : [k, c]);
    return t;
  };
  const tur = (dik: boolean, c: number) => (c === (dik ? M.bulvar.x : M.bulvar.y) ? RoadType.Bulvar : (dik ? M.cadde.x : M.cadde.y).includes(c) ? RoadType.Cadde : RoadType.Sokak);
  // Önce sokak, sonra büyük yol: kesişme büyüğün türünü alsın. Köprüyü yalnızca büyük yollar kurar.
  for (const t of [RoadType.Sokak, RoadType.Cadde, RoadType.Bulvar])
    for (const dik of [true, false]) for (const c of dik ? M.x : M.y) {
      if (tur(dik, c) !== t) continue;
      w.placeRoads(ciz(dik, c).filter(([i, j]) => t !== RoadType.Sokak || tileAt(w.terrain, i, j) !== Tile.Water), t);
    }
  // Irmak kıyısında öteki yollara bağlanmadan kalan sokak parçası kalkar (SORULAR 229)
  const bagli = new Set([w.idx(M.bulvar.x, M.bulvar.y)]);
  for (const k of bagli) for (const n of [k - 1, k + 1, k - w.size, k + w.size]) if (w.roads[n]) bagli.add(n);
  const yalniz: [number, number][] = [];
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (w.isRoad(i, j) && !bagli.has(w.idx(i, j))) yalniz.push([i, j]);
  if (yalniz.length) w.bulldoze(yalniz);
  for (const j of M.y) for (const i of M.x) {
    if (!w.isJunction(i, j)) continue;
    if (i === M.bulvar.x || j === M.bulvar.y) w.setJunctions([[i, j]], Junction.Light);
    else if (w.roadType(i, j) === RoadType.Cadde) w.setJunctions([[i, j]], Junction.Roundabout);
  }
  // Blok sudaysa en yakın bloğa kayar
  const bloklar = M.x.slice(0, -1).flatMap((x, a) => M.y.slice(0, -1).map((y, b) => ({ x: x + 1, y: y + 1, a, b, g: M.x[a + 1] - x - 1, h: M.y[b + 1] - y - 1 })));
  for (const [id, a, b] of YERLER) {
    if (!HIZMETLER[id]) continue;
    const s = [...bloklar].sort((p, q) => Math.hypot(p.a - a, p.b - b) - Math.hypot(q.a - a, q.b - b));
    ara: for (const bl of s) for (let j = bl.y; j < bl.y + bl.h; j++) for (let i = bl.x; i < bl.x + bl.g; i++) if (w.placeService(i, j, id)) break ara;
  }
  const kare: Record<number, [number, number][]> = { 1: [], 2: [], 3: [] };
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
    if (w.isRoad(i, j) || !isBuildable(w.terrain, i, j)) continue;
    const cadde = Math.abs(i - M.bulvar.x) === 1 || Math.abs(j - M.bulvar.y) === 1;
    kare[cadde ? Zone.Commercial : i > M.x[5] && j > M.y[4] ? Zone.Industrial : Zone.Residential].push([i, j]);
  }
  for (const z of [1, 2, 3] as const) w.zoneTiles(kare[z], z);
  // Blok içleri bahçe: bina yalnızca yola komşu karede
  for (const [i, j] of Object.values(kare).flat()) {
    const r = hash2(i, j, 21), yolda = w.isRoad(i + 1, j) || w.isRoad(i - 1, j) || w.isRoad(i, j + 1) || w.isRoad(i, j - 1);
    if (!yolda || r < 0.18) continue;
    const d = Math.max(Math.abs(i - M.bulvar.x) / 20, Math.abs(j - M.bulvar.y) / 16);
    w.placeBuilding(i, j, (r < 0.3 + d * 0.5 ? 1 : r < 0.8 + d * 0.15 ? 2 : 3) as 1 | 2 | 3);
  }
  const bahce = Object.values(kare).flat().filter(([i, j]) => w.canDecor(i, j, 'susAgaci') && !w.buildings.has(w.idx(i, j)));
  w.placeDecor(bahce.filter(([i, j]) => hash2(i, j, 5) < 0.5), 'susAgaci');
  w.placeDecor(bahce.filter(([i, j]) => hash2(i, j, 5) > 0.75), 'cicek');
  for (let k = 0; k < 300; k++) w.step(); // sokaklar dolsun
  return w;
}

/** Yeni köprü yapılabilecek yerler: ırmakta kesilen sokakların eksik kareleri (yol, bina ve istasyon yoksa). */
export function kopruYerleri(w: World): [number, number][][] {
  const M = MERKEZ_SEHIR, x1 = M.x[M.x.length - 1], out: [number, number][][] = [];
  for (const j of M.y) {
    const kareler: [number, number][] = [];
    for (let i = M.x[0]; i <= x1; i++) {
      if (w.isRoad(i, j)) continue;
      const bas = i; while (i < x1 && !w.isRoad(i, j)) i++;
      const parca = Array.from({ length: i - bas }, (_, q): [number, number] => [bas + q, j]);
      if (parca.some(([a, b]) => tileAt(w.terrain, a, b) === Tile.Water)) kareler.push(...parca);
    }
    if (kareler.length && kareler.every(([a, b]) => w.canRoad(a, b, RoadType.Cadde))) out.push(kareler);
  }
  return out;
}

/** Genişletilebilecek sokaklar: çizgi boyunca kesilmeden giden yol (`hat`) ve onun hâlâ sokak olan kareleri (`dar`). Büyük yolla kesişme zaten geniştir. */
export function genisYerleri(w: World, enAz: number): { hat: [number, number][]; dar: [number, number][] }[] {
  const M = MERKEZ_SEHIR, out: { hat: [number, number][]; dar: [number, number][] }[] = [];
  for (const dik of [true, false]) for (const c of dik ? M.x : M.y) {
    const s = dik ? M.y : M.x;
    let hat: [number, number][] = [];
    for (let k = s[0]; k <= s[s.length - 1] + 1; k++) {
      const [i, j] = dik ? [c, k] : [k, c];
      if (k <= s[s.length - 1] && w.isRoad(i, j)) { hat.push([i, j]); continue; }
      const dar = hat.filter(([a, b]) => w.roadType(a, b) === RoadType.Sokak && w.canRoad(a, b, RoadType.Cadde));
      if (dar.length >= enAz) out.push({ hat, dar });
      hat = [];
    }
  }
  return out;
}
