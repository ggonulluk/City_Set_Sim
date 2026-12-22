import { describe, expect, it } from 'vitest';
import { acikKartiKapat, otekileriKapat } from '../src/ui/tekKart';

describe('tek bilgi kartı (Not 119)', () => {
  it('biri açılınca ötekiler kapanır', () => {
    const a = { hidden: false }, b = { hidden: false }, c = { hidden: true };
    otekileriKapat([a, b, c], b);
    expect([a.hidden, b.hidden, c.hidden]).toEqual([true, false, true]);
  });
  it('Esc açık kartı kapatır; açık kart yoksa araç bırakmaya sıra gelir', () => {
    const k = [{ hidden: true }, { hidden: false }];
    expect(acikKartiKapat(k)).toBe(true);
    expect(k.every((x) => x.hidden)).toBe(true);
    expect(acikKartiKapat(k)).toBe(false);
  });
});
