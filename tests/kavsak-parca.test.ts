import { describe, expect, it } from 'vitest';
import { Junction, World, Zone, type Building } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { KAVSAK_PARCA, kavsakPlan, type KavsakParca } from '../src/sim/kavsakParca';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};
function put(w: World, i: number, j: number, zone: 1 | 2 | 3, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone, level, facing: 0, variant: 0, bornTick: 0 };
  w.zones[w.idx(i, j)] = zone; w.buildings.set(w.idx(i, j), b); w.version.buildings++;
}
/** Artı biçimli iki cadde; batıda ve kuzeyde evler, doğuda ve güneyde iş (traffic.test.ts ile aynı). */
function cross() {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(4, 24, 44, 24), RoadType.Cadde);
  w.placeRoads(line(24, 4, 24, 44), RoadType.Cadde);
  for (let k = 4; k <= 18; k++) {
    put(w, k, 23, Zone.Residential, 3); put(w, 23, k, Zone.Residential, 3);
    put(w, 48 - k, 25, Zone.Industrial, 3); put(w, 25, 48 - k, Zone.Industrial, 3);
  }
  w.zones.fill(0);
  return w;
}
const run = (w: World, n: number) => { for (let k = 0; k < n; k++) w.step(); return w.traffic; };

describe('hazır kavşak parçaları (Not 107)', () => {
  it('akademi dersi bitmeden kurulmaz', () => {
    const w = new World(1, 48, { flat: true });
    expect(w.placeKavsakParca(KAVSAK_PARCA.Yonca, 24, 24, 0, RoadType.Cadde)).toBe(0);
    expect(w.refused).toBe('akademi');
    w.akademi.add('trafik');
    w.refused = null;
    expect(w.placeKavsakParca(KAVSAK_PARCA.Yonca, 24, 24, 0, RoadType.Cadde)).toBeGreaterThan(0);
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.akademi.has('trafik')).toBe(true);
  });

  for (const tur of [3, 4, 5] as KavsakParca[]) it(`parça ${tur}: ortada dönüşsüz köprü, kollarda rampa, dört yönden dört yöne yol`, () => {
    const w = new World(1, 48, { flat: true });
    w.akademi.add('trafik');
    expect(w.placeKavsakParca(tur, 24, 24, 0, RoadType.Cadde)).toBeGreaterThan(0);
    const c = w.idx(24, 24);
    expect(w.junctions[c]).toBe(Junction.Katli);
    expect(w.katliDuzMu(c)).toBe(true);
    const p = kavsakPlan(tur, 24, 24, 0);
    for (const [i, j] of p.rampalar) expect(w.junctions[w.idx(i, j)]).toBe(Junction.Rampa);
    const L = p.yari, uclar = [w.idx(24 - L, 24), w.idx(24 + L, 24), w.idx(24, 24 - L), w.idx(24, 24 + L)];
    // Yarım yonca yalnızca iki çeyrekte döner; ötekiler en az birinden dolaşarak ulaşır
    for (const a of uclar) for (const b of uclar) if (a !== b) expect(w.traffic.route(a, b), `${a}->${b}`).not.toBeNull();
  });

  it('yoğun artı kavşakta yonca ve yarım yonca ışıktan çok araç geçirir, gecikme az', () => {
    const isik = cross(); isik.setJunctions([[24, 24]], Junction.Light);
    const ti = run(isik, 2000);
    const sonuc: Record<number, [number, number]> = {};
    for (const tur of [KAVSAK_PARCA.YarimYonca, KAVSAK_PARCA.Yonca] as KavsakParca[]) {
      const w = cross(); w.akademi.add('trafik');
      w.placeKavsakParca(tur, 24, 24, 0, RoadType.Cadde);
      const t = run(w, 2000);
      sonuc[tur] = [t.tripsDone, t.delayRatio];
      expect(t.tripsDone).toBeGreaterThan(ti.tripsDone * 1.2);
      expect(t.delayRatio).toBeLessThan(ti.delayRatio);
    }
  });
});
