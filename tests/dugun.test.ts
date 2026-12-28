import { beforeAll, describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { DUGUN, DUGUN_METIN } from '../src/data/dugun';
import { BANDO } from '../src/data/bando';
import { bandoMeydani } from '../src/sim/bando';
import { dugunSaatleri } from '../src/sim/dugun';
import { OTOYOL } from '../src/data/yollar';

const konvoy = (w: World) => w.traffic.cars.filter((c) => c.dugun !== undefined).sort((a, b) => a.dugun! - b.dugun!);
const haber = (w: World) => w.events.news.filter((n) => n.text === DUGUN_METIN.haber).length;
const gun = (w: World, g: number) => { w.tick = ((g - 1) * 24 + DUGUN.saat[0] - 7) * 150 + 1; };

describe('düğün konvoyu (SORULAR 208, 3. adım)', () => {
  let kayit: ReturnType<World['toSave']>;
  beforeAll(() => { kayit = buildDemoCity().toSave(); });

  it('dört araba aynı yoldan sırayla gider, dağılmaz, tur bitince konvoy da biter', () => {
    const w = World.fromSave(kayit);
    let ok = false;
    for (let g = 2; g < 8 && !ok; g++) { gun(w, g); ok = w.dugunBaslat(); }
    expect(ok).toBe(true);
    const yol = konvoy(w)[0].path;
    expect(yol[0]).toBe(yol.at(-1));
    expect(yol.length).toBeGreaterThanOrEqual(DUGUN.tur[0]);
    for (let q = 0; q < yol.length; q++) {
      expect(w.roads[yol[q]]).toBeTruthy();
      expect(w.roads[yol[q]]).not.toBe(OTOYOL.tur);
      if (q > 1) expect(yol[q]).not.toBe(yol[q - 2]);
    }
    const ara: number[] = []; let enCok = 0;
    for (let k = 0; k < 2500 && w.traffic.dugun.surer; k++) {
      w.step();
      const c = konvoy(w); enCok = Math.max(enCok, c.length);
      for (let q = 1; q < c.length; q++) ara.push(c[q - 1].k + c[q - 1].t - c[q].k - c[q].t);
    }
    expect(enCok).toBe(DUGUN.araba);
    expect(Math.min(...ara)).toBeGreaterThanOrEqual(0);
    ara.sort((a, b) => a - b);
    expect(ara[ara.length >> 1]).toBeLessThan(1.2);
    expect(w.traffic.dugun.surer).toBe(false);
    expect(konvoy(w).length).toBe(0);
  });

  it('ilkbahar ve yazın ayda en çok bir kez; güz ve kışın hiç', () => {
    const w = World.fromSave(kayit);
    const say: number[] = [];
    for (let g = 2; g <= 25; g++) {
      gun(w, g);
      let n = 0;
      for (let h = 0; h < 8; h++) { w.events.sakin = 0; w.events.news.length = 0; w.tick = Math.ceil(w.tick / 150) * 150 - 1; w.step(); n += haber(w); w.traffic.cars = []; w.step(); w.tick += 2; }
      if (n) say.push(w.ay);
      expect(n).toBeLessThanOrEqual(1);
    }
    expect(say.length).toBeGreaterThan(2);
    expect(say.every((ay) => DUGUN.aylar.includes(ay))).toBe(true);
  });

  it('derste, sakin açılışta ve küçük köyde çıkmaz; kayıttan sonra aynı ay yinelenmez', () => {
    const w = World.fromSave(kayit);
    // Sekiz yılın ilkbahar ve yazı, her ayda altı saat: zarı tutmayan ve turu bulunamayan ay elenir, tek yıl yetmez
    const dene = (o: () => void) => {
      let n = 0;
      for (const g of Array.from({ length: 40 }, (_, k) => Math.floor(k / 5) * 12 + 2 + (k % 5))) {
        gun(w, g); w.dugunGun = -1;
        for (let h = 0; h < 6; h++) {
          w.events.news.length = 0; w.traffic.cars = []; w.events.sakin = 0; o();
          w.tick = Math.ceil(w.tick / 150) * 150 - 1; w.step(); n += haber(w); w.tick += 2;
        }
      }
      return n;
    };
    expect(dene(() => {})).toBeGreaterThan(0);
    expect(dene(() => { w.mesgul = true; })).toBe(0);
    w.mesgul = false;
    expect(dene(() => { w.events.sakin = 99; })).toBe(0);
    w.dugunGun = 5;
    expect(World.fromSave(w.toSave()).dugunGun).toBe(5);
    expect(new World(5, 64, { flat: true }).dugunBaslat()).toBe(false);
  });

  it('bayramda da çıkar: bando varsa konserden sonra, yoksa her zamanki saatte; eski kural geri gelir (SORULAR 264)', () => {
    const w = World.fromSave(kayit), NISAN = 1, eski = DUGUN.bayramSaat;
    const saatte = (h: number) => { gun(w, 12 + NISAN + 1); w.tick += (h - DUGUN.saat[0]) * 150; };
    saatte(12);
    expect(w.ay).toBe(NISAN);
    expect(w.takvimOlay?.id).toBe('cocukBayrami');
    expect(bandoMeydani(w)).toBeTruthy();
    const s = dugunSaatleri(w)!;
    expect(s[0]).toBeGreaterThanOrEqual(BANDO.saat[1][1]);
    /** O ay, verilen saatlerde çıkan konvoylar (yıllar boyu: zar her yıl başka). */
    const cikan = () => {
      const out: number[] = [];
      for (let y = 1; y < 12; y++) for (let h = 11; h < 20; h++) {
        w.tick = ((y * 12 + NISAN) * 24 + h - 7) * 150 - 1;
        w.dugunGun = -1; w.events.news.length = 0; w.traffic.cars = []; w.events.sakin = 0;
        w.step();
        if (haber(w)) out.push(h);
      }
      return out;
    };
    try {
      const l = cikan();
      expect(l.length).toBeGreaterThan(0);
      expect(l.filter((h) => h < 16 || h >= 19)).toEqual([]);
      BANDO.acik = false;
      expect(dugunSaatleri((saatte(12), w))).toEqual(DUGUN.saat);
      BANDO.acik = true;
      DUGUN.bayramSaat = null;
      expect(dugunSaatleri(w)).toBeNull();
      expect(cikan()).toEqual([]);
    } finally { DUGUN.bayramSaat = eski; BANDO.acik = true; }
  });
});
