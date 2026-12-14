import { describe, expect, it } from 'vitest';
import { cornerHeight, generateTerrain, Tile, type Terrain } from '../src/sim/terrain';
import { RoadType } from '../src/data/yollar';
import { World } from '../src/sim/world';
import { ISTANBUL_YER, istanbulKare } from '../src/data/istanbulYer';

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

  const k = (yer: keyof typeof ISTANBUL_YER) => istanbulKare(ISTANBUL_YER[yer][0], ISTANBUL_YER[yer][1], N).map(Math.floor) as [number, number];

  it('Boğaz Karadeniz ile Marmara\'yı bağlar, Avrupa ile Asya\'yı ayırır', () => {
    const karadeniz = bolge(t, ...k('karadeniz'));
    const [mi, mj] = k('marmara');
    expect(su(t, ...k('karadeniz')) && su(t, mi, mj)).toBe(true);
    expect(karadeniz.has(mj * N + mi)).toBe(true);
    const avrupa = bolge(t, ...k('avrupa')), [ai, aj] = k('asya');
    expect(su(t, ...k('avrupa')) || su(t, ai, aj)).toBe(false);
    expect(avrupa.has(aj * N + ai)).toBe(false);
    expect(bolge(t, ai, aj).size).toBeGreaterThan(800);
  });

  it('deniz azınlıkta: kara çoğunlukta (alan Boğaz çevresine odaklı)', () => {
    let s = 0; for (let x = 0; x < N * N; x++) if (t.tiles[x] === Tile.Water) s++;
    expect(s / (N * N)).toBeLessThan(0.35);
  });

  it('Boğaz her yerde en az 2 kare geniş (köprü ve gemi yeri)', () => {
    const j0 = k('bogazKuzey')[1], j1 = Math.floor(istanbulKare(29.0, 41.012, N)[1]);
    const i0 = Math.floor(istanbulKare(28.98, 41, N)[0]), i1 = Math.floor(istanbulKare(29.16, 41, N)[0]);
    for (let j = j0; j <= j1; j++) {
      let en = 0, run = 0;
      for (let i = i0; i < i1; i++) { run = su(t, i, j) ? run + 1 : 0; en = Math.max(en, run); }
      expect(en, `satır ${j}`).toBeGreaterThanOrEqual(2);
    }
  });

  it('Haliç su; tarihî yarımada, Galata yakası ve Üsküdar kara', () => {
    expect(su(t, ...k('halic'))).toBe(true);
    const kara = (lon: number, lat: number) => !su(t, ...istanbulKare(lon, lat, N).map(Math.floor) as [number, number]);
    expect(kara(28.955, 41.010)).toBe(true); // tarihî yarımada (Beyazıt)
    expect(kara(28.980, 41.040)).toBe(true); // Beyoğlu
    expect(kara(29.025, 41.025)).toBe(true); // Üsküdar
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
    for (let j = 6; j <= 38; j++) for (let i = 28; i < 52; i++) {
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
