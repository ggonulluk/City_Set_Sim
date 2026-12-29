import { describe, expect, it } from 'vitest';
import { KREDI, KREDI_METIN, type KrediId } from '../src/data/kredi';
import { destekTuru, kalanAna, krediAc, krediRed, krediSaat, krediYukle } from '../src/sim/kredi';
import { raporOzet } from '../src/sim/butceRapor';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';

const iyi = { kredi: null, belediye: true, nufus: 600, net: 2000 };
function saatler(w: World, n: number): void {
  const e = w as unknown as { economyHour(): void };
  for (let k = 0; k < n; k++) { w.tick += TICKS_PER_HOUR; e.economyHour(); }
}
function sehir(): World { const w = buildDemoCity(); w.butceliyeGec(); w.events.news.length = 0; return w; }

describe('belediye kredisi (SORULAR 150)', () => {
  it('kurallar: tek kredi, belediye, nüfus, eksi bütçe, ağır taksit', () => {
    expect(krediRed('kucuk', iyi)).toBeNull();
    expect(krediRed('buyuk', iyi)).toBeNull();
    expect(krediRed('kucuk', { ...iyi, kredi: krediAc('kucuk') })).toBe('var');
    expect(krediRed('kucuk', { ...iyi, belediye: false })).toBe('belediye');
    expect(krediRed('buyuk', { ...iyi, nufus: 499 })).toBe('nufus');
    expect(krediRed('kucuk', { ...iyi, nufus: 120 })).toBeNull();
    expect(krediRed('kucuk', { ...iyi, net: -1 })).toBe('eksi');
    expect(krediRed('kucuk', { ...iyi, net: 659 })).toBe('agir');
    expect(krediRed('kucuk', { ...iyi, net: 660 })).toBeNull();
  });

  it('fazlası küçük (%8-10) ve erken ödemede silinir', () => {
    for (const id of Object.keys(KREDI.tur) as KrediId[]) {
      const t = KREDI.tur[id], fazla = (t.taksit * t.ay) / t.tutar - 1;
      expect(fazla).toBeGreaterThanOrEqual(0.0799);
      expect(fazla).toBeLessThanOrEqual(0.1001);
      expect(kalanAna(krediAc(id))).toBe(t.tutar);
    }
  });

  it('taksit ayda bir ödenir; para yoksa ertelenir ve borç büyümez', () => {
    const k = krediAc('kucuk');
    for (let s = 0; s < 23; s++) expect(krediSaat(k, 5000)).toEqual({ ode: 0, olay: null });
    expect(krediSaat(k, 5000)).toEqual({ ode: 330, olay: 'odendi' });
    for (let s = 0; s < 23; s++) krediSaat(k, 0);
    expect(krediSaat(k, 329)).toEqual({ ode: 0, olay: 'ertelendi' });
    expect(k.kalan).toBe(9);
    for (let s = 0; s < 24 * 8; s++) krediSaat(k, 5000);
    for (let s = 0; s < 23; s++) krediSaat(k, 5000);
    expect(krediSaat(k, 5000)).toEqual({ ode: 330, olay: 'bitti' });
  });

  it('dünya: kredi alınır, rapora yazılır, tam toplam ödenince biter', () => {
    const w = sehir(), es = sehir();
    expect(w.krediAl('kucuk')).toBe(true);
    expect(w.krediAl('buyuk')).toBe(false);
    expect(w.money - es.money).toBe(3000);
    saatler(w, 24 * 10 - 1); saatler(es, 24 * 10 - 1);
    expect(w.kredi?.kalan).toBe(1);
    saatler(w, 1); saatler(es, 1);
    expect(w.kredi).toBeNull();
    expect(w.money - es.money).toBeCloseTo(3000 - 3300, 5);
    expect(w.events.news.map((n) => n.text)).toContain(KREDI_METIN.haberBitti);
    const hepsi = w.butce.gecmis.concat(w.butce.acik);
    expect(hepsi.reduce((a, r) => a + (r.k.taksit ?? 0), 0)).toBeCloseTo(3300, 5);
    expect(hepsi[0].k.kredi).toBe(3000);
    expect(raporOzet(hepsi[0]).enGelir).not.toBe('kredi');
  });

  it('erken ödeme kalan ana parayı alır; para yetmezse olmaz', () => {
    const w = sehir();
    w.krediAl('kucuk');
    saatler(w, 48);
    w.money = 2399;
    expect(w.krediKapat()).toBe(false);
    w.money = 2400;
    expect(w.krediKapat()).toBe(true);
    expect([w.money, w.kredi]).toEqual([0, null]);
  });

  it('kayıtta sürer; bozuk kayıt kredisiz açılır; serbest oyunda verilmez', () => {
    const w = sehir();
    w.krediAl('buyuk');
    saatler(w, 30);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).kredi).toEqual({ tur: 'buyuk', kalan: 11, saat: 18 });
    for (const s of [undefined, 'x', ['yok', 3, 4], ['kucuk', 0, 5], ['kucuk', NaN, 5]]) expect(krediYukle(s)).toBeNull();
    expect(buildDemoCity().krediAl('kucuk')).toBe(false);
  });

  it('geri al borcu silmez, raporu ve kampanyayı korur', () => {
    const w = sehir(), g = new GeriAl();
    const k = [...w.buildings.values()].find((b) => b.zone === 1 && !b.service)!;
    g.before(w); w.pay(500); w.bulldoze([[k.i, k.j]]); g.commit(w);
    const yapim = w.butce.acik.k.yapim!;
    w.krediAl('kucuk'); w.suKampanya();
    const para = w.money, y = g.undo(w)!;
    expect(y.kredi).toEqual(w.kredi);
    expect(y.money).toBeGreaterThanOrEqual(para + 500);
    expect(y.butce.acik.k.kredi).toBe(3000);
    expect(y.butce.acik.k.yapim ?? 0).toBeLessThanOrEqual(yapim - 500);
    expect(y.kampanyaBitis).toBe(w.kampanyaBitis);
  });

  it('destek kuralı: Arcade hep hediye; Sim iki hediye, sonra küçük kredi; kredi sürerken küçük destek', () => {
    expect([0, 1, 2, 9].map((n) => destekTuru(false, n, null))).toEqual(['hediye', 'hediye', 'hediye', 'hediye']);
    expect([0, 1, 2, 9].map((n) => destekTuru(true, n, null))).toEqual(['hediye', 'sonHediye', 'kredi', 'kredi']);
    expect(destekTuru(true, 0, krediAc('buyuk'))).toBe('kapat');
  });

  it('dünya, Sim yardımı: üçüncü destek kredi olur, kredi büyümez, yeni yılda hediye geri gelir', () => {
    const w = new World(1, 48, { flat: true });
    w.mode = 'simulasyon'; w.zincirZor = true; w.ekoBasit = true; w.tick = 0;
    const dus = () => { saatler(w, 24); w.money = -200; saatler(w, 1); return w.money; };
    expect([dus(), dus()]).toEqual([1000, 1000]);
    // Kayıttan açınca sayaç sürer (yeniden açarak hediye kazanılmaz)
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect([y.destekSayi, y.destekYil, y.destekGun]).toEqual([2, w.destekYil, w.destekGun]);
    expect(dus()).toBe(2800);
    expect(w.kredi).toMatchObject({ tur: 'kucuk', kalan: 10 });
    expect(dus()).toBe(KREDI.azDestek);
    expect(w.kredi!.kalan).toBeGreaterThanOrEqual(9);
    // Kasası boş kalan şehir yıkım yapabilir ve aynı haberi her ay duymaz
    expect(w.pay(5)).toBe(true);
    for (let k = 0; k < 6; k++) dus();
    expect(w.events.news.filter((n) => n.text === KREDI_METIN.destekKapat).length).toBeLessThanOrEqual(2);
    expect(w.events.news.map((n) => n.text)).toEqual(expect.arrayContaining([KREDI_METIN.destek, KREDI_METIN.destekSon, KREDI_METIN.destekKredi, KREDI_METIN.destekKapat]));
    w.kredi = null;
    const yil = w.year;
    while (w.year === yil) w.tick += TICKS_PER_HOUR;
    expect(dus()).toBe(1000);
    expect([w.kredi, w.destekSayi]).toEqual([null, 1]);
  });

  it('dünya, Arcade yardımı: destek hiç krediye dönmez', () => {
    const w = new World(1, 48, { flat: true });
    w.mode = 'simulasyon'; w.tick = 0;
    for (let k = 0; k < 5; k++) { saatler(w, 24); w.money = -200; saatler(w, 1); expect(w.money).toBe(1000); }
    expect(w.kredi).toBeNull();
  });

  it('okunan cümleler sayısız', () => {
    const { destek, destekSon, destekKredi, destekKapat, aciklama, surerken, yetmez, haberAldi, haberErteledi, haberBitti, haberErken, red } = KREDI_METIN;
    for (const s of [destek, destekSon, destekKredi, destekKapat, aciklama, surerken, yetmez, haberAldi, haberErteledi, haberBitti, haberErken, ...Object.values(red)]) expect(s).not.toMatch(/\d/);
  });
});
