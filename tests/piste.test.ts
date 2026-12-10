import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { Tile } from '../src/sim/terrain';
import { buildDemoCity } from '../src/sim/demo';
import { turizm } from '../src/sim/refah';

/** Düz harita; kuzeyde (j küçük) yükselen karlı yamaç. */
function slope() {
  const w = new World(5, 40, { flat: true });
  const N = w.size + 1;
  for (let j = 0; j <= 20; j++) for (let i = 0; i <= 40; i++) w.terrain.heights[j * N + i] += (20 - j) * 0.4;
  for (let j = 0; j < 14; j++) for (let i = 10; i < 30; i++) w.terrain.tiles[j * w.size + i] = Tile.Snow;
  w.placeService(18, 3, 'kayak');
  return w;
}
const col = (i: number, j0: number, n: number) => Array.from({ length: n }, (_, k) => [i, j0 + k] as [number, number]);

describe('kayak pisti (Not 35)', () => {
  it('kayak merkezinin yanından yokuş aşağı kurulur; hangi uçtan çizildiği fark etmez', () => {
    const w = slope();
    expect(w.pistePlan(col(18, 5, 6))).not.toBeNull();
    const up = col(18, 5, 6).reverse(); // aşağıdan yukarı çizilmiş
    const plan = w.pistePlan(up)!;
    expect(plan[0]).toBe(w.idx(18, 5)); // üst uç başta
    expect(w.pistePlan(col(5, 12, 6))).toBeNull(); // kayak merkezinden uzak
    expect(w.pistePlan(col(18, 5, 2))).toBeNull(); // çok kısa
  });

  it('yokuş yukarı çıkan ya da inmeyen pist olmaz', () => {
    const w = slope();
    const flat = Array.from({ length: 5 }, (_, k) => [20 + k, 5] as [number, number]); // yatay: inmez
    expect(w.pistePlan(flat)).toBeNull();
  });

  it('zorluk eğimden; pist turizmi artırır, kayıtta kalır, Yık ile bütün pist kalkar', () => {
    const w = slope();
    expect(w.pisteLevel(w.pistePlan(col(18, 5, 6))!)).toBe(1); // kare başına 0.4 iniş: orta
    const before = w.pisteBonus(w.buildingAt(18, 3)!);
    expect(w.placePiste(col(18, 5, 6))).toBe(true);
    expect(w.pisteBonus(w.buildingAt(18, 3)!)).toBeGreaterThan(before);
    expect(w.canPisteTile(18, 7)).toBe(false); // üstüne ikinci pist yok
    const back = World.fromSave(w.toSave());
    expect(back.pistes).toEqual(w.pistes);
    expect(back.topLayer(18, 8)).toBe('pist');
    w.bulldozeTop([[18, 8]]);
    expect(w.pistes.length).toBe(0);
    expect(w.canPisteTile(18, 7)).toBe(true);
  });

  it('deneme şehrinde pist var ve kayak turizmine katkı veriyor', () => {
    const w = buildDemoCity();
    expect(w.pistes.length).toBeGreaterThanOrEqual(1);
    const ski = [...w.buildings.values()].find((b) => b.service === 'kayak')!;
    expect(w.pisteBonus(ski)).toBeGreaterThan(1);
    expect(turizm(w).gelir).toBeGreaterThan(0);
  });
});
