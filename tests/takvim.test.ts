import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { SEHIR_ADI_UZUNLUK, YIL } from '../src/data/zaman';

const gun = (w: World, n: number) => { w.tick += n * 24 * TICKS_PER_HOUR; };

describe('takvim ve şehir adı (Not 54)', () => {
  it('yıl çağın başından YIL.gun günde bir akar', () => {
    const w = new World(1, 24, { flat: true });
    expect(w.year).toBe(2025);
    gun(w, YIL.gun);
    expect(w.year).toBe(2026);
    expect(w.season).toBe(0);
    gun(w, 1);
    expect(w.season).toBe(1);
  });
  it('1900 sonraki çağın yılını geçmez; çağ atlayınca o çağın yılından başlar', () => {
    const w = new World(2, 24, { flat: true });
    w.cag = '1900';
    gun(w, 1000);
    expect(w.year).toBe(1949);
    expect(w.cagIlerle()).toBe(true);
    expect(w.year).toBe(1950);
    gun(w, YIL.gun * 2);
    expect(w.year).toBe(1952);
  });
  it('ad ve çağ günü kayıtta kalır, ad kısaltılır ve boşluklar toplanır', () => {
    const w = new World(3, 24, { flat: true });
    w.setAd('  Güneşli   Kasaba  ');
    expect(w.ad).toBe('Güneşli Kasaba');
    w.cag = '1900'; gun(w, 9); w.cagIlerle();
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.ad).toBe('Güneşli Kasaba');
    expect(b.cagGun).toBe(w.cagGun);
    expect(b.year).toBe(w.year);
    w.setAd('x'.repeat(50));
    expect(w.ad.length).toBe(SEHIR_ADI_UZUNLUK);
  });
});
