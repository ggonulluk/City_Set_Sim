import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { SU, SU_METIN } from '../src/data/su';
import { rozetKati } from '../src/sim/rozetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  for (let n = 0; n < 40; n++) w.step();
  return w;
}
const hava = (w: World, tur: string) => Object.defineProperty(w, 'hava', { get: () => ({ tur }), configurable: true });
/** Kara karelerinin payı kadar ağaç dik (sıra sıra). */
function orman(w: World, pay: number) {
  const N = w.size, hedef = Math.ceil(N * N * pay);
  w.terrain.trees = [];
  for (let k = 0; k < N * N && w.terrain.trees.length < hedef; k++) w.terrain.trees.push({ x: (k % N) + 0.5, z: Math.floor(k / N) + 0.5 } as never);
  w.tick += TICKS_PER_HOUR; // önbellek yenilensin
}

// Kullanıma göre boşalma kendi dosyasında sınanır (su-kullanim.test.ts)
beforeEach(() => { SU.baraj.kullanim.acik = false; });
afterEach(() => { SU.baraj.kullanim.acik = true; });

describe('su paketi: depolar ve orman (Not 108, 117)', () => {
  it('yağmurda depo sayısı arttıkça baraj daha hızlı dolar (sınırlı)', () => {
    const w = town();
    hava(w, 'yagmur');
    const bir = () => w.barajDegisim();
    w.placeService(10, 31, 'yagmurdeposu');
    const d1 = bir();
    w.placeService(12, 31, 'yagmurdeposu');
    w.placeService(14, 31, 'yagmurdeposu');
    const d3 = bir();
    expect(d3).toBeCloseTo(d1 + 2 * SU.depo.yagmurEk, 5);
    for (let k = 0; k < 10; k++) w.placeService(16 + 2 * k, 31, 'yagmurdeposu');
    expect(bir()).toBeCloseTo(SU.baraj.yagmur + SU.depo.enCokEk, 5);
    hava(w, 'acik');
    expect(bir()).toBe(SU.baraj.normal); // kuru havada depo katkısı yok
  });

  it('orman payı ölçülür; eşiği geçince yağmurda dolar, kurakta daha yavaş boşalır', () => {
    const w = town();
    expect(w.ormanPayi).toBe(0);
    hava(w, 'yagmur');
    const once = w.barajDegisim();
    orman(w, SU.orman.esik + 0.02);
    expect(w.ormanPayi).toBeGreaterThanOrEqual(SU.orman.esik);
    expect(w.barajDegisim()).toBeCloseTo(once + SU.orman.yagmurEk, 5);
    hava(w, 'acik');
    Object.defineProperty(w, 'kurak', { get: () => true, configurable: true });
    expect(w.barajDegisim()).toBeCloseTo(SU.baraj.kurak * SU.orman.kurakCarpan, 5);
  });

  it('Orman Dostu rozeti katlı; orman azken kurak yazda yılda bir öğüt', () => {
    const w = town();
    expect(rozetKati(w, 'ormanDostu')).toBe(0);
    orman(w, 0.2);
    expect(rozetKati(w, 'ormanDostu')).toBe(1);
    const v = town();
    let kurak = false;
    Object.defineProperty(v, 'kurak', { get: () => kurak, configurable: true });
    kurak = true;
    for (let n = 0; n < TICKS_PER_HOUR; n++) v.step();
    expect(v.events.news.filter((h) => h.text === SU_METIN.haberOrman)).toHaveLength(1);
    kurak = false; for (let n = 0; n < TICKS_PER_HOUR; n++) v.step();
    kurak = true; for (let n = 0; n < TICKS_PER_HOUR; n++) v.step();
    expect(v.events.news.filter((h) => h.text === SU_METIN.haberOrman)).toHaveLength(1); // aynı yıl tekrar yok
  });
});
