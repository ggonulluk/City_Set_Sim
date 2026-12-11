import { describe, expect, it } from 'vitest';
import { TICKS_PER_SECOND, World } from '../src/sim/world';
import { CAG_GECIS, CAG_SECIM } from '../src/data/binalar';
import { GUN } from '../src/data/zaman';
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

  it('seçilebilen çağlar: 1900, 1950 ve günümüz', () => {
    expect(CAG_SECIM).toEqual(['1900', '1950', 'gunumuz']);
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

  // 3. adım: çağ atlama
  it('Arcade: nüfus yetince 1900den 1950ye, sonra günümüze geçilir; binalar eski kalır, kayıtta korunur', () => {
    const w = buildDemoCity('1900');
    expect(w.cagHazir(false)).toBe(w.population >= CAG_GECIS.esik['1900'].arcadeNufus);
    expect(w.cagHazir(false)).toBe(true);
    const n = w.buildings.size;
    expect(w.cagIlerle()).toBe(true);
    expect(w.cag).toBe('1950');
    expect(w.eskiBina).toBe(n);
    const l = World.fromSave(w.toSave());
    expect(l.cag).toBe('1950');
    expect(l.eskiBina).toBe(n);
    // Sonraki eşik daha yüksek
    expect(w.cagHazir(false)).toBe(w.population >= CAG_GECIS.esik['1950'].arcadeNufus);
    expect(w.cagIlerle()).toBe(true);
    expect(w.cag).toBe('gunumuz');
    expect(w.cagIlerle()).toBe(false); // günümüzden sonrası henüz yok
  });

  it('eski binalar saat saat yenilenir; bir günde neredeyse hepsi', () => {
    const w = buildDemoCity('1900');
    w.cagIlerle();
    const n = w.eskiBina;
    w.renewEra();
    expect(w.eskiBina).toBeLessThan(n);
    expect(w.eskiBina).toBeGreaterThan(n * 0.8); // kademeli: bir saatte en çok onda biri
    for (let h = 0; h < 24; h++) w.renewEra();
    expect(w.eskiBina).toBeLessThan(n * 0.1); // bir günde onda birinden azı kalır
    for (let h = 0; h < 48; h++) w.renewEra();
    expect(w.eskiBina).toBe(0);
  });

  it('Sim: nüfus ve gün şartı tutunca kendiliğinden geçer', () => {
    const w = buildDemoCity('1900');
    w.zincirZor = true;
    expect(w.cagHazir(true)).toBe(w.population >= CAG_GECIS.esik['1900'].simNufus && w.day >= CAG_GECIS.esik['1900'].simGun);
    w.tick = TICKS_PER_SECOND * GUN.saniye * CAG_GECIS.esik['1900'].simGun; // günler geçti
    for (let k = 0; k < TICKS_PER_SECOND; k++) w.step();
    expect(w.population).toBeGreaterThanOrEqual(CAG_GECIS.esik['1900'].simNufus);
    expect(w.cag).toBe('1950');
  });
});
