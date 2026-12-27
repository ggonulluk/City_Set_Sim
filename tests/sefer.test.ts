import { afterEach, describe, expect, it } from 'vitest';
import { Ray } from '../src/data/raylar';
import { SEFER, SEFER_METIN } from '../src/data/sefer';
import { turizm } from '../src/sim/refah';
import { walkerPose, type Walker } from '../src/sim/traffic';
import { World, Zone } from '../src/sim/world';
import { durakAnahtar } from '../src/sim/yolcu';

const sira = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const sutun = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);
const duz = () => { const w = new World(5, 64, { flat: true }); w.mode = 'serbest'; return w; };
const kos = (w: World, sn: number, f?: () => void) => { for (let k = 0; k < sn * 10; k++) { w.step(); f?.(); } };
const hat = (w: World) => w.railNet.activeLines[0];
/** Durulan istasyonların sırası (ilk tren). */
const duruslar = (w: World, sn: number) => {
  const l: number[] = [], id = (w.railNet.refresh(), w.railNet.trains[0].id);
  let son = -1;
  kos(w, sn, () => { const t = w.railNet.trains.find((x) => x.id === id)!, k = t.gizli ? -2 : t.durak ?? -1; if (k !== son && k !== -1) l.push(k === -2 ? -2 : k % 64); son = k; });
  return l;
};
/** Kenara uzanan hat: evler solda, dükkânlar sağda, yol rayın yanında. */
const kenarli = (durak: number[]) => {
  const w = duz();
  w.placeRoads(sira(2, 32, 50), 2);
  w.placeRails(sira(0, 31, 46), Ray.Tren);
  for (const i of durak) expect(w.placeStop(i, 31)).toBe(true);
  w.zoneTiles(sira(12, 33, 6), Zone.Residential); w.zoneTiles(sira(34, 33, 6), Zone.Commercial);
  for (let k = 0; k < 6; k++) { w.placeBuilding(12 + k, 33, 3); w.placeBuilding(34 + k, 33, 3); }
  w.tick = 300;
  return w;
};

afterEach(() => { SEFER.acik = true; SEFER.aralikHep = true; });

describe('tren seferleri (SORULAR 241)', () => {
  it('tren gardan çıkar, duraklara uğrar, garda biter', () => {
    const w = duz();
    w.placeRails(sira(10, 20, 31), Ray.Tren);
    w.placeStop(25, 20); w.placeStop(38, 20); w.placeService(11, 21, 'trenGari');
    expect(hat(w).garIdx.map((n) => hat(w).route[n] % 64)).toEqual([12]);
    expect(duruslar(w, 60).filter((x) => x >= 0).slice(0, 5)).toEqual([12, 25, 38, 25, 12]);
  });

  it('gar ortadaysa her iki yana gardan çıkar; öteki duraklar trensiz kalmaz', () => {
    const w = duz();
    w.placeRails(sira(10, 20, 31), Ray.Tren);
    w.placeStop(12, 20); w.placeStop(38, 20); w.placeService(23, 21, 'trenGari');
    expect(duruslar(w, 70).filter((x) => x >= 0).slice(0, 5)).toEqual([24, 38, 24, 12, 24]);
  });

  it('gar yoksa ve ray kenara uzanıyorsa tren dışarıdan gelir, uğrar, iki uç da açıksa öbür uçtan çıkar', () => {
    const w = duz();
    w.placeRails(sira(0, 20, 64), Ray.Tren);
    expect(w.railNet.disBagli).toBe(false); // durak yok, tren uğramaz
    w.placeStop(20, 20); w.placeStop(40, 20);
    expect(hat(w).dis).toEqual([true, true]);
    expect(w.events.news.filter((n) => n.text === SEFER_METIN.baglandi).length).toBe(1);
    const d = duruslar(w, 60).filter((x, n, a) => x !== a[n - 1]);
    const n = d.indexOf(-2, 1);
    expect([[20, 40], [40, 20]]).toContainEqual(d.slice(n - 2, n));
  });

  it('gardan aralıklı çıkarlar: aynı yöne giden trenler üst üste binmez', () => {
    const w = duz();
    w.placeRails(sira(4, 20, 50), Ray.Tren);
    w.placeStop(25, 20); w.placeService(5, 21, 'trenGari'); w.placeService(48, 21, 'trenGari');
    w.railNet.refresh();
    expect(w.railNet.trains.length).toBeGreaterThan(1);
    w.railNet.trains.forEach((t) => { t.wait = 0.5; }); // hepsi bir anda çıkmak istese de
    let ust = 0;
    kos(w, 200, () => {
      const a = w.railNet.trains.filter((t) => !t.gizli && t.wait <= 0 && t.durak === undefined);
      if (a.some((x) => a.some((y) => x.id < y.id && x.dir === y.dir && Math.abs(x.s - y.s) < 2))) ust++;
    });
    expect(ust).toBe(0);
  });

  it('tek uç açıksa son duraktan döner; tek durakla da çalışır; tek duraklı kapalı hat çalışmaz', () => {
    const w = duz();
    w.placeRails(sira(0, 20, 30), Ray.Tren);
    w.placeStop(10, 20); w.placeStop(25, 20);
    expect(duruslar(w, 45).filter((x, n, a) => x !== a[n - 1]).slice(0, 5)).toEqual([-2, 10, 25, 10, -2]);
    const t = duz();
    t.placeRails(sutun(20, 0, 12), Ray.Tren); t.placeStop(20, 8);
    expect(hat(t).route.length).toBe(9);
    const k = duz();
    k.placeRails(sutun(20, 5, 12), Ray.Tren); k.placeStop(20, 8);
    expect(k.railNet.activeLines.length).toBe(0);
  });

  it('gar + dışarı: gardan çıkar, dışarı gider, dönünce garda biter', () => {
    const w = duz();
    w.placeRails(sira(0, 20, 40), Ray.Tren);
    w.placeStop(15, 20); w.placeService(30, 21, 'trenGari');
    expect(duruslar(w, 60).filter((x, n, a) => x !== a[n - 1]).slice(0, 7)).toEqual([-2, 31, 15, -2, 15, 31, 15]);
  });

  it('kenar boyunca giden ray, tramvay ve metro dışarı bağlanmaz; dışarı açılmak hiçbir durağı trensiz bırakmaz', () => {
    const w = duz();
    w.placeRails(sira(5, 0, 30), Ray.Tren); w.placeStop(8, 0); w.placeStop(30, 0);
    expect(hat(w).dis).toEqual([false, false]);
    const m = duz();
    m.placeRails(sira(0, 20, 30), Ray.Metro); m.placeStop(5, 20); m.placeStop(20, 20);
    expect(hat(m).dis).toEqual([false, false]);
    const c = duz(); // çatal: kenara giden kol iki duraklı yolu bölmesin
    c.placeRails(sira(10, 20, 30), Ray.Tren); c.placeRails(sutun(25, 0, 20), Ray.Tren);
    for (const i of [12, 18, 32, 38]) c.placeStop(i, 20);
    expect(hat(c).stopIdx.length).toBe(4);
  });

  it('vagonlar kenardan sırayla girer; konum sıçramaz', () => {
    const w = duz();
    w.placeRails(sira(0, 20, 30), Ray.Tren); w.placeStop(10, 20);
    const son = new Map<number, number>(); let adim = 0, tek = 0;
    kos(w, 60, () => {
      const t = w.railNet.trains[0], g = [0, 0.42, 0.84].map((b) => !w.railNet.gizliMi(t, b, 1));
      if (g.some(Boolean) && !g.every(Boolean)) tek++;
      g.forEach((v, n) => {
        const x = w.railNet.pose(t, n * 0.42, 1)[0];
        if (v) { expect(x).toBeGreaterThanOrEqual(0); if (son.has(n) && t.durak === undefined) adim = Math.max(adim, Math.abs(x - son.get(n)!)); son.set(n, x); } else son.delete(n);
      });
    });
    expect(tek).toBeGreaterThan(0);
    expect(adim).toBeLessThan(0.9); // uçta baş değişir (tren boyu)
  });

  it('dışarıdan gelen konuklar iner; dışarı giden biner; kimse haritadan çıkan trende kalmaz', () => {
    const w = kenarli([14, 36]), a = durakAnahtar(w.idx(14, 31), 1), amac = new Set<string>(), P = { x: 0, z: 0, dx: 0, dz: 0 };
    let kalan = 0, sicrama = 0; const son = new Map<number, [number, number]>();
    kos(w, 200, () => {
      const yer = new Map<number, [number, number]>();
      for (const p of w.traffic.walkers) { amac.add(p.amac ?? ''); walkerPose(w, p, 0, P); const e = son.get(p.id); yer.set(p.id, [P.x, P.z]); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1])); }
      son.clear(); for (const [i, v] of yer) son.set(i, v);
      const g = new Set(w.railNet.trains.filter((t) => t.gizli).map((t) => -t.id));
      kalan += w.traffic.yolcular.icinde.filter((b) => g.has(b.arac)).length;
    });
    for (const x of ['rayKonuk', 'rayDisari', 'rayIndi']) expect(amac.has(x)).toBe(true);
    expect(kalan).toBe(0);
    expect(sicrama).toBeLessThan(0.2);
    expect(w.traffic.yolcular.bugunBinen(a)).toBeGreaterThan(0);
    expect(w.traffic.walkers.filter((p: Walker) => p.disari && !p.durak).length).toBe(0);
  });

  it('tren turist getirir (yol olmadan da)', () => {
    const w = duz();
    w.placeRoads(sira(8, 22, 10)); w.placeService(10, 23, 'muze');
    expect(turizm(w).bagli).toBe(false);
    w.placeRails(sira(0, 20, 20), Ray.Tren); w.placeStop(12, 20);
    expect(turizm(w).turist).toBeGreaterThan(0);
  });

  it('SORULAR 243: garsız hatta, tramvayda ve metroda da trenler üst üste binmez; kapalıyken eskisi gibi biner', () => {
    const olc = (tur: 1 | 2 | 3, durak: number[], takil: boolean) => {
      const w = duz();
      if (tur === Ray.Tramvay) w.placeRoads(sira(4, 20, 48), 2);
      w.placeRails(sira(4, 20, 48), tur);
      for (const i of durak) expect(w.placeStop(i, 20)).toBe(true);
      w.railNet.refresh();
      const T = w.railNet.trains, L = hat(w).route.length - 1, gor = new Set<string>();
      expect(T.length).toBeGreaterThan(1);
      let ust = 0, say = 0;
      if (takil) T[0].wait = 25; // hemzemin geçitte uzun süre takılmış gibi
      kos(w, 400, () => {
        for (const x of T) if (x.durak !== undefined) gor.add(`${x.id}:${x.durak}`);
        if (takil && say++ < 1500) return; // aralığın yeniden açılmasına süre tanı
        const a = T.filter((x) => x.durak === undefined && x.wait <= 0);
        if (a.some((x) => a.some((y) => x.id < y.id && x.dir === y.dir && Math.abs(x.s - y.s) < Math.min(2, L / 4)))) ust++;
      });
      expect(gor.size).toBe(T.length * durak.length); // her tren her durağa uğrar
      return ust;
    };
    for (const tur of [1, 2, 3] as const) for (const d of [[5, 50], [5, 18, 43, 48]]) for (const takil of [false, true]) expect([tur, d, takil, olc(tur, d, takil)]).toEqual([tur, d, takil, 0]);
    SEFER.aralikHep = false;
    expect(olc(2, [5, 50], false)).toBeGreaterThan(0);
  });

  it('kapalıyken eski davranış: en uzak iki istasyon arası, gar uğrak yeri, dışarısı yok', () => {
    SEFER.acik = false;
    const w = duz();
    w.placeRails(sira(0, 20, 40), Ray.Tren);
    w.placeStop(5, 20); w.placeStop(35, 20); w.placeService(19, 21, 'trenGari');
    const l = hat(w);
    expect([l.route[0] % 64, l.route[l.route.length - 1] % 64].sort((a, b) => a - b)).toEqual([5, 35]);
    expect(l.dis).toEqual([false, false]); expect(l.garIdx).toEqual([]);
    expect(w.railNet.trains.every((t) => !t.gizli)).toBe(true);
    expect(w.railNet.disBagli).toBe(false);
  });
});
