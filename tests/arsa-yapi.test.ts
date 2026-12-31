import { afterEach, describe, expect, it } from 'vitest';
import { ARSA_YAPI } from '../src/data/arsa';
import { arsaKapi, ArsaYapiView } from '../src/render/arsaYapi';
import { World } from '../src/sim/world';
import type { Arsa } from '../src/sim/arsa';

const arsa = (x: Partial<Arsa>): Arsa => ({ no: 1, i: 10, j: 11, n: 3, bolge: 1, bekleten: false, gun: 0, bedel: 900, bitis: 2, kuruldu: false, odenen: 0, ...x });
const sehir = (): World => { const w = new World(5, 32, { flat: true }); w.terrain.trees = []; w.placeRoads(Array.from({ length: 20 }, (_, i) => [i + 5, 10] as [number, number]), 1); return w; };
afterEach(() => { ARSA_YAPI.acik = true; });

describe('satılan arsanın görünümü (SORULAR 315, 3. adım)', () => {
  it('kapı yola bakan kenarın ortasında', () => {
    const w = sehir();
    expect(arsaKapi(w, { i: 10, j: 11, n: 3 })).toEqual({ i: 11, j: 11, facing: 2 });
    expect(arsaKapi(w, { i: 10, j: 7, n: 3 })).toEqual({ i: 11, j: 9, facing: 0 });
  });
  it('her hâli çizilir, bir arsa 2.000 üçgeni geçmez, nesneler arsadan taşmaz', () => {
    const w = sehir(), v = new ArsaYapiView(w);
    v.update(); expect(v.group.visible).toBe(false);
    for (const x of [{ bekleten: true }, {}, { kuruldu: true }, { kuruldu: true, bolge: 2 as const }, { kuruldu: true, bolge: 3 as const }]) for (const n of [2, 3, 4]) {
      const a = arsa({ ...x, n }); w.arsaDoldur({ yil: 0, say: 0, son: 1, l: [a] }); v.surum = ''; v.update();
      expect(v.ucgen).toBeGreaterThan(50); expect(v.ucgen).toBeLessThan(2000);
      const nesne = v.group.children[1] as unknown as { geometry: { computeBoundingBox(): void; boundingBox: { min: { x: number; z: number }; max: { x: number; z: number } } } };
      nesne.geometry.computeBoundingBox(); const b = nesne.geometry.boundingBox, P = 0.1;
      expect([b.min.x >= a.i - P, b.min.z >= a.j - P, b.max.x <= a.i + n + P, b.max.z <= a.j + n + P]).toEqual([true, true, true, true]);
    }
  });
  it('kapatılınca hiçbir şey çizilmez; arsa değişmedikçe yeniden kurulmaz', () => {
    const w = sehir(), v = new ArsaYapiView(w), l = [arsa({})]; w.arsaDoldur({ yil: 0, say: 0, son: 1, l });
    v.update(); const g = (v.group.children[1] as unknown as { geometry: unknown }).geometry; v.update();
    expect((v.group.children[1] as unknown as { geometry: unknown }).geometry).toBe(g);
    ARSA_YAPI.acik = false; v.update(); expect(v.group.visible).toBe(false); expect(v.ucgen).toBe(0);
  });
});
