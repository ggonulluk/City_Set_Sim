import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { EKONOMI, HIZMET_FIYAT } from '../src/data/ekonomi';
import { GOREVLER } from '../src/data/gorevler';
import { HIZMETLER } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function city(mode: 'serbest' | 'simulasyon') {
  const w = new World(5, 64, { flat: true });
  w.mode = mode;
  return w;
}

describe('ekonomi (simülasyon modu)', () => {
  it('yol, köprüsüz kare başına fiyatla ödenir; yükseltmede fark ödenir', () => {
    const w = city('simulasyon');
    expect(w.placeRoads(row(10, 30, 20), 1)).toBe(20);
    expect(w.money).toBe(EKONOMI.baslangic - 20 * EKONOMI.yol[1]);
    const m = w.money;
    w.placeRoads(row(10, 30, 20), 2);
    expect(w.money).toBe(m - 20 * (EKONOMI.yol[2] - EKONOMI.yol[1]));
  });

  it('para yetmezse komut yapılmaz ve nedeni bildirilir', () => {
    const w = city('simulasyon');
    w.money = 50;
    expect(w.placeRoads(row(10, 30, 20), 1)).toBe(0);
    expect(w.refused).toBe('para');
    expect(w.money).toBe(50);
    w.placeRoads(row(10, 30, 4), 1);
    expect(w.money).toBe(10);
    expect(w.placeService(10, 28, 'okul')).toBe(false);
  });

  it('serbest modda para harcanmaz', () => {
    const w = city('serbest');
    w.money = 0;
    expect(w.placeRoads(row(10, 30, 20), 3)).toBe(20);
    expect(w.placeService(10, 28, 'hastane')).toBe(true);
    expect(w.money).toBe(0);
  });

  it('vergi gelir, bakım gider; saat saat işlenir', () => {
    const w = city('simulasyon');
    w.placeRoads(row(10, 30, 30), 1);
    w.zoneTiles(row(10, 29, 30), Zone.Residential);
    for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 2);
    w.placeService(12, 31, 'okul');
    const b = w.budgetPerDay();
    // Not 144: iş yalnızca okulda; çalışan kişi okul çalışanı kadar, gerisi işsiz (az verir)
    const ok = HIZMETLER.okul.calisan, V = EKONOMI.vergi;
    expect(b.vergi).toBeCloseTo(ok * V.calisan + (30 * 12 - ok) * V.issiz);
    expect(b.isyeri).toBe(0);
    expect(b.alisveris).toBe(0);
    expect(b.bakim).toBe(HIZMET_FIYAT.okul.bakim);
    const m = w.money;
    for (let k = 0; k < TICKS_PER_HOUR * 24; k++) w.step();
    // Bir gün: bina sayısı değişebilir (büyüme), yaklaşık bir günlük net
    expect(w.money - m).toBeGreaterThan((b.gelir - b.gider) * 0.8);
  });

  it('yüksek vergi daha çok gelir ama daha az talep', () => {
    const mk = (tax: number) => { const w = city('simulasyon'); w.tax = tax; w.placeRoads(row(10, 30, 30), 1); w.zoneTiles(row(10, 29, 30), Zone.Residential); for (let k = 0; k < 10; k++) w.placeBuilding(10 + k, 29, 1); w.step(); for (let k = 0; k < 20; k++) w.step(); return w; };
    const lo = mk(0), hi = mk(2);
    expect(hi.budgetPerDay().vergi).toBeGreaterThan(lo.budgetPerDay().vergi);
    expect(hi.demand.r).toBeLessThan(lo.demand.r);
  });

  it('iflas yok: para eksiye düşünce destek gelir, haber çıkar', () => {
    const w = city('simulasyon');
    w.placeRoads(row(10, 30, 10), 1);
    expect(w.placeService(12, 31, 'itfaiye')).toBe(true);
    w.money = 5;
    w.missions.index = GOREVLER.length; // görev ödülü araya girmesin
    for (let k = 0; k < TICKS_PER_HOUR * 3; k++) w.step();
    expect(w.money).toBeGreaterThan(0);
    expect(w.events.news.some((n) => n.text.includes('Destek'))).toBe(true);
  });

  it('kayıt modu, parayı ve vergiyi saklar; eski kayıt serbest açılır', () => {
    const w = city('simulasyon');
    w.tax = 2; w.money = 1234;
    const d = JSON.parse(JSON.stringify(w.toSave()));
    const w2 = World.fromSave(d);
    expect([w2.mode, w2.money, w2.tax]).toEqual(['simulasyon', 1234, 2]);
    delete d.mode; delete d.money; delete d.tax; d.v = 3;
    expect(World.fromSave(d).mode).toBe('serbest');
  });
});

describe('kilit açma (bütçeli mod)', () => {
  it('hastane ve bulvar başta kilitli; nüfus artınca açılır, haber çıkar, sonra kapanmaz', () => {
    const w = city('simulasyon');
    w.placeRoads(row(10, 30, 40), 1);
    expect(w.placeService(10, 31, 'hastane')).toBe(false);
    expect(w.refused).toBe('kilit');
    expect(w.placeRoads(row(10, 30, 5), 3)).toBe(0);
    expect(w.placeService(10, 31, 'okul')).toBe(true); // baştan açık
    w.zoneTiles(row(10, 29, 40), Zone.Residential);
    for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 2); // 360 kişi
    for (let k = 0; k < 20; k++) w.step();
    expect(w.rekor).toBeGreaterThanOrEqual(250);
    expect(w.events.news.some((n) => n.text.includes('Hastane'))).toBe(true);
    expect(w.isUnlocked('yol', 3)).toBe(true);
    w.bulldoze(row(10, 29, 30));
    for (let k = 0; k < 20; k++) w.step();
    expect(w.population).toBeLessThan(100);
    expect(w.isUnlocked('hizmet', 'hastane')).toBe(true); // rekor kalır
    expect(w.placeService(14, 31, 'hastane')).toBe(true);
  });

  it('serbest modda her şey açık', () => {
    const w = city('serbest');
    expect(w.isUnlocked('hizmet', 'stadyum')).toBe(true);
  });
});
