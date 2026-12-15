import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { EKONOMI } from '../src/data/ekonomi';

describe('serbest şehirden bütçeli oyuna geçiş (Not 78)', () => {
  it('başlangıç parası verir, kilitleri bugünkü nüfusa göre açar, bir kez olur', () => {
    const w = new World(1, 32, { flat: true });
    expect(w.mode).toBe('serbest');
    w.money = 5;
    w.population = 900;
    expect(w.butceliyeGec()).toBe(true);
    expect(w.mode).toBe('simulasyon');
    expect(w.money).toBe(EKONOMI.baslangic);
    expect(w.rekor).toBe(900);
    expect(w.isUnlocked('hizmet', 'universite')).toBe(true); // 800'de açılır
    expect(w.isUnlocked('hizmet', 'havalimani')).toBe(false); // 1000'de
    expect(w.butceliyeGec()).toBe(false);
    expect(World.fromSave(w.toSave()).mode).toBe('simulasyon');
  });
});
