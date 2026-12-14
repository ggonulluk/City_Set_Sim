import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { RoadType } from '../src/data/yollar';
import { VAPUR } from '../src/data/raylar';

/** Not 64: vapur iskelesi ve su üstünden hat. Kanal x 30-36, z 10-50; ayrıca kapalı bir gölcük. */
function dunya() {
  const w = new World(3, 64, { flat: true });
  w.mode = 'serbest';
  const t = w.terrain, S = t.size + 1;
  for (let j = 10; j <= 50; j++) for (let i = 30; i <= 36; i++) t.heights[j * S + i] = t.waterLevel - 0.7;
  for (let j = 10; j <= 14; j++) for (let i = 10; i <= 14; i++) t.heights[j * S + i] = t.waterLevel - 0.7; // gölcük
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  return w;
}
const su = (w: World, k: number) => w.terrain.tiles[k] === Tile.Water;

describe('vapur', () => {
  it('iskele yalnızca suya değen kara karesine', () => {
    const w = dunya();
    expect(su(w, w.idx(30, 20))).toBe(true);
    expect(w.canIskele(28, 20)).toBe(true);
    expect(w.canIskele(25, 20)).toBe(false); // içeride
    expect(w.canIskele(32, 20)).toBe(false); // suyun içinde
  });

  it('hat su karelerinden gider, uçlar iskele', () => {
    const w = dunya();
    // Kanalın batı kıyısından doğu kıyısına, kuzeye doğru çapraz
    const a: [number, number] = [28, 40];
    let b: [number, number] | null = null;
    for (let i = 36; i < 40 && !b; i++) if (w.canIskele(i, 15)) b = [i, 15];
    expect(b).not.toBeNull();
    const yol = w.vapurYolu(a, b!)!;
    expect(yol).not.toBeNull();
    expect(yol[0]).toBe(w.idx(...a));
    expect(yol[yol.length - 1]).toBe(w.idx(...b!));
    expect(yol.slice(1, -1).every((k) => su(w, k))).toBe(true);
    expect(w.placeVapur(a, b!)).toBe(true);
    expect(w.isIskele(w.idx(...a)) && w.isIskele(w.idx(...b!))).toBe(true);
    expect(w.canRoad(28, 40, RoadType.Sokak)).toBe(false); // iskele kareyi kaplar
    expect(w.topLayer(28, 40)).toBe('iskele');
  });

  it('bağlı olmayan sular arasında hat olmaz', () => {
    const w = dunya();
    expect(w.canIskele(8, 12)).toBe(true);
    expect(w.vapurYolu([8, 12], [28, 20])).toBeNull();
    expect(w.placeVapur([8, 12], [28, 20])).toBe(false);
  });

  it('kayıttan geri gelir; yıkınca iki iskele de gider', () => {
    const w = dunya();
    expect(w.placeVapur([28, 20], [28, 30])).toBe(true);
    const back = World.fromSave(w.toSave());
    expect(back.vapurlar).toEqual(w.vapurlar);
    expect(back.vapurYollari[0]).toEqual(w.vapurYollari[0]);
    expect(back.bulldoze([[28, 30]])).toBe(1);
    expect(back.vapurlar.length).toBe(0);
    expect(back.isIskele(back.idx(28, 20))).toBe(false);
  });

  it('simülasyonda bedeli iskele + su karesi', () => {
    const w = dunya();
    w.mode = 'simulasyon';
    const yol = w.vapurYolu([28, 20], [37, 20])!;
    expect(w.vapurCost([28, 20], [37, 20])).toBe(2 * VAPUR.iskele + (yol.length - 2) * VAPUR.fiyat);
  });
});
