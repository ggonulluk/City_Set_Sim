import { describe, expect, it } from 'vitest';
import { BORU } from '../src/data/boru';
import { boruHesap, damlaSuresi, damlaYolu, yolBoyu, yolNokta } from '../src/sim/boru';
import { buildDemoCity } from '../src/sim/demo';
import { World, Zone } from '../src/sim/world';

const demo = buildDemoCity();

describe('yer altı boru ağı (SORULAR 94)', () => {
  it('deneme şehrinde her bina bir su yapısına bağlanır, çoğu yolun altından', () => {
    const ag = demo.boru, n = [...ag.uc.values()];
    expect(ag.kaynaklar.length).toBeGreaterThan(1);
    expect(n.length).toBe(demo.buildings.size - ag.kaynaklar.length);
    expect(n.filter((u) => u.kopuk).length).toBeLessThan(n.length * 0.03);
    for (const b of ag.uc.keys()) {
      const d = damlaYolu(demo, ag, b)!;
      expect(ag.kaynaklar).toContain(d.kaynak);
      expect(d.yol.length).toBeGreaterThan(2);
    }
  });

  it('boru kareleri yol ya da patika üstünde, atalar komşu (kesik hat dışında) ve yükler toplanır', () => {
    const ag = demo.boru, N = demo.size;
    let kok = 0;
    for (const k of ag.sira) {
      expect(demo.roads[k] || demo.paths[k]).toBeTruthy();
      const a = ag.ata[k];
      if (a === k) kok += ag.yuk[k];
      else if (!ag.atlama.has(k)) expect(Math.abs((a % N) - (k % N)) + Math.abs(Math.floor(a / N) - Math.floor(k / N))).toBe(1);
    }
    expect(kok).toBe(ag.uc.size);
  });

  it('su yapısı yoksa ağ boştur; ağ hesabı şehri değiştirmez ve önbellekten gelir', () => {
    const bos = new World(1, 32, { map: 'vadi' });
    expect(bos.boru.kaynaklar).toEqual([]);
    expect(bos.boru.sira).toEqual([]);
    const once = JSON.stringify(demo.toSave()), su = { ...demo.supply.su };
    boruHesap(demo);
    expect(JSON.stringify(demo.toSave())).toBe(once);
    expect(demo.supply.su).toEqual(su);
    expect(demo.boru).toBe(demo.boru);
  });

  it('kopuk mahalle ve yolsuz su yapısı da kesik hatla bağlanır', () => {
    const w = { size: 12, roads: new Uint8Array(144), paths: new Uint8Array(144), buildings: new Map() } as unknown as World;
    const b = (i: number, j: number, service?: string) => { const x = { i, j, zone: service ? 0 : 1, service }; w.buildings.set(j * 12 + i, x as never); return x as never; };
    b(1, 1, 'sukulesi'); const uzakEv = b(10, 10);
    let ag = boruHesap(w);
    expect(ag.uc.get(uzakEv)!.kopuk).toBe(true);
    expect(damlaYolu(w, ag, uzakEv)!.yol.at(-1)).toEqual([10.5, 10.5]);
    for (let i = 0; i < 4; i++) w.roads[24 + i] = 1; // su kulesinin yolu
    for (let i = 7; i < 11; i++) w.roads[108 + i] = 1; // evin kopuk yolu
    ag = boruHesap(w);
    expect(ag.uc.get(uzakEv)!.kopuk).toBe(false);
    expect(ag.atlama.size).toBe(1);
  });

  it('damla baştan sona ilerler, süresi sınırlı', () => {
    const yol: [number, number][] = [[0, 0], [4, 0], [4, 4]];
    expect(yolBoyu(yol)).toBe(8);
    expect(yolNokta(yol, 0)).toEqual([0, 0]);
    expect(yolNokta(yol, 0.75)).toEqual([4, 2]);
    expect(yolNokta(yol, 1)).toEqual([4, 4]);
    expect(damlaSuresi([[0, 0], [1, 0]])).toBe(BORU.enAz);
    expect(damlaSuresi([[0, 0], [100, 0]])).toBe(BORU.enCok);
  });
});

describe('kaçağı bul (SORULAR 94, 2. adım)', () => {
  const kur = () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(Array.from({ length: 40 }, (_, k) => [8 + k, 30] as [number, number]), 2);
    w.zoneTiles(Array.from({ length: 30 }, (_, k) => [14 + k, 29] as [number, number]), Zone.Residential);
    for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
    w.placeService(9, 31, 'belediye');
    return w;
  };
  const ev = (w: World) => w.events.start(w.buildingAt(30, 29)!, 'sizinti', 60);

  it('kaçak binaya gelen borunun yol karesinde, en çok birkaç kare geride çıkar', () => {
    const w = kur();
    expect(w.placeService(12, 31, 'sukulesi')).toBe(true);
    for (let n = 0; n < 12; n++) {
      const e = ev(w);
      expect(w.roads[e.boru!]).toBeTruthy();
      expect(w.boru.yuk[e.boru!]).toBeGreaterThan(0);
      expect(Math.abs((e.boru! % 64) - 30)).toBeLessThanOrEqual(BORU.kacakUzak);
      expect(w.events.sizintiAt(e.boru!)!.tur).toBe('sizinti');
    }
    expect(new Set(w.events.list.map((e) => e.boru)).size).toBeGreaterThan(2);
  });

  it('su yapısı yoksa olay eskisi gibi binada kalır ve yine onarılır', () => {
    const w = kur(), e = ev(w);
    expect(e.boru).toBeUndefined();
    expect(w.events.choose(e, 'belediye').ok).toBe(true);
  });

  it('tamir ekibi kaçağın karesine gider, onarınca olay biter', () => {
    const w = kur(); w.placeService(12, 31, 'sukulesi');
    const e = ev(w);
    expect(w.events.choose(e, 'polis').ok).toBe(false);
    expect(w.events.choose(e, 'belediye').ok).toBe(true);
    expect(w.traffic.cars.find((c) => c.id === e.arac)!.path.at(-1)).toBe(e.boru);
    for (let s = 0; s < 1500 && w.events.list.includes(e); s++) w.step();
    expect(w.events.list).not.toContain(e);
    expect(w.events.sizintiAt(e.boru!)).toBeUndefined();
  });

  it('kaçağın yolu yıkılırsa olay kaybolmaz, kaçak başka kareye geçer', () => {
    const w = kur(); w.placeService(12, 31, 'sukulesi');
    const e = ev(w), eski = e.boru!;
    w.roads[eski] = 0; w.version.roads++;
    for (let n = 0; n < 30; n++) w.step();
    expect(w.events.list).toContain(e);
    expect(e.boru).not.toBe(eski);
  });
});
