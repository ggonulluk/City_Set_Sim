import { describe, expect, it } from 'vitest';
import { Ray, type RayTuru } from '../src/data/raylar';
import { DURAK_TALEP } from '../src/data/durakTalep';
import type { Walker } from '../src/sim/traffic';
import { walkerPose } from '../src/sim/traffic';
import { World, Zone } from '../src/sim/world';
import { durakAnahtar } from '../src/sim/yolcu';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Cadde boyunca solda evler, sağda dükkânlar; hat caddenin güneyinde (tramvay caddenin üstünde). */
function kasaba(tur: RayTuru) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  const j = tur === Ray.Tramvay ? 30 : 31;
  w.placeRails(row(10, j, 36), tur);
  expect(w.placeStop(16, j)).toBe(true); expect(w.placeStop(38, j)).toBe(true);
  w.zoneTiles(row(12, 29, 12), Zone.Residential); w.zoneTiles(row(34, 29, 10), Zone.Commercial);
  for (let k = 0; k < 12; k++) w.placeBuilding(12 + k, 29, 3);
  for (let k = 0; k < 10; k++) w.placeBuilding(34 + k, 29, 3);
  w.tick = 300; // 09.00
  return { w, a: durakAnahtar(w.idx(16, j), tur), b: durakAnahtar(w.idx(38, j), tur), j };
}
const kos = (w: World, sn: number, f?: () => void) => { for (let k = 0; k < sn * 10; k++) { w.step(); f?.(); } };
const hepsi = (w: World): Walker[] => [...w.traffic.walkers, ...w.traffic.yolcular.icinde.map((b) => b.p)];

describe('raylı durak yolcuları (SORULAR 169, 3. adım)', () => {
  for (const [ad, tur] of [['tren', Ray.Tren], ['tramvay', Ray.Tramvay], ['metro', Ray.Metro]] as [string, RayTuru][]) {
    it(`${ad}: aynı kişi yürür, bekler, biner, öbür durakta iner; sıçrama yok`, () => {
      const { w, a, j } = kasaba(tur), izler = new Map<number, string[]>(), son = new Map<number, [number, number]>(), P = { x: 0, z: 0, dx: 0, dz: 0 };
      let enCok = 0, tek = true, sicrama = 0, gorunen = 0, rayda = 0;
      kos(w, 130, () => {
        const l = hepsi(w), yer = new Map<number, [number, number]>();
        tek &&= new Set(l.map((p) => p.id)).size === l.length;
        for (const p of l) { const iz = izler.get(p.id) ?? izler.set(p.id, []).get(p.id)!; if (p.amac && iz[iz.length - 1] !== p.amac) iz.push(p.amac); }
        for (const p of w.traffic.walkers) {
          walkerPose(w, p, 0, P); yer.set(p.id, [P.x, P.z]);
          const e = son.get(p.id); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1]));
          if (p.hal === 'bekle') { if (!p.gizli) gorunen++; if (tur !== Ray.Metro && Math.abs(P.z - j - 0.5) < 0.3) rayda++; }
        }
        son.clear(); for (const [id, v] of yer) son.set(id, v);
        enCok = Math.max(enCok, w.traffic.yolcular.bekleyen(a));
      });
      expect(tek).toBe(true);
      expect([...izler.values()].some((s) => s.join() === 'rayYuru,rayBekler,rayBindi,rayIndi')).toBe(true);
      expect(enCok).toBeGreaterThan(0);
      expect(enCok).toBeLessThanOrEqual(DURAK_TALEP.figur);
      expect(sicrama).toBeLessThan(0.2);
      expect(rayda).toBe(0);
      if (tur === Ray.Metro) expect(gorunen).toBe(0); else expect(gorunen).toBeGreaterThan(0);
      expect(w.traffic.yolcular.bugunBinen(a)).toBeGreaterThan(0);
    });
  }

  it('yola bağlanmayan durak bildirilir, patika yola ulaşınca bildirim biter', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(8, 30, 40), 2); w.placeRails(row(10, 34, 30), Ray.Metro);
    expect(w.placeStop(16, 34)).toBe(true);
    const k = w.idx(16, 34), y = w.traffic.yolcular;
    expect(y.yolsuz(k)).toBe(true);
    w.placePaths([[16, 33], [16, 32]]); expect(y.yolsuz(k)).toBe(true);
    w.placePaths([[16, 31]]); expect(y.yolsuz(k)).toBe(false);
    expect(y.yolsuz(w.idx(20, 34))).toBe(false); // durak olmayan kare
  });

  it('hat değişince trendeki yolcu kaybolmaz; durak yıkılınca bekleyen eve döner', () => {
    const { w, a, j } = kasaba(Ray.Tren), y = w.traffic.yolcular;
    for (let k = 0; k < 2000 && !y.icinde.length; k++) w.step();
    const id = y.icinde[0].p.id;
    w.placeRails([[46, j], [47, j]], Ray.Tren); w.step(); w.step();
    expect(w.traffic.walkers.some((p) => p.id === id && p.amac === 'rayIndi')).toBe(true);
    for (let k = 0; k < 2000 && !y.bekleyen(a); k++) w.step();
    expect(y.bekleyen(a)).toBeGreaterThan(0);
    w.bulldoze([[16, j]]); kos(w, 60);
    expect(w.traffic.walkers.filter((p) => p.durak !== undefined).length).toBe(0);
  });
});
