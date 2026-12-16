import { describe, expect, it } from 'vitest';
import { molaAdim, yeniMola } from '../src/ui/ekranMola';
import { EKRAN_MOLA, MOLA_METIN } from '../src/data/mola';
import { HAKKINDA } from '../src/data/hakkinda';

/** n saniye boyunca kare kare (1/30 sn) oyna; çıkan olaylar. */
function oyna(d: ReturnType<typeof yeniMola>, sn: number, dk: number): string[] {
  const out: string[] = [];
  for (let t = 0; t < sn * 30; t++) { const o = molaAdim(d, 1 / 30, dk); if (o) out.push(o); }
  return out;
}

describe('ekran molası (Not 97)', () => {
  it('her yirmi dakikada göz işareti, seçilen sürede mola', () => {
    const d = yeniMola();
    expect(oyna(d, EKRAN_MOLA.gozDakika * 60 - 2, 45)).toEqual([]);
    expect(oyna(d, 4, 45)).toEqual(['goz']);
    expect(oyna(d, 25 * 60, 45)).toEqual(['goz', 'mola']);
    // moladan sonra sayaç baştan
    expect(d.toplam).toBeLessThan(60);
  });
  it('kapalıyken mola yok ama göz işareti var', () => {
    const d = yeniMola();
    expect(oyna(d, 61 * 60, 0)).toEqual(['goz', 'goz', 'goz']);
  });
  it('görünmeyen zaman sayılmaz; uzun ara sayacı sıfırlar', () => {
    const d = yeniMola();
    oyna(d, 15 * 60, 45);
    expect(molaAdim(d, 3 * 60, 45)).toBeNull(); // sekme 3 dk gizli
    expect(d.toplam).toBeCloseTo(15 * 60, 0);
    molaAdim(d, EKRAN_MOLA.araSifirla * 60, 45);
    expect(d.toplam).toBe(0);
  });
  it('okunan cümlelerde sayı yok (kayda uygun); Hakkında hazırlayanı yazar', () => {
    expect(/\d/.test(MOLA_METIN.gozSoz + MOLA_METIN.mola + MOLA_METIN.baslik)).toBe(false);
    expect(HAKKINDA.hazirlayan).toContain('Gökhan Gönüllük');
    expect(HAKKINDA.seslendirme).toContain('Gemini');
  });
});
