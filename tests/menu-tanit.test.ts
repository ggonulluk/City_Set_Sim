import { describe, expect, it } from 'vitest';
import { tanitCikar } from '../src/ui/menuTanit';
import { MENU_TANIT } from '../src/data/menuTanit';
import { GRUPLAR } from '../src/data/menu';

describe('menü ilk açılış cümlesi', () => {
  const d = (goruldu: string[] = [], kapali = false) => ({ goruldu, kapali });

  it('her menüde bir kez çıkar', () => {
    expect(tanitCikar(d(), 'ulasim', false)).toBe(true);
    expect(tanitCikar(d(['ulasim']), 'ulasim', false)).toBe(false);
    expect(tanitCikar(d(['ulasim']), 'hizmet', false)).toBe(true);
  });

  it('Gez’de, ilk adımlar sürerken ve kapatılınca çıkmaz', () => {
    expect(tanitCikar(d(), 'gez', false)).toBe(false);
    expect(tanitCikar(d(), 'ulasim', true)).toBe(false);
    expect(tanitCikar(d([], true), 'ulasim', false)).toBe(false);
  });

  it('Gez dışındaki her menünün cümlesi var, yön söylemez', () => {
    for (const g of GRUPLAR) if (g.id !== 'gez') {
      expect(MENU_TANIT[g.id]).toContain(g.ad);
      expect(MENU_TANIT[g.id]).not.toMatch(/\b(sol|sağ|üst|alt|yukarı|aşağı)/i);
    }
  });
});
