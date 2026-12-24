import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { CARSI, CARSI_METIN } from '../src/data/carsi';
import { bolgeBilgi } from '../src/sim/planBilgi';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Yol boyunca n dükkân ve (istenirse) bir banka; evler plan dışında. */
function sehir(n: number, { plan = true, banka = true } = {}) {
  const w = new World(5, 64, { flat: true, mode: 'simulasyon' } as never);
  w.placeRoads(row(4, 30, 50), 2);
  const no = plan ? w.plan.yeni('', 1, 'merkez') : 0;
  if (no) w.plan.boya([...row(10, 31, 20), ...row(10, 32, 20), ...row(10, 45, 20)], no);
  const kur = (i: number, j: number, z: 1 | 2 | 3) => {
    w.zoneTiles([[i, j]], z);
    w.buildings.set(w.idx(i, j), { id: 1000 + w.idx(i, j), i, j, zone: z, level: 1, facing: w.roadFacing(i, j), variant: 0, bornTick: 0 });
    w.version.buildings++;
  };
  w.money = 1e6;
  for (let k = 0; k < n; k++) kur(10 + k, 31, 2);
  if (banka) expect(w.placeService(26, 31, 'banka')).toBe(true);
  for (let k = 0; k < 20; k++) kur(10 + k, 29, 1);
  return { w, no, kur };
}

describe('çarşı (Merkez planı)', () => {
  it('altı yola bağlı dükkân ve buluşma yeriyle olur; yolsuz dükkân ve plansız şehir sayılmaz', () => {
    const a = sehir(CARSI.enAz - 1);
    expect(bolgeBilgi(a.w, a.no).carsi).toEqual({ dukkan: CARSI.enAz - 1, bulusma: true, fabrika: false, oldu: false, kazanir: false });
    a.w.placeRoads(row(10, 46, 5), 1); // ana yola bağlanmayan yol
    a.kur(10, 45, 2);
    expect(a.w.carsi.durum.get(a.no)!.dukkan).toBe(CARSI.enAz - 1);
    a.kur(20, 31, 2);
    expect(a.w.carsi.kazanan).toBe(a.no);
    expect(sehir(8, { banka: false }).w.carsi.kazanan).toBe(0);
    expect(sehir(8, { plan: false }).w.carsi.durum.size).toBe(0);
  });

  it('bölgeye fabrika gelince çarşı olmaktan çıkar; ceza yok, yalnızca ek kalkar', () => {
    const { w, no, kur } = sehir(8), ref = sehir(8, { plan: false });
    kur(24, 31, 3); ref.kur(24, 31, 3);
    expect(bolgeBilgi(w, no).carsi!.oldu).toBe(false);
    expect(w.budgetPerDay().isyeri).toBe(ref.w.budgetPerDay().isyeri);
  });

  it('dükkân geliri tam payı kadar artar; nüfus, iş ve gider aynı', () => {
    const x = sehir(8).w.budgetPerDay(), z = sehir(8, { plan: false }).w.budgetPerDay();
    expect(z.isyeri).toBeGreaterThan(0);
    expect(x.isyeri / z.isyeri).toBeCloseTo(1 + CARSI.gelir, 5);
    expect([x.calisan, x.alisveris, x.gider]).toEqual([z.calisan, z.alisveris, z.gider]);
  });

  it('ikinci çarşı para getirmez: yalnızca dükkân işi çok olan kazandırır', () => {
    const { w, no, kur } = sehir(8);
    const iki = w.plan.yeni('', 3, 'merkez');
    w.plan.boya([...row(34, 31, 14), ...row(34, 32, 14)], iki);
    for (let k = 0; k < 6; k++) kur(34 + k, 31, 2);
    expect(w.placeService(42, 31, 'banka')).toBe(true);
    expect(bolgeBilgi(w, iki).carsi).toMatchObject({ oldu: true, kazanir: false });
    expect([w.carsi.kazanan, w.carsi.dukkanlar.length]).toEqual([no, 8]);
  });

  it('ad değişse, kayıttan açılsa da sürer; sanayi ve köy adı önde gelir', () => {
    const { w, no } = sehir(8);
    w.plan.adDegistir(no, 'Kuyumcular');
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.carsi.kazanan).toBe(no);
    y.plan.kaldir(no);
    expect(y.carsi.durum.size).toBe(0);
    const p = (ad: string) => y.plan.merkezBolgesi(y.plan.yeni(ad, 0));
    expect([p('Büyük Çarşı'), p('Sanayi merkezi'), p('Köy merkezi'), p('Gül')]).toEqual([true, false, false, false]);
  });

  it('bir kez haber verilir ve bu kayıtta kalır', () => {
    const { w, no } = sehir(8);
    let n = 0;
    const say = (v: World) => { n += v.events.news.filter((h) => h.text.startsWith(CARSI_METIN.oldu)).length; v.events.news.length = 0; };
    for (let t = 0; t < 400; t++) { w.step(); say(w); }
    expect([n, w.plan.bolge(no)!.org]).toEqual([1, true]);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    for (let t = 0; t < 200; t++) { y.step(); say(y); }
    expect(n).toBe(1);
  });
});
