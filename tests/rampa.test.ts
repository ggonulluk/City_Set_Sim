import { describe, expect, it } from 'vitest';
import { Junction, World, Zone, type Building } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { rampaAna } from '../src/sim/rampa';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};

function put(w: World, i: number, j: number, zone: 1 | 2 | 3, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone, level, facing: 0, variant: 0, bornTick: 0 };
  w.zones[w.idx(i, j)] = zone;
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
}

/** Doğu-batı bulvar (yoğun), kuzeyden bağlanan sokak: T kavşak (24, 24). */
function tee(junction: number) {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(4, 24, 44, 24), RoadType.Bulvar);
  w.placeRoads(line(24, 6, 24, 23), RoadType.Sokak);
  for (let k = 4; k <= 20; k++) { put(w, k, 23, Zone.Residential, 3); put(w, k, 25, Zone.Residential, 3); }
  for (let k = 8; k <= 20; k++) put(w, 23, k, Zone.Residential, 2);
  for (let k = 28; k <= 44; k++) { put(w, k, 25, Zone.Industrial, 3); put(w, k, 23, Zone.Industrial, 3); }
  w.zones.fill(0);
  w.setJunctions([[24, 24]], junction);
  return w;
}

function run(w: World, ticks: number) {
  for (let k = 0; k < ticks; k++) w.step();
  return w.traffic;
}

describe('katılım rampası (Not 90b)', () => {
  it('ana eksen daha çok bağlantılı ve büyük yoldur', () => {
    const w = tee(Junction.Rampa);
    expect(rampaAna(w.size, w.roads, w.idx(24, 24))).toBe(1); // doğu-batı bulvar
    expect(w.junctions[w.idx(24, 24)]).toBe(Junction.Rampa);
  });

  it('yalnızca kavşak karesine konur ve kayıtta kalır', () => {
    const w = tee(Junction.Yield);
    expect(w.canSetJunction(10, 24, Junction.Rampa)).toBe(false);
    expect(w.canSetJunction(24, 24, Junction.Rampa)).toBe(true);
    w.setJunctions([[24, 24]], Junction.Rampa);
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.junctions[b.idx(24, 24)]).toBe(Junction.Rampa);
  });

  it('yoğun ana yolda rampa, yol verden fazla araç geçirir', () => {
    const yol = run(tee(Junction.Yield), 2000).tripsDone;
    const rampa = run(tee(Junction.Rampa), 2000).tripsDone;
    expect(rampa).toBeGreaterThan(yol * 1.1);
  });
});
