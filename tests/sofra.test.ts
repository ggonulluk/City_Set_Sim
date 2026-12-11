import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { IHTIYACLAR, YETERLI, hizmetAd } from '../src/data/hizmetler';
import { hesaplaRefah } from '../src/sim/refah';

/** Not 8: sofra (çiftlik, meyve bahçesi, balıkçı) ve hizmet zinciri (benzinci, tamirci). */
describe('sofra ve servis', () => {
  it('büyük fabrika benzinci, büyük dükkân tamirci ister', () => {
    expect(IHTIYACLAR[3][3]).toContain('yakit');
    expect(IHTIYACLAR[2][3]).toContain('tamir');
  });

  it('benzinci ve tamirci çevresine kapsam verir', () => {
    const w = new World(3, 64, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [k + 10, 30] as [number, number]));
    expect(w.coverageAt(20, 32, 'yakit')).toBe(0);
    expect(w.placeService(20, 28, 'benzinci')).toBe(true);
    expect(w.placeService(30, 29, 'tamirci')).toBe(true);
    expect(w.coverageAt(20, 32, 'yakit')).toBeGreaterThan(YETERLI);
    expect(w.coverageAt(30, 32, 'tamir')).toBeGreaterThan(YETERLI);
  });

  it('balıkçı yalnızca su kıyısına kurulur', () => {
    const w = new World(3, 64, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [k + 10, 30] as [number, number]));
    expect(w.canService(20, 29, 'balikci')).toBe(false);
  });

  it('deneme şehrinde süt, meyve ve balık var; sofra tam puan', () => {
    const w = buildDemoCity();
    for (const t of ['sut', 'meyve', 'balik'] as const) expect(w.taze[t]).toBeGreaterThanOrEqual(w.taze.ihtiyac);
    const s = hesaplaRefah(w).parcalar.find((p) => p.id === 'sofra')!;
    expect(s.puan).toBe(s.enCok);
  });

  it('sofra olmayan şehirde puan sıfır', () => {
    const w = buildDemoCity();
    for (const b of [...w.buildings.values()]) if (b.service === 'ciftlik' || b.service === 'bahce' || b.service === 'balikci') w.bulldozeTop([[b.i, b.j]]);
    w.step();
    expect(hesaplaRefah(w).parcalar.find((p) => p.id === 'sofra')!.puan).toBe(0);
  });

  it('1900de benzinci gaz yağı deposu, tamirci demirci', () => {
    expect(hizmetAd('benzinci', '1900')).toBe('Gaz yağı deposu');
    expect(hizmetAd('tamirci', '1900')).toBe('Demirci');
  });
});
