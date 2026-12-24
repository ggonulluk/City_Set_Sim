import { describe, expect, it } from 'vitest';
import { adimBitti, adimHedef } from '../src/ui/ogretici';
import { OGRETICI, OGRETICI_ESIK, OGRETICI_TUR, ogreticiAdimlari } from '../src/data/ogretici';
import { OYUN_TURLERI } from '../src/data/oyunTuru';

/** Not 60 5. adım: öğretici adımları çocuk yapınca biter. */
const bas = { x: 32, z: 32, viewH: 20, yol: 0, konut: 0 };
const d = (o: Partial<{ x: number; z: number; viewH: number; tool: string; yol: number; konut: number }> = {}) =>
  ({ x: 32, z: 32, viewH: 20, tool: 'gez', yol: 0, ...o, konut: () => o.konut ?? 0 });

describe('öğretici', () => {
  it('sıra: gez, yakınlaş, Ulaşım, yol, ev, görev; sonda seçilen oyun türü', () => {
    expect(OGRETICI.map((a) => a.id)).toEqual(['gez', 'yakin', 'ulasim', 'yol', 'ev', 'gorev']);
    for (const t of OYUN_TURLERI) expect(ogreticiAdimlari(t).at(-1)).toEqual({ id: 'tur', tamam: true, fare: OGRETICI_TUR[t] });
    expect(ogreticiAdimlari(null)).toBe(OGRETICI);
  });

  it('metin yön söylemez: düzen telefonda değişir', () => {
    const hepsi = [...OGRETICI.flatMap((a) => [a.fare, a.dokun ?? '']), ...Object.values(OGRETICI_TUR)];
    for (const m of hepsi) expect(m).not.toMatch(/\b(sol|sağ|üst|alt|yukarı|aşağı)/i);
  });

  it('parlayan düğme: menü başka araçla açıldıysa doğru araç parlar, araç hazırsa iş haritadadır', () => {
    expect(adimHedef('ulasim', 'gez')).toEqual(['[data-grup="ulasim"]']);
    expect(adimHedef('ulasim', 'ray')[0]).toBe('.drawer [data-tool="yol"]');
    expect(adimHedef('ev', 'yol')).toEqual(['[data-grup="bolge"]']);
    expect(adimHedef('ev', 'sanayi')[0]).toBe('.drawer [data-tool="konut"]');
    expect(adimHedef('ev', 'konut')).toEqual([]);
  });

  it('her adım yalnızca kendi işi yapılınca biter', () => {
    expect(adimBitti('gez', d(), bas)).toBe(false);
    expect(adimBitti('gez', d({ x: 32 + OGRETICI_ESIK.gez }), bas)).toBe(true);
    expect(adimBitti('yakin', d({ viewH: 19 }), bas)).toBe(false);
    expect(adimBitti('yakin', d({ viewH: 14 }), bas)).toBe(true);
    expect(adimBitti('yakin', d({ viewH: 26 }), bas)).toBe(true);
    expect(adimBitti('ulasim', d({ tool: 'konut' }), bas)).toBe(false);
    expect(adimBitti('ulasim', d({ tool: 'yol' }), bas)).toBe(true);
    expect(adimBitti('yol', d({ yol: 3 }), bas)).toBe(false);
    expect(adimBitti('yol', d({ yol: 4 }), bas)).toBe(true);
    expect(adimBitti('ev', d({ konut: 4 }), { ...bas, konut: 2 })).toBe(false);
    expect(adimBitti('ev', d({ konut: 6 }), { ...bas, konut: 2 })).toBe(true);
    expect(adimBitti('gorev', d({ x: 99, yol: 99, konut: 99 }), bas)).toBe(false);
  });
});
