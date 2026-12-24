import { describe, expect, it } from 'vitest';
import { AKADEMI, AKADEMI_METIN } from '../src/data/akademi';
import { ISTEK, ISTEK_SIRASI } from '../src/data/istekler';
import { SU } from '../src/data/su';
import { buildDemoCity } from '../src/sim/demo';
import { findIstek } from '../src/sim/istek';
import { MapEditor } from '../src/sim/mapEdit';
import { agacliKare, enSikOrman, ormanYeri, temizHava } from '../src/sim/orman';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';
import { dersAdimBitti, dersEngel, type DersDurum } from '../src/ui/ders';

const istek = (w: World) => { const g = findIstek(w, ISTEK_SIRASI.filter((x) => x !== 'orman')); return g?.durum?.id === 'orman' ? g : null; };
const dik = (w: World, [i, j]: [number, number], r = 3) => {
  new MapEditor(w.terrain, 1, w.editGuard).paint('orman', i, j, r);
  w.afterTerraform(true);
};

describe('orman (Not 117)', () => {
  it('uygun yer şehrin ve planların dışında, geniş boş çayır', () => {
    const w = buildDemoCity(), [i, j] = ormanYeri(w)!;
    for (let y = j - 3; y <= j + 3; y++) for (let x = i - 3; x <= i + 3; x++) {
      const k = w.idx(x, y);
      expect(w.roads[k] || w.zones[k] || w.plan.kare[k] || (w.buildingAt(x, y) ? 1 : 0)).toBe(0);
    }
    const n = agacliKare(w);
    dik(w, [i, j]);
    expect(agacliKare(w) - n).toBeGreaterThanOrEqual(ISTEK.orman);
    expect(enSikOrman(w)).not.toBeNull();
    const cayirsiz = new World(1, 40, { flat: true });
    cayirsiz.terrain.tiles.fill(0);
    expect(ormanYeri(cayirsiz)).toBeNull();
  });

  it('istek orman azken gelir, dikince biter; kayıt ve geri al ilerlemeyi korur', () => {
    const w = buildDemoCity();
    expect(w.ormanPayi).toBeLessThan(SU.orman.esik);
    const g = istek(w)!;
    expect(g.eylem).toEqual({ arac: 'arazi', firca: 'orman' });
    expect(g.olc(w)).toBe(0);
    dik(w, g.yer!, 1.5);
    w.tick += 10;
    const ara = g.olc(w);
    expect(ara).toBeGreaterThan(0);
    expect(ara).toBeLessThan(g.hedef);
    w.missions.problem = g;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(findIstek(y, [], y.missions.istekYarim)!.olc(y)).toBe(ara);
    const ga = new GeriAl();
    ga.before(w); ga.commit(w);
    const u = ga.undo(w)!;
    expect(findIstek(u, [], u.missions.istekYarim)!.olc(u)).toBe(ara);
    dik(w, g.yer!, 5);
    w.tick += 10;
    expect(g.olc(w)).toBeGreaterThanOrEqual(g.hedef);
  });

  it('orman çoksa istek gelmez', () => {
    const w = buildDemoCity();
    Object.defineProperty(w, 'ormanPayi', { get: () => SU.orman.esik });
    expect(istek(w)).toBeNull();
  });

  it('orman havası mutluluğu biraz artırır, ağaç kesilince geçer; tek başına parkın yerini tutmaz', () => {
    const w = new World(1, 40, { flat: true });
    w.terrain.trees = [];
    expect(w.coverageAt(20, 20, 'mutluluk')).toBe(0);
    dik(w, [22, 20]);
    expect(temizHava(w)(20, 20)).toBe(true);
    expect(w.coverageAt(20, 20, 'mutluluk')).toBeCloseTo(SU.orman.hava.mutluluk, 5);
    expect(w.coverageAt(5, 5, 'mutluluk')).toBe(0);
    expect(w.needMet({ i: 20, j: 20 } as never, 'mutluluk')).toBe(false);
    new MapEditor(w.terrain, 1, w.editGuard).paint('temizle', 22, 20, 5);
    w.afterTerraform(true);
    expect(w.coverageAt(20, 20, 'mutluluk')).toBe(0);
  });

  it('ders: sayısız cümleler; yeterince ağaç dikilince biter, çayır yoksa Tamam ile geçilir', () => {
    const d = AKADEMI.orman, dene = d.adimlar[d.adimlar.length - 1];
    for (const s of [...d.adimlar.map((a) => a.metin), d.bitti, d.gunluk, AKADEMI_METIN.cayirYok]) expect(s).not.toMatch(/\d/);
    let agac = 100, cayir = true;
    const durum: DersDurum = { sudepo: () => 0, sudepoHazir: () => true, isik: () => 0, isiksizVar: () => true, duzenli: () => 0, kavsakVar: () => true, ambar: () => 0, koyHazir: () => true, agac: () => agac, cayirVar: () => cayir };
    expect(dersEngel(dene, durum)).toBeNull();
    agac = 105;
    expect(dersAdimBitti(dene, durum, 100)).toBe(false);
    agac = 100 + dene.artis!;
    expect(dersAdimBitti(dene, durum, 100)).toBe(true);
    cayir = false;
    expect(dersEngel(dene, durum)).toBe(AKADEMI_METIN.cayirYok);
  });
});
