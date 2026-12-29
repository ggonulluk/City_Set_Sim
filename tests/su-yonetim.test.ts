import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { SU } from '../src/data/su';
import { SU_YONETIM, SU_YONETIM_METIN } from '../src/data/suYonetim';
import { dereOrani, suDegisim, suHesap, suKapasite, suOneri } from '../src/sim/suYonetim';
import { kaynakBilgi } from '../src/sim/kaynak';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
/** Usta Başkan şehri; `ev` 0 ise küçük (kural hemen başlar). */
function sehir(ev = 30, seviye: 1 | 2 | 3 = 3): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 50), 2); w.placeRoads(row(8, 34, 50), 2);
  for (const j of [29, 33]) { w.zoneTiles(row(14, j, ev), Zone.Residential); for (let k = 0; k < ev; k++) w.placeBuilding(14 + k, j, seviye); }
  w.butceliyeGec(); w.money = 1e6; w.rekor = 5000; w.yardimSec('sim');
  return w;
}
const stats = (w: World) => (w as unknown as { updateStats: () => void }).updateStats();
const saat = (w: World) => { w.tick += TICKS_PER_HOUR; (w as unknown as { suSaat: () => void }).suSaat(); stats(w); };
const hava = (w: World, tur: string) => Object.defineProperty(w, 'hava', { get: () => ({ tur }), configurable: true });
const haber = (w: World, t: string) => w.events.news.filter((n) => n.text === t).length;
/** Kural başlamış usta şehri. */
function usta(): World { const w = sehir(); w.suGecis = 0; stats(w); return w; }
/** `ay`ın öğlesine götür (kurak yazı kapatır). */
const ayGit = (w: World, ay: number) => { w.tick = (ay * 24 + 12 - 7) * TICKS_PER_HOUR; Object.defineProperty(w, 'kurak', { get: () => false, configurable: true }); stats(w); };

// Çatı payı kendi dosyasında sınanır (depo-cati.test.ts); burada her depo tam çalışır
beforeEach(() => { SU_YONETIM.depo.cati.acik = false; });
afterEach(() => { SU.baraj.kullanim.acik = true; SU_YONETIM.acik = true; SU_YONETIM.depo.cati.acik = true; });

describe('su yönetimi (SORULAR 274): hesap', () => {
  it('üç kuleden sonrası suyu artırmaz; arıtma yazın azalır', () => {
    const h = (kule: number, ay: number, kurak = false) => suHesap({ kule, aritma: 1, baraj: 0, depo: 0 }, 0, 0, 9999, ay, kurak);
    expect(h(3, 0).kule).toBe(3600);
    expect(h(7, 0).kule).toBe(3600);
    expect(h(0, 0).aritma).toBe(5000);
    expect(h(0, 4).aritma).toBe(5000 * SU_YONETIM.dere[4]);
    expect(h(3, 4, true).uretim).toBeCloseTo(3600 * SU.kurak.uretim + 5000 * SU_YONETIM.dereKurak);
    expect(dereOrani(12, false)).toBe(dereOrani(0, false));
  });

  it('şehir barajdan yalnızca eksik kalanı çeker: çok kullanan şehir daha hızlı boşaltır', () => {
    const t = { kule: 3, aritma: 0, baraj: 1, depo: 0 }, kap = suKapasite(t);
    const d = (tuketim: number) => { const h = suHesap(t, kap, 0.8, tuketim, 0, false); return suDegisim({ baraj: 1, toplama: 0 }, h, 0.8, 'acik', false, 0); };
    expect(suHesap(t, kap, 0.8, 3000, 0, false).cekilen).toBe(0);
    expect(suHesap(t, kap, 0.8, 5600, 0, false).cekilen).toBe(2000);
    expect(suHesap(t, kap, 0.8, 99999, 0, false).cekilen).toBe(6000);
    expect(d(5600)).toBeLessThan(d(3000));
    expect(d(3000)).toBeLessThan(0); // buharlaşma
  });

  it('ikinci baraj aynı kullanımda boşalmayı yavaşlatır; yağmur ve kar doldurur; orman ekler', () => {
    const h = (baraj: number, hv: 'acik' | 'yagmur' | 'kar', orman = false) => { const t = { kule: 0, aritma: 0, baraj, depo: 0 }; return suDegisim({ baraj, toplama: 0 }, suHesap(t, suKapasite(t), 0.5, 5000, 0, false), 0.5, hv, orman, 0); };
    expect(h(2, 'acik')).toBeGreaterThan(h(1, 'acik'));
    expect(h(1, 'yagmur')).toBeGreaterThan(h(1, 'kar'));
    expect(h(1, 'kar')).toBeGreaterThan(0);
    expect(h(1, 'yagmur', true)).toBeGreaterThan(h(1, 'yagmur'));
  });

  it('boşalan baraj az su verir, boş baraj hiç vermez', () => {
    const t = { kule: 0, aritma: 0, baraj: 1, depo: 0 }, v = (x: number) => suHesap(t, suKapasite(t), x, 9999, 0, false).uretim;
    expect(v(0.5)).toBe(6000);
    expect(v(0.05)).toBeCloseTo(3000);
    expect(v(0)).toBe(0);
  });

  it('öneri: önce kule, sonra arıtma, sonra baraj; baraj kilitliyse depo', () => {
    const t = { kule: 2, aritma: 0, baraj: 0, depo: 0 };
    expect(suOneri(t, () => true)).toBe('sukulesi');
    expect(suOneri({ ...t, kule: 3 }, () => true)).toBe('aritma');
    expect(suOneri({ ...t, kule: 3, aritma: 1 }, () => true)).toBe('baraj');
    expect(suOneri({ ...t, kule: 3 }, () => false)).toBe('yagmurdeposu');
  });
});

describe('su yönetimi: şehirde', () => {
  it('yalnızca Usta Başkan bütçeli şehirde ve barajı olan çağda', () => {
    const w = usta();
    expect(w.suUsta).toBe(true);
    w.yardimSec('arcade'); expect(w.suUsta).toBe(false); w.yardimSec('sim');
    w.mode = 'serbest'; expect(w.suUsta).toBe(false); w.mode = 'simulasyon';
    w.cag = '1900'; expect(w.suUsta).toBe(false); w.cag = '1950'; expect(w.suUsta).toBe(true);
    SU_YONETIM.acik = false; expect(w.suUsta).toBe(false);
  });

  it('var olan şehirde bir yıl eski kural sürer, başında ve sonunda haber verilir', () => {
    const w = sehir();
    for (let k = 0; k < 5; k++) expect(w.placeService(10 + k, 31, 'sukulesi')).toBe(true);
    expect(w.population).toBeGreaterThan(SU_YONETIM.gecis.nufus);
    saat(w);
    expect(haber(w, SU_YONETIM_METIN.haberGecis)).toBe(1);
    expect(w.suUsta).toBe(false);
    for (let h = 1; h < SU_YONETIM.gecis.saat; h++) saat(w);
    expect(w.suUsta).toBe(false);
    saat(w);
    expect(w.suUsta).toBe(true);
    expect(haber(w, SU_YONETIM_METIN.haberBasladi)).toBe(1);
    expect(haber(w, SU_YONETIM_METIN.haberGecis)).toBe(1);
    ayGit(w, 24); expect(w.supply.su.uretim).toBe(3600);
  });

  it('küçük şehirde hemen ve habersiz başlar', () => {
    const w = sehir(3, 1);
    expect(w.population).toBeLessThan(SU_YONETIM.gecis.nufus);
    saat(w);
    expect(w.suUsta).toBe(true);
    expect(haber(w, SU_YONETIM_METIN.haberGecis) + haber(w, SU_YONETIM_METIN.haberBasladi)).toBe(0);
  });

  it('kapatma anahtarı: üretim ve boşalma eski kuralla aynı', () => {
    const kur = () => { const w = usta(); for (let k = 0; k < 5; k++) w.placeService(10 + k, 31, 'sukulesi'); w.placeService(18, 31, 'yagmurdeposu'); hava(w, 'acik'); w.baraj = 0.5; ayGit(w, 0); return w; };
    SU_YONETIM.acik = false; SU.baraj.kullanim.acik = false;
    const w = kur();
    expect(w.supply.su.uretim).toBeCloseTo(6000 + 500 * w.barajCarpan);
    expect(w.barajDegisim()).toBe(SU.baraj.normal);
    expect(kaynakBilgi(w, 'su').eylem?.hizmet ?? 'sukulesi').toBe('sukulesi');
    SU_YONETIM.acik = true;
    expect(kur().supply.su.uretim).toBeCloseTo(3600 + 500);
  });

  it('yeni depo yarı dolu katılır, eldeki su değişmez; kampanya tüketimi bir kez azaltır', () => {
    const w = usta(); ayGit(w, 0); hava(w, 'acik');
    expect(w.placeService(18, 31, 'yagmurdeposu')).toBe(true);
    expect(w.baraj).toBeCloseTo(SU_YONETIM.yeni);
    w.baraj = 0.9;
    expect(w.placeService(20, 31, 'yagmurdeposu')).toBe(true);
    expect(w.baraj).toBeCloseTo(0.7);
    const once = w.supply.su.tuketim;
    w.suKampanya(); stats(w);
    expect(w.supply.su.tuketim).toBeCloseTo(once * (1 - SU.kampanya.tasarruf));
    expect(w.barajDegisim()).toBeCloseTo(-w.suHesabi!.cekilen / w.suHesabi!.kapasite - w.baraj * SU_YONETIM.buhar.oteki);
  });

  it('kayıt: boş baraj ve geçiş yılı korunur; eski kayıtta geçiş yılı başlar', () => {
    const w = usta(); ayGit(w, 0); w.placeService(18, 31, 'yagmurdeposu'); w.baraj = 0.02; w.suGecis = 7;
    const s = JSON.parse(JSON.stringify(w.toSave())), v = World.fromSave(s);
    expect(v.suGecis).toBe(7); expect(v.baraj).toBeCloseTo(0.02);
    expect(v.supply.su.uretim).toBeCloseTo(100); // %2 dolu depo: gücünün beşte biri
    delete s.suGecis;
    const e = World.fromSave(s);
    expect(e.suGecis).toBeNull(); saat(e); expect(e.suUsta).toBe(false);
    expect(haber(e, SU_YONETIM_METIN.haberGecis)).toBe(1);
  });

  it('geri alınca baraj bedavaya dolmaz, geçiş yılı kaybolmaz', () => {
    const w = usta(); ayGit(w, 0); w.placeService(18, 31, 'yagmurdeposu'); w.baraj = 0.9;
    const g = new GeriAl();
    g.before(w); expect(w.placeService(30, 31, 'park')).toBe(true); g.commit(w);
    w.baraj = 0.2; w.suGecis = 3;
    const v = g.undo(w)!;
    expect(v.serviceCount('park')).toBe(0);
    expect(v.baraj).toBeCloseTo(0.2); expect(v.suGecis).toBe(3); expect(v.suHesabi).not.toBeNull();
  });

  it('su yetmeyince 👉 işe yarayan yapıya gider, dördüncü kuleye değil', () => {
    const w = usta(); ayGit(w, 0);
    for (let k = 0; k < 3; k++) w.placeService(10 + k, 31, 'sukulesi');
    w.supply.su.tuketim = 99999;
    expect(kaynakBilgi(w, 'su').eylem).toEqual({ arac: 'hizmet', hizmet: 'aritma' });
  });
});
