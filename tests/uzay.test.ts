import { beforeAll, describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { fotoKesim, uyduKamera } from '../src/ui/foto';
import { rozetKati } from '../src/sim/rozetler';
import { ASAMALAR, UZAY, UZAY_METIN } from '../src/data/uzay';
import { havaTahmini, kurakTahmini, merkezOf, rampaBilgi, rampaOlan, roketRampada, universiteVar, uzayFirlat, uzayBasla, uzayBilgi, uzayHaberi, uzayRenk, uzaySaat, uzayYukle } from '../src/sim/uzay';

/** Deneme şehri; saatleri tek tek saymak için uzaySaat elle çağrılır. */
describe('teknoloji merkezi ve uydu (SORULAR 207, 1. adım)', () => {
  let kayit: ReturnType<World['toSave']>;
  beforeAll(() => { kayit = buildDemoCity().toSave(); });
  const kur = (mod: 'serbest' | 'simulasyon' = 'simulasyon') => {
    const w = World.fromSave(kayit);
    w.mode = mod; w.money = 20000; w.hasSupply = () => true;
    w.events.karanlik = []; w.events.yas = 'orta';
    return w;
  };
  const saat = (w: World, n: number) => { let s = null; for (let k = 0; k < n; k++) s = uzaySaat(w) ?? s; return s; };

  it('üniversite olmadan kurulmaz, şehirde bir tane olur, eski çağda yoktur', () => {
    const w = kur(), b = merkezOf(w)!;
    expect(b).toBeTruthy();
    expect(w.serviceWhy(b.i, b.j, 'teknoloji')).toBe('tek');
    w.bulldoze([[b.i, b.j]]);
    expect(w.serviceWhy(b.i, b.j, 'teknoloji')).toBeNull();
    for (const u of [...w.buildings.values()].filter((x) => x.service === 'universite')) w.bulldoze([[u.i, u.j]]);
    expect(universiteVar(w)).toBe(false);
    expect(w.serviceWhy(b.i, b.j, 'teknoloji')).toBe('universite');
    w.cag = '1950';
    expect(w.serviceWhy(b.i, b.j, 'teknoloji')).toBe('yer');
  });

  it('üç aşama: çocuk başlatır, parası bir kez ödenir, sonunda uydu hazır', () => {
    const w = kur(), b = merkezOf(w)!;
    expect(saat(w, 100)).toBeNull(); // kendiliğinden başlamaz
    for (const [k, a] of ASAMALAR.entries()) {
      expect(uzayBilgi(w, b)!.simdi).toBe(a);
      expect(uzayBasla(w)).toBe('basladi');
      expect(uzayBasla(w)).toBe('yok');
      expect(w.money).toBe(20000 - UZAY.bedel * (k + 1));
      expect(saat(w, UZAY.saat - 1)).toBeNull();
      expect(saat(w, 1)).toBe(a);
      expect(w.uzay.haber).toBe(k + 1);
    }
    expect(uzayBasla(w)).toBe('yok');
    expect(uzayBilgi(w, b)!.metin).toBe(UZAY_METIN.rampada);
    expect(uzayHaberi(w)).toContain(UZAY_METIN.rampada);
  });

  it('küçük yaşta süre yarıdır; Serbest türde para istenmez; para yetmezse başlamaz', () => {
    const w = kur('serbest'); w.money = 0; w.events.yas = 'kucuk';
    expect(uzayBasla(w)).toBe('basladi');
    expect(w.money).toBe(0);
    expect(saat(w, UZAY.saatKucuk)).toBe('tasarim');
    const f = kur(); f.money = UZAY.bedel - 1;
    expect(uzayBasla(f)).toBe('para');
    expect(f.refused).toBeNull();
    expect(f.uzay.pay).toBeNull();
  });

  it('eksik varsa bekler, geri gitmez; merkez yıkılıp yeniden kurulunca sürer', () => {
    const w = kur(), b = merkezOf(w)!;
    uzayBasla(w); saat(w, 6);
    const pay = w.uzay.pay!;
    w.hasSupply = () => false;
    expect(uzayBilgi(w, b)!.engel).toBe('elektrik');
    saat(w, 50); expect(w.uzay.pay).toBe(pay);
    w.hasSupply = () => true;
    w.bulldoze([[b.i, b.j]]);
    saat(w, 50); expect(w.uzay.pay).toBe(pay);
    expect(w.placeService(b.i, b.j, 'teknoloji')).toBe(true);
    saat(w, 1); expect(w.uzay.pay).toBeGreaterThan(pay);
  });

  it('kayda yazılır; geri al ilerlemeyi ve ödenen parayı değiştirmez', () => {
    const w = kur(), g = new GeriAl();
    expect(w.toSave().uzay).toBeUndefined(); // başlanmadıysa kayıt büyümez
    g.before(w); w.money -= 100; g.commit(w);
    uzayRenk(w, 2); uzayBasla(w); saat(w, 5);
    const k = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(k.uzay).toEqual(w.uzay);
    const n = g.undo(w)!;
    expect(n.uzay).toEqual(w.uzay);
    expect(n.money).toBe(w.money + 100);
    expect(uzayYukle([9, 5, 7, 9])).toEqual({ asama: 3, pay: null, renk: 2, haber: 3, gokte: false, kurakGun: 0 });
    expect(uzayYukle('bozuk')).toEqual({ asama: 0, pay: null, renk: 0, haber: 0, gokte: false, kurakGun: 0 });
  });

  it('biten aşamanın haberi başka haber varken bekler', () => {
    const w = kur('serbest'); w.events.yas = 'kucuk';
    uzayBasla(w); w.uzay.pay = 0.99;
    w.events.sakin = 9999; w.tick = Math.ceil(w.tick / 150) * 150 - 1; w.step();
    expect(w.uzay.asama).toBe(1);
    expect(w.events.news.some((x) => x.text.includes(UZAY_METIN.bitti.tasarim))).toBe(false);
    w.events.sakin = 0; w.events.news.length = 0; w.tick = Math.ceil((w.tick + 1) / 150) * 150 - 1; w.step();
    expect(w.uzay.haber === 0 || w.events.news.length > 0).toBe(true);
  });

  const acik = { yagmur: 0, kar: 0 }, saatYap = (w: World, h: number) => { w.tick += Math.round((((h - w.hour) % 24) + 24) % 24 * 150); };
  it('rampa merkez ister; roket yalnızca uydu bitince rampaya gelir', () => {
    const w = kur(), r = rampaOlan(w)!, m = merkezOf(w)!;
    expect(roketRampada(w)).toBe(false);
    expect(rampaBilgi(w, r, acik)!.engel).toBe('uydu');
    w.uzay.asama = 3;
    expect(roketRampada(w)).toBe(true);
    w.bulldoze([[r.i, r.j]]);
    expect(uzayBilgi(w, m)!.rampaGerek).toBe(true);
    w.bulldoze([[m.i, m.j]]);
    expect(w.serviceWhy(r.i, r.j, 'firlatma')).toBe('merkez');
  });

  it('gece ve yağış bekletir, bulut bekletmez; bir kez gönderilir ve kayda yazılır', () => {
    const w = kur(), r = rampaOlan(w)!;
    w.uzay.asama = 3;
    saatYap(w, 23); expect(rampaBilgi(w, r, acik)!.engel).toBe('gece');
    saatYap(w, 12); expect(rampaBilgi(w, r, { yagmur: 1, kar: 0 })!.engel).toBe('yagis');
    expect(uzayFirlat(w, { yagmur: 0, kar: 1 })).toBe(false);
    expect(uzayFirlat(w, acik)).toBe(true);
    expect(uzayFirlat(w, acik)).toBe(false);
    expect(uzayRenk(w, 1)).toBe(false); // giden uydunun rengi değişmez
    expect(roketRampada(w)).toBe(false);
    w.bulldoze([[r.i, r.j]]);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).uzay.gokte).toBe(true);
  });

  it('kalkış sırasında rampa yıkılmaz, dönmez, taşınmaz', () => {
    const w = kur(), r = rampaOlan(w)!, k: [number, number] = [r.i + 1, r.j + 1];
    w.kalkis = true;
    expect(w.bulldoze([k])).toBe(0);
    expect(w.bulldozeTop([k])).toBe(0);
    expect(w.rotateAt(...k)).toBe(false);
    expect(w.moveAt(...k, 2, 2)).toBe(false);
    w.kalkis = false;
    expect(w.canBulldoze(...k)).toBe(true);
  });

  const tohum = (w: World, s: number) => { (w as { seed: number }).seed = s; return w; };
  it('hava tahmini her zaman tutar (kurak yaz dahil)', () => {
    const w = kur(); let yanlis = 0, yagmur = 0;
    for (const seed of [1, 7, 42, 99]) {
      tohum(w, seed);
      for (let g = 0; g < 40; g++) {
        w.tick = g * 3600 + 700;
        const t = havaTahmini(w), bas = w.tick;
        t.forEach((d, k) => { w.tick = bas + k * 900; if (w.hava.tur !== d.tur || w.ay !== d.ay || Math.floor(w.hour / 6) !== d.sira) yanlis++; if (d.tur === 'yagmur') yagmur++; });
      }
    }
    expect(yanlis).toBe(0);
    expect(yagmur).toBeGreaterThan(20);
  });

  it('kurak yazı bir ay önceden, bir kez haber verir', () => {
    const w = kur(); w.uzay.asama = 3; w.uzay.gokte = true; w.events.sakin = 0;
    const say = () => { let n = 0; for (let k = 0; k < 150 * 5; k++) { w.step(); n += w.events.news.filter((x) => x.text.includes(UZAY_METIN.kurak)).length; w.events.news.length = 0; } return n; };
    const hazir = (kurak: boolean) => { for (let s = 1; tohum(w, s).kurakYilGun(5) !== kurak; s++); w.tick = 3 * 3600 + 150; w.uzay.kurakGun = 0; };
    hazir(true); expect([w.ay, kurakTahmini(w)]).toEqual([3, true]); expect(say()).toBe(1);
    hazir(false); expect(kurakTahmini(w)).toBe(false); expect(say()).toBe(0);
    hazir(true); w.uzay.gokte = false; expect(say()).toBe(0);
  });

  it('kart gökteyken tahmin gösterir; hava olayları kapalıysa söyler; rozet gelir', () => {
    const w = kur(), b = merkezOf(w)!; w.uzay.asama = 3;
    expect(rozetKati(w, 'uzay')).toBe(0);
    w.uzay.gokte = true;
    expect(uzayBilgi(w, b)!.tahmin.length).toBe(5);
    expect(uzayBilgi(w, b, true)).toMatchObject({ tahmin: [], metin: UZAY_METIN.havaKapali });
    expect(rozetKati(w, 'uzay')).toBeGreaterThan(0);
  });

  it('uydu fotoğrafına bütün binalar sığar (geniş ve dar ekran)', () => {
    const l = [{ i: 5, j: 8 }, { i: 50, j: 20, w: 3 }, { i: 30, j: 60 }];
    for (const [W, H] of [[1600, 700], [390, 844], [800, 800]]) {
      const c = uyduKamera(l, 64, W, H), k = fotoKesim(W, H, true), yarimX = (c.h * k.w) / H / 2, yarimZ = (c.h * k.h) / H / 2;
      expect(c.x - yarimX).toBeLessThanOrEqual(5); expect(c.x + yarimX).toBeGreaterThanOrEqual(53);
      expect(c.z - yarimZ).toBeLessThanOrEqual(8); expect(c.z + yarimZ).toBeGreaterThanOrEqual(61);
      expect([k.en, k.boy, c.x - yarimX >= -1e-9, c.z + yarimZ <= 64 + 1e-9]).toEqual([480, 480, true, true]);
    }
  });
});
