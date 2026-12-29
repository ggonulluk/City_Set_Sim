import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { hesaplaRefah as refah } from '../src/sim/refah';
import { SU_YONETIM, SU_YONETIM_KART, SU_YONETIM_METIN } from '../src/data/suYonetim';
import { barajAlani, barajGerek, barajYeri, suKarti, suYurut, type SuAn } from '../src/sim/suTahmin';
import { suKapasite } from '../src/sim/suYonetim';
import { suGerekHtml, suGerekSoz, suUstaKart } from '../src/ui/suKart';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const stats = (w: World) => (w as unknown as { updateStats: () => void }).updateStats();
function usta(): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 50), 2); w.placeRoads(row(8, 34, 50), 2);
  for (const j of [29, 31, 33, 35]) { w.zoneTiles(row(14, j, 42), Zone.Residential); for (let k = 0; k < 42; k++) w.placeBuilding(14 + k, j, 3); }
  w.butceliyeGec(); w.money = 1e6; w.rekor = 5000; w.yardimSec('sim'); w.suGecis = 0; stats(w);
  return w;
}
const an = (istek: number, baraj = 0, aritma = 1, ay = 0): SuAn => {
  const tesis = { kule: 3, aritma, baraj, depo: 0 };
  return { tesis, kapasite: suKapasite(tesis), toplama: 0, orman: false, ay, saat: 0, kurakAy: false, istek: () => istek };
};

beforeEach(() => { SU_YONETIM.depo.cati.acik = false; });
afterEach(() => { SU_YONETIM.depo.cati.acik = true; SU_YONETIM.tahmin.acik = true; });

describe('su tahmini (SORULAR 274, 3. adım)', () => {
  it('gereken baraj şehirle büyür, küçük şehre gerekmez, sonuç yarar', () => {
    const l = [1500, 7500, 15000, 30000].map((k) => barajGerek(an(k)));
    expect(l[0]).toBe(0); expect(l[1]).toBe(1); expect(l[2]).toBeGreaterThan(l[1]); expect(l[3]).toBeGreaterThan(l[2]);
    expect(barajGerek(an(15000, 5))).toBe(l[2]); // kurulu baraj sayısı sonucu değiştirmez
  });

  it('kurak yıl olağan yıldan, yağışsız yıl ikisinden de kötü; 12 ay için 13 nokta', () => {
    const y = (['olagan', 'kurak', 'yagissiz'] as const).map((s) => suYurut(an(12000, 2, 1, 2), 0.6, 288, s).yol);
    expect(y.map((l) => l.length)).toEqual([13, 13, 13]);
    for (let n = 1; n <= 12; n++) { expect(y[0][n]).toBeGreaterThanOrEqual(y[1][n]); expect(y[1][n]).toBeGreaterThanOrEqual(y[2][n]); }
    expect(suYurut(an(99999, 1), 0.5, 48, 'olagan').eksik).toBe(0);
  });

  it('kart: kaç ay yeter ve gereken baraj; hesap şehri değiştirmez', () => {
    const w = usta(), once = JSON.stringify(w.toSave()), k = suKarti(w);
    expect(k.gerek).toBeGreaterThan(0);
    expect(k.yeter).toBe(-1); // kaynak yok: şu an yetmiyor
    expect(k.litre).toBeGreaterThan(0);
    expect(JSON.stringify(w.toSave())).toBe(once);
    expect(suGerekHtml({ ...k, barajAcik: true, yer: true })).toContain('data-suyer');
    expect(suGerekHtml({ ...k, barajAcik: true, yer: false })).toContain(SU_YONETIM_METIN.yerYok);
    expect(suGerekSoz({ ...k, gerek: 0 })).toBe(SU_YONETIM_METIN.kaynakYeter);
    expect(suUstaKart(k, { uretim: 0, tuketim: 9 })).toContain('data-kis="2"');
  });

  it('kısıntı kullanımı azaltır, refahı düşürür; baraj ihtiyacını değiştirmez; kolay modda işlemez', () => {
    const w = usta(), t = w.supply.su.tuketim, g = suKarti(w).gerek;
    expect(w.suKisintiSec(2)).toBe(true);
    expect(w.supply.su.tuketim).toBeCloseTo(t * 0.75);
    expect(suKarti(w).gerek).toBe(g);
    expect(refah(w).parcalar.find((p) => p.id === 'kisinti')?.puan).toBe(-6);
    w.yardimSec('arcade'); stats(w);
    expect(w.suKisinti).toBe(0);
    expect(w.supply.su.tuketim).toBeCloseTo(t);
    expect(refah(w).parcalar.some((p) => p.id === 'kisinti')).toBe(false);
  });

  it('kısıntı kayıtta ve geri alda korunur', () => {
    const w = usta(), g = new GeriAl();
    g.before(w); w.placeRoads(row(8, 40, 3), 1); g.commit(w);
    w.suKisintiSec(1);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).suKisinti).toBe(1);
    expect(g.undo(w)!.suKisinti).toBe(1);
  });

  it('baraj haberi en çok yılda bir; kapatınca haber ve kısıntı yok', () => {
    const say = (acik: boolean) => {
      SU_YONETIM.tahmin.acik = acik;
      const w = usta(); let n = 0;
      if (!acik) { w.suKisintiSec(2); expect(w.suKisinti).toBe(0); }
      for (let s = 0; s < 24 * 20; s++) {
        w.tick += TICKS_PER_HOUR; w.events.news.length = 0; (w as unknown as { suSaat: () => void }).suSaat();
        n += w.events.news.filter((x) => x.text === SU_YONETIM_METIN.haberBaraj || x.text === SU_YONETIM_METIN.haberBarajYok).length;
      }
      return n;
    };
    expect(say(true)).toBe(2);
    expect(say(false)).toBe(0);
  });

  it('küçük şehirde önce su kulesi önerilir, baraj değil', () => {
    const w = usta();
    for (const b of [...w.buildings.values()].slice(20)) w.bulldoze([[b.i, b.j]]);
    stats(w);
    const k = suKarti(w);
    expect(k.gerek).toBe(0); expect(k.kuleEksik).toBe(true);
    expect(suGerekHtml(k)).toContain(SU_YONETIM_METIN.oner.sukulesi);
    for (const i of [20, 23, 26]) expect(w.placeService(i, 31, 'sukulesi')).toBe(true);
    stats(w);
    expect(suKarti(w).kuleEksik).toBe(false);
  });

  it('baraj yeri: yolu olmayan kıyı da bulunur, boyanmış yer önerilmez', () => {
    const w = new World(42, 64), bak = w.canService.bind(w);
    let deneme = 0;
    w.canService = (...a) => { deneme++; return bak(...a); };
    const y = barajYeri(w)!;
    expect(deneme).toBeLessThan(1000); // yakından uzağa bakar, bulunca durur (süre yerine sayı: yavaş makinede de aynı)
    for (const [no, tur] of [[42, 'vadi'], [7, 'istanbul'], [3, 'ada']] as const) {
      const v = new World(no, 64, { map: tur }), k = barajYeri(v);
      if (k) expect(v.placeService(k[0], k[1], 'baraj'), tur).toBe(true); // gösterilen yere gerçekten kurulur
    }
    expect(w.canService(y[0], y[1], 'baraj')).toBe(true);
    expect(barajAlani(w, ...y).length).toBeGreaterThanOrEqual(9 + 12); // duvar ve en küçük göl
    w.zones[w.idx(y[0] + 1, y[1] + 1)] = Zone.Residential;
    expect(barajYeri(w)).not.toEqual(y);
    expect(barajYeri(new World(5, 64, { flat: true }))).toBeNull(); // su yok
  });

  it('kartta yazan kısıntı sayıları kuralla aynı', () => {
    SU_YONETIM.kisinti.forEach((k, n) => { if (n) { expect(SU_YONETIM_KART.kisintiAd[n][1]).toContain(`%${k.azalt * 100}`); expect(SU_YONETIM_KART.kisintiAd[n][1]).toContain(`−${k.refah}`); } });
  });
});
