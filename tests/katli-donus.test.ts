import { describe, expect, it } from 'vitest';
import { Junction, World } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};

/** Artı biçimli iki cadde, merkez (24, 24). */
function arti() {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(10, 24, 38, 24), RoadType.Cadde);
  w.placeRoads(line(24, 10, 24, 38), RoadType.Cadde);
  return w;
}

/** Rota merkez karede dönüyor mu? */
function doner(w: World, p: number[]): boolean {
  const k = w.idx(24, 24), q = p.indexOf(k);
  return q > 0 && q + 1 < p.length && Math.abs(k - p[q - 1]) !== Math.abs(p[q + 1] - k);
}

describe('katlı kavşakta dönüş yok (Not 111)', () => {
  it('yeni katlı kavşakta köprüden dönülmez; yan bağlantı yoksa uyarı verir', () => {
    const w = arti();
    expect(w.setJunctions([[24, 24]], Junction.Katli)).toBe(1);
    expect(w.katliDuzMu(w.idx(24, 24))).toBe(true);
    expect(w.katliUyari).toEqual({ i: 24, j: 24 });
    // Kuzeyden doğuya yol yok, düz geçiş var
    expect(w.traffic.route(w.idx(24, 12), w.idx(36, 24))).toBeNull();
    const duz = w.traffic.route(w.idx(24, 12), w.idx(24, 36));
    expect(duz).not.toBeNull();
  });

  it('yan bağlantı yolu yapılınca dönen araç onu kullanır', () => {
    const w = arti();
    // Kuzeydoğu çeyreğinde bağlantı (yonca yaprağı gibi) ve öteki çeyrekler
    w.placeRoads(line(24, 20, 28, 20)); w.placeRoads(line(28, 20, 28, 24));
    w.placeRoads(line(20, 28, 24, 28)); w.placeRoads(line(20, 24, 20, 28));
    w.placeRoads(line(20, 20, 24, 20)); w.placeRoads(line(20, 20, 20, 24));
    w.placeRoads(line(24, 28, 28, 28)); w.placeRoads(line(28, 24, 28, 28));
    w.setJunctions([[24, 24]], Junction.Katli);
    expect(w.katliUyari).toBeNull();
    const p = w.traffic.route(w.idx(24, 12), w.idx(36, 24))!;
    expect(p).not.toBeNull();
    expect(doner(w, p)).toBe(false);
  });

  it('eski kayıttaki katlı kavşak dönüşe açık kalır, yeni tip kayıtta korunur', () => {
    const w = arti();
    w.setJunctions([[24, 24]], Junction.Katli);
    const yeni = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(yeni.katliDuzMu(yeni.idx(24, 24))).toBe(true);
    const d = JSON.parse(JSON.stringify(w.toSave()));
    delete d.katliDuz; // eski kayıt: alan yok
    const eski = World.fromSave(d);
    expect(eski.junctions[eski.idx(24, 24)]).toBe(Junction.Katli);
    expect(eski.katliDuzMu(eski.idx(24, 24))).toBe(false);
    const p = eski.traffic.route(eski.idx(24, 12), eski.idx(36, 24))!;
    expect(doner(eski, p)).toBe(true);
  });
});
