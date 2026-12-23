import { describe, expect, it } from 'vitest';
import { BINA_RENK } from '../src/data/binaKart';
import { binaBilgi } from '../src/sim/binaBilgi';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

describe('bina boyama (Not 18)', () => {
  const w = buildDemoCity();
  const ev = [...w.buildings.values()].find((b) => b.zone === 1 && b.level === 1)!;
  const hizmet = [...w.buildings.values()].find((b) => b.service)!;

  it('ev boyanır, kayıtta kalır, kendi rengine döner; hizmet binası ve olmayan renk boyanmaz', () => {
    const v = w.version.buildings;
    expect(w.boyaBina(ev.i, ev.j, 5)).toBe(true);
    expect(w.version.buildings).toBe(v + 1);
    expect(w.boyaBina(ev.i, ev.j, 5)).toBe(false);
    expect(binaBilgi(w, ev)!.renk).toBe(5);
    expect(w.boyaBina(hizmet.i, hizmet.j, 1)).toBe(false);
    expect(w.boyaBina(ev.i, ev.j, BINA_RENK.length + 1)).toBe(false);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.buildingAt(ev.i, ev.j)!.renk).toBe(5);
    expect(y.buildingAt(ev.i, ev.j)!.kutlandi).toBeUndefined();
    expect(y.boyaBina(ev.i, ev.j, 0)).toBe(true);
    expect(World.fromSave(JSON.parse(JSON.stringify(y.toSave()))).buildingAt(ev.i, ev.j)!.renk).toBeUndefined();
  });

  it('boyama bütçeyi, refahı ve nüfusu değiştirmez; geri al eski rengi getirir', () => {
    const a = JSON.stringify([w.money, w.population, w.refah.deger, w.budgetPerDay()]), g = new GeriAl();
    g.before(w); w.boyaBina(ev.i, ev.j, 1); g.commit(w);
    expect(JSON.stringify([w.money, w.population, w.refah.deger, w.budgetPerDay()])).toBe(a);
    expect(g.undo(w)!.buildingAt(ev.i, ev.j)!.renk).toBe(5);
  });
});
