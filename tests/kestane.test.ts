import { describe, expect, it } from 'vitest';
import { KESTANE, susVar } from '../src/data/suslar';
import { DecorView } from '../src/render/decorView';
import { DUMAN, dumanYeri, kestaneci, kestaneler, kestaneMusteri, kestaneTezgahi, misirlar } from '../src/render/kestane';
import { ucgen } from '../src/render/lod';
import { World } from '../src/sim/world';

function yer(w: World): [number, number] {
  for (let j = 10; j < 54; j++) for (let i = 10; i < 54; i++) if (w.canDecor(i, j, 'bank') && w.canDecor(i + 1, j, 'bank')) return [i, j];
  throw new Error('yer yok');
}

describe('kestaneci (SORULAR 245)', () => {
  it('yalnızca İstanbul haritasında; patikada, taşırken, kayıtta ve Yık ile çalışır', () => {
    const w = new World(42, 64, { map: 'istanbul' }), [i, j] = yer(w);
    w.placePaths([[i, j], [i + 1, j]]);
    expect(w.placeDecor([[i, j]], 'kestane')).toBe(1);
    expect(w.moveAt(i, j, i + 1, j)).toBeTruthy();
    expect(World.fromSave(w.toSave()).decorAt(i + 1, j)).toBe('kestane');
    w.bulldozeTop([[i + 1, j]]);
    expect(w.decorAt(i + 1, j)).toBeNull();
    expect(w.paths[w.idx(i + 1, j)]).toBeTruthy();
    expect(new World(42, 64, { flat: true }).canDecor(20, 20, 'kestane')).toBe(false);
    expect([susVar('kestane', 'istanbul'), susVar('kestane', 'vadi')]).toEqual([true, false]);
  });

  it('kışın kestane, yazın mısır; gece geç saatte ve yağmurda yalnızca tezgâh', () => {
    const w = new World(42, 64, { map: 'istanbul' }), v = new DecorView(w);
    w.placeDecor([yer(w)], 'kestane');
    const m = (v as unknown as { meshes: Map<string, { visible: boolean }> }).meshes, gor = (...l: string[]) => l.map((x) => m.get(x)!.visible);
    const ay = (a: number) => { w.tick = (a * 24 + 5) * 150; expect(w.ay).toBe(a); };
    ay(9); v.update(0, 10, 12);
    expect(gor('kestaneTezgah', 'kestaneler', 'misirlar', 'kestaneci', 'koz')).toEqual([true, true, false, true, true]);
    ay(4); v.update(0, 10, 12);
    expect(gor('kestaneler', 'misirlar')).toEqual([false, true]);
    v.update(1, 10, KESTANE.son + 1);
    expect(gor('kestaneTezgah', 'misirlar', 'kestaneci', 'koz', 'kozIsik', 'duman')).toEqual([true, false, false, false, false, false]);
    v.update(0, 10, 12, 0, 1);
    expect(gor('kestaneTezgah', 'kestaneMusteri')).toEqual([true, false]);
  });

  it('duman hep mangalın üstünde, uçlarda kaybolur; modeller hafif', () => {
    for (let t = 0; t < 10; t += 0.13) for (let n = 0; n < DUMAN.adet; n++) {
      const p = dumanYeri(t, n, 0.3);
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(DUMAN.boy);
      expect(Math.abs(p.x)).toBeLessThan(DUMAN.kayma + 0.02); expect(p.s).toBeGreaterThanOrEqual(0);
    }
    expect(ucgen(kestaneTezgahi()) + Math.max(ucgen(kestaneler()), ucgen(misirlar()))).toBeLessThanOrEqual(1700);
    expect(ucgen(kestaneci()) + ucgen(kestaneMusteri())).toBeLessThanOrEqual(900);
  });
});
