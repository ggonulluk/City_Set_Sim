import { describe, expect, it } from 'vitest';
import { EKIP_METIN, OLAYLAR } from '../src/data/olaylar';
import { World, Zone } from '../src/sim/world';

/** Ana cadde (i = 10, haritanın kenarına çıkar) ve yan sokak (j = 30); itfaiye yan sokağın ucunda. */
function sehir(yon: 0 | 1 | 2, itfaiye = true): World {
  const w = new World(5, 64, { flat: true }); w.terrain.trees = [];
  w.placeRoads(Array.from({ length: 40 }, (_, j) => [10, j] as [number, number]), 1);
  w.placeRoads(Array.from({ length: 20 }, (_, i) => [10 + i, 30] as [number, number]), 1);
  if (itfaiye) w.placeService(24, 28, 'itfaiye');
  w.zoneTiles([[11, 35]], Zone.Residential); w.placeBuilding(11, 35, 1);
  if (yon) w.placeTekYon(Array.from({ length: 5 }, (_, q) => [yon === 1 ? 13 + q : 17 - q, 30] as [number, number]));
  w.step(); w.events.list.length = 0; w.events.news.length = 0;
  return w;
}
const yangin = (w: World) => w.events.start(w.buildingAt(11, 35)!, 'yangin');

describe('ekip gelemeyince gerçek neden (SORULAR 296)', () => {
  it('tek yönlü sokağın arkasındaki itfaiye de yola bağlı sayılır, araç çıkar', () => {
    for (const yon of [0, 2] as const) expect(yangin(sehir(yon)).durum).toBe('yolda');
  });

  it('ters tek yönde "itfaiye yok" denmez; başka itfaiye gelebiliyorsa o gelir', () => {
    const w = sehir(1), ev = yangin(w);
    expect(ev.durum).toBe('bekliyor'); expect(w.events.status(ev)).toBe('🛣️');
    expect(w.events.news.at(-1)!.text).toContain(EKIP_METIN.gelemez.rota); expect(w.events.help(11, 35)).toBe(EKIP_METIN.gelemez.rota);
    w.placeService(11, 4, 'itfaiye'); w.events.list.length = 0; // daha uzakta
    expect(yangin(w).durum).toBe('yolda');
  });

  it('yolu olmayan itfaiye, yolu olmayan ev ve hiç itfaiye olmaması ayrı ayrı söylenir', () => {
    const w = sehir(0, false);
    yangin(w); expect(w.events.help(11, 35)).toBe(OLAYLAR.yangin.yardimYok);
    w.placeService(40, 50, 'itfaiye'); expect(w.events.help(11, 35)).toBe(EKIP_METIN.gelemez.bagla);
    w.placeService(24, 28, 'itfaiye'); w.placeRoads([[50, 11]], 1); w.zoneTiles([[50, 10]], Zone.Residential); w.placeBuilding(50, 10, 1); w.bulldoze([[50, 11]]); w.events.start(w.buildingAt(50, 10)!, 'yangin');
    expect(w.events.help(50, 10)).toBe(EKIP_METIN.gelemez.binaYolu);
  });
});
