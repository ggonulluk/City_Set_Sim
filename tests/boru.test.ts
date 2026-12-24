import { describe, expect, it } from 'vitest';
import { BORU } from '../src/data/boru';
import { boruHesap, damlaSuresi, damlaYolu, yolBoyu, yolNokta } from '../src/sim/boru';
import { buildDemoCity } from '../src/sim/demo';
import { World } from '../src/sim/world';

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
