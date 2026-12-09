import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { Tile } from '../src/sim/terrain';
import { buildDemoCity } from '../src/sim/demo';

const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);

/** Düz harita; sağ üstte kar alanı (yolsuz "dağ"). */
function world() {
  const w = new World(5, 40, { flat: true });
  for (let j = 2; j < 10; j++) for (let i = 25; i < 35; i++) w.terrain.tiles[j * w.size + i] = Tile.Snow;
  w.placeRoads(row(2, 20, 30), 1);
  return w;
}

describe('teleferik ve kayak merkezi', () => {
  it('kayak merkezi yalnızca kar yakınına kurulur', () => {
    const w = world();
    expect(w.canService(5, 10, 'kayak')).toBe(false);
    expect(w.canService(27, 4, 'kayak')).toBe(true); // karın üstü de olur (dağ binası)
  });

  it('yolsuz dağdaki kayak merkezi teleferikle yola bağlanır ve ziyaretçi alır', () => {
    const w = world();
    expect(w.placeService(27, 4, 'kayak')).toBe(true);
    const b = w.buildingAt(27, 4)!;
    expect(w.serviceConnected(b)).toBe(false);
    expect(w.coverageAt(28, 5, 'mutluluk')).toBe(0);
    expect(w.placeCable([22, 19], [30, 5])).toBe(true); // alt: yolun yanı, üst: kayak merkezinin yanı
    expect(w.serviceConnected(b)).toBe(true);
    expect(w.viaCable(b)).toBe(true);
    expect(w.roadAccess(b)).toBe(w.idx(22, 20)); // yolcular alt istasyonun yolundan gelir
    expect(w.coverageAt(28, 5, 'mutluluk')).toBeGreaterThan(0.5);
    // Alçaktaki uç alt istasyon
    expect(w.cables[0][0]).toBe(w.idx(22, 19));
  });

  it('istasyon yer kaplar, uzunluk sınırı var, yıkınca iki istasyon gider, kayıtta kalır', () => {
    const w = world();
    expect(w.canCable([22, 19], [23, 19])).toBe(false); // çok kısa
    expect(w.canCable([0, 0], [39, 39])).toBe(false); // çok uzun
    expect(w.canCable([22, 20], [30, 5])).toBe(false); // yolun üstüne olmaz
    w.placeCable([22, 19], [30, 5]);
    expect(w.canZone(22, 19, 1)).toBe(false);
    expect(w.canRoad(22, 19)).toBe(false);
    const back = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(back.cables).toEqual(w.cables);
    expect(back.cableEnd(w.idx(22, 19))).toBe(w.idx(30, 5));
    expect(w.bulldoze([[30, 5]])).toBe(1);
    expect(w.cables.length).toBe(0);
    expect(w.cableEnd(w.idx(22, 19))).toBe(-1);
  });

  it('deneme şehrinde teleferik, kayak merkezi ve restoran çalışıyor', () => {
    const w = buildDemoCity();
    expect(w.cables.length).toBe(1);
    for (const id of ['kayak', 'restoran'] as const) {
      const b = [...w.buildings.values()].find((x) => x.service === id)!;
      expect(b).toBeTruthy();
      expect(w.viaCable(b)).toBe(true);
    }
  });
});
