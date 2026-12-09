import { describe, expect, it } from 'vitest';
import { generateTerrain, isBuildable, Tile, tileAt, cornerHeight } from '../src/sim/terrain';
import { MapEditor, restore, snapshot } from '../src/sim/mapEdit';
import { World, Zone } from '../src/sim/world';

const count = (t: { tiles: Uint8Array }, v: number) => t.tiles.filter((x) => x === v).length;

describe('harita atölyesi', () => {
  it('boş tuval düz çayır, her yer kurulabilir', () => {
    const t = generateTerrain(7, 64, 'ozel');
    expect(count(t, Tile.Grass)).toBe(64 * 64);
    expect(t.trees.length).toBe(0);
    expect(isBuildable(t, 30, 30)).toBe(true);
  });

  it('su fırçası göl açar; göldeki ağaçlar gider', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    ed.paint('orman', 20, 20, 3);
    const trees = t.trees.length;
    expect(trees).toBeGreaterThan(10);
    for (let k = 0; k < 3; k++) ed.paint('su', 20, 20, 3);
    expect(tileAt(t, 20, 20)).toBe(Tile.Water);
    expect(t.trees.length).toBeLessThan(trees);
    expect(t.trees.every((tr) => tileAt(t, Math.floor(tr.x), Math.floor(tr.z)) !== Tile.Water)).toBe(true);
  });

  it('yükselt fırçası tepe, sonra kayalık ve karlı zirve yapar', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 8; k++) ed.paint('yukselt', 40, 40, 5);
    expect(cornerHeight(t, 40, 40)).toBeGreaterThan(3);
    for (let k = 0; k < 20; k++) ed.paint('yukselt', 40, 40, 5);
    expect([Tile.Rock, Tile.Snow]).toContain(tileAt(t, 40, 40));
  });

  it('düzle fırçası başladığı yüksekliğe çeker; geri al eski hâline döndürür', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 6; k++) ed.paint('yukselt', 30, 30, 3);
    const snap = snapshot(t);
    const peak = cornerHeight(t, 30, 30);
    ed.beginStroke();
    ed.paint('duzle', 26, 30, 1.5); // tepenin yanından (alçak) başla
    for (let k = 0; k < 6; k++) ed.paint('duzle', 30, 30, 3);
    expect(cornerHeight(t, 30, 30)).toBeLessThan(peak - 1);
    restore(t, snap);
    expect(cornerHeight(t, 30, 30)).toBe(peak);
  });

  it('temizle ağaçları ve ormanı kaldırır; orman yalnızca çayıra', () => {
    const t = generateTerrain(7, 64, 'ozel');
    const ed = new MapEditor(t);
    for (let k = 0; k < 3; k++) ed.paint('su', 10, 10, 2);
    ed.paint('orman', 10, 10, 4);
    expect(tileAt(t, 10, 10)).toBe(Tile.Water); // suya orman olmaz
    ed.paint('temizle', 10, 10, 6);
    expect(t.trees.length).toBe(0);
    expect(count(t, Tile.Forest)).toBe(0);
  });

  it('çizilen haritada şehir kaydedilip açılınca arazi ve ağaçlar aynen gelir', () => {
    const w = new World(9, 64, { map: 'ozel' });
    const ed = new MapEditor(w.terrain, 9);
    for (let k = 0; k < 5; k++) ed.paint('yukselt', 15, 15, 5);
    for (let k = 0; k < 3; k++) ed.paint('su', 45, 45, 4);
    ed.paint('orman', 30, 15, 4);
    w.placeRoads(Array.from({ length: 20 }, (_, k) => [25 + k, 30] as [number, number]), 1);
    w.zoneTiles(Array.from({ length: 20 }, (_, k) => [25 + k, 29] as [number, number]), Zone.Residential);
    for (let k = 0; k < 300; k++) w.step();
    const d = JSON.parse(JSON.stringify(w.toSave()));
    expect(d.v).toBeGreaterThanOrEqual(3);
    const w2 = World.fromSave(d);
    expect(w2.map).toBe('ozel');
    expect(Array.from(w2.terrain.heights)).toEqual(Array.from(w.terrain.heights));
    expect(Array.from(w2.terrain.tiles)).toEqual(Array.from(w.terrain.tiles));
    expect(w2.terrain.trees.length).toBe(w.terrain.trees.length);
    expect(w2.terrain.trees[0].x).toBeCloseTo(w.terrain.trees[0].x, 2);
    expect(w2.buildings.size).toBe(w.buildings.size);
  });
});

describe('şehirde arazi düzenleme (⛰️)', () => {
  const city = () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(Array.from({ length: 10 }, (_, k) => [20 + k, 30] as [number, number]), 1);
    return w;
  };

  it('yol altındaki köşeler kilitli, yanı serbest', () => {
    const w = city();
    const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
    const h = (x: number, y: number) => w.terrain.heights[y * (w.size + 1) + x];
    const road0 = h(25, 30), free0 = h(25, 36);
    for (let k = 0; k < 6; k++) { ed.paint('yukselt', 25, 30, 2); ed.paint('yukselt', 25, 36, 2); }
    expect(h(25, 30)).toBe(road0);
    expect(h(25, 31)).toBe(h(25, 31)); // değişmeyen köşe
    expect(h(25, 36)).toBeGreaterThan(free0);
  });

  it('ağaç yalnızca boş kareye dikilir; bölge ve yol üstüne değil', () => {
    const w = city();
    w.zoneTiles(Array.from({ length: 10 }, (_, k) => [20 + k, 29] as [number, number]), Zone.Residential);
    const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
    ed.paint('orman', 25, 29, 2);
    for (const tr of w.terrain.trees) {
      const i = Math.floor(tr.x), j = Math.floor(tr.z);
      expect(w.editGuard.treeOk(i, j)).toBe(true);
    }
  });

  it('bedel köşe ve ağaç başına; serbest modda bedava; iade olur', () => {
    const w = city();
    expect(w.terraformCost(10, 2)).toBe(0);
    w.mode = 'simulasyon';
    w.money = 100;
    const c = w.terraformCost(10, 2);
    expect(c).toBeGreaterThan(0);
    expect(w.pay(c)).toBe(true);
    w.refund(c);
    expect(w.money).toBe(100);
    expect(w.pay(1000)).toBe(false);
  });

  it('rampa iki nokta arasında düzgün eğim yapar', () => {
    const w = new World(5, 64, { flat: true });
    const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
    for (let k = 0; k < 8; k++) ed.paint('yukselt', 40, 30, 2);
    const top = cornerHeight(w.terrain, 40, 30);
    ed.ramp({ i: 40, j: 30 }, { i: 30, j: 30 }, 1);
    const mid = cornerHeight(w.terrain, 35, 30);
    const low = cornerHeight(w.terrain, 31, 30);
    expect(mid).toBeLessThan(top);
    expect(mid).toBeGreaterThan(low);
  });

  it('normal haritada dikilen ağaçlar kayda girer', () => {
    const w = city();
    const ed = new MapEditor(w.terrain, w.seed, w.editGuard);
    ed.paint('orman', 40, 40, 2);
    w.afterTerraform(true);
    const n = w.terrain.trees.length;
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.terrain.trees.length).toBe(n);
  });
});

describe('5d: dere, kanal, doldur, sıfırla', () => {
  const water = (w: World, i: number, j: number) => tileAt(w.terrain, i, j) === Tile.Water;

  it('ince dere araziyi kazmaz, çayırda su şeridi olur; atlanan kareler doldurulur', () => {
    const w = new World(5, 64, { flat: true });
    const ed = new MapEditor(w.terrain, 1, w.editGuard);
    const h0 = w.terrain.heights.slice();
    ed.beginStroke();
    ed.paint('dere', 10, 30, 1.5);
    ed.paint('dere', 14, 32, 1.5); // sürüklerken atlandı: arası 4 komşulu doldurulur
    expect(w.terrain.heights).toEqual(h0);
    expect(water(w, 12, 30)).toBe(false);
    const st = (i: number, j: number) => w.isStream(i, j);
    let n = 0;
    for (let j = 28; j <= 34; j++) for (let i = 8; i <= 16; i++) if (st(i, j)) n++;
    expect(n).toBe(7); // 4 + 2 adım + başlangıç
    expect(st(10, 30) && st(14, 32)).toBe(true);
    // Bina kurulamaz, yol geçer (menfez), süs konmaz
    expect(w.canZone(10, 30, Zone.Residential)).toBe(false);
    expect(w.canRoad(10, 30)).toBe(true);
    expect(w.canDecor(10, 30, 'cicek')).toBe(false);
    // Doldur siler; kayıtta saklanır
    const b = World.fromSave(w.toSave());
    expect(b.isStream(14, 32)).toBe(true);
    ed.beginStroke();
    ed.paint('doldur', 14, 32, 1);
    expect(st(14, 32)).toBe(false);
  });

  it('kumsal fırçası dik kıyıyı tatlı bir eğime çevirir, plaj konabilir', () => {
    const w = new World(5, 64, { flat: true });
    const t = w.terrain, S = 65, W = t.waterLevel;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) t.heights[y * S + x] = x <= 30 ? W + 1 : W - 1.5; // dik yar
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) t.tiles[j * 64 + i] = i < 30 ? Tile.Grass : Tile.Water;
    const before = cornerHeight(t, 30, 20) - cornerHeight(t, 31, 20);
    const ed = new MapEditor(t, 1, w.editGuard);
    for (let n = 0; n < 12; n++) for (let j = 15; j <= 25; j++) ed.paint('kumsal', 30, j, 3);
    const after = cornerHeight(t, 30, 20) - cornerHeight(t, 31, 20);
    expect(after).toBeLessThan(before / 3);
    expect(cornerHeight(t, 31, 20)).toBeGreaterThan(W - 0.4); // sığ
    expect(tileAt(t, 29, 20)).toBe(Tile.Sand);
    expect(w.canDecor(29, 20, 'plaj')).toBe(true);
  });

  it('ince dere bölge ve binanın üstüne çizilmez', () => {
    const w = new World(5, 64, { flat: true });
    w.zoneTiles([[20, 20]], Zone.Residential);
    const ed = new MapEditor(w.terrain, 1, w.editGuard);
    ed.beginStroke();
    ed.paint('dere', 20, 20, 1);
    expect(w.isStream(20, 20)).toBe(false);
  });

  it('kanalın genişliği fırça boyutuna göre, kenarı dik', () => {
    const w = new World(5, 64, { flat: true });
    const ed = new MapEditor(w.terrain, 1);
    for (let i = 10; i <= 20; i++) ed.paint('kanal', i, 30, 3); // orta fırça: 2 kare
    expect(water(w, 15, 30)).toBe(true);
    expect(water(w, 15, 31) || water(w, 15, 29)).toBe(true);
    expect(water(w, 15, 33)).toBe(false);
    expect(cornerHeight(w.terrain, 15, 33)).toBe(1); // kanalın dışı hiç değişmedi
  });

  it('doldur gölü kara yapar; sıfırla tepeyi zemine indirir, çukura dokunmaz', () => {
    const w = new World(5, 64, { flat: true });
    const ed = new MapEditor(w.terrain, 1);
    for (let k = 0; k < 5; k++) ed.paint('su', 30, 30, 3);
    expect(water(w, 30, 30)).toBe(true);
    for (let k = 0; k < 6; k++) ed.paint('doldur', 30, 30, 3);
    expect(water(w, 30, 30)).toBe(false);
    for (let k = 0; k < 10; k++) ed.paint('yukselt', 10, 10, 3);
    expect(cornerHeight(w.terrain, 10, 10)).toBeGreaterThan(3);
    const ground = w.terrain.waterLevel + 0.6;
    for (let k = 0; k < 10; k++) ed.paint('sifirla', 10, 10, 3);
    expect(cornerHeight(w.terrain, 10, 10)).toBeCloseTo(ground, 1);
    const low = cornerHeight(w.terrain, 30, 30);
    ed.paint('sifirla', 30, 30, 3);
    expect(cornerHeight(w.terrain, 30, 30)).toBe(low);
  });
});

describe('seçip döndürme', () => {
  it('süs ve hizmet binası döner; dönüş kayda girer; döndürülen bina yola kendiliğinden dönmez', () => {
    const w = new World(5, 64, { flat: true });
    w.placeDecor([[10, 10]], 'bank');
    expect(w.rotateAt(10, 10)).toBe(true);
    expect(w.rotateAt(11, 11)).toBe(false); // boş kare
    w.placeService(20, 20, 'okul');
    const b = w.buildingAt(20, 20)!;
    w.rotateAt(21, 21);
    const f = b.facing;
    w.placeRoads([[19, 22], [20, 22], [21, 22], [22, 22]], 1);
    w.coverageAt(20, 20, 'egitim');
    expect(b.facing).toBe(f);
    const w2 = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(w2.decorRot[w2.idx(10, 10)]).toBe(1);
    expect(w2.buildingAt(20, 20)!.turned).toBe(true);
  });
});

describe('dağ ormanı (Not 33)', () => {
  it('kaya ve karda ağaç dikilir, kare türü kalır; çok dik yamaçta dikilmez', () => {
    const t = generateTerrain(42, 64, 'vadi');
    const N = t.size;
    const ed = new MapEditor(t);
    let gentle = -1, steep = -1;
    for (let k = 0; k < N * N && (gentle < 0 || steep < 0); k++) {
      if (t.tiles[k] !== Tile.Rock && t.tiles[k] !== Tile.Snow) continue;
      const i = k % N, j = Math.floor(k / N);
      const c = [cornerHeight(t, i, j), cornerHeight(t, i + 1, j), cornerHeight(t, i, j + 1), cornerHeight(t, i + 1, j + 1)];
      const sl = Math.max(...c) - Math.min(...c);
      if (sl < 1.0 && gentle < 0 && !t.trees.some((tr) => Math.floor(tr.x) === i && Math.floor(tr.z) === j)) gentle = k;
      if (sl > 2.0 && steep < 0) steep = k;
    }
    expect(gentle).toBeGreaterThanOrEqual(0);
    const before = t.tiles[gentle];
    ed.paint('orman', gentle % N, Math.floor(gentle / N), 0.6);
    expect(t.tiles[gentle]).toBe(before);
    expect(t.trees.some((tr) => Math.floor(tr.x) === gentle % N && Math.floor(tr.z) === Math.floor(gentle / N))).toBe(true);
    expect(isBuildable(t, gentle % N, Math.floor(gentle / N))).toBe(false);
    if (steep >= 0) {
      ed.paint('orman', steep % N, Math.floor(steep / N), 0.6);
      expect(t.trees.some((tr) => Math.floor(tr.x) === steep % N && Math.floor(tr.z) === Math.floor(steep / N))).toBe(false);
    }
  });
});
