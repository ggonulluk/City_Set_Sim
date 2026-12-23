import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { ihtiyacAt } from '../src/sim/ihtiyac';
import { IHTIYAC_ACIKLAMA } from '../src/data/ihtiyac';
import { IHTIYAC_LISTESI } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 12), Zone.Residential);
  w.zoneTiles(row(14, 20, 4), Zone.Residential);
  return w;
}

describe('ihtiyaç açıklaması (Not 71)', () => {
  it('her ihtiyacın sayısız, sabit bir açıklaması var (kayda uygun)', () => {
    for (const k of IHTIYAC_LISTESI) expect(IHTIYAC_ACIKLAMA[k === 'paket' ? 'paketAz' : k]).toBeTruthy();
    for (const k of Object.keys(IHTIYAC_ACIKLAMA) as (keyof typeof IHTIYAC_ACIKLAMA)[]) {
      expect(IHTIYAC_ACIKLAMA[k]).toBeTruthy();
      expect(IHTIYAC_ACIKLAMA[k]).not.toMatch(/\d/);
    }
  });

  it('dokunulan karenin derdi: boş bölge, yolsuz hizmet, bekleyen ihtiyaç', () => {
    const w = town();
    expect(ihtiyacAt(w, 14, 20)).toEqual({ tur: 'bos', neden: 'yolUzak' });
    expect(ihtiyacAt(w, 5, 5)).toBeNull();
    expect(w.placeService(40, 10, 'okul')).toBe(true);
    expect(ihtiyacAt(w, 40, 10)).toEqual({ tur: 'ihtiyac', ne: 'patika' }); // okul araç çıkarmaz: patika da yeter
    expect(ihtiyacAt(w, 41, 11)).toEqual({ tur: 'ihtiyac', ne: 'patika' }); // binanın öteki karesi de
    expect(w.placeService(50, 10, 'itfaiye')).toBe(true);
    expect(ihtiyacAt(w, 50, 10)).toEqual({ tur: 'ihtiyac', ne: 'yol' });
    for (let k = 0; k < 20000 && ![...w.buildings.values()].some((x) => !x.service); k++) w.step();
    const b = [...w.buildings.values()].find((x) => !x.service);
    expect(b).toBeTruthy();
    if (b) {
      w.blocked.set(w.idx(b.i, b.j), 'egitim');
      expect(ihtiyacAt(w, b.i, b.j)).toEqual({ tur: 'ihtiyac', ne: 'egitim' });
      w.blocked.clear();
      expect(ihtiyacAt(w, b.i, b.j)).toBeNull();
    }
  });
});
