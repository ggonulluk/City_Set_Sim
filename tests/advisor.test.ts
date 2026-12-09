import { describe, expect, it } from 'vitest';
import { World, Zone, type Building } from '../src/sim/world';
import { RoadType, YURUME } from '../src/data/yollar';
import { trafficAdvice } from '../src/sim/advisor';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};

function put(w: World, i: number, j: number, zone: 1 | 2 | 3, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone, level, facing: 0, variant: 0, bornTick: 0 };
  w.zones[w.idx(i, j)] = zone;
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
}

/** Batıda evler, doğuda fabrikalar, arada tek sokak: sıkışır. */
function corridor() {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(4, 10, 4, 30), RoadType.Bulvar);
  w.placeRoads(line(40, 10, 40, 30), RoadType.Bulvar);
  w.placeRoads(line(5, 20, 39, 20), RoadType.Sokak);
  for (let j = 10; j <= 30; j++) {
    put(w, 3, j, Zone.Residential, 3);
    put(w, 2, j, Zone.Residential, 1);
    put(w, 41, j, Zone.Industrial, 3);
    put(w, 42, j, Zone.Industrial, 3);
  }
  w.zones.fill(0);
  return w;
}

/** Bir sıra ev; isteğe bağlı yanında dükkân ve patika. */
function street(shop: boolean, path: boolean) {
  const w = new World(3, 48, { flat: true });
  w.placeRoads(line(5, 20, 40, 20), RoadType.Cadde);
  for (let i = 6; i <= 20; i++) put(w, i, 21, Zone.Residential, 2);
  for (let i = 34; i <= 40; i++) put(w, i, 19, Zone.Industrial, 2); // uzak iş yerleri
  if (shop) for (let i = 8; i <= 18; i += 5) put(w, i, 19, Zone.Commercial, 1);
  if (path) w.placePaths(line(6, 22, 20, 22));
  w.zones.fill(0);
  return w;
}

const run = (w: World, ticks: number) => { for (let k = 0; k < ticks; k++) w.step(); };

describe('trafik danışmanı', () => {
  it('tıkalı tek sokakta sorunun yerini gösterir ve çözüm önerir', () => {
    const w = corridor();
    run(w, 1500);
    const a = trafficAdvice(w);
    const jam = a.find((o) => o.tur === 'kavsak' || o.tur === 'dar');
    expect(jam).toBeDefined();
    expect(Math.abs(jam!.j! - 20)).toBeLessThanOrEqual(1);
    expect(a.some((o) => o.tur === 'iyi')).toBe(false);
  });

  it('öğüt uygulanınca (kavşağa göbek) o kavşak için öğüt kalkar', () => {
    const w = corridor();
    run(w, 1500);
    const k = trafficAdvice(w).find((o) => o.tur === 'kavsak');
    expect(k).toBeDefined(); // tek sokak bulvara T kavşakla bağlanıyor: sıkışma kavşakta
    w.setJunctions([[k!.i!, k!.j!]], 2);
    run(w, 600);
    expect(trafficAdvice(w).some((o) => o.tur === 'kavsak' && o.i === k!.i && o.j === k!.j)).toBe(false);
  });

  it('trafik yoğunken belediye yoksa otobüs öğüdü verir', () => {
    const w = corridor();
    run(w, 1500);
    expect(trafficAdvice(w, 10).some((o) => o.tur === 'otobus')).toBe(true);
  });

  it('evler uzaksa dükkân, dükkân yakın ama patika yoksa patika öğüdü', () => {
    const far = street(false, false);
    run(far, 20);
    expect(trafficAdvice(far, 10).some((o) => o.tur === 'yurume')).toBe(true);
    const near = street(true, false);
    run(near, 20);
    const a = trafficAdvice(near, 10);
    expect(a.some((o) => o.tur === 'patika')).toBe(true);
    expect(a.some((o) => o.tur === 'yurume')).toBe(false);
  });

  it('sorun yoksa "akıyor" der', () => {
    const w = street(true, true);
    run(w, 20);
    expect(trafficAdvice(w)[0].tur).toBe('iyi');
  });
});

describe('yürüme payı', () => {
  it('yakın dükkân ve patika yürüyenleri artırır', () => {
    const [a, b, c] = [street(false, false), street(true, false), street(true, true)];
    for (const w of [a, b, c]) run(w, 10);
    expect(a.traffic.walkShare).toBe(0);
    expect(b.traffic.walkShare).toBeCloseTo(YURUME.pay, 5);
    expect(c.traffic.walkShare).toBeCloseTo(YURUME.pay + YURUME.patikaPay, 5);
  });

  it('yürüyen artınca yola çıkan araba azalır', () => {
    const count = (w: World) => {
      let seen = new Set<number>();
      for (let k = 0; k < 1800; k++) { w.step(); for (const car of w.traffic.cars) seen.add(car.id); }
      return seen.size;
    };
    const noWalk = street(true, false), walk = street(true, true);
    expect(count(walk)).toBeLessThan(count(noWalk));
  });
});
