import { afterEach, describe, expect, it } from 'vitest';
import { VAPUR } from '../src/data/raylar';
import { MapEditor } from '../src/sim/mapEdit';
import type { Walker } from '../src/sim/traffic';
import { walkerPose } from '../src/sim/traffic';
import { Tile, tileAt } from '../src/sim/terrain';
import { hatNokta } from '../src/sim/vapur';
import { World, Zone } from '../src/sim/world';
import { durakAnahtar, ISKELE } from '../src/sim/yolcu';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const o: [number, number][] = [];
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) o.push([i, j]);
  return o;
};
/** Batıda evler, doğuda dükkânlar, arada köprüsüz su. */
function boguz(yolBas = 27) {
  const w = new World(5, 64, { flat: true }), t = w.terrain;
  for (let j = 0; j <= 64; j++) for (let i = 30; i <= 37; i++) t.heights[j * 65 + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  const N = w.size, bat = [27, 28, 29, 30, 31].filter((i) => tileAt(w.terrain, i, 30) !== Tile.Water).pop()!, dog = [40, 39, 38, 37, 36].filter((i) => tileAt(w.terrain, i, 30) !== Tile.Water).pop()!;
  w.placeRoads(line(16, 30, bat - 1 - (27 - yolBas), 30), 2); w.placeRoads(line(dog + 1, 30, 50, 30), 2);
  expect(w.placeVapur([bat, 30], [dog, 30])).toBeTruthy();
  w.zoneTiles(line(bat - 7, 29, bat - 1, 29), Zone.Residential); w.zoneTiles(line(dog + 1, 29, dog + 7, 29), Zone.Commercial);
  for (let q = 1; q <= 7; q++) { w.placeBuilding(bat - q, 29, 3); w.placeBuilding(dog + q, 29, 3); }
  w.tick = 300;
  return { w, a: bat + 30 * N, b: dog + 30 * N };
}
const hepsi = (w: World): Walker[] => [...w.traffic.walkers, ...w.traffic.yolcular.icinde.map((b) => b.p)];
afterEach(() => { VAPUR.yolcu.acik = true; });

describe('vapur yolcusu (SORULAR 233)', () => {
  it('iskeleden çıkan vapur önce kıyıya geri gitmez (SORULAR 246)', () => {
    const { w } = boguz(), h = w.vapurSefer.hatlar[0], ax = (h.a % w.size) + 0.5, az = Math.floor(h.a / w.size) + 0.5;
    let once = 0;
    for (let d = 0; d <= h.len; d += 0.1) {
      const [x, z] = hatNokta(h, d), uz = Math.hypot(x - ax, z - az);
      expect(uz).toBeGreaterThan(Math.max(1.5, once)); // her adımda iskeleden uzaklaşır
      once = uz;
    }
  });

  it('aynı kişi iskeleye yürür, bekler, biner, karşıda iner; sıçramaz, sudan yürümez', () => {
    const { w, a } = boguz(), d = durakAnahtar(a, ISKELE), izler = new Map<number, string[]>(), son = new Map<number, [number, number]>(), P = { x: 0, z: 0, dx: 0, dz: 0 };
    let sicrama = 0, enCok = 0, tek = true, suda = 0;
    for (let n = 0; n < 1800; n++) {
      w.step();
      const l = hepsi(w), yer = new Map<number, [number, number]>();
      tek &&= new Set(l.map((p) => p.id)).size === l.length;
      for (const p of l) { const iz = izler.get(p.id) ?? izler.set(p.id, []).get(p.id)!; if (p.amac && iz[iz.length - 1] !== p.amac) iz.push(p.amac); }
      for (const p of w.traffic.walkers) {
        walkerPose(w, p, 0, P); yer.set(p.id, [P.x, P.z]);
        const e = son.get(p.id); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1]));
        if (tileAt(w.terrain, Math.floor(P.x), Math.floor(P.z)) === Tile.Water && p.iskele === undefined) suda++;
      }
      son.clear(); for (const [id, v] of yer) son.set(id, v);
      enCok = Math.max(enCok, w.traffic.yolcular.bekleyen(d));
    }
    expect([...izler.values()].filter((s) => s.join() === 'vapurYuru,vapurBekler,vapurBindi,vapurIndi').length).toBeGreaterThan(2);
    expect(tek).toBe(true);
    expect(suda).toBe(0);
    expect(sicrama).toBeLessThan(0.2);
    expect(enCok).toBeGreaterThan(0);
    expect(enCok).toBeLessThanOrEqual(VAPUR.yolcu.bekleyen);
    expect(w.traffic.yolcular.bugunBinen(d)).toBeGreaterThan(2);
  });

  it('akşam karşıdan eve dönerler', () => {
    const { w, b } = boguz();
    w.tick = 150 * 10; // 17.00
    for (let n = 0; n < 900; n++) w.step();
    expect(w.traffic.yolcular.bugunBinen(durakAnahtar(b, ISKELE))).toBeGreaterThan(0);
  });

  it('hat kalkınca yolcu ve bekleyen takılı kalmaz', () => {
    const { w, a } = boguz(), y = w.traffic.yolcular;
    for (let n = 0; n < 2000 && !y.icinde.length; n++) w.step();
    expect(y.icinde.length).toBeGreaterThan(0);
    w.bulldoze([[a % w.size, 30]]);
    expect(w.vapurlar.length).toBe(0);
    for (let n = 0; n < 600; n++) w.step();
    expect(y.icinde.length).toBe(0);
    expect(w.traffic.walkers.some((p) => p.iskele !== undefined)).toBe(false);
  });

  it('tarife oyun saatinden: aynı tikte aynı yer; kayıttan sonra da', () => {
    const { w } = boguz();
    for (let n = 0; n < 123; n++) w.step();
    const w2 = World.fromSave(w.toSave()), yer = (x: World) => x.vapurSefer.yerler(x.tick / 10).map((v) => [v.no, v.d, v.iskele]);
    expect(yer(w2)).toEqual(yer(w));
  });

  it('kapalıyken eski davranış: yaya iskelede kaybolur, kimse beklemez', () => {
    VAPUR.yolcu.acik = false;
    const { w, a } = boguz(), amac = new Set<string>();
    for (let n = 0; n < 900; n++) { w.step(); for (const p of w.traffic.walkers) if (p.amac) amac.add(p.amac); }
    expect(amac.has('yayaDurak')).toBe(true);
    expect([...amac].some((x) => x.startsWith('vapur'))).toBe(false);
    expect(w.traffic.yolcular.durakAt(a)).toBe(-1);
  });
});
