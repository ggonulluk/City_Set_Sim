import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';

/** Ağaçlı kare bul (yol, bina, bölge yok). */
function agacli(w: World): [number, number] {
  for (const t of w.terrain.trees) {
    const i = Math.floor(t.x), j = Math.floor(t.z);
    if (w.topLayer(i, j) === 'agac') return [i, j];
  }
  throw new Error('ağaç yok');
}

describe('Yık ağaçları da keser (Not 79)', () => {
  it('Üstteki: ağaçlı boş karede en üstte ağaç var, kesilir ve kayda geçer', () => {
    const w = new World(42, 64, { map: 'vadi' });
    const [i, j] = agacli(w);
    const plan = w.bulldozePlan([[i, j]]);
    expect(plan?.kat).toBe('agac');
    expect(w.bulldozeTop([[i, j]])).toBe(1);
    expect(w.agacVar(w.idx(i, j))).toBe(false);
    expect(w.terrain.trees.some((t) => Math.floor(t.x) === i && Math.floor(t.z) === j)).toBe(false);
    const v = World.fromSave(w.toSave());
    expect(v.agacVar(v.idx(i, j))).toBe(false);
  });

  it('Hepsi: ağaçlı kareler yıkılabilir sayılır ve kesilir', () => {
    const w = new World(42, 64, { map: 'vadi' });
    const [i, j] = agacli(w);
    expect(w.canBulldoze(i, j)).toBe(true);
    const once = w.terrain.trees.length;
    expect(w.bulldoze([[i, j]])).toBe(1);
    expect(w.terrain.trees.length).toBeLessThan(once);
  });

  it('Geri al kesilen ağacı geri getirir', () => {
    const w = new World(42, 64, { map: 'vadi' });
    const [i, j] = agacli(w);
    const g = new GeriAl();
    g.before(w);
    w.bulldozeTop([[i, j]]);
    g.commit(w);
    const v = g.undo(w)!;
    expect(v.agacVar(v.idx(i, j))).toBe(true);
  });
});
