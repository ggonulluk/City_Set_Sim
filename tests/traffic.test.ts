import { describe, expect, it } from 'vitest';
import { World, Zone, type Building } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { pose } from '../src/sim/traffic';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};

/** Binaları doğrudan yerleştir (büyümeyi beklemeden). */
function put(w: World, i: number, j: number, zone: 1 | 2 | 3, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone, level, facing: 0, variant: 0, bornTick: 0 };
  w.zones[w.idx(i, j)] = zone;
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
}

/**
 * Batıda konut mahallesi, doğuda sanayi; aralarında tek bir sokak.
 * variant: 'tek' | 'alternatif' (ikinci paralel yol) | 'bulvar' (yolu yükselt)
 */
function corridor(variant: 'tek' | 'alternatif' | 'bulvar') {
  const w = new World(1, 48, { flat: true });
  // Mahalle yolları geniş (bulvar): darboğaz yalnızca aradaki bağlantı olsun.
  w.placeRoads(line(4, 10, 4, 30), RoadType.Bulvar);
  w.placeRoads(line(40, 10, 40, 30), RoadType.Bulvar);
  // Bağlantı
  w.placeRoads(line(5, 20, 39, 20), variant === 'bulvar' ? RoadType.Bulvar : RoadType.Sokak);
  if (variant === 'alternatif') {
    w.placeRoads(line(5, 12, 39, 12));
    w.placeRoads(line(5, 28, 39, 28));
  }
  for (let j = 10; j <= 30; j++) {
    put(w, 3, j, Zone.Residential, 3);
    put(w, 2, j, Zone.Residential, 1);
    put(w, 41, j, Zone.Industrial, 3);
    put(w, 42, j, Zone.Industrial, 3);
  }
  // Büyüme olmasın: bölgeleri temizle (binalar kalır)
  w.zones.fill(0);
  return w;
}

function run(w: World, ticks: number) {
  for (let k = 0; k < ticks; k++) w.step();
  return w.traffic;
}

describe('rota bulma', () => {
  it('bağlı yollarda rota bulur, kopuk yolda bulamaz', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(line(2, 5, 20, 5));
    w.placeRoads(line(20, 5, 20, 15));
    w.placeRoads(line(25, 5, 28, 5));
    const r = w.traffic.route(w.idx(2, 5), w.idx(20, 15))!;
    expect(r.length).toBe(29);
    expect(w.traffic.route(w.idx(2, 5), w.idx(28, 5))).toBeNull();
  });

  it('daha hızlı yol uzun da olsa tercih edilir', () => {
    const w = new World(1, 32, { flat: true });
    // Kısa ama yavaş: düz sokak. Uzun ama hızlı: bulvar dolambacı.
    w.placeRoads(line(2, 10, 20, 10));
    w.placeRoads(line(2, 11, 2, 12), RoadType.Bulvar);
    w.placeRoads(line(2, 12, 20, 12), RoadType.Bulvar);
    w.placeRoads(line(20, 11, 20, 11), RoadType.Bulvar);
    const r = w.traffic.route(w.idx(2, 10), w.idx(20, 10))!;
    expect(r).toContain(w.idx(10, 12));
  });

  it('yol türü yükseltilebilir', () => {
    const w = new World(1, 32, { flat: true });
    expect(w.placeRoads(line(2, 5, 10, 5))).toBe(9);
    expect(w.placeRoads(line(2, 5, 10, 5), RoadType.Cadde)).toBe(9);
    expect(w.roadType(5, 5)).toBe(RoadType.Cadde);
    expect(w.placeRoads(line(2, 5, 10, 5), RoadType.Cadde)).toBe(0);
  });
});

describe('trafik', () => {
  it('kalabalık tek yol sıkışır', () => {
    const tr = run(corridor('tek'), 1500);
    expect(tr.delayRatio).toBeGreaterThan(1.5);
  });

  it('alternatif yol eklenince trafik rahatlar', () => {
    const tek = run(corridor('tek'), 1500).avgTripTime;
    const alt = run(corridor('alternatif'), 1500).avgTripTime;
    expect(alt).toBeLessThan(tek * 0.8);
  });

  it('yolu bulvara çevirmek trafiği rahatlatır', () => {
    // Karşılaştırma gerçek yolculuk süresiyle (bulvar ideal süreyi de kısaltır).
    const tek = run(corridor('tek'), 1500).avgTripTime;
    const bul = run(corridor('bulvar'), 1500).avgTripTime;
    expect(bul).toBeLessThan(tek * 0.8);
  });

  it('araçlar kuyrukta birbirinin içinden geçmez', () => {
    const w = corridor('tek');
    let pairs = 0, overlaps = 0;
    for (let n = 0; n < 1000; n++) {
      w.step();
      if (n % 100) continue;
      const groups = new Map<string, number[]>();
      for (const c of w.traffic.cars) {
        if (c.k + 1 >= c.path.length) continue;
        const lanes = w.roads[c.path[c.k]] === RoadType.Bulvar ? 2 : 1;
        const key = `${c.path[c.k]}>${c.path[c.k + 1]}:${c.lane % lanes}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(c.t);
      }
      for (const ts of groups.values()) {
        ts.sort((a, b) => a - b);
        for (let k = 1; k < ts.length; k++) { pairs++; if (ts[k] - ts[k - 1] < 0.3) overlaps++; }
      }
    }
    expect(pairs).toBeGreaterThan(50);
    expect(overlaps / pairs).toBeLessThan(0.02);
  });
});

describe('araç konumu', () => {
  it('düz giderken sağ şeritte kalır, dönüşte kavis çizer', () => {
    const N = 10, out = { x: 0, z: 0, dx: 0, dz: 0 };
    // Doğuya (+x) düz: sağ taraf +z
    pose(N, 11, 12, 13, 0.5, 0.2, out);
    expect(out.x).toBeCloseTo(2.5);
    expect(out.z).toBeCloseTo(1.7);
    // Doğudan güneye (+z) dönüş: ortada kavis
    pose(N, 11, 12, 22, 0.5, 0.2, out);
    expect(out.x).toBeLessThan(2.5);
    expect(out.z).toBeGreaterThan(1.5);
  });
});
