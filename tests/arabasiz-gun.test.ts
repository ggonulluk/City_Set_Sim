import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { TOPLU, TOPLU_METIN } from '../src/data/topluTasima';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { durakSozu } from '../src/ui/advisorPanel';

/** Deneme şehrinin otobüs durakları olmadan hâli (SORULAR 169: duraklar ağı eşiğin üstüne çıkarıyor). */
function otobussuz(): World {
  const w = buildDemoCity();
  w.otobus.fill(0); w.version.decor++;
  return w;
}
/** Deneme şehri eşiğin biraz altında: durağa uzak evlerin bir kısmı kaldırılınca ağ yeterli olur. */
function yeterliSehir(): World {
  const w = otobussuz();
  for (let k = 0; k < 40; k++) w.step();
  for (let n = 0; n < 140 && w.traffic.durakAgi.oran < TOPLU.yeter + 0.03; n++) {
    const u = w.traffic.durakAgi.uzak!;
    w.bulldoze([[u.i, u.j]]);
    for (let k = 0; k < 10; k++) w.step();
  }
  expect(w.traffic.durakAgi.oran).toBeGreaterThan(TOPLU.yeter);
  return w;
}
const haberler = (w: World) => w.events.news.map((n) => n.text);

describe('Arabasız gün (SORULAR 148)', () => {
  it('durak ağı yetmezse başlamaz', () => {
    const w = otobussuz();
    for (let k = 0; k < 40; k++) w.step();
    expect(w.traffic.durakAgi.oran).toBeLessThan(TOPLU.yeter);
    expect(w.arabasizGunBasla()).toBe('durak');
    expect([w.arabasizGun, w.gunSonra]).toEqual([false, 0]);
    expect(new World(1, 48, { flat: true }).arabasizGunBasla()).toBe('durak');
  });

  it('otobüs durakları da ağı tamamlar (B kararı)', () => {
    const w = buildDemoCity();
    for (let k = 0; k < 40; k++) w.step();
    expect(w.traffic.durakAgi.oran).toBeGreaterThan(TOPLU.yeter);
    expect(w.arabasizGunBasla()).toBe('basladi');
  });

  it('raylı payı 1,5 katına çıkar, kayıtta sürer, bitince eski hâline döner ve rozet verir', () => {
    const w = yeterliSehir(), once = w.traffic.railShare, para = w.money;
    expect(once).toBeGreaterThan(0);
    w.events.news.length = 0;
    expect(w.arabasizGunBasla()).toBe('basladi');
    expect(w.money).toBe(para);
    expect(haberler(w)).toContain(TOPLU_METIN.haberGun);
    expect(w.traffic.railShare / once).toBeCloseTo(TOPLU.gun.payCarpan, 5);
    expect(w.arabasizGunBasla()).toBe('suruyor');

    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    for (let k = 0; k < 20; k++) y.step();
    expect([y.arabasizGun, y.gunBitis, y.gunSonra]).toEqual([true, w.gunBitis, w.gunSonra]);
    y.tick = y.gunBitis - 1;
    y.events.news.length = 0;
    y.step();
    expect(haberler(y)).toContain(TOPLU_METIN.haberGunBitti);
    expect([y.arabasizGun, y.yolcuDostu]).toEqual([false, 1]);
    expect(y.traffic.railShare / once).toBeCloseTo(1, 1);
    expect(y.arabasizGunBasla()).toBe('bekle');
    for (let k = 0; k < TICKS_PER_HOUR + 1; k++) y.step();
    expect(y.rozetler.has('yolcuDostu')).toBe(true);
    expect(World.fromSave(y.toSave()).yolcuDostu).toBe(1);
  });

  it('sürerken kart sabit cümleyi söyler', () => {
    expect(durakSozu({ durak: 2, oran: 0.5, uzak: null }, true)).toBe(TOPLU_METIN.gunSuruyorSoz);
  });
});
