import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { HIZMETLER, YAZ, plajSaati, YAZ_METIN, hizmetVar } from '../src/data/hizmetler';
import { HIZMET_GRUPLARI } from '../src/data/menu';
import { yeniRozetler } from '../src/sim/rozetler';
import { GUN } from '../src/data/zaman';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 20), Zone.Residential);
  for (let k = 0; k < 20; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}

describe('spor alanları (Not 84)', () => {
  it('menüde 🏅 Spor grubu; basketbol ve havuz 1900de yok, tenis her çağda', () => {
    const g = HIZMET_GRUPLARI.find((x) => x.ad.includes('Spor'))!;
    expect(g.idler).toEqual(['basketbol', 'tenis', 'havuz', 'stadyum']);
    expect(hizmetVar('basketbol', '1900')).toBe(false);
    expect(hizmetVar('havuz', '1900')).toBe(false);
    expect(hizmetVar('tenis', '1900')).toBe(true);
    expect(HIZMETLER.tenis.uzun).toBe(2);
  });

  it('yola bitişik kurulur; tenis kortu 2 × 1 ya da 1 × 2', () => {
    const w = town();
    expect(w.placeService(10, 31, 'basketbol')).toBe(true);
    expect(w.placeService(12, 31, 'tenis')).toBe(true);
    const t = w.buildingAt(12, 31)!;
    expect([t.w, t.d]).toEqual([2, 1]);
    expect(w.placeService(20, 31, 'tenis', 1)).toBe(true);
    expect([w.buildingAt(20, 31)!.w, w.buildingAt(20, 31)!.d]).toEqual([1, 2]);
    expect(w.placeService(24, 31, 'havuz')).toBe(true);
    for (const [i, j] of [[10, 31], [12, 31], [20, 31], [24, 31]]) expect(w.serviceConnected(w.buildingAt(i, j)!)).toBe(true);
  });

  it('patika ağı yeter (yol istemez)', () => {
    const w = town();
    expect(w.placePaths([[10, 32], [10, 33], [10, 34]])).toBeGreaterThan(0);
    expect(w.placeService(11, 34, 'basketbol')).toBe(true);
    expect(w.serviceConnected(w.buildingAt(11, 34)!)).toBe(true);
  });

  it('açık havuz yazın tam, kışın az mutluluk; açılınca ve kapanınca haber', () => {
    const w = town();
    w.placeService(24, 31, 'havuz');
    const at = () => w.coverageMap('mutluluk')[w.idx(25, 29)];
    const gun = GUN.saniye * 10;
    const ayaGit = (ay: number) => { while (w.ay !== ay) for (let k = 0; k < gun / 24; k++) w.step(); };
    ayaGit(YAZ.aylar[1]);
    const yaz = at();
    expect(yaz).toBeGreaterThan(0.5);
    w.events.news.length = 0;
    ayaGit((YAZ.aylar[YAZ.aylar.length - 1] + 1) % 12);
    for (let k = 0; k < gun / 24; k++) w.step(); // saat başı haberi
    expect(at()).toBeLessThan(yaz * 0.5);
    expect(w.events.news.map((h) => h.text)).toContain(YAZ_METIN.kapandi);
  }, 30000);

  it('plajda yalnızca sıcak aylarda, gündüz ve yağmursuzken yüzülür (SORULAR 162)', () => {
    for (let ay = 0; ay < 12; ay++) expect(plajSaati(ay, 13), String(ay)).toBe(YAZ.aylar.includes(ay));
    expect(plajSaati(4, 22)).toBe(false);
    expect(plajSaati(4, 13, 1)).toBe(false);
  });

  it('üçü de kurulunca 🏅 Sporcu Şehir rozeti', () => {
    const w = town();
    w.placeService(10, 31, 'basketbol');
    w.placeService(12, 31, 'tenis');
    expect(yeniRozetler(w, w.rozetler)).not.toContain('sporcu');
    w.placeService(24, 31, 'havuz');
    expect(yeniRozetler(w, w.rozetler)).toContain('sporcu');
  });
});
