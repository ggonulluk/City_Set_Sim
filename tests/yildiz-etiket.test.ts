import { describe, expect, it } from 'vitest';
import { ETIKET, etiketSec } from '../src/sim/mahalle';

describe('mahalle yıldızı haritada (Not 104)', () => {
  it('seyrekse hepsi tam boy', () => {
    const l = [{ x: 0, y: 0, ev: 6 }, { x: 200, y: 0, ev: 9 }, { x: 0, y: 60, ev: 7 }];
    expect(etiketSec(l)).toEqual({ kisa: false, list: l });
  });

  it('sıkışınca kısa boy; kalanlar üst üste binmez ve kalabalık mahalle elenmez', () => {
    const l = Array.from({ length: 40 }, (_, k) => ({ x: (k % 8) * 35, y: Math.floor(k / 8) * 14, ev: 6 + ((k * 7) % 40) }));
    const s = etiketSec(l);
    expect(s.kisa).toBe(true);
    s.list.forEach((a, n) => s.list.forEach((b, m) => { if (m > n) expect(Math.abs(a.x - b.x) >= ETIKET.kisa || Math.abs(a.y - b.y) >= ETIKET.boy).toBe(true); }));
    expect(s.list[0].ev).toBe(Math.max(...l.map((x) => x.ev)));
  });
});
