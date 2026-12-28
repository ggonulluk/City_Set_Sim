import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { Tile, tileAt } from '../src/sim/terrain';

it('hazır şehirde ince dere ve yaya geçitleri var', () => {
  const w = buildDemoCity();
  expect(w.terrain.streams.reduce((a, b) => a + b, 0)).toBeGreaterThan(10);
  expect(w.crossings.reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(4);
  // Raylar: tren (hemzemin geçitli), tramvay ve metro hatları çalışıyor
  const kinds = new Set(w.railNet.activeLines.map((l) => l.kind));
  expect([...kinds].sort()).toEqual([1, 2, 3]);
  expect(w.railNet.activeLines.some((l) => l.crossIdx.length > 0)).toBe(true);
});

it('hazır şehirde her öğeden var', () => {
  const t0 = performance.now();
  const w = buildDemoCity();
  const ms = performance.now() - t0;
  const roadTypes = new Set<number>(), junctions = new Set<number>(), levels = new Set<number>(), zones = new Set<number>();
  let bridges = 0;
  for (let j = 0; j < w.size; j++) for (let i = 0; i < w.size; i++) {
    const k = w.idx(i, j);
    if (w.roads[k]) { roadTypes.add(w.roads[k]); if (tileAt(w.terrain, i, j) === Tile.Water) bridges++; }
    if (w.isJunction(i, j)) junctions.add(w.junctions[k]);
  }
  for (const b of w.buildings.values()) { if (b.service) continue; levels.add(b.level); zones.add(b.zone); }
  console.log(`hazır şehir: ${ms.toFixed(0)} ms, bina ${w.buildings.size}, nüfus ${w.population}, köprü ${bridges}, araç ${w.traffic.cars.length}`);
  expect(w.otobusDuraklari().length).toBe(5); // SORULAR 169 + 236 (evsiz iskelenin yanında)
  expect(w.yayaUstleri().length).toBe(2); // bulvarda ve otoyolda (SORULAR 230)
  expect(w.traffic.otobusTurlari.length).toBeGreaterThan(0);
  expect([...roadTypes].sort()).toEqual([1, 2, 3, 8]);
  expect([...junctions].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  // Not 107: hazır kavşak (dönüşsüz köprü + rampalar)
  expect(w.akademi.has('trafik')).toBe(true);
  expect(w.junctions.some((v, k) => v === 3 && w.katliDuzMu(k))).toBe(true);
  expect([...levels].sort()).toEqual([1, 2, 3]);
  expect([...zones].sort()).toEqual([1, 2, 3]);
  expect(bridges).toBeGreaterThan(0);
  expect(w.kopruTur.some((x, k) => x && w.roads[k])).toBe(true); // Not 125: türü seçilmiş köprü
  expect(w.viaduct.some((v) => (v & 4) !== 0)).toBe(true);
  expect(w.plan.numaralar.length).toBe(3); // bölge planı (Not 112)
  expect(w.tekYon.some((v, k) => v && w.roads[k])).toBe(true); // tek yön (Not 90)
  expect(w.ulasilamayanlar()).toEqual([]);
  expect(w.bikes.some((v, k) => v && w.roads[k]) && w.bikes.some((v, k) => v && w.paths[k])).toBe(true); // bisiklet şeridi ve patikası (Not 41)
  expect(w.terrain.paint?.includes(5) && w.terrain.paint?.includes(1)).toBe(true); // çöl ve kar boyası (Not 39) // üst geçit, altından yol geçiyor (Not 38)
  expect(w.terrain.paintFine?.includes(4)).toBe(true); // serbest boya: kıvrımlı kum şeridi (Not 43)
  expect(w.vapurlar.length).toBe(1); // vapur hattı (Not 64)
  expect(w.buildings.size).toBeGreaterThan(300);
  expect(w.traffic.cars.length).toBeGreaterThan(20);
});

it('hazır şehirde her hizmet binasından bir tane var', async () => {
  const { HIZMET_SIRASI, hizmetVar } = await import('../src/data/hizmetler');
  const w = buildDemoCity();
  const have = new Set([...w.buildings.values()].filter((b) => b.service).map((b) => b.service));
  // Liman yalnızca gemi yolu olan haritada kurulur (Not 74; deneme haritası vadide geniş su yok)
  w.gemi.guncelle(w);
  expect([...have].sort()).toEqual(HIZMET_SIRASI.filter((id) => hizmetVar(id, 'gunumuz') && (id !== 'liman' || w.gemi.yol)).sort());
  expect(new Set(w.events.list.map((e) => e.tur)).size).toBe(8); // (+ gönüllü günü) her türden olay (Not 12: ördek, valiz, balon)
  expect(w.events.list.some((e) => e.tur === 'balon' && e.durum === 'bekliyor')).toBe(true); // ekip seçimi
  expect(w.blocked.size).toBeGreaterThan(0); // hizmet bekleyen binalar var: çocuk için çözülecek sorun
  expect(w.gida.ekmek).toBeGreaterThan(0); // gıda zinciri çalışıyor (Not 8)
});

it('hazır şehirde her süsten var', async () => {
  const { SUS_SIRASI, SUSLAR } = await import('../src/data/suslar');
  const w = buildDemoCity();
  const have = new Set<string>();
  for (let j = 0; j < w.size; j++) for (let i = 0; i < w.size; i++) {
    for (const d of [w.decorAt(i, j), w.groundAt(i, j)]) if (d) have.add(d);
    if (w.hasCrossing(i, j)) have.add('gecit');
    if (w.lamps[w.idx(i, j)]) have.add('yolLambasi');
    if (w.setler[w.idx(i, j)]) have.add('kiyiSeti');
  }
  expect([...have].sort()).toEqual(SUS_SIRASI.filter((id) => !SUSLAR[id].harita && id !== 'kordonSade').sort()) /* İstanbul nesneleri kendi haritasında */;
});

import { buildDemoCity as build2 } from '../src/sim/demo';
describe('deneme şehri yoğunluk', () => {
  it('köy ve kasaba var, köyde gökdelen yok', () => {
    const w = build2();
    const rural = [...w.buildings.values()].filter((b) => b.zone && w.density[w.idx(b.i, b.j)] === 2);
    const town = [...w.buildings.values()].filter((b) => b.zone && w.density[w.idx(b.i, b.j)] === 1);
    expect(rural.length).toBeGreaterThan(5);
    expect(town.length).toBeGreaterThan(3);
    expect(rural.every((b) => b.level === 1)).toBe(true);
    expect(town.every((b) => b.level <= 2)).toBe(true);
    expect(new Set(rural.map((b) => b.zone)).size).toBeGreaterThan(1);
  });
});

describe('deneme şehri dağ ormanı', () => {
  it('kaya ve kar karelerinde ağaç var (Not 33)', () => {
    const w = build2();
    const N = w.size;
    const high = w.terrain.trees.filter((tr) => { const t = w.terrain.tiles[Math.floor(tr.z) * N + Math.floor(tr.x)]; return t === Tile.Rock || t === Tile.Snow; });
    expect(high.length).toBeGreaterThan(20);
  });
});


it('kuzey ile güney arasındaki tek bağlantı dar değil, trafik akıyor (SORULAR 234)', () => {
  const w = buildDemoCity();
  for (let j = 10; j <= 28; j++) expect(w.roads[w.idx(34, j)]).not.toBe(1);
  for (let k = 0; k < 900; k++) w.step();
  const bas = w.traffic.tripsDone;
  for (let k = 0; k < 900; k++) w.step();
  expect(w.traffic.tripsDone - bas).toBeGreaterThan(200); // dar sokakla yaklaşık 145
});
