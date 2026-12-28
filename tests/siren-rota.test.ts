import { describe, expect, it } from 'vitest';
import { AracTuru } from '../src/data/araclar';
import { buildDemoCity } from '../src/sim/demo';
import { World } from '../src/sim/world';

const yatay = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j]);
const dikey = (i: number, j0: number, j1: number): [number, number][] => Array.from({ length: j1 - j0 + 1 }, (_, k) => [i, j0 + k]);

describe('görev aracının rotası (SORULAR 218)', () => {
  it('kalabalık cadde otomobili sokağa kaydırır, sirenli aracı kaydırmaz', () => {
    const w = new World(5, 32, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(yatay(4, 24, 10), 2); // cadde
    w.placeRoads([...dikey(4, 10, 13), ...yatay(4, 24, 13), ...dikey(24, 10, 13)], 1); // sokaktan dolanan yol
    const a = w.idx(4, 10), b = w.idx(24, 10), t = w.traffic;
    for (let i = 6; i < 22; i++) t.load[w.idx(i, 10)] = 1.5;
    expect(t.route(a, b)!.some((k) => k === w.idx(12, 13))).toBe(true);
    const id = t.dispatch(a, b, AracTuru.Itfaiye);
    expect(t.cars.find((c) => c.id === id)!.path.every((k) => Math.floor(k / w.size) === 10)).toBe(true);
  });

  it('dolu şehirde hiçbir olaya eski rotadan geç gidilmez', () => {
    const w = buildDemoCity(), t = w.traffic;
    // Kuzey-güney bağlantısı yeniden dar: deneme şehri artık akıyor (SORULAR 234), sınama kalabalık ister
    for (const [i, j] of [...dikey(34, 10, 28), ...yatay(28, 40, 22)]) if (w.roads[w.idx(i, j)] === 2) w.roads[w.idx(i, j)] = 1;
    w.version.roads++;
    const st = [...w.buildings.values()].find((b) => b.service === 'itfaiye' && w.roadAccess(b) >= 0)!;
    const evler = [...w.buildings.values()].filter((b) => b.zone).filter((_, n) => n % 12 === 0);
    // Kalabalık saatten saate değişir, otomobil her an dolanmaz: kural beş saatte de tutmalı, kazanç en az birinde görünmeli
    const oran: number[] = [];
    for (let k = 0; k < 150 * 4; k++) w.step();
    for (let saat = 0; saat < 5; saat++) {
      for (let k = 0; k < 150; k++) w.step();
      let eski = 0, yeni = 0;
      for (const b of evler) {
        const to = w.roadAccess(b), o = to < 0 ? null : t.route(w.roadAccess(st), to);
        if (!o || o.length < 2) continue;
        const s = t.idealSure(t.sirenRota(o[0], to)!, AracTuru.Itfaiye), e = t.idealSure(o, AracTuru.Itfaiye);
        expect(s).toBeLessThanOrEqual(e * 1.03); // ağır araç yokuşta otomobil gözüyle seçer: küçük pay
        eski += e; yeni += s;
      }
      oran.push(yeni / eski);
    }
    expect(Math.min(...oran)).toBeLessThan(0.97);
  });
});
