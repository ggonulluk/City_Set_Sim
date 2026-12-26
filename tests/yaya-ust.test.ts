import { afterEach, describe, expect, it } from 'vitest';
import { YAYA_UST, YAYA_UST_METIN } from '../src/data/yayaUst';
import { OTOBUS } from '../src/data/otobus';
import { EKONOMI } from '../src/data/ekonomi';
import { World } from '../src/sim/world';
import type { Building } from '../src/sim/world';
import { ustGecis, walkerPose, type Pose, type Walker } from '../src/sim/traffic';
import { yayaUstBagsiz, yayaUstRed } from '../src/sim/yayaUst';
import { evEksik, erisimDetay } from '../src/sim/refah';
import { trafikKurallari } from '../src/sim/rozetler';
import { trafficAdvice } from '../src/sim/advisor';
import { OGUT } from '../src/data/ogutler';
import { findIstek } from '../src/sim/istek';
import { ISTEK_SIRASI, ISTEK_UST_PATIKA } from '../src/data/istekler';
import { GeriAl } from '../src/sim/undo';

const yat = (j: number, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, n) => [a + n, j] as [number, number]);
const dik = (i: number, a: number, b: number) => yat(i, a, b).map(([x, y]) => [y, x] as [number, number]);
const bld = (i: number, j: number) => ({ i, j, w: 1 }) as Building;
const sehir = (tur: number, dikey = false) => {
  const w = new World(3, 40, { flat: true });
  w.placeRoads(dikey ? dik(20, 2, 37) : yat(20, 2, 37), tur);
  const b: Building = { id: 9999, i: 4, j: 4, zone: 1, level: 1, facing: 0, variant: 0, bornTick: 0 };
  w.buildings.set(w.idx(4, 4), b); w.version.buildings++;
  w.step();
  return w;
};
const yol = (w: World, a: Building, b: Building, from: number, to: number): number[] | null =>
  (w.traffic as unknown as { walkPath(a: Building, f: number, b: Building, t: number): number[] | null }).walkPath(a, from, b, to);
const gecitler = (w: World, n: number[]) => n.slice(1).flatMap((b, q) => (w.traffic.crossTile(n[q], b) >= 0 ? [w.traffic.crossTile(n[q], b)] : []));
const yuru = (w: World, nodes: number[], her?: (p: Walker) => void) => {
  const p: Walker = { id: 1, nodes, k: 0, t: 0, cur: nodes[0] >> 2, color: 0, wait: 0, crossing: -1 };
  w.traffic.walkers = [p]; w.traffic.maxWalkers = 1;
  for (let n = 0; n < 4000 && w.traffic.walkers.includes(p); n++) { w.step(); her?.(p); }
  return !w.traffic.walkers.includes(p);
};

afterEach(() => { YAYA_UST.acik = true; YAYA_UST.asansor.acik = true; YAYA_UST.ogret = true; });

describe('yaya üst geçidi (SORULAR 230)', () => {
  it.each([false, true])('bulvarda karşıya üstten geçilir, araçlar durmaz (dikey %s)', (dikey) => {
    const w = sehir(3, dikey), c = (i: number, j: number) => (dikey ? [j, i] : [i, j]) as [number, number];
    const from = w.idx(...c(12, 20));
    expect(w.placeYayaUst(...c(15, 20))).toBe(1);
    const n = yol(w, bld(...c(12, 19)), bld(...c(12, 21)), from, from)!;
    expect(gecitler(w, n)).toEqual([w.idx(...c(15, 20))]);
    let durdu = false, tepe = 0;
    const o: Pose = { x: 0, z: 0, dx: 0, dz: 0 };
    expect(yuru(w, n, (p) => { durdu ||= w.traffic.pedBlocks(w.idx(...c(15, 20))); tepe = Math.max(tepe, walkerPose(w, p, 0, o).ust ?? 0); })).toBe(true);
    expect(durdu).toBe(false);
    expect(tepe).toBe(1);
  });

  it('merdivende konum sıçramaz ve yolun üstünde hep yukarıdadır', () => {
    for (const tur of [3, 8]) for (const dikey of [false, true]) {
      const w = sehir(tur, dikey), k = w.idx(...((dikey ? [20, 15] : [15, 20]) as [number, number]));
      expect(w.placeYayaUst(k % 40, Math.floor(k / 40))).toBe(1);
      const [a, b] = dikey ? [k * 4 + 2, k * 4 + 3] : [k * 4 + 1, k * 4 + 3];
      for (const nodes of [[a, b], [b, a]]) {
        expect(ustGecis(w, nodes[0], nodes[1])).not.toBe(0);
        let once: Pose | null = null;
        for (let n = 0; n <= 200; n++) {
          const o: Pose = { x: 0, z: 0, dx: 0, dz: 0 };
          walkerPose(w, { id: 1, nodes, k: 0, t: n / 200, cur: k, color: 0, wait: 0, crossing: -1 }, 0, o);
          if (once) expect(Math.hypot(o.x - once.x, o.z - once.z)).toBeLessThan(0.03);
          const karsi = Math.abs((dikey ? o.x : o.z) - 20.5);
          if (karsi < 0.38) expect(o.ust).toBe(1); // şeritlerin üstünde yere inmez
          once = o;
        }
      }
    }
  });

  it('otoyolda patika kendiliğinden gelir; iki yaka ilk kez birleşir, otoyol boyunca yürünmez', () => {
    const w = sehir(8);
    w.placeRoads(yat(16, 10, 25), 1); w.placeRoads(yat(24, 10, 25), 1);
    const a = w.idx(12, 16), b = w.idx(12, 24);
    expect(yol(w, bld(12, 15), bld(12, 25), a, b)).toBeNull();
    expect(w.placeYayaUst(15, 20)).toBe(1);
    expect(w.isPath(15, 19) && w.isPath(15, 21)).toBe(true);
    expect(yayaUstBagsiz(w, 15, 20)).toBe(true);
    expect(yol(w, bld(12, 15), bld(12, 25), a, b)).toBeNull(); // patika daha evlere bağlı değil
    w.placePaths([...dik(15, 17, 18), ...dik(15, 22, 23)]);
    expect(yayaUstBagsiz(w, 15, 20)).toBe(false);
    const n = yol(w, bld(12, 15), bld(12, 25), a, b)!;
    expect(gecitler(w, n)).toContain(w.idx(15, 20));
    expect(new Set(n.map((x) => x >> 2).filter((k) => w.roads[k] === 8))).toEqual(new Set([w.idx(15, 20)]));
    expect(yuru(w, n)).toBe(true);
  });

  it('konamayacağı yerlerin nedeni', () => {
    const w = sehir(3);
    w.placeRoads(yat(10, 5, 15), 1);
    w.placeRoads(dik(25, 21, 28), 1);
    const red = (i: number, j: number) => yayaUstRed(w, i, j);
    expect([red(8, 10), red(8, 30), red(25, 20), red(2, 20)]).toEqual(['yol', 'yol', 'duz', 'duz']);
    w.placeDecor([[10, 20]], 'gecit');
    expect(red(10, 20)).toBeNull(); // yaya geçidinin yerine konur
    YAYA_UST.ogret = false;
    expect(red(10, 20)).toBe('gecit');
    YAYA_UST.ogret = true;
    w.placeOtobus(13, 20);
    expect(red(13, 20)).toBe('durak');
    expect(w.placeYayaUst(16, 20)).toBe(1);
    expect([red(16, 20), red(17, 20), red(18, 20)]).toEqual([null, 'yakin', null]); // ikinci dokunuş asansör ekler
    // Karenin üstüne geçit, lamba, durak konmaz
    expect(w.canDecor(16, 20, 'gecit') || w.canDecor(16, 20, 'yolLambasi')).toBe(false);
    expect(w.placeOtobus(16, 20)).toBe(0);
    const o = sehir(8);
    o.placeRoads(yat(21, 8, 9), 1);
    expect(yayaUstRed(o, 30, 20)).toBeNull();
    o.buildings.set(o.idx(30, 21), { id: 5, i: 30, j: 21, zone: 1, level: 1, facing: 0, variant: 0, bornTick: 0 }); o.version.buildings++;
    expect(yayaUstRed(o, 30, 20)).toBe('yan');
  });

  it('yol ya da patika değişince kalkar, para geri gelir, üstündeki yaya otoyolda kalmaz', () => {
    const boz: ((w: World) => void)[] = [
      (w) => { w.bulldoze([[15, 21]]); }, (w) => { w.placeRails(dik(15, 14, 26), 1); w.rails[w.idx(15, 20)] = 1; w.version.rails++; }, (w) => { w.placeRoads(yat(20, 2, 37), 1); }, (w) => { w.bulldoze([[15, 20]]); }, (w) => { w.bulldozeTop([[15, 20]]); },
    ];
    for (const f of boz) {
      const w = sehir(8);
      w.placeYayaUst(15, 20);
      const k = w.idx(15, 20);
      w.traffic.walkers = [{ id: 1, nodes: [k * 4 + 1, k * 4 + 3], k: 0, t: 0.5, cur: k, color: 0, wait: 0, crossing: -1 }];
      f(w); w.step();
      expect(w.yayaUst[k]).toBe(0);
      expect(w.traffic.walkers.some((p) => p.id === 1)).toBe(false);
    }
    // Bulvarda yanına kavşak gelince
    const v = sehir(3);
    v.placeYayaUst(15, 20); v.placeRoads(dik(15, 21, 25), 1); v.step();
    expect(v.yayaUstleri()).toEqual([]);
    expect(v.events.news.some((n) => n.text === YAYA_UST_METIN.haberKalkti)).toBe(true);
    // Bulvar otoyola çevrilince iki yanda patika yoksa kalkar
    const u = sehir(3);
    u.placeYayaUst(15, 20); u.placeRoads(yat(20, 2, 37), 8); u.step();
    expect(u.yayaUstleri()).toEqual([]);
    const w = sehir(8);
    w.mode = 'butce' as World['mode']; w.rekor = 5000; w.money = 1000;
    w.placeYayaUst(15, 20);
    expect(w.money).toBe(1000 - EKONOMI.yol[YAYA_UST.tur]);
    w.bulldozeTop([[15, 20]]);
    expect(w.money).toBe(1000 - EKONOMI.yikim);
  });

  it('Yık önce geçidi kaldırır, altındaki yol kalır', () => {
    const w = sehir(3);
    w.placeYayaUst(15, 20);
    expect(w.bulldozePlan([[15, 20]])!.kat).toBe('yayaUst');
    w.bulldozeTop([[15, 20]]);
    expect(w.roads[w.idx(15, 20)]).toBe(3);
  });

  it('kayıt ve geri al', () => {
    const w = sehir(8), g = new GeriAl();
    g.before(w); w.placeYayaUst(15, 20); g.commit(w);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    y.step();
    expect(y.yayaUstleri()).toEqual([w.idx(15, 20)]);
    const z = g.undo(w)!;
    expect(z.yayaUstleri()).toEqual([]);
    expect(z.isPath(15, 19)).toBe(false);
  });

  it('1900’de yok; kapatılınca eski davranış döner', () => {
    const w = sehir(3), from = w.idx(12, 20);
    w.cag = '1900';
    expect(w.placeYayaUst(15, 20)).toBe(0);
    w.cag = 'gunumuz';
    const eski = yol(w, bld(12, 19), bld(12, 21), from, from);
    w.placeYayaUst(15, 20);
    const d = JSON.parse(JSON.stringify(w.toSave()));
    YAYA_UST.acik = false;
    const y = World.fromSave(d);
    y.step();
    expect(y.yayaUstleri()).toEqual([]);
    expect(yol(y, bld(12, 19), bld(12, 21), from, from)).toEqual(eski);
    expect(y.placeYayaUst(15, 20)).toBe(0);
    expect(OTOBUS.tur).not.toBe(YAYA_UST.tur);
  });
});

describe('üst geçide asansör (SORULAR 230, 2. adım)', () => {
  const butceli = (tur = 3) => { const w = sehir(tur); w.mode = 'butce' as World['mode']; w.rekor = 5000; w.money = 1000; return w; };

  it('ikinci dokunuş asansör ekler, üçüncüsü olmaz; yıkınca iki ücret de geri gelir', () => {
    for (const tur of [3, 8]) {
      const w = butceli(tur), k = w.idx(15, 20);
      w.placeYayaUst(15, 20); w.step();
      const para = w.money;
      expect(w.placeYayaUst(15, 20)).toBe(1);
      expect([w.yayaUst[k], para - w.money, yayaUstRed(w, 15, 20)]).toEqual([2, EKONOMI.asansor, 'var']);
      expect(w.placeYayaUst(15, 20)).toBe(0);
      w.step();
      expect(w.yayaUst[k]).toBe(2);
      const once = w.money;
      w.bulldozeTop([[15, 20]]);
      expect(w.money - once).toBe(EKONOMI.yol[YAYA_UST.tur] + EKONOMI.asansor - EKONOMI.yikim);
    }
    const w = butceli(); w.placeYayaUst(15, 20); w.money = 50;
    expect([w.placeYayaUst(15, 20), w.yayaUst[w.idx(15, 20)], w.money]).toEqual([0, 1, 50]);
  });

  it('yalnızca asansörlüsü Herkes için puanına ve rozete sayılır', () => {
    const w = sehir(3), ev: Building = { id: 7000, i: 15, j: 19, zone: 1, level: 1, facing: 0, variant: 0, bornTick: 0 };
    w.buildings.set(w.idx(15, 19), ev); w.version.buildings++;
    w.placeYayaUst(15, 20);
    const once = erisimDetay(w, [ev]).kismi;
    expect(evEksik(w, 15, 19)).toContain('gecit');
    expect(trafikKurallari(w).gecit).toBe(0);
    w.placeYayaUst(15, 20);
    expect(evEksik(w, 15, 19)).not.toContain('gecit');
    expect(erisimDetay(w, [ev]).kismi).toBeCloseTo(once + 1 / 3);
    expect(trafikKurallari(w).gecit).toBe(1);
  });

  it('asansöre binen yaya sıçramaz, yolun üstünde hep yukarıdadır, yerinde düşey çıkar', () => {
    for (const tur of [3, 8]) {
      const w = sehir(tur), k = w.idx(15, 20);
      w.placeYayaUst(15, 20); w.placeYayaUst(15, 20);
      for (const nodes of [[k * 4 + 1, k * 4 + 3], [k * 4 + 3, k * 4 + 1]]) {
        let once: Pose | null = null, dusey = 0;
        for (let n = 0; n <= 400; n++) {
          const o: Pose = { x: 0, z: 0, dx: 0, dz: 0 };
          walkerPose(w, { id: YAYA_UST.asansor.her, nodes, k: 0, t: n / 400, cur: k, color: 0, wait: 0, crossing: -1 }, 0, o);
          if (once) {
            const yatay = Math.hypot(o.x - once.x, o.z - once.z);
            expect(yatay).toBeLessThan(0.03);
            if (yatay < 1e-9 && o.ust !== once.ust) dusey++;
          }
          if (Math.abs(o.z - 20.5) < 0.38) expect(o.ust).toBe(1);
          expect(Math.hypot(o.dx, o.dz)).toBeGreaterThan(0);
          once = o;
        }
        expect(dusey).toBeGreaterThan(20);
      }
    }
  });

  it('kayıt, geri al, 1950 ve kapatma', () => {
    const w = sehir(3), g = new GeriAl(), k = w.idx(15, 20);
    w.placeYayaUst(15, 20);
    g.before(w); w.placeYayaUst(15, 20); g.commit(w);
    const d = JSON.parse(JSON.stringify(w.toSave()));
    expect(World.fromSave(d).yayaUst[k]).toBe(2);
    expect(g.undo(w)!.yayaUst[k]).toBe(1);
    YAYA_UST.asansor.acik = false;
    const y = World.fromSave(d);
    expect([y.yayaUst[k], y.placeYayaUst(15, 20), yayaUstRed(y, 15, 20)]).toEqual([1, 0, 'cag']);
    YAYA_UST.asansor.acik = true;
    y.cag = '1950';
    expect([y.placeYayaUst(15, 20), yayaUstRed(y, 15, 20)]).toEqual([0, 'cag']);
  });
});

describe('üst geçidi öğretme (SORULAR 230, 3. adım)', () => {
  const ogut = (w: World) => trafficAdvice(w).map((o) => o.tur);
  const tikali = (tur: number) => { // geçidin yanında kuyruk
    const w = sehir(tur);
    w.placeDecor([[15, 20]], 'gecit');
    expect(w.crossings[w.idx(15, 20)]).toBe(1);
    w.traffic.load[w.idx(16, 20)] = 1;
    return w;
  };

  it('danışman tıkanan geçit bulvardaysa üst geçit önerir, geçidin yerini gösterir', () => {
    const w = tikali(3), o = trafficAdvice(w).find((x) => x.tur === 'ustGecitAsansor')!;
    expect([o.i, o.j]).toEqual([15, 20]);
    w.cag = '1950';
    expect(ogut(w)).toContain('ustGecit');
    expect(OGUT.ustGecit.cozumler.join()).not.toContain('asansör');
    w.cag = '1900';
    expect(ogut(w)).toContain('gecit');
    expect(ogut(tikali(2))).toContain('gecit'); // caddeye üst geçit konmaz
    YAYA_UST.ogret = false;
    expect(ogut(tikali(3))).toContain('gecit');
  });

  it('üst geçit yaya geçidinin yerine konur, öğüt kalkar, geri al geçidi getirir', () => {
    const w = tikali(3), k = w.idx(15, 20), g = new GeriAl();
    g.before(w); expect(w.placeYayaUst(15, 20)).toBe(1); g.commit(w);
    expect([w.yayaUst[k], w.crossings[k]]).toEqual([1, 0]);
    expect(ogut(w).some((t) => t.startsWith('ustGecit') || t === 'gecit')).toBe(false);
    w.step();
    expect(w.yayaUst[k]).toBe(1);
    const e = g.undo(w)!;
    expect([e.yayaUst[k], e.crossings[k]]).toEqual([0, 1]);
  });

  const iste = (w: World) => { const g = findIstek(w, ISTEK_SIRASI.filter((x) => x !== 'ustGecit')); return g?.durum?.id === 'ustGecit' ? g : null; };
  const kopuk = (evJ: number, dukkanJ: number, tur = 8) => {
    const w = sehir(tur);
    for (let i = 14; i < 18; i++) for (const [j, zone] of [[evJ, 1], [dukkanJ, 2]] as const) w.buildings.set(w.idx(i, j), { id: 8000 + w.idx(i, j), i, j, zone, level: 1, facing: 0, variant: 0, bornTick: 0 });
    w.version.buildings++;
    return w;
  };

  it('istek yalnızca iki yakası kopuk otoyolda gelir, iki uç bağlanınca biter', () => {
    expect(iste(kopuk(17, 17))).toBeNull(); // hepsi aynı yanda
    expect(iste(kopuk(17, 23, 3))).toBeNull(); // bulvar
    const w = kopuk(17, 23), g = iste(w)!, [i, j] = g.yer!;
    expect(j).toBe(20);
    expect(yayaUstRed(w, i, j)).toBeNull();
    expect([g.olc(w), g.eylem]).toEqual([0, { arac: 'yol', yol: YAYA_UST.tur }]);
    w.placeYayaUst(i, j); w.tick += 10;
    expect([g.olc(w), g.eylem, g.neden]).toEqual([0, { arac: 'patika' }, ISTEK_UST_PATIKA]);
    w.placePaths([[i, 18], [i, 22]]); w.tick += 10;
    expect(g.olc(w)).toBe(1);
    expect(iste(w)).toBeNull();
    const y = kopuk(23, 17);
    expect(iste(y)).not.toBeNull();
    YAYA_UST.ogret = false; expect(iste(y)).toBeNull(); YAYA_UST.ogret = true;
    y.cag = '1900'; expect(iste(y)).toBeNull();
  });
});
