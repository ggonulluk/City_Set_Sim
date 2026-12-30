import { expect, it } from 'vitest';
import type * as THREE from 'three';
import { SERVICE_MODELS } from '../src/render/buildingView';

/** Üst üste binen, aynı yükseklikte ve ayrı renkte zemin yüzeylerinin alanı (kare). Titreyen çizgilerin nedeni budur. */
export function cakisma(g: THREE.BufferGeometry): number {
  const p = g.getAttribute('position'), c = g.getAttribute('color'), kat = new Map<string, number>(), ADIM = 0.04;
  let n = 0;
  for (let k = 0; k < p.count; k += 3) {
    const y = p.getY(k);
    if (y > 0.05 || y < -0.05 || Math.abs(p.getY(k + 1) - y) > 1e-6 || Math.abs(p.getY(k + 2) - y) > 1e-6) continue;
    const x0 = p.getX(k), z0 = p.getZ(k), x1 = p.getX(k + 1), z1 = p.getZ(k + 1), x2 = p.getX(k + 2), z2 = p.getZ(k + 2);
    const S = (z1 - z0) * (x2 - x0) - (x1 - x0) * (z2 - z0);
    if (S < 1e-6) continue; // yalnızca yukarı bakan
    const renk = Math.round(c.getX(k) * 1e4) + Math.round(c.getY(k) * 1e4) * 1e5;
    for (let a = Math.ceil(Math.min(x0, x1, x2) / ADIM); a * ADIM <= Math.max(x0, x1, x2); a++) for (let b = Math.ceil(Math.min(z0, z1, z2) / ADIM); b * ADIM <= Math.max(z0, z1, z2); b++) {
      const x = a * ADIM + 0.0013, z = b * ADIM + 0.0017;
      const e = (ax: number, az: number, bx: number, bz: number) => (bz - az) * (x - ax) - (bx - ax) * (z - az);
      if (e(x0, z0, x1, z1) < 0 || e(x1, z1, x2, z2) < 0 || e(x2, z2, x0, z0) < 0) continue;
      const key = `${a},${b},${y.toFixed(4)}`, o = kat.get(key);
      if (o === undefined) kat.set(key, renk); else if (o !== renk) { n++; kat.set(key, renk); }
    }
  }
  return n * ADIM * ADIM;
}

it('hizmet yapılarının zemini üst üste binmez (SORULAR 308)', () => {
  const kotu = Object.entries(SERVICE_MODELS).map(([k, f]) => [k, +cakisma(f()).toFixed(2)] as const).filter(([, a]) => a > 0.05);
  expect(kotu.map((x) => x.join(' ')).join(', ')).toBe('');
});
