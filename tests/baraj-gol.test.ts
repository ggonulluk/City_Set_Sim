import { afterEach, describe, expect, it } from 'vitest';
import { GOL, golAkis, golCekilme } from '../src/data/baraj';
import { SU, SU_METIN } from '../src/data/su';
import { Zone } from '../src/sim/world';
import { heightAt, Tile } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { buildDemoCity } from '../src/sim/demo';
import { waterDepthData } from '../src/render/water';
import { World, type Building } from '../src/sim/world';

const sehir = () => { const w = new World(42, 64, { map: 'vadi' }); w.mode = 'serbest'; return w; };
function kur(w: World): Building {
  const y = w.hizmetYeri(41, 49, 'baraj');
  expect(y.why).toBeNull();
  expect(w.placeService(y.i, y.j, 'baraj')).toBe(true);
  return w.buildingAt(y.i, y.j)!;
}
const kare = (w: World, k: number): [number, number] => [k % w.size, Math.floor(k / w.size)];
afterEach(() => { GOL.acik = true; GOL.canli.acik = true; });

describe('baraj gölü (SORULAR 269)', () => {
  it('duvarın arkasında nehirden yüksek bir göl açılır, yatak suyun altında, kıyı üstündedir', () => {
    const w = sehir(), b = kur(w), g = b.gol!, t = w.terrain, C = w.size + 1;
    expect(g.g.length).toBeGreaterThanOrEqual(12);
    expect(g.L).toBeGreaterThan(t.waterLevel + GOL.fark - 0.01);
    const su = new Set(g.g), govde = (i: number, j: number) => i >= b.i && j >= b.j && i < b.i + 3 && j < b.j + 3;
    for (const k of g.g) {
      const [i, j] = kare(w, k);
      expect(t.tiles[k]).toBe(Tile.Sand); // deniz sayılmaz
      for (const [a, c] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const x = i + a, y = j + c, h = t.heights[y * C + x];
        const cevre = [[x - 1, y - 1], [x, y - 1], [x - 1, y], [x, y]];
        if (cevre.every(([p, q]) => su.has(w.idx(p, q)))) expect(h).toBeLessThan(g.L - 0.3);
        else if (!cevre.some(([p, q]) => govde(p, q))) expect(h).toBeGreaterThan(g.L); // su taşmaz
        expect(h).toBeGreaterThan(t.waterLevel); // nehir suyu görünmez
      }
      expect(w.agacVar(k)).toBe(false);
    }
  });

  it('savağın önünden suya kadar dere iner', () => {
    const w = sehir(), b = kur(w), [di, dj] = [[0, 1], [1, 0], [0, -1], [-1, 0]][b.gol!.y];
    let i = b.i + 1, j = b.j + 1;
    for (let n = 0; w.terrain.tiles[w.idx(i, j)] !== Tile.Water; n++) { expect(w.terrain.streams[w.idx(i, j)]).toBe(1); i += di; j += dj; expect(n).toBeLessThan(6); }
  });

  it('gölün üstüne bir şey kurulmaz, dokununca baraj bulunur; döndürülmez ve taşınmaz', () => {
    const w = sehir(), b = kur(w), [i, j] = kare(w, b.gol!.g[10]);
    expect(w.buildingAt(i, j)).toBe(b);
    expect(w.canRoad(i, j)).toBe(false);
    expect(w.canPath(i, j)).toBe(false);
    expect(w.canZone(i, j, Zone.Residential)).toBe(false);
    expect(w.canDecor(i, j, 'cicek')).toBe(false);
    expect(w.serviceWhy(i, j, 'park')).not.toBeNull();
    expect(w.editGuard.lockCorner(i, j)).toBe(true);
    const g = b.gol!, hat = [...Array(9)].map((_, n) => [i - 4 + n, j] as [number, number]);
    expect(w.viaductOk(hat)).toBe(false); // üst geçidin ayağı göle basmaz
    expect(w.railPlan([[i, j]], 1).length).toBe(0);
    expect(g.uc.every((k) => w.buildingAt(...kare(w, k)) === b)).toBe(true);
    expect(w.movable(b.i, b.j)).toBe(false);
    expect(w.rotateAt(b.i, b.j)).toBe(false);
    expect(w.moveAt(b.i, b.j, b.i + 1, b.j)).toBe(false);
    expect(w.rotatable(i, j)).toMatchObject({ kind: 'hizmet' }); // kartı açılır
  });

  it('göl kıyı sayılmaz: balıkçı ve kıyı yapıları nehri arar', () => {
    const w = sehir(), g = kur(w).gol!, uzak = g.g.filter((k) => { const [i, j] = kare(w, k); return g.g.includes(w.idx(i - 1, j)) && g.g.includes(w.idx(i, j - 1)) && g.g.includes(w.idx(i + 1, j)) && g.g.includes(w.idx(i, j + 1)); });
    expect(uzak.length).toBeGreaterThan(0);
    for (const k of uzak) expect(w.nearWaterArea(...kare(w, k), 1, 1)).toBe(false);
  });

  it('kayıtta kalır; geri alınca arazi ve ağaçlar eski hâline döner', () => {
    const w = sehir(), once = w.terrain.heights.slice(), kareler = w.terrain.tiles.slice(), agac = w.terrain.trees.length, ga = new GeriAl();
    ga.before(w); const b = kur(w); ga.commit(w);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    const b2 = y.buildingAt(b.i, b.j)!;
    expect(b2.gol).toEqual(b.gol);
    expect([...y.terrain.gol!]).toEqual([...w.terrain.gol!]);
    expect([...y.terrain.heights]).toEqual([...w.terrain.heights]);
    expect(y.buildingAt(...kare(y, b.gol!.g[5]))).toBe(b2);
    const g = ga.undo(w)!;
    expect([...g.terrain.heights]).toEqual([...once]);
    expect([...g.terrain.tiles]).toEqual([...kareler]);
    expect(g.terrain.trees.length).toBe(agac);
    expect(g.terrain.gol).toBeUndefined();
  });

  it('yıkınca (gölden de) arazi ve dereler eski hâline döner', () => {
    for (const ne of ['bulldozeTop', 'bulldoze'] as const) {
      const w = sehir(), h = w.terrain.heights.slice(), s = w.terrain.streams.slice(), b = kur(w);
      expect(w[ne]([kare(w, b.gol!.g[3])])).toBeGreaterThan(0);
      expect(w.serviceCount('baraj')).toBe(0);
      expect([...w.terrain.heights]).toEqual([...h]);
      expect([...w.terrain.streams]).toEqual([...s]);
      expect(w.terrain.gol).toBeUndefined();
    }
  });

  it('yıkarken yanına sonradan yapılan yolun zemini oynamaz', () => {
    const w = sehir(), b = kur(w), su = new Set(b.gol!.g), yol: [number, number][] = [];
    for (const k of b.gol!.g) { const [i, j] = kare(w, k); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!su.has(w.idx(i + a, j + c)) && w.canRoad(i + a, j + c)) yol.push([i + a, j + c]); }
    expect(w.placeRoads(yol)).toBeGreaterThan(0);
    const y = yol.filter(([i, j]) => w.isRoad(i, j)), once = y.map(([i, j]) => heightAt(w.terrain, i + 0.5, j + 0.5));
    w.bulldozeTop([[b.i, b.j]]);
    expect(y.map(([i, j]) => heightAt(w.terrain, i + 0.5, j + 0.5))).toEqual(once);
  });

  it('göl alanında ev bölgesi varsa oraya kurulmaz ve nedeni söylenir', () => {
    const w = sehir(), y = w.hizmetYeri(41, 49, 'baraj');
    const hepsi: [number, number][] = [];
    for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) if (i < y.i || j < y.j || i >= y.i + 3 || j >= y.j + 3) hepsi.push([i, j]);
    w.zoneTiles(hepsi, Zone.Residential);
    expect(w.serviceWhy(y.i, y.j, 'baraj')).toBe('golDolu');
    expect(w.placeService(y.i, y.j, 'baraj')).toBe(false);
  });

  it('çizilen derinlik gölde göl yüzünden, nehirde su seviyesinden ölçülür', () => {
    const w = sehir(), b = kur(w), t = w.terrain, d = waterDepthData(t, null), C = w.size + 1;
    const orta = Math.max(...b.gol!.g.map((k) => { const [i, j] = kare(w, k); return d.data[j * C + i]; }));
    expect(orta).toBeGreaterThan(40);
    const w2 = sehir(), d2 = waterDepthData(w2.terrain, null), n = t.tiles.findIndex((x, k) => x === Tile.Water && k > 0), [i, j] = kare(w, n);
    expect(d.data[j * C + i]).toBe(d2.data[j * C + i]);
  });

  it('para yalnızca barajın fiyatıdır; hazır şehrin barajı göllü ve yola bağlıdır', () => {
    const w = sehir(); w.mode = 'simulasyon'; w.rekor = 1e6; w.money = 50000;
    kur(w);
    expect(50000 - w.money).toBe(5000);
    const d = buildDemoCity(), b = [...d.buildings.values()].find((x) => x.service === 'baraj')!;
    expect(b.gol).toBeTruthy();
    expect(d.serviceConnected(b)).toBe(true);
  });

  it('kapalıyken eski baraj: göl açılmaz, taşınır; var olan göl durur', () => {
    const w = sehir(), b = kur(w);
    GOL.acik = false;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.buildingAt(b.i, b.j)!.gol).toBeTruthy();
    const e = sehir(), h = e.terrain.heights.slice();
    let n: Building | undefined;
    for (let j = 1; j < 60 && !n; j++) for (let i = 1; i < 60 && !n; i++) if (e.placeService(i, j, 'baraj')) n = e.buildingAt(i, j);
    expect(n!.gol).toBeUndefined();
    expect(e.movable(n!.i, n!.j)).toBe(true);
    expect(h.length).toBe(e.terrain.heights.length);
  });
});

describe('canlı su (SORULAR 269, 2. adım)', () => {
  /** Barajı verilen doluluktan başlatıp hedefe kadar saat saat yürütür; çıkan haberler. */
  const yurut = (w: World, bas: number, saatlik: number, saat: number): { text: string; i: number }[] => {
    w.baraj = bas; w.events.news.length = 0;
    (w as unknown as { barajDegisim: () => number }).barajDegisim = () => saatlik;
    for (let s = 0; s < saat; s++) (w as unknown as { barajSaat: () => void }).barajSaat();
    return [...w.events.news];
  };

  it('göl doluluğa göre alçalır ama yatağından aşağı inmez; dere incelir ama kurumaz', () => {
    expect(golCekilme(1)).toBe(0);
    expect(golCekilme(0.3)).toBeGreaterThan(golCekilme(0.6));
    expect(golCekilme(0)).toBeLessThan(GOL.derin - GOL.yuzPay);
    expect(golAkis(1)).toBe(1);
    expect(golAkis(SU.baraj.en)).toBe(GOL.canli.enAz);
    const kat = new Set(Array.from({ length: 101 }, (_, k) => golAkis(k / 100)));
    expect(kat.size).toBe(GOL.canli.basamak);
  });

  it('göl çekilince ve dolunca birer kez haber çıkar, haber barajı gösterir', () => {
    const w = sehir(), b = kur(w);
    const az = yurut(w, 0.5, -0.05, 12);
    expect(az.map((n) => n.text)).toEqual([SU_METIN.haberGolAz]);
    expect(w.buildingAt(az[0].i, b.j + 1)).toBe(b);
    expect(yurut(w, 0.4, 0.06, 20).map((n) => n.text)).toEqual([SU_METIN.haberGolDolu]);
    // Doluyken biraz inip çıkmak yeniden söyletmez
    expect(yurut(w, 0.9, 0.06, 3)).toEqual([]);
  });

  it('gölsüz şehirde ve kapalıyken haber eskisi gibidir', () => {
    const e = sehir();
    GOL.acik = false;
    for (let j = 1, n = 0; j < 60 && !n; j++) for (let i = 1; i < 60 && !n; i++) if (e.placeService(i, j, 'baraj')) n = 1;
    expect(yurut(e, 0.5, -0.05, 12).map((n) => n.text)).toEqual([SU_METIN.haberBaraj]);
    expect(yurut(e, 0.4, 0.06, 20)).toEqual([]);
    GOL.acik = true;
    const w = sehir(); kur(w);
    GOL.canli.acik = false;
    expect(yurut(w, 0.5, -0.05, 12).map((n) => n.text)).toEqual([SU_METIN.haberBaraj]);
    expect(yurut(w, 0.4, 0.06, 20)).toEqual([]);
    expect([golCekilme(0.1), golAkis(0.1)]).toEqual([0, 1]);
  });

  it('dolu göl haberi yüklemede tekrar söylenmez', () => {
    const w = sehir(); kur(w); w.baraj = 0.97;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(yurut(y, 0.97, 0.01, 3)).toEqual([]);
  });

  it('yer altındaki metro baraja engel olmaz', () => {
    const w = sehir(), y = w.hizmetYeri(41, 49, 'baraj'), g = w.golPlani(y.i, y.j)!;
    w.metro[g.g[5]] = 1; w.version.rails++;
    expect(w.placeService(y.i, y.j, 'baraj')).toBe(true);
    expect(w.buildingAt(y.i, y.j)!.gol!.g).toEqual(g.g);
  });
});
