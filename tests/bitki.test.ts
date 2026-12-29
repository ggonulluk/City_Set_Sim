import { afterEach, describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { AGAC_RENK, CICEK_RENK } from '../src/data/suslar';
import { AGAC_ES, AGAC_TUR, BITKI, bitki, bitkiYakin, CICEK_ES, CICEK_TUR } from '../src/render/bitki';
import { DecorView } from '../src/render/decorView';
import { gorusAyarla } from '../src/render/gorus';
import { ucgen } from '../src/render/lod';
import { gfx } from '../src/render/quality';
import { World } from '../src/sim/world';

const duzey = gfx.level;
afterEach(() => { BITKI.acik = true; gfx.level = duzey; });
function bahce(): World {
  const w = new World(5, 64, { flat: true }), k: [number, number][] = [];
  w.terrain.trees = []; w.money = 1e6;
  for (let i = 4; i < 60; i++) for (let j = 4; j < 60; j++) k.push([i, j]);
  w.placeDecor(k.filter(([i]) => i % 4 < 2), 'cicek'); w.placeDecor(k.filter(([i]) => i % 4 === 2), 'susAgaci');
  return w;
}
const kume = (v: DecorView) => v.group.children.filter((x): x is THREE.InstancedMesh => (x as THREE.InstancedMesh).isInstancedMesh && x.visible);
const ucgenler = (v: DecorView) => kume(v).map((m) => ucgen(m.geometry)).sort((a, b) => a - b);

describe('ayrıntılı süs ağacı ve çiçek (SORULAR 266, 2. adım)', () => {
  it('her rengin bir türü var, her tür kullanılıyor', () => {
    expect(AGAC_ES.length).toBe(AGAC_RENK.length);
    expect(CICEK_ES.length).toBe(CICEK_RENK.length);
    expect(new Set(AGAC_ES).size).toBe(AGAC_TUR.length);
    expect(new Set(CICEK_ES).size).toBe(CICEK_TUR.length);
  });

  it('model başına en çok 320 üçgen; yere basar, kareden taşmaz', () => {
    for (const t of [...AGAC_TUR, ...CICEK_TUR]) {
      const g = bitki(`${t}G`), c = bitki(`${t}T`);
      expect(ucgen(g) + ucgen(c), t).toBeLessThanOrEqual(320);
      const b = new THREE.Box3().setFromBufferAttribute(g.getAttribute('position') as THREE.BufferAttribute).union(new THREE.Box3().setFromBufferAttribute(c.getAttribute('position') as THREE.BufferAttribute));
      expect(b.min.y, t).toBeLessThan(0.01); expect(b.min.y, t).toBeGreaterThan(-0.05);
      expect(Math.max(b.max.x, b.max.z, -b.min.x, -b.min.z), t).toBeLessThan(0.3);
      expect(b.max.y, t).toBeLessThan(0.62);
    }
  });

  it('yakında ayrıntılı, uzakta ve en düşük grafikte sade; sınırda gidip gelmez', () => {
    gfx.level = 2;
    const v = new DecorView(bahce());
    gorusAyarla(32, 32, Infinity);
    v.update(0, 10); expect(kume(v).length).toBe(16);
    const n = kume(v).reduce((a, m) => a + m.count, 0);
    v.update(0, BITKI.yakin + 1); expect(kume(v).length).toBe(16);
    v.update(0, 40); expect(kume(v).length).toBe(4);
    expect(kume(v).reduce((a, m) => a + m.count, 0)).toBe(n); // hiçbir süs kaybolmaz
    v.update(0, BITKI.yakin + 1); expect(kume(v).length).toBe(4);
    gfx.level = 0; v.update(0, 10); expect(kume(v).length).toBe(4);
    expect(bitkiYakin(10, true, 0)).toBe(false);
  });

  it('kapatınca eski modeller', () => {
    gfx.level = 2;
    const w = bahce(), v = new DecorView(w);
    gorusAyarla(32, 32, Infinity);
    v.update(0, 40); const eski = ucgenler(v);
    BITKI.acik = false; v.update(0, 10);
    expect(ucgenler(v)).toEqual(eski);
  });

  it('uzaktayken kayan görüş, yakına dönünce doğru yeri gösterir', () => {
    gfx.level = 2;
    const v = new DecorView(bahce());
    gorusAyarla(15, 15, 4); v.update(0, 10);
    gorusAyarla(15, 15, 25); v.update(0, 40);
    gorusAyarla(50, 50, 4); v.update(0, 10);
    for (const m of kume(v)) for (let k = 0; k < m.count; k++) expect(m.instanceMatrix.array[k * 16 + 12]).toBeGreaterThan(30);
    gorusAyarla(0, 0, Infinity);
  });
});
