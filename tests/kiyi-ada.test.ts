import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { isBuildable, Tile, tileAt } from '../src/sim/terrain';

/**
 * Düz dünya: solda kara (0..7), ortada su, sağda ada (20..26).
 * Kara köşesi 1, su köşesi derin. Kıyı köşesi (x = 8) kumsal ve eğim için ayarlanabilir.
 */
function kiyiDunya(kiyi = 1): World {
  const w = new World(1, 32, { flat: true });
  const t = w.terrain, S = 33, W = t.waterLevel;
  for (let y = 0; y <= 32; y++) for (let x = 0; x <= 32; x++) {
    const kara = x <= 7 || (x >= 20 && x <= 27 && y >= 4 && y <= 26);
    t.heights[y * S + x] = kara ? 1 : x === 8 ? kiyi : W - 0.6;
  }
  new MapEditor(t).retile(0, 0, 31, 31);
  w.afterTerraform(false);
  return w;
}

describe('kıyı yapısı kendi yerini düzler (Not 75)', () => {
  it('eğimli kumsala balıkçı kurulur, altı düzlenir, bedeli arazi parasıyla ödenir', () => {
    const w = kiyiDunya(0.2);
    w.mode = 'simulasyon';
    w.money = 100000;
    w.rekor = 1000; // kilitler açık
    // (7, 10) eğimli kumsal: eskiden kurulmazdı
    expect(isBuildable(w.terrain, 7, 10)).toBe(false);
    expect(w.serviceWhy(7, 10, 'balikci')).toBeNull();
    const once = w.money;
    expect(w.placeService(7, 10, 'balikci')).toBe(true);
    const S = 33, h = w.terrain.heights;
    const koseler = [h[10 * S + 7], h[10 * S + 8], h[11 * S + 7], h[11 * S + 8]];
    expect(Math.max(...koseler) - Math.min(...koseler)).toBeLessThan(1e-4);
    expect(tileAt(w.terrain, 7, 10)).not.toBe(Tile.Water);
    expect(once - w.money).toBeGreaterThan(0);
  });

  it('dolu yer ile dik yer ayrı söylenir', () => {
    const w = kiyiDunya(3); // kıyıda yar: çok dik
    expect(w.serviceWhy(7, 10, 'balikci')).toBe('dik');
    const v = kiyiDunya(0.2);
    v.placeRoads([[7, 12]]);
    expect(v.serviceWhy(7, 12, 'balikci')).toBe('dolu');
  });

  it('yola bitişik kilitli köşe düzlemenin yüksekliğini belirler', () => {
    const w = kiyiDunya(0.2);
    w.placeRoads([[6, 10]]);
    expect(w.placeService(7, 10, 'balikci')).toBe(true);
    expect(w.terrain.heights[10 * 33 + 7]).toBeCloseTo(1, 4);
  });
});

describe('ada yolu iskeleyle ana yola bağlanır (Not 76)', () => {
  it('iskele çevresindeki yollar vapur hattıyla ana yol ağına katılır', () => {
    const w = kiyiDunya();
    const ana: [number, number][] = [];
    for (let i = 0; i <= 6; i++) ana.push([i, 10]);
    w.placeRoads(ana);
    const ada: [number, number][] = [];
    for (let i = 21; i <= 25; i++) ada.push([i, 10]);
    w.placeRoads(ada);
    expect(w.onMainRoad(w.idx(0, 10))).toBe(true);
    expect(w.onMainRoad(w.idx(23, 10))).toBe(false);
    expect(w.placeVapur([7, 11], [20, 11])).toBe(true);
    expect(w.onMainRoad(w.idx(23, 10))).toBe(true);
  });

  it('suya dokunulan iskele en yakın kıyıya kayar', () => {
    const w = kiyiDunya();
    expect(w.canIskele(9, 11)).toBe(false);
    expect(w.iskeleYeri(9, 11)).toEqual([7, 11]);
    expect(w.placeVapur([9, 11], [19, 11])).toBe(true);
    expect(w.isIskele(w.idx(7, 11)) && w.isIskele(w.idx(20, 11))).toBe(true);
  });
});
