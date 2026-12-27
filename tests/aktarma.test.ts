import { afterEach, describe, expect, it } from 'vitest';
import { Ray, VAPUR } from '../src/data/raylar';
import { AKTARMA } from '../src/data/topluTasima';
import { aktarmaYollari } from '../src/sim/aktarma';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile, tileAt } from '../src/sim/terrain';
import type { Walker } from '../src/sim/traffic';
import { walkerPose } from '../src/sim/traffic';
import { World, Zone } from '../src/sim/world';
import { durakAnahtar, ISKELE } from '../src/sim/yolcu';

const row = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j]);
afterEach(() => { AKTARMA.acik = VAPUR.kara.acik = true; });

/** Batıda evler, 16 kare ötede evsiz iskele; arada otobüs. Karşıda dükkânlar; köprü yok. */
function ikiYaka() {
  const w = new World(5, 64, { flat: true }), t = w.terrain;
  for (let j = 0; j <= 64; j++) for (let i = 36; i <= 43; i++) t.heights[j * 65 + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  const bat = [32, 33, 34, 35, 36].filter((i) => tileAt(t, i, 30) !== Tile.Water).pop()!, dog = [47, 46, 45, 44, 43].filter((i) => tileAt(t, i, 30) !== Tile.Water).pop()!;
  w.placeRoads(row(6, bat - 1, 30), 2); w.placeRoads(row(dog + 1, 58, 30), 2);
  expect(w.placeVapur([bat, 30], [dog, 30])).toBeTruthy();
  w.zoneTiles(row(8, 18, 29), Zone.Residential); w.zoneTiles(row(dog + 1, dog + 8, 29), Zone.Commercial);
  for (let i = 8; i <= 18; i++) w.placeBuilding(i, 29, 3);
  for (let q = 1; q <= 8; q++) w.placeBuilding(dog + q, 29, 3);
  w.placeService(21, 31, 'belediye');
  expect(w.placeOtobus(13, 30)).toBeTruthy(); expect(w.placeOtobus(bat - 3, 30)).toBeTruthy();
  w.tick = 300;
  return { w, ev: w.idx(13, 30), ara: w.idx(bat - 3, 30), a: durakAnahtar(w.idx(bat, 30), ISKELE), b: durakAnahtar(w.idx(dog, 30), ISKELE) };
}
/** Koşar; aktarmalı yolcuların geçtiği adımları, en büyük sıçramayı ve kimliklerin tekliğini döndürür. */
function izle(w: World, tik: number) {
  const iz = new Map<number, string[]>(), son = new Map<number, [number, number]>(), P = { x: 0, z: 0, dx: 0, dz: 0 };
  let sicrama = 0, tek = true;
  for (let n = 0; n < tik; n++) {
    w.step();
    const l: Walker[] = [...w.traffic.walkers, ...w.traffic.yolcular.icinde.map((b) => b.p)], yer = new Map<number, [number, number]>();
    tek &&= new Set(l.map((p) => p.id)).size === l.length;
    for (const p of l) { const z = iz.get(p.id) ?? iz.set(p.id, []).get(p.id)!; if (p.amac && z[z.length - 1] !== p.amac) z.push(p.amac); }
    for (const p of w.traffic.walkers) {
      walkerPose(w, p, 0, P); yer.set(p.id, [P.x, P.z]);
      const e = son.get(p.id); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1]));
    }
    son.clear(); for (const [id, v] of yer) son.set(id, v);
  }
  return { iz: [...iz.values()].map((s) => s.join()), sicrama, tek };
}

describe('aktarma (SORULAR 236)', () => {
  it('yol bulma: en az binişle, en kısa yürüyüşle; kendi hattı ve en çok biniş dışındakiler yok', () => {
    const hatlar = [[1, 2], [3, 4], [5, 6], [7, 8]], hat = (d: number) => hatlar.find((h) => h.includes(d));
    const g: Record<number, { d: number; uz: number }[]> = { 2: [{ d: 4, uz: 5 }, { d: 3, uz: 1 }], 4: [{ d: 5, uz: 1 }], 6: [{ d: 7, uz: 1 }] };
    const r = aktarmaYollari(1, hat, (d) => g[d] ?? [], () => true);
    expect(r).toEqual([[{ bin: 1, in: 2 }, { bin: 3, in: 4 }], [{ bin: 1, in: 2 }, { bin: 3, in: 4 }, { bin: 5, in: 6 }]]);
    expect(aktarmaYollari(1, hat, (d) => g[d] ?? [], (d) => d === 2)).toEqual([]);
  });

  it('yakınında ev olmayan iskele: otobüs, vapur, karşı yaka; hep aynı kişi, sıçrama yok', () => {
    const { w, ev, a } = ikiYaka(), r = izle(w, 2200); // gece yarısından önce (sayaç günlük)
    expect(r.iz).toContain('yayaOtobus,yayaBekler,yayaBindi,aktarma,vapurBekler,vapurBindi,vapurIndi');
    expect(r.tek).toBe(true);
    expect(r.sicrama).toBeLessThan(0.2);
    expect(w.traffic.yolcular.bugunBinen(ev)).toBeGreaterThan(0);
    expect(w.traffic.yolcular.bugunBinen(a)).toBeGreaterThan(0);
  });

  it('akşam karşıdan evine döner: vapur, sonra otobüs', () => {
    const { w } = ikiYaka();
    w.tick = 150 * 10; // 17.00
    expect(izle(w, 900).iz.some((s) => s.includes('vapurBindi,aktarma,yayaBekler,yayaBindi,yayaIndi'))).toBe(true);
  });

  it('işe yalnızca aktarmayla ulaşan durak da arabadan yolcu alır; kapalıyken almaz ve kimse aktarmaz', () => {
    const acik = ikiYaka().w; acik.step();
    expect(acik.traffic.durakPayi).toBeGreaterThan(0);
    AKTARMA.acik = VAPUR.kara.acik = false; // uzaktan iskeleye yürüyenler ayrı: tests/iskele-kara.test.ts
    const { w, a } = ikiYaka(), r = izle(w, 1500);
    expect(w.traffic.durakPayi).toBe(0);
    expect(r.iz.some((s) => s.includes('aktarma'))).toBe(false);
    expect(w.traffic.yolcular.bugunBinen(a)).toBe(0);
  });

  it('otobüsten trene, trenle köye', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(4, 28, 30), 2); w.placeRoads(row(50, 60, 30), 1);
    w.placeRails(row(24, 58, 31), Ray.Tren);
    expect(w.placeStop(26, 31)).toBe(true); expect(w.placeStop(54, 31)).toBe(true);
    w.zoneTiles(row(5, 14, 29), Zone.Residential); w.zoneTiles(row(51, 58, 29), Zone.Commercial);
    for (let i = 5; i <= 14; i++) w.placeBuilding(i, 29, 3);
    for (let i = 51; i <= 58; i++) w.placeBuilding(i, 29, 1);
    w.placeService(17, 28, 'belediye'); w.placeOtobus(10, 30); w.placeOtobus(24, 30);
    w.tick = 300;
    expect(izle(w, 3000).iz.some((s) => s.includes('yayaBindi,aktarma,rayBekler,rayBindi,rayIndi'))).toBe(true);
  });

  it('yolculuk ortasında iskele kalkarsa kimse asılı kalmaz', () => {
    const { w, a } = ikiYaka(), y = w.traffic.yolcular;
    for (let n = 0; n < 3000 && !y.icinde.some((b) => b.p.rota); n++) w.step();
    expect(y.icinde.some((b) => b.p.rota)).toBe(true);
    w.bulldoze([[a % 0x100000 % 64, 30]]);
    for (let n = 0; n < 1300; n++) w.step();
    expect([...w.traffic.walkers, ...y.icinde.map((b) => b.p)].some((p) => p.rota?.some((b) => b.bin === a) || p.durak === a)).toBe(false);
  });
});
