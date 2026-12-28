import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { istekYeri, yerOrtasi } from '../src/sim/istekYeri';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Uzun yol: batıda evler, doğu ucu boş. */
function kasaba() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(2, 30, 60), 1);
  w.zoneTiles(row(4, 29, 12), Zone.Residential);
  for (let k = 0; k < 12; k++) w.placeBuilding(4 + k, 29, 1);
  return w;
}

describe('istek kartında 📍 Nereye? (SORULAR 277)', () => {
  it('fabrika evlerden uzağa, dükkân evlerin yakınına önerilir; gösterilen her yere boyanır', () => {
    const w = kasaba();
    for (const [b, z] of [['i', Zone.Industrial], ['c', Zone.Commercial]] as const) {
      const y = istekYeri(w, b);
      expect(y.durum).toBe('iyi');
      for (const l of y.yerler) for (const k of l) {
        const i = k % 64, j = Math.floor(k / 64), uz = Math.min(...[...w.buildings.values()].map((e) => Math.max(Math.abs(e.i - i), Math.abs(e.j - j))));
        if (b === 'i') expect(uz).toBeGreaterThan(2); else expect(uz).toBeLessThanOrEqual(4);
        expect(w.canZone(i, j, z) && w.roadFacing(i, j) >= 0).toBe(true);
      }
      expect(y.yerler[0]).toContain(w.idx(...yerOrtasi(64, y.yerler[0])));
    }
  });

  it('iş ve hizmet yokken evin yeri “olur”, gelince “iyi”', () => {
    const w = kasaba();
    expect(istekYeri(w, 'r').durum).toBe('olur');
    w.zoneTiles(row(18, 29, 3), Zone.Commercial);
    for (let k = 0; k < 3; k++) w.placeBuilding(18 + k, 29, 1);
    expect(w.placeService(16, 31, 'okul')).toBe(true);
    expect(istekYeri(w, 'r').durum).toBe('iyi');
  });

  it('boyanmış boş yer varken önce o gösterilir; yol yoksa yol istenir', () => {
    const w = kasaba();
    w.zoneTiles(row(40, 29, 6), Zone.Residential);
    const y = istekYeri(w, 'r');
    expect(y.durum).toBe('dolacak');
    expect(y.yerler.flat().every((k) => w.zones[k] === Zone.Residential && !w.buildings.has(k))).toBe(true);
    // Dağınık tek kareler yer sayılmaz
    const d = kasaba();
    for (const i of [40, 44, 48, 52, 56]) d.zoneTiles([[i, 29]], Zone.Residential);
    expect(istekYeri(d, 'r').durum).toBe('olur');
    expect(istekYeri(new World(5, 64, { flat: true }), 'r')).toEqual({ durum: 'yok', yerler: [] });
  });

  it('başka iş için planlanan yer önerilmez; hesap şehri ve zarı değiştirmez', () => {
    const w = kasaba(), no = w.plan.yeni('Merkez', 1, 'merkez');
    const hepsi: [number, number][] = [];
    for (let j = 26; j < 35; j++) for (let i = 30; i < 64; i++) hepsi.push([i, j]);
    w.plan.boya(hepsi, no);
    const once = JSON.stringify(w.toSave());
    expect(istekYeri(w, 'i').yerler.flat().every((k) => w.plan.kare[k] !== no)).toBe(true);
    expect(JSON.stringify(w.toSave())).toBe(once);
  });

  it('ağaçsız yer ormandan önce gelir', () => {
    const w = kasaba();
    for (let j = 26; j < 35; j++) for (let i = 40; i < 62; i++) if (j !== 30) w.terrain.trees.push({ ...{ x: i + 0.5, z: j + 0.5 }, scale: 1, kind: 0 } as never);
    const agacli = new Set(w.terrain.trees.map((t) => w.idx(Math.floor(t.x), Math.floor(t.z))));
    expect(istekYeri(w, 'i').yerler[0].every((k) => !agacli.has(k))).toBe(true);
  });

  it('deneme şehrinde üç bölge için de hızlıca cevap verir', () => {
    const w = buildDemoCity(), t = performance.now();
    for (const b of ['r', 'c', 'i'] as const) { const y = istekYeri(w, b); expect(y.durum === 'yok').toBe(!y.yerler.length); }
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
