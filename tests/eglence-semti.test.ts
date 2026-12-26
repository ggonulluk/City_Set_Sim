import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { TURIZM } from '../src/data/ekonomi';
import { EGLENCE_SEMTI, EGLENCE_SEMTI_METIN } from '../src/data/eglenceSemti';
import type { HizmetId } from '../src/data/hizmetler';
import { turizm } from '../src/sim/refah';
import { bolgeBilgi } from '../src/sim/planBilgi';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Harita kenarına ulaşan yol, yanında verilen yapılar; `plan` ilk yarıyı eğlence diye boyar. */
function sehir(l: HizmetId[], { plan = true, kenar = true } = {}) {
  const w = new World(5, 64, { flat: true, mode: 'simulasyon' } as never);
  w.missions.index = 999; w.money = 1e6;
  w.placeRoads(row(kenar ? 0 : 4, 30, kenar ? 64 : 56), 2);
  const no = plan ? w.plan.yeni('', 3, 'eglence') : 0;
  if (no) for (let j = 27; j <= 34; j++) w.plan.boya(row(4, j, 26), no);
  l.forEach((id, k) => expect(w.placeService(6 + k * 3, 31, id), id).toBe(true));
  for (let k = 0; k < 20; k++) {
    const i = 8 + k, j = 29;
    w.zoneTiles([[i, j]], 1);
    w.buildings.set(w.idx(i, j), { id: 1000 + i, i, j, zone: 1, level: 3, facing: w.roadFacing(i, j), variant: 0, bornTick: 0 });
  }
  w.version.buildings++;
  w.step();
  return { w, no };
}
const UC: HizmetId[] = ['sinema', 'lokanta', 'dondurma'];

describe('eğlence semti (Eğlence planı)', () => {
  it('yola bağlı üç ayrı türle olur; aynı türden üç yapı ya da yolsuz yapı yetmez', () => {
    const a = sehir(['sinema', 'sinema', 'lokanta']);
    expect(bolgeBilgi(a.w, a.no).eglence).toEqual({ turler: ['sinema', 'lokanta'], oldu: false });
    a.w.placeService(20, 34, 'dondurma'); // yola uzak
    expect(a.w.eglenceSemti.yerler.length).toBe(0);
    expect(a.w.placeService(20, 31, 'dondurma')).toBe(true);
    expect(bolgeBilgi(a.w, a.no).eglence!.oldu).toBe(true);
    expect(a.w.eglenceSemti.yerler.length).toBe(4);
  });

  it('turizmde fazladan çeşit sayılır, ikinci semt eklemez; dış yol yoksa turist gelmez', () => {
    const x = sehir(UC), z = sehir(UC, { plan: false });
    const oran = (1 + TURIZM.cesitBonus * (1 + EGLENCE_SEMTI.cesit)) / (1 + TURIZM.cesitBonus);
    expect(turizm(z.w).turler).toBe(2); // dondurmacı turizm getirmez
    expect(Math.abs(turizm(x.w).gelir - turizm(z.w).gelir * oran)).toBeLessThan(1);
    const bir = turizm(x.w).gelir, iki = x.w.plan.yeni('', 5, 'eglence');
    for (let j = 27; j <= 34; j++) x.w.plan.boya(row(34, j, 20), iki);
    UC.forEach((id, k) => expect(x.w.placeService(36 + k * 3, 31, id)).toBe(true));
    const iki2 = turizm(x.w).gelir;
    x.w.plan.kaldir(iki);
    expect(iki2).toBe(turizm(x.w).gelir);
    expect(iki2).toBeGreaterThan(bir); // artış yapıların kendisinden
    expect(turizm(sehir(UC, { kenar: false }).w).gelir).toBe(0);
  });

  it('çeşit tavandaysa turist artmaz', () => {
    const l: HizmetId[] = ['sinema', 'lokanta', 'konser', 'avm', 'heykel', 'anit', 'saat', 'muze', 'buyukAnit'];
    const x = sehir(l).w, z = sehir(l, { plan: false }).w;
    expect(turizm(x).tavan).toBe(true);
    expect(x.eglenceSemti.yerler.length).toBeGreaterThan(0);
    expect(turizm(x).gelir).toBe(turizm(z).gelir);
  });

  it('öğleden sonra semte yürüyen çoğalır', () => {
    // Semtin dışında başka dükkânlar da var; semte gidenler ve oradan eve dönenler sayılır (SORULAR 231)
    const say = (plan: boolean, kay: number) => {
      const { w } = sehir(UC, { plan }), g = new Set<number>(), kapi = new Set(UC.map((_, k) => 6 + k * 3));
      for (let i = 16; i < 26; i++) w.buildings.set(w.idx(i, 31), { id: 2000 + i, i, j: 31, zone: 2, level: 2, facing: w.roadFacing(i, 31), variant: 0, bornTick: 0 });
      w.version.buildings++;
      (w.traffic as unknown as { nextId: number }).nextId += kay;
      w.tick = 5 * 150;
      const semtte = (n: number) => kapi.has((n >> 2) % 64);
      while (w.hour < 15.4) {
        w.step();
        for (const p of w.traffic.walkers) if (p.amac === 'yayaEv' ? semtte(p.nodes[0]) : p.amac !== 'yayaIs' && p.amac !== 'yayaZiyaret' && semtte(p.nodes[p.nodes.length - 1])) g.add(p.id);
      }
      return g.size;
    };
    const top = (plan: boolean) => [0, 1000, 5000, 9000].reduce((s, k) => s + say(plan, k), 0);
    expect(top(true)).toBeGreaterThan(top(false) * 1.15);
  }, 20000);

  it('ad değişse, kayıttan açılsa da sürer; bir kez haber verilir', () => {
    const { w, no } = sehir(UC);
    w.events.news.length = 0; delete w.plan.bolge(no)!.org;
    w.plan.adDegistir(no, 'Papatya');
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    let n = 0;
    for (let t = 0; t < 500; t++) { y.step(); n += y.events.news.splice(0).filter((h) => h.text === EGLENCE_SEMTI_METIN.oldu).length; }
    expect([n, y.plan.bolge(no)!.org]).toEqual([1, true]);
    const p = (ad: string) => y.plan.eglenceBolgesi(y.plan.yeni(ad, 0));
    expect([p('Bol Eğlence'), p('Eğlence merkezi'), p('Gül')]).toEqual([true, false, false]);
  });
});
