import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone, type ZoneType } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';

/**
 * Bütçe planı 3. adım (docs/plan-butce.md): denge bekçisi. Vergi oranı, turizm ya da bakım değişince
 * bu aralıklar bozulursa oyunun zorluğu da değişmiş demektir: önce plandaki hedefleri güncelle.
 */
const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const col = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);
/** SORULAR 170: dengeli şehirde depoda mal beklemez, Sim yardımı vergiyi azaltmaz. */
const depoYok = (w: World) => { w.zincirZor = true; expect(w.budgetPerDay().depo).toBe(0); };
const net = (w: World) => { const b = w.budgetPerDay(); return b.gelir - b.gider; };

function ilkSehir(dengeli: boolean): World {
  const w = new World(5, 64, { flat: true });
  w.mode = 'simulasyon'; w.terrain.trees = []; w.missions.index = 999;
  w.placeRoads(row(10, 30, 40), 2);
  for (const i of [10, 20, 30, 40, 49]) w.placeRoads(col(i, 24, 13), 1);
  for (let j = 25; j <= 29; j++) w.zoneTiles(row(11, j, 18), Zone.Residential);
  if (dengeli) {
    for (let j = 25; j <= 27; j++) w.zoneTiles(row(31, j, 8), Zone.Commercial);
    for (let j = 25; j <= 29; j++) w.zoneTiles(row(41, j, 8), Zone.Industrial);
  }
  for (const [i, j, id] of [[31, 31, 'okul'], [34, 31, 'polis'], [37, 31, 'itfaiye'], [41, 31, 'sukulesi'], [42, 31, 'ruzgar'], [44, 31, 'park']] as const) expect(w.placeService(i, j, id)).toBe(true);
  for (let k = 0; k < TICKS_PER_HOUR * 6; k++) w.step();
  return w;
}

/** 1.000 kişilik orta şehir: binalar elle, 14 temel hizmet. */
function ortaSehir(): World {
  const w = new World(5, 64, { flat: true });
  w.mode = 'simulasyon'; w.terrain.trees = []; w.missions.index = 999;
  for (const j of [14, 22, 30, 38, 46]) w.placeRoads(row(6, j, 52), 2);
  for (const i of [6, 57]) w.placeRoads(col(i, 14, 33), 2);
  const koy = (j: number, z: ZoneType, lv: 1 | 2 | 3, n: number) => { const t = row(8, j, n); w.zoneTiles(t, z); for (const [i] of t) w.placeBuilding(i, j, lv); };
  koy(13, Zone.Residential, 2, 40); koy(15, Zone.Residential, 3, 18);
  koy(21, Zone.Commercial, 3, 18); koy(23, Zone.Industrial, 3, 20);
  w.money = 1e7; w.step();
  const yerler: [number, number][] = [];
  for (const j of [31, 29, 37, 39]) for (let i = 8; i < 56; i++) yerler.push([i, j]);
  for (const id of ['okul', 'lise', 'hastane', 'polis', 'itfaiye', 'belediye', 'sukulesi', 'sukulesi', 'ruzgar', 'ruzgar', 'park', 'park', 'dondurma', 'sinema'] as const) {
    for (const [i, j] of yerler) if (w.placeService(i, j, id)) break;
  }
  w.step();
  return w;
}

describe('bütçe dengesi (bütçe planı 3. adım)', () => {
  it('yalnız ev kuran kasaba hafif eksi ve nedenini söyler', () => {
    const w = ilkSehir(false);
    const n = net(w);
    expect(n).toBeLessThan(0);
    expect(n).toBeGreaterThan(-400);
    expect(w.budgetPerDay().neden).toBe('isBekliyor');
  }, 60000);

  it('dengeli ilk şehir +300 ile +900 arası', () => {
    const w = ilkSehir(true);
    expect(net(w)).toBeGreaterThan(300);
    expect(net(w)).toBeLessThan(900);
    depoYok(w);
  }, 60000);

  it('1.000 kişilik orta şehir +1.000 ile +2.000 arası', () => {
    const w = ortaSehir();
    expect(w.population).toBeGreaterThan(950);
    expect(net(w)).toBeGreaterThan(1000);
    expect(net(w)).toBeLessThan(2000);
    depoYok(w);
  }, 60000);

  it('deneme şehri +4.000 ile +7.000 arası', () => {
    const w = buildDemoCity(); w.mode = 'simulasyon';
    expect(net(w)).toBeGreaterThan(4000);
    expect(net(w)).toBeLessThan(7000);
    depoYok(w);
  }, 60000);
});
