import { describe, expect, it } from 'vitest';
import { DURAK_TALEP } from '../src/data/durakTalep';
import type { Walker } from '../src/sim/traffic';
import { walkerPose } from '../src/sim/traffic';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const col = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);

function kasaba() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2); w.placeRoads(row(8, 36, 40), 1);
  for (const i of [8, 26, 47]) w.placeRoads(col(i, 30, 7), 1);
  w.zoneTiles(row(12, 29, 12), Zone.Residential); w.zoneTiles(row(34, 29, 10), Zone.Commercial);
  for (let k = 0; k < 12; k++) w.placeBuilding(12 + k, 29, 3);
  for (let k = 0; k < 10; k++) w.placeBuilding(34 + k, 29, 3);
  w.placeService(27, 31, 'belediye');
  w.placeOtobus(16, 30); w.placeOtobus(38, 30);
  return w;
}
const saat = (w: World, h: number) => { w.tick = Math.round((h - 7) * 150) + (h < 7 ? 3600 : 0); };
const kos = (w: World, sn: number, f?: () => void) => { for (let k = 0; k < sn * 10; k++) { w.step(); f?.(); } };
const hepsi = (w: World): Walker[] => [...w.traffic.walkers, ...w.traffic.yolcular.icinde.map((b) => b.p)];

describe('otobüs yolcuları (SORULAR 169, 2. adım)', () => {
  it('aynı kişi durağa yürür, bekler, biner, başka durakta iner ve gideceği yere varır', () => {
    const w = kasaba(), izler = new Map<number, string[]>(), y = w.traffic.yolcular;
    let enCok = 0, tek = true;
    saat(w, 9);
    kos(w, 130, () => {
      const l = hepsi(w);
      tek &&= new Set(l.map((p) => p.id)).size === l.length;
      for (const p of l) { const iz = izler.get(p.id) ?? izler.set(p.id, []).get(p.id)!; if (p.amac && iz[iz.length - 1] !== p.amac) iz.push(p.amac); }
      for (const k of w.traffic.otobusTurlari.flat()) enCok = Math.max(enCok, y.bekleyen(k));
    });
    expect(tek).toBe(true);
    expect([...izler.values()].some((s) => s.join() === 'yayaOtobus,yayaBekler,yayaBindi,yayaIndi')).toBe(true);
    expect(enCok).toBeGreaterThan(0);
    expect(enCok).toBeLessThanOrEqual(DURAK_TALEP.figur);
    expect(w.traffic.otobusTurlari.flat().reduce((n, k) => n + y.bugunBinen(k), 0)).toBeGreaterThan(0);
  });

  it('yürüyüşte sıçrama yok; bekleyenler kaldırımda ve üst üste değil', () => {
    const w = kasaba(), son = new Map<number, [number, number]>(), P = { x: 0, z: 0, dx: 0, dz: 0 };
    let sicrama = 0, yakin = 9, yolda = 0;
    saat(w, 9);
    kos(w, 130, () => {
      const yer = new Map<number, [number, number]>(), bek: [number, number][] = [];
      for (const p of w.traffic.walkers) {
        walkerPose(w, p, 0, P); yer.set(p.id, [P.x, P.z]);
        const e = son.get(p.id); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1]));
        if (p.hal === 'bekle') { if (Math.abs(P.z - 30.5) < 0.3) yolda++; for (const b of bek) yakin = Math.min(yakin, Math.hypot(P.x - b[0], P.z - b[1])); bek.push([P.x, P.z]); }
      }
      son.clear(); for (const [id, v] of yer) son.set(id, v);
    });
    expect(sicrama).toBeLessThan(0.2);
    expect(yolda).toBe(0);
    expect(yakin).toBeGreaterThan(0.1);
  });

  it('gece durakta kimse kalmaz; durak ya da yol kalkınca kimse asılı kalmaz', () => {
    const w = kasaba(), y = w.traffic.yolcular, bekler = () => w.traffic.walkers.filter((p) => p.durak !== undefined).length;
    saat(w, 9); kos(w, 60, undefined); expect(bekler()).toBeGreaterThan(0);
    saat(w, 23.2); kos(w, 60); expect(bekler()).toBe(0);
    saat(w, 9); kos(w, 60); expect(bekler()).toBeGreaterThan(0);
    w.bulldoze([[16, 30]]); kos(w, 90);
    expect(y.icinde.every((b) => w.traffic.cars.some((c) => c.id === b.arac))).toBe(true);
    expect(w.traffic.walkers.filter((p) => p.durak === w.idx(16, 30)).length).toBe(0);
  });
});
