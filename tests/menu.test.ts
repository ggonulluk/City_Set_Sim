import { describe, expect, it } from 'vitest';
import { GRUPLAR, HIZMET_GRUPLARI } from '../src/data/menu';
import { HIZMET_SIRASI } from '../src/data/hizmetler';
import { T } from '../src/data/metinler';

describe('sol menü (Not 27)', () => {
  it('her araç tam bir grupta', () => {
    const all = GRUPLAR.flatMap((g) => g.araclar);
    expect(new Set(all).size).toBe(all.length);
    expect(new Set(all)).toEqual(new Set(Object.keys(T.araclar)));
  });
  it('her hizmet tam bir başlık altında', () => {
    const all = HIZMET_GRUPLARI.flatMap((g) => g.idler);
    expect(all.length).toBe(HIZMET_SIRASI.length);
    expect(new Set(all)).toEqual(new Set(HIZMET_SIRASI));
  });
});

import { GOREVLER } from '../src/data/gorevler';
import { HIZMETLER } from '../src/data/hizmetler';
import { IHTIYAC_HIZMET, OGUT_EYLEM, REFAH_EYLEM } from '../src/data/eylem';
import { SUSLAR } from '../src/data/suslar';

describe('arcade Götür eylemleri (Not 30)', () => {
  const tools = new Set(Object.keys(T.araclar));
  const ok = (e: { arac: string; hizmet?: string; sus?: string }) => {
    expect(tools.has(e.arac)).toBe(true);
    if (e.hizmet) expect(HIZMETLER[e.hizmet as 'park']).toBeDefined();
    if (e.sus) expect(SUSLAR[e.sus as 'cicek']).toBeDefined();
  };
  it('her zincir görevinin bir eylemi var', () => {
    for (const g of GOREVLER) { expect(g.eylem, g.id).toBeDefined(); ok(g.eylem!); }
  });
  it('öğüt, refah ve ihtiyaç eylemleri geçerli', () => {
    for (const e of [...Object.values(OGUT_EYLEM), ...Object.values(REFAH_EYLEM)]) if (e) ok(e);
    for (const id of Object.values(IHTIYAC_HIZMET)) expect(HIZMETLER[id!]).toBeDefined();
  });
});
