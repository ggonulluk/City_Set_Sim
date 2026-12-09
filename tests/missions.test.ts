import { describe, expect, it } from 'vitest';
import { TICKS_PER_SECOND, World } from '../src/sim/world';
import { GOREVLER, type GorevDunyasi } from '../src/data/gorevler';
import { Missions } from '../src/sim/missions';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const second = (w: World) => { for (let k = 0; k < TICKS_PER_SECOND; k++) w.step(); };

function city(mode: 'serbest' | 'simulasyon') {
  const w = new World(5, 64, { flat: true });
  w.mode = mode;
  return w;
}

/** Sahte şehir: tek tek değer verilir. */
function fake(o: Partial<{ pop: number; score: number; cars: number }> = {}): GorevDunyasi {
  return {
    population: o.pop ?? 0, jobs: 0,
    supply: { su: { uretim: 0, tuketim: 0 }, elektrik: { uretim: 0, tuketim: 0 } },
    traffic: { score: o.score ?? 1, connected: false, roadCount: 0, cars: { length: o.cars ?? 0 } },
    serviceCount: () => 0, decorCount: 0,
  };
}

describe('görevler', () => {
  it('görev kimlikleri tekil, hedefler pozitif', () => {
    expect(new Set(GOREVLER.map((g) => g.id)).size).toBe(GOREVLER.length);
    for (const g of GOREVLER) expect(g.hedef).toBeGreaterThan(0);
  });

  it('ilk görev yol: tamamlanınca ödül ve haber gelir, sıradakine geçilir', () => {
    const w = city('simulasyon');
    expect(w.missions.view(w)!.gorev.id).toBe('yol');
    w.placeRoads(row(10, 30, 10), 1);
    const m = w.money;
    second(w);
    expect(w.missions.index).toBe(1);
    expect(w.money).toBe(m + GOREVLER[0].odul);
    expect(w.events.news.some((n) => n.text.includes('Görev tamam'))).toBe(true);
  });

  it('yarım kalan görev tamamlanmaz; ilerleme gösterilir', () => {
    const w = city('simulasyon');
    w.placeRoads(row(10, 30, 6), 1);
    second(w);
    expect(w.missions.index).toBe(0);
    expect(w.missions.view(w)!.simdi).toBe(6);
  });

  it('serbest modda ödül parası yok ama görev ilerler', () => {
    const w = city('serbest');
    w.money = 0;
    w.placeRoads(row(10, 30, 10), 1);
    second(w);
    expect(w.missions.index).toBe(1);
    expect(w.money).toBe(0);
  });

  it('bir saniyede en fazla bir görev biter (haberler üst üste binmez)', () => {
    const w = city('serbest');
    w.placeRoads(row(10, 30, 12), 1);
    for (let k = 0; k < 4; k++) w.placeService(10 + k * 2, 28, 'park');
    second(w);
    expect(w.missions.index).toBe(1);
  });

  it('süreli görev: koşul kesintisiz tutulmalı, bozulunca sayaç sıfırlanır', () => {
    const m = new Missions();
    m.index = GOREVLER.findIndex((g) => g.tut);
    const g = GOREVLER[m.index];
    const good = fake({ score: 0.9, cars: 20 }), bad = fake({ score: 0.3, cars: 20 });
    for (let s = 0; s < g.tut! - 1; s++) expect(m.check(good, 1)).toBeNull();
    expect(m.check(bad, 1)).toBeNull();
    expect(m.view(good)!.tutulan).toBe(0);
    for (let s = 0; s < g.tut! - 1; s++) m.check(good, 1);
    expect(m.check(good, 1)).toBe(g);
  });

  it('kayıtta sıra korunur; görevsiz eski kayıtta yapılmışlar ödülsüz geçilir', () => {
    const w = city('simulasyon');
    w.placeRoads(row(10, 30, 12), 1);
    w.placeService(10, 28, 'sukulesi');
    second(w);
    const save = w.toSave();
    expect(World.fromSave(save).missions.index).toBe(1);
    delete save.gorev;
    const old = World.fromSave(save);
    // yol tamam, nüfus 20 yok: ikinci görevde durur
    expect(old.missions.index).toBe(1);
    expect(old.money).toBe(save.money);
  });

  it('hepsi bitince görev görünümü boş', () => {
    const m = new Missions();
    m.index = GOREVLER.length;
    expect(m.view(fake())).toBeNull();
    expect(m.check(fake(), 1)).toBeNull();
  });
});
