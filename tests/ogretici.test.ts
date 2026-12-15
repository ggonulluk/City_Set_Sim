import { describe, expect, it } from 'vitest';
import { adimBitti } from '../src/ui/ogretici';
import { OGRETICI, OGRETICI_ESIK } from '../src/data/ogretici';

/** Not 60 5. adım: öğretici adımları çocuk yapınca biter. */
const bas = { x: 32, z: 32, viewH: 20, yol: 0, konut: 0 };
const d = (o: Partial<{ x: number; z: number; viewH: number; tool: string; yol: number; konut: number }> = {}) =>
  ({ x: 32, z: 32, viewH: 20, tool: 'gez', yol: 0, ...o, konut: () => o.konut ?? 0 });

describe('öğretici', () => {
  it('sıra: gez, yakınlaş, görev, yol, ev, talep; son adım Tamam ile', () => {
    expect(OGRETICI.map((a) => a.id)).toEqual(['gez', 'yakin', 'gorev', 'yol', 'ev', 'talep']);
    expect(OGRETICI.at(-1)!.tamam).toBe(true);
    for (const a of OGRETICI) { expect(a.fare.length).toBeGreaterThan(10); expect(a.dokun.length).toBeGreaterThan(10); }
  });

  it('her adım yalnızca kendi işi yapılınca biter', () => {
    expect(adimBitti('gez', d(), bas)).toBe(false);
    expect(adimBitti('gez', d({ x: 32 + OGRETICI_ESIK.gez }), bas)).toBe(true);
    expect(adimBitti('yakin', d({ viewH: 19 }), bas)).toBe(false);
    expect(adimBitti('yakin', d({ viewH: 14 }), bas)).toBe(true);
    expect(adimBitti('yakin', d({ viewH: 26 }), bas)).toBe(true);
    expect(adimBitti('gorev', d({ tool: 'konut' }), bas)).toBe(false);
    expect(adimBitti('gorev', d({ tool: 'yol' }), bas)).toBe(true);
    expect(adimBitti('yol', d({ yol: 3 }), bas)).toBe(false);
    expect(adimBitti('yol', d({ yol: 4 }), bas)).toBe(true);
    expect(adimBitti('ev', d({ konut: 4 }), { ...bas, konut: 2 })).toBe(false);
    expect(adimBitti('ev', d({ konut: 6 }), { ...bas, konut: 2 })).toBe(true);
    expect(adimBitti('talep', d({ x: 99, yol: 99, konut: 99 }), bas)).toBe(false);
  });
});
