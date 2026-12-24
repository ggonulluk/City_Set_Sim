import { describe, expect, it } from 'vitest';
import { AKADEMI } from '../src/data/akademi';
import { DERS_SIRASI, TURLAR, TUR_SIRASI } from '../src/data/ogren';
import { dersAcik, ogrenHtml } from '../src/ui/ogrenKart';

describe('🎓 Öğren kartı', () => {
  const d = { turlar: ['kurma'], dersler: new Set(['tarim']), akilliVar: true, menuSoz: true };

  it('bütün akademi dersleri ve turlar listededir (yeni ders unutulmasın)', () => {
    expect([...DERS_SIRASI].sort()).toEqual(Object.keys(AKADEMI).sort());
    expect([...TUR_SIRASI].sort()).toEqual(Object.keys(TURLAR).sort());
  });

  it('bitenler ✓ alır', () => {
    const h = ogrenHtml(d);
    expect(h.match(/✓/g)).toHaveLength(2);
    expect(h).toContain('data-dersac="tarim" class="osec ok"');
    expect(h).toContain('data-turac="kurma" class="osec ok"');
  });

  it('akıllı ışık dersi eski çağda soluktur ve nedenini yazar', () => {
    expect(dersAcik('sinyal', { akilliVar: false })).toBe(false);
    expect(dersAcik('trafik', { akilliVar: false })).toBe(true);
    expect(ogrenHtml({ ...d, akilliVar: false })).toContain('data-dersac="sinyal" class="osec soluk"');
  });

  it('turlar kısadır ve yön söylemez', () => {
    for (const t of Object.values(TURLAR)) {
      expect(t.duraklar.length).toBeLessThanOrEqual(5);
      for (const x of t.duraklar) expect(x.metin).not.toMatch(/\b(sol|sağ|üst|alt|yukarı|aşağı)/i);
    }
  });
});
