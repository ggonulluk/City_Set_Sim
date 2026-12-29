import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { SUSLAR, SUS_SINIR } from '../src/data/suslar';

const town = () => {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(Array.from({ length: 20 }, (_, k) => [10 + k, 30] as [number, number]), 1);
  return w;
};
const row = (i0: number, j: number, n: number) => Array.from({ length: n }, (_, k) => [i0 + k, j] as [number, number]);

describe('süsler (Peyzaj 5b)', () => {
  it('boş kareye konur; yol, bölge ve bina üstüne konmaz', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 5), Zone.Residential);
    expect(w.canDecor(12, 30, 'cicek')).toBe(false); // yol
    expect(w.canDecor(12, 29, 'cicek')).toBe(false); // bölge
    expect(w.placeDecor([[20, 20]], 'cicek')).toBe(1);
    expect(w.decorAt(20, 20)).toBe('cicek');
    expect(w.canDecor(20, 20, 'cesme')).toBe(false); // dolu (küçük süs araya konur: tests/araya.test.ts)
    expect(w.canZone(20, 20, Zone.Residential)).toBe(false); // bölge boyama süsü silmez
  });

  it('lamba ve bank patikaya konur, çiçek konmaz; lambalar sürüklerken aralıklı', () => {
    const w = town();
    w.placePaths(row(10, 20, 10));
    expect(w.canDecor(12, 20, 'cicek')).toBe(false);
    expect(w.canDecor(12, 20, 'bank')).toBe(true);
    expect(w.placeDecor(row(10, 20, 10), 'lamba')).toBe(5);
  });

  it('yol çizilince ve yıkınca süs kalkar; patika lambayı korur', () => {
    const w = town();
    w.placeDecor([[15, 25], [16, 25]], 'cicek');
    w.placeDecor([[17, 25]], 'lamba');
    w.placeRoads([[15, 25]], 1);
    expect(w.decorAt(15, 25)).toBeNull();
    w.placePaths([[16, 25], [17, 25]]);
    expect(w.decorAt(16, 25)).toBeNull();
    expect(w.decorAt(17, 25)).toBe('lamba');
    expect(w.canBulldoze(17, 25)).toBe(true);
    w.bulldoze([[17, 25]]);
    expect(w.decorAt(17, 25)).toBeNull();
  });

  it('mutluluğa katkı toplanır ama sınırı aşmaz; park üstüne eklenir', () => {
    const w = town();
    expect(w.coverageAt(20, 22, 'mutluluk')).toBe(0);
    w.placeDecor([[20, 22]], 'cicek');
    const one = w.coverageAt(20, 22, 'mutluluk');
    expect(one).toBeGreaterThan(0);
    w.placeDecor([[19, 22], [21, 22], [20, 21], [20, 23]], 'cicek');
    w.placeDecor([[19, 21], [21, 21], [19, 23], [21, 23]], 'cesme');
    const many = w.coverageAt(20, 22, 'mutluluk');
    expect(many).toBeGreaterThan(one);
    expect(many).toBeLessThanOrEqual(SUS_SINIR.mutluluk! + 1e-6);
    // Parkın yanında: park + süs
    w.placeService(22, 28, 'park');
    expect(w.coverageAt(21, 23, 'mutluluk')).toBeGreaterThan(SUS_SINIR.mutluluk!);
  });

  it('lambalar güvenliği biraz artırır, karakolun yerini tutmaz', () => {
    const w = town();
    w.placeDecor(row(10, 29, 20), 'lamba');
    const g = w.coverageAt(14, 29, 'guvenlik');
    expect(g).toBeGreaterThan(0);
    expect(g).toBeLessThan(0.25); // YETERLI
  });

  it('bedel öğe başına; para yetmezse konmaz', () => {
    const w = town();
    w.mode = 'simulasyon';
    w.money = 30;
    expect(w.decorCost(row(20, 20, 3), 'cicek')).toBe(3 * SUSLAR.cicek.fiyat);
    expect(w.placeDecor([[20, 20]], 'cesme')).toBe(0);
    expect(w.refused).toBe('para');
    expect(w.placeDecor(row(20, 20, 3), 'cicek')).toBe(3);
    expect(w.money).toBe(30 - 3 * SUSLAR.cicek.fiyat);
  });

  it('kayıtta saklanır; eski görev sırası korunur', () => {
    const w = town();
    w.placeDecor([[20, 20]], 'oyun');
    w.placeDecor(row(10, 25, 4), 'cali');
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.decorAt(20, 20)).toBe('oyun');
    expect(w2.decorCount).toBe(5);
    const old = { ...w.toSave(), v: 4, gorev: 10 };
    expect(World.fromSave(old).missions.index).toBe(11);
  });
});

describe('zemin, kıyı, plaj ve yaya geçidi (Peyzaj 5c)', () => {
  /** Düz arazide küçük bir göl açar (köşeleri su düzeyinin altına indirir). */
  const lake = () => {
    const w = new World(5, 64, { flat: true });
    const t = w.terrain, s = w.size + 1;
    for (let y = 20; y <= 26; y++) for (let x = 20; x <= 26; x++) t.heights[y * s + x] = Math.max(0.25, t.waterLevel - 0.1);
    for (let j = 20; j < 26; j++) for (let i = 20; i < 26; i++) t.tiles[w.idx(i, j)] = 0; // Su
    return w;
  };

  it('plaj ve kıyı taşı yalnızca suya bitişik kareye', () => {
    const w = lake();
    expect(w.canDecor(19, 22, 'plaj')).toBe(true);
    expect(w.canDecor(15, 22, 'plaj')).toBe(false); // sudan uzak
    expect(w.canDecor(22, 22, 'plaj')).toBe(false); // suyun içi
    expect(w.placeDecor([[19, 21], [19, 22], [19, 23]], 'plaj')).toBe(3);
    expect(w.groundAt(19, 22)).toBe('plaj');
    expect(w.placeDecor([[26, 22]], 'kiyi')).toBe(1);
  });

  it('zemin üstüne süs konur; bölge boyama zemini silmez; yıkım siler', () => {
    const w = lake();
    w.placeDecor([[10, 10], [11, 10]], 'meydan');
    expect(w.placeDecor([[10, 10]], 'cesme')).toBe(1);
    expect(w.groundAt(10, 10)).toBe('meydan');
    expect(w.canZone(11, 10, Zone.Residential)).toBe(false);
    w.bulldoze([[10, 10]]);
    expect(w.groundAt(10, 10)).toBeNull();
    expect(w.decorAt(10, 10)).toBeNull();
  });

  it('yaya geçidi düz yola konur, kavşağa konmaz; yürüyenleri artırır', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(row(10, 30, 21), 1);
    w.placeRoads(Array.from({ length: 10 }, (_, k) => [20, 31 + k] as [number, number]), 1);
    expect(w.canDecor(20, 30, 'gecit')).toBe(false); // kavşak
    expect(w.canDecor(15, 25, 'gecit')).toBe(false); // yol değil
    expect(w.canDecor(14, 30, 'gecit')).toBe(true);
    // Evler ve yakında dükkân: yürüme payı geçitle artar
    w.zoneTiles(row(10, 29, 8), Zone.Residential);
    w.zoneTiles(row(12, 31, 4), Zone.Commercial);
    for (let i = 10; i < 18; i++) w.placeBuilding(i, 29, 1);
    for (let i = 12; i < 16; i++) w.placeBuilding(i, 31, 1);
    w.step();
    const before = w.traffic.walkShare;
    w.placeDecor([[14, 30]], 'gecit');
    expect(w.hasCrossing(14, 30)).toBe(true);
    w.step();
    expect(w.traffic.walkShare).toBeGreaterThan(before);
    // Yol yıkılınca geçit de gider
    w.bulldoze([[14, 30]]);
    expect(w.hasCrossing(14, 30)).toBe(false);
  });

  it('kafe ekonomiye de katkı verir; zemin ve geçit kayda girer', () => {
    const w = lake();
    w.placeDecor([[10, 10]], 'kafe');
    expect(w.coverageAt(10, 11, 'ekonomi')).toBeGreaterThan(0);
    w.placeDecor([[19, 22]], 'plaj');
    w.placeRoads(row(30, 40, 5), 1);
    w.placeDecor([[32, 40]], 'gecit');
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.groundAt(19, 22)).toBe('plaj');
    expect(w2.hasCrossing(32, 40)).toBe(true);
    expect(w2.decorCount).toBe(3);
  });
});

describe('çiçek öbekleri, süs fırçası, otopark (Not 20, 22)', () => {
  const rect = (i0: number, j0: number, n: number) => { const o: [number, number][] = []; for (let j = j0; j < j0 + n; j++) for (let i = i0; i < i0 + n; i++) o.push([i, j]); return o; };

  it('aynı kareye dokundukça öbek eklenir, en çok 4', () => {
    const w = town();
    const k = w.idx(12, 25);
    for (let n = 0; n < 6; n++) w.placeDecor([[12, 25]], 'cicek');
    expect(w.clumps(k)).toBe(4);
    expect(w.canDecor(12, 25, 'cicek')).toBe(false);
    expect(w.canDecor(12, 25, 'susAgaci')).toBe(false); // başka tür üstüne konmaz
  });

  it('seyrek alan karelerin bir kısmını, sık alan hepsini doldurur', () => {
    const w = town();
    w.placeDecor(rect(5, 5, 8), 'cicek', 1);
    let filled = 0;
    for (const [i, j] of rect(5, 5, 8)) if (w.decorAt(i, j)) filled++;
    expect(filled).toBeGreaterThan(10);
    expect(filled).toBeLessThan(54);
    w.placeDecor(rect(20, 5, 5), 'susAgaci', 2);
    for (const [i, j] of rect(20, 5, 5)) expect(w.clumps(w.idx(i, j))).toBe(3);
  });

  it('öbek sayısı kayda girer; otopark konur', () => {
    const w = town();
    w.placeDecor([[12, 25]], 'cicek', 2);
    w.placeDecor([[14, 29]], 'otopark');
    w.placeDecor([[16, 29]], 'katliOtopark');
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.clumps(w2.idx(12, 25))).toBe(3);
    expect(w2.decorAt(14, 29)).toBe('otopark');
    expect(w2.decorAt(16, 29)).toBe('katliOtopark');
  });
});

describe('talep nedenleri (Not 23)', () => {
  it('iş yeri yoksa ev talebinin nedeni "iş yok"; nüfus varken dükkân isteniyor', () => {
    const w = town();
    w.zoneTiles(row(10, 29, 15), Zone.Residential);
    for (const [i, j] of row(10, 29, 15)) w.placeBuilding(i, j, 3);
    for (let n = 0; n < 30; n++) w.step();
    expect(w.demand.why?.r[0]).toBe('isYok');
    expect(w.demand.why?.c[0]).toBe('alisveris');
    expect(w.demand.c).toBeGreaterThan(0.15);
  });
});
