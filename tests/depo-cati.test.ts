import { afterEach, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { SU_YONETIM } from '../src/data/suYonetim';
import { depoCatilari, depoToplama, depoYeri, yakinCatilar } from '../src/sim/depoCati';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const C = SU_YONETIM.depo.cati;
afterEach(() => { C.acik = true; });

/** Yolu j=30'da düz şehir; solda (i 10-19) dört sıra ev, sağ taraf boş. */
function sehir(): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(6, 30, 50), 2);
  for (const j of [28, 29, 31, 32]) { const k = row(10, j, 10).filter(([i]) => !(j === 31 && (i === 14 || i === 15))); w.zoneTiles(k, Zone.Residential); for (const [i] of k) w.placeBuilding(i, j, 2); }
  w.butceliyeGec(); w.money = 1e6; w.rekor = 5000; w.yardimSec('sim'); w.suGecis = 0;
  (w as unknown as { updateStats: () => void }).updateStats();
  return w;
}

it('depo 4 kare içindeki çatılardan toplar; hizmet binası ve uzak ev sayılmaz (SORULAR 274, 2. adım)', () => {
  const w = sehir();
  expect(w.placeService(14, 31, 'yagmurdeposu')).toBe(true);
  const l = yakinCatilar(w, 14, 31);
  expect(l.length).toBeGreaterThan(C.az);
  for (const k of l) { expect(Math.hypot(k % 64 - 14, Math.floor(k / 64) - 31)).toBeLessThanOrEqual(C.yaricap + 0.01); expect(w.buildingAt(k % 64, Math.floor(k / 64))!.service).toBeUndefined(); }
  const d = depoCatilari(w).get(w.idx(14, 31))!;
  expect(d).toMatchObject({ ortak: 0, pay: l.length });
  expect(d.oran).toBeCloseTo(Math.min(1, l.length / C.tam));
  expect(depoToplama(w)).toBeCloseTo(d.oran);
  expect(yakinCatilar(w, 45, 31)).toEqual([]);
});

it('ortak çatının suyu bölüşülür: yan yana iki depo aynı çatıyı iki kez saymaz', () => {
  const w = sehir();
  w.placeService(14, 31, 'yagmurdeposu');
  const tek = depoToplama(w), k = w.idx(15, 31), on = depoCatilari(w, k).get(k)!;
  expect(on.ortak).toBeGreaterThan(on.catilar.length / 2);
  w.placeService(15, 31, 'yagmurdeposu');
  expect(depoCatilari(w).get(k)).toEqual(on); // kurmadan önce görülen sayı kurulunca da aynı
  expect(depoToplama(w)).toBeGreaterThanOrEqual(tek);
  expect(depoToplama(w)).toBeLessThan(tek * 2);
  const l = [...depoCatilari(w).values()], hepsi = new Set(l.flatMap((d) => d.catilar));
  expect(l.reduce((t, d) => t + d.pay, 0)).toBeCloseTo(hepsi.size);
});

it('yağmurda çatısı olan depo dolar, çatısız depo dolmaz; anahtar kapalıyken ikisi de tam dolar', () => {
  const dol = (i: number) => { const w = sehir(); w.placeService(i, 31, 'yagmurdeposu'); w.tick = 5 * TICKS_PER_HOUR; Object.defineProperty(w, 'hava', { get: () => ({ tur: 'yagmur' }) }); (w as unknown as { updateStats: () => void }).updateStats(); w.supply.su.tuketim = 0; w.suHesabi!.cekilen = 0; return w.barajDegisim(); };
  expect(dol(14)).toBeGreaterThan(0);
  expect(dol(45)).toBeLessThan(0); // yalnızca buharlaşma
  C.acik = false;
  expect(dol(45)).toBeCloseTo(dol(14)); expect(dol(45)).toBeGreaterThan(0);
});

it('çatısız depo şehre su da vermez; arızalı depo toplama sayılmaz', () => {
  const ver = (i: number) => { const w = sehir(); w.placeService(i, 31, 'yagmurdeposu'); w.baraj = 1; (w as unknown as { updateStats: () => void }).updateStats(); return w.suHesabi!.tepe; };
  expect(ver(45)).toBe(0); expect(ver(14)).toBeGreaterThan(250);
  const w = sehir(); w.placeService(14, 31, 'yagmurdeposu');
  w.events.broken = () => true;
  expect(depoToplama(w, true)).toBe(0); expect(depoToplama(w)).toBeGreaterThan(0);
});

it('önerilen yer çatısı bol ve kurulabilir; yanında depo varsa başka yere kayar', () => {
  const w = sehir(), y = depoYeri(w, 50, 31)!;
  expect(w.canService(y[0], y[1], 'yagmurdeposu')).toBe(true);
  expect(yakinCatilar(w, y[0], y[1]).length).toBeGreaterThan(C.az);
  expect(depoYeri(new World(5, 64, { flat: true }), 5, 5)).toBeNull(); // yol yok
});

it('kolay modda depo eskisi gibi: çatıya bakılmaz', () => {
  const v = (i: number) => { const w = sehir(); w.yardimSec('arcade'); w.placeService(i, 31, 'yagmurdeposu'); Object.defineProperty(w, 'hava', { get: () => ({ tur: 'yagmur' }) }); return w.barajDegisim(); };
  expect(v(14)).toBe(v(45));
});
