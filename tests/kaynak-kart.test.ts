import { describe, expect, it } from 'vitest';
import { GEMI } from '../src/data/gemi';
import { KAYNAK_METIN } from '../src/data/kaynak';
import { KOY_METIN } from '../src/data/koy';
import { buildDemoCity } from '../src/sim/demo';
import { bosaCalisan, depoKaybi, kaynakBilgi, malSatis } from '../src/sim/kaynak';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

describe('kaynak kartı (SORULAR 170)', () => {
  it('mal önce dükkânlara, sonra nüfus kadar şehir dışına, kalanı depoya', () => {
    expect(malSatis(50, 80, 100)).toEqual({ dis: 0, depo: 0 });
    expect(malSatis(150, 80, 100)).toEqual({ dis: 70, depo: 0 });
    expect(malSatis(230, 80, 100)).toEqual({ dis: 100, depo: 50 });
  });

  it('boşa çalışan yapı: kalanlar yine yetmeli, son yapı hiç fazla sayılmaz', () => {
    expect(bosaCalisan([600], 10)).toBe(0);
    expect(bosaCalisan([600, 600], 700)).toBe(0);
    expect(bosaCalisan([600, 300, 600], 900)).toBe(1);
    expect(bosaCalisan([600, 600, 600], 500)).toBe(2);
    expect(bosaCalisan([], 0)).toBe(0);
  });

  it('deneme şehrinde beş kart da göstergeyle aynı sayıları söyler, durum sayıyla uyuşur', () => {
    const w = buildDemoCity();
    w.step();
    const e = kaynakBilgi(w, 'elektrik'), m = kaynakBilgi(w, 'mal'), b = kaynakBilgi(w, 'ekmek'), h = kaynakBilgi(w, 'hammadde');
    expect(e.uretim).toBe(w.supply.elektrik.uretim);
    for (const k of [e, m, b, h, kaynakBilgi(w, 'su')]) expect(k.durum === 'az').toBe(k.uretim < k.istenen);
    expect(b.soz).toBe(KOY_METIN[w.ekmekSoz()]);
    expect(m.soz).toBe(KAYNAK_METIN.malDis); // dengeli şehir: artan mal satılır, depoda kalmaz
    expect(m.satis!.depo).toBe(0);
    expect(m.istenen + m.satis!.dis).toBe(m.uretim);
  });

  it('kaynağı fazla olan yapı ve bakımı; serbest oyunda bakım yok, su ve elektrikte fazla denmez', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(row(5, 30, 50), 2);
    for (const i of [8, 10, 12]) expect(w.placeService(i, 31, 'firin')).toBe(true);
    for (const i of [14, 15, 16, 17]) expect(w.placeService(i, 31, 'ruzgar')).toBe(true);
    w.step();
    Object.assign(w.gida, { bugday: 5000, ekmek: 5000, ihtiyac: 1000 });
    const s = kaynakBilgi(w, 'ekmek');
    expect(s.durum).toBe('fazla');
    expect(s.bosa).toEqual({ id: 'firin', adet: 2, bakim: 0 });
    expect(s.soz).toBe(KAYNAK_METIN.ekmekFazla);
    w.mode = 'simulasyon';
    const b = kaynakBilgi(w, 'ekmek');
    expect(b.bosa!.bakim).toBe(Math.round(60 * (1 - w.budgetPerDay().indirimOran)));
    expect(b.soz).toBe(`${KAYNAK_METIN.ekmekFazla} ${KAYNAK_METIN.bakim}`);
    expect(kaynakBilgi(w, 'elektrik')).toMatchObject({ durum: 'yeter', soz: KAYNAK_METIN.elektrikYedek });
  });

  it('depo kaybı: fazlanın yarısı, en çok %30', () => {
    expect(depoKaybi(0, 100)).toBe(0);
    expect(depoKaybi(0, 0)).toBe(0);
    expect(depoKaybi(20, 100)).toBeCloseTo(0.1);
    expect(depoKaybi(100, 100)).toBe(0.3);
  });

  it('satılamayan mal yalnızca Sim yardımı ve bütçeli oyunda vergiyi azaltır; gemi uğrayınca kayıp artmaz', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(row(5, 30, 50), 2);
    w.zoneTiles(row(8, 29, 20), Zone.Residential); w.zoneTiles(row(30, 29, 20), Zone.Industrial);
    for (let k = 0; k < 20; k++) { w.placeBuilding(8 + k, 29, 2); w.placeBuilding(30 + k, 29, 1); }
    w.placeService(8, 31, 'tasocagi');
    w.step();
    Object.assign(w.ham, { mal: w.population * 2, dukkan: 0 }); // yarısı satılır, yarısı depoda
    const oku = (zor: boolean, mode: 'simulasyon' | 'serbest') => { w.zincirZor = zor; w.mode = mode; return w.budgetPerDay(); };
    const arcade = oku(false, 'simulasyon'), serbest = oku(true, 'serbest');
    expect(arcade.depo + serbest.depo).toBe(0);
    expect(kaynakBilgi(w, 'mal')).toMatchObject({ durum: 'fazla', soz: KAYNAK_METIN.malDepo });
    const sim = oku(true, 'simulasyon');
    expect(sim.depo).toBeGreaterThan(0);
    expect(sim.isyeri + sim.depo).toBeCloseTo(arcade.isyeri);
    expect(sim.gelir).toBeCloseTo(arcade.gelir - sim.depo);
    expect(sim.depo / arcade.isyeri).toBeCloseTo(0.25); // dükkân yok: iş yeri vergisinin tamamı fabrikadan
    expect(kaynakBilgi(w, 'mal')).toMatchObject({ kayip: Math.round(sim.depo), soz: `${KAYNAK_METIN.malDepo} ${KAYNAK_METIN.depoVergi}` });
    w.ham.mal += GEMI.limanMal; w.gemi.malSaat = 5;
    expect(w.budgetPerDay().depo).toBeLessThan(sim.depo);
  });
});
