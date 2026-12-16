import { describe, expect, it } from 'vitest';
import { World, Junction } from '../src/sim/world';

const col = (i: number, j0: number, j1: number) => Array.from({ length: j1 - j0 + 1 }, (_, k) => [i, j0 + k] as [number, number]);
const row = (j: number, i0: number, i1: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);

/** Düz harita: doğu-batı yol (j=20) ve onu kesecek kuzey-güney yolun iki parçası. */
function world() {
  const w = new World(3, 40, { flat: true });
  w.placeRoads(row(20, 5, 35), 2);
  w.placeRoads(col(20, 5, 16), 2);
  w.placeRoads(col(20, 24, 35), 2);
  return w;
}

describe('üst geçit (Not 38)', () => {
  it('çapraz yolun üstünden geçer, alttaki yol kavşak olmadan akar', () => {
    const w = world();
    const line = col(20, 16, 24);
    expect(w.viaductOk(line)).toBe(true);
    expect(w.placeViaduct(line)).toBe(line.length);
    const k = w.idx(20, 20);
    expect(w.junctions[k]).toBe(Junction.Katli);
    expect(w.viaAxis(k)).toBe(0);
    expect(w.surfaceRoad(20, 20)).toBe(true); // alttaki yol
    expect(w.surfaceRoad(20, 18)).toBe(false); // havadaki kare: bina bağlanmaz
    const ns = w.traffic.route(w.idx(20, 5), w.idx(20, 35));
    const ew = w.traffic.route(w.idx(5, 20), w.idx(35, 20));
    expect(ns).not.toBeNull();
    expect(ew).not.toBeNull();
    expect(ns!.includes(k) && ew!.includes(k)).toBe(true);
  });

  it('havadaki kareden yandaki yola sapılmaz', () => {
    const w = world();
    w.placeViaduct(col(20, 16, 24));
    w.placeRoads(col(21, 17, 18), 1); // geçidin hemen yanında kısa yol
    expect(w.roadMask(20, 18) & 2).toBe(0); // doğu bağı yok
    const r = w.traffic.route(w.idx(21, 18), w.idx(20, 10));
    if (r) for (let n = 1; n < r.length; n++) {
      const a = r[n - 1], b = r[n];
      expect(w.stepOk(a, Math.abs(a - b) === 1 ? 1 : 0, b)).toBe(true);
    }
  });

  it('bina, ray, kavşak üstüne olmaz; eğik çizgi olmaz', () => {
    const w = world();
    expect(w.viaductOk(col(20, 18, 19))).toBe(false); // çok kısa
    expect(w.viaductOk([[20, 16], [21, 17], [22, 18]])).toBe(false);
    w.placeRoads(col(10, 18, 22), 2); // j=20'de kavşak
    expect(w.viaductOk(row(20, 8, 12))).toBe(false); // kendi eksenindeki yol rampa ya da kesişme olamaz
  });

  it('bir karesi yıkılınca bütün geçit gider, alttaki yol kalır; kayıtta saklanır', () => {
    const w = world();
    w.placeViaduct(col(20, 16, 24));
    const saved = w.toSave();
    expect(saved.viaduct).toBeTruthy();
    expect(World.fromSave(saved).viaAxis(w.idx(20, 18))).toBe(0);
    expect(w.topLayer(20, 18)).toBe('ustgecit');
    w.bulldozeTop([[20, 18]]);
    expect(w.viaduct.some((v) => v)).toBe(false);
    expect(w.isRoad(20, 18)).toBe(false);
    expect(w.isRoad(20, 20)).toBe(true);
    expect(w.junctions[w.idx(20, 20)]).toBe(0);
  });
});

describe('üst geçit yıkma (Not 106)', () => {
  const kur = () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, i) => [i + 5, 20] as [number, number]), 2);
    w.placeViaduct(Array.from({ length: 9 }, (_, j) => [15, j + 16] as [number, number]));
    return w;
  };

  it('rampa üst geçidin parçasıdır: rampaya dokununca bütün geçit kalkar, alttaki yol kalır', () => {
    const w = kur();
    expect(w.topLayer(15, 16)).toBe('ustgecit');
    const plan = w.bulldozePlan([[15, 16]])!;
    expect(plan.kat).toBe('ustgecit');
    expect(plan.adet).toBe(1);
    expect(plan.tiles.length).toBe(9);
    w.bulldozeTop([[15, 16]]);
    expect([...w.viaduct].some((v) => v)).toBe(false);
    expect(w.roads[w.idx(14, 20)]).toBeGreaterThan(0);
    expect(w.roads[w.idx(15, 20)]).toBeGreaterThan(0);
  });

  it('eğik bakışta havadaki tabla yakalanır (zemindeki kare değil)', async () => {
    const { ustGecitIsabet, gecitYuksekligi } = await import('../src/sim/ustGecitSec');
    const w = kur();
    const h = gecitYuksekligi(w, 15.5, 18.5)!;
    expect(h).toBeGreaterThan(0.3);
    // Tablanın üstündeki noktaya yukarıdan eğik bakış: ışın zemine (15.5, 18.5)'ten 2 kare ötede değer
    const hedef: [number, number, number] = [15.5, h, 18.5];
    const d: [number, number, number] = [0, -Math.SQRT1_2, Math.SQRT1_2];
    const o: [number, number, number] = [hedef[0] - d[0] * 10, hedef[1] - d[1] * 10, hedef[2] - d[2] * 10];
    const zemin = (o[1] - 0) / -d[1];
    expect(ustGecitIsabet(w, o, d, zemin)).toEqual([15, 18]);
  });
});
