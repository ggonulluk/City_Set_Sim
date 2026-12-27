import { describe, expect, it } from 'vitest';
import { Junction, World } from '../src/sim/world';
import { Tile } from '../src/sim/terrain';
import { Ray } from '../src/data/raylar';
import { KATLI, RoadType } from '../src/data/yollar';
import { buildDemoCity } from '../src/sim/demo';

const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);
const col = (i: number, j0: number, n: number) => Array.from({ length: n }, (_, k) => [i, j0 + k] as [number, number]);

describe('katlı kavşak', () => {
  it('kavşağa konur; üst eksen büyük yol, yanlarında rampa yüksekliği', () => {
    const w = new World(3, 32, { flat: true });
    w.placeRoads(row(2, 10, 20), RoadType.Bulvar);
    w.placeRoads(col(10, 2, 20), RoadType.Sokak);
    expect(w.canSetJunction(10, 10, Junction.Katli)).toBe(true);
    expect(w.canSetJunction(5, 10, Junction.Katli)).toBe(false); // kavşak değil
    expect(w.setJunctions([[10, 10]], Junction.Katli)).toBe(1);
    expect(w.overAxis(10, 10)).toBe(1); // bulvar doğu-batı, üstten geçer
    expect(w.katliLift(10.5, 10.5, 1)).toBeCloseTo(KATLI.yukseklik);
    expect(w.katliLift(10.5, 10.5, 0)).toBe(0); // sokak alttan
    expect(w.katliLift(9.5, 10.5, 1)).toBeCloseTo(KATLI.yukseklik / 2); // rampa
    expect(w.katliLift(8.5, 10.5, 1)).toBe(0);
  });

  it('hemzemin geçide konunca yol rayın üstünden geçer: bariyer inmez', () => {
    const w = new World(5, 40, { flat: true });
    w.placeRails(row(5, 10, 20), Ray.Tren);
    w.placeStop(6, 10); w.placeStop(23, 10);
    w.placeRoads(col(15, 2, 20), RoadType.Cadde);
    const k = w.idx(15, 10);
    expect(w.railNet.activeLines[0].crossIdx.length).toBe(1);
    let closed = false;
    for (let n = 0; n < 600 && !closed; n++) { w.step(); closed = w.railNet.closedCrossing(k); }
    expect(closed).toBe(true);
    expect(w.setJunctions([[15, 10]], Junction.Katli)).toBe(1);
    w.step();
    expect(w.railNet.activeLines[0].crossIdx.length).toBe(0);
    for (let n = 0; n < 600; n++) { w.step(); expect(w.railNet.closedCrossing(k)).toBe(false); }
  });
});

it('raydan sonra yapılan yolda da bariyer iner, yol kalkınca geçit de kalkar; trenler yerinden oynamaz (SORULAR 242)', () => {
  const w = new World(5, 40, { flat: true });
  w.placeRails(row(5, 10, 20), Ray.Tren);
  w.placeStop(6, 10); w.placeStop(23, 10);
  for (let n = 0; n < 60; n++) w.step();
  const once = w.railNet.trains.map((t) => t.s);
  w.placeRoads(col(15, 2, 20), RoadType.Cadde);
  expect(w.railNet.activeLines[0].crossIdx.length).toBe(1);
  expect(w.railNet.trains.map((t) => t.s)).toEqual(once);
  let closed = false;
  for (let n = 0; n < 900 && !closed; n++) { w.step(); closed = w.railNet.closedCrossing(w.idx(15, 10)); }
  expect(closed).toBe(true);
  w.bulldoze([[15, 10]]);
  expect(w.railNet.activeLines.every((l) => l.crossIdx.length === 0)).toBe(true);
});

describe('tünel', () => {
  /** Ortada kayalık bir sırt; iki yanında yol. */
  function ridge() {
    const w = new World(7, 40, { flat: true });
    for (let j = 0; j < 40; j++) for (let i = 15; i < 22; i++) w.terrain.tiles[j * 40 + i] = Tile.Rock;
    w.placeRoads(row(3, 20, 12), RoadType.Cadde); // 3..14
    w.placeRoads(row(23, 20, 12), RoadType.Cadde); // 23..34
    return w;
  }

  it('kayanın içinden yol açar, iki yakayı bağlar', () => {
    const w = ridge();
    expect(w.canRoad(17, 20)).toBe(false); // kayaya yol olmaz
    expect(w.traffic.route(w.idx(4, 20), w.idx(30, 20))).toBeNull();
    const line = row(14, 20, 10); // 14..23: ağızlar var olan yollar
    expect(w.tunnelOk(line)).toBe(true);
    expect(w.placeTunnel(line)).toBe(10);
    expect(w.tunnels[w.idx(17, 20)]).toBe(3);
    expect(w.tunnels[w.idx(14, 20)]).toBe(0);
    expect(w.traffic.route(w.idx(4, 20), w.idx(30, 20))).not.toBeNull();
  });

  it('düz olmalı, suya ve binaya giremez; tünel üstündeki kare yol sayılmaz', () => {
    const w = ridge();
    expect(w.tunnelOk([[14, 20], [15, 20], [15, 21], [16, 21]])).toBe(false);
    w.placeTunnel(row(14, 20, 10));
    expect(w.surfaceRoad(17, 20)).toBe(false);
    expect(w.roadFacing(17, 21)).toBe(-1); // tünelin yanındaki kare yola bakmaz
  });

  it('kayıtta kalır; bir karesi yıkılınca bütün tünel gider, ağızlar kalır', () => {
    const w = ridge();
    w.placeTunnel(row(14, 20, 10));
    const back = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(back.tunnels[back.idx(18, 20)]).toBe(3);
    expect(w.bulldoze([[18, 20]])).toBe(1);
    for (let i = 15; i <= 22; i++) expect(w.isRoad(i, 20)).toBe(false);
    expect(w.isRoad(14, 20)).toBe(true);
  });
});

describe('deneme şehri', () => {
  it('katlı kavşak, köprülü tren geçidi ve iki yolu bağlayan tünel var', () => {
    const w = buildDemoCity(), N = w.size;
    const katli = [...w.junctions.keys()].filter((k) => w.junctions[k] === Junction.Katli);
    expect(katli.some((k) => w.levelCrossing(k % N, Math.floor(k / N)))).toBe(true);
    expect(katli.some((k) => w.isJunction(k % N, Math.floor(k / N)))).toBe(true);
    const t = [...w.tunnels.keys()].filter((k) => w.tunnels[k]);
    expect(t.length).toBeGreaterThan(2);
  });
});
