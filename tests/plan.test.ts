import { buildDemoCity } from '../src/sim/demo';
import { bolgeBilgi } from '../src/sim/planBilgi';
import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { mahalleler } from '../src/sim/mahalle';
import { PlanKatmani, planAdi, uyumsuzBolge } from '../src/sim/plan';
import { PLAN } from '../src/data/plan';

const kare = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) out.push([i, j]);
  return out;
};

describe('bölge planı (Not 112)', () => {
  it('bölge açılır, boyanır, silinir; karesi kalmayan bölge kalkar', () => {
    const p = new PlanKatmani(16);
    const no = p.yeni('', 0, 'okul');
    expect(p.bolge(no)?.ad).toBe('Okul mahallesi');
    expect(p.boya(kare(2, 2, 4, 4), no)).toBe(9);
    expect(p.merkez(no)).toEqual({ x: 3.5, z: 3.5, n: 9 });
    expect(p.sil(kare(2, 2, 3, 4))).toBe(6);
    expect(p.bolge(no)).not.toBeNull();
    p.sil(kare(0, 0, 15, 15));
    expect(p.bolge(no)).toBeNull();
  });
  it('bir kare tek bölgede: üstüne boyanan kare yeni bölgeye geçer', () => {
    const p = new PlanKatmani(16);
    const a = p.yeni('A', 0), b = p.yeni('B', 1);
    p.boya(kare(0, 0, 3, 3), a);
    p.boya(kare(2, 2, 5, 5), b);
    expect(p.kareleri(a).length).toBe(12);
    expect(p.kareleri(b).length).toBe(16);
  });
  it('en çok sekiz bölge, serbest ad kırpılır', () => {
    const p = new PlanKatmani(8);
    for (let k = 0; k < PLAN.enCok; k++) expect(p.yeni(`B${k}`, k)).toBe(k + 1);
    expect(p.dolu).toBe(true);
    expect(p.yeni('fazla', 0)).toBe(0);
    expect(planAdi('   çok   uzun bir bölge adı ki sığmaz  ').length).toBeLessThanOrEqual(PLAN.adUzunluk);
    expect(planAdi('   ')).toBe('');
  });
  it('kayda girer ve geri yüklenir; plansız şehir kayda alan eklemez', () => {
    const w = new World(7, 32);
    expect(w.toSave().plan).toBeUndefined();
    const no = w.plan.yeni('Benim yerim', 3);
    w.plan.boya(kare(5, 5, 8, 9), no);
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.plan.bolge(no)).toEqual({ ad: 'Benim yerim', renk: 3 });
    expect(w2.plan.kareleri(no).length).toBe(20);
  });
});

describe('bölge bilgisi (Not 112, 2. adım)', () => {
  it('nüfus, iş ve eksik hizmetler bölgenin binalarından', () => {
    const w = buildDemoCity();
    const merkez = w.plan.numaralar.find((no) => w.plan.bolge(no)!.hazir === 'merkez')!;
    const b = bolgeBilgi(w, merkez);
    expect(b.ev).toBeGreaterThan(0);
    expect(b.nufus).toBeGreaterThan(b.ev); // ev başına birden çok kişi
    expect(b.is).toBeGreaterThan(0);
    for (const k of b.eksik) expect(PLAN.eksikKapsam).toContain(k);
    // Evi olmayan bölgede eksik yazılmaz
    const bos = w.plan.yeni('Boş', 0);
    w.plan.boya([[0, 0]], bos);
    expect(bolgeBilgi(w, bos)).toEqual({ ev: 0, nufus: 0, is: 0, eksik: [] });
  }, 20000);
});

describe('mahalle ve uyum (Not 112, 3. adım)', () => {
  const sira = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
  function evler() {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(sira(4, 20, 40), 2);
    w.zoneTiles(sira(14, 19, 8), Zone.Residential); // 8×8 sınırını kesen sıra (14..21)
    for (let k = 0; k < 8; k++) w.placeBuilding(14 + k, 19, 1);
    return w;
  }

  it('evi yeterli plan bölgesi tek mahalle olur, sınırı kesen evler birleşir', () => {
    const w = evler();
    expect(mahalleler(w).filter((m) => !m.plan)).toHaveLength(1); // 8×8’de yalnız bir parça yeterli (16..21: 6 ev)
    const no = w.plan.yeni('', 0, 'okul');
    w.plan.boya(sira(14, 19, 8), no);
    const l = mahalleler(w);
    expect(l).toHaveLength(1);
    expect(l[0].plan).toBe(no);
    expect(l[0].ev).toBe(8);
  });

  it('az evli plan bölgesi 8×8 parçalarda kalır', () => {
    const w = evler();
    const no = w.plan.yeni('', 0, 'okul');
    w.plan.boya(sira(14, 19, 2), no);
    expect(mahalleler(w).every((m) => !m.plan)).toBe(true);
  });

  it('uyum: sanayiye ev bir kez söylenir, uyan bölge sessiz', () => {
    const w = evler();
    const san = w.plan.yeni('', 2, 'sanayi'), mer = w.plan.yeni('', 1, 'merkez');
    w.plan.boya(sira(14, 19, 4), san);
    w.plan.boya(sira(18, 19, 4), mer);
    expect(uyumsuzBolge(w.plan, sira(18, 19, 4), Zone.Residential, w.zones)).toBe(0); // merkeze ev uyar
    expect(uyumsuzBolge(w.plan, sira(14, 19, 4), Zone.Residential, w.zones)).toBe(san);
    w.plan.bolge(san)!.uyum = true;
    expect(uyumsuzBolge(w.plan, sira(14, 19, 4), Zone.Residential, w.zones)).toBe(0); // bir kez
    expect(uyumsuzBolge(w.plan, sira(14, 19, 4), Zone.Commercial, w.zones)).toBe(0); // kare dükkân değil
  });

  it('uyum işareti kayıtta kalır', () => {
    const w = evler();
    const san = w.plan.yeni('', 2, 'sanayi');
    w.plan.boya(sira(14, 19, 4), san);
    w.plan.bolge(san)!.uyum = true;
    expect(World.fromSave(w.toSave()).plan.bolge(san)!.uyum).toBe(true);
  });
});
