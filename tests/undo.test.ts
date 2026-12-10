import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';

describe('geri al (Not 38)', () => {
  it('silinen bina geri gelir, harcanan para döner, saat ilerlemiş kalır', () => {
    const w = buildDemoCity();
    w.mode = 'simulasyon';
    w.money = 5000;
    const b = [...w.buildings.values()].find((x) => x.service === 'postane')!;
    const g = new GeriAl();
    g.before(w);
    expect(w.bulldozeTop([[b.i, b.j]])).toBeGreaterThan(0);
    g.commit(w);
    expect(w.buildingAt(b.i, b.j)).toBeUndefined();
    const spent = 5000 - w.money;
    expect(spent).toBeGreaterThan(0);
    for (let k = 0; k < 30; k++) w.step();
    const back = g.undo(w)!;
    expect(back.buildingAt(b.i, b.j)?.service).toBe('postane');
    expect(back.money).toBe(w.money + spent);
    expect(back.tick).toBe(w.tick);
    expect(g.size).toBe(0);
    expect(g.undo(back)).toBeNull();
  });

  it('vazgeçilen adım saklanmaz, sınır aşılınca en eski düşer', () => {
    const w = buildDemoCity();
    const g = new GeriAl(3);
    g.before(w); g.cancel(); g.commit(w);
    expect(g.size).toBe(0);
    for (let k = 0; k < 5; k++) { g.before(w); g.commit(w); }
    expect(g.size).toBe(3);
  });
});
