import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { ayKapat, defterKayit, defterYaz, defterYukle, gosterilecek, raporOzet, yeniDefter } from '../src/sim/butceRapor';
import { KALEMLER, RAPOR, RAPOR_METIN, type KalemId } from '../src/data/butceRapor';
import { GUN } from '../src/data/zaman';

/** Saatlik ekonomiyi saati ilerleterek çalıştır (trafik ve büyüme olmadan, hızlı). */
function saatler(w: World, n: number): void {
  const e = w as unknown as { economyHour(): void };
  for (let k = 0; k < n; k++) { w.tick += TICKS_PER_HOUR; e.economyHour(); }
}

describe('aylık bütçe raporu (Not 142)', () => {
  it('defter: ay kapanınca geçmişe yuvarlanmış girer, en çok 12 ay saklanır, boş ay saklanmaz', () => {
    const d = yeniDefter(0);
    defterYaz(d, 'vergi', 10.4); defterYaz(d, 'bOkul', 3.6);
    ayKapat(d, 1);
    expect(d.gecmis).toEqual([{ ay: 0, k: { vergi: 10, bOkul: 4 } }]);
    expect(d.yeni).toBe(true);
    ayKapat(d, 2); // boş ay
    expect(d.gecmis).toHaveLength(1);
    for (let a = 0; a < 20; a++) { defterYaz(d, 'vergi', 1); ayKapat(d, (a + 3) % 12); }
    expect(d.gecmis).toHaveLength(RAPOR.ay);
  });

  it('özet: kalemler büyükten küçüğe; destek en büyük gelir sayılmaz; kalan = gelir − gider', () => {
    const o = raporOzet({ ay: 3, k: { destek: 900, vergi: 300, turizm: 50, bSu: 200, yapim: 500 } });
    expect(o.kalemler.map((k) => k.id)).toEqual(['destek', 'yapim', 'vergi', 'bSu', 'turizm']);
    expect(o.enGelir).toBe('vergi');
    expect(o.enGider).toBe('yapim');
    expect(o.net).toBe(900 + 300 + 50 - 200 - 500);
  });

  it('her gelir ve gider kaleminin sayısız okunan cümlesi var', () => {
    for (const [id, k] of Object.entries(KALEMLER) as [KalemId, (typeof KALEMLER)[KalemId]][]) {
      const s = k.gider ? RAPOR_METIN.giderSoz[id] : RAPOR_METIN.gelirSoz[id];
      expect(s, id).toBeTruthy();
      expect(/\d/.test(s), id).toBe(false);
    }
  });

  it('dünya: bir ay boyunca kalemler dolar, toplamı günlük bütçeye eşit; ay dönünce rapor çıkar', () => {
    const w = buildDemoCity();
    w.butceliyeGec();
    w.tick = 0;
    const b = w.budgetPerDay();
    // Bakım kalemlerinin toplamı bütçedeki bakım
    const bk = [...w.bakimKalemleri().values()].reduce((a, v) => a + v, 0);
    expect(bk).toBeCloseTo(b.bakim, 5);
    const bas = w.ay;
    saatler(w, 30); // ay dönümünü geçer (gün 24 saat)
    expect(w.butce.gecmis.length).toBe(1);
    const r = w.butce.gecmis[0];
    expect(r.ay).toBe(bas);
    const gunSaati = Math.round(24 - GUN.baslangicSaat);
    // İlk ay oyun saatinin başladığı saatten gece yarısına kadar sürer
    expect((r.k.calisan ?? 0) + (r.k.isyeri ?? 0) + (r.k.alisveris ?? 0)).toBeCloseTo((b.vergi / 24) * gunSaati, -1);
    expect(r.k.vergi).toBeUndefined(); // eski tek kalem yalnızca eski kayıtlarda
    expect(r.k.yol).toBeCloseTo((b.yol / 24) * gunSaati, -1);
    expect(w.butce.acik.ay).toBe(w.ay);
    expect(w.butce.yeni).toBe(true);
  });

  it('dünya: yapım harcaması ve iadesi “Yeni yapılar” kalemine; destek ayrı kalem', () => {
    const w = new World(1, 24, { flat: true });
    w.butceliyeGec();
    expect(w.pay(400)).toBe(true);
    w.refund(100);
    expect(w.butce.acik.k.yapim).toBe(300);
    w.money = -250;
    saatler(w, 1);
    expect(w.butce.acik.k.destek).toBeGreaterThanOrEqual(1250 - 1);
  });

  it('kayıt: açık ay ve geçmiş geri gelir; serbest şehir rapor yazmaz', () => {
    const w = buildDemoCity();
    w.butceliyeGec();
    w.tick = 0;
    saatler(w, 50);
    const g = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(g.butce.gecmis).toEqual(w.butce.gecmis);
    expect(Object.keys(g.butce.acik.k).length).toBeGreaterThan(0);
    const s = new World(1, 24, { flat: true });
    saatler(s, 30);
    expect(s.toSave().butce).toBeUndefined();
    expect(defterYukle(undefined, 4).acik.ay).toBe(4);
    expect(defterYukle(defterKayit(w.butce), 0).gecmis.length).toBe(w.butce.gecmis.length);
  });

  it('kartta gösterilecek ay: kapanan yoksa açık ay', () => {
    const d = yeniDefter(5);
    expect(gosterilecek(d)).toMatchObject({ acik: true, r: { ay: 5 } });
    defterYaz(d, 'vergi', 5); ayKapat(d, 6);
    expect(gosterilecek(d)).toMatchObject({ acik: false, r: { ay: 5 } });
  });
});
