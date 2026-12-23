import { describe, expect, it } from 'vitest';
import { KREDI, KREDI_METIN, type KrediId } from '../src/data/kredi';
import { kalanAna, krediAc, krediRed, krediSaat, krediYukle } from '../src/sim/kredi';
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

  it('okunan cümleler sayısız', () => {
    const { aciklama, surerken, yetmez, haberAldi, haberErteledi, haberBitti, haberErken, red } = KREDI_METIN;
    for (const s of [aciklama, surerken, yetmez, haberAldi, haberErteledi, haberBitti, haberErken, ...Object.values(red)]) expect(s).not.toMatch(/\d/);
  });
});
