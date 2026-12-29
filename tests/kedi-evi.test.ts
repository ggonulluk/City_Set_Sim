import { describe, expect, it } from 'vitest';
import { SUS_SIRASI, susVar } from '../src/data/suslar';
import { AnimalView } from '../src/render/animalView';
import { kediEvi, kediEviYeri, SUS_YON } from '../src/render/kediEvi';
import { ucgen } from '../src/render/lod';
import { World, Zone } from '../src/sim/world';

/** İstanbul haritasında süs konabilen ilk n kare (birbirinden ikişer kare uzak). */
function yerler(w: World, n: number): [number, number][] {
  const l: [number, number][] = [];
  for (let j = 4; j < 60 && l.length < n; j += 2) for (let i = 4; i < 60 && l.length < n; i += 2) if (w.canDecor(i, j, 'bank') && w.canDecor(i + 1, j, 'bank')) l.push([i, j]);
  return l;
}
const kediler = (v: AnimalView) => v.list.filter((a) => a.tur === 'kedi');
const sonra = (v: AnimalView) => { for (let k = 0; k < 60; k++) v.update(0.1, k / 10, 0, 10); };

describe('kedi evi (SORULAR 245)', () => {
  it('her haritada; kayıt sırası bozulmaz', () => {
    const w = new World(42, 64, { map: 'istanbul' }), [[i, j]] = yerler(w, 1);
    expect(w.placeDecor([[i, j]], 'kediEvi')).toBe(1);
    expect(World.fromSave(w.toSave()).decorAt(i, j)).toBe('kediEvi');
    expect(new World(42, 64, { flat: true }).canDecor(20, 20, 'kediEvi')).toBe(true);
    expect(susVar('kediEvi', 'vadi')).toBe(true);
    expect(SUS_YON).toEqual([[1, 0], [0, 1], [-1, 0], [0, -1]]); // kayıttaki ↻ bu sıraya göre: değişirse bütün süsler döner
    expect(SUS_SIRASI.slice(-12)).toEqual(['simit', 'kediEvi', 'kiyiSeti', 'kestane', 'kordon', 'kordonSade', 'cayBahcesi', 'balikEkmek', 'ahsapCit', 'tasDuvar', 'teras', 'toplanma']);
  });

  it('önünde ayrı renkte üç kedi gezer, evin içinden geçmez; ev kalkınca giderler', () => {
    const w = new World(42, 64, { map: 'istanbul' }), v = new AnimalView(w), [[i, j]] = yerler(w, 1);
    w.placeDecor([[i, j]], 'kediEvi');
    const bak = () => {
      const e = kediEviYeri(w, i, j);
      for (let k = 0; k < 600; k++) {
        v.update(0.1, k / 10, 0, 10);
        for (const a of kediler(v)) expect((a.x - e.x) * Math.sin(e.yon) + (a.z - e.z) * Math.cos(e.yon)).toBeGreaterThan(0.12);
      }
    };
    bak();
    expect(kediler(v).length).toBe(3);
    expect(new Set(kediler(v).map((a) => a.renk)).size).toBe(3);
    w.rotateAt(i, j); sonra(v); bak();
    expect(kediler(v).length).toBe(3);
    w.bulldoze([[i, j]]); sonra(v);
    expect(kediler(v).length).toBe(0);
  });

  it('çok evde kediler paylaşılır; sokak kedileri azalmaz', () => {
    const w = new World(42, 64, { map: 'istanbul' }), v = new AnimalView(w), l = yerler(w, 40);
    w.placeDecor(l.slice(0, 30), 'kediEvi');
    sonra(v);
    expect(kediler(v).length).toBe(24);
    const sehir = (ev: boolean) => {
      const c = new World(5, 64, { flat: true });
      c.terrain.trees = [];
      for (let j = 6; j < 58; j += 3) { c.placeRoads(Array.from({ length: 60 }, (_, k) => [k + 2, j + 1] as [number, number]), 1); c.zoneTiles(Array.from({ length: 60 }, (_, k) => [k + 2, j] as [number, number]), Zone.Residential); }
      for (let j = 6; j < 58; j += 3) for (let i = 2; i < 62; i++) {  c.placeBuilding(i, j, 1); }
      expect(c.buildings.size).toBeGreaterThan(200);
      if (ev) for (let k = 0; k < 10; k++) c.decor[c.idx(4 + k * 3, 4)] = SUS_SIRASI.indexOf('kediEvi') + 1;
      const g = new AnimalView(c); sonra(g);
      return kediler(g).length;
    };
    const yalin = sehir(false);
    expect(yalin).toBeGreaterThan(5);
    expect(yalin).toBeLessThanOrEqual(24);
    expect(sehir(true)).toBe(yalin + 20);
  });

  it('patikada hangi yöne uzanırsa uzansın kenarda durur; döndürünce karşı kenara geçer', () => {
    for (const dik of [false, true]) {
      const w = new World(42, 64, { map: 'istanbul' }), [i, j] = yerler(w, 400).find(([a, b]) => [-1, 0, 1].every((d) => [-1, 0, 1].every((e) => w.canDecor(a + d, b + e, 'bank'))))!;
      w.placePaths([-1, 0, 1].map((n) => (dik ? [i, j + n] : [i + n, j]) as [number, number]));
      w.placeDecor([[i, j]], 'kediEvi');
      const yan = () => { const e = kediEviYeri(w, i, j); expect(dik ? e.z - j : e.x - i).toBeCloseTo(0.5); return Math.sign(dik ? e.x - i - 0.5 : e.z - j - 0.5); };
      const a = yan(); w.rotateAt(i, j);
      expect(yan()).toBe(-a);
    }
  });

  it('model hafif', () => { expect(ucgen(kediEvi())).toBeLessThanOrEqual(1100); });
});
