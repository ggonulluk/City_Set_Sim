import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const col = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);

/** Ana yol 30. satırda (harita kenarına çıkar). Yapılar yukarıda, yola 15+ kare uzakta. */
function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(0, 30, 50), 1);
  return w;
}
/** Binalar arasında dolanan patika: (21,12)'den aşağı, sağa kıvrılıp ana yola iner. */
const dolanan = (): [number, number][] => [...col(21, 12, 8), ...row(22, 19, 4), ...col(25, 20, 10)];

describe('patika ağı ana yola bağlıysa yeter (Not 72)', () => {
  it('araç çıkarmayan yapı dolanan patikayla çalışır, patika kopuksa çalışmaz', () => {
    const w = town();
    expect(w.placeService(20, 10, 'muze')).toBe(true);
    const b = w.buildingAt(20, 10)!;
    expect(w.serviceConnected(b)).toBe(false);
    const p = dolanan();
    w.placePaths(p.slice(0, -1)); // son kare eksik: ana yola değmiyor
    expect(w.serviceConnected(b)).toBe(false);
    w.placePaths(p.slice(-1));
    expect(w.serviceConnected(b)).toBe(true);
  });

  it('araç çıkaran yapı (hastane) yine yol ister', () => {
    const w = town();
    expect(w.placeService(20, 10, 'hastane')).toBe(true);
    w.placePaths(dolanan());
    expect(w.serviceConnected(w.buildingAt(20, 10)!)).toBe(false);
  });

  it('patika ana ağa değil, kopuk bir yola çıkıyorsa yetmez', () => {
    const w = town();
    w.placeRoads(row(30, 22, 4), 1); // kenara değmeyen tek parça yol
    expect(w.placeService(20, 10, 'muze')).toBe(true);
    w.placePaths([...col(21, 12, 8), ...row(22, 19, 8), ...col(30, 20, 2)]); // (30,21) kopuk yola bitişik
    expect(w.onMainRoad(w.idx(30, 22))).toBe(false);
    expect(w.serviceConnected(w.buildingAt(20, 10)!)).toBe(false);
  });
});
