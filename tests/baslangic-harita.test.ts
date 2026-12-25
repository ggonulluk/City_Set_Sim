import { describe, expect, it } from 'vitest';
import { BAS_HARITA, type Duzen, type HaritaDugme } from '../src/data/baslangicHarita';
import { dugmeYeri, haritaYerlesim, resimBoyu } from '../src/ui/baslangicHarita';

const RESIM = Object.keys(import.meta.glob('../public/harita/*.webp'));

const EKRAN: [string, number, number, string][] = [
  ['bilgisayar', 1920, 1080, 'genis'], ['küçük pencere', 1000, 600, 'genis'], ['geniş ekran', 2560, 1080, 'genis'], ['iPad yatay', 1180, 820, 'genis'], ['iPad dik', 820, 1180, 'dik'],
  ['iPhone dik', 393, 852, 'dik'], ['küçük telefon', 320, 568, 'dik'], ['iPhone yatay', 852, 393, 'yatay'], ['adres çubuklu yatay', 844, 330, 'yatay'],
];

describe('harita biçimli başlangıç ekranı (SORULAR 223)', () => {
  it.each(EKRAN)('%s: düzen sığar, resim ekranı kaplar', (_ad, w, h, duzen) => {
    const y = haritaYerlesim(w, h), [en, boy] = resimBoyu(w, h);
    expect(y.ad).toBe(duzen);
    expect(y.duzen.en * y.u).toBeLessThanOrEqual(w + 0.01); expect(y.duzen.boy * y.u).toBeLessThanOrEqual(h + 0.01);
    expect(en).toBeGreaterThanOrEqual(w - 0.01); expect(boy).toBeGreaterThanOrEqual(h - 0.01);
    // Resim düğmelerden çok büyürse şehirler düğmelerinden ayrılır
    expect(en / y.duzen.resimEn / y.u).toBeLessThan(1.15);
  });

  it('her düzenin resmi var; düğme kendi şehrinin altında, alanın içinde', () => {
    for (const [ad, d] of Object.entries(BAS_HARITA.duzen) as [keyof typeof BAS_HARITA.duzen, Duzen][]) {
      expect(RESIM).toContain(`../public/harita/${d.resim}`);
      for (const id of Object.keys(d.dugme) as HaritaDugme[]) {
        const [x, y] = d.dugme[id], [sx, sy] = d.sehir[id];
        expect(x).toBe(sx); expect(y).toBeGreaterThan(sy);
        expect(x).toBeGreaterThan(40); expect(x).toBeLessThan(d.en - 40); expect(y).toBeLessThan(d.boy - 60);
        expect(dugmeYeri(ad, id)).toContain(`--sy:${sy - y}`);
      }
    }
  });
});
