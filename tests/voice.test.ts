import { describe, expect, it } from 'vitest';
import { cumleler, dosyaIzi, konusmaIzi } from '../src/audio/konusmaKimlik';
import { kayitliSesler, Speech } from '../src/audio/speech';

const kayit = (...metinler: string[]) => new Map(metinler.map((m) => [konusmaIzi(Speech.clean(m)), `url:${m}`]));

describe('kayıtlı konuşmalar (seslendirme)', () => {
  it('iz sabit ve dosya adından okunur', () => {
    const iz = konusmaIzi('Bank');
    expect(iz).toMatch(/^[0-9a-z]{6}$/);
    expect(konusmaIzi('Bank')).toBe(iz);
    expect(konusmaIzi('Bank.')).not.toBe(iz);
    expect(dosyaIzi(`suslar.SUSLAR.bank.ad_${iz}.mp3`)).toBe(iz);
    expect(dosyaIzi('kayit.mp3')).toBeNull();
  });

  it('bütün metin kayıtlıysa o çalar; değilse art arda kayıtlı parçalar', () => {
    const ipucu = 'Döndürmek için dokun. Taşımak için sürükle.';
    const m = kayit('Bank.', ipucu, 'Yeni görev:', 'Bir park kur');
    expect(kayitliSesler(Speech.clean(ipucu), m)).toEqual([`url:${ipucu}`]);
    expect(kayitliSesler(Speech.clean(`Bank. ${ipucu}`), m)).toEqual(['url:Bank.', `url:${ipucu}`]);
    expect(kayitliSesler(Speech.clean('Yeni görev: Bir park kur'), m)).toEqual(['url:Yeni görev:', 'url:Bir park kur']);
    // Kayıt noktasız ad ("İlkokul"), oyun noktayla birleştirir ("İlkokul. ...") (2026-12-15)
    const m2 = kayit('İlkokul', ipucu);
    expect(kayitliSesler(Speech.clean(`İlkokul. ${ipucu}`), m2)).toEqual(['url:İlkokul', `url:${ipucu}`]);
    // Bir parça eksikse hiç çalmaz (yarısı kayıt yarısı tarayıcı sesi karışmasın)
    expect(kayitliSesler(Speech.clean('Bank. Başka bir cümle.'), m)).toBeNull();
    expect(cumleler('A b. C d! E f')).toEqual(['A b.', 'C d!', 'E f']);
  });
});

describe('emojiyle ayrılmış cümleler (çiçek olayı)', () => {
  it('başladı + yardım cümlesi ayrı kayıtlardan okunur', async () => {
    const { konusmaIzi } = await import('../src/audio/konusmaKimlik');
    const { OLAYLAR } = await import('../src/data/olaylar');
    const d = OLAYLAR.cicekSula;
    const m = new Map([[konusmaIzi(Speech.clean(d.basladi)), 'a.mp3'], [konusmaIzi(Speech.clean(d.yardimYok)), 'b.mp3']]);
    const metin = `${d.basladi} ${d.yardimYok}`;
    expect(kayitliSesler(Speech.clean(metin), m)).toBeNull();
    expect(kayitliSesler(Speech.cleanCumle(metin), m)).toEqual(['a.mp3', 'b.mp3']);
  });
});
