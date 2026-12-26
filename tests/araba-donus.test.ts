import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import type { Building, World } from '../src/sim/world';
import type { Car } from '../src/sim/traffic';

type Yol = [number, number, Partial<Car>?] | null;
/** Verilen saatte seçilen otomobil yolculukları (saat donuk, araç yola çıkmaz). */
function sec(w: World, saat: number, n: number): NonNullable<Yol>[] {
  w.tick = (24 * 41 + saat - 7) * 150; // maç olmayan gün
  const t = w.traffic as unknown as { tripFor(h: number): Yol };
  return Array.from({ length: n }, () => t.tripFor(w.hour)).filter((x): x is NonNullable<Yol> => !!x);
}

describe('arabalar gündüz gider, akşam ve gece döner (SORULAR 231)', () => {
  const w = buildDemoCity();
  for (let n = 0; n < 300; n++) w.step();
  const pay = (l: NonNullable<Yol>[], ...a: string[]) => l.filter((x) => a.includes(x[2]?.amac ?? '')).length / l.length;
  const eve = (l: NonNullable<Yol>[]) => pay(l, 'eve', 'disaridan', 'isciDoner');
  const kapi = (f: (b: Building) => boolean) => new Set([...w.buildings.values()].filter(f).map((b) => w.roadAccess(b)));

  it('gece çoğu eve döner, azı gece vardiyasına gider; alışverişe giden yok', () => {
    for (const s of [21.5, 0, 3]) {
      const l = sec(w, s, 600);
      expect(eve(l)).toBeGreaterThan(0.84);
      expect(pay(l, 'ise', 'isciGelir')).toBeGreaterThan(0.03);
      expect(pay(l, 'alisveris', 'gezi')).toBe(0);
    }
  });

  it('eve dönen her araba gerçekten bir evin kapısına gider', () => {
    const evler = kapi((b) => b.zone === 1 && !b.service);
    for (const s of [0, 14, 18]) for (const x of sec(w, s, 300)) if (x[2]?.amac === 'eve') expect(evler.has(x[1])).toBe(true);
  });

  it('öğlen önce gidilir sonra dönülür', () => {
    const erken = eve(sec(w, 11.2, 800)), gec = eve(sec(w, 15.2, 800));
    expect(erken).toBeLessThan(0.25);
    expect(gec).toBeGreaterThan(erken + 0.2);
    expect(gec).toBeLessThan(0.65);
  });

  it('sabah işe, akşam eve ağırlığı değişmedi; akşam alışverişe çıkan hâlâ var', () => {
    expect(eve(sec(w, 8, 600))).toBeLessThan(0.25);
    const a = sec(w, 17, 800);
    expect(eve(a)).toBeGreaterThan(0.65);
    expect(pay(a, 'alisveris', 'ise')).toBeGreaterThan(0.05);
  });
});
