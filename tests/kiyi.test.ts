import { afterEach, describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { KIYI_CIZIM, KORDON } from '../src/data/kordon';
import { DecorView } from '../src/render/decorView';
import { gorusAyarla } from '../src/render/gorus';
import { meydanKenar, plajKenar, TAS_KOD } from '../src/render/meydanDoku';
import { KIYI_NO } from '../src/sim/kordon';
import { heightAt } from '../src/sim/terrain';
import { yayaZemin } from '../src/sim/yayaUst';
import { World } from '../src/sim/world';

/** Kıyıdaki ilk n kare, seçilen zeminle kaplı. */
function kiyi(id: 'plaj' | 'kiyi' | 'meydan', n = 40): { w: World; l: [number, number][] } {
  const w = new World(42, 64, { map: 'istanbul' }), l: [number, number][] = [];
  w.money = 1e6;
  for (let j = 8; j < 56; j++) for (let i = 8; i < 56; i++) if (l.length < n && w.canDecor(i, j, 'plaj')) l.push([i, j]);
  expect(w.placeDecor(l, id)).toBe(n);
  return { w, l };
}
const zemin = (w: World) => { gorusAyarla(0, 0, Infinity); const v = new DecorView(w); v.update(0, 10); return { v, g: (v.group.children[0] as THREE.Mesh).geometry }; };
const kume = (v: DecorView) => v.group.children.filter((x) => (x as THREE.InstancedMesh).isInstancedMesh) as THREE.InstancedMesh[];
afterEach(() => { KIYI_CIZIM.acik = true; });

describe('kıyı görünümü (SORULAR 280)', () => {
  it('rıhtım düzdür: taşın hiçbir köşesi suya inmez, arazinin altında kalmaz', () => {
    const { w } = kiyi('kiyi'), g = zemin(w).g, p = g.getAttribute('position'), tas = g.getAttribute('tas');
    let tasi = 0, alcak = 0;
    for (let k = 0; k < p.count; k++) if (tas.getZ(k) >= 512) {
      tasi++;
      expect(p.getY(k)).toBeGreaterThanOrEqual(w.terrain.waterLevel + KORDON.sudan - 1e-5);
      expect(p.getY(k)).toBeGreaterThan(heightAt(w.terrain, p.getX(k), p.getZ(k)));
      if (heightAt(w.terrain, p.getX(k), p.getZ(k)) < w.terrain.waterLevel) alcak++;
    }
    expect(tasi).toBeGreaterThan(0);
    expect(alcak).toBeGreaterThan(0); // eskiden suya inen köşeler gerçekten vardı
  });

  it('rıhtımdaki süs ve yürüyen kişi taşın üstünde durur', () => {
    const { w, l } = kiyi('kiyi');
    w.placeDecor(l, 'lamba');
    const dir = kume(zemin(w).v).flatMap((m) => Array.from({ length: m.count }, (_, k) => [...m.instanceMatrix.array.slice(k * 16 + 12, k * 16 + 15)]))
      .filter(([x, , z]) => l.some(([i, j]) => Math.abs(x - i - 0.5) < 0.05 && Math.abs(z - j - 0.5) < 0.05));
    expect(dir.length).toBeGreaterThan(0);
    for (const [, y] of dir) expect(y).toBeGreaterThanOrEqual(w.terrain.waterLevel + KORDON.sudan - 1e-5);
    const [i, j] = l[0], kot = w.tasKot(w.idx(i, j))!;
    expect(kot).toBeCloseTo(w.terrain.waterLevel + KORDON.sudan, 6);
    expect(yayaZemin(w.terrain, { x: i + 0.2, z: j + 0.2, kot, kotPay: 1 })).toBeGreaterThan(w.terrain.waterLevel + 0.1);
    expect(w.tasKot(0)).toBeUndefined();
  });

  it('plaj ve kıyıdaki meydan su altını keser; kum yalnızca boş karaya bakan yanda biter', () => {
    const { w, l } = kiyi('plaj'), tas = zemin(w).g.getAttribute('tas');
    for (let k = 0; k < tas.count; k++) expect(tas.getZ(k)).toBeLessThanOrEqual(-2);
    const [i, j] = l[0], once = plajKenar(w, i, j);
    const d = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const).findIndex(([a, b], n) => (once >> n) & 1 && w.canDecor(i + a, j + b, 'meydan'));
    expect(d).toBeGreaterThanOrEqual(0);
    const [a, b] = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)[d];
    w.placeDecor([[i + a, j + b]], 'meydan'); // taşa değen yanda aralık kalmaz
    expect((plajKenar(w, i, j) >> d) & 1).toBe(0);
    const m = zemin(kiyi('meydan').w).g.getAttribute('tas');
    expect(m.getZ(0) - Math.floor(m.getZ(0))).toBeCloseTo(TAS_KOD.kesik, 4);
  });

  it('kapatınca eski görünüm: kod, yükseklik ve duvar modeli', () => {
    const { w, l } = kiyi('kiyi');
    const yeni = kume(zemin(w).v).length;
    KIYI_CIZIM.acik = false;
    const { v, g } = zemin(w), p = g.getAttribute('position'), tas = g.getAttribute('tas');
    for (let k = 0; k < p.count; k++) { expect(tas.getZ(k)).toBe(-1); expect(p.getY(k)).toBeCloseTo(heightAt(w.terrain, p.getX(k), p.getZ(k)) + 0.032, 4); }
    expect(kume(v).length).toBe(1);
    expect(yeni).toBe(2); // duvar ve halat babası
    expect(w.tasKot(w.idx(...l[0]))).toBeUndefined();
    expect(meydanKenar(w, ...l[0], KIYI_NO)).toBeGreaterThan(0);
  });
});
