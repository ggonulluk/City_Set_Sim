import { describe, expect, it } from 'vitest';
import { TARAFTAR, TAKIM_RENK } from '../src/data/taraftar';
import { TAKIM_ADLARI, type SporId } from '../src/data/takim';
import { seyirYerleri } from '../src/sim/taraftar';
import { takipKart } from '../src/sim/takip';
import { World } from '../src/sim/world';

/** SORULAR 210: maç günü taraftarlar takımın tesisine yürür, izler, eve döner. */
function sehir(tesis: 'basketbol' | 'stadyum', spor: SporId, destek = false) {
  const w = new World(5, 40, { flat: true });
  w.placeRoads(Array.from({ length: 40 }, (_, i): [number, number] => [i, 20]), 1);
  expect(w.placeService(20, 21, tesis)).toBe(true);
  const kare: [number, number][] = [];
  for (let i = 12; i < 30; i++) for (const j of [18, 19]) kare.push([i, j]);
  w.zoneTiles(kare, 1, 0);
  for (const [i, j] of kare) w.buildings.set(w.idx(i, j), { id: 900 + i * 40 + j, i, j, zone: 1, level: 3, facing: 0, born: 0 } as never);
  w.version.buildings++;
  w.takimlar.set(spor, { saat: 999, ad: 2, haber: 0, ...(destek ? { destek } : {}) });
  w.events.sakin = 1e9;
  return { w, b: w.buildingAt(20, 21)! };
}
const saate = (w: World, gun: number, saat: number) => { w.tick = Math.round(((gun - 1) * 24 + saat - 7) * 150); };
const yur = (w: World, saat: number, her?: () => void) => { for (let k = 0; k < saat * 150; k++) { w.step(); her?.(); } };

describe('taraftarlar (SORULAR 210)', () => {
  it('sahanın çevresinde izler, maç bitince aynı kişiler eve döner', () => {
    const { w, b } = sehir('basketbol', 'basketbol');
    saate(w, 3, 14.5);
    yur(w, 4);
    const izleyen = w.traffic.walkers.filter((p) => p.hal === 'seyir');
    expect(izleyen.length).toBeGreaterThan(3);
    expect(w.traffic.taraftar.sayi(b)).toBeLessThanOrEqual(TARAFTAR.saha);
    expect(new Set(izleyen.map((p) => p.hedef!.join())).size).toBe(izleyen.length); // herkesin yeri ayrı
    expect(w.traffic.walkers.filter((p) => p.amac === 'yayaMac').length).toBeLessThanOrEqual(1); // geç kalan yok
    const kim = new Set(izleyen.map((p) => p.id));
    let donen = 0;
    yur(w, 1.8, () => { donen = Math.max(donen, w.traffic.walkers.filter((p) => kim.has(p.id) && (p.amac === 'yayaMacEv' || p.amac === 'yayaMacSevinc')).length); });
    expect(donen).toBeGreaterThan(3);
    expect(w.traffic.walkers.some((p) => p.hal === 'seyir')).toBe(false);
    yur(w, 3);
    expect(w.traffic.walkers.some((p) => p.taraftar)).toBe(false);
  });

  it('maçı olmayan gün, takım yokken ve erken saatte taraftar çıkmaz', () => {
    const bak = (gun: number, saat: number, takim = true) => {
      const { w } = sehir('basketbol', 'basketbol'); if (!takim) w.takimlar.clear();
      saate(w, gun, saat); let n = 0;
      yur(w, 2, () => { n += w.traffic.walkers.filter((p) => p.taraftar).length; });
      return n;
    };
    expect([bak(2, 15), bak(3, 10), bak(3, 15, false)]).toEqual([0, 0, 0]);
  });

  it('stadyumda içeri girer, bitince çıkar', () => {
    const { w } = sehir('stadyum', 'futbol');
    saate(w, 2, 16.8);
    yur(w, 4);
    const t = w.traffic.taraftar;
    expect(t.icerde.length).toBeGreaterThan(3);
    let donen = 0;
    yur(w, 1.5, () => { donen = Math.max(donen, w.traffic.walkers.filter((p) => p.amac === 'yayaMacEv' || p.amac === 'yayaMacSevinc').length); });
    expect(donen).toBeGreaterThan(3);
    expect(t.icerde.length).toBe(0);
  });

  it('saha yıkılınca kimse orada kalmaz', () => {
    const { w } = sehir('basketbol', 'basketbol', true);
    saate(w, 3, 14.5); yur(w, 3.5);
    expect(w.traffic.walkers.some((p) => p.hal === 'seyir')).toBe(true);
    w.bulldoze([[20, 21]]); yur(w, 0.1);
    expect(w.traffic.walkers.some((p) => p.hal === 'seyir')).toBe(false);
  });

  it('yerler sahanın kenarında; her takım adının rengi var; kart kişiyi anlatır', () => {
    for (const [x, z] of seyirYerleri({ i: 3, j: 4, w: 2, d: 1 })) {
      expect(x >= 3 && x <= 5 && z >= 4 && z <= 5).toBe(true);
      expect(Math.min(x - 3, 5 - x, z - 4, 5 - z)).toBeCloseTo(TARAFTAR.kenar);
    }
    expect(TAKIM_RENK.length).toBe(TAKIM_ADLARI.length);
    expect(takipKart('yaya', null, 'yayaMac', 0.2, false)).toMatchObject({ ad: 'Taraftar', bitti: false });
  });
});
