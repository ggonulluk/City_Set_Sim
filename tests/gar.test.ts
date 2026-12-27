import { afterEach, describe, expect, it } from 'vitest';
import { GAR } from '../src/data/gar';
import { HIZMET_FIYAT } from '../src/data/ekonomi';
import { hizmetVar } from '../src/data/hizmetler';
import { Ray, RAY, RAYLAR } from '../src/data/raylar';
import { haydarpasaModel, trenGariModel } from '../src/render/gar';
import { ucgen } from '../src/render/lod';
import { MapEditor } from '../src/sim/mapEdit';
import { GeriAl } from '../src/sim/undo';
import { World, Zone } from '../src/sim/world';
import { walkerPose } from '../src/sim/traffic';
import { durakAnahtar } from '../src/sim/yolcu';

const sira = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const sutun = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i, j + k]);
const duz = () => { const w = new World(5, 64, { flat: true }); w.mode = 'serbest'; return w; };

/** Evler istasyondan 6 kare uzakta (garsız alanın dışında), öbür uçta dükkânlar. Yol garın önünde. */
function sehir(gar: boolean) {
  const w = duz();
  w.placeRoads(sira(4, 30, 50), 2);
  w.placeRails(sira(6, 28, 44), Ray.Tren);
  w.placeStop(16, 28); w.placeStop(42, 28);
  w.zoneTiles(sira(20, 31, 4), Zone.Residential); w.zoneTiles(sira(40, 31, 6), Zone.Commercial);
  for (let k = 0; k < 3; k++) w.placeBuilding(21 + k, 31, 3);
  for (let k = 0; k < 6; k++) w.placeBuilding(40 + k, 31, 3);
  if (gar) expect(w.placeService(15, 29, 'trenGari')).toBe(true);
  w.tick = 300;
  w.step();
  return w;
}

afterEach(() => { GAR.acik = true; });

describe('tren garı (SORULAR 236)', () => {
  it('yalnızca düz rayın yanına kurulur, sırtı raya döner, istasyonu kendisi açar', () => {
    const w = duz();
    expect(w.serviceWhy(20, 20, 'trenGari')).toBe('ray');
    w.placeRails(sira(10, 20, 20), Ray.Tren);
    expect(w.serviceWhy(18, 23, 'trenGari')).toBe('ray'); // rayın iki kare uzağı
    expect(w.serviceWhy(18, 21, 'trenGari', 1)).toBe('ray'); // dik duruş
    expect(w.placeService(18, 21, 'trenGari')).toBe(true); // rayın güneyi: yüz güneye
    expect(w.buildingAt(18, 21)!.facing).toBe(0);
    expect(w.stops[w.idx(19, 20)]).toBe(1); // ortadaki kare
    expect(w.placeService(24, 19, 'trenGari')).toBe(true); // kuzeyi: yüz kuzeye
    expect(w.buildingAt(24, 19)!.facing).toBe(2);
    expect(w.rotateAt(18, 21)).toBe(false); // sırtı rayda kalır
    expect(w.buildingAt(18, 21)!.facing).toBe(0);
    // Yol sonradan yapılınca sırtını raydan çevirmez
    w.placeRoads(sira(16, 18, 14)); for (let k = 0; k < 5; k++) w.step();
    expect(w.buildingAt(18, 21)!.facing).toBe(0);
  });

  it('dikey rayda da çalışır; tramvay ve metro rayı yetmez', () => {
    const w = duz();
    w.placeRails(sutun(20, 10, 20), Ray.Tren);
    const y = w.hizmetYeri(21, 20, 'trenGari');
    expect([y.why, y.yon]).toEqual([null, 1]);
    expect(w.placeService(y.i, y.j, 'trenGari', y.yon)).toBe(true);
    expect(w.buildingAt(21, 20)!.facing).toBe(1);
    const w2 = duz();
    w2.placeRails(sira(10, 20, 20), Ray.Metro);
    expect(w2.serviceWhy(18, 21, 'trenGari')).toBe('ray');
  });

  it('var olan istasyonu kullanır, ikincisini açmaz; istasyon bedeli alınmaz', () => {
    const w = duz();
    w.placeRails(sira(10, 20, 20), Ray.Tren);
    w.placeStop(20, 20);
    w.placeService(18, 21, 'trenGari');
    expect(w.stops.reduce((a, b) => a + b, 0)).toBe(1);
    const p = duz(); p.mode = 'simulasyon'; p.population = 5000; p.money = 5000; p.rekor = 5000;
    p.placeRails(sira(10, 20, 20), Ray.Tren);
    const once = p.money;
    expect(p.placeService(18, 21, 'trenGari')).toBe(true);
    expect(once - p.money).toBe(HIZMET_FIYAT.trenGari.fiyat);
  });

  it('istasyonun yolcu alanı 4 yerine 7 kare olur; yolsuz gar etki etmez', () => {
    expect(RAYLAR[1].yakin).toBe(4);
    const a = sehir(false), b = sehir(true), k = a.idx(16, 28), d = durakAnahtar(k, 1);
    expect(a.traffic.yolcular.yakin(d).ev.length).toBe(0);
    expect(b.traffic.yolcular.yakin(d).ev.length).toBeGreaterThan(0);
    expect(a.traffic.railShare).toBe(0);
    expect(b.traffic.railShare).toBeGreaterThan(0);
    const c = duz();
    c.placeRails(sira(10, 20, 20), Ray.Tren);
    c.placeService(18, 21, 'trenGari');
    expect(c.garDuraklar.size).toBe(0);
    expect(c.garHal(c.buildingAt(18, 21)!)).toBe('yolsuz');
    c.placeRoads(sira(4, 22, 40));
    expect(c.garDuraklar.size).toBe(1);
    expect(c.garHal(c.buildingAt(18, 21)!)).toBe('tekDurak');
  });

  it('yolcu garın içinden perona geçer, sıçramadan biner', () => {
    const w = sehir(true), k = w.idx(16, 28), d = durakAnahtar(k, 1), P = { x: 0, z: 0, dx: 0, dz: 0 }, son = new Map<number, [number, number]>();
    let sicrama = 0, bekledi = 0;
    expect(w.traffic.yolcular.yolsuz(k)).toBe(false);
    for (let n = 0; n < 1500; n++) {
      w.step();
      const yeni = new Map<number, [number, number]>();
      for (const p of w.traffic.walkers) {
        walkerPose(w, p, 0, P); yeni.set(p.id, [P.x, P.z]);
        const e = son.get(p.id); if (e) sicrama = Math.max(sicrama, Math.hypot(P.x - e[0], P.z - e[1]));
        if (p.durak === d && p.hal === 'bekle') bekledi++;
      }
      son.clear(); for (const [i, v] of yeni) son.set(i, v);
    }
    expect(bekledi).toBeGreaterThan(0);
    expect(sicrama).toBeLessThan(0.2);
    expect(w.traffic.yolcular.bugunBinen(d)).toBeGreaterThan(0);
  });

  it('Haydarpaşa’nın önüne ray gelince istasyon açılır ve gar olur', () => {
    const w = new World(5, 64, { flat: true, map: 'istanbul' }); w.mode = 'serbest';
    const S = w.terrain.size + 1;
    for (let j = 0; j <= 64; j++) for (let i = 0; i <= 10; i++) w.terrain.heights[j * S + i] = w.terrain.waterLevel - 0.7;
    new MapEditor(w.terrain, w.seed).retile(0, 0, 63, 63); w.version.terrain++;
    const y = w.hizmetYeri(11, 30, 'haydarpasa');
    expect(w.placeService(y.i, y.j, 'haydarpasa', y.yon)).toBe(true);
    const b = w.buildingAt(y.i, y.j)!;
    expect(b.facing).toBe(1);
    expect(w.garHal(b)).toBe('raysiz');
    w.placeRails(sira(y.i + 2, y.j + 1, 20), Ray.Tren);
    expect(w.garDurak(b)).toBe(w.idx(y.i + 2, y.j + 1));
    w.placeStop(y.i + 18, y.j + 1); w.placePaths(sira(y.i + 2, y.j, 12)); w.placeRoads(sutun(y.i + 14, y.j - 8, 9));
    expect(w.garHal(b)).toBe('calisiyor');
    expect(w.garDuraklar.get(w.idx(y.i + 2, y.j + 1))).toBe(b);
  });

  it('kapalıyken eski davranış; istasyonlar garsız aynen kalır', () => {
    const w = sehir(true), d = durakAnahtar(w.idx(16, 28), 1);
    GAR.acik = false;
    expect(hizmetVar('trenGari', 'gunumuz')).toBe(false);
    expect(w.garDuraklar.size).toBe(0);
    w.traffic.yolcular.yenile();
    expect(w.traffic.yolcular.yakin(d).ev.length).toBe(0);
    expect(w.garHal(w.buildingAt(15, 29)!)).toBeNull();
  });

  it('kayıt ve geri al: gar ve açtığı istasyon birlikte döner; model bütçesi', () => {
    const w = duz(), g = new GeriAl();
    w.placeRails(sira(10, 20, 20), Ray.Tren);
    g.before(w); w.placeService(18, 21, 'trenGari'); g.commit(w);
    const s = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(s.garDurak(s.buildingAt(18, 21)!)).toBe(w.idx(19, 20));
    const u = g.undo(w)!;
    expect(u.buildingAt(18, 21)).toBeUndefined();
    expect(u.stops[u.idx(19, 20)]).toBe(0);
    expect(ucgen(haydarpasaModel())).toBeLessThanOrEqual(5000);
    expect(ucgen(trenGariModel())).toBeLessThanOrEqual(1500);
    expect(GAR.bekleyen).toBeGreaterThan(RAY.bekleyen[1]);
  });
});
