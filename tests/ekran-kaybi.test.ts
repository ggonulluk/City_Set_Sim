import { describe, expect, it } from 'vitest';
import { ekranDurumu } from '../src/ui/ekranKaybi';
import { EKRAN_KAYBI, EKRAN_METIN } from '../src/data/ekran';

describe('ekran kaybı', () => {
  it('kayıp yoksa tamam, kısa sürede bekle, uzayınca yeniden aç', () => {
    expect(ekranDurumu(null, 100)).toBe('tamam');
    expect(ekranDurumu(100, 100)).toBe('bekle');
    expect(ekranDurumu(100, 100 + EKRAN_KAYBI.bekle - 0.1)).toBe('bekle');
    expect(ekranDurumu(100, 100 + EKRAN_KAYBI.bekle)).toBe('yeniden');
  });
  it('metinlerde sayı yok (seslendirmeye uygun)', () => {
    for (const t of Object.values(EKRAN_METIN)) expect(t).not.toMatch(/\d/);
  });
});
