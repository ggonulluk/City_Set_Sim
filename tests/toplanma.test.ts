import { afterEach, describe, expect, it } from 'vitest';
import { SUSLAR, susVar, TOPLANMA } from '../src/data/suslar';
import { ucgen } from '../src/render/lod';
import { toplanmaTabelasi } from '../src/render/toplanma';
import { buildDemoCity } from '../src/sim/demo';
import { toplanmaAlani } from '../src/sim/toplanma';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

const satir = (n: number, j: number, i0 = 10): [number, number][] => Array.from({ length: n }, (_, k) => [i0 + k, j]);
/** Düz şehir: j=20 boyunca sokak, üstünde evler (10-19), sokağın sonunda boş çayır. */
const sehir = () => {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = []; w.version.trees++; w.money = 1e6;
  w.placeRoads(satir(30, 20), 1);
  for (let i = 10; i < 20; i++) { w.zoneTiles([[i, 19]], 1); w.placeBuilding(i, 19, 1); }
  return w;
};
const kur = (w: World, i: number, j: number) => { expect(w.placeDecor([[i, j]], 'toplanma')).toBe(1); return toplanmaAlani(w, w.idx(i, j)); };
afterEach(() => { TOPLANMA.acik = true; });

describe('toplanma alanı (SORULAR 270)', () => {
  it('yolun yanındaki boş çayır: yakındaki evler gelir, 5×5 karelik yer sayılır', () => {
    const w = sehir(), a = kur(w, 24, 23);
    expect(a.kareler.length).toBe(25);
    expect(a.kisi).toBe(TOPLANMA.enCok);
    expect(a.evler.length).toBe(w.buildings.size);
    expect(a.eksik).toBeNull();
  });

  it('uzaktaki ev sayılmaz; yola bağlı olmayan yere kimse gelemez', () => {
    const w = sehir();
    const uzak = kur(w, 37, 22);
    expect(uzak.evler.length).toBeLessThan(w.buildings.size);
    expect(kur(w, 24, 40).eksik).toBe('evYok');
  });

  it('bina, bölge, yol ve su yer sayılmaz: darsa söylenir; park sayılır', () => {
    const w = sehir();
    w.zoneTiles([...satir(5, 22, 22), ...satir(5, 24, 22), [22, 23], [26, 23]], 1);
    expect(kur(w, 24, 23)).toMatchObject({ eksik: 'dar' });
    expect(toplanmaAlani(w, w.idx(24, 23)).kareler.length).toBe(3);
    const v = sehir(), once = toplanmaAlani(v, v.idx(24, 22)).kareler.length;
    v.placeService(24, 21, 'park');
    expect(v.buildingAt(24, 21)?.service).toBe('park');
    expect(toplanmaAlani(v, v.idx(24, 22)).kareler.length).toBe(once);
  });

  it('fiyat, kayıt, geri alma', () => {
    const w = sehir(), g = new GeriAl();
    expect(w.decorCost([[24, 23]], 'toplanma')).toBe(SUSLAR.toplanma.fiyat);
    g.before(w); kur(w, 24, 23); g.commit(w);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(24, 23)).toBe('toplanma');
    expect(g.undo(w)!.decorAt(24, 23)).toBeNull();
  });

  it('düğme 1900 ve 1950’de yok; kapatınca hiçbir çağda yok, kurulmuş olan kalır', () => {
    expect((['1900', '1950', 'gunumuz', 'gelecek'] as const).map((c) => susVar('toplanma', 'vadi', 'orta', c))).toEqual([false, false, true, true]);
    const w = sehir(); kur(w, 24, 23);
    TOPLANMA.acik = false;
    expect(susVar('toplanma', 'vadi', 'orta', 'gunumuz')).toBe(false);
    expect(World.fromSave(w.toSave()).decorAt(24, 23)).toBe('toplanma');
  });

  it('deneme şehrinde evleri olan geniş bir alan var; model hafif', () => {
    const w = buildDemoCity(), k = [...w.decor.keys()].find((n) => w.decorAt(n % w.size, Math.floor(n / w.size)) === 'toplanma')!;
    const a = toplanmaAlani(w, k);
    expect(a.eksik).toBeNull();
    expect(a.evler.length).toBeGreaterThan(20);
    expect(ucgen(toplanmaTabelasi())).toBeLessThanOrEqual(200);
  });
});
