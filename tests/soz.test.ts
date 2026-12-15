import { describe, expect, it } from 'vitest';
import { GOREVLER } from '../src/data/gorevler';
import { REFAH_METIN } from '../src/data/refah';
import { T } from '../src/data/metinler';

/** Okunan metinler sabit cümle olmalı (sayı yok): seslendirme kaydı eşleşsin. */
describe('okunan metinler sayısız', () => {
  it('sayılı görevlerin okunan hali var ve sayı içermiyor', () => {
    for (const g of GOREVLER) {
      if (g.metin.includes('{n}')) expect(g.soz, g.id).toBeTruthy();
      if (g.soz) expect(g.soz).not.toMatch(/\d|\{/);
    }
  });
  it('refah ve talep düzeyleri sabit sözlerden', () => {
    expect(REFAH_METIN.duzey).toHaveLength(4);
    const d = Object.values(T.talepKart.duzeyler);
    for (const v of [0.9, 0.3, 0, -0.5]) expect(d).toContain(T.talepKart.duzey(v));
  });
});
