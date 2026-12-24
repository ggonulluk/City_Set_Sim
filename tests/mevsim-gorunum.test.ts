import { describe, expect, it } from 'vitest';
import { mevsimGorunum } from '../src/data/mevsim';
import { AYLAR } from '../src/data/zaman';
import { HAVA } from '../src/data/hava';

const ay = (ad: (typeof AYLAR)[number]) => AYLAR.indexOf(ad);

describe('mevsim görüntüsü (Not 54)', () => {
  it('ilkbahar ve yazda ne kar ne sararma; yeni şehir yeşil başlar', () => {
    for (const a of ['Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos'] as const) for (const s of [0, 12, 23.9]) expect(mevsimGorunum(ay(a), s)).toEqual({ kar: 0, guz: 0 });
  });

  it('ekim sonunda yapraklar sarı, ocakta yer karlı, kar aralıktan önce yok', () => {
    expect(mevsimGorunum(ay('Ekim'), 20).guz).toBe(1);
    expect(mevsimGorunum(ay('Ocak'), 12).kar).toBe(1);
    expect(mevsimGorunum(ay('Kasım'), 23.9).kar).toBe(0);
  });

  it('yıl boyunca sıçramaz (yıl dönümü dahil) ve 0..1 arasında kalır', () => {
    let o = mevsimGorunum(11, 23.99);
    for (let x = 0; x < 12; x += 0.02) {
      const m = mevsimGorunum(Math.floor(x), (x % 1) * 24);
      for (const k of ['kar', 'guz'] as const) { expect(m[k]).toBeGreaterThanOrEqual(0); expect(m[k]).toBeLessThanOrEqual(1); expect(Math.abs(m[k] - o[k])).toBeLessThan(0.08); }
      o = m;
    }
  });

  it('kar yağan aylarla çelişmez: örtü olan ayda kar yağabilir', () => {
    for (let a = 0; a < 12; a++) if (mevsimGorunum(a, 12).kar > 0) expect(HAVA.ay[a].kar).toBeGreaterThan(0.5);
  });
});
