import { describe, expect, it } from 'vitest';
import { World, Zone, type Building } from '../src/sim/world';
import { RoadType, TEK_YON } from '../src/data/yollar';
import { tekYonGecer, tersYon, yonKodu } from '../src/sim/tekYon';
import { aracSerit } from '../src/sim/traffic';

const row = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: Math.abs(i1 - i0) + 1 }, (_, d) => [i0 + d * Math.sign(i1 - i0 || 1), j] as [number, number]);
const col = (i: number, j0: number, j1: number): [number, number][] => Array.from({ length: Math.abs(j1 - j0) + 1 }, (_, d) => [i, j0 + d * Math.sign(j1 - j0 || 1)] as [number, number]);

function ev(w: World, i: number, j: number): Building {
  const b: Building = { id: 500000 + w.idx(i, j), i, j, zone: Zone.Residential, level: 1, facing: Math.max(0, w.roadFacing(i, j)), variant: 0, bornTick: 0 };
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
  return b;
}

describe('tek yön (Not 90)', () => {
  it('yön kodu ve geçiş kuralı', () => {
    const N = 10;
    expect(yonKodu(5, 6, N)).toBe(1);
    expect(yonKodu(6, 5, N)).toBe(2);
    expect(yonKodu(5, 15, N)).toBe(3);
    expect(yonKodu(15, 5, N)).toBe(4);
    expect(tersYon(1)).toBe(2); expect(tersYon(4)).toBe(3); expect(tersYon(0)).toBe(0);
    const tek = new Uint8Array(100); tek[5] = 1;
    expect(tekYonGecer(tek, 5, 6, N)).toBe(true);
    expect(tekYonGecer(tek, 5, 4, N)).toBe(false); // kendi karesinden ters çıkış
    expect(tekYonGecer(tek, 6, 5, N)).toBe(false); // ters yönden giriş
    expect(tekYonGecer(tek, 15, 5, N)).toBe(true); // yandan giriş serbest
  });

  it('sürükleyince yön konur; ters yönde rota yok', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(row(2, 20, 10));
    expect(w.placeTekYon(row(2, 20, 10))).toBe(19);
    expect(w.tekYon[w.idx(10, 10)]).toBe(1);
    expect(w.traffic.route(w.idx(2, 10), w.idx(20, 10))).not.toBeNull();
    expect(w.traffic.route(w.idx(20, 10), w.idx(2, 10))).toBeNull();
    // Ters sürükleme yönü çevirir
    w.placeTekYon(row(20, 2, 10));
    expect(w.traffic.route(w.idx(20, 10), w.idx(2, 10))).not.toBeNull();
    expect(w.traffic.route(w.idx(2, 10), w.idx(20, 10))).toBeNull();
  });

  it('dokununca bütün düz parça sırayla çevrilir; kavşak iki yön kalır', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(row(2, 20, 10));
    w.placeRoads(col(11, 4, 16)); // (11, 10) kavşak
    expect(w.tekYonOk(11, 10)).toBe(false);
    const parca = w.tekYonParcasi(5, 10);
    expect(parca.length).toBe(9); // 2..10
    w.placeTekYon([[5, 10]]);
    expect(parca.every((k) => w.tekYon[k] === 1)).toBe(true);
    expect(w.tekYon[w.idx(15, 10)]).toBe(0); // kavşağın öbür yanı ayrı parça
    w.placeTekYon([[5, 10]]);
    expect(parca.every((k) => w.tekYon[k] === 2)).toBe(true);
    w.placeTekYon([[5, 10]]);
    expect(parca.every((k) => w.tekYon[k] === 0)).toBe(true);
    // Sürüklemede kavşak atlanır
    w.placeTekYon(row(2, 20, 10));
    expect(w.tekYon[w.idx(11, 10)]).toBe(0);
    expect(w.tekYon[w.idx(15, 10)]).toBe(1);
  });

  it('çıkmaz sokağı tek yön yapınca uyarır; döngüde uyarmaz', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(row(2, 20, 10));
    w.placeRoads(col(10, 11, 18)); // çıkmaz kol
    for (let j = 12; j <= 17; j++) ev(w, 11, j);
    for (let i = 3; i <= 8; i++) ev(w, i, 9);
    expect(w.ulasilamayanlar()).toEqual([]);
    w.placeTekYon(col(10, 11, 18));
    expect(w.tekYonUyari).not.toBeNull();
    expect(w.ulasilamayanlar().length).toBe(6);
    // Döngü: iki paralel yol, biri gidiş biri dönüş
    const d = new World(1, 32, { flat: true });
    d.placeRoads(row(2, 20, 10)); d.placeRoads(row(2, 20, 14));
    d.placeRoads(col(2, 10, 14)); d.placeRoads(col(20, 10, 14));
    for (let i = 4; i <= 18; i++) ev(d, i, 11);
    d.placeTekYon(row(3, 19, 10));
    d.placeTekYon(row(19, 3, 14));
    expect(d.tekYonUyari).toBeNull();
    expect(d.ulasilamayanlar()).toEqual([]);
  });

  it('kayda girer; yol yıkılıp yeniden yapılınca iki yön olur', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(row(2, 20, 10));
    w.placeTekYon(row(2, 20, 10));
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.tekYon[y.idx(10, 10)]).toBe(1);
    y.bulldoze([[10, 10]]);
    y.placeRoads([[10, 10]]);
    expect(y.tekYon[y.idx(10, 10)]).toBe(0);
    expect(new World(1, 32, { flat: true }).toSave().tekYon).toBeUndefined();
  });

  it('tek yönde karşı yanın şeritleri de kullanılır', () => {
    const s = new Set<number>();
    for (let id = 0; id < 8; id++) s.add(aracSerit({ lane: 0, id }, 1, true));
    expect([...s].sort()).toEqual([0, 1]);
    expect(aracSerit({ lane: 1, id: 3 }, 1, false)).toBe(0);
    expect(TEK_YON.tur).toBe(10);
    expect(RoadType.Sokak).toBe(1);
  });
});
