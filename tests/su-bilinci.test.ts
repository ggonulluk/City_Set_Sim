import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { SU } from '../src/data/su';
import { GUN, YIL } from '../src/data/zaman';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town(seed = 5) {
  const w = new World(seed, 64, { flat: true });
  w.placeRoads(row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, 20), Zone.Residential);
  for (let k = 0; k < 20; k++) w.placeBuilding(10 + k, 29, 1);
  w.placeService(10, 31, 'sukulesi');
  w.step();
  return w;
}

/** Saati ayarla (gün 1'den). */
function at(w: World, gun: number, saat: number) {
  w.tick = Math.round(((gun - 1) * 24 + saat - GUN.baslangicSaat) * TICKS_PER_HOUR);
}
/** Yaz gününün öğleden sonrasına git. */
const yaz = (w: World) => at(w, w.cagGun + SU.kurak.ay, 14);

describe('su bilinci (Not 56)', () => {
  it('kurak yaz yalnızca bazı yıllar, yazın ve sabahtan sonra; o gün yağmur yağmaz', () => {
    let kurakYillar = 0;
    const w = town();
    for (let y = 0; y < 40; y++) {
      const gun = w.cagGun + y * YIL.gun + SU.kurak.ay;
      at(w, gun, 14);
      if (w.kurak) {
        kurakYillar++;
        for (let h = 0; h < 24; h += 1) { at(w, gun, h); expect(w.hava.tur).not.toBe('yagmur'); }
        at(w, gun, SU.kurak.basSaat - 1);
        expect(w.kurak).toBe(false);
      }
      at(w, gun - 1, 14); // Haziran: kurak değil
      expect(w.kurak).toBe(false);
    }
    expect(kurakYillar).toBeGreaterThan(5);
    expect(kurakYillar).toBeLessThan(35);
  });

  it('kuraklıkta su üretimi azalır, kampanya tüketimi azaltır', () => {
    // Kurak yazı olan bir tohum bul
    let w = town(1);
    for (let s = 1; s < 50; s++) { w = town(s); yaz(w); if (w.kurak) break; }
    expect(w.kurak).toBe(true);
    const uretim = w.supply.su.uretim, tuketim = w.supply.su.tuketim;
    for (let n = 0; n < 40; n++) w.step();
    expect(w.supply.su.uretim).toBeCloseTo(uretim * SU.kurak.uretim, 0);
    expect(w.suKampanya()).toBe('basladi');
    expect(w.suDostu).toBe(1);
    expect(w.supply.su.tuketim).toBeLessThan(tuketim);
    expect(w.suKampanya()).toBe('suruyor');
  });

  it('kampanya biter, sonra bir süre beklenir; kayıtta kalır', () => {
    const w = town();
    expect(w.suKampanya()).toBe('basladi');
    const t = w.toSave();
    const b = World.fromSave(JSON.parse(JSON.stringify(t)));
    expect(b.kampanya).toBe(true);
    for (let n = 0; n < SU.kampanya.saat * TICKS_PER_HOUR; n++) w.step();
    expect(w.kampanya).toBe(false);
    expect(w.suKampanya()).toBe('bekle');
    expect(w.events.news.some((h) => h.text.includes('bitti'))).toBe(true);
  });
});
