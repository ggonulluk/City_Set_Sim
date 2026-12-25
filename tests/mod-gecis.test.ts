import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { EKONOMI } from '../src/data/ekonomi';
import { GOREVLER } from '../src/data/gorevler';

describe('serbest şehirden bütçeli oyuna geçiş (Not 78)', () => {
  it('başlangıç parası verir, kilitleri bugünkü nüfusa göre açar, bir kez olur', () => {
    const w = new World(1, 32, { flat: true });
    expect(w.mode).toBe('serbest');
    w.money = 5;
    w.population = 900;
    expect(w.butceliyeGec()).toBe(true);
    expect(w.mode).toBe('simulasyon');
    expect(w.money).toBe(EKONOMI.baslangic);
    expect(w.rekor).toBe(900);
    expect(w.isUnlocked('hizmet', 'universite')).toBe(true); // 800'de açılır
    expect(w.isUnlocked('hizmet', 'havalimani')).toBe(false); // 1000'de
    expect(w.butceliyeGec()).toBe(false);
    expect(World.fromSave(w.toSave()).mode).toBe('simulasyon');
  });
});

describe('bütçeliden serbeste dönüş (SORULAR 211)', () => {
  const sehir = (): World => { const w = new World(1, 32, { flat: true }); w.mode = 'simulasyon'; w.money = 1234; w.kredi = { tur: 'kucuk', kalan: 3, saat: 5 }; return w; };

  it('kasa ve kredi donar, kayıttan sonra da dönünce aynen sürer; bedava para yok', () => {
    let w = sehir();
    expect(w.serbesteGec()).toBe(true);
    expect(w.serbesteGec()).toBe(false);
    expect(w.pay(1e6)).toBe(true);
    for (let k = 0; k < 150 * 30; k++) w.step();
    expect(w.money).toBe(1234);
    w = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w.mode).toBe('serbest');
    for (let tur = 0; tur < 3; tur++) {
      expect(w.butceliyeGec()).toBe(true);
      expect([w.money, w.kredi?.kalan]).toEqual([1234, 3]);
      expect(w.butce.acik.ay).toBe(w.ay);
      w.serbesteGec();
    }
  });

  it('serbestte bedava kurulan durak, bütçelide yıkılınca para vermez', () => {
    const w = sehir();
    w.duran = 2;
    w.otobus[5] = 1;
    (w as unknown as { otobusKaldir(k: number): boolean }).otobusKaldir(5);
    expect(w.money).toBe(1234);
  });

  it('geri al oyun türünü değiştirmez, ödenen para kasaya döner', () => {
    const w = sehir(), g = new GeriAl();
    g.before(w); w.pay(200); g.commit(w);
    w.serbesteGec();
    const u = g.undo(w)!;
    expect(u.mode).toBe('serbest');
    u.butceliyeGec();
    expect(u.money).toBe(1234);
  });

  it('bütçe görevi serbeste geçince kalkar', () => {
    const w = sehir();
    w.missions.index = GOREVLER.length;
    w.missions.problem = { id: 'sorun-butce', tur: 'butce', ikon: '', metin: '', olc: () => 0, hedef: 1, odul: 0 };
    w.serbesteGec();
    expect(w.missions.problem).toBeNull();
  });
});
