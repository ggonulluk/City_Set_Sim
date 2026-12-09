import { expect, it } from 'vitest';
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
  expect([...roadTypes].sort()).toEqual([1, 2, 3]);
  expect([...junctions].sort()).toEqual([0, 1, 2, 3]);
  expect([...levels].sort()).toEqual([1, 2, 3]);
  expect([...zones].sort()).toEqual([1, 2, 3]);
  expect(bridges).toBeGreaterThan(0);
  expect(w.buildings.size).toBeGreaterThan(300);
  expect(w.traffic.cars.length).toBeGreaterThan(20);
});

it('hazır şehirde her hizmet binasından bir tane var', async () => {
  const { HIZMET_SIRASI } = await import('../src/data/hizmetler');
  const w = buildDemoCity();
  const have = new Set([...w.buildings.values()].filter((b) => b.service).map((b) => b.service));
  expect([...have].sort()).toEqual([...HIZMET_SIRASI].sort());
  expect(new Set(w.events.list.map((e) => e.tur)).size).toBe(4); // her türden olay
  expect(w.blocked.size).toBeGreaterThan(0); // hizmet bekleyen binalar var: çocuk için çözülecek sorun
});

it('hazır şehirde her süsten var', async () => {
  const { SUS_SIRASI } = await import('../src/data/suslar');
  const w = buildDemoCity();
  const have = new Set<string>();
  for (let j = 0; j < w.size; j++) for (let i = 0; i < w.size; i++) {
    for (const d of [w.decorAt(i, j), w.groundAt(i, j)]) if (d) have.add(d);
    if (w.hasCrossing(i, j)) have.add('gecit');
    if (w.lamps[w.idx(i, j)]) have.add('yolLambasi');
  }
  expect([...have].sort()).toEqual([...SUS_SIRASI].sort());
});
