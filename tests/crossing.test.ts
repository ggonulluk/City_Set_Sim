import { describe, expect, it } from 'vitest';
import { Junction, World } from '../src/sim/world';
import type { Building } from '../src/sim/world';
import type { Walker } from '../src/sim/traffic';

const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);
const bld = (i: number, j: number) => ({ i, j, w: 1 }) as Building;

/** Rotadaki karşıya geçiş kareleri. */
function crossings(w: World, nodes: number[]): number[] {
  const out: number[] = [];
  for (let k = 0; k + 1 < nodes.length; k++) { const c = w.traffic.crossTile(nodes[k], nodes[k + 1]); if (c >= 0) out.push(c); }
  return out;
}

/** Yayalar ancak şehirde ev varsa yürür: bir ev koy. */
function home(w: World) {
  const b: Building = { id: 9999, i: 4, j: 4, zone: 1, level: 1, facing: 0, variant: 0, bornTick: 0 };
  w.buildings.set(w.idx(4, 4), b);
  w.version.buildings++;
}

function street() {
  const w = new World(3, 40, { flat: true });
  w.placeRoads(row(2, 20, 30), 1);
  home(w);
  w.step();
  return w;
}

const path = (w: World, a: Building, b: Building, from: number, to: number): number[] =>
  (w.traffic as unknown as { walkPath(a: Building, f: number, b: Building, t: number): number[] }).walkPath(a, from, b, to);

describe('yaya geçişleri', () => {
  it('geçit yoksa olduğu yerden karşıya geçer, geçit varsa yalnızca geçitten', () => {
    const w = street();
    const from = w.idx(10, 20);
    const p0 = path(w, bld(10, 19), bld(10, 21), from, from);
    expect(crossings(w, p0)).toEqual([from]);
    w.placeDecor([[13, 20]], 'gecit');
    const p1 = path(w, bld(10, 19), bld(10, 21), from, from);
    expect(crossings(w, p1)).toEqual([w.idx(13, 20)]);
  });

  it('aynı kaldırımda yürüyen karşıya geçmez', () => {
    const w = street();
    const p = path(w, bld(5, 19), bld(12, 19), w.idx(5, 20), w.idx(12, 20));
    expect(crossings(w, p)).toEqual([]);
  });

  it('geçitte bekleyen yayaya araçlar yol verir', () => {
    const w = street();
    w.placeDecor([[13, 20]], 'gecit');
    const k = w.idx(13, 20);
    const nodes = path(w, bld(13, 19), bld(13, 21), k, k);
    const p: Walker = { id: 1, nodes, k: 0, t: 0, cur: k, color: 0, wait: 0, crossing: -1 };
    w.traffic.walkers = [p];
    w.traffic.maxWalkers = 1;
    let blocked = false;
    for (let n = 0; n < 5; n++) { w.step(); blocked ||= w.traffic.pedBlocks(k); }
    expect(blocked).toBe(true);
  });

  it.each([Junction.Light, Junction.Akilli])('ışıklı kavşakta (%i) yaya kendi yeşilini bekler, o sırada araçlara kırmızı', (tur) => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(2, 20, 30), 1);
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [20, 2 + k] as [number, number]), 1);
    w.akademi.add('sinyal');
    w.setJunctions([[20, 20]], tur);
    home(w);
    w.step();
    const k = w.idx(20, 20);
    // Kuzeybatı köşesinden kuzeydoğu köşesine: kuzey kolunu keser
    const p: Walker = { id: 1, nodes: [k * 4, k * 4 + 1, (k + 1) * 4], k: 0, t: 0, cur: k, color: 0, wait: 0, crossing: -1 };
    w.traffic.walkers = [p];
    w.traffic.maxWalkers = 1;
    let startedOn = 99;
    for (let n = 0; n < 400 && startedOn === 99; n++) {
      w.step();
      if (p.crossing === k) startedOn = w.traffic.lightAxis(k);
    }
    expect(startedOn).toBe(-2);
  });
});

describe('banket (Not 103)', () => {
  const bulvar = () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(row(0, 20, 40), 3);
    home(w);
    w.step();
    return w;
  };
  it('bulvarın ortasından karşıya geçilmez; geçit varsa oradan', () => {
    const w = bulvar();
    const from = w.idx(10, 20);
    // ortadan geçemez: yolun ucundan dolaşır (banket yol bitince biter)
    const p0 = path(w, bld(10, 19), bld(10, 21), from, from);
    expect(crossings(w, p0)).toEqual([]);
    expect(p0.length).toBeGreaterThan(30);
    w.placeDecor([[14, 20]], 'gecit');
    const p = path(w, bld(10, 19), bld(10, 21), from, from);
    expect(crossings(w, p)).toEqual([w.idx(14, 20)]);
  });
  it('kavşakta karşıya geçilir', () => {
    const w = bulvar();
    w.placeRoads([[16, 21], [16, 22], [16, 23]], 1);
    w.step();
    const from = w.idx(10, 20);
    const p = path(w, bld(10, 19), bld(10, 21), from, from);
    expect(crossings(w, p)).toContain(w.idx(16, 20));
  });
  it('sokakta banket yok', () => {
    const w = street();
    const from = w.idx(10, 20);
    expect(path(w, bld(10, 19), bld(10, 21), from, from)).not.toBeNull();
  });
});
