import { describe, expect, it } from 'vitest';
import { World, Zone, TICKS_PER_HOUR } from '../src/sim/world';
import { bosSimgeler, yolaUzak } from '../src/sim/bosBolge';
import { findProblem } from '../src/sim/problems';
import { BOS_BOLGE } from '../src/data/bosBolge';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Yol 30. satırda; 29. satır yola yakın, 20. satır uzak ev bölgesi. */
function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 12), Zone.Residential);
  w.zoneTiles(row(14, 20, 4), Zone.Residential);
  return w;
}
const isYok = (w: World) => { w.demand = { r: -0.4, c: 0.5, i: 0.5, why: { r: ['isYok'], c: ['alisveris'], i: ['isArayan'] } }; };

describe('boş kalan bölge (Not 59)', () => {
  it('neden: yol uzak önce, sonra talebin en önemli eksi nedeni', () => {
    const w = town();
    expect(w.bosNeden(14, 20)).toBe('yolUzak');
    expect(w.bosNeden(14, 29)).toBeNull(); // talep artı: çıkabilir
    isYok(w);
    expect(w.bosNeden(14, 29)).toBe('isYok');
    w.demand.why!.r = ['trafik', 'isVar'];
    expect(w.bosNeden(14, 29)).toBe('trafik');
    w.demand.why!.r = ['isVar', 'vergiYuksek'];
    expect(w.bosNeden(14, 29)).toBe('vergiYuksek');
    w.demand.c = -0.2;
    w.demand.why!.c = ['dukkanBol'];
    expect(w.talepEngel(Zone.Commercial)).toBe('dukkanBol');
    expect(w.talepEngel(Zone.Industrial)).toBeNull();
    expect(w.bosNeden(5, 5)).toBeNull(); // bölge yok
  });

  it('yola uzak kareler ayrılır (boyarken kırmızı)', () => {
    const w = town();
    expect(yolaUzak(w, [[14, 29], [14, 26], [14, 27], [14, 20]])).toEqual([[14, 26], [14, 20]]);
  });

  it('simge: yalnızca uzun süredir boş ve nedenli karelerde, hücrede bir tane', () => {
    const w = town();
    isYok(w);
    expect(bosSimgeler(w)).toEqual([]); // yeni boyandı
    w.tick += BOS_BOLGE.simgeSaat * TICKS_PER_HOUR + 1;
    const s = bosSimgeler(w);
    const hucre = new Set(s.map((x) => `${Math.floor(x.i / 4)},${Math.floor(x.j / 4)}`));
    expect(hucre.size).toBe(s.length);
    expect(s.filter((x) => x.j === 20).every((x) => x.neden === 'yolUzak')).toBe(true);
    expect(s.filter((x) => x.j === 29).every((x) => x.neden === 'isYok')).toBe(true);
    expect(s.filter((x) => x.j === 29).length).toBe(4); // 14..25 = 4 hücre (3..6)
    // Bina çıkınca o kare sayılmaz
    for (let k = 0; k < 12; k++) w.placeBuilding(14 + k, 29, 1);
    expect(bosSimgeler(w).filter((x) => x.j === 29)).toEqual([]);
    // Talep artıya dönünce yalnızca yol uzak kalır
    w.demand.r = 0.3;
    expect(bosSimgeler(w).length).toBe(2); // 14..17 = 2 hücre
    expect(bosSimgeler(w).every((x) => x.neden === 'yolUzak')).toBe(true);
  });

  it('sorun görevi: ev talebi iş yüzünden saatlerdir eksi, evler boş → dükkân boya (yalnızca Arcade)', () => {
    const w = town();
    isYok(w);
    w.evTalepEksi = BOS_BOLGE.gorevSaat - 1;
    expect(findProblem(w, null, new Set())?.tur).not.toBe('talep');
    w.evTalepEksi = BOS_BOLGE.gorevSaat;
    const p = findProblem(w, null, new Set())!;
    expect(p.tur).toBe('talep');
    expect(p.eylem).toEqual({ arac: 'ticaret' });
    expect(p.olc(w)).toBe(0);
    w.demand.r = 0.2;
    expect(p.olc(w)).toBe(1);
    w.demand.r = -0.4;
    w.zincirZor = true; // Sim yardımı: görev yok
    expect(findProblem(w, null, new Set())?.tur).not.toBe('talep');
  });

  it('ev talebi eksi sayacı saatte bir artar, artıya dönünce sıfırlanır', () => {
    const w = town();
    w.step();
    while (w.tick % TICKS_PER_HOUR !== 0) w.step();
    // Gerçek talep: nüfus yok, iş yok → artı
    expect(w.evTalepEksi).toBe(0);
  });
});
