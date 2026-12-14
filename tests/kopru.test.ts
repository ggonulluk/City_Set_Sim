import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { KOPRU, kopruAcikliklari, kopruYapilari } from '../src/render/kopru';

/** Not 63: uzun köprü asma köprü, orta köprü fenerli; yalnızca görüntü. */
function kanalliDunya(genislik: number) {
  const w = new World(3, 64, { flat: true });
  w.mode = 'serbest';
  const t = w.terrain, S = t.size + 1;
  // Kanal: köşe yükseklikleri su seviyesinin altına
  for (let j = 10; j <= 50; j++) for (let i = 30; i <= 30 + genislik; i++) t.heights[j * S + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(29, 9, 31 + genislik, 51);
  w.version.terrain++;
  return w;
}

describe('köprü biçimleri', () => {
  it('geniş suyu geçen düz yol tek bir uzun açıklık verir', () => {
    const w = kanalliDunya(6);
    const tiles: [number, number][] = [];
    for (let i = 24; i < 44; i++) tiles.push([i, 30]);
    expect(w.placeRoads(tiles)).toBeGreaterThan(0);
    let su = 0; for (let i = 24; i < 44; i++) if (w.terrain.tiles[30 * 64 + i] === Tile.Water) su++;
    const a = kopruAcikliklari(w);
    expect(a.length).toBe(1);
    expect(a[0].eksen).toBe(0);
    expect(a[0].uzunluk).toBeGreaterThanOrEqual(KOPRU.asma);
    expect(a[0].uzunluk).toBeGreaterThanOrEqual(su);
    const pos: number[] = [], col: number[] = [];
    kopruYapilari(w, a, pos, col);
    expect(pos.length).toBeGreaterThan(1000); // kuleler ve halatlar
    expect(pos.length / 3).toBe(col.length / 3);
    // Kule güvertenin üstüne çıkar
    let enYuksek = -Infinity; for (let k = 1; k < pos.length; k += 3) enYuksek = Math.max(enYuksek, pos[k]);
    expect(enYuksek).toBeGreaterThan(w.terrain.waterLevel + 0.18 + 0.5);
  });

  it('dar su orta açıklık (fenerli); kara yolunda açıklık yok', () => {
    const w = kanalliDunya(1);
    const t: [number, number][] = [];
    for (let i = 26; i < 36; i++) t.push([i, 20]);
    w.placeRoads(t);
    const yer: [number, number][] = [];
    for (let j = 5; j < 9; j++) yer.push([10, j]);
    w.placeRoads(yer);
    const a = kopruAcikliklari(w);
    expect(a.length).toBe(1);
    expect(a[0].uzunluk).toBeLessThan(KOPRU.asma);
    expect(a[0].uzunluk).toBeGreaterThanOrEqual(KOPRU.fenerli);
  });
});
