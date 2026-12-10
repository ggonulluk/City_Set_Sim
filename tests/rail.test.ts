import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { Ray } from '../src/data/raylar';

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

  it('dönen rayda tren çeyrek yay izler: konum kesintisiz, köşeyi kesmez (Not 36)', () => {
    const w = flat();
    w.placeRails([...row(5, 10, 8), ...col(12, 11, 8)], Ray.Tren);
    w.placeStop(6, 10);
    w.placeStop(12, 17);
    w.step();
    const t = w.railNet.trains[0];
    const line = w.railNet.activeLines.find((l) => l.route.includes(w.idx(12, 10))) ?? w.railNet.lines[t.line];
    const turn = line.route.indexOf(w.idx(12, 10));
    expect(turn).toBeGreaterThan(0);
    let prev: number[] | null = null, maxJump = 0, minR = Infinity;
    for (let s = turn - 1; s <= turn + 1; s += 0.02) {
      t.ps = t.s = s;
      const [x, z] = w.railNet.pose(t, 0, 0);
      if (prev) maxJump = Math.max(maxJump, Math.hypot(x - prev[0], z - prev[1]));
      prev = [x, z];
      // Köşe karesinde (12,10) iç köşeye (12, 11) uzaklık yay yarıçapı 0.5 kalır
      if (x > 12 && z < 11 && x < 13 && z > 10) minR = Math.min(minR, Math.hypot(x - 12, z - 11));
    }
    expect(maxJump).toBeLessThan(0.05); // sıçrama yok
    expect(minR).toBeGreaterThan(0.45);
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
