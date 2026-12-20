import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { KOPRU_TUR, KopruTur, kopruUyar } from '../src/data/kopruler';
import { EKONOMI } from '../src/data/ekonomi';
import { aciklikBicim, kopruAcikliklari } from '../src/render/kopru';

const row = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, d) => [i0 + d, j] as [number, number]);

/** İki nehir: dar (kareler 19-20) ve geniş (kareler 34-38). */
function nehirli(cag: 'gunumuz' | '1900' = 'gunumuz') {
  const w = new World(3, 64, { flat: true });
  w.cag = cag;
  const t = w.terrain, S = t.size + 1;
  for (let j = 0; j <= 64; j++) {
    for (let i = 20; i <= 20; i++) t.heights[j * S + i] = t.waterLevel - 0.6;
    for (let i = 35; i <= 38; i++) t.heights[j * S + i] = t.waterLevel - 0.6;
  }
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  return w;
}

describe('köprü türleri (Not 125)', () => {
  it('açıklık ve çağ kuralı', () => {
    expect(kopruUyar(KopruTur.Asma, 3, 'gunumuz')).toBe('kisa');
    expect(kopruUyar(KopruTur.Asma, 4, 'gunumuz')).toBeNull();
    expect(kopruUyar(KopruTur.Kemerli, 4, 'gunumuz')).toBe('uzun');
    expect(kopruUyar(KopruTur.Kafes, 7, 'gunumuz')).toBe('uzun');
    expect(kopruUyar(KopruTur.Acilir, 1, 'gunumuz')).toBe('kisa');
    expect(kopruUyar(KopruTur.Duz, 5, '1900')).toBe('cag');
    expect(kopruUyar(KopruTur.Kendi, 30, '1900')).toBeNull();
  });

  it('nehir genişliği doğru ölçülür', () => {
    const w = nehirli();
    expect(w.terrain.tiles[w.idx(20, 10)]).toBe(Tile.Water);
    expect(w.terrain.tiles[w.idx(38, 10)]).toBe(Tile.Water);
    expect([...w.kopruAciklik(row(15, 27, 10), 1).values()]).toEqual([2, 2]);
    expect(Math.max(...w.kopruAciklik(row(30, 45, 10), 1).values())).toBe(5);
  });

  it('uymayan köprü yapılmaz, nedeni söylenir; uyan yapılır ve türü yazılır', () => {
    const w = nehirli();
    w.mode = 'serbest';
    expect(w.placeRoads(row(15, 27, 10), 1, KopruTur.Asma)).toBe(0);
    expect(w.kopruRed).toBe('kisa');
    expect(w.isRoad(15, 10)).toBe(false);
    expect(w.placeRoads(row(30, 45, 12), 1, KopruTur.Kemerli)).toBe(0);
    expect(w.kopruRed).toBe('uzun');
    expect(w.placeRoads(row(30, 45, 14), 1, KopruTur.Asma)).toBeGreaterThan(0);
    expect(w.kopruRed).toBeNull();
    expect(w.kopruTur[w.idx(37, 14)]).toBe(KopruTur.Asma);
    expect(w.kopruTur[w.idx(31, 14)]).toBe(0); // kara karesi türsüz
  });

  it('fiyat çarpanı; var olan köprünün türü değiştirilebilir', () => {
    const w = nehirli();
    const kopru = row(19, 20, 16);
    const duz = w.roadCost(kopru, 1, KopruTur.Duz);
    expect(duz).toBe(2 * EKONOMI.yol[1] * EKONOMI.kopruCarpani);
    expect(w.roadCost(kopru, 1, KopruTur.Acilir)).toBe(Math.round(duz * KOPRU_TUR[KopruTur.Acilir].carpan));
    w.mode = 'serbest';
    expect(w.placeRoads(row(17, 24, 16), 1, KopruTur.Duz), String(w.kopruRed) + [...w.kopruAciklik(row(17, 24, 16), 1, 1).values()]).toBe(8);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Duz);
    // Aynı yolun üstüne başka türle çizmek yalnızca köprüyü değiştirir
    expect(w.placeRoads(row(17, 24, 16), 1, KopruTur.Kemerli)).toBe(2);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Kemerli);
    // Kendiliğinden ile çizmek var olan türü bozmaz
    expect(w.placeRoads(row(17, 24, 16), 1, 0)).toBe(0);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Kemerli);
  });

  it('1900’de asma ve düz köprü yok', () => {
    const w = nehirli('1900');
    w.mode = 'serbest';
    expect(w.placeRoads(row(30, 45, 10), 1, KopruTur.Asma)).toBe(0);
    expect(w.kopruRed).toBe('cag');
    expect(w.placeRoads(row(30, 45, 10), 1, KopruTur.Acilir)).toBeGreaterThan(0);
  });

  it('kayıtta saklanır, eski kayıt kendiliğinden kalır', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 14), 1, KopruTur.Fenerli);
    const d = w.toSave();
    expect(d.kopru).toBeTruthy();
    const y = World.fromSave(d);
    expect(y.kopruTur[y.idx(36, 14)]).toBe(KopruTur.Fenerli);
    const eski = { ...d }; delete eski.kopru;
    expect(World.fromSave(eski).kopruTur.some((x) => x)).toBe(false);
  });

  it('görünüm seçilen türe uyar (asma uzun açıklığı fenerli seçilirse fenerli)', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 14), 1, KopruTur.Fenerli);
    w.placeRoads(row(30, 45, 20), 1);
    const ac = kopruAcikliklari(w);
    const a14 = ac.find((a) => a.j === 14)!, a20 = ac.find((a) => a.j === 20)!;
    expect(aciklikBicim(w, a14)).toBe('fenerli');
    expect(aciklikBicim(w, a20)).toBe('asma');
  });
});

describe('köprü görünümleri (Not 125, 2. adım)', () => {
  it('kemerli, açılır, kafes kendi biçimiyle çizilir; açılırın kalkan bölümü ortada', async () => {
    const { ayaksiz, acilirBolum, kopruYapilari } = await import('../src/render/kopru');
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(16, 23, 30), 1, KopruTur.Kemerli);
    w.placeRoads(row(30, 45, 34), 1, KopruTur.Acilir);
    w.placeRoads(row(30, 45, 38), 1, KopruTur.Kafes);
    const ac = kopruAcikliklari(w);
    const b = (j: number) => aciklikBicim(w, ac.find((a) => a.j === j)!);
    expect([b(30), b(34), b(38)]).toEqual(['kemerli', 'acilir', 'kafes']);
    expect(ayaksiz('kemerli') && ayaksiz('acilir') && !ayaksiz('kafes')).toBe(true);
    const [a0, a1] = acilirBolum(5);
    expect(a0).toBeGreaterThan(0); expect(a1).toBeLessThan(5); expect(a0 + a1).toBeCloseTo(5);
    // Her biçim üçgen üretir, bütçe içinde kalır (açıklık başına)
    for (const j of [30, 34, 38]) {
      const pos: number[] = [], col: number[] = [];
      kopruYapilari(w, ac.filter((a) => a.j === j), pos, col);
      const ucgen = pos.length / 9;
      expect(ucgen).toBeGreaterThan(20);
      expect(ucgen).toBeLessThan(6000);
    }
  });
});
