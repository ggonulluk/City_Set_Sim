import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { KOY, KOY_METIN } from '../src/data/koy';
import { HIZMET_RED } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(4, 30, 50), 2);
  return w;
}

describe('köy ve tarım (Not 114)', () => {
  it('tarım yapısı köy olmadan kurulamaz, nedeni kayda uygun cümle', () => {
    const w = town();
    expect(w.koyVar()).toBe(false);
    expect(w.serviceWhy(10, 31, 'tarla')).toBe('koy');
    expect(w.placeService(10, 31, 'tarla')).toBe(false);
    expect(HIZMET_RED.koy).toBe(KOY_METIN.red);
    expect(KOY_METIN.red).not.toMatch(/\d/);
    // Fırın, market ve öteki hizmetler eskisi gibi her yere kurulur
    expect(w.placeService(20, 31, 'firin')).toBe(true);
  });

  it('kırsal bölgenin yanına kurulur; şehir bölgesi köy sayılmaz', () => {
    const w = town();
    w.zoneTiles(row(10, 34, 4), Zone.Residential, 0);
    expect(w.serviceWhy(10, 31, 'tarla')).toBe('koy');
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 2);
    expect(w.koyVar()).toBe(true);
    expect(w.placeService(30, 31, 'tarla')).toBe(true);
    expect(w.placeService(34, 31, 'ciftlik')).toBe(true);
    // Köyden uzak: yine olmaz
    expect(w.serviceWhy(10, 31, 'bahce')).toBe('koy');
  });

  it('kırsal bölgenin üstüne kurulan tarla köyde kalır (bölge silinse de)', () => {
    const w = town();
    w.zoneTiles([[20, 31], [21, 31], [20, 32], [21, 32]], Zone.Residential, 2);
    expect(w.placeService(20, 31, 'tarla')).toBe(true);
    const b = w.buildingAt(20, 31)!;
    expect(w.koyKaresi(w.idx(20, 31))).toBe(false);
    expect(w.koyde(b)).toBe(true);
  });

  it('köyün dışında kalan eski tarla yarı ürün verir', () => {
    const w = town();
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 2);
    expect(w.placeService(30, 31, 'tarla')).toBe(true);
    const b = w.buildingAt(30, 31)!;
    const tam = w.fieldYield(b);
    // Köy silinir (eski kayıtta şehrin ortasındaki tarla gibi)
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 0);
    expect(w.koyde(b)).toBe(false);
    expect(w.fieldYield(b)).toBeCloseTo(tam * KOY.disVerim);
  });

  it('köy önerisi: köy varsa köyün içi, yoksa şehrin ortasından uzak boş yol başı', () => {
    const w = town();
    w.zoneTiles(row(4, 29, 6), Zone.Residential);
    for (let k = 0; k < 200; k++) w.step();
    const yok = w.koyYeri();
    expect(yok).toBeDefined();
    expect(w.isRoad(...yok!)).toBe(true);
    w.zoneTiles(row(40, 32, 3), Zone.Residential, 2);
    const yer = w.koyYeri()!;
    expect(w.koyKaresi(w.idx(...yer))).toBe(true);
  });
});
