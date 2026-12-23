import { describe, expect, it } from 'vitest';
import { AracTuru } from '../src/data/araclar';
import { EKONOMI } from '../src/data/ekonomi';
import { OTOBUS } from '../src/data/otobus';
import { durakEylem } from '../src/sim/durak';
import { durakSonuc, otobusRed } from '../src/sim/otobus';
import { trafficAdvice } from '../src/sim/advisor';
import { GeriAl } from '../src/sim/undo';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const col = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);

/** Uzun cadde: solda evler, sağda dükkânlar; altta paralel ikinci yol (blok dönülebilir). */
function kasaba(seed = 5, belediye = true) {
  const w = new World(seed, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2); w.placeRoads(row(8, 36, 40), 1);
  for (const i of [8, 26, 47]) w.placeRoads(col(i, 30, 7), 1);
  w.zoneTiles(row(12, 29, 12), Zone.Residential); w.zoneTiles(row(34, 29, 10), Zone.Commercial);
  for (let k = 0; k < 12; k++) w.placeBuilding(12 + k, 29, 3);
  for (let k = 0; k < 10; k++) w.placeBuilding(34 + k, 29, 3);
  if (belediye) w.placeService(27, 31, 'belediye');
  return w;
}
const saat = (w: World, h: number) => { w.tick = Math.round((h - 7) * 150) + (h < 7 ? 3600 : 0); };
const kos = (w: World, sn: number, f?: () => void) => { for (let k = 0; k < sn * 10; k++) { w.step(); f?.(); } };
const otobusler = (w: World) => w.traffic.cars.filter((c) => c.kind === AracTuru.Belediye);

describe('otobüs durağı (SORULAR 169)', () => {
  it('yalnızca düz yola konur, nedeni bellidir', () => {
    const w = kasaba();
    expect(otobusRed(w, 16, 30)).toBeNull();
    expect(otobusRed(w, 16, 33)).toBe('yol');
    expect(otobusRed(w, 26, 30)).toBe('duz');
    w.placeRoads(row(8, 45, 20), 8); expect(otobusRed(w, 15, 45)).toBe('otoyol');
    w.placeDecor([[20, 30]], 'gecit'); expect(otobusRed(w, 20, 30)).toBe('gecit');
    expect(w.placeOtobus(16, 30)).toBe(1);
    expect(otobusRed(w, 18, 30)).toBe('yakin');
    expect(otobusRed(w, 19, 30)).toBeNull();
    expect(w.placeDecor([[16, 30]], 'gecit')).toBe(0);
    expect(w.placeDecor([[16, 30]], 'lamba')).toBe(0);
  });

  it('sıradaki adım söylenir: belediye, ikinci durak, yol bağlantısı, hazır', () => {
    const a = kasaba(5, false); a.placeOtobus(16, 30); expect(durakSonuc(a, a.idx(16, 30))).toBe('belediye');
    const w = kasaba(); w.placeOtobus(16, 30); expect(durakSonuc(w, w.idx(16, 30))).toBe('birDaha');
    w.placeRoads(row(8, 50, 10), 1); w.placeOtobus(12, 50); expect(durakSonuc(w, w.idx(12, 50))).toBe('bagsiz');
    w.placeOtobus(38, 30); expect(durakSonuc(w, w.idx(38, 30))).toBe('basladi');
    w.placeOtobus(20, 36); expect(durakSonuc(w, w.idx(20, 36))).toBeNull();
  });

  it('aynı otobüs duraktan durağa gider, her durakta bekler; gece çalışmaz', () => {
    const w = kasaba(); w.placeOtobus(16, 30); w.placeOtobus(38, 30); saat(w, 9);
    const gezilen = new Map<number, Set<number>>(); let bekleme = 0;
    kos(w, 120, () => { for (const c of otobusler(w)) if (c.dur !== undefined) { bekleme++; (gezilen.get(c.id) ?? gezilen.set(c.id, new Set()).get(c.id)!).add(c.path[c.path.length - 1]); } });
    expect([...gezilen.values()].some((s) => s.size === 2)).toBe(true);
    expect(bekleme).toBeGreaterThan(40);
    expect(otobusler(w).length).toBeLessThanOrEqual(2);
    saat(w, 23.2); kos(w, 90);
    expect(otobusler(w).length).toBe(0);
  });

  it('durağa yakın evler otobüse biner; belediyesiz ya da tek durakla etki yok; ray payı iki kez sayılmaz', () => {
    const w = kasaba(); saat(w, 9); w.step();
    expect(w.traffic.transitShare).toBeCloseTo(0.05);
    w.placeOtobus(16, 30); w.step(); expect(w.traffic.transitShare).toBeCloseTo(0.05);
    w.placeOtobus(38, 30); w.step();
    expect(w.traffic.transitShare).toBeGreaterThan(0.08);
    expect(w.traffic.transitShare).toBeLessThanOrEqual(0.15 + OTOBUS.azamiPay);
    expect(w.traffic.railShare).toBe(0);
    expect(w.traffic.durakAgi.durak).toBe(1);
    const b = kasaba(5, false); b.placeOtobus(16, 30); b.placeOtobus(38, 30); saat(b, 9); b.step();
    expect([b.traffic.transitShare, b.traffic.durakAgi.durak]).toEqual([0, 0]);
  });

  it('duraklar trafiği tıkamaz (üç tohum)', () => {
    let once = 0, sonra = 0;
    for (const s of [5, 6, 7]) for (const durak of [false, true]) {
      const w = kasaba(s); if (durak) for (const [i, j] of [[16, 30], [38, 30], [27, 30], [30, 36]]) w.placeOtobus(i, j);
      saat(w, 8); kos(w, 240);
      if (durak) sonra += w.traffic.score; else once += w.traffic.score;
    }
    console.log(`akış ortalaması duraksız ${(once / 3).toFixed(2)}, duraklı ${(sonra / 3).toFixed(2)}`);
    expect(sonra).toBeGreaterThan(once * 0.85);
  });

  it('yol değişince durak kalkar, para geri gelir, haber verilir', () => {
    for (const boz of [(w: World) => w.placeRoads(col(16, 31, 3), 1), (w: World) => w.placeRoads(row(14, 30, 5), 8), (w: World) => w.bulldoze([[16, 30]])]) {
      const w = kasaba(); w.mode = 'simulasyon'; w.money = 50000; w.rekor = 5000;
      const m = w.money; w.placeOtobus(16, 30); expect(w.money).toBe(m - EKONOMI.yol[OTOBUS.tur]);
      const h = w.harcanan; boz(w); w.otobusTara();
      expect(w.otobusDuraklari()).toEqual([]);
      expect(w.harcanan).not.toBe(h);
    }
    const w = kasaba(); w.placeOtobus(16, 30); w.placeRoads(col(16, 31, 3), 1); w.otobusTara();
    expect(w.events.news.some((n) => n.text.startsWith('🚏'))).toBe(true);
  });

  it('katmanlı Yık önce durağı alır; kayıt ve geri al durağı bilir', () => {
    const w = kasaba(); w.placeOtobus(16, 30);
    expect(w.topLayer(16, 30)).toBe('otobusDurak');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).otobusDuraklari()).toEqual([w.idx(16, 30)]);
    const g = new GeriAl(); g.before(w); w.placeOtobus(38, 30); g.commit(w);
    expect(g.undo(w)!.otobusDuraklari()).toEqual([w.idx(16, 30)]);
    w.bulldozeTop([[16, 30]]);
    expect(w.otobusDuraklari()).toEqual([w.idx(38, 30)]);
    expect(w.isRoad(16, 30)).toBe(true);
  });

  it('ray yoksa ve belediye varsa 👉 otobüs durağını açar; danışman durağı önerir', () => {
    const w = kasaba(); w.traffic.durakAgi = { durak: 0, oran: 0, uzak: { i: 14, j: 29 } };
    expect(durakEylem(w)).toEqual({ arac: 'yol', yol: OTOBUS.tur });
    Object.defineProperty(w.traffic, 'score', { get: () => 0.4 });
    w.population = 500; w.step(); w.population = 500;
    expect(trafficAdvice(w).some((o) => o.tur === 'otobusDurak')).toBe(true);
    w.placeOtobus(16, 30); w.placeOtobus(38, 30); w.step(); w.population = 500;
    expect(trafficAdvice(w).some((o) => o.tur === 'otobusDurak')).toBe(false);
  });
});
