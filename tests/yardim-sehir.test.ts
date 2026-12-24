import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';

const tekrar = (w: World) => World.fromSave(JSON.parse(JSON.stringify(w.toSave())));

describe('yardım düzeyi şehre ait (SORULAR 200)', () => {
  it('kaydedilip açılınca düzey ve ona bağlı kurallar gelir', () => {
    for (const y of ['sim', 'arcade'] as const) {
      const w = new World(3, 32); w.yardimSec(y);
      const r = tekrar(w);
      expect([r.yardim, r.zincirZor, r.missions.zor]).toEqual([y, y === 'sim', y === 'sim']);
    }
  });

  it('eski kayıtta alan yoktur: düzey boş kalır, kural kendiliğinden zorlaşmaz', () => {
    const d = new World(3, 32).toSave();
    expect('yardim' in d).toBe(false);
    const r = World.fromSave(d);
    expect([r.yardim, r.zincirZor]).toEqual([null, false]);
    expect(World.fromSave({ ...d, yardim: 'bozuk' as never }).yardim).toBeNull();
  });

  it('geri al yardım düzeyini değiştirmez', () => {
    const w = new World(3, 32), g = new GeriAl();
    w.yardimSec('arcade'); g.before(w); g.commit(w);
    w.yardimSec('sim');
    const r = g.undo(w)!;
    expect([r.yardim, r.zincirZor, r.missions.zor]).toEqual(['sim', true, true]);
  });
});
