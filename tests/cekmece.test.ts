import { describe, expect, it } from 'vitest';
import { cekmeceKapanir } from '../src/ui/cekmece';

describe('çekmece son seçimde kapanır (Not 126)', () => {
  it('alt seçici kalemleri kapatır', () => {
    for (const v of ['road', 'parca', 'junction', 'rail', 'service', 'decor', 'yik', 'tbrush', 'yog', 'akademi']) expect(cekmeceKapanir([v], false, true)).toBe(true);
  });
  it('kilitli öğe ve boyut düğmesi kapatmaz', () => {
    expect(cekmeceKapanir(['service'], true, true)).toBe(false);
    expect(cekmeceKapanir(['dsize'], false, true)).toBe(false);
    expect(cekmeceKapanir(['tsize'], false, true)).toBe(false);
    expect(cekmeceKapanir(['a'], false, true)).toBe(false);
  });
  it('araç: alt seçicisi varsa açık kalır, yoksa kapanır', () => {
    expect(cekmeceKapanir(['tool', 'g'], false, true)).toBe(false);
    expect(cekmeceKapanir(['tool', 'g'], false, false)).toBe(true);
  });
});
