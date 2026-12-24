import { describe, expect, it } from 'vitest';
import { OYUN_TURLERI, OYUN_TURU, TUR_METIN, turOf, turSozu, yasTuru } from '../src/data/oyunTuru';
import { YASLAR } from '../src/data/yas';
import { turKartlari } from '../src/ui/turKart';

describe('oyun türü (SORULAR 200)', () => {
  it('üç tür iki ayarın ayrı birleşimleridir; Sim + Serbest’in karşılığı yoktur', () => {
    for (const t of OYUN_TURLERI) expect(turOf(OYUN_TURU[t].mod, OYUN_TURU[t].yardim)).toBe(t);
    expect(turOf('serbest', 'sim')).toBeNull();
  });

  it('her yaşın önerdiği tür ayrıdır', () => {
    expect(YASLAR.map(yasTuru)).toEqual(['serbest', 'baskan', 'usta']);
  });

  it('kartlar: tek seçili, tek öneri; ikisi farklı olabilir', () => {
    const h = turKartlari('usta', 'baskan');
    expect(h.match(/data-tur=/g)).toHaveLength(3);
    expect(h.match(/class="active"/g)).toHaveLength(1);
    expect(h).toMatch(/data-tur="usta" class="active"/);
    expect(h.split(TUR_METIN.onerilen)).toHaveLength(2);
    expect(turKartlari(null, null)).not.toMatch(/active|<em>/);
  });

  it('okunan hâlde ad ayrı cümledir, sayı yoktur', () => {
    for (const t of OYUN_TURLERI) { expect(turSozu(t)).toContain(`${TUR_METIN.ad[t]}. `); expect(turSozu(t)).not.toMatch(/\d/); }
  });
});
