import { describe, expect, it } from 'vitest';
import { diziEkle } from '../src/render/cityView';

describe('büyük dizi ekleme (Not 140)', () => {
  it('argüman sınırını aşan diziyi de ekler, sıra korunur', () => {
    const a = [1, 2];
    const b = Array.from({ length: 300000 }, (_, k) => k);
    diziEkle(a, b);
    expect(a.length).toBe(300002);
    expect(a[2]).toBe(0);
    expect(a[300001]).toBe(299999);
  });
});
