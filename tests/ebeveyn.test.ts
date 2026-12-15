import { describe, expect, it } from 'vitest';
import { ebeveynSorusu } from '../src/ui/ayarlar';

/** Not 60 4. adım: deneme şehri ebeveyn sorusunun arkasında. */
describe('ebeveyn sorusu', () => {
  it('iki basamaklı çarpma, cevabı doğru, tohumla değişir', () => {
    const goruldu = new Set<string>();
    for (let t = 1; t < 200; t++) {
      const q = ebeveynSorusu(t * 7919);
      expect(q.a).toBeGreaterThanOrEqual(12);
      expect(q.a).toBeLessThanOrEqual(19);
      expect(q.b).toBeGreaterThanOrEqual(3);
      expect(q.b).toBeLessThanOrEqual(8);
      expect(q.cevap).toBe(q.a * q.b);
      expect(q.cevap).toBeGreaterThan(30); // ezbere bilinen küçük çarpım tablosunun dışında
      goruldu.add(`${q.a}x${q.b}`);
    }
    expect(goruldu.size).toBeGreaterThan(20);
  });
});
