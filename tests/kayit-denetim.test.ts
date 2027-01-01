import { beforeEach, describe, expect, it, vi } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { kayitOnar } from '../src/sim/kayitDenetim';
import { buildDemoCity } from '../src/sim/demo';
import type { SaveData } from '../src/sim/save';
import { DOSYA_SINIR, dosyaOku, dosyaProva } from '../src/ui/dosya';
import { kayitVar, otoAyir, readMeta, writeSave } from '../src/ui/storage';

const kopya = (d: unknown) => JSON.parse(JSON.stringify(d)) as SaveData;
function sehir(): World {
  const w = new World(9, 64, { flat: true });
  w.butceliyeGec();
  w.placeRoads(Array.from({ length: 20 }, (_, k) => [10 + k, 30] as [number, number]), 2);
  w.zoneTiles(Array.from({ length: 8 }, (_, k) => [12 + k, 29] as [number, number]), Zone.Residential);
  w.placeService(22, 29, 'park');
  for (let k = 0; k < 600; k++) w.step();
  return w;
}

describe('kayıt denetimi (SORULAR 322)', () => {
  it('sağlam kayda dokunmaz (deneme şehri)', () => {
    const d = kopya(buildDemoCity().toSave());
    expect(kayitOnar(d)).toEqual(d);
  });
  it('tek bozuk sayı şehri kaybettirmez, oyun çalışır', () => {
    const d = kopya(sehir().toSave()) as unknown as Record<string, unknown>;
    expect((d.buildings as unknown[]).length).toBeGreaterThan(1);
    for (const ad of ['tick', 'money', 'tax', 'rekor', 'cagGun', 'gorev', 'rng', 'nextId']) for (const v of [null, 'x', -5.5, 7.5, {}]) {
      const w = World.fromSave({ ...d, [ad]: v } as unknown as SaveData);
      for (let k = 0; k < 160; k++) w.step();
      expect(Number.isFinite(w.tick) && Number.isFinite(w.money), `${ad} ${String(v)}`).toBe(true);
      expect(w.buildings.size).toBeGreaterThan(1);
    }
  });
  it('okunamayan bina atlanır, ötekiler kalır', () => {
    const d = kopya(sehir().toSave()), n = d.buildings.length;
    d.buildings.push(null as never, [99, 500, 3, 0, 1, 0, 0, 0], [98, 3, 3, 0, 1, 0, 0, 0, 1, 1, 'yok-boyle-bina'], [97, 3, 3, 9, 1, 0, 0, 0]);
    expect(World.fromSave(d).buildings.size).toBe(n);
  });
  it('temel katmanı bozuk ya da boyu aşırı kayıt reddedilir', () => {
    const d = kopya(sehir().toSave()) as unknown as Record<string, unknown>;
    for (const bozuk of [{ roads: null }, { tiles: 'AAAA' }, { heights: '' }, { buildings: 5 }, { size: 100000 }, { size: 64.5 }, { size: 32 }, { v: null }])
      expect(() => World.fromSave({ ...d, ...bozuk } as unknown as SaveData), JSON.stringify(bozuk)).toThrow();
  });
  it('dosya: çok büyük metin okunmaz, çalışmayan şehir provada yakalanır', () => {
    expect(dosyaOku(' '.repeat(DOSYA_SINIR + 1))).toEqual({ hata: 'bozuk' });
    const d = kopya(sehir().toSave()), once = JSON.stringify(d);
    expect(() => dosyaProva(d)).not.toThrow();
    expect(JSON.stringify(d)).toBe(once);
    expect(() => dosyaProva({ ...d, gul: [1, 1, 5, 5, 0] } as unknown as SaveData)).toThrow();
  });
});

describe('açılamayan kayıt', () => {
  beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }); });
  it('okunamayan veri de kayıt sayılır ve kenara konur', () => {
    writeSave('oto', { tick: 1 } as never, { map: 'vadi', seed: 1, population: 9, savedAt: 1 });
    localStorage.setItem('minik-sehir:data:oto', '{yarım');
    expect(kayitVar('oto')).toBe(true);
    expect(otoAyir()).toBe(true);
    expect(kayitVar('oto')).toBe(false);
    expect(localStorage.getItem('minik-sehir:data:ayrilan')).toBe('{yarım');
    expect(readMeta('ayrilan')?.seed).toBe(1);
  });
});
