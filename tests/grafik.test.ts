import { describe, expect, it } from 'vitest';
import { gfxFor, startLevel, type Quality } from '../src/render/quality';

const pc: Quality = { isTouch: false, pixelRatio: 2, shadowMapSize: 2048 };
const tablet: Quality = { isTouch: true, pixelRatio: 1.5, shadowMapSize: 1024 };

describe('grafik ayarı', () => {
  it('düzey yükseldikçe ayrıntı artar, hiçbiri azalmaz', () => {
    for (const q of [pc, tablet]) {
      const [d, o, y] = [0, 1, 2].map((l) => gfxFor(l, q));
      expect(d.shadows).toBe(false);
      expect(d.walk).toBe(false);
      expect(d.crowd).toBeLessThan(1);
      expect(d.pixelRatio).toBe(1);
      expect(o.shadows && o.walk).toBe(true);
      expect(o.pixelRatio).toBeLessThanOrEqual(1.5);
      expect(y.pixelRatio).toBe(q.pixelRatio);
      expect(y.shadowMapSize).toBeGreaterThanOrEqual(o.shadowMapSize);
    }
  });

  it('otomatik: tablette orta, bilgisayarda yüksek başlar', () => {
    expect(startLevel(tablet)).toBe(1);
    expect(startLevel(pc)).toBe(2);
  });
});
