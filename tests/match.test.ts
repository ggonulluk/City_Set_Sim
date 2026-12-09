import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { MAC } from '../src/data/araclar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Harita kenarına bağlı yol, evler ve stadyum. */
function town(park: boolean) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(0, 30, 50), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 2);
  expect(w.placeService(20, 31, 'stadyum')).toBe(true);
  if (park) expect(w.placeDecor([[24, 31]], 'otopark')).toBe(1);
  return w;
}
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };
const MATCH = 5400; // 2. gün 19:00
const AFTER = 3600 + 6 * 150 + 3600; // 3. gün 13:00

describe('yol lambası (Not 24)', () => {
  it('yol boyunca sürükleyince kaldırıma aralıklı dizilir, güven verir', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(0, 30, 20), 2);
    const before = w.coverageAt(4, 29, 'guvenlik');
    expect(w.placeDecor(row(0, 30, 10), 'yolLambasi')).toBe(5);
    expect([...w.lamps].reduce((a, b) => a + b, 0)).toBe(5);
    expect(w.coverageAt(4, 29, 'guvenlik')).toBeGreaterThan(before);
    expect(w.canDecor(5, 29, 'yolLambasi')).toBe(false); // yol olmayan kareye konmaz
    // Kayıt ve yıkım
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).lamps[w.idx(4, 30)]).toBe(1);
    w.bulldoze([[4, 30]]);
    expect(w.lamps[w.idx(4, 30)]).toBe(0);
  });
});

describe('maç günü otoparkı (Not 24)', () => {
  it('stadyumun yanındaki otopark dolar, yer bitince arabalar dolaşır', () => {
    const w = town(true);
    w.tick = MATCH;
    w.step();
    expect(w.traffic.matchOn).toBe(true);
    expect(w.traffic.hasMatchParking()).toBe(true);
    run(w, 25); // maç 2 saat = 30 sn
    expect(w.traffic.parkedTotal).toBe(MAC.yer.otopark);
    expect(w.traffic.matchStats.parked).toBeGreaterThan(0);
    expect(w.events.news.some((n) => n.text.includes('otoparkına'))).toBe(true);
    // Maç bitince otoparktakiler azar azar eve döner
    w.tick = AFTER;
    run(w, 1);
    expect(w.traffic.matchOn).toBe(false);
    run(w, 30);
    expect(w.traffic.parkedTotal).toBe(0);
    expect(w.events.news.some((n) => n.text.startsWith('Maç bitti'))).toBe(true);
  });

  it('otopark yoksa taraftar yer arar: trafik daha uzun sürer, haber otopark önerir', () => {
    const a = town(false), b = town(true);
    b.placeDecor([[25, 31]], 'katliOtopark');
    for (const w of [a, b]) { w.tick = MATCH; run(w, 28); }
    expect(a.traffic.matchStats.parked).toBe(0);
    expect(a.traffic.matchStats.circled).toBeGreaterThan(b.traffic.matchStats.circled);
    expect(a.events.news.some((n) => n.text.includes('otopark yok'))).toBe(true);
    a.tick = AFTER; run(a, 1);
    expect(a.events.news.some((n) => n.text.includes('otopark kur'))).toBe(true);
  });
});
