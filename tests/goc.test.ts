import { describe, expect, it } from 'vitest';
import { GOC, GOC_METIN } from '../src/data/goc';
import { gocHaberSaati, gocVar, gocYolu, leylekYeri } from '../src/sim/goc';
import { World, TICKS_PER_HOUR } from '../src/sim/world';
import { GUN } from '../src/data/zaman';

const ayYap = (w: World, ay: number, gun = 13) => { w.tick = Math.round(((gun - 1) * 24 + 8 - GUN.baslangicSaat) * TICKS_PER_HOUR); w.cagGun = w.day - ay; };

describe('leylek göçü (SORULAR 190)', () => {
  it('yalnız Mart, Nisan, Ağustos, Eylül; güneye gider, baharda kuzeye döner; akşam olmadan biter', () => {
    for (const N of [64, 128]) {
      const w = new World(3, N, { flat: true });
      for (let ay = 0; ay < 12; ay++) {
        ayYap(w, ay);
        const y = gocYolu(w);
        expect(!!y, `${ay}`).toBe([0, 1, 5, 6].includes(ay));
        if (!y) continue;
        expect(y.yon).toBe(ay >= 5 ? 1 : -1);
        const bit = GOC.basla + y.gel + GOC.yuksel + y.git;
        expect(bit).toBeLessThan(17.5);
        expect(gocVar(y, 8.9) || gocVar(y, bit + 0.1)).toBe(false);
        const a = { x: 0, y: 0, z: 0 }, b = { x: 0, y: 0, z: 0 };
        for (let n = 0; n < GOC.sayi; n++) { // harita dışında başlar ve biter: ortada belirmez, kaybolmaz
          leylekYeri(y, n, GOC.basla, a); leylekYeri(y, n, bit, b);
          const [ilk, son] = y.yon > 0 ? [a.z, b.z] : [b.z, a.z];
          expect(ilk).toBeLessThan(0); expect(son).toBeGreaterThan(N);
        }
      }
    }
  });

  it('şehrin üstünde döne döne yükselir, sıçramadan uçar, tepeye girmez', () => {
    const w = new World(42, 64, { map: 'dag' });
    ayYap(w, 5);
    const y = gocYolu(w)!, p = { x: 0, y: 0, z: 0 }, q = { x: 0, y: 0, z: 0 };
    let tur = 0, once = 0;
    const bas = GOC.basla + y.gel + 0.3, son = GOC.basla + y.gel + GOC.yuksel - 0.3;
    for (let h = GOC.basla; h < GOC.basla + y.gel + GOC.yuksel + y.git; h += 1 / 450) { // 30 kare/sn
      leylekYeri(y, 4, h, p); leylekYeri(y, 4, h + 1 / 450, q);
      expect(Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z)).toBeLessThan(0.2);
      const i = Math.floor(p.x), j = Math.floor(p.z);
      if (j >= 0 && j < 64) expect(p.y).toBeGreaterThan(w.terrain.heights[j * 65 + i] + 1.5);
      if (h > bas && h < son) { const a = Math.atan2(q.z - p.z, q.x - p.x); if (once) { let d = a - once; d -= Math.round(d / 6.2832) * 6.2832; tur += d; } once = a; }
    }
    expect(Math.abs(tur) / 6.2832).toBeGreaterThan(2);
    leylekYeri(y, 4, bas, p); leylekYeri(y, 4, son, q);
    expect(q.y - p.y).toBeGreaterThan(2);
  });

  it('haber Ağustos ve Mart’ta birer kez, sürü üstteyken; ilk ayda ve Eylül’de yok', () => {
    const say = (ay: number, gun: number) => {
      const w = new World(3, 64, { flat: true });
      ayYap(w, ay, gun);
      const y = gocYolu(w), l: string[] = [];
      for (let n = 0; n < 12 * TICKS_PER_HOUR; n++) { w.step(); for (const h of w.events.news.splice(0)) if (h.text === GOC_METIN.haberGit || h.text === GOC_METIN.haberDon) { l.push(h.text); expect(Math.round(w.hour)).toBe(gocHaberSaati(y!)); expect(h.i).toBeGreaterThan(0); } }
      return l;
    };
    expect(say(5, 6)).toEqual([GOC_METIN.haberGit]);
    expect(say(0, 13)).toEqual([GOC_METIN.haberDon]);
    expect(say(6, 7)).toEqual([]);
    expect(say(0, 1)).toEqual([]);
  });
});
