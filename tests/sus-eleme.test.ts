import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { DecorView, SUS_ELEME } from '../src/render/decorView';
import { gorusAyarla, gorus, SUZGEC_PAY } from '../src/render/gorus';
import { BITKI } from '../src/render/bitki';
import { World } from '../src/sim/world';

/** Her iki karede bir çiçek ya da ağaç dikili düz harita. */
function bahce(): World {
  const w = new World(5, 64, { flat: true }), c: [number, number][] = [], a: [number, number][] = [];
  w.terrain.trees = []; w.money = 1e6;
  for (let i = 0; i < 64; i += 2) for (let j = 0; j < 64; j += 2) ((i + j) % 4 ? a : c).push([i, j]);
  w.placeDecor(c, 'cicek'); w.placeDecor(a, 'susAgaci');
  return w;
}
const kume = (v: DecorView) => v.group.children.filter((x): x is THREE.InstancedMesh => (x as THREE.InstancedMesh).isInstancedMesh && x.visible);
const yerler = (m: THREE.InstancedMesh): string[] => Array.from({ length: m.count }, (_, k) => [...m.instanceMatrix.array.slice(k * 16, k * 16 + 16), ...(m.instanceColor?.array.slice(k * 3, k * 3 + 3) ?? [])].join());
const adet = (v: DecorView) => kume(v).reduce((n, m) => n + m.count, 0);
// Burada yalnızca eleme sınanır; ayrıntılı modeller bitki.test.ts'te
beforeEach(() => { BITKI.acik = false; });
afterEach(() => { BITKI.acik = true; SUS_ELEME.acik = true; gorusAyarla(0, 0, Infinity); });

describe('ekran dışındaki süsler çizilmez (SORULAR 266, 1. adım)', () => {
  it('görünen her süs, yeri ve rengiyle eski listede olduğu gibi çizilir; hiçbiri eksik kalmaz', () => {
    const w = bahce();
    SUS_ELEME.acik = false;
    gorusAyarla(32, 32, 6);
    const eski = new DecorView(w); eski.update(0, 10);
    SUS_ELEME.acik = true;
    const yeni = new DecorView(w); yeni.update(0, 10);
    expect(kume(eski).length).toBe(4);
    kume(eski).forEach((m, k) => {
      const r = gorus.r + SUZGEC_PAY, ic = yerler(m).filter((_, n) => Math.hypot(m.instanceMatrix.array[n * 16 + 12] - 32, m.instanceMatrix.array[n * 16 + 14] - 32) <= r);
      expect(yerler(kume(yeni)[k])).toEqual(ic);
      expect(ic.length).toBeLessThan(m.count / 3);
    });
  });

  it('kamera kayınca yeni yerdekiler gelir; yeni konan süs hemen görünür', () => {
    const w = bahce(), v = new DecorView(w);
    gorusAyarla(10, 10, 5); v.update(0, 10);
    const ilk = kume(v).map(yerler).flat();
    gorusAyarla(50, 50, 5); v.update(0, 10);
    const son = kume(v).map(yerler).flat();
    expect(son.length).toBeGreaterThan(0);
    expect(son.some((x) => ilk.includes(x))).toBe(false);
    const n = adet(v);
    expect(w.placeDecor([[51, 51]], 'cicek')).toBe(1); v.update(0, 10);
    expect(adet(v)).toBe(n + 2); // sap ve taç
  });

  it('küçük pencere kendi yerini süzer, ana görüntü kendi yerine döner', () => {
    const v = new DecorView(bahce());
    gorusAyarla(10, 10, 5); v.update(0, 10);
    const ana = kume(v).map(yerler);
    gorusAyarla(50, 50, 3); v.suz();
    expect(kume(v).map(yerler)).not.toEqual(ana);
    gorusAyarla(10, 10, 5); v.update(0, 10);
    expect(kume(v).map(yerler)).toEqual(ana);
  });
});
