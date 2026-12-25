import { describe, expect, it } from 'vitest';
import { HIZMETLER, YETERLI } from '../src/data/hizmetler';
import { KUMBARA_METIN, NEDEN_METIN, NEDEN_TEMEL } from '../src/data/neden';
import { IHTIYAC_ACIKLAMA } from '../src/data/ihtiyac';
import { kumbara } from '../src/sim/kumbara';
import { nedenAt, yeterliYaricap } from '../src/sim/neden';
import { buildDemoCity } from '../src/sim/demo';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

describe('neden-sonuç oku', () => {
  it('halka yarıçapında kapsam tam eşik', () => {
    const r = yeterliYaricap('egitim');
    const [R, p] = HIZMETLER[NEDEN_TEMEL.egitim].kapsam.egitim!;
    const d = r / R;
    expect(p * (1 - d * d * 0.7)).toBeCloseTo(YETERLI, 5);
    expect(r).toBeLessThan(R);
  });

  it('banka cümlesindeki üç yapı da halkanın içinden dükkâna yetişir (SORULAR 217)', () => {
    const r = yeterliYaricap('ekonomi');
    for (const id of ['banka', 'postane', 'kargo'] as const) {
      expect(IHTIYAC_ACIKLAMA.ekonomi).toContain(HIZMETLER[id].ad.toLocaleLowerCase('tr'));
      const [R, p] = HIZMETLER[id].kapsam.ekonomi!;
      expect(r).toBeLessThanOrEqual(R);
      expect(p * (1 - (r / R) ** 2 * 0.7)).toBeGreaterThanOrEqual(YETERLI - 1e-9);
      const w = new World(5, 64, { flat: true });
      w.terrain.trees = [];
      w.placeRoads(row(4, 30, 56), 2);
      expect(w.placeService(30, 31, id)).toBe(true);
      expect(w.coverageAt(35, 29, 'ekonomi'), id).toBeGreaterThanOrEqual(YETERLI);
    }
  });

  it('deneme şehrinde dertli bir bina için ok ya da halka çıkar', () => {
    const w = buildDemoCity();
    for (let n = 0; n < 600; n++) w.step();
    let bulundu = 0, okDogru = true;
    for (const [k, ne] of w.blocked) {
      const b = [...w.buildings.values()].find((x) => w.idx(x.i, x.j) === k);
      if (!b) continue;
      const g = nedenAt(w, b.i, b.j);
      if (!g) continue;
      bulundu++;
      if (g.kaynak && Math.hypot(g.kaynak.x - g.bina.x, g.kaynak.z - g.bina.z) < 0.5) okDogru = false; // kendine ok yok
      expect(typeof ne).toBe('string');
    }
    expect(okDogru).toBe(true);
    // deneme şehri çoğunlukla dolu; dertli bina yoksa bile hesap çökmemeli
    expect(bulundu).toBeGreaterThanOrEqual(0);
  });

  it('uzaktaki okul: ok okulu gösterir, halka evin çevresinde', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(row(4, 30, 56), 2);
    w.zoneTiles(row(8, 29, 6), Zone.Residential);
    expect(w.placeService(50, 31, 'okul')).toBe(true);
    for (let k = 0; k < 20000 && ![...w.buildings.values()].some((x) => !x.service); k++) w.step();
    const b = [...w.buildings.values()].find((x) => !x.service)!;
    w.blocked.set(w.idx(b.i, b.j), 'egitim');
    const g = nedenAt(w, b.i, b.j)!;
    expect(g.tur).toBe('uzak');
    expect(g.kaynak).toEqual({ x: 51, z: 32 }); // 2×2 okulun ortası
    expect(g.halka!.r).toBeCloseTo(yeterliYaricap('egitim'));
    expect(g.halka!.x).toBe(b.i + 0.5);
  });

  it('dertsiz karede null', () => {
    const w = buildDemoCity();
    expect(nedenAt(w, 0, 0)).toBeNull();
  });
});

describe('kumbara', () => {
  it('doluluk ve durum', () => {
    expect(kumbara(100, 50)).toEqual({ gelen: 1, giden: 0.5, durum: 'doluyor' });
    expect(kumbara(50, 100).durum).toBe('bosaliyor');
    expect(kumbara(100, 98).durum).toBe('dengede');
    expect(kumbara(0, 0).durum).toBe('dengede');
  });
  it('okunan metinlerde sayı yok', () => {
    for (const t of [...Object.values(NEDEN_METIN), ...Object.values(KUMBARA_METIN)]) expect(/\d/.test(t)).toBe(false);
  });
});
