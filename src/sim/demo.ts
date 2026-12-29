import { KopruTur } from '../data/kopruler';
import type { Cag } from '../data/binalar';
import { PARCA, pieceTiles } from './roadPieces';
import { OTOBUS } from '../data/otobus';
import { otobusRed } from './otobus';
import { yayaUstRed } from './yayaUst';
import { World, Zone, Junction, DIRS } from './world';
import { KAVSAK_PARCA, kavsakPlan, type KavsakParca } from './kavsakParca';
import { MapEditor } from './mapEdit';
import { acikYer, toplanmaAlani } from './toplanma';
import { cornerHeight, isBuildable, Tile, tileAt, tileSlope } from './terrain';
import { RoadType } from '../data/yollar';
import { KOY } from '../data/koy';
import { enYakinKare, koyOf, koyYerleri } from './koy';
import { Ray, VAPUR } from '../data/raylar';
import { AKTARMA } from '../data/topluTasima';
import { hash2 } from './rng';
import { pazarMusteri } from './pazarOtel';
import { HIZMETLER, HIZMET_SIRASI, hizmetVar } from '../data/hizmetler';
import { oylamaBaslat } from './vatandas';

/**
 * Geliştirme için hazır şehir: her öğeden biraz (yol türleri, köprü, kavşak türleri, üç bölge, üç bina seviyesi).
 * Oyuncunun kullandığı komutlarla kurulur (yol düzleme, ağaç kesme kuralları aynen işler).
 * Kalıcı oyun özelliği değildir; yayın öncesi menüden kaldırılacak.
 */
export const DEMO = { seed: 42, map: 'vadi' as const, lo: 10, hi: 54, step: 6 };

/** Not 112: hazır adlı üç bölge (kural değiştirmez). */
function planOrnek(w: World, lo: number, hi: number, mid: number) {
  const kutu = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
    const t: [number, number][] = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) t.push([i, j]);
    return t;
  };
  const koy = (hazir: 'merkez' | 'okul' | 'sanayi', ad: string, renk: number, t: [number, number][]) => {
    const no = w.plan.yeni(ad, renk, hazir);
    if (no) w.plan.boya(t, no);
  };
  koy('merkez', 'Merkez', 1, kutu(mid - 5, mid - 5, mid + 5, mid + 5));
  koy('okul', 'Okul mahallesi', 0, kutu(lo + 2, mid + 8, lo + 12, mid + 18));
  koy('sanayi', 'Sanayi', 2, kutu(hi - 11, hi - 11, hi, hi));
}

export function buildDemoCity(cag: Cag = 'gunumuz'): World {
  const w = new World(DEMO.seed, 64, { map: DEMO.map });
  w.cag = cag; // çağda olmayan hizmetler (1900'de güneş paneli) kurulmaz, yerine o çağınki (buhar santrali)
  const { lo, hi, step } = DEMO;
  const mid = lo + Math.floor((hi - lo) / step / 2) * step;
  const line = (fixed: number, horizontal: boolean): [number, number][] =>
    Array.from({ length: hi - lo + 1 }, (_, k) => (horizontal ? [lo + k, fixed] : [fixed, lo + k]) as [number, number]);

  // Yol ızgarası: ortada bulvar, kenarlarda cadde, aralarda sokak. Su üstünde köprü kendiliğinden olur.
  // Önce sokaklar, sonra büyük yollar: kesişen kare büyük yolun türünü alsın.
  const typeOf = (c: number) => (c === mid ? RoadType.Bulvar : c === lo || c === hi ? RoadType.Cadde : RoadType.Sokak);
  for (const type of [RoadType.Sokak, RoadType.Cadde, RoadType.Bulvar])
    for (let c = lo; c <= hi; c += step) {
      if (typeOf(c) !== type) continue;
      // Köprüyü yalnızca büyük yollar kursun; sokaklar suda kesilir.
      const dry = (l: [number, number][]) => (type === RoadType.Sokak ? l.filter(([i, j]) => tileAt(w.terrain, i, j) !== Tile.Water) : l);
      w.placeRoads(dry(line(c, true)), type);
      w.placeRoads(dry(line(c, false)), type);
    }
  // Not 125: bulvarın doğu-batı köprüsü açılır (kuzey-güney köprüsü kendiliğinden kalır)
  for (let i = lo; i <= hi; i++) if (w.roads[w.idx(i, mid)] && tileAt(w.terrain, i, mid) === Tile.Water) w.kopruTur[w.idx(i, mid)] = KopruTur.Acilir;
  w.version.roads++;

  // Şehir dışı bağlantısı: orta caddeyi iki yönde harita kenarına uzat (engel olan kareler atlanır, yol kopuk kalabilir).
  const toEdge = (from: number, to: number, fixed: number, horizontal: boolean) => {
    const out: [number, number][] = [];
    for (let c = from; c !== to; c += Math.sign(to - from)) out.push(horizontal ? [c, fixed] : [fixed, c]);
    return out;
  };
  for (const [a, b, horiz] of [[lo, -1, true], [hi, 64, true], [lo, -1, false], [hi, 64, false]] as const) {
    const road = toEdge(a, b, mid, horiz);
    // Batı çıkışı otoyol (Not 103): şehre kavşakla bağlanır, yanına bina bağlanmaz
    const tur = a === lo && horiz ? RoadType.Otoyol : RoadType.Cadde;
    if (road.every(([i, j]) => w.canRoad(i, j, tur))) {
      w.placeRoads(road, tur);
      // Otoyolun ortasına ücret gişesi
      if (tur === RoadType.Otoyol) w.placeGise([road[Math.floor(road.length / 2)]]);
    }
  }

  // Patika: bir sıra boyunca yaya yolu (yollarda kesilir, suda yaya köprüsü olur).
  // Su geçen (yaya köprüsü olacak) ve en çok patika yapılabilen blok içi sırayı seç.
  let walkRow = lo + 3, best = -1;
  for (let r = lo + 3; r < hi; r += step) {
    const l = line(r, true).filter(([i, j]) => w.canPath(i, j));
    const wet = l.some(([i, j]) => tileAt(w.terrain, i, j) === Tile.Water);
    const score = l.length + (wet ? 100 : 0);
    if (score > best) { best = score; walkRow = r; }
  }
  w.placePaths(line(walkRow, true).filter(([i, j]) => w.canPath(i, j)));

  // Kavşaklar: bulvar üstü ışık, cadde üstü göbek, gerisi yol ver.
  for (let j = lo; j <= hi; j += step) for (let i = lo; i <= hi; i += step) {
    if (!w.isJunction(i, j)) continue;
    const t = Math.max(w.roadType(i, j), 0);
    if (i === mid || j === mid) w.setJunctions([[i, j]], Junction.Light);
    else if (t === RoadType.Cadde) w.setJunctions([[i, j]], Junction.Roundabout);
  }
  // Not 90b: kenardaki bir T kavşak katılım rampası (yoksa herhangi bir yol ver kavşağı)
  {
    let ilk: [number, number] | null = null, uc: [number, number] | null = null;
    for (let j = lo; j <= hi; j += step) for (let i = lo; i <= hi; i += step) {
      if (!w.isJunction(i, j) || w.junctions[w.idx(i, j)] !== Junction.Yield) continue;
      ilk ??= [i, j];
      if (!uc && DIRS.filter(([di, dj]) => w.isRoad(i + di, j + dj)).length === 3) uc = [i, j]; // gerçek T (tek yön kolu sayılır)
    }
    const rampa = uc ?? ilk;
    if (rampa) w.setJunctions([rampa], Junction.Rampa);
  }

  // Tren yolu (Ulaşım 2a, binalardan önce): blokların içinden geçer, sokakları dik keser (hemzemin geçit).
  const tj = lo + 4 * step + 2;
  w.placeRails(line(tj, true), Ray.Tren);
  // Not 36: hat şehrin dışında kıvrılarak devam eder (dönen ray yumuşak yay); uygun ilk uç ve yön.
  curveRail: for (const [x0, dx] of [[hi + 1, 1], [lo - 1, -1]] as const) for (const dj of [1, -1]) {
    const ext: [number, number][] = [];
    for (let k = 0; k < 3; k++) ext.push([x0 + dx * k, tj]);
    for (let k = 1; k <= 4; k++) ext.push([x0 + dx * 2, tj + dj * k]);
    for (let k = 1; k <= 2; k++) ext.push([x0 + dx * (2 + k), tj + dj * 4]);
    if (w.railPlan(ext, Ray.Tren).length === ext.length) { w.placeRails(ext, Ray.Tren); break curveRail; }
  }
  const stopNear = (cands: [number, number][]) => { for (const [i, j] of cands) if (w.placeStop(i, j)) return; };
  for (const i0 of [lo + 3, mid - 3, hi - 3]) stopNear([0, 1, -1, 2, -2, 3, -3, 4].map((d) => [i0 + d, tj] as [number, number]));

  // Hizmet binaları: her türden bir tane, karışık bloklara. Bazı mahalleler bilerek hizmetsiz kalır (simgeler görünsün).
  const blocks: [number, number][] = [];
  for (let by = lo + 1; by < hi; by += step) for (let bx = lo + 1; bx < hi; bx += step) blocks.push([bx, by]);
  // Yalnızca konut blokları (bulvardan uzak, sanayi köşesi dışı)
  const homeBlock = ([x, y]: [number, number]) => Math.abs(x + 2 - mid) > 4 && Math.abs(y + 2 - mid) > 4 && !(x > mid && y > mid);
  // Konut blokları önce, yer kalmazsa ötekiler.
  // Tren yolunun geçtiği bloklar en sona (park ve süsleri bölünmesin)
  const railBlock = ([, y]: [number, number]) => (tj >= y && tj < y + step - 1 ? 1 : 0);
  blocks.sort((a, b) => railBlock(a) - railBlock(b) || (homeBlock(b) ? 1 : 0) - (homeBlock(a) ? 1 : 0) || hash2(a[0], a[1], 11) - hash2(b[0], b[1], 11));
  // Büyükler önce (3×3 her blokta sığmayabilir), her blok bir kez.
  const used = new Set<number>();
  const order = HIZMET_SIRASI.filter((id) => !HIZMETLER[id].dag && !HIZMETLER[id].kiyi && !HIZMETLER[id].uzun && id !== 'teknoloji' && id !== 'firlatma').sort((a, b) => HIZMETLER[b].boyut - HIZMETLER[a].boyut);
  for (const id of order) {
    // Not 114: tarım köyde (farms); bloğu yine ayrılır ki öteki hizmetlerin yeri değişmesin
    if (KOY.tarim.includes(id)) {
      const k = blocks.findIndex(([bx, by], n) => !used.has(n) && ['koy', null].includes(w.serviceWhy(bx, by, id)));
      if (k >= 0) used.add(k);
      continue;
    }
    for (let k = 0; k < blocks.length; k++) {
      if (used.has(k)) continue;
      const [bx, by] = blocks[k];
      if (w.placeService(bx, by, id)) { used.add(k); break; }
    }
  }

  // Süsler (Peyzaj 5b): parkın bloğu meydan olur. Ortada çeşme, çevresinde çiçek ve süs ağacı, kenarda lamba, bank, çit, oyun alanı.
  const park = [...w.buildings.values()].find((b) => b.service === 'park');
  if (park) {
    const bx = park.i, by = park.j;
    w.placeDecor([[bx + 2, by + 2]], 'cesme');
    w.placeDecor([[bx + 1, by + 2], [bx + 3, by + 2], [bx + 2, by + 1], [bx + 2, by + 3]], 'cicek');
    w.placeDecor([[bx + 1, by + 1], [bx + 3, by + 1], [bx + 1, by + 3], [bx + 3, by + 3]], 'susAgaci');
    // Öbekler (Not 22): çiçeklerin ikisi sık, ağaçların biri üçlü küme
    w.placeDecor([[bx + 1, by + 2], [bx + 3, by + 2]], 'cicek', 2);
    w.placeDecor([[bx + 3, by + 3]], 'susAgaci', 2);
    // Oyun alanı: köşe uygun değilse bloğun başka kenar karesi
    for (const c of [[bx + 4, by + 4], [bx, by + 4], [bx + 4, by + 2], [bx, by + 2], [bx, by + 1]] as [number, number][]) if (w.placeDecor([c], 'oyun')) break;
    w.placeDecor([[bx + 4, by + 1], [bx + 4, by + 3]], 'bank');
    w.placeDecor(Array.from({ length: 5 }, (_, k) => [bx + k, by] as [number, number]), 'lamba');
    w.placeDecor(Array.from({ length: 4 }, (_, k) => [bx + k, by + 4] as [number, number]), 'cali');
  }
  // Meydan taşı: parkın ortası (çeşme ve çiçekler taşın üstünde); önündeki yola yaya geçitleri
  if (park) {
    const bx = park.i, by = park.j;
    const plaza: [number, number][] = [];
    for (let j = by + 1; j <= by + 3; j++) for (let i = bx + 1; i <= bx + 3; i++) plaza.push([i, j]);
    w.placeDecor(plaza, 'meydan');
    w.placePaths([[bx + 2, by]]); // yola bağlanınca kent meydanı sayılır (SORULAR 252)
    w.placeDecor([[bx + 2, by - 1], [bx + 2, by + 5]], 'gecit');
  }
  // Nehir kıyısı (Not 13): bir yanda plaj ve kafe, öbür yanda taş rıhtım
  const shore: [number, number][] = [];
  for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) if (w.canDecor(i, j, 'plaj')) shore.push([i, j]);
  // Şehrin ortasına en yakın kıyı plaj olur; rıhtım ondan uzakta
  const dist = (p: [number, number], c: [number, number]) => Math.hypot(p[0] - c[0], p[1] - c[1]);
  shore.sort((a, b) => dist(a, [mid, mid]) - dist(b, [mid, mid]));
  const beach = shore.slice(0, 10);
  const quay = shore.filter((p) => dist(p, beach[0]) > 8).slice(0, 10);
  // Plajın kıyısı kumsal fırçasıyla yumuşar: su sığdan başlar
  const sea = new MapEditor(w.terrain, 2, w.editGuard);
  for (let n = 0; n < 6; n++) for (const [i, j] of beach) sea.paint('kumsal', i, j, 2);
  w.afterTerraform(false);
  w.placeDecor(beach.filter(([i, j]) => w.canDecor(i, j, 'plaj')), 'plaj');
  w.placeDecor(quay, 'kiyi');
  w.placeDecor(quay.slice(0, 5), 'kiyiSeti');
  // Kafe plajın yanındaki boş karaya
  // (yoksa plajın en karadaki karesine: kumun üstünde kafe)
  const cafe = beach.flatMap(([i, j]) => ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([di, dj]) => [i + di, j + dj] as [number, number]))
    .find(([x, y]) => w.canDecor(x, y, 'kafe') && !w.groundAt(x, y)) ?? beach.find(([x, y]) => w.canDecor(x, y, 'kafe'));
  if (cafe) w.placeDecor([cafe], 'kafe');
  // Patika boyunca lamba ve bank
  const walk = line(walkRow, true).filter(([i, j]) => w.isPath(i, j) && tileAt(w.terrain, i, j) !== Tile.Water);
  w.placeDecor(walk.filter((_, k) => k % 6 === 0), 'lamba');
  w.placeDecor(walk.filter((_, k) => k % 6 === 3), 'bank');
  w.placeDecor(walk.filter((_, k) => k % 12 === 3), 'bank'); // bazıları karşılıklı iki bank (Not 25)

  // Bulvarda ışıklı kavşağın yanında yaya geçitleri: araçlar yayaya yol verir
  w.placeDecor([[mid + 2, mid], [mid - 2, mid], [mid, mid + 2]], 'gecit');

  // Yol lambaları (Not 24): kuzey caddesi ve bulvarın bir kolu boyunca, kaldırıma dizili
  w.placeDecor(line(lo, true), 'yolLambasi');
  w.placeDecor(line(mid, false).slice(0, mid - lo), 'yolLambasi');

  // Otoparklar (Not 20): bulvarın yanındaki dükkânların arasına açık ve katlı otopark
  const parkSpots: [number, number][] = [];
  for (const d of [1, -1, 2, -2]) for (let i = lo + 2; i < hi - 1; i += 3) if (w.canDecor(i, mid + d, 'otopark')) parkSpots.push([i, mid + d]);
  if (parkSpots[0]) w.placeDecor([parkSpots[0]], 'otopark');
  const far = parkSpots.find(([i]) => Math.abs(i - parkSpots[0][0]) > 6);
  if (far) w.placeDecor([far], 'katliOtopark');

  // İnce dere: bir blok içinden kıvrılarak iner, yolların altından menfezle geçer (bölgelerden önce)
  const ed = new MapEditor(w.terrain, 1, w.editGuard);
  ed.beginStroke();
  const sc = lo + step + 2;
  for (let j = lo; j <= hi; j++) ed.paint('dere', sc + (j % 9 < 4 ? 0 : 1), j, 1);
  w.version.terrain++;

  // Tramvay bulvarın üstünde, metro şehrin altında (yer altı katmanı); duraklar ve istasyonlar.
  w.placeRails(line(mid, true).filter(([i, j]) => w.isRoad(i, j)), Ray.Tramvay);
  // Bulvar dik yamaçta bir karede kesik: iki yarıya da ikişer durak
  for (const i0 of [lo + 3, mid - 4, mid + 9, hi - 3]) stopNear([[i0, mid], [i0 + 1, mid], [i0 - 1, mid]]);
  const mi = mid + 3;
  w.placeRails(line(mi, false).slice(2, -2), Ray.Metro);
  for (const j0 of [lo + 4, mid + 3, hi - 4]) stopNear([[mi, j0], [mi, j0 + 1], [mi, j0 - 1], [mi, j0 + 2], [mi, j0 - 2]]);
  // SORULAR 169: metro girişinden en yakın yola patika (yoksa girişe kimse yürüyemez)
  for (let k = 0; k < w.metroStops.length; k++) {
    if (!w.metroStops[k]) continue;
    const i = k % w.size, j = Math.floor(k / w.size);
    for (let n = 1; n <= 4; n++) {
      const d = [1, -1].find((x) => w.isRoad(i + x * n, j));
      if (d === undefined) continue;
      w.placePaths(Array.from({ length: n - 1 }, (_, m) => [i + d * (m + 1), j] as [number, number]));
      break;
    }
  }

  // Bölgeler: bulvar boyu dükkân, bir köşe fabrika, gerisi ev.
  const tiles: Record<number, [number, number][]> = { 1: [], 2: [], 3: [] };
  for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) {
    if (w.isRoad(i, j) || !isBuildable(w.terrain, i, j)) continue;
    const nearAvenue = Math.abs(i - mid) <= 2 || Math.abs(j - mid) <= 2;
    const zone = nearAvenue ? Zone.Commercial : i > mid && j > mid ? Zone.Industrial : Zone.Residential;
    tiles[zone].push([i, j]);
  }
  for (const z of [1, 2, 3] as const) w.zoneTiles(tiles[z], z);
  // Yoğunluk (Not 31): en çok ev karesi olan iki yan yana blok: biri kırsal (köy evleri, bakkal, çiftlik), yanı kasaba.
  let bi0 = lo, bj0 = lo, most = -1;
  for (let bj = lo; bj + step <= hi; bj += step) for (let bi = lo; bi + 2 * step <= hi; bi += step) {
    let n = 0;
    for (let j = bj + 1; j < bj + step; j++) for (let i = bi + 1; i < bi + 2 * step; i++) if (w.zones[w.idx(i, j)] === Zone.Residential) n++;
    if (n > most) { most = n; bi0 = bi; bj0 = bj; }
  }
  for (let j = bj0 + 1; j < bj0 + step; j++) for (let i = bi0 + 1; i < bi0 + 2 * step; i++) {
    if (w.zones[w.idx(i, j)] !== Zone.Residential) continue;
    const kasaba = i > bi0 + step;
    const r = hash2(i, j, 11);
    const zone = kasaba ? Zone.Residential : r < 0.2 ? Zone.Industrial : r < 0.3 ? Zone.Commercial : Zone.Residential;
    w.zoneTiles([[i, j]], zone, kasaba ? 1 : 2);
  }

  // Binalar: çoğu kareye, merkeze yakın olanlar daha yüksek.
  for (let j = lo; j <= hi; j++) for (let i = lo; i <= hi; i++) {
    const r = hash2(i, j, 7);
    if (r < 0.12) continue; // birkaç boş arsa kalsın, büyüme de görülsün
    const d = Math.max(Math.abs(i - mid), Math.abs(j - mid)) / ((hi - lo) / 2);
    const level = r < 0.25 + d * 0.5 ? 1 : r < 0.75 + d * 0.15 ? 2 : 3;
    w.placeBuilding(i, j, level as 1 | 2 | 3);
  }

  // Teleferik (Ulaşım 2b): kuzey caddesinin ucundan karlı dağa; üstte kayak merkezi ve dağ restoranı.
  // Dağda yol yok: ikisi de teleferikle bağlanır.
  mountain(w);
  // Katlı yollar (Ulaşım 2c): bir kavşakta ve bir tren geçidinde köprü, kayalık sırtın içinden tünel.
  layered(w);
  ferry(w);
  havalimani(w);
  // Maç günü otoparkı (Not 24): stadyumun yakınına katlı otopark (taraftar arabaları dolar)
  stadiumParking(w);

  // Dağ ormanı (Not 33): yamaçlara orman fırçası; kar sınırına yakın çamlar karlı görünür.
  mountainForest(w);
  // Kıvrımlı köy yolu (Not 14): hazır S parçaları, dönen kareler yumuşak köşe.
  curvyRoad(w);
  // Kayak pistleri (Not 35): kayak merkezinin yanından aşağı iki pist (biri kıvrımlı).
  skiPistes(w);
  // Üst geçit (Not 38): bir yolun üstünden uzun köprü yol; alttaki yol beklemeden akar.
  overpass(w);
  // Bisiklet yolu (Not 41): evlerin arasındaki bir sokakta şerit, bir patika da bisiklet patikası.
  bikeLanes(w);
  // Tek yön (Not 90): iki kavşak arasındaki birkaç düz sokak tek yön; kimse yolsuz kalmazsa kalır.
  oneWays(w);
  // Otobüs durakları (SORULAR 169): ikisi evlerin, ikisi dükkânların yanında.
  otobusDuraklari(w);
  yayaUstGecitleri(w);
  // Hazır kavşak (Not 107): Ulaşım Akademisi dersi bitmiş sayılır, kenarda bir yonca kavşak yola bağlanır.
  kavsakParcasi(w);
  // Coğrafi boya (Not 39): boş bir düzlükte çöl, bir başkasında kar yaması.
  paintPatches(w);
  // Gıda zinciri (Not 8): şehir kenarında birkaç tarla daha ve ikinci fırın (ekmek neredeyse yetsin).
  farms(w);
  // Bölge planı (Not 112): üç örnek bölge; yalnızca Planla aracında görünür.
  planOrnek(w, lo, hi, mid);

  // Kuzey-güney bağlantısı cadde (SORULAR 234): bulvar kuzey yamacında kesik, bütün trafik bu dar sokağa kalıyordu.
  // En sonda, ki kavşak türleri ve öteki öğelerin yerleri değişmesin.
  const bag: [number, number][] = [];
  for (let j = lo; j <= mid; j++) bag.push([mid + step, j]);
  for (let i = mid; i <= mid + 2 * step; i++) bag.push([i, mid - step]);
  w.placeRoads(bag.filter(([i, j]) => w.roads[w.idx(i, j)] === RoadType.Sokak), RoadType.Cadde);

  // Trafik yola çıksın.
  for (let k = 0; k < 600; k++) w.step();

  // Her türden birer olay: ekip araçları yola çıksın, simgeler görünsün.
  const homes = [...w.buildings.values()].filter((b) => b.zone === Zone.Residential && !w.events.list.some((e) => e.key === w.idx(b.i, b.j)));
  homes.sort((a, b) => hash2(a.i, a.j, 5) - hash2(b.i, b.j, 5));
  (['yangin', 'hastalik', 'kedi'] as const).forEach((t, k) => w.events.start(homes[k], t));
  const plant = [...w.buildings.values()].find((b) => b.service === 'ruzgar');
  if (plant) w.events.start(plant, 'ariza');
  // Not 12 + 16: yeni senaryolar. Balon ekip seçimi bekler (dokun → hangi ekip?).
  w.events.start(homes[3], 'ordek');
  w.events.start(homes[4], 'balon', 120);
  const shop = [...w.buildings.values()].find((b) => b.zone === Zone.Commercial && !w.events.list.some((e) => e.key === w.idx(b.i, b.j)));
  if (shop) w.events.start(shop, 'valiz');
  // Not 56: gönüllü günü parkta, mahalle oylaması açık (🗳️ düğmesi)
  const parkB = [...w.buildings.values()].find((b) => b.service === 'park');
  if (parkB) w.events.start(parkB, 'parkTemizlik');
  w.oylama = oylamaBaslat(w);
  // Kordon (SORULAR 267): biri fabrikaların ucunda, biri evlerin yanında (insanlar yürüyüşe gelir)
  w.placeKordon([43, 54], [44, 62]);
  w.placeKordon([48, 29], [50, 35]);
  // Sokak nesneleri (SORULAR 268): şehrin ortasına yakın patika kenarlarına, birbirinden biraz uzağa
  const sokak: [number, number][] = [];
  const patika = [...w.paths.keys()].filter((k) => w.paths[k]).map((k) => [k % w.size, Math.floor(k / w.size)] as [number, number]).sort((a, b) => dist(a, [mid, mid]) - dist(b, [mid, mid]));
  for (const id of ['simit', 'kestane', 'kediEvi'] as const) {
    const p = patika.find((c) => !w.decorAt(...c) && w.canDecor(...c, id) && sokak.every((s) => dist(s, c) > 2.5));
    if (p && w.placeDecor([p], id)) sokak.push(p);
  }
  // Çay bahçesi (SORULAR 272): patikaya bakan boş kare
  const cay = patika.flatMap(([i, j]) => ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).map(([a, b]) => [i + a, j + b] as [number, number])).find((c) => w.canDecor(...c, 'cayBahcesi') && !w.isPath(...c) && !w.decorAt(...c) && !w.groundAt(...c) && sokak.every((s) => dist(s, c) > 1.5));
  if (cay) w.placeDecor([cay], 'cayBahcesi');
  // Ahşap çit ve taş duvar (SORULAR 278): tarlaya yakın çitli çiçek bahçesi (kapısı açık), yanında alçak duvar. Ağaç kesilmez.
  const tarla = [...w.buildings.values()].find((b) => b.service === 'tarla') ?? { i: mid, j: mid };
  const bosYer = (gen: number, boy: number): [number, number] | undefined => {
    let en: [number, number] | undefined;
    for (let j = 1; j < w.size - boy; j++) for (let i = 1; i < w.size - gen; i++) {
      if (en && dist([i, j], [tarla.i, tarla.j]) >= dist(en, [tarla.i, tarla.j])) continue;
      let ok = true;
      for (let b = 0; b < boy && ok; b++) for (let a = 0; a < gen && ok; a++) ok = w.canDecor(i + a, j + b, 'ahsapCit') && !w.groundAt(i + a, j + b) && !w.agacVar(w.idx(i + a, j + b)) && !w.nearWater(i + a, j + b);
      if (ok) en = [i, j];
    }
    return en;
  };
  const bahce = bosYer(4, 4);
  if (bahce) {
    const [x, z] = bahce, cit: [number, number][] = [];
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) if ((a % 3 === 0 || b % 3 === 0) && !(a === 3 && b === 2)) cit.push([x + a, z + b]);
    w.placeDecor(cit, 'ahsapCit');
    w.placeDecor([[x + 1, z + 1], [x + 2, z + 2]], 'cicek', 2);
  }
  const duvar = bosYer(4, 1);
  if (duvar) w.placeDecor(Array.from({ length: 4 }, (_, a) => [duvar[0] + a, duvar[1]] as [number, number]), 'tasDuvar');
  // Taş teras (SORULAR 278): ormansız yamaçta en çok eğimli karesi olan 5×5 yer, çiçekleri ve bankıyla
  let yamac: [number, number][] = [];
  for (let j = 1; j < w.size - 6; j++) for (let i = 1; i < w.size - 6; i++) {
    const l: [number, number][] = [];
    for (let b = 0; b < 5; b++) for (let a = 0; a < 5; a++) if (tileSlope(w.terrain, i + a, j + b) > 0.3 && w.canDecor(i + a, j + b, 'teras') && !w.groundAt(i + a, j + b) && !w.decorAt(i + a, j + b) && !w.agacVar(w.idx(i + a, j + b))) l.push([i + a, j + b]);
    if (l.length > yamac.length) yamac = l;
  }
  w.placeDecor(yamac, 'teras');
  w.placeDecor(yamac.filter((_, n) => n % 3 === 0), 'cicek', 2);
  w.placeDecor(yamac.filter((_, n) => n % 6 === 1), 'susAgaci');
  w.placeDecor(yamac.filter((_, n) => n % 6 === 4), 'bank');
  // Afet toplanma alanı (SORULAR 270): çevresi açık, en çok evin yürüyebildiği yer
  let alan = -1, enEv = 0;
  for (let j = 3; j < w.size - 3; j += 2) for (let i = 3; i < w.size - 3; i += 2) {
    if (!w.canDecor(i, j, 'toplanma') || w.groundAt(i, j) || !acikYer(w, i, j)) continue;
    const a = toplanmaAlani(w, w.idx(i, j));
    if (a.kareler.length >= 18 && a.evler.length > enEv) { enEv = a.evler.length; alan = w.idx(i, j); }
  }
  if (alan >= 0) w.placeDecor([[alan % w.size, Math.floor(alan / w.size)]], 'toplanma');
  return w;
}

/** Yolun yanından karlı tepeye teleferik; üst istasyonun yanına kayak merkezi ve restoran. */
/**
 * Not 14: ızgaranın dışına uzanan kıvrımlı köy yolu (iki S parçası art arda). Yumuşak köşeler görünsün.
 * Izgara kenarındaki bir yoldan dışarı, boş ve kuru karelerde; başka yola değmeyen ilk yer.
 */
function curvyRoad(w: World): void {
  const { lo, hi } = DEMO;
  const starts: { i: number; j: number; d: [number, number] }[] = [];
  for (let c = lo + 1; c < hi; c++) {
    starts.push({ i: c, j: hi + 1, d: [0, 1] }, { i: c, j: lo - 1, d: [0, -1] }, { i: hi + 1, j: c, d: [1, 0] }, { i: lo - 1, j: c, d: [-1, 0] });
  }
  for (const s of starts) {
    const back = { i: s.i - s.d[0], j: s.j - s.d[1] };
    if (!w.isRoad(back.i, back.j)) continue;
    // S, sonra ters yöne S: yol yılan gibi kıvrılır. Önce ve sonra birer düz kare.
    const a = pieceTiles(PARCA.S, s, { i: s.i + s.d[0] * 3 + (s.d[1] ? 1 : 0), j: s.j + s.d[1] * 3 + (s.d[0] ? 1 : 0) });
    const e = a[a.length - 1];
    const n = { i: e.i + s.d[0], j: e.j + s.d[1] };
    const b = pieceTiles(PARCA.S, n, { i: n.i + s.d[0] * 3 - (s.d[1] ? 1 : 0), j: n.j + s.d[1] * 3 - (s.d[0] ? 1 : 0) });
    const tiles = [...a, ...b];
    const own = new Set(tiles.map((t) => w.idx(t.i, t.j)));
    const ok = tiles.every((t) => w.canRoad(t.i, t.j, RoadType.Sokak) && !w.zones[w.idx(t.i, t.j)] && !w.buildingAt(t.i, t.j)
      && [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([di, dj]) => {
        const ni = t.i + di, nj = t.j + dj;
        return own.has(w.idx(ni, nj)) || (ni === back.i && nj === back.j) || !w.isRoad(ni, nj);
      }));
    if (!ok) continue;
    w.placeRoads(tiles.map((t) => [t.i, t.j] as [number, number]), RoadType.Sokak);
    return;
  }
}

/** Not 35: kayak merkezinin çevresinden yokuş aşağı pistler: önce kıvrımlı (L) en uzun, sonra başka yöne düz. */
/** Boş ve düz iki yere çöl ve kar yaması boya. */
function farms(w: World): void {
  const N = w.size;
  const free = (i: number, j: number) => {
    for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) {
      const k = w.idx(i + di, j + dj);
      if (!w.inBounds(i + di, j + dj) || w.zones[k] || w.decor[k] || w.ground[k]) return false;
    }
    return true;
  };
  // Not 8: maden kayalık yamaca; bağlı (yol ya da teleferik) ilk yere, olmazsa herhangi bir kayalığa
  let mine: [number, number] | null = null;
  for (let j = 1; j < N - 2 && !mine; j++) for (let i = 1; i < N - 2 && !mine; i++) {
    if (!w.canService(i, j, 'maden') || !w.placeService(i, j, 'maden')) continue;
    if (w.serviceConnected(w.buildingAt(i, j)!)) mine = [i, j];
    else w.bulldozeTop([[i, j]]);
  }
  for (let j = 1; j < N - 2 && !mine; j++) for (let i = 1; i < N - 2 && !mine; i++) if (w.canService(i, j, 'maden') && w.placeService(i, j, 'maden')) mine = [i, j];
  // Not 114: tarım köyde yapılır. Kıvrımlı köy yolunun (ızgara dışındaki sokak) çevresine kırsal bölge çiz.
  const { lo, hi } = DEMO, koy: [number, number][] = [];
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
    if (i >= lo - 1 && i <= hi + 1 && j >= lo - 1 && j <= hi + 1) continue;
    if (w.roads[w.idx(i, j)] !== RoadType.Sokak) continue;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const x = i + di, y = j + dj;
      if (koy.length < 24 && w.inBounds(x, y) && !w.zones[w.idx(x, y)] && !w.buildingAt(x, y) && w.canZone(x, y, Zone.Residential, 2) && !koy.some(([a, b]) => a === x && b === y)) koy.push([x, y]);
    }
  }
  w.zoneTiles(koy, Zone.Residential, 2);
  let fields = 0, bakery = false;
  for (let j = 2; j < N - 3 && (fields < 3 || !bakery); j++) for (let i = 2; i < N - 3 && (fields < 3 || !bakery); i++) {
    if (!free(i, j)) continue;
    // Yola bitişik olsun (hizmet binası yolsuz da kurulabilir ama çalışmaz)
    const road = (n: number) => w.edgeScan(i, j, n, 0, 1, (x, y) => w.surfaceRoad(x, y)) !== null;
    if (fields < 3 && road(2) && w.placeService(i, j, 'tarla')) fields++;
    else if (!bakery && fields >= 1 && road(1) && w.placeService(i, j, 'firin')) bakery = true;
  }
  // Not 116: köyün ortasına muhtarlık ve köy okulu (köy modeli ve adı): kırsal karesi en çok olan bağlı yer
  const kirSay = (i: number, j: number) => {
    let n = 0;
    for (let y = j - 3; y < j + 5; y++) for (let x = i - 3; x < i + 5; x++) if (w.inBounds(x, y) && w.koyKaresi(w.idx(x, y))) n++; else if (w.inBounds(x, y) && (w.zones[w.idx(x, y)] || w.buildingAt(x, y))) n--;
    return n;
  };
  for (const id of ['belediye', 'okul'] as const) {
    const aday: [number, number, number][] = [];
    for (let j = 2; j < N - 3; j++) for (let i = 2; i < N - 3; i++) if (w.kirsalda(i, j, 2, 2) && w.canService(i, j, id)) aday.push([kirSay(i, j), i, j]);
    aday.sort((a, b) => b[0] - a[0]);
    for (const [, i, j] of aday) {
      if (!w.placeService(i, j, id)) continue;
      const b = w.buildingAt(i, j)!;
      if (w.serviceConnected(b) && w.koyHizmeti(b)) break;
      w.bulldozeTop([[i, j]]);
    }
  }
  // Not 114, 3. aşama: köye bir ambar (yola bağlı ilk köy yeri)
  for (let j = 2, done = false; j < N - 2 && !done; j++) for (let i = 2; i < N - 2 && !done; i++) {
    if (!w.kirsalda(i, j) || !w.canService(i, j, 'ambar') || !w.placeService(i, j, 'ambar')) continue;
    if (w.serviceConnected(w.buildingAt(i, j)!)) done = true;
    else w.bulldozeTop([[i, j]]);
  }
  // Not 8 sofra: balıkçı kıyıya, yola bitişik ilk boş kare
  if (![...w.buildings.values()].some((b) => b.service === 'balikci'))
    for (let j = 2, done = false; j < N - 3 && !done; j++) for (let i = 2; i < N - 3 && !done; i++) {
      const k = w.idx(i, j);
      if (w.zones[k] || !w.canService(i, j, 'balikci') || !w.placeService(i, j, 'balikci')) continue;
      if (w.serviceConnected(w.buildingAt(i, j)!)) done = true;
      else w.bulldozeTop([[i, j]]);
    }
  // Blokta yer kalmayan hizmetler (Not 56-57): yola bağlı ilk boş yer
  const var_ = new Set([...w.buildings.values()].map((b) => b.service));
  for (const id of HIZMET_SIRASI) {
    const d = HIZMETLER[id];
    if (var_.has(id) || d.dag || d.kiyi || !hizmetVar(id, w.cag)) continue;
    for (let j = 2, done = false; j < N - 3 && !done; j++) for (let i = 2; i < N - 3 && !done; i++) {
      if (w.zones[w.idx(i, j)] || !w.canService(i, j, id) || !w.placeService(i, j, id)) continue;
      const b = w.buildingAt(i, j)!;
      // SORULAR 193: pazar evlerin yanına
      if (w.serviceConnected(b) && (id !== 'pazar' || pazarMusteri(w, b) >= 0.5)) done = true;
      else w.bulldozeTop([[i, j]]);
    }
  }
  // Not 57: baraj kıyıya (3×3), yola bağlı ilk yer
  if (hizmetVar('baraj', w.cag) && ![...w.buildings.values()].some((b) => b.service === 'baraj'))
    for (let j = 2, done = false; j < N - 4 && !done; j++) for (let i = 2; i < N - 4 && !done; i++) {
      if (!w.canService(i, j, 'baraj') || !w.placeService(i, j, 'baraj')) continue;
      if (w.serviceConnected(w.buildingAt(i, j)!)) done = true;
      else w.bulldozeTop([[i, j]]);
    }
  // SORULAR 253: muhtarlığın köyüne sağlık ocağı (köy modeli)
  const muhtar = [...w.buildings.values()].find((b) => b.service === 'belediye' && w.koyHizmeti(b)), koyu = muhtar && koyOf(w, muhtar);
  if (muhtar && koyu && hizmetVar('saglikOcagi', w.cag)) {
    const yer = enYakinKare(koyYerleri(w, koyu, 'saglikOcagi'), N, [muhtar.i, muhtar.j]);
    if (yer) w.placeService(yer[0], yer[1], 'saglikOcagi');
  }
}

function paintPatches(w: World): void {
  const N = w.size, ed = new MapEditor(w.terrain, w.seed, w.editGuard);
  const free = (i: number, j: number) => w.editGuard.paintOk!(i, j, false) && tileAt(w.terrain, i, j) === Tile.Grass && !w.terrain.trees.some((t) => Math.floor(t.x) === i && Math.floor(t.z) === j);
  const spots: [number, number][] = [];
  for (let j = 4; j < N - 4 && spots.length < 2; j += 2) for (let i = 4; i < N - 4 && spots.length < 2; i += 2) {
    let ok = true;
    for (let dj = -2; dj <= 2 && ok; dj++) for (let di = -2; di <= 2 && ok; di++) ok = free(i + di, j + dj);
    if (ok && !spots.some(([x, y]) => Math.abs(x - i) + Math.abs(y - j) < 12)) spots.push([i, j]);
  }
  const brushes = ['col', 'kar'] as const;
  spots.forEach(([i, j], n) => ed.paint(brushes[n], i, j, 2.2));
  // Not 43: serbest boya, çölün içinden kıvrımlı ince kum şeridi (kareye bağlı değil)
  if (spots[0]) {
    const [ci, cj] = spots[0];
    for (let s = 0; s <= 40; s++) {
      const x = ci - 2 + s * 0.12, z = cj + 0.5 + Math.sin(s * 0.3) * 0.9;
      ed.paint('kum', Math.floor(x), Math.floor(z), 0.4, { x, z });
    }
  }
  w.afterTerraform(false);
}

/** En çok evin yanından geçen düz sokağa ve bir patikaya bisiklet yolu. */
function bikeLanes(w: World): void {
  const N = w.size;
  let best: [number, number][] = [], bestScore = 0;
  for (const axis of [0, 1]) for (let a = 0; a < N; a++) {
    let run: [number, number][] = [], score = 0;
    const flush = () => { if (run.length >= 6 && score > bestScore) { best = run; bestScore = score; } run = []; score = 0; };
    for (let b = 0; b < N; b++) {
      const [i, j] = axis === 0 ? [a, b] : [b, a];
      if (!w.canBike(i, j)) { flush(); continue; }
      run.push([i, j]);
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (w.buildingAt(i + di, j + dj)?.zone === Zone.Residential) score++;
    }
    flush();
  }
  w.placeBikes(best.slice(0, 16));
  const paths: [number, number][] = [];
  for (let k = 0; k < N * N && paths.length < 10; k++) if (w.paths[k] && w.canBike(k % N, Math.floor(k / N))) paths.push([k % N, Math.floor(k / N)]);
  w.placeBikes(paths);
}

/** Boş bir yerde, bir kolu var olan yola değen hazır kavşak (önce yonca, sığmazsa elmas). */
function kavsakParcasi(w: World): void {
  const N = w.size;
  w.akademi.add('trafik');
  // Not 94: su ekibi ve akıllı ışık (şehrin ortasındaki kavşak)
  w.akademi.add('su'); w.akademi.add('sinyal');
  w.setJunctions(Array.from({ length: N }, (_, k): [number, number] => [k, k]).filter(([i, j]) => w.junctions[w.idx(i, j)] === Junction.Light), Junction.Akilli);
  w.takimlar.set('basketbol', { saat: 144, ad: 2, haber: 0, son: ['k', 'g'], kayip: 0, yil: 1, kupa: 1 }); // SORULAR 203: kurulmuş bir takım
  w.akademi.add(KOY.bicerdoverDers); // biçerdöver (Not 114, Tarladan sofraya dersi)
  for (const tur of [KAVSAK_PARCA.Yonca, KAVSAK_PARCA.Elmas] as KavsakParca[]) {
    const L = kavsakPlan(tur, 0, 0).yari;
    for (let j = L + 1; j < N - L - 1; j++) for (let i = L + 1; i < N - L - 1; i++) {
      if (w.roads[w.idx(i, j)] || !w.kavsakParcaSigar(tur, i, j, 0, RoadType.Cadde)) continue;
      // Kollardan biri yolla bitişsin (şehre bağlı), merkez çevresi boş olsun (yeni kavşak)
      const uclar: [number, number][] = [[i - L - 1, j], [i + L + 1, j], [i, j - L - 1], [i, j + L + 1]];
      if (!uclar.some(([a, b]) => w.isRoad(a, b))) continue;
      const p = kavsakPlan(tur, i, j);
      if ([...p.kollar, ...p.baglanti].some(([a, b]) => w.isRoad(a, b))) continue;
      w.placeKavsakParca(tur, i, j, 0, RoadType.Cadde);
      return;
    }
  }
}

/** Uçları kavşak olan birkaç düz sokak parçasını tek yön yap; ulaşılamayan bina çıkarsa geri al. */
function oneWays(w: World): void {
  const N = w.size;
  let n = 0;
  const seen = new Set<number>();
  for (let k = 0; k < N * N && n < 2; k++) {
    const i = k % N, j = Math.floor(k / N);
    if (seen.has(k) || w.roads[k] !== 1 || !w.tekYonOk(i, j)) continue;
    const parca = w.tekYonParcasi(i, j);
    parca.forEach((q) => seen.add(q));
    if (parca.length < 4) continue;
    const once = w.tekYon.slice();
    w.placeTekYon([[i, j]]);
    if (w.tekYonUyari) { w.tekYon.set(once); w.version.roads++; w.tekYonUyari = null; continue; }
    n++;
  }
}

/** Bir yolu dik kesen, iki ucu var olan yola inen en iyi üst geçidi kur (yoksa bir ucu boş arazide). */
function overpass(w: World): void {
  const N = w.size;
  let best: [number, number][] | null = null, bestScore = -1;
  for (let j = 2; j < N - 2; j++) for (let i = 2; i < N - 2; i++) {
    if (!w.isRoad(i, j) || w.isJunction(i, j)) continue;
    const m = w.roadMask(i, j);
    // Alttaki yol doğu-batı ise geçit kuzey-güney (ya da tersi)
    const axis = (m & 0b0101) === 0 ? 0 : (m & 0b1010) === 0 ? 1 : -1;
    if (axis < 0) continue;
    const [di, dj] = axis === 0 ? [0, 1] : [1, 0];
    for (let a = 2; a <= 6; a++) for (let b = 2; b <= 6; b++) {
      const line: [number, number][] = [];
      for (let s = -a; s <= b; s++) line.push([i + di * s, j + dj * s]);
      if (!w.viaductOk(line)) continue;
      const ends = [line[0], line[line.length - 1]];
      const score = ends.filter(([x, y]) => w.isRoad(x, y)).length * 10 + line.filter(([x, y]) => w.isRoad(x, y)).length * 3 + line.length;
      if (score > bestScore) { bestScore = score; best = line; }
    }
  }
  if (!best || !w.placeViaduct(best)) return;
  // Boşta kalan rampanın ucuna birkaç kare yol: geçit bir yere varsın
  const [a, b] = [best[0], best[best.length - 1]];
  const di = Math.sign(b[0] - a[0]), dj = Math.sign(b[1] - a[1]);
  for (const [[x, y], s] of [[a, -1], [b, 1]] as [[number, number], number][]) {
    if (w.roadLinks(x, y) > 1) continue;
    const tail: [number, number][] = [];
    for (let n = 1; n <= 4; n++) { const t: [number, number] = [x + di * s * n, y + dj * s * n]; if (!w.canRoad(t[0], t[1], 2)) break; tail.push(t); }
    if (tail.length) w.placeRoads([[x, y], ...tail], 2);
  }
}

function skiPistes(w: World): void {
  const b = [...w.buildings.values()].find((x) => x.service === 'kayak');
  if (!b) return;
  const D: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const tries: [number, number][][] = [];
  for (let j = b.j - 1; j <= b.j + 2; j++) for (let i = b.i - 1; i <= b.i + 2; i++) {
    if (w.buildingAt(i, j)) continue;
    for (const [di, dj] of D) for (const [ei, ej] of D) {
      if (ei === -di && ej === -dj) continue;
      for (const [a, c] of [[4, 4], [5, 3], [6, 0], [4, 0]]) {
        const t: [number, number][] = [];
        for (let k = 0; k < a; k++) t.push([i + di * k, j + dj * k]);
        const [li, lj] = t[t.length - 1];
        if (ei !== di || ej !== dj) for (let k = 1; k <= c; k++) t.push([li + ei * k, lj + ej * k]);
        tries.push(t);
      }
    }
  }
  tries.sort((x, y) => y.length - x.length);
  const used: number[] = [];
  for (const t of tries) {
    if (w.pistes.length >= 2) break;
    const plan = w.pistePlan(t);
    if (!plan) continue;
    const lvl = w.pisteLevel(plan);
    if (used.includes(lvl) && w.pistes.length) continue; // çeşit: ikinci pist başka zorlukta
    // İkinci pist birincinin hemen yanından gitmesin (en az 2 kare ara, başlangıç hariç)
    const N = w.size;
    if (w.pistes.length && plan.slice(2).some((k) => w.pistes[0].some((q) => Math.max(Math.abs((q % N) - (k % N)), Math.abs(Math.floor(q / N) - Math.floor(k / N))) < 2))) continue;
    if (w.placePiste(t)) used.push(lvl);
  }
}

function mountain(w: World): void {
  const N = w.size;
  let best: { a: [number, number]; b: [number, number]; score: number } | null = null;
  // Alt istasyon: yola bitişik boş kare; üst istasyon: kar karesi, yanında 2×2 kayak merkezi yeri.
  const bottoms: [number, number][] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    if (w.canCableStation(i, j) && !w.zones[w.idx(i, j)] && !w.buildingAt(i, j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => w.isRoad(i + di, j + dj))) bottoms.push([i, j]);
  for (const a of bottoms) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    if (tileAt(w.terrain, i, j) !== Tile.Snow || !w.canCable(a, [i, j]) || !w.canService(i - 3, j, 'kayak') || !w.canService(i + 2, j, 'restoran')) continue;
    const score = cornerHeight(w.terrain, i, j) + Math.min(14, Math.hypot(i - a[0], j - a[1])) * 0.3;
    if (!best || score > best.score) best = { a, b: [i, j], score };
  }
  if (!best) return;
  w.placeCable(best.a, best.b);
  w.placeService(best.b[0] - 3, best.b[1], 'kayak');
  w.placeService(best.b[0] + 2, best.b[1], 'restoran');
}

/** Not 64: gölün iki kıyısı arasında vapur hattı (yola yakın iskeleler, en uzun uygun hat). */
function ferry(w: World): void {
  const N = w.size, aday: [number, number][] = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    if (w.canIskele(i, j) && !w.zones[w.idx(i, j)] && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([di, dj]) => w.isRoad(i + di, j + dj))) aday.push([i, j]);
  let best: { a: [number, number]; b: [number, number]; n: number } | null = null;
  for (let x = 0; x < aday.length && x < 40; x++) for (let y = x + 1; y < aday.length && y < 40; y++) {
    const yol = w.vapurYolu(aday[x], aday[y]);
    if (yol && yol.length <= 30 && (!best || yol.length > best.n)) best = { a: aday[x], b: aday[y], n: yol.length };
  }
  if (best) w.placeVapur(best.a, best.b);
}

/** Katlı kavşak (yoğun bir caddede ve son tren geçidinde) ve kayanın içinden bir tünel. */
function layered(w: World): void {
  const N = w.size;
  // Kavşak: tramvaysız, düzeni "yol ver" olan, üst ekseni olan ilk büyük kavşak
  let best = -1, bestW = 0;
  for (let k = 0; k < N * N; k++) {
    const i = k % N, j = Math.floor(k / N);
    if (!w.isJunction(i, j) || w.rails[k] || w.junctions[k] !== Junction.Yield || !w.canSetJunction(i, j, Junction.Katli)) continue;
    const wt = w.roadType(i, j);
    if (wt > bestW) { best = k; bestW = wt; }
  }
  if (best >= 0) w.setJunctions([[best % N, Math.floor(best / N)]], Junction.Katli);
  // Tren geçidi: en son geçit köprü olsun (öbürleri bariyerli kalır)
  const crossings: [number, number][] = [];
  for (let k = 0; k < N * N; k++) if (w.levelCrossing(k % N, Math.floor(k / N))) crossings.push([k % N, Math.floor(k / N)]);
  const last = crossings.reverse().find(([i, j]) => w.canSetJunction(i, j, Junction.Katli));
  if (last && crossings.length > 1) w.setJunctions([last], Junction.Katli);
  // Tünel: yüzey yolunun ucundan düz, içinde en az 3 kaya karesi olan en kısa hat
  let tunnel: [number, number][] | null = null, score = -Infinity;
  for (let k = 0; k < N * N; k++) {
    const i = k % N, j = Math.floor(k / N);
    if (!w.surfaceRoad(i, j)) continue;
    for (const [di, dj] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      if (w.isRoad(i + di, j + dj)) continue;
      const line: [number, number][] = [[i, j]];
      for (let n = 1; n <= 20; n++) {
        line.push([i + di * n, j + dj * n]);
        if (line.length < 5 || !w.tunnelOk(line)) continue;
        const rock = line.filter(([x, y]) => tileAt(w.terrain, x, y) === Tile.Rock || tileAt(w.terrain, x, y) === Tile.Snow).length;
        const joins = w.surfaceRoad(...line[line.length - 1]); // iki yolu bağlayan tünel önce
        const sc = rock * 2 - line.length + (joins ? 100 : 0);
        if (rock >= 3 && sc > score) { score = sc; tunnel = [...line]; }
        break; // ilk uygun ağızda dur
      }
    }
  }
  if (tunnel) w.placeTunnel(tunnel);
}

/** Çevresinde en çok ev (ya da dükkân) olan, birbirinden uzak dört düz yol karesine otobüs durağı. */
function otobusDuraklari(w: World): void {
  const N = w.size, r = OTOBUS.yakin, konan: [number, number][] = [];
  for (const zone of [Zone.Residential, Zone.Commercial, Zone.Residential, Zone.Commercial]) {
    let en = 0, yer: [number, number] | null = null;
    for (let j = r; j < N - r; j++) for (let i = r; i < N - r; i++) {
      if (otobusRed(w, i, j) || w.tekYon[w.idx(i, j)] || konan.some(([a, b]) => Math.abs(a - i) + Math.abs(b - j) < 8)) continue;
      let n = 0;
      for (let y = j - r; y <= j + r; y++) for (let x = i - r; x <= i + r; x++) if (w.zones[w.idx(x, y)] === zone && w.buildingAt(x, y)) n++;
      if (n > en) { en = n; yer = [i, j]; }
    }
    if (yer && w.placeOtobus(...yer)) konan.push(yer);
  }
  // SORULAR 236: evi olmayan iskelenin yanına da bir durak: otobüsten vapura aktarılır.
  // Bütün duraklar tek tur olduğu için daha fazlası otobüsü seyrekleştirir (6 durakta ortanca bekleme 19 yerine 88 sn).
  const evsiz = (k: number) => ![...w.buildings.values()].some((b) => b.zone === Zone.Residential && Math.abs(b.i - (k % N)) <= VAPUR.yolcu.yakin && Math.abs(b.j - Math.floor(k / N)) <= VAPUR.yolcu.yakin);
  let en: number = AKTARMA.yuru + 1, yer: [number, number] | null = null;
  for (const h of w.vapurlar.flat().filter(evsiz)) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.abs(i - (h % N)) + Math.abs(j - Math.floor(h / N));
    if (d < en && !otobusRed(w, i, j) && !w.tekYon[w.idx(i, j)]) { en = d; yer = [i, j]; }
  }
  if (yer) w.placeOtobus(...yer);
}

/** SORULAR 230: çevresinde en çok bina olan bulvar karesine ve otoyola birer yaya üst geçidi. */
function yayaUstGecitleri(w: World): void {
  for (const tur of [RoadType.Bulvar, RoadType.Otoyol]) {
    let en = -1, yer: [number, number] | null = null;
    for (let j = 4; j < w.size - 4; j++) for (let i = 4; i < w.size - 4; i++) {
      if (w.roads[w.idx(i, j)] !== tur || w.crossings[w.idx(i, j)] || yayaUstRed(w, i, j)) continue;
      let n = 0;
      for (let y = j - 4; y <= j + 4; y++) for (let x = i - 4; x <= i + 4; x++) if (w.buildingAt(x, y)) n++;
      if (n > en) { en = n; yer = [i, j]; }
    }
    if (yer) { w.placeYayaUst(...yer); if (tur === RoadType.Bulvar) w.placeYayaUst(...yer); } // bulvardaki asansörlü
  }
}

/** Stadyuma en yakın, yolun yanındaki boş kareye katlı otopark; boş kare yoksa bir bölge karesi açılır. */
function stadiumParking(w: World): void {
  const st = [...w.buildings.values()].find((b) => b.service === 'stadyum');
  if (!st) return;
  const roadNear = (i: number, j: number) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => w.surfaceRoad(i + di, j + dj));
  for (let r = 1; r <= 5; r++) for (let j = st.j - r; j <= st.j + 2 + r; j++) for (let i = st.i - r; i <= st.i + 2 + r; i++) {
    if (!roadNear(i, j) || w.buildingAt(i, j)?.service) continue;
    if (!w.canDecor(i, j, 'katliOtopark')) {
      if (!w.zones[w.idx(i, j)]) continue;
      w.bulldoze([[i, j]]);
      if (!w.canDecor(i, j, 'katliOtopark')) continue;
    }
    w.placeDecor([[i, j]], 'katliOtopark');
    return;
  }
}

/** Kaya ve kar karelerinin bir kısmına ağaç: orman fırçasıyla, oyuncunun yaptığı gibi. */
function mountainForest(w: World): void {
  const N = w.size, ed = new MapEditor(w.terrain, 9, w.editGuard);
  let any = false;
  for (let j = 0; j < N; j += 3) for (let i = (j / 3) % 2 ? 1 : 0; i < N; i += 3) {
    const t = tileAt(w.terrain, i, j);
    if ((t !== Tile.Rock && t !== Tile.Snow) || hash2(i, j, 23) > 0.45) continue;
    if (ed.paint('orman', i, j, 1.2).trees) any = true;
  }
  if (any) w.afterTerraform(true);
}

/** Not 77: havalimanı şehrin kenarında, bir yola bakan ilk uygun yere (bloklara sığmaz). */
function havalimani(w: World): void {
  const N = w.size;
  for (let j = 1; j < N - 4; j++) for (let i = 1; i < N - 4; i++) for (const yon of [0, 1]) {
    if (w.serviceWhy(i, j, 'havalimani', yon) || !w.placeService(i, j, 'havalimani', yon)) continue;
    const b = w.buildingAt(i, j)!;
    if (w.serviceConnected(b)) return;
    w.bulldoze([[i, j]]);
  }
}
