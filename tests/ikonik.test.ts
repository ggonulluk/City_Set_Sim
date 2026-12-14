import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { HIZMETLER, HIZMET_SIRASI, gercekYerde, hizmetVar } from '../src/data/hizmetler';
import { istanbulKare } from '../src/data/istanbulYer';
import { turizm } from '../src/sim/refah';
import { SERVICE_MODELS } from '../src/render/buildingView';
import { ucgen } from '../src/render/lod';

/** Not 63: İstanbul'un ikonik yapıları. */
const IKONLAR = HIZMET_SIRASI.filter((id) => HIZMETLER[id].gercekYer);

function dunya(map: 'istanbul' | 'vadi') {
  const w = new World(5, 64, { flat: true, map });
  w.mode = 'serbest';
  return w;
}

describe('ikonik yapılar', () => {
  it('beş yapı var, yalnızca İstanbul haritasında kurulur', () => {
    expect(IKONLAR.sort()).toEqual(['ayasofya', 'galata', 'kizkulesi', 'suleymaniye', 'sultanahmet']);
    for (const id of IKONLAR) {
      expect(hizmetVar(id, 'gunumuz', 'istanbul')).toBe(true);
      expect(hizmetVar(id, 'gunumuz', 'vadi')).toBe(false);
      expect(hizmetVar(id, 'gunumuz')).toBe(false); // harita bilinmezse yok (deneme şehri)
    }
    expect(dunya('vadi').serviceFacing(20, 20, 'galata')).toBe(-1);
    expect(dunya('istanbul').serviceFacing(20, 20, 'galata')).toBeGreaterThanOrEqual(0);
  });

  it('şehirde yalnızca bir tane olur', () => {
    const w = dunya('istanbul');
    expect(w.placeService(20, 20, 'ayasofya')).toBe(true);
    expect(w.serviceFacing(30, 30, 'ayasofya')).toBe(-1);
    expect(w.placeService(30, 30, 'galata')).toBe(true);
  });

  it('gerçek yerine kurulan yapı daha çok turist getirir', () => {
    const gelir = (i: number, j: number) => {
      const w = dunya('istanbul');
      w.placeRoads(Array.from({ length: 64 }, (_, k) => [k, j + 2] as [number, number]));
      expect(w.placeService(i, j, 'sultanahmet')).toBe(true);
      return turizm(w).gelir;
    };
    const [x, z] = istanbulKare(...HIZMETLER.sultanahmet.gercekYer!, 64);
    const i = Math.round(x) - 1, j = Math.round(z) - 1;
    expect(gercekYerde('sultanahmet', i, j, 64)).toBe(true);
    expect(gercekYerde('sultanahmet', 5, 5, 64)).toBe(false);
    expect(gercekYerde('sultanahmet', i + 7, j, 64)).toBe(false);
    const dogru = gelir(i, j), yanlis = gelir(5, j);
    expect(yanlis).toBeGreaterThan(0);
    expect(dogru).toBeCloseTo(yanlis * 1.5, 5);
  });

  it('modeller üçgen bütçesinde', () => {
    for (const id of IKONLAR) {
      const geo = SERVICE_MODELS[`hizmet-${id}`]();
      expect(ucgen(geo)).toBeLessThanOrEqual(1500);
    }
  });
});
