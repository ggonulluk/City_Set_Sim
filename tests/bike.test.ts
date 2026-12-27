import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import * as THREE from 'three';
import { BikeView, bisikletYeri } from '../src/render/bikeView';

const row = (j: number, i0: number, i1: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);

describe('bisiklet yolu (Not 41)', () => {
  it('yolda ve patikada olur, boş arazide olmaz; yıkınca önce şerit gider', () => {
    const w = new World(4, 40, { flat: true });
    w.placeRoads(row(10, 5, 20), 2);
    w.placePaths(row(14, 5, 10));
    expect(w.canBike(8, 10)).toBe(true);
    expect(w.canBike(8, 14)).toBe(true);
    expect(w.canBike(8, 20)).toBe(false);
    expect(w.placeBikes([...row(10, 5, 12), ...row(14, 5, 10), [8, 20]])).toBe(14);
    expect(w.topLayer(8, 10)).toBe('bisiklet');
    w.bulldozeTop([[8, 10]]);
    expect(w.bikes[w.idx(8, 10)]).toBe(0);
    expect(w.isRoad(8, 10)).toBe(true);
    w.bulldoze([[6, 14]]);
    expect(w.bikes[w.idx(6, 14)]).toBe(0);
    expect(World.fromSave(w.toSave()).bikes[w.idx(9, 10)]).toBe(1);
  });

  it('evlerin yanından geçen bisiklet yolu araba yolculuğunu azaltır', () => {
    const w = buildDemoCity();
    w.bikes.fill(0); w.version.paths++;
    w.step();
    expect(w.traffic.bikeShare).toBe(0);
    // Evlerin yanındaki bütün yollara bisiklet şeridi
    const tiles: [number, number][] = [];
    for (const b of w.buildings.values()) if (b.zone === Zone.Residential)
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (w.canBike(b.i + di, b.j + dj)) tiles.push([b.i + di, b.j + dj]);
    w.mode = 'serbest';
    expect(w.placeBikes(tiles)).toBeGreaterThan(20);
    w.step();
    expect(w.traffic.bikeShare).toBeGreaterThan(0.05);
  });

  it('bisikletli virajda sıçramaz: yer, yön ve hız sürer; şeridin üstünde kalır (SORULAR 257)', () => {
    const w = new World(4, 40, { flat: true });
    // İki art arda viraj, sonra patikaya geçip çıkmaza varır
    w.placeRoads([...row(10, 5, 10), [10, 11], [10, 12], ...row(13, 10, 14), [14, 14], [14, 15]], 2);
    w.placePaths([[14, 16], [14, 17], [15, 17], [16, 17], [16, 18]]);
    w.placeBikes([...row(10, 5, 10), [10, 11], [10, 12], ...row(13, 10, 14), [14, 14], [14, 15], [14, 16], [14, 17], [15, 17], [16, 17], [16, 18]]);
    const v = new BikeView(w), m = new THREE.Matrix4(), im = v.group.children[0] as THREE.InstancedMesh, once: { x: number; z: number; a: number }[] = [];
    v.update(0, 10); expect(v.count).toBeGreaterThan(1);
    let enCok = 0, donus = 0;
    for (let f = 0; f < 6000; f++) {
      v.update(1 / 60, 10);
      for (let n = 0; n < v.count; n++) {
        im.getMatrixAt(n, m); const e = m.elements, y = { x: e[12], z: e[14], a: Math.atan2(-e[2], e[0]) }, o = once[n];
        if (o) { enCok = Math.max(enCok, Math.hypot(y.x - o.x, y.z - o.z)); const uc = Math.min(Math.hypot(y.x - 5.5, y.z - 10.5), Math.hypot(y.x - 16.5, y.z - 18.5)) < 0.8; if (!uc) donus = Math.max(donus, Math.abs(Math.atan2(Math.sin(y.a - o.a), Math.cos(y.a - o.a)))); }
        once[n] = y;
      }
    }
    expect(enCok).toBeLessThan(0.035); // eskiden virajda 0,47 kare
    expect(donus).toBeLessThan(0.15); // eskiden 1,57 (çıkmaz uçlardaki dar geri dönüş sayılmaz)
    // Virajda köşeye uzaklık sabit: iç şerit 0,17, dış şerit 0,83 (yeşil yaylar da orada)
    const p = { x: 0, z: 0, dx: 0, dz: 0 };
    for (const t of [0, 0.3, 0.7, 1]) {
      bisikletYeri(40, 9 + 400, 10 + 400, 10 + 440, t, 0.33, p); expect(Math.hypot(p.x - 10, p.z - 11)).toBeCloseTo(0.17, 6);
      bisikletYeri(40, 9 + 400, 10 + 400, 10 + 360, t, 0.33, p); expect(Math.hypot(p.x - 10, p.z - 10)).toBeCloseTo(0.83, 6);
    }
  });
});
