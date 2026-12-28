import { describe, expect, it } from 'vitest';
import { KOMSULAR } from '../src/data/komsular';
import { CAY_BAHCESI, susVar } from '../src/data/suslar';
import { cayAmpul, cayBahcesi, cayKisi, cayYaprak } from '../src/render/cayBahcesi';
import { DecorView } from '../src/render/decorView';
import { ucgen } from '../src/render/lod';
import { World } from '../src/sim/world';
import { bandoYeri } from '../src/sim/bando';
import { duranlar } from '../src/sim/kentMeydani';
import { KORDON_NO, kordonOlur } from '../src/sim/kordon';
import { CAY_YAYA, nodePos, type WalkMap } from '../src/sim/traffic';
import { kosulTamam } from '../src/sim/komsular';

describe('çay bahçesi (SORULAR 272)', () => {
  it('her haritada kurulur; patikaya konmaz (bütün kareyi kaplar); kayıttan ve taşımadan döner', () => {
    const w = new World(42, 64, { flat: true });
    expect([susVar('cayBahcesi', 'vadi'), susVar('cayBahcesi', 'istanbul')]).toEqual([true, true]);
    w.placePaths([[20, 21]]);
    expect([w.canDecor(20, 21, 'cayBahcesi'), w.canDecor(20, 20, 'cayBahcesi')]).toEqual([false, true]);
    expect(w.placeDecor([[20, 20]], 'cayBahcesi')).toBe(1);
    expect(w.moveAt(20, 20, 22, 20)).toBeTruthy();
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(22, 20)).toBe('cayBahcesi');
  });

  it('kordonla aynı karede olmaz; meydanda yayalar masaların içinden değil çevresinden geçer', () => {
    const w = new World(42, 64, { flat: true }), k = w.idx(20, 20);
    w.placeDecor([[20, 20], [21, 20]], 'meydan');
    expect(w.placeDecor([[20, 20]], 'cayBahcesi')).toBe(1);
    expect([w.canDecor(20, 20, 'kordon'), kordonOlur(w, k)]).toEqual([false, false]);
    w.ground[w.idx(25, 25)] = KORDON_NO;
    expect(w.canDecor(25, 25, 'cayBahcesi')).toBe(false);
    const harita = (w.traffic as unknown as { walkMap: WalkMap }).walkMap;
    for (let q = 0; q < 4; q++) {
      const [x, z] = nodePos(harita, k * 4 + q);
      expect(Math.min(Math.abs(x - 20.5), Math.abs(z - 20.5))).toBeCloseTo(CAY_YAYA);
    }
    expect(nodePos(harita, (k + 1) * 4)[0]).toBeCloseTo(21.2); // boş meydan karesi eskisi gibi
    expect(CAY_YAYA).toBeGreaterThan(0.4);
  });

  it('meydandaki kalabalık ve bando bahçenin içinde durmaz', () => {
    const w = new World(42, 64, { flat: true }), alan: [number, number][] = [];
    for (let j = 20; j < 26; j++) for (let i = 20; i < 26; i++) alan.push([i, j]);
    w.placeDecor(alan, 'meydan');
    w.placeDecor([[22, 22]], 'cesme'); w.placeDecor([[23, 23]], 'cayBahcesi');
    const m = w.meydanlar[0], ic = (p: { x: number; z: number }) => Math.max(Math.abs(p.x - 23.5), Math.abs(p.z - 23.5)) < 0.4;
    expect(m).toBeTruthy();
    expect(duranlar(w, m, 500).filter(ic)).toEqual([]);
    expect(bandoYeri(w, m).kisi.filter(ic)).toEqual([]);
  });

  it('Fatma Nine’nin çay isteğini kafe de çay bahçesi de karşılar', () => {
    const k = KOMSULAR.find((x) => x.id === 'nine')!.istekler[2].kosul;
    for (const id of ['kafe', 'cayBahcesi'] as const) {
      const w = new World(42, 64, { flat: true });
      expect(kosulTamam(w, k)).toBe(false);
      w.placeDecor([[20, 20]], id);
      expect(kosulTamam(w, k)).toBe(true);
    }
  });

  it('gündüz ve akşam oturulur; gece geç saatte ve yağmurda yalnızca bahçe', () => {
    const w = new World(42, 64, { flat: true }), v = new DecorView(w);
    w.placeDecor([[20, 20]], 'cayBahcesi');
    const m = (v as unknown as { meshes: Map<string, { visible: boolean }> }).meshes, gor = () => [m.get('cayBahcesi')!.visible, m.get('cayKisi')!.visible];
    v.update(0, 10, 12); expect(gor()).toEqual([true, true]);
    v.update(1, 10, 21); expect(gor()).toEqual([true, true]);
    v.update(1, 10, CAY_BAHCESI.son + 0.5); expect(gor()).toEqual([true, false]);
    v.update(0, 10, 12, 0, 1); expect(gor()).toEqual([true, false]);
  });

  it('modeller hafif; masa ve insanlar yayaların geçtiği köşelere taşmaz', () => {
    const l = [cayBahcesi(), cayYaprak(), cayAmpul(), cayKisi()];
    expect(l.reduce((s, g) => s + ucgen(g), 0)).toBeLessThanOrEqual(4800);
    for (const g of [l[0], l[3]]) { g.computeBoundingBox(); const b = g.boundingBox!; expect(Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z)).toBeLessThanOrEqual(0.4001); }
  });
});
