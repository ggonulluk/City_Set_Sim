import { describe, expect, it } from 'vitest';
import { KARNE, KARNE_METIN, KARNE_SIRASI } from '../src/data/karne';
import { gerideKalan, karneAy, karneKayit, karneOzet, karneYukle, surenYil, yeniKarne, yilPuan, type KarneYil } from '../src/sim/karne';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { mahalleler } from '../src/sim/mahalle';
import { World } from '../src/sim/world';
import { karneHtml, puanBol } from '../src/ui/karneKart';

const usta = () => { const w = new World(5, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); return w; };
/** Yalnızca ekonomi saatini işletir (araba ve kişi yok: hızlı). */
const saatler = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.tick += 150; (w as unknown as { economyHour(): void }).economyHour(); } };
const yil = (d: Partial<KarneYil> = {}): KarneYil => ({ refah: 50, mahalle: 50, trafik: 50, nufus: 1500, kasa: 100, son: 1500, ...d });

describe('şehir karnesi (SORULAR 302)', () => {
  it('paylar 100 eder; tam yıl 100, boş yıl 0 alır, nüfus tavanda durur', () => {
    expect(KARNE_SIRASI.reduce((t, o) => t + KARNE.pay[o], 0)).toBe(100);
    expect(yilPuan(yil({ refah: 100, mahalle: 100, trafik: 100, nufus: 9000 }))).toBeCloseTo(100);
    expect(yilPuan(yil({ refah: 0, mahalle: 0, trafik: 0, nufus: 0, kasa: 0 }))).toBe(0);
  });

  it('puan yılların ortalamasıdır: son yılı parlatmak yetmez', () => {
    const kotu = yil({ refah: 20 }), iyi = yil({ refah: 90 });
    expect(karneOzet([kotu, kotu, kotu, iyi])!.toplam).toBeLessThan(karneOzet([iyi, iyi, iyi, kotu])!.toplam);
  });

  it('12 ayda bir yıl yazılır, haber verilir; biten yıl sonradan değişmez', () => {
    const w = usta();
    saatler(w, 24 * 13);
    expect(w.karne.yillar).toHaveLength(1);
    expect(w.events.news.filter((n) => n.text === KARNE_METIN.haber)).toHaveLength(1);
    const ilk = JSON.stringify(w.karne.yillar[0]);
    saatler(w, 24 * 12);
    expect(w.karne.yillar).toHaveLength(2);
    expect(JSON.stringify(w.karne.yillar[0])).toBe(ilk);
  });

  it('kasa eksiye düşen ay sağlam kasadan düşer; çok para fazladan puan vermez', () => {
    const k = yeniKarne(); k.n = 1;
    for (let a = 1; a <= 12; a++) { k.buAy = a <= 3; karneAy(k, 100); }
    expect(k.yillar[0].kasa).toBe(75);
    const w = usta(); saatler(w, 5); w.money = -500; saatler(w, 1);
    expect(w.karne.buAy).toBe(true);
    expect(surenYil(w.karne, 0)!.kasa).toBe(0);
    const z = usta(); z.money = 1e6; saatler(z, 24); const f = usta(); f.money = 5000; saatler(f, 24);
    expect(yilPuan(surenYil(z.karne, 0)!)).toBeCloseTo(yilPuan(surenYil(f.karne, 0)!));
  });

  it('yalnızca Usta Başkan’da ölçülür; kapalıyken kayıt ve kart eskisi gibi', () => {
    const w = usta(); w.yardimSec('arcade'); saatler(w, 48);
    expect(w.karneVar).toBe(false);
    expect(w.karne).toEqual(yeniKarne());
    expect('karne' in w.toSave()).toBe(false);
    KARNE.acik = false;
    try { const u = usta(); saatler(u, 48); expect(u.karne.n).toBe(0); expect('karne' in u.toSave()).toBe(false); } finally { KARNE.acik = true; }
  });

  it('kayda yazılır, eski ve bozuk kayıt boş başlar, geri alma yılları silmez', () => {
    const w = usta(); saatler(w, 24 * 12 + 30);
    const d = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(d.karne.yillar).toEqual(w.karne.yillar);
    expect(d.karne.ay).toBe(w.karne.ay);
    for (const b of [undefined, null, 5, {}, { a: [1], y: 'x' }, { a: [NaN, 1, 1, 1, 1, 1, 1, 1], y: [[1, 2]] }]) expect(karneYukle(b)).toEqual(yeniKarne());
    expect(karneYukle(karneKayit(w.karne)).yillar).toHaveLength(1);
    const g = new GeriAl(); g.before(w); w.placeRoads([[10, 10], [11, 10]], 1); g.commit(w);
    saatler(w, 24 * 12);
    expect(g.undo(w)!.karne.yillar).toHaveLength(2);
  });

  it('demo şehirde en geride kalan mahalle bulunur ve ölçüm sınırlar içinde kalır', () => {
    const w = buildDemoCity(), l = mahalleler(w), g = gerideKalan(l)!;
    expect(l).toContain(g.m);
    expect(g.puan).toBeGreaterThanOrEqual(0); expect(g.puan).toBeLessThanOrEqual(100);
  });

  it('karttaki ölçü puanları toplamı tutar', () => {
    const z = karneOzet([yil({ refah: 51.4, mahalle: 38, trafik: 33.4, nufus: 890 })])!, p = puanBol(z.puan);
    expect(KARNE_SIRASI.reduce((t, o) => t + p[o], 0)).toBe(Math.round(z.toplam));
    for (const n of [0, 1, 4, 25]) expect(karneHtml({ yillar: Array.from({ length: n }, () => yil()), suren: yil(), ay: 3, geride: null })).not.toMatch(/NaN|undefined/);
    expect(karneHtml({ yillar: [], suren: null, ay: 1, geride: null })).toContain(KARNE_METIN.bos);
  });
});
