import { afterEach, describe, expect, it } from 'vitest';
import { BINALAR } from '../src/data/binalar';
import { karneKayit, yilDizi, yilPuan } from '../src/sim/karne';
import { ARSA } from '../src/data/arsa';
import { arsaFiyat, arsaSecenekler, geriBilgi, arsaYukle } from '../src/sim/arsa';
import { hibeTutar } from '../src/sim/ekonomiUsta';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

/** 1.500 kişiyi aşan düz şehir: belediye, yol ve boş yerler. */
function sehir(): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  for (const j of [10, 14, 18, 30, 40]) w.placeRoads(Array.from({ length: 50 }, (_, i) => [i + 5, j] as [number, number]), 1);
  for (const j of [11, 13, 15]) for (let i = 5; i < 24; i++) { w.zoneTiles([[i, j]], 1); w.placeBuilding(i, j, 3); }
  for (let i = 5; i < 24; i++) { w.zoneTiles([[i, 17]], 2); w.placeBuilding(i, 17, 3); }
  w.rekor = 5000;
  expect(w.placeService(30, 11, 'belediye')).toBe(true);
  w.mode = 'simulasyon'; w.yardimSec('sim'); w.ekoBas = -1e9; w.events.yas = 'buyuk'; w.money = 20000;
  (w as unknown as { updateStats(): void }).updateStats();
  return w;
}
const ay = (w: World, n: number): void => { for (let h = 0; h < n * 24; h++) { w.tick += 150; (w as unknown as { economyHour(): void }).economyHour(); } };
const kayitla = (w: World): World => World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
afterEach(() => { ARSA.acik = true; });

describe('Arsa satışı (SORULAR 315)', () => {
  it('yalnızca Usta, gerçek ekonomi, 12+, 1.500 kişi ve belediyeyle açılır', () => {
    const w = sehir();
    expect(w.population).toBeGreaterThan(1500);
    expect(w.arsaNeden(20, 31, 3)).toBeNull();
    w.events.yas = 'orta'; expect(w.arsaNeden(20, 31, 3)).toBe('kapali'); w.events.yas = 'buyuk';
    w.ekonomiSec(true); expect(w.arsaNeden(20, 31, 3)).toBe('kapali'); w.ekonomiSec(false);
    ARSA.acik = false; expect(w.arsaSat(20, 31, 3)).toBeNull(); ARSA.acik = true;
    w.bulldoze([[30, 11]]); expect(w.arsaNeden(20, 31, 3)).toBe('belediye');
  });

  it('dolu, yolsuz, kıyıdaki ve köy ya da doğa planlı yer satılmaz', () => {
    const w = sehir();
    expect(w.arsaNeden(10, 10, 3)).toBe('yer');
    expect(w.arsaNeden(10, 50, 3)).toBe('yol');
    expect(w.arsaNeden(20, 31, 5)).toBe('yer');
    w.plan.boya([[20, 31]], w.plan.yeni('Doğa', 6, 'doga')); expect(w.arsaNeden(20, 31, 3)).toBe('plan');
    w.terrain.tiles[w.idx(26, 33)] = 0; // su
    expect(w.arsaNeden(24, 31, 3)).toBe('kiyi');
  });

  it('fiyat büyüklük, merkeze yakınlık ve bölgeyle artar', () => {
    const w = sehir(), f = (i: number, j: number, n: number, b?: 1 | 2 | 3) => arsaFiyat(w, i, j, n, b).bedel;
    expect(f(28, 31, 3)).toBeGreaterThan(f(50, 41, 3));
    expect(f(28, 31, 3)).toBeGreaterThan(f(28, 31, 2));
    expect(f(28, 31, 3, 2)).toBeGreaterThan(f(28, 31, 3, 1));
    expect(f(28, 31, 3, 1)).toBeGreaterThan(f(28, 31, 3)); // plansız daha ucuz
  });

  it('satış parayı verir; yer kilitlenir, alıcı iki ay sonra kurar ve her ay yük gelir', () => {
    const w = sehir(), m = w.money, once = w.budgetPerDay();
    const a = w.arsaSat(20, 31, 3)!;
    expect(w.money - m).toBe(a.bedel);
    expect(w.butce.acik.k.arsaSatis).toBe(a.bedel);
    expect(hibeTutar(w.budgetPerDay().gelir)).toBe(hibeTutar(once.gelir)); // hibe satıştan büyümez
    expect(w.budgetPerDay().arsa).toBe(0);
    for (const kurulu of [false, true]) {
      if (kurulu) ay(w, 3);
      expect(a.kuruldu).toBe(kurulu);
      const n = w.buildings.size;
      expect([w.canRoad(21, 32), w.canPath(21, 32), w.canRail(21, 32, 1), w.canZone(21, 32, 2), w.canDecor(21, 32, 'bank'), w.canService(21, 32, 'park'), w.canBulldoze(21, 32), w.canCableStation(21, 32)]).toEqual(Array(8).fill(false));
      expect(w.topLayer(21, 32)).toBeNull();
      expect(w.bulldoze([[21, 32]]) + w.zoneTiles([[21, 32]], 3) + w.bulldozeTop([[21, 32]])).toBe(0);
      expect([w.editGuard.lockCorner(21, 32), w.editGuard.treeOk(21, 32), w.editGuard.paintOk!(21, 32, true), w.editGuard.streamOk!(21, 32)]).toEqual([true, false, false, false]);
      expect(w.viaductOk([[19, 32], [20, 32], [21, 32], [22, 32], [23, 32]])).toBe(false);
      expect(w.buildings.size).toBe(n);
    }
    expect(w.buildingAt(21, 32)?.level).toBe(3);
    const b = w.budgetPerDay();
    expect(b.arsa).toBeGreaterThan(a.n * a.n * ARSA.yuk.rahat);
    expect(a.odenen).toBeGreaterThan(0);
    // Şehir satıştan sonra her ay daha az kazanır (vergi düşülünce bedelin onda biri)
    const evsiz = sehir(); ay(evsiz, 3);
    expect(b.gelir - b.gider).toBeLessThan(evsiz.budgetPerDay().gelir - evsiz.budgetPerDay().gider + 60);
  });

  it('bekleten az verir, arsayı boş tutar, yakın evler hoşlanmaz, sonra kurar', () => {
    const w = sehir(), kur = w.arsaTeklif(20, 19, 3, false), a = w.arsaSat(20, 19, 3, true)!;
    expect(a.bedel).toBeLessThan(kur);
    ay(w, 5);
    expect(a.kuruldu).toBe(false);
    expect(w.budgetPerDay().arsa).toBeGreaterThan(0); // çevredeki evlerin vergisi azalır
    for (let i = 0; i < 300; i++) w.step();
    expect(w.refah.parcalar.some((p) => p.id === 'bosArsa')).toBe(true);
    ay(w, 14);
    expect(a.kuruldu).toBe(true);
  });

  it('yılda en çok iki satış; geri alma bir yıl sonra, bugünkü bedelle ve kârsız', () => {
    const w = sehir(), a = w.arsaSat(20, 31, 3)!;
    expect(w.arsaSat(24, 31, 3)).not.toBeNull();
    expect(w.arsaNeden(28, 31, 3)).toBe('yil');
    expect(w.arsaGeriNeden(a)).toBe('erken');
    ay(w, 12); w.money = 100; expect(w.arsaGeriNeden(a)).toBe('para');
    w.money = 50000;
    const g = w.arsaGeriBedel(a), m = w.money;
    expect(g.toplam).toBe(g.arsa + g.pay + g.yapi);
    expect(g.toplam).toBeGreaterThan(a.bedel);
    expect(w.arsaGeriAl(a)).toBe(true);
    expect(m - w.money).toBe(g.toplam);
    expect([w.satildi(21, 32), !!w.buildingAt(21, 32), w.zones[w.idx(21, 32)], w.arsalar.length]).toEqual([false, false, 0, 1]);
    expect(w.canRoad(21, 32)).toBe(true);
  });

  it('kayıt: arsa, yük ve kilit geri gelir; bozuk veri atlanır; satışı olmayan kayıtta alan yok', () => {
    const w = sehir();
    expect('arsa' in w.toSave()).toBe(false);
    w.arsaSat(20, 31, 3); ay(w, 3);
    const v = kayitla(w);
    expect(v.arsalar[0]).toEqual({ ...w.arsalar[0], odenen: Math.round(w.arsalar[0].odenen) });
    expect([v.satildi(21, 32), v.arsaSay, v.arsaYil]).toEqual([true, 1, w.arsaYil]);
    const iyi = [1, 5, 5, 3, 1, 0, 10, 900, 12, 1, 0];
    expect(arsaYukle([1, 1, 1, iyi, [2, 6, 6, 3, 1, 0, 1, 1, 1, 0, 0], [3, 63, 5, 3, 1, 0, 1, 1, 1, 0, 0], ['x'], null, [4, 20, 20, 9, 1, 0, 1, 1, 1, 0, 0]], 64).l.map((a) => a.no)).toEqual([1]);
    expect(arsaYukle('bozuk', 64).l).toEqual([]);
  });

  it('Geri Al satışı bozmaz: satış öncesine dönülmez, sonraki adım geri alınınca yapı ve para kalır', () => {
    let w = sehir();
    const g = new GeriAl(), adim = (f: () => void) => { g.before(w); f(); g.commit(w); };
    adim(() => w.placeRoads([[5, 20], [5, 21]], 1));
    w.arsaSat(20, 31, 3);
    const para = w.money;
    expect(g.undo(w)).toBeNull();
    expect([w.money, g.size]).toEqual([para, 0]);
    adim(() => w.placeRoads([[5, 22], [5, 23]], 1));
    ay(w, 3);
    const odenen = w.arsalar[0].odenen;
    w = g.undo(w)!;
    expect(w.isRoad(5, 22)).toBe(false);
    expect([w.arsalar[0].kuruldu, w.arsalar[0].odenen, w.buildingAt(21, 32)?.level, w.canBulldoze(21, 32)]).toEqual([true, odenen, 3, false]);
  });

  it('geri alma kartının sayıları gerçek değişimle aynı yönde; kapatılınca ya da basit ekonomide kart yok', () => {
    const w = sehir(), a = w.arsaSat(20, 31, 3)!; ay(w, 3);
    expect(geriBilgi(w, a)).toMatchObject({ neden: 'erken', kalan: ARSA.geri.ay - (w.day - a.gun) });
    ay(w, 12); w.money = 50000;
    const g = geriBilgi(w, a)!, once = w.budgetPerDay();
    expect([g.neden, g.kalan, g.kisi]).toEqual([null, 0, 9 * BINALAR[a.bolge][2].kapasite]);
    ARSA.geri.acik = false;
    try { expect(geriBilgi(w, a)).toBeNull(); expect(w.arsaGeriAl(a)).toBe(false); } finally { ARSA.geri.acik = true; }
    w.arsaGeriAl(a);
    const sonra = w.budgetPerDay();
    expect(Math.abs(sonra.gelir - sonra.gider - once.gelir + once.gider - g.aylik)).toBeLessThan(Math.max(40, Math.abs(g.aylik) * 0.25));
  });

  it('karne: satılan arsa yılına yazılır, puanı ve satışsız kaydı değiştirmez', () => {
    const w = sehir(); expect(w.karneVar).toBe(true);
    ay(w, 1); expect(karneKayit(w.karne)).not.toHaveProperty('s');
    w.arsaSat(20, 31, 3); expect(w.karne.satis).toBe(1);
    expect(kayitla(w).karne.satis).toBe(1);
    ay(w, 12);
    const y = w.karne.yillar[0], { satis, ...oteki } = y;
    expect(satis).toBe(1); expect(yilPuan(y)).toBe(yilPuan(oteki)); expect(w.karne.satis).toBe(0);
    expect(kayitla(w).karne.yillar).toEqual(w.karne.yillar);
    expect(yilDizi(oteki)).toHaveLength(6);
  });

  it('basit ekonomide yeni satış yok ama arsa kilitli ve yükü sürer', () => {
    const w = sehir(), a = w.arsaSat(20, 31, 3)!; ay(w, 3);
    w.ekonomiSec(true);
    expect([w.arsaNeden(24, 31, 3), w.canBulldoze(21, 32), w.arsaGeriNeden(a)]).toEqual(['kapali', false, 'kapali']);
    expect(w.budgetPerDay().arsa).toBeGreaterThan(a.n * a.n * ARSA.yuk.rahat);
  });

  it('hangi alıcının iyi olduğu şehrin durumuna göre değişir', () => {
    const w = sehir(), su = w.supply.su, el = w.supply.elektrik;
    const ayar = (oran: number) => { for (const s of [su, el]) { s.tuketim = 1000; s.uretim = 1000 / oran; } w.blocked.clear(); };
    const iyi = (i: number, j: number) => { const [k, b] = arsaSecenekler(w, i, j, 3); return k.kalan > b.kalan ? 'kuran' : 'bekleten'; };
    ayar(0.5); expect(iyi(10, 19)).toBe('kuran'); // altyapı boş, çevre dolu
    ayar(1); expect(iyi(45, 41)).toBe('bekleten'); // altyapı dolu, çevre boş
  });

  it('canlı dönemde satıp durgunlukta geri almak hiçbir alıcıyla kârlı değil', () => {
    const d = ARSA.fiyat.donem;
    expect((1 + d) * Math.max(1, ARSA.bekleten.kat + ARSA.bekleten.donem)).toBeLessThan((1 - d) * (1 + ARSA.geri.pay));
  });
});
