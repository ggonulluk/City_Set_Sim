import { describe, expect, it } from 'vitest';
import { cornerHeight, generateTerrain, Tile, type Terrain } from '../src/sim/terrain';
import { RoadType } from '../src/data/yollar';
import { World } from '../src/sim/world';

/** İstanbul haritası (Not 44): gerçek coğrafya yerinde mi, oynanabilir mi. */
const N = 64;
const su = (t: Terrain, i: number, j: number) => t.tiles[j * N + i] === Tile.Water;

/** Aynı türden (su ya da kara) komşularla dolaşılabilen kareler. */
function bolge(t: Terrain, i0: number, j0: number): Set<number> {
  const w = su(t, i0, j0), seen = new Set([j0 * N + i0]), q = [[i0, j0]];
  while (q.length) {
    const [i, j] = q.pop()!;
    for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
      if (a < 0 || b < 0 || a >= N || b >= N || seen.has(b * N + a) || su(t, a, b) !== w) continue;
      seen.add(b * N + a); q.push([a, b]);
    }
  }
  return seen;
}

describe('İstanbul haritası', () => {
  const t = generateTerrain(42, N, 'istanbul');

  it('Boğaz Karadeniz ile Marmara\'yı bağlar, Avrupa ile Asya\'yı ayırır', () => {
    const karadeniz = bolge(t, 60, 2);          // kuzeydoğu köşe: Karadeniz
    expect(karadeniz.has(63 * N + 10)).toBe(true); // güneybatı: Marmara
    const avrupa = bolge(t, 20, 25), asya = bolge(t, 56, 30);
    expect(su(t, 20, 25) || su(t, 56, 30)).toBe(false);
    expect(avrupa.has(30 * N + 56)).toBe(false);
    expect(asya.size).toBeGreaterThan(300);
  });

  it('Boğaz her yerde en az 2 kare geniş (köprü ve gemi yeri)', () => {
    // Boğazın geçtiği satırlarda, iki kara arasındaki su şeridi
    for (let j = 18; j <= 36; j++) {
      let en = 0, run = 0;
      for (let i = 36; i < 52; i++) { run = su(t, i, j) ? run + 1 : 0; en = Math.max(en, run); }
      expect(en, `satır ${j}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('Terkos denizden ayrı bir göl; Haliç ve Çekmece gölleri var', () => {
    const terkos = bolge(t, 6, 8);
    expect(su(t, 6, 8)).toBe(true);
    expect(terkos.has(2 * N + 60)).toBe(false);
    expect([0, 1, 2].some((d) => su(t, 34 + d, 36))).toBe(true); // Haliç
    expect(su(t, 18, 40)).toBe(true); // Küçükçekmece
    expect(su(t, 5, 41)).toBe(true);  // Büyükçekmece
  });

  it('kuzey ormanlık, güney açık; tohum yalnızca ağaçları değiştirir', () => {
    const orman = (j0: number, j1: number) => { let n = 0, k = 0; for (let j = j0; j < j1; j++) for (let i = 0; i < N; i++) if (!su(t, i, j)) { k++; if (t.tiles[j * N + i] === Tile.Forest) n++; } return n / k; };
    expect(orman(5, 25)).toBeGreaterThan(orman(35, 50));
    const b = generateTerrain(7, N, 'istanbul');
    expect(b.heights).toEqual(t.heights);
  });

  it('kıyı alçak: Boğaz kıyısının çoğunda sıfıra sıfır sahil yolu kurulur', () => {
    const w = new World(42, N, { map: 'istanbul' });
    let kiyi = 0, yol = 0, alcak = 0;
    for (let j = 18; j <= 36; j++) for (let i = 30; i < 56; i++) {
      if (su(w.terrain, i, j)) continue;
      const komsu = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => su(w.terrain, i + a, j + b));
      if (!komsu) continue;
      kiyi++;
      if (w.canRoad(i, j, RoadType.Sokak)) yol++;
      const h = Math.max(cornerHeight(w.terrain, i, j), cornerHeight(w.terrain, i + 1, j), cornerHeight(w.terrain, i, j + 1), cornerHeight(w.terrain, i + 1, j + 1));
      if (h < w.terrain.waterLevel + 0.45) alcak++;
    }
    expect(kiyi).toBeGreaterThan(30);
    expect(yol / kiyi).toBeGreaterThan(0.85);
    expect(alcak / kiyi).toBeGreaterThan(0.7);
  });

  it('kayıttan aynı harita geri gelir', () => {
    const w = new World(42, N, { map: 'istanbul' });
    const back = World.fromSave(w.toSave());
    expect(back.map).toBe('istanbul');
    expect(back.terrain.tiles).toEqual(w.terrain.tiles);
  });
});
