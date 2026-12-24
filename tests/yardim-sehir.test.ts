import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { World } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { eskiYardim, loadYardim, saveYardim, saveYas } from '../src/ui/ayarlar';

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

  describe('cihazdaki ayar', () => {
    let m: Map<string, string>;
    beforeEach(() => {
      m = new Map();
      vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('yeni seçim yalnızca yeni şehirlere geçer, eski kayıtlar önceki ayarda kalır', () => {
      m.set('minik-sehir:yardim', 'arcade'); // güncellemeden önceki seçim
      expect([loadYardim(), eskiYardim()]).toEqual(['arcade', 'arcade']);
      saveYardim('sim');
      expect([loadYardim(), eskiYardim()]).toEqual(['sim', 'arcade']);
    });

    it('hiç seçilmediyse ikisi de yaştan gelir', () => {
      saveYas('buyuk');
      expect([loadYardim(), eskiYardim()]).toEqual(['sim', 'sim']);
    });
  });
});
