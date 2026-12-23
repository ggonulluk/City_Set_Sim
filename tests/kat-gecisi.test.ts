import { describe, expect, it } from 'vitest';
import { Junction, World, Zone } from '../src/sim/world';

const col = (i: number, j0: number, j1: number) => Array.from({ length: j1 - j0 + 1 }, (_, k) => [i, j0 + k] as [number, number]);
const row = (j: number, i0: number, i1: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);

/** Doğu-batı yol (j=20), üstünden kuzey-güney üst geçit (i=20). */
function gecitli() {
  const w = new World(3, 40, { flat: true });
  w.placeRoads(row(20, 5, 35), 2);
  w.placeRoads(col(20, 5, 16), 2);
  w.placeRoads(col(20, 24, 35), 2);
  w.placeViaduct(col(20, 16, 24));
  return w;
}
const X = (w: World) => w.idx(20, 20);

describe('araçlar kat değiştirmez (SORULAR 158)', () => {
  it('üst geçitten alttaki yola, alttan üst geçide geçilmez', () => {
    const w = gecitli();
    expect(w.traffic.route(w.idx(20, 8), w.idx(33, 20))).toBeNull();
    expect(w.traffic.route(w.idx(7, 20), w.idx(20, 33))).toBeNull();
    expect(w.traffic.route(w.idx(20, 8), w.idx(20, 33))).not.toBeNull();
    expect(w.traffic.route(w.idx(7, 20), w.idx(33, 20))).not.toBeNull();
  });

  it('yan yol varsa dönen araç onu kullanır', () => {
    const w = gecitli();
    w.placeRoads(row(12, 20, 28), 1);
    w.placeRoads(col(28, 12, 20), 1);
    const p = w.traffic.route(w.idx(20, 8), w.idx(33, 20))!;
    expect(p).not.toBeNull();
    expect(p.includes(X(w))).toBe(false);
  });

  it('kesişme karesinde başlayan ve biten yolculuk alttaki yoldadır', () => {
    const w = gecitli();
    expect(w.traffic.route(X(w), w.idx(20, 33))).toBeNull();
    expect(w.traffic.route(w.idx(20, 8), X(w))).toBeNull();
    expect(w.traffic.route(X(w), w.idx(33, 20))).not.toBeNull();
    expect(w.traffic.route(w.idx(7, 20), X(w))).not.toBeNull();
  });

  it('kalabalık şehirde hiçbir araç kesişmede dönmez', () => {
    const w = gecitli();
    w.placeRoads(row(12, 20, 28), 2); w.placeRoads(col(28, 12, 20), 2);
    w.terrain.trees = [];
    for (let i = 6; i < 16; i++) { w.zoneTiles([[i, 19]], Zone.Residential); w.placeBuilding(i, 19, 3); }
    for (let j = 26; j < 34; j++) { w.zoneTiles([[21, j]], Zone.Commercial); w.placeBuilding(21, j, 3); }
    for (let j = 6; j < 14; j++) { w.zoneTiles([[19, j]], Zone.Commercial); w.placeBuilding(19, j, 3); }
    let gecen = 0;
    for (let t = 0; t < 3000; t++) {
      w.step();
      for (const c of w.traffic.cars) {
        const q = c.path.indexOf(X(w));
        if (q < 1 || q + 1 >= c.path.length) continue;
        gecen++;
        expect(Math.abs(c.path[q] - c.path[q - 1])).toBe(Math.abs(c.path[q + 1] - c.path[q]));
      }
    }
    expect(gecen).toBeGreaterThan(0);
  }, 20000);

  it('yalnızca üst geçidin altından geçen kopuk yol ana ağa bağlı sayılmaz', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(col(20, 0, 16), 2); w.placeRoads(col(20, 24, 39), 2);
    w.placeRoads(row(20, 12, 28), 2); // haritanın kenarına ulaşmaz
    w.placeViaduct(col(20, 16, 24));
    expect(w.onMainRoad(w.idx(20, 5))).toBe(true);
    expect(w.onMainRoad(w.idx(20, 30))).toBe(true);
    expect(w.onMainRoad(w.idx(14, 20))).toBe(false);
    expect(w.onMainRoad(X(w))).toBe(false); // kesişme karesinde yüzeydeki yol geçerli
    w.placeRoads(col(12, 0, 20), 2);
    expect(w.onMainRoad(w.idx(14, 20))).toBe(true);
  });

  it('tünelin içinden yandaki yüzey yoluna çıkılmaz (eski kayıtta da)', () => {
    const w = new World(3, 40, { flat: true });
    w.placeRoads(col(20, 5, 14), 2); w.placeRoads(col(20, 26, 35), 2);
    expect(w.placeTunnel(col(20, 14, 26))).toBeGreaterThan(0);
    w.placeRoads(row(20, 21, 30), 1);
    const dene = (x: World) => {
      expect(x.traffic.route(x.idx(20, 8), x.idx(28, 20))).toBeNull();
      expect(x.traffic.route(x.idx(20, 8), x.idx(20, 33))).not.toBeNull();
      expect(x.roadMask(21, 20) & 8).toBe(0);
    };
    dene(w);
    const eski = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    eski.tunnels.forEach((v, k) => { if (v) eski.tunnels[k] = 1; });
    dene(World.fromSave(JSON.parse(JSON.stringify(eski.toSave()))));
  });

  it('eski katlı kavşak: yan bağlantısı varsa dönüşe kapanır, yoksa açık kalır', () => {
    const kur = (bagli: boolean) => {
      const w = new World(1, 48, { flat: true });
      w.placeRoads(row(24, 10, 38), 2); w.placeRoads(col(24, 10, 38), 2);
      if (bagli) for (const [a, b] of [[20, 20], [20, 28], [28, 20], [28, 28]]) {
        w.placeRoads(row(b, Math.min(a, 24), Math.max(a, 24))); w.placeRoads(col(a, Math.min(b, 24), Math.max(b, 24)));
      }
      w.setJunctions([[24, 24]], Junction.Katli);
      const d = JSON.parse(JSON.stringify(w.toSave()));
      delete d.katliDuz;
      const e = World.fromSave(d);
      return e.katliDuzMu(e.idx(24, 24));
    };
    expect(kur(true)).toBe(true);
    expect(kur(false)).toBe(false);
  });
});
