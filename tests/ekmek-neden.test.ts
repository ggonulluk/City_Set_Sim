import { describe, expect, it } from 'vitest';
import { KOY } from '../src/data/koy';
import { ihtiyacAt } from '../src/sim/ihtiyac';
import { nedenAt } from '../src/sim/neden';
import { findProblem } from '../src/sim/problems';
import { kaynakBilgi } from '../src/sim/kaynak';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Marketli, fırınlı mahalle; ev sayısı ekmek isteğini belirler. */
function sehir(tarla: number): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(4, 30, 56), 2);
  w.zoneTiles(row(6, 33, 30), Zone.Residential, 2);
  for (let k = 0; k < tarla; k++) expect(w.placeService(6 + k * 3, 31, 'tarla')).toBe(true);
  w.zoneTiles(row(40, 29, 16), Zone.Residential);
  w.zoneTiles(row(40, 28, 16), Zone.Residential);
  for (const [i, j] of [...row(40, 29, 16), ...row(40, 28, 16)]) w.placeBuilding(i, j, 2);
  expect(w.placeService(47, 31, 'market')).toBe(true);
  expect(w.placeService(50, 31, 'firin')).toBe(true);
  for (const [i, id] of [[52, 'sukulesi'], [53, 'ruzgar'], [54, 'ruzgar']] as const) expect(w.placeService(i, 31, id)).toBe(true);
  return w;
}
const ocak = (w: World) => { w.tick = (KOY.kisAylar[1] * 24 + 3) * 150; for (let k = 0; k < 400; k++) w.step(); };
/** Market yetişirken ekmek bekleyen ilk ev. */
const bekleyen = (w: World) => { for (const b of w.buildings.values()) if (b.zone && ihtiyacAt(w, b.i, b.j)?.tur === 'ihtiyac') { const d = ihtiyacAt(w, b.i, b.j)!; if (d.tur === 'ihtiyac' && (d.ne === 'ekmek' || d.ne === 'gida')) return { b, ne: d.ne }; } return null; };

describe('ekmek simgesinin gerçek nedeni (SORULAR 180)', () => {
  it('kışın, market yakınken: market önerilmez, ok ve halka çizilmez, kış anlatılır', () => {
    const w = sehir(1);
    ocak(w);
    expect(w.kis).toBe(true);
    expect(w.gida.ekmek).toBeLessThan(w.gida.ihtiyac);
    expect(w.yazinYeter()).toBe(true);
    expect(w.ekmekSoz()).toBe('ekmekKisAmbar');
    // Evleri büyümeyi yalnızca ekmek bekletiyormuş gibi işaretle
    const ev = [...w.buildings.values()].find((b) => b.zone === Zone.Residential && b.i >= 46 && b.i <= 48)!;
    w.blocked.set(w.idx(ev.i, ev.j), 'gida');
    expect(bekleyen(w)?.ne).toBe('ekmek');
    expect(nedenAt(w, ev.i, ev.j)).toBeNull();
  });

  it('kışın görev ambarı sayar: ambar kurulunca biter; ambar varken yapılamayacak görev çıkmaz', () => {
    const w = sehir(1);
    ocak(w);
    w.blocked.clear();
    for (const b of w.buildings.values()) if (b.zone === Zone.Residential && b.i >= 40) w.blocked.set(w.idx(b.i, b.j), 'gida');
    const bul = () => findProblem(w, ['sorun-su', 'sorun-elektrik', 'sorun-trafik', 'sorun-talep'], new Set());
    const g = bul();
    expect(g?.id).toBe('sorun-gida');
    expect(g!.olc(w)).toBe(0);
    expect(w.placeService(24, 31, 'ambar')).toBe(true);
    expect(g!.olc(w)).toBeGreaterThanOrEqual(g!.hedef);
    expect(w.ekmekSoz()).toBe('ekmekKis');
    expect(kaynakBilgi(w, 'ekmek').eylem).toBeUndefined();
    expect(bul()?.id).not.toBe('sorun-gida');
  });

  it('tarla yazın da yetmiyorsa kış suçlanmaz: köyü büyüt', () => {
    const w = sehir(1);
    ocak(w);
    w.gida.ihtiyac = 5000;
    expect(w.ekmekSoz()).toBe('ekmekKoyKucuk');
  });
});
