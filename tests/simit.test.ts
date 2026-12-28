import { describe, expect, it } from 'vitest';
import { SOKAK_SUS, SUS_GRUPLARI, SUS_SIRASI, susVar } from '../src/data/suslar';
import { simitci, simitMusteri, simitTezgahi } from '../src/render/simit';
import { DecorView } from '../src/render/decorView';
import { ucgen } from '../src/render/lod';
import { World } from '../src/sim/world';

/** İstanbul haritasında süs konabilen bir kare (yanındaki de boş). */
function yer(w: World): [number, number] {
  for (let j = 10; j < 54; j++) for (let i = 10; i < 54; i++) if (w.canDecor(i, j, 'bank') && w.canDecor(i + 1, j, 'bank') && w.canDecor(i, j + 1, 'bank')) return [i, j];
  throw new Error('yer yok');
}

describe('simit tezgâhı (SORULAR 245)', () => {
  it('her haritada kurulur; taşınır, döner, kayıttan döner', () => {
    const w = new World(42, 64, { map: 'istanbul' }), [i, j] = yer(w);
    expect(w.placeDecor([[i, j]], 'simit')).toBe(1);
    expect(w.decorAt(i, j)).toBe('simit');
    expect(w.rotateAt(i, j)).toBe(true);
    expect(w.moveAt(i, j, i + 1, j)).toBeTruthy();
    expect(World.fromSave(w.toSave()).decorAt(i + 1, j)).toBe('simit');
    const v = new World(42, 64, { flat: true }), l = ['simit', 'kestane', 'kediEvi', 'cayBahcesi'] as const;
    expect(l.map((id) => v.canDecor(20, 20, id))).toEqual([true, true, true, true]);
    // Kapatma anahtarı (SORULAR 268): eskisi gibi yalnızca İstanbul
    SOKAK_SUS.hepsi = false;
    expect(l.map((id) => [v.canDecor(20, 20, id), w.canDecor(i, j, id), susVar(id, 'vadi'), susVar(id, 'istanbul')])).toEqual(l.map(() => [false, true, false, true]));
    SOKAK_SUS.hepsi = true;
  });

  it('patikanın kenarına konur', () => {
    const w = new World(42, 64, { map: 'istanbul' }), [i, j] = yer(w);
    w.placePaths([[i, j], [i + 1, j]]);
    expect(w.placeDecor([[i, j]], 'simit')).toBe(1);
  });

  it('düğme: her süs tek grupta; Sokak grubu her haritada, kapatılınca gizli', () => {
    const l = SUS_GRUPLARI.flatMap((g) => g.idler);
    expect(new Set(l).size).toBe(l.length);
    expect([...l, 'gecit'].sort()).toEqual([...SUS_SIRASI].sort()); // yaya geçidi Yol aracında
    expect(susVar('simit', 'istanbul')).toBe(true);
    expect(susVar('simit', 'vadi')).toBe(true);
    expect(susVar('bank', 'vadi')).toBe(true);
    SOKAK_SUS.acik = false;
    expect(susVar('simit', 'istanbul')).toBe(false);
    SOKAK_SUS.acik = true;
  });

  it('gündüz simitçi başında; gece ve yağmurda yalnızca tezgâh', () => {
    const w = new World(42, 64, { map: 'istanbul' }), v = new DecorView(w);
    w.placeDecor([yer(w)], 'simit');
    const m = (v as unknown as { meshes: Map<string, { visible: boolean; count: number }> }).meshes;
    v.update(0, 10, 12);
    expect([m.get('simitTezgah')!.count, m.get('simitci')!.visible]).toEqual([1, true]);
    v.update(1, 10, 23);
    expect([m.get('simitTezgah')!.visible, m.get('simitci')!.visible]).toEqual([true, false]);
    v.update(0, 10, 12, 0, 1);
    expect(m.get('simitMusteri')!.visible).toBe(false);
  });

  it('modeller hafif', () => {
    expect(ucgen(simitTezgahi())).toBeLessThanOrEqual(1700);
    expect(ucgen(simitci()) + ucgen(simitMusteri())).toBeLessThanOrEqual(900);
  });
});
