import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { RAY, Ray } from '../src/data/raylar';

const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);
const col = (i: number, j0: number, n: number) => Array.from({ length: n }, (_, k) => [i, j0 + k] as [number, number]);

function flat() {
  return new World(5, 40, { flat: true });
}

describe('raylı sistemler', () => {
  it('iki istasyonlu hat çalışır, tren istasyonlar arasında gidip gelir', () => {
    const w = flat();
    expect(w.placeRails(row(5, 10, 20), Ray.Tren)).toBe(20);
    expect(w.railNet.activeLines.length).toBe(0); // istasyonsuz hat çalışmaz
    expect(w.placeStop(6, 10)).toBe(true);
    expect(w.placeStop(23, 10)).toBe(true);
    const [line] = w.railNet.activeLines;
    expect(line.route.length).toBe(18);
    expect(w.railNet.trains.length).toBeGreaterThan(0);
    const t = w.railNet.trains[0];
    let lo = Infinity, hi = -Infinity;
    for (let n = 0; n < 600; n++) { w.step(); lo = Math.min(lo, t.s); hi = Math.max(hi, t.s); }
    expect(hi - lo).toBeGreaterThan(14); // hattın neredeyse tamamını gezdi
  });

  /** L biçimli hat: köşesi (12, 10), istasyonları uçlara yakın. */
  const kose = (w: World, tur: 1 | 3 = Ray.Tren) => {
    w.placeRails([...row(5, 10, 8), ...col(12, 11, 8)], tur);
    w.placeStop(6, 10);
    w.placeStop(12, 17);
    w.step();
    const t = w.railNet.trains[0], line = w.railNet.lines[t.line];
    return { t, line, n: line.route.indexOf(w.idx(12, 10)) };
  };
  /** Köşenin iki yanında 2 kare boyunca yol: konumlar. */
  const iz = (w: World, t: ReturnType<typeof kose>['t'], n: number) => {
    const p: [number, number, number, number][] = [];
    for (let s = n - 2; s <= n + 2; s += 0.02) { t.ps = t.s = s; p.push(w.railNet.pose(t, 0, 0)); }
    return p;
  };

  it('dönen rayda tren geniş yay izler: konum ve yön kesintisiz, ray karelerinden çıkmaz (Not 36)', () => {
    for (const tur of [Ray.Tren, Ray.Metro]) {
      const w = flat(), { t, n } = kose(w, tur), p = iz(w, t, n);
      expect(w.railNet.donus(w.idx(12, 10), tur)).toBe(RAY.genisYay);
      for (let q = 1; q < p.length; q++) {
        expect(Math.hypot(p[q][0] - p[q - 1][0], p[q][1] - p[q - 1][1])).toBeLessThan(0.03);
        expect(p[q][2] * p[q - 1][2] + p[q][3] * p[q - 1][3]).toBeGreaterThan(0.99); // yön de sıçramaz
      }
      for (const [x, z, dx, dz] of p) {
        // Balast (0.2) ray karelerinin içinde: rayın iki yanındaki noktalar da raylı karede
        for (const y of [-0.2, 0.2]) expect(w.railNet.has(w.idx(Math.floor(x - dz * y), Math.floor(z + dx * y)), tur)).toBe(true);
      }
    }
  });

  it('geniş yay yer yoksa daralır: istasyon, hemzemin geçit, yan yana iki dönüş; tramvay hep dar', () => {
    const r = (f: (w: World) => void, i = 12, j = 10, tur: 1 | 2 = Ray.Tren) => { const w = flat(); f(w); return w.railNet.donus(w.idx(i, j), tur); };
    const L = [...row(5, 10, 8), ...col(12, 11, 8)];
    expect(r((w) => { w.placeRails(L, Ray.Tren); w.placeStop(11, 10); })).toBe(RAY.darYay);
    expect(r((w) => w.placeRails([...L, [13, 10]], Ray.Tren))).toBe(0); // makas
    expect(r((w) => { w.placeRails(L, Ray.Tren); w.placeRoads(col(11, 5, 10), 1); })).toBe(RAY.darYay);
    expect(r((w) => w.placeRails([...row(5, 10, 8), ...row(12, 11, 8)], Ray.Tren))).toBe(RAY.darYay); // merdiven
    expect(r((w) => w.placeRails([...row(5, 10, 8), [12, 11], ...row(12, 12, 8)], Ray.Tren))).toBe(RAY.yakinYay); // arada tek düz kare
    expect(r((w) => { w.placeRoads(L, 1); w.placeRails(L, Ray.Tramvay); }, 12, 10, Ray.Tramvay)).toBe(RAY.darYay);
  });

  it('dönüşte vagonların arası düzdeki kadar kalır', () => {
    const w = flat(), { t, n } = kose(w);
    for (const dir of [1, -1] as const) for (let s = n - 2; s <= n + 2; s += 0.05) {
      t.dir = dir; t.ps = t.s = s;
      const a = w.railNet.pose(t, 0, 0), b = w.railNet.pose(t, RAY.vagonBoy, 0);
      const ara = Math.hypot(a[0] - b[0], a[1] - b[1]);
      expect(ara).toBeGreaterThan(RAY.vagonBoy * 0.99);
      expect(ara).toBeLessThan(RAY.vagonBoy * 1.0001);
    }
  });

  it('tren yolu bina, bölge ve süsü engeller; tramvay yalnızca yolda, metro her yerde', () => {
    const w = flat();
    w.placeRails(row(5, 10, 6), Ray.Tren);
    expect(w.canZone(6, 10, 1)).toBe(false);
    expect(w.canDecor(6, 10, 'cicek')).toBe(false);
    expect(w.canRail(6, 12, Ray.Tramvay)).toBe(false);
    w.placeRoads(row(5, 12, 6), 1);
    expect(w.canRail(6, 12, Ray.Tramvay)).toBe(true);
    w.placeRails(row(5, 20, 6), Ray.Metro);
    expect(w.canZone(6, 20, 1)).toBe(true); // metro yer altında
    w.placeStop(6, 20);
    expect(w.canZone(6, 20, 1)).toBe(false); // istasyon girişi yer kaplar
  });

  it('tren yolu yolu yalnızca dik keser (hemzemin geçit)', () => {
    const w = flat();
    w.placeRoads(col(15, 2, 20), 1);
    // Paralel: yolun üstüne boylamasına ray konmaz
    expect(w.railPlan(col(15, 4, 5), Ray.Tren).length).toBe(0);
    // Dik: geçit olur
    expect(w.railPlan(row(10, 10, 10), Ray.Tren).length).toBe(10);
  });

  it('tren yaklaşınca bariyer iner, araçlar bekler; tren geçince açılır', () => {
    const w = flat();
    w.placeRoads(col(15, 2, 30), 2);
    w.placeRails(row(5, 12, 21), Ray.Tren);
    w.placeStop(5, 12);
    w.placeStop(25, 12);
    // Kuzeyde evler, güneyde dükkânlar: yol boyunca geçidin üstünden araba geçer
    w.zoneTiles(col(16, 2, 6), 1);
    w.zoneTiles(col(16, 24, 6), 2);
    for (const [i, j] of col(16, 2, 6)) w.placeBuilding(i, j, 3);
    for (const [i, j] of col(16, 24, 6)) w.placeBuilding(i, j, 3);
    const k = w.idx(15, 12);
    let closed = 0, open = 0, entered = 0, passed = 0;
    let before = new Set(w.traffic.cars.filter((c) => c.path[c.k] === k).map((c) => c.id));
    for (let n = 0; n < 1500; n++) {
      const wasClosed = w.railNet.closedCrossing(k);
      w.step();
      const now = new Set(w.traffic.cars.filter((c) => c.path[c.k] === k).map((c) => c.id));
      for (const id of now) if (!before.has(id)) { if (wasClosed) entered++; else passed++; }
      before = now;
      if (w.railNet.closedCrossing(k)) closed++; else open++;
    }
    expect(closed).toBeGreaterThan(10);
    expect(open).toBeGreaterThan(closed);
    expect(passed).toBeGreaterThan(5); // geçit açıkken araçlar geçiyor
    expect(entered).toBe(0); // bariyer inikken hiç araç girmedi
  });

  it('istasyon yakınındaki evler ve iş yerleri raylı payı doğurur', () => {
    const w = flat();
    w.placeRoads(row(2, 6, 36), 1);
    w.placeRoads(row(2, 30, 36), 1);
    w.placeRails(col(20, 7, 23), Ray.Metro);
    w.placeStop(20, 8);
    w.placeStop(20, 28);
    // Kuzeyde ev, güneyde dükkân
    w.zoneTiles(row(16, 5, 8), 1);
    w.zoneTiles(row(16, 31, 8), 2);
    for (const [i, j] of row(16, 5, 8)) w.placeBuilding(i, j);
    for (const [i, j] of row(16, 31, 8)) w.placeBuilding(i, j);
    w.step();
    expect(w.traffic.railShare).toBeGreaterThan(0.2);
    expect([...w.traffic.stationRiders.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });

  it('kayda girer, yıkılınca kalkar', () => {
    const w = flat();
    w.placeRails(row(5, 10, 8), Ray.Tren);
    w.placeStop(5, 10);
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.railAt(8, 10)).toBe(Ray.Tren);
    expect(w2.stops[w2.idx(5, 10)]).toBe(1);
    w2.bulldoze([[8, 10]]);
    expect(w2.railAt(8, 10)).toBe(0);
  });
});

describe('istasyonda duruş (SORULAR 244)', () => {
  it('duraklar hangi aralıkta olursa olsun hiçbiri atlanmaz', () => {
    for (const tur of [Ray.Tren, Ray.Tramvay, Ray.Metro]) for (const son of [35, 40, 45, 50]) for (const orta of [10, 18]) {
      const w = new World(5, 64, { flat: true }), r = Array.from({ length: 48 }, (_, k) => [4 + k, 20] as [number, number]);
      w.mode = 'serbest';
      if (tur === Ray.Tramvay) w.placeRoads(r, 2);
      w.placeRails(r, tur);
      for (const i of [5, orta, son]) w.placeStop(i, 20);
      const net = w.railNet, d = new Map<number, number[]>();
      net.refresh();
      for (let k = 0; k < 1500; k++) { net.step(0.1, () => false); for (const { t, k: kare } of net.yanasan) d.set(t.id, [...(d.get(t.id) ?? []), kare % 64]); }
      // Her tren sırayla uğrar: uç, orta, öbür uç, orta, uç
      for (const l of d.values()) l.forEach((x, n) => { if (n > 1) expect([tur, son, l[n - 2], l[n - 1], x]).toEqual([tur, son, l[n - 2], l[n - 1], l[n - 1] === orta ? (l[n - 2] === 5 ? son : 5) : orta]); });
    }
  });
});
