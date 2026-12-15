import { beforeEach, describe, expect, it } from 'vitest';
import { readMeta, readSave, writeSave, ayniSehir } from '../src/ui/storage';
import type { SaveData, SaveMeta } from '../src/sim/save';

/** Bellekte localStorage (test ortamında tarayıcı yok). */
function sahteDepo() {
  const m = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => { m.set(k, v); },
    removeItem: (k: string) => { m.delete(k); },
    clear: () => m.clear(),
    key: () => null,
    length: 0,
  } as Storage;
}

const meta = (map: SaveMeta['map'], seed: number, population: number): SaveMeta => ({ map, seed, population, savedAt: 1 });
const veri = (seed: number, tick: number) => ({ seed, tick } as unknown as SaveData);

describe('otomatik kayıt yedeği', () => {
  beforeEach(sahteDepo);

  it('aynı şehir otomatik kayda yazılınca yedek alınmaz', () => {
    writeSave('oto', veri(7, 1), meta('istanbul', 7, 100));
    writeSave('oto', veri(7, 2), meta('istanbul', 7, 120));
    expect(readMeta('onceki')).toBeNull();
    expect((readSave('oto') as unknown as { tick: number }).tick).toBe(2);
  });

  it('başka bir şehir yazılırsa eski şehir önceki yuvasına taşınır', () => {
    writeSave('oto', veri(7, 500), meta('istanbul', 7, 596));
    writeSave('oto', veri(3, 1), meta('vadi', 3, 0));
    expect(readMeta('onceki')?.map).toBe('istanbul');
    expect(readMeta('onceki')?.population).toBe(596);
    expect((readSave('onceki') as unknown as { tick: number }).tick).toBe(500);
    expect(readMeta('oto')?.map).toBe('vadi');
  });

  it('elle yuvaya kaydetmek yedeği değiştirmez', () => {
    writeSave('oto', veri(7, 500), meta('istanbul', 7, 596));
    writeSave('1', veri(3, 1), meta('vadi', 3, 0));
    expect(readMeta('onceki')).toBeNull();
  });

  it('aynı şehir: harita türü ve tohum', () => {
    expect(ayniSehir({ map: 'vadi', seed: 1 }, { map: 'vadi', seed: 1 })).toBe(true);
    expect(ayniSehir({ map: 'vadi', seed: 1 }, { map: 'ada', seed: 1 })).toBe(false);
  });
});
