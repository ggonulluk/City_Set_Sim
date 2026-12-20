import { describe, expect, it } from 'vitest';
import { GERI_GEL_EN_COK, kesinceSira, type SiraOge } from '../src/audio/speech';

const o = (clean: string, geriGel = false, geldi = 0): SiraOge => ({ clean, cumle: clean, kim: 'rehber', geriGel, geldi });

describe('dokunuş haberi kesince (Not 141)', () => {
  it('kesilen haber dokunuş cümlesinden sonra baştan okunur', () => {
    const s = kesinceSira(o('Komşu rica', true), [], o('Okul'));
    expect(s.map((k) => k.clean)).toEqual(['Okul', 'Komşu rica']);
    expect(s[1].geldi).toBe(1);
  });
  it('sırada bekleyen haber de kaybolmaz, dokunuş cümleleri geri gelmez', () => {
    const s = kesinceSira(o('Park', false), [o('Görev', true), o('Ek cümle')], o('Okul'));
    expect(s.map((k) => k.clean)).toEqual(['Okul', 'Görev']);
  });
  it('balona yeniden dokunmak aynı cümleyi iki kez okutmaz', () => {
    expect(kesinceSira(o('Rozet', true), [], o('Rozet')).map((k) => k.clean)).toEqual(['Rozet']);
  });
  it('art arda dokunuşta haber sınırsız geri gelmez', () => {
    expect(kesinceSira(o('Haber', true, GERI_GEL_EN_COK), [], o('Okul')).map((k) => k.clean)).toEqual(['Okul']);
  });
  it('susunca (çalan yok) geri gelecek bir şey yok', () => {
    expect(kesinceSira(null, [], o('Okul')).map((k) => k.clean)).toEqual(['Okul']);
  });
});
