import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { AracTuru } from '../src/data/araclar';
import { ORGANIZE, ORGANIZE_METIN } from '../src/data/organize';
import { bolgeBilgi } from '../src/sim/planBilgi';
import { buildDemoCity } from '../src/sim/demo';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Yol boyunca n fabrika; `ayri` verilirse hepsi ana yola bağlı olmayan ayrı yolda. */
function sehir(n: number, plan = true) {
  const w = new World(5, 64, { flat: true, mode: 'simulasyon' } as never);
  w.placeRoads(row(4, 30, 50), 2);
  const no = plan ? w.plan.yeni('', 2, 'sanayi') : 0;
  if (no) w.plan.boya([...row(10, 31, 20), ...row(10, 45, 20)], no);
  const kur = (i: number, j: number, z: 1 | 2 | 3) => {
    w.zoneTiles([[i, j]], z);
    w.buildings.set(w.idx(i, j), { id: 1000 + w.idx(i, j), i, j, zone: z, level: 1, facing: w.roadFacing(i, j), variant: 0, bornTick: 0 });
    w.version.buildings++;
  };
  for (let k = 0; k < n; k++) kur(10 + k, 31, 3);
  return { w, no, kur };
}

describe('organize sanayi (SORULAR 176)', () => {
  it('beş yola bağlı fabrikayla olur; planı olmayan ya da yolsuz fabrika sayılmaz', () => {
    const a = sehir(ORGANIZE.enAz - 1);
    expect(a.w.organize.bolgeler.size).toBe(0);
    expect(bolgeBilgi(a.w, a.no).organize).toEqual({ fabrika: ORGANIZE.enAz - 1, oldu: false, evli: false });
    a.w.placeRoads(row(10, 46, 5), 1); // ana yola bağlanmayan yol
    a.kur(10, 45, 3);
    expect(a.w.organize.sayi.get(a.no)).toBe(ORGANIZE.enAz - 1);
    a.kur(20, 31, 3);
    expect(a.w.organize.bolgeler.has(a.no)).toBe(true);
    expect(a.w.organize.fabrikalar.has(a.w.idx(10, 45))).toBe(false);
    expect(sehir(8, false).w.organize.fabrikalar.size).toBe(0);
  });

  it('evi fabrikası kadar olan bölge organize olmaz (bütün şehir sanayi boyanamaz)', () => {
    const { w, no, kur } = sehir(6);
    for (let k = 0; k < 5; k++) kur(20 + k, 31, 1);
    expect(w.organize.bolgeler.has(no)).toBe(true);
    kur(25, 31, 1);
    expect(w.organize.bolgeler.has(no)).toBe(false);
    expect(bolgeBilgi(w, no).organize!.evli).toBe(true);
  });

  it('ad değişse ve kayıttan açılsa da sürer; plan silinince etkisi kalkar', () => {
    const { w, no } = sehir(6);
    w.plan.adDegistir(no, 'Demirciler');
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.organize.bolgeler.has(no)).toBe(true);
    y.plan.kaldir(no);
    expect(y.organize.fabrikalar.size).toBe(0);
  });

  it('fabrikaların iş yeri geliri tam payı kadar artar; iş ve nüfus aynı kalır', () => {
    const a = sehir(6), b = sehir(6, false);
    for (const s of [a, b]) for (let k = 0; k < 20; k++) s.kur(10 + k, 29, 1);
    const x = a.w.budgetPerDay(), z = b.w.budgetPerDay();
    expect(z.isyeri).toBeGreaterThan(0);
    expect(x.isyeri / z.isyeri).toBeCloseTo(1 + ORGANIZE.gelir, 5);
    expect(x.calisan).toBe(z.calisan);
    expect(x.gider).toBe(z.gider);
  });

  it('bir kez haber verilir ve bu kayıtta kalır', () => {
    const { w, no } = sehir(6);
    let n = 0;
    const say = (v: World) => { n += v.events.news.filter((h) => h.text.startsWith(ORGANIZE_METIN.oldu)).length; v.events.news.length = 0; };
    for (let t = 0; t < 400; t++) { w.step(); say(w); }
    expect(n).toBe(1);
    expect(w.plan.bolge(no)!.org).toBe(true);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    for (let t = 0; t < 200; t++) { y.step(); say(y); }
    expect(n).toBe(1);
  });

  it('işçi servisi yola çıkar; planı olmayan şehirde hiç çıkmaz', () => {
    const say = (plan: boolean) => {
      const w = buildDemoCity();
      if (!plan) for (const no of [...w.plan.numaralar]) w.plan.kaldir(no);
      w.traffic.cars.length = 0; // deneme şehri kurulurken planı vardı
      const g = new Set<number>();
      for (let t = 0; t < 3600 && !(plan && g.size > 3); t++) { w.step(); for (const c of w.traffic.cars) if (c.kind === AracTuru.Isci) g.add(c.id); }
      return g.size;
    };
    expect(say(true)).toBeGreaterThan(3);
    expect(say(false)).toBe(0);
  }, 20000);
});
