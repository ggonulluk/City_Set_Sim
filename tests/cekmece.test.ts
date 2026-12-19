import { describe, expect, it } from 'vitest';
import { cekmeceKapanir } from '../src/ui/cekmece';

describe('çekmece son seçimde kapanır (Not 126)', () => {
  it('alt seçici kalemleri kapatır', () => {
    for (const v of ['road', 'parca', 'junction', 'rail', 'service', 'decor', 'yik', 'tbrush', 'yog', 'akademi']) expect(cekmeceKapanir([v], false, true)).toBe(true);
  });
  it('kilitli öğe ve boyut düğmesi kapatmaz', () => {
    expect(cekmeceKapanir(['service'], true, true)).toBe(false);
    expect(cekmeceKapanir(['dsize'], false, true)).toBe(false);
    expect(cekmeceKapanir(['tsize'], false, true)).toBe(false);
    expect(cekmeceKapanir(['a'], false, true)).toBe(false);
  });
  it('araç: alt seçicisi varsa açık kalır, yoksa kapanır', () => {
    expect(cekmeceKapanir(['tool', 'g'], false, true)).toBe(false);
    expect(cekmeceKapanir(['tool', 'g'], false, false)).toBe(true);
  });
});

import { hizmetGrubu, gorunurGrup } from '../src/ui/cekmece';
import { HIZMET_GRUPLARI } from '../src/data/menu';

describe('telefon hizmet sekmeleri (Not 88)', () => {
  it('her hizmet tek bir gruptadır ve grubu bulunur', () => {
    expect(hizmetGrubu(HIZMET_GRUPLARI, 'park')).toBe(HIZMET_GRUPLARI.findIndex((g) => g.kisa === 'Mahalle'));
    expect(hizmetGrubu(HIZMET_GRUPLARI, 'yok')).toBe(-1);
    for (const g of HIZMET_GRUPLARI) expect(g.kisa.length).toBeLessThanOrEqual(15);
  });
  it('boş grup seçiliyse ilk görünene düşer', () => {
    expect(gorunurGrup(2, [true, true, true])).toBe(2);
    expect(gorunurGrup(2, [false, true, false])).toBe(1);
    expect(gorunurGrup(1, [false, false])).toBe(0);
  });
});

import { fiyatParcasi } from '../src/ui/cekmece';
describe('kurma etiketi fiyatı (Not 88)', () => {
  it('ipucundan yalnızca fiyat parçasını alır', () => {
    expect(fiyatParcasi('Çocuklar okula gider · 🪙1.200')).toBe('🪙1.200');
    expect(fiyatParcasi('Arabalar hızlı gider · 🪙20 / kare')).toBe('🪙20 / kare');
    expect(fiyatParcasi('Serbest modda fiyat yok')).toBe('');
  });
});
