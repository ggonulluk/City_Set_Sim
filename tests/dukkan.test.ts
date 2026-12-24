import { describe, expect, it } from 'vitest';
import { MODELS, TIPLER } from '../src/render/buildingView';
import { CATI_DEGIL, DUKKAN, dukkanYap } from '../src/render/dukkan';
import { GeoBuilder } from '../src/render/geo';
import { ucgen } from '../src/render/lod';

const hepsi = { ...MODELS, ...TIPLER };
const dukkanlar = Object.keys(hepsi).filter((k) => k.startsWith('ticaret'));

describe('dükkân işaretleri (SORULAR 195)', () => {
  it('her çağda her dükkân biçimi işaretli, tabloda olmayan model yok', () => {
    expect(dukkanlar.sort()).toEqual(Object.keys(DUKKAN).sort());
    // Çatıda nesne ya da (1900) asma tabela ya da tente: işaretsiz dükkân kalmaz
    for (const [k, d] of Object.entries(DUKKAN)) expect(!!(d.cati || (k.includes('@1900') && (d.asma || d.tente))), k).toBe(true);
  });

  it('işaretlerin eklediği üçgen az (modelin bütünü ucgen-butcesi testinde)', () => {
    const bos = () => new GeoBuilder().box(0.1, 0.1, 0.1, 0, 0, 0, '#ffffff').build();
    const ek = Object.keys(DUKKAN).map((k) => [k, ucgen(dukkanYap(k, bos())) - ucgen(bos())] as const);
    for (const [k, n] of ek) { expect(n, k).toBeGreaterThan(0); expect(n, k).toBeLessThanOrEqual(260); }
  });

  it('işaretler yalnızca dükkânda; karesine sığar', () => {
    for (const [k, yap] of Object.entries(hepsi)) {
      const g = yap(), w = g.getAttribute('glow').array as Float32Array;
      expect(w.some((v) => Math.abs(v - CATI_DEGIL) < 1e-6), k).toBe(k.startsWith('ticaret'));
      if (!k.startsWith('ticaret')) continue;
      g.computeBoundingBox();
      const { min, max } = g.boundingBox!;
      expect(Math.max(-min.x, max.x, -min.z, max.z), k).toBeLessThanOrEqual(0.5);
    }
  });
});
