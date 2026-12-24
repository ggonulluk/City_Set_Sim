import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { KORULUK, KORULUK_METIN } from '../src/data/koruluk';
import { SU } from '../src/data/su';
import { bolgeBilgi } from '../src/sim/planBilgi';
import { ormanYeri } from '../src/sim/orman';
import { buildDemoCity } from '../src/sim/demo';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Yol (j=30), kuzeyinde evler, güneyinde 20 kareye n ağaçlı koruluk; ortasından patika geçer. */
function sehir(n: number, { plan = true, patika = true } = {}) {
  const w = new World(5, 64, { flat: true } as never);
  w.missions.index = 999; w.terrain.trees = [];
  w.placeRoads(row(4, 30, 56), 2);
  if (patika) w.placePaths(Array.from({ length: 8 }, (_, k) => [24, 31 + k] as [number, number]));
  const no = plan ? w.plan.yeni('', 6, 'doga') : 0;
  if (no) for (let j = 33; j <= 38; j++) w.plan.boya(row(20, j, 9), no);
  let k = 0;
  for (let j = 33; j <= 38 && k < n; j++) for (let i = 20; i < 29 && k < n; i++) if (i !== 24) { w.terrain.trees.push({ x: i + 0.5, z: j + 0.5, scale: 1 } as never); k++; }
  w.version.trees++;
  for (let e = 0; e < 14; e++) {
    const i = 18 + e, j = 29;
    w.zoneTiles([[i, j]], 1);
    w.buildings.set(w.idx(i, j), { id: 1000 + i, i, j, zone: 1, level: 3, facing: w.roadFacing(i, j), variant: 0, bornTick: 0 });
  }
  w.version.buildings++;
  return { w, no };
}

describe('koruluk (Doğa planı)', () => {
  it('yeterince ağaç ve park dışında binasızlıkla olur', () => {
    const a = sehir(KORULUK.enAz - 1);
    expect(bolgeBilgi(a.w, a.no).doga).toMatchObject({ agac: KORULUK.enAz - 1, bina: 0, oldu: false });
    const { w, no } = sehir(30);
    expect(bolgeBilgi(w, no).doga).toEqual({ agac: 30, bina: 0, oldu: true, yol: true });
    const kur = (service: 'park' | 'okul') => { w.buildings.set(w.idx(24, 38), { id: 9, i: 24, j: 38, zone: 0, level: 1, service, facing: 0, variant: 0, bornTick: 0 }); w.version.buildings++; };
    kur('park');
    expect(bolgeBilgi(w, no).doga!.oldu).toBe(true);
    kur('okul');
    expect(bolgeBilgi(w, no).doga).toMatchObject({ bina: 1, oldu: false });
    expect(sehir(30, { plan: false }).w.koruluk.durum.size).toBe(0);
  });

  it('temiz hava bir kare daha uzağa ulaşır, mutluluk eki aynı kalır; plan silinince döner', () => {
    const x = sehir(40), z = sehir(40, { plan: false });
    const al = (w: World) => { let n = 0, en = 0; for (let k = 0; k < 64 * 64; k++) { const v = w.coverageAt(k % 64, k >> 6, 'mutluluk'); if (v > 0) n++; en = Math.max(en, v); } return [n, en]; };
    const [n1, e1] = al(x.w), [n0, e0] = al(z.w);
    expect(n1).toBeGreaterThan(n0);
    expect(e1).toBe(e0);
    expect(e1).toBeCloseTo(SU.orman.hava.mutluluk, 5);
    x.w.plan.kaldir(x.no);
    expect(al(x.w)[0]).toBe(n0);
  });

  it('öğleden sonra yürüyüşe gelinir ve dönülür; bağlantısı olmayan korulukta kart patika ister', () => {
    const { w } = sehir(30), g = { yayaGezi: 0, yayaEv: 0 } as Record<string, number>, gor = new Set<number>();
    w.tick = 6 * 150;
    for (let t = 0; t < 500; t++) {
      w.step();
      for (const p of w.traffic.walkers) if (!gor.has(p.id) && p.nodes.some((n) => (n >> 2) >> 6 >= 32)) { gor.add(p.id); g[p.amac!]++; }
    }
    expect(g.yayaGezi).toBeGreaterThan(0);
    expect(g.yayaEv).toBeGreaterThan(0);
    const y = sehir(30, { patika: false });
    expect(bolgeBilgi(y.w, y.no).doga).toMatchObject({ oldu: true, yol: false });
  }, 20000);

  it('orman dikme önerisi Doğa bölgesini seçer (eskiden planlı yer diye atlanırdı)', () => {
    const w = buildDemoCity(), [i, j] = ormanYeri(w)!;
    const no = w.plan.yeni('', 6, 'doga');
    for (let y = -4; y <= 4; y++) w.plan.boya(row(i - 4, j + y, 9), no);
    const [a, b] = ormanYeri(w)!;
    expect(w.plan.kare[w.idx(a, b)]).toBe(no);
  });

  it('ad değişse, kayıttan açılsa da sürer; bir kez haber verilir', () => {
    const { w, no } = sehir(30);
    w.plan.adDegistir(no, 'Papatya'); w.treesEdited = true;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.plan.dogaBolgesi(no)).toBe(true);
    const say = (v: World) => { let n = 0; for (let t = 0; t < 400; t++) { v.step(); n += v.events.news.splice(0).filter((h) => h.text === KORULUK_METIN.oldu).length; } return n; };
    expect([say(w), w.plan.bolge(no)!.org]).toEqual([1, true]);
    expect(say(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))))).toBe(0);
    const p = (ad: string) => y.plan.dogaBolgesi(y.plan.yeni(ad, 0));
    expect([p('Büyük Orman'), p('Orman köyü'), p('Gül')]).toEqual([true, false, false]);
  });
});
