import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { HIZMETLER, HIZMET_RED, HIZMET_SIRASI, gercekYerde, hizmetVar } from '../src/data/hizmetler';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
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
  it('sekiz yapı var, yalnızca İstanbul haritasında kurulur', () => {
    expect(IKONLAR.sort()).toEqual(['ayasofya', 'beylerbeyi', 'dolmabahce', 'galata', 'kizkulesi', 'suleymaniye', 'sultanahmet', 'topkapi']);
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
      expect(ucgen(geo)).toBeLessThanOrEqual(5000);
    }
  });
});

/** Not 68: Kız Kulesi denize de kurulur. Deniz x 29-50 (kara x 28'e kadar). */
function denizli() {
  const w = new World(5, 64, { flat: true, map: 'istanbul' });
  w.mode = 'serbest';
  const t = w.terrain, S = t.size + 1;
  for (let j = 0; j <= 64; j++) for (let i = 30; i <= 50; i++) t.heights[j * S + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  return w;
}

describe('Kız Kulesi denizde (Not 68)', () => {
  it('kıyıya yakın denize kurulur, açık denize kurulmaz', () => {
    const w = denizli();
    expect(w.terrain.tiles[w.idx(30, 20)]).toBe(Tile.Water);
    expect(w.serviceWhy(30, 20, 'kizkulesi')).toBeNull();
    expect(w.serviceWhy(40, 20, 'kizkulesi')).toBe('ada');
    expect(w.serviceWhy(30, 20, 'balikci')).toBe('yer'); // öteki kıyı yapıları denize kurulmaz
    expect(w.serviceWhy(20, 20, 'kizkulesi')).toBe('ada'); // içeride kara
  });

  it('kıyıdaki yola bağlanır, nedeni söylenir, tek olur', () => {
    const w = denizli();
    w.placeRoads(Array.from({ length: 40 }, (_, k) => [26, k + 5] as [number, number]));
    expect(w.placeService(30, 20, 'kizkulesi')).toBe(true);
    expect(w.serviceConnected(w.buildingAt(30, 20)!)).toBe(true);
    expect(w.serviceWhy(30, 30, 'kizkulesi')).toBe('tek');
    expect(HIZMET_RED.tek('Kız Kulesi')).toContain('zaten');
  });

  it('eğri kıyıda çaprazdaki yola da bağlanır', () => {
    const w = denizli();
    // Yol kulenin hizasında değil: düz taramayla bulunmaz, çevrede bulunur
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [26, k + 22] as [number, number]));
    expect(w.placeService(30, 20, 'kizkulesi')).toBe(true);
    const b = w.buildingAt(30, 20)!;
    expect(w.serviceConnected(b)).toBe(true);
    expect(b.facing).toBe(3); // batıdaki kıyıya bakar
    // Çok uzaktaki yol yetmez
    const w2 = denizli();
    w2.placeRoads(Array.from({ length: 30 }, (_, k) => [20, k + 30] as [number, number]));
    expect(w2.placeService(30, 20, 'kizkulesi')).toBe(true);
    expect(w2.serviceConnected(w2.buildingAt(30, 20)!)).toBe(false);
  });

  it('vapur yolunun üstüne kurulmaz, vapur kulenin çevresinden dolaşır', () => {
    const w = denizli();
    expect(w.placeService(30, 20, 'kizkulesi')).toBe(true);
    const yol = w.vapurYolu([28, 10], [28, 30]);
    expect(yol).not.toBeNull();
    expect(yol!.includes(w.idx(30, 20))).toBe(false);
    w.placeVapur([28, 10], [28, 30]);
    const w2 = denizli();
    w2.placeVapur([28, 10], [28, 30]);
    const ustu = w2.vapurYollari[0].find((k) => w2.adaOk(k % 64, Math.floor(k / 64)) === false && w2.terrain.tiles[k] === Tile.Water);
    expect(ustu).toBeDefined();
    expect(w2.serviceWhy(ustu! % 64, Math.floor(ustu! / 64), 'kizkulesi')).not.toBeNull();
  });
});

describe('tarihî yarımada patikayla çalışır (Not 69)', () => {
  it('Ayasofya, Sultanahmet, Süleymaniye patikaya bağlanır; Galata yol ister', () => {
    for (const id of ['ayasofya', 'sultanahmet', 'suleymaniye', 'galata'] as const) {
      const w = dunya('istanbul');
      expect(w.placeService(20, 20, id)).toBe(true);
      const b = w.buildingAt(20, 20)!;
      expect(w.serviceConnected(b)).toBe(false);
      const n = b.w ?? 1;
      w.placePaths(Array.from({ length: n + 2 }, (_, k) => [19 + k, 20 + n] as [number, number]));
      expect(w.serviceConnected(b)).toBe(id !== 'galata');
    }
  });
});

describe('saraylar (Not 124)', () => {
  it('Dolmabahçe ve Beylerbeyi uzun kıyı yapısı: suya bakan uzun kenar yeter', () => {
    const w = denizli();
    expect(w.hizmetEbat('dolmabahce')).toEqual([3, 1]);
    expect(w.serviceWhy(10, 20, 'dolmabahce')).toBe('kiyi');
    // Dikey (yon 1): uzun kenar kıyı boyunca
    expect(w.serviceWhy(28, 18, 'dolmabahce', 1)).toBeNull();
    expect(w.placeService(28, 18, 'dolmabahce', 1)).toBe(true);
    expect(w.serviceWhy(28, 30, 'beylerbeyi', 1)).toBeNull();
  });

  it('Topkapı tarihî yarımadada patikaya bağlanır', () => {
    const w = dunya('istanbul');
    expect(w.placeService(20, 20, 'topkapi')).toBe(true);
    const b = w.buildingAt(20, 20)!;
    expect([b.w, b.d]).toEqual([3, 2]);
    expect(w.serviceConnected(b)).toBe(false);
    w.placePaths(Array.from({ length: 5 }, (_, k) => [19 + k, 22] as [number, number]));
    expect(w.serviceConnected(b)).toBe(true);
  });
});
