import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { ERISIM_SUS, erisimAlani, erisimDetay, erisimOrani, evEksik, evlerOf, hesaplaRefah } from '../src/sim/refah';
import { ERISIM_METIN, REFAH_PARCA } from '../src/data/refah';

const row = (i0: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i0 + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}

describe('herkes için şehir (Not 95)', () => {
  it('kısmi puan: her öğe üçte bir; tam yalnızca üçü de yakınsa', () => {
    const w = town();
    expect(erisimDetay(w)).toMatchObject({ tam: 0, kismi: 0 });
    w.placeDecor([[20, 28]], 'bank');
    const d = erisimDetay(w);
    expect(d.tam).toBe(0);
    // bank 3 kare çevresindeki 7 eve (17..23) üçte bir
    expect(d.kismi).toBeCloseTo(7 / 3 / 30);
    expect(erisimOrani(w)).toBe(0);
  });

  it('gösterilecek ev eksik evlerin ortasında; eksikleri yazılı', () => {
    const w = town();
    const h = erisimDetay(w).hedef!;
    expect(h.eksik).toEqual(['bank', 'golge', 'gecit']);
    expect(h.j).toBe(29);
    expect(h.i).toBeGreaterThan(14 + ERISIM_METIN.pencere - 1);
    expect(h.i).toBeLessThan(43 - ERISIM_METIN.pencere + 1);
    // banklı bölgedeki ev eksiği az olduğu için öne geçmez ama eksiği yalnızca geriye kalanlar
    w.placeDecor([[h.i, 28]], 'bank');
    const h2 = erisimDetay(w).hedef!;
    expect(h2.eksik.length).toBeGreaterThan(0);
  });

  it('refahta ♿ parçası; toplam en çok 100', () => {
    const w = town();
    w.placeDecor([[20, 28]], 'bank');
    const r = hesaplaRefah(w);
    const p = r.parcalar.find((x) => x.id === 'erisim')!;
    expect(p.enCok).toBe(REFAH_PARCA.erisim.enCok);
    expect(p.puan).toBe(Math.round(r.erisimKismi * p.enCok));
    expect(r.erisimHedef).not.toBeNull();
  });

  it('Not 113: boyanan karelere konunca ev gerçekten tamamlanır', () => {
    const w = town();
    const h = erisimDetay(w).hedef!;
    expect(h.konur).toEqual(h.eksik);
    for (const sus of ['bank', 'golge', 'gecit'] as const) {
      const a = erisimAlani(w, h.i, h.j, evEksik(w, h.i, h.j)).find((x) => x.oge === sus)!;
      expect(w.placeDecor([[a.kare % w.size, Math.floor(a.kare / w.size)]], ERISIM_SUS[sus]), sus).toBe(1);
      expect(evEksik(w, h.i, h.j)).not.toContain(sus);
    }
    expect(erisimAlani(w, h.i, h.j, evEksik(w, h.i, h.j))).toEqual([]);
  });

  it('Not 113: deneme şehrinde gösterilen evin eksiklerine boş yer var', () => {
    const h = erisimDetay(buildDemoCity()).hedef!;
    expect(h.konur).toEqual(h.eksik);
  });

  it('Not 113: tek tek ev sorgusu toplu sayımla aynı', () => {
    const w = buildDemoCity(), evler = evlerOf(w);
    const kismi = evler.reduce((t, h) => t + (3 - evEksik(w, h.i, h.j).length) / 3, 0) / evler.length;
    expect(erisimDetay(w).kismi).toBeCloseTo(kismi, 6);
  });
});
