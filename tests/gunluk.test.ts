import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { gunlugeYaz, gunlukSaat, gunlukYukle, yeniGunluk } from '../src/sim/gunluk';
import { GUNLUK, GUNLUK_METIN, gunlukSelam } from '../src/data/gunluk';
import { GUN, OCAK, YIL } from '../src/data/zaman';

const an = (yil: number, nufus: number, rozet = 0, gorev = 0, hatira = 0) => ({ yil, nufus, rozet, gorev, hatira });

describe('Şehir Günlüğü (Yaşayan şehir C)', () => {
  it('selam şehrin saatine uyar (SORULAR 225)', () => {
    for (const s of [5, 7, 10.9]) expect(gunlukSelam(s)).toContain('Günaydın');
    for (const s of [11, 14, 16.9]) expect(gunlukSelam(s)).toContain('İyi günler');
    for (const s of [17, 21, 23.9, 0, 4.9]) expect(gunlukSelam(s)).toContain('İyi akşamlar');
  });

  it('ay dönünce biten ay "geçen ay" olur; nüfus başı ve sonu tutulur', () => {
    const g = yeniGunluk(1, 0, an(2025, 10));
    gunlugeYaz(g, ['🔥', 'Yangın söndü']);
    expect(gunlukSaat(g, 1, 0, OCAK, an(2025, 30))).toBe(false);
    expect(gunlukSaat(g, 2, 1, OCAK, an(2025, 50))).toBe(true);
    expect(g.gecen).toMatchObject({ ay: 0, nufusBas: 10, nufusSon: 50, satirlar: [['🔥', 'Yangın söndü']] });
    expect(g.satirlar).toEqual([]);
    expect(g.nufusBas).toBe(50);
  });

  it('bir ayda en çok saklanan kadar satır kalır (en yeniler)', () => {
    const g = yeniGunluk(1, 0, an(2025, 0));
    for (let k = 0; k < GUNLUK.saklanan + 3; k++) gunlugeYaz(g, ['•', String(k)]);
    expect(g.satirlar).toHaveLength(GUNLUK.saklanan);
    expect(g.satirlar.at(-1)![1]).toBe(String(GUNLUK.saklanan + 2));
  });

  it('Ocak gelince geçen yılın özeti çıkar, Şubat’ta kalkar', () => {
    const g = yeniGunluk(1, 0, an(2025, 100, 1, 2, 0));
    gunlukSaat(g, 11, OCAK, OCAK, an(2026, 900, 4, 7, 3));
    expect(g.yilOzeti).toMatchObject({ yil: 2025, nufus: 100, nufusSon: 900, rozetYeni: 3, gorevYeni: 5, hatiraYeni: 3 });
    gunlukSaat(g, 12, OCAK + 1, OCAK, an(2026, 950));
    expect(g.yilOzeti).toBeNull();
  });

  it('dünya: olay çözülünce ve ay dönünce günlük dolar; kayıtla geri gelir', () => {
    const w = new World(1, 24, { flat: true });
    for (let k = 0; k < 2 * TICKS_PER_HOUR; k++) w.step();
    expect(w.gunluk?.gun).toBe(1);
    w.events.gunluk.push(['🔥', 'İtfaiye yangını söndürdü!']);
    for (let k = 0; k < TICKS_PER_HOUR; k++) w.step();
    expect(w.gunluk!.satirlar).toContainEqual(['🔥', 'İtfaiye yangını söndürdü!']);
    w.tick = Math.round((24 - GUN.baslangicSaat - 0.5) * TICKS_PER_HOUR); // bir sonraki aya yarım saat
    for (let k = 0; k < TICKS_PER_HOUR; k++) w.step();
    expect(w.gunluk!.gecen?.satirlar.length).toBeGreaterThan(0);
    const geri = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(geri.gunluk).toEqual(w.gunluk);
    expect(gunlukYukle({ bozuk: 1 })).toBeNull();
    expect(YIL.gun).toBe(12);
  });

  it('okunan sözlerde sayı yok (kayda uygun)', () => {
    for (const m of [...Object.values(GUNLUK_METIN.soz), ...GUNLUK_METIN.mevsim]) expect(m).not.toMatch(/\d/);
  });
});
