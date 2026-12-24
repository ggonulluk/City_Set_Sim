import { describe, expect, it } from 'vitest';
import { Junction, World, Zone, type Building } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { pose } from '../src/sim/traffic';

const line = (i0: number, j0: number, i1: number, j1: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) out.push([i, j]);
  return out;
};

/** Binaları doğrudan yerleştir (büyümeyi beklemeden). */
function put(w: World, i: number, j: number, zone: 1 | 2 | 3, level: 1 | 2 | 3) {
  const b: Building = { id: 100000 + w.idx(i, j), i, j, zone, level, facing: 0, variant: 0, bornTick: 0 };
  w.zones[w.idx(i, j)] = zone;
  w.buildings.set(w.idx(i, j), b);
  w.version.buildings++;
}

/**
 * Batıda konut mahallesi, doğuda sanayi; aralarında tek bir sokak.
 * variant: 'tek' | 'alternatif' (ikinci paralel yol) | 'bulvar' (yolu yükselt)
 */
function corridor(variant: 'tek' | 'alternatif' | 'bulvar') {
  const w = new World(1, 48, { flat: true });
  // Mahalle yolları geniş (bulvar): darboğaz yalnızca aradaki bağlantı olsun.
  w.placeRoads(line(4, 10, 4, 30), RoadType.Bulvar);
  w.placeRoads(line(40, 10, 40, 30), RoadType.Bulvar);
  // Bağlantı
  w.placeRoads(line(5, 20, 39, 20), variant === 'bulvar' ? RoadType.Bulvar : RoadType.Sokak);
  if (variant === 'alternatif') {
    w.placeRoads(line(5, 12, 39, 12));
    w.placeRoads(line(5, 28, 39, 28));
  }
  for (let j = 10; j <= 30; j++) {
    put(w, 3, j, Zone.Residential, 3);
    put(w, 2, j, Zone.Residential, 1);
    put(w, 41, j, Zone.Industrial, 3);
    put(w, 42, j, Zone.Industrial, 3);
  }
  // Büyüme olmasın: bölgeleri temizle (binalar kalır)
  w.zones.fill(0);
  return w;
}

function run(w: World, ticks: number) {
  for (let k = 0; k < ticks; k++) w.step();
  return w.traffic;
}

describe('rota bulma', () => {
  it('bağlı yollarda rota bulur, kopuk yolda bulamaz', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(line(2, 5, 20, 5));
    w.placeRoads(line(20, 5, 20, 15));
    w.placeRoads(line(25, 5, 28, 5));
    const r = w.traffic.route(w.idx(2, 5), w.idx(20, 15))!;
    expect(r.length).toBe(29);
    expect(w.traffic.route(w.idx(2, 5), w.idx(28, 5))).toBeNull();
  });

  it('daha hızlı yol uzun da olsa tercih edilir', () => {
    const w = new World(1, 32, { flat: true });
    // Kısa ama yavaş: düz sokak. Uzun ama hızlı: bulvar dolambacı.
    w.placeRoads(line(2, 10, 20, 10));
    w.placeRoads(line(2, 11, 2, 12), RoadType.Bulvar);
    w.placeRoads(line(2, 12, 20, 12), RoadType.Bulvar);
    w.placeRoads(line(20, 11, 20, 11), RoadType.Bulvar);
    const r = w.traffic.route(w.idx(2, 10), w.idx(20, 10))!;
    expect(r).toContain(w.idx(10, 12));
  });

  it('yol türü yükseltilebilir', () => {
    const w = new World(1, 32, { flat: true });
    expect(w.placeRoads(line(2, 5, 10, 5))).toBe(9);
    expect(w.placeRoads(line(2, 5, 10, 5), RoadType.Cadde)).toBe(9);
    expect(w.roadType(5, 5)).toBe(RoadType.Cadde);
    expect(w.placeRoads(line(2, 5, 10, 5), RoadType.Cadde)).toBe(0);
  });

  it('her yol türü yıkılabilir', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(line(2, 5, 4, 5), RoadType.Bulvar);
    w.placeRoads(line(2, 7, 4, 7), RoadType.Cadde);
    expect(w.bulldoze([...line(2, 5, 4, 5), ...line(2, 7, 4, 7)])).toBe(6);
    expect(w.roads.every((r) => r === 0)).toBe(true);
  });
});

describe('trafik', () => {
  it('kalabalık tek yol sıkışır', () => {
    const tr = run(corridor('tek'), 1500);
    expect(tr.delayRatio).toBeGreaterThan(1.5);
  });

  // Karşılaştırma ölçütü: aynı sürede tamamlanan yolculuk sayısı.
  // (Ortalama süre yalnızca varabilenleri sayar; sıkışmada kalanlar görünmez.)
  it('alternatif yol eklenince trafik rahatlar', () => {
    const tek = run(corridor('tek'), 1500).tripsDone;
    const alt = run(corridor('alternatif'), 1500).tripsDone;
    expect(alt).toBeGreaterThan(tek * 3);
  });

  it('yolu bulvara çevirmek trafiği rahatlatır', () => {
    const tek = run(corridor('tek'), 1500).tripsDone;
    const bul = run(corridor('bulvar'), 1500).tripsDone;
    expect(bul).toBeGreaterThan(tek * 3);
  });

  it('araçlar kuyrukta birbirinin içinden geçmez', () => {
    const w = corridor('tek');
    let pairs = 0, overlaps = 0;
    for (let n = 0; n < 1000; n++) {
      w.step();
      if (n % 100) continue;
      const groups = new Map<string, number[]>();
      for (const c of w.traffic.cars) {
        if (c.k + 1 >= c.path.length) continue;
        const lanes = w.roads[c.path[c.k]] === RoadType.Bulvar ? 2 : 1;
        const key = `${c.path[c.k]}>${c.path[c.k + 1]}:${c.lane % lanes}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(c.t);
      }
      for (const ts of groups.values()) {
        ts.sort((a, b) => a - b);
        for (let k = 1; k < ts.length; k++) { pairs++; if (ts[k] - ts[k - 1] < 0.3) overlaps++; }
      }
    }
    expect(pairs).toBeGreaterThan(50);
    expect(overlaps / pairs).toBeLessThan(0.02);
  });
});

/** Artı biçimli iki cadde; batıda ve kuzeyde evler, doğuda ve güneyde iş. Tek merkez kavşak. */
function cross(junction: number, level: 1 | 2 | 3) {
  const w = new World(1, 48, { flat: true });
  w.placeRoads(line(4, 24, 44, 24), RoadType.Cadde);
  w.placeRoads(line(24, 4, 24, 44), RoadType.Cadde);
  for (let k = 4; k <= 18; k++) {
    put(w, k, 23, Zone.Residential, level); put(w, 23, k, Zone.Residential, level);
    put(w, 48 - k, 25, Zone.Industrial, level); put(w, 25, 48 - k, Zone.Industrial, level);
  }
  w.zones.fill(0);
  w.setJunctions([[24, 24]], junction);
  return w;
}

describe('kavşaklar', () => {
  it('kavşak düzeni yalnızca kavşak karelerine konur', () => {
    const w = cross(Junction.Yield, 1);
    expect(w.isJunction(24, 24)).toBe(true);
    expect(w.setJunctions([[24, 24], [10, 24]], Junction.Light)).toBe(1);
    expect(w.junctions[w.idx(24, 24)]).toBe(Junction.Light);
  });

  it('yoğun kavşakta ışık ve göbek, dur-bak-geçten çok daha fazla araç geçirir', () => {
    const yieldDone = run(cross(Junction.Yield, 3), 2000).tripsDone;
    const light = run(cross(Junction.Light, 3), 2000).tripsDone;
    const round = run(cross(Junction.Roundabout, 3), 2000).tripsDone;
    expect(light).toBeGreaterThan(yieldDone * 1.6);
    expect(round).toBeGreaterThan(yieldDone * 1.4);
  });

  it('eski tip katlı kavşak (dönüşe açık) yoğun kavşakta ışıktan da fazla araç geçirir', () => {
    const light = run(cross(Junction.Light, 3), 2000).tripsDone;
    const w = cross(Junction.Katli, 3);
    w.katliDuz.fill(0); // eski kayıt gibi
    const katli = run(w, 2000).tripsDone;
    expect(katli).toBeGreaterThan(light * 1.15);
  });

  it('sakin kavşakta düzen fark yaratmaz', () => {
    const a = run(cross(Junction.Yield, 1), 2000).tripsDone;
    const b = run(cross(Junction.Light, 1), 2000).tripsDone;
    expect(Math.abs(a - b)).toBeLessThan(a * 0.1);
  });

  /** Doğu-batı yolu kalabalık, kuzey-güney yolu sakin. */
  function dengesiz(tur: number) {
    const w = new World(1, 48, { flat: true });
    w.placeRoads(line(4, 24, 44, 24), RoadType.Cadde);
    w.placeRoads(line(24, 4, 24, 44), RoadType.Cadde);
    for (let k = 4; k <= 18; k++) {
      put(w, k, 23, Zone.Residential, 3); put(w, 48 - k, 25, Zone.Industrial, 3);
      if (k % 3 === 0) { put(w, 23, k, Zone.Residential, 1); put(w, 25, 48 - k, Zone.Industrial, 1); }
    }
    w.zones.fill(0);
    w.akademi.add('sinyal');
    expect(w.setJunctions([[24, 24]], tur)).toBe(1);
    return w;
  }

  it('akıllı ışık dengesiz kavşakta düz ışıktan çok araç geçirir, dolu kavşakta zarar vermez (Not 94)', () => {
    const duz = run(dengesiz(Junction.Light), 2000).tripsDone;
    expect(run(dengesiz(Junction.Akilli), 2000).tripsDone).toBeGreaterThan(duz * 1.12);
    const w = cross(Junction.Yield, 3);
    w.akademi.add('sinyal');
    w.setJunctions([[24, 24]], Junction.Akilli);
    expect(run(w, 2000).tripsDone).toBeGreaterThan(run(cross(Junction.Light, 3), 2000).tripsDone * 0.93);
  });

  it('akıllı ışık derssiz ve eski çağda kurulmaz, kayda geçer', () => {
    const w = cross(Junction.Light, 1);
    expect(w.setJunctions([[24, 24]], Junction.Akilli)).toBe(0);
    expect(w.refused).toBe('akademi');
    expect(w.junctions[w.idx(24, 24)]).toBe(Junction.Light);
    w.akademiBitir('sinyal');
    expect(w.setJunctions([[24, 24]], Junction.Akilli)).toBe(1);
    expect(World.fromSave(w.toSave()).junctions[w.idx(24, 24)]).toBe(Junction.Akilli);
    const eski = new World(1, 48, { flat: true }); eski.cag = '1900';
    eski.placeRoads(line(4, 24, 44, 24)); eski.placeRoads(line(24, 4, 24, 44));
    eski.akademi.add('sinyal');
    expect(eski.setJunctions([[24, 24]], Junction.Akilli)).toBe(0);
  });

  it('ışık iki ekseni sırayla yeşil yapar, arada herkese kırmızı yanar', () => {
    const w = cross(Junction.Light, 1);
    const seen = new Set<number>();
    w.step(); // kavşak bağlantıları hesaplansın
    for (let t = 0; t < 8; t += 0.1) { w.traffic.advanceLights(0.1); seen.add(w.traffic.lightAxis(w.idx(24, 24))); }
    expect([...seen].sort()).toEqual([-1, 0, 1]);
  });
});

describe('eğimli yol', () => {
  it('yamaçtaki yolun enine eğimi düzlenir', () => {
    const w = new World(1, 16, { flat: true });
    const h = w.terrain.heights, s = 17;
    // Kuzey-güney yönünde eğimli arazi: z arttıkça yükselir
    for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) h[j * s + i] = 1 + j * 0.3 + i * 0.1;
    w.placeRoads(line(3, 5, 10, 5)); // doğu-batı yol
    for (let i = 3; i <= 11; i++) expect(h[5 * s + i]).toBeCloseTo(h[6 * s + i]);
    expect(w.version.terrain).toBeGreaterThan(0);
  });
});

describe('araç konumu', () => {
  it('düz giderken sağ şeritte kalır, dönüşte kavis çizer', () => {
    const N = 10, out = { x: 0, z: 0, dx: 0, dz: 0 };
    // Doğuya (+x) düz: sağ taraf +z
    pose(N, 11, 12, 13, 0.5, 0.2, out);
    expect(out.x).toBeCloseTo(2.5);
    expect(out.z).toBeCloseTo(1.7);
    // Doğudan güneye (+z) dönüş: ortada kavis
    pose(N, 11, 12, 22, 0.5, 0.2, out);
    expect(out.x).toBeLessThan(2.5);
    expect(out.z).toBeGreaterThan(1.5);
  });
});
