import { describe, expect, it } from 'vitest';
import { SURUS } from '../src/data/surus';
import { buildDemoCity } from '../src/sim/demo';
import { World } from '../src/sim/world';
import { cikislar, geziYerleri, okTusu, Surus, surulur, surusGecer, surusSart, turKur, type SurusHedef } from '../src/sim/surus';
import { isikli } from '../src/sim/world';

/** Düz arazide el yapımı yol: # yol, . boş. */
function harita(satir: string[]): World {
  const w = new World(5, 64, { flat: true });
  w.roads.fill(0); w.paths.fill(0); w.buildings.clear();
  satir.forEach((s, j) => [...s].forEach((c, i) => { if (c === '#') w.roads[w.idx(i + 10, j + 10)] = 1; if (c === ':') w.paths[w.idx(i + 10, j + 10)] = 1; }));
  w.version.roads++; w.version.paths++;
  return w;
}
const yer = (w: World, i: number, j: number) => w.idx(i + 10, j + 10);
const hedef = (k: number): SurusHedef => ({ key: k, i: 0, j: 0, hizmet: 'park', kapi: new Set([k]), gezildi: false });

describe('sürüş (SORULAR 222)', () => {
  it('deneme şehrinde şart sağlanır, tur üç ayrı yer verir', () => {
    const w = buildDemoCity(), s = surusSart(w);
    expect(s.tamam).toBe(true);
    const t = turKur(w, 32, 32)!;
    expect(new Set(t.hedefler.map((h) => h.key)).size).toBe(3);
    const t2 = turKur(w, 32, 32, new Set(t.hedefler.map((h) => h.key)))!;
    if (geziYerleri(w).length >= 6) expect(t2.hedefler.some((h) => t.hedefler.some((x) => x.key === h.key))).toBe(false);
  });

  it('boş şehirde kilitli', () => { expect(surusSart(new World(5, 64, { flat: true })).tamam).toBe(false); });

  it('kavşakta seçilene kadar bekler, seçilince o yöne gider', () => {
    const w = harita(['..#..', '..#..', '#####', '..#..']);
    const s = new Surus(w, yer(w, 0, 2), [hedef(yer(w, 2, 0))]);
    const olay = Array.from({ length: 60 }, () => s.adim(0.1)).flat();
    expect(olay).toEqual(['yon']);
    expect(s.kare).toBe(yer(w, 1, 2)); expect(s.bekle).toBe('yon');
    expect(s.secenekler).toHaveLength(3);
    expect(s.sec(yer(w, 4, 4))).toBe(false);
    expect(s.sec(yer(w, 2, 1))).toBe(true);
    const son = Array.from({ length: 40 }, () => s.adim(0.1)).flat();
    expect(son).toEqual(['bitti']);
  });

  it('önceden seçilen yönde durmadan geçer; dokunulan yere kendisi gider, gerekirse döner', () => {
    const w = harita(['..#..', '..#..', '#####', '..#..']);
    const s = new Surus(w, yer(w, 0, 2), [hedef(yer(w, 2, 0)), hedef(yer(w, 0, 2))]);
    for (let n = 0; n < 12; n++) s.adim(0.1);
    s.sec(yer(w, 2, 1));
    const o = Array.from({ length: 40 }, () => s.adim(0.1)).flat();
    expect(o).toEqual(['bitti']);
    s.bitti = false;
    expect(s.git(new Set([yer(w, 0, 2)]))).toBe(true);
    expect(Array.from({ length: 90 }, () => s.adim(0.1)).flat()).not.toContain('yon');
    expect(s.git(new Set([yer(w, 30, 30)]))).toBe(false);
  });

  it('yoldan sapan patika durdurmaz ama seçilebilir; çıkmazda döner, sıçramaz', () => {
    const w = harita(['..:..', '#####']);
    const s = new Surus(w, yer(w, 0, 1), [hedef(yer(w, 2, 0))]);
    let en = 0, x = s.konum.x, z = s.konum.z, gordu = false;
    for (let n = 0; n < 300; n++) {
      const o = s.adim(0.05); expect(o).not.toContain('yon');
      if (s.sonra === yer(w, 2, 1) && s.karar) gordu = true;
      en = Math.max(en, Math.hypot(s.konum.x - x, s.konum.z - z)); x = s.konum.x; z = s.konum.z;
    }
    expect(gordu).toBe(true);
    expect(en).toBeLessThan(0.2);
  });

  it('otoyola girmez, tek yönün tersine gitmez', () => {
    const w = harita(['#####']);
    w.roads[yer(w, 3, 0)] = 8;
    expect(surulur(w, yer(w, 3, 0))).toBe(false);
    expect(cikislar(w, yer(w, 1, 0), yer(w, 2, 0))).toEqual([]);
    const d = buildDemoCity();
    let n = 0;
    for (let k = 0; k < d.tekYon.length; k++) if (d.tekYon[k] && d.roads[k]) for (const b of [k + 1, k - 1, k + d.size, k - d.size]) if (d.tekYon[b] === d.tekYon[k] && surulur(d, b) && surulur(d, k)) { n++; expect(surusGecer(d, k, b) && surusGecer(d, b, k)).toBe(false); }
    expect(n).toBeGreaterThan(0);
  });

  it('kırmızı ışıkta kavşağa girmez; yol yıkılınca gezi biter', () => {
    const w = buildDemoCity(), t = turKur(w, 32, 32)!;
    let gecis = 0, isikGecis = 0, bekledi = 0;
    for (let tur = 0; tur < 12; tur++) {
      const tt = turKur(w, 10 + tur * 4, 60 - tur * 4)!;
      const s = new Surus(w, tt.bas, tt.hedefler);
      let bitti = false;
      for (let n = 0; n < 4000 && !bitti; n++) {
        if (n % 2 === 0 || n % 3 === 0) w.step();
        const h = s.hedefler.find((x) => !x.gezildi)!;
        if (!s.rota.length && !s.git(h.kapi)) break;
        const once = s.kare, sonra = s.sonra;
        for (const o of s.adim(0.1)) { if (o === 'bitti') bitti = true; if (o === 'isik') bekledi++; }
        if (s.kare !== once && s.kare === sonra) {
          gecis++; expect(surulur(w, s.kare)).toBe(true);
          if (isikli(w.junctions[s.kare]) && w.isJunction(s.kare % w.size, Math.floor(s.kare / w.size))) { isikGecis++; expect(w.traffic.lightAxis(s.kare)).toBe(Math.abs(s.kare - once) === w.size ? 0 : 1); }
        }
      }
      expect(bitti).toBe(true);
    }
    expect(gecis).toBeGreaterThan(100); expect(isikGecis).toBeGreaterThan(0); expect(bekledi).toBeGreaterThan(0);
    const s = new Surus(w, t.bas, t.hedefler);
    s.adim(0.1);
    w.roads[s.kare] = 0; w.paths[s.kare] = 0; w.version.roads++;
    expect(s.adim(0.1)).toEqual(['yolBitti']);
  });

  it('dört yön her bakış açısında dört ayrı tuşa düşer', () => {
    for (let a = -10; a < 10; a += 0.1) expect(new Set([[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, z]) => okTusu(x, z, a))).size).toBe(4);
    expect(new Set([[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, z]) => okTusu(x, z, Math.PI / 4))).size).toBe(4);
    expect(okTusu(0, -1, 0)).toBe(0); expect(okTusu(1, 0, 0)).toBe(1);
  });

  it('varılan yerin sevinci üst üste binmez', () => {
    const w = buildDemoCity(); w.sevincEkle(5, 5);
    expect(w.sevincVar(5, 5)).toBe(true); expect(w.sevincVar(6, 5)).toBe(false);
    expect(SURUS.acik).toBe(true);
  });
});
