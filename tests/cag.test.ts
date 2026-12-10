import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { CAG_SECIM } from '../src/data/binalar';
import { cagaGore, hizmetAd, hizmetVar } from '../src/data/hizmetler';
import { buildDemoCity } from '../src/sim/demo';

/** Çağ seçimi (Not 2, 40), 1. adım: yalnızca görüntü; çağ kayda girer. */
describe('çağ', () => {
  it('varsayılan günümüz; kayıtta yer tutmaz', () => {
    const w = new World(3, 64, { flat: true });
    expect(w.cag).toBe('gunumuz');
    expect(w.toSave().cag).toBeUndefined();
    expect(World.fromSave(w.toSave()).cag).toBe('gunumuz'); // eski kayıtlar günümüz açılır
  });

  it('1900 şehri kayıttan 1900 olarak açılır', () => {
    const w = new World(3, 64, { flat: true });
    w.cag = '1900';
    expect(World.fromSave(w.toSave()).cag).toBe('1900');
  });

  it('seçilebilen çağlar: 1900 ve günümüz', () => {
    expect(CAG_SECIM).toEqual(['1900', 'gunumuz']);
  });

  // 2. adım: hizmetler çağa göre
  it('1900de güneş paneli yok, buhar santrali var; günümüzde tersi', () => {
    expect(hizmetVar('gunes', '1900')).toBe(false);
    expect(hizmetVar('santral', '1900')).toBe(true);
    expect(hizmetVar('santral', 'gunumuz')).toBe(false);
    expect(hizmetAd('ruzgar', '1900')).toBe('Yel değirmeni');
    expect(hizmetAd('ruzgar', 'gunumuz')).toBe('Rüzgâr gülü');
    expect(cagaGore('Bir rüzgâr gülü kur', '1900')).toBe('Bir yel değirmeni kur');
  });

  it('çağda olmayan hizmet kurulmaz', () => {
    const w = new World(3, 64, { flat: true });
    w.cag = '1900';
    expect(w.canService(20, 20, 'gunes')).toBe(false);
    w.cag = 'gunumuz';
    expect(w.canService(20, 20, 'gunes')).toBe(true);
  });

  it('1900 deneme şehrinde santral var, güneş paneli yok', () => {
    const w = buildDemoCity('1900');
    const s = new Set([...w.buildings.values()].map((b) => b.service));
    expect(s.has('santral')).toBe(true);
    expect(s.has('gunes')).toBe(false);
  });
});
