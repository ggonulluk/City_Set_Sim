import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { AKADEMI, AKADEMI_METIN } from '../src/data/akademi';
import { dersAdimBitti, type DersDurum } from '../src/ui/ders';
import { KAVSAK_PARCA } from '../src/sim/kavsakParca';

describe('Ulaşım Akademisi dersi (Not 94)', () => {
  it('ders kısa, okunan cümlelerde sayı yok, son adım şehirde denenir', () => {
    const d = AKADEMI.trafik;
    expect(d.adimlar.length).toBeLessThanOrEqual(10);
    expect(d.adimlar[d.adimlar.length - 1].tur).toBe('dene');
    expect(d.adimlar.filter((a) => a.tur === 'dene').length).toBe(1);
    for (const s of [...d.adimlar.map((a) => a.metin), d.bitti, AKADEMI_METIN.kavsakYok, AKADEMI_METIN.gunluk]) expect(s).not.toMatch(/\d/);
  });

  it('dene adımı yeni düzenli kavşak gelince biter, anlatım adımı kendiliğinden bitmez', () => {
    let n = 2;
    const durum: DersDurum = { duzenli: () => n, kavsakVar: () => true };
    const dene = AKADEMI.trafik.adimlar.find((a) => a.tur === 'dene')!;
    const anlat = AKADEMI.trafik.adimlar[0];
    expect(dersAdimBitti(dene, durum, { duzenli: 2 })).toBe(false);
    n = 3;
    expect(dersAdimBitti(dene, durum, { duzenli: 2 })).toBe(true);
    expect(dersAdimBitti(anlat, durum, { duzenli: 0 })).toBe(false);
  });

  it('ders bitince hazır kavşaklar açılır, kayda geçer, ikinci kez sayılmaz', () => {
    const w = new World(1, 48, { flat: true });
    w.placeRoads([[10, 24], [11, 24]], RoadType.Sokak);
    expect(w.placeKavsakParca(KAVSAK_PARCA.Elmas, 24, 24, 0, RoadType.Cadde)).toBe(0);
    expect(w.refused).toBe('akademi');
    expect(w.akademiBitir('trafik')).toBe(true);
    expect(w.akademiBitir('trafik')).toBe(false);
    expect(w.placeKavsakParca(KAVSAK_PARCA.Elmas, 24, 24, 0, RoadType.Cadde)).toBeGreaterThan(0);
    const w2 = World.fromSave(w.toSave());
    expect(w2.akademi.has('trafik')).toBe(true);
  });
});
