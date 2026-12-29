import { HIZMET_FIYAT } from '../src/data/ekonomi';
import { gezilecek } from '../src/sim/pazarOtel';
import { describe, expect, it } from 'vitest';
import { HIZMET_GRUPLARI } from '../src/data/menu';
import { SERVICE_MODELS } from '../src/render/buildingView';
import { ucgen } from '../src/render/lod';
import { gercekKareler } from '../src/sim/yerIpucu';
import { HARITA_BOYU, HARITA_KAYNAK, HARITA_TURLERI, haritaBoyu, HARITALAR, SEHIRLER, type MapType } from '../src/data/haritalar';
import { gercekKare, gercekYerde, HIZMET_SIRASI, HIZMETLER, hizmetVar } from '../src/data/hizmetler';
import { ANKARA_YER, istanbulKare, IZMIR_YER, sehirKare } from '../src/data/istanbulYer';
import { SEHIR_VERI } from '../src/data/sehirler';
import { cornerHeight, generateTerrain, isBuildable, Tile, type Terrain } from '../src/sim/terrain';
import { barajYeri } from '../src/sim/suTahmin';
import { World } from '../src/sim/world';

const N = HARITA_BOYU.buyuk;
/** Kurulabilen karelerin en büyük bağlı parçası (haritaya oranı): köprüsüz büyüyebilecek şehir. */
function enBuyukParca(t: Terrain): number {
  const n = t.size, g = new Uint8Array(n * n); let en = 0;
  for (let k = 0; k < n * n; k++) if (isBuildable(t, k % n, Math.floor(k / n))) g[k] = 1;
  for (let k = 0; k < n * n; k++) if (g[k]) {
    const q = [k]; g[k] = 0;
    for (const m of q) for (const [i, j] of [[m % n - 1, Math.floor(m / n)], [m % n + 1, Math.floor(m / n)], [m % n, Math.floor(m / n) - 1], [m % n, Math.floor(m / n) + 1]])
      if (i >= 0 && j >= 0 && i < n && j < n && g[j * n + i]) { g[j * n + i] = 0; q.push(j * n + i); }
    en = Math.max(en, q.length);
  }
  return en / (n * n);
}
const ozet = (s: string) => { let h = 5381; for (let k = 0; k < s.length; k++) h = ((h * 33) ^ s.charCodeAt(k)) >>> 0; return h; };

describe('Türkiye şehir haritaları (SORULAR 254)', () => {
  const sehirler = HARITA_TURLERI.filter((t) => HARITALAR[t].turkiye && t !== 'istanbul');

  it('her şehrin verisi ve atfı var; sunulan en küçük boyda köprüsüz yer geniş', () => {
    expect(sehirler).toEqual(Object.keys(SEHIR_VERI));
    for (const s of sehirler) {
      expect(HARITA_KAYNAK[s]?.uzun).toBeTruthy();
      expect(enBuyukParca(generateTerrain(42, haritaBoyu(s, 'normal'), s)), s).toBeGreaterThan(0.25);
    }
  });

  it('dar şehir yalnızca büyük boyda açılır, ötekiler seçilen boyda', () => {
    expect(haritaBoyu('izmir', 'normal')).toBe(128);
    expect(haritaBoyu('istanbul', 'normal')).toBe(64);
  });

  // Kayıt araziyi veriden yeniden üretir: yayınlanmış veri değişirse kayıtlı şehirler bozulur
  it('yayınlanmış harita verisi değişmedi', () => {
    expect(Object.fromEntries(Object.entries(SEHIR_VERI).map(([k, v]) => [k, ozet(v.veri)]))).toEqual({ izmir: 2160916005, ankara: 3269900181 });
  });

  it('İzmir: körfez denizdir, Konak ve Karşıyaka kıyıda karadadır, dağlar yüksektir', () => {
    const t = generateTerrain(42, N, 'izmir'), k = (y: keyof typeof IZMIR_YER) => sehirKare('izmir', IZMIR_YER[y][0], IZMIR_YER[y][1], N).map(Math.floor) as [number, number];
    const tur = (y: keyof typeof IZMIR_YER) => { const [i, j] = k(y); return t.tiles[j * N + i]; };
    for (const y of ['korfez', 'disKorfez'] as const) expect(tur(y), y).toBe(Tile.Water);
    for (const y of ['konak', 'karsiyaka', 'bornova', 'balcova'] as const) expect(tur(y), y).not.toBe(Tile.Water);
    for (const y of ['konak', 'karsiyaka'] as const) {
      const [i, j] = k(y); let en = 99;
      for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) if (t.tiles[(j + b) * N + i + a] === Tile.Water) en = Math.min(en, Math.hypot(a, b));
      expect(en, y).toBeLessThan(5);
    }
    for (const y of ['yamanlar', 'catalkaya'] as const) expect(cornerHeight(t, ...k(y)), y).toBeGreaterThan(cornerHeight(t, ...k('bornova')) + 1);
  });

  it.each([64, 128])('Ankara (%i): çay batıya kesintisiz akar, göller su, Kızılay ve Ulus kara, Elmadağ yüksek; deniz yok', (n) => {
    const t = generateTerrain(42, n, 'ankara'), k = (y: keyof typeof ANKARA_YER) => sehirKare('ankara', ANKARA_YER[y][0], ANKARA_YER[y][1], n).map(Math.floor) as [number, number];
    const su = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < n && t.tiles[j * n + i] === Tile.Water;
    const yakinSu = (y: keyof typeof ANKARA_YER, r: number) => { const [i, j] = k(y); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (su(i + a, j + b)) return true; return false; };
    expect([yakinSu('mogan', 1), yakinSu('eymir', 1), yakinSu('akkopru', 3)]).toEqual([true, true, true]);
    for (const y of ['kizilay', 'ulus'] as const) expect(isBuildable(t, ...k(y)), y).toBe(true);
    expect(cornerHeight(t, ...k('elmadag'))).toBeGreaterThan(cornerHeight(t, ...k('kizilay')) + 1);
    // Kuzey kenardan batı kenara: su ya da köşe köşeye su
    const q = Array.from({ length: n }, (_, i) => i).filter((i) => su(i, 0)), gor = new Set(q); let bati = false;
    for (const m of q) { const i = m % n, j = Math.floor(m / n); if (!i) bati = true; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const s = (j + b) * n + i + a; if (su(i + a, j + b) && !gor.has(s)) { gor.add(s); q.push(s); } } }
    expect(bati).toBe(true);
    expect(t.tiles.filter((x) => x === Tile.Water).length / (n * n)).toBeLessThan(0.05);
    expect(t.tiles.filter((x) => x === Tile.Forest).length / (n * n)).toBeLessThan(0.12); // bozkır
  });

  it.each([64, 128])('denizsiz Ankara (%i): gemi yolu ve liman yok, liman listede de görünmez; baraja yer var', (n) => {
    const w = new World(42, n, { map: 'ankara' }); w.mode = 'serbest';
    w.gemi.guncelle(w); expect(w.gemi.yol).toBeNull();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!w.hizmetYeri(i, j, 'liman').why) throw new Error(`liman ${i},${j}`);
    expect([hizmetVar('liman', 'gunumuz', 'ankara'), hizmetVar('liman', 'gunumuz', 'izmir')]).toEqual([false, true]);
    expect(barajYeri(w)).not.toBeNull();
    expect(w.kiyiYerleri).toEqual([]); // yol yokken fırtına görevi çıkmaz
  });

  it('"Yeni açıldı" haberi yalnızca bu haritada kurulabilenleri sayar', () => {
    const haber = (map: MapType) => {
      const w = new World(42, 64, { map, flat: true }); w.mode = 'simulasyon'; w.money = 1e6;
      const l: string[] = [], yaz = () => { for (const n of w.events.news.splice(0)) l.push(n.text); };
      w.placeRoads(Array.from({ length: 60 }, (_, k) => [k, 20] as [number, number]));
      const ev = Array.from({ length: 40 }, (_, k) => [k, 21] as [number, number]);
      for (const [i, j] of ev) { const k = w.idx(i, j); w.zones[k] = 1; w.buildings.set(k, { id: 100000 + k, i, j, zone: 1, level: 3, facing: 0, variant: 0, bornTick: 0 }); }
      w.version.buildings++;
      for (let t = 0; t < 40; t++) w.step();
      yaz(); expect(w.population, map).toBeGreaterThan(150);
      return l.filter((x) => x.includes('Yeni:')).join(' ');
    };
    const v = haber('vadi'), a = haber('ankara'), z = haber('izmir'), i = haber('istanbul');
    expect(v).toContain('Hastane'); expect(v).toContain('Liman'); expect(v).not.toMatch(/Galata|İzmir|Asansör/);
    expect(a).toContain('Hastane'); expect(a).not.toMatch(/Galata|İzmir|Liman/);
    expect(z).toContain('İzmir Saat Kulesi'); expect(z).not.toContain('Galata');
    expect(i).toContain('Galata Kulesi'); expect(i).not.toContain('Asansör');
  });

  it('kayıttan aynı arazi döner', () => {
    const w = new World(7, N, { map: 'izmir' }), g = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(g.map).toBe('izmir');
    expect(g.terrain.tiles).toEqual(w.terrain.tiles);
    expect(g.terrain.heights).toEqual(w.terrain.heights);
  });

  it('İzmir\'de baraja yer vardır (su yönetimi tıkanmaz)', () => {
    const w = new World(42, N, { map: 'izmir' }); w.mode = 'serbest';
    expect(barajYeri(w)).not.toBeNull();
  });

  const yapilar = HIZMET_SIRASI.filter((x) => HIZMETLER[x].harita && !HIZMETLER[x].harita!.includes('istanbul'));

  it('şehir yapıları yalnızca kendi haritasında, birer tane, kendi sekmesinde; modelleri bütçede', () => {
    expect(yapilar.filter((x) => HIZMETLER[x].harita!.includes('izmir'))).toEqual(['izmirSaat', 'asansor', 'kadifekale']);
    expect(yapilar.filter((x) => HIZMETLER[x].harita!.includes('ankara'))).toEqual(['anitkabir', 'ankaraKalesi', 'birinciMeclis']);
    for (const id of yapilar) {
      const h = HIZMETLER[id].harita![0];
      expect([hizmetVar(id, 'gunumuz', h), hizmetVar(id, 'gunumuz', 'istanbul'), hizmetVar(id, 'gunumuz', 'vadi'), HIZMETLER[id].tek]).toEqual([true, false, false, true]);
      const g = HIZMET_GRUPLARI.find((x) => x.idler.includes(id))!;
      expect(g.idler.every((x) => HIZMETLER[x].harita?.[0] === h), id).toBe(true);
      expect(ucgen(SERVICE_MODELS[`hizmet-${id}`]()), id).toBeLessThanOrEqual(5000);
    }
  });

  it.each([['izmir', 128], ['ankara', 128], ['ankara', 64]] as const)('%s %i: gerçek yerine kurulur, "doğru yer" olur; üçü birlikte sığar, patika yeter, kayıttan döner', (map, N) => {
    const w = new World(42, N, { map }), yapi = yapilar.filter((x) => HIZMETLER[x].harita!.includes(map)); w.mode = 'serbest';
    for (const id of yapi) {
      const l = gercekKareler(w, id); expect(l.length, id).toBeGreaterThan(0);
      const [x, z] = gercekKare(id, N)!, uz = (k: number) => Math.hypot((k % N) + 0.5 - x, Math.floor(k / N) + 0.5 - z), k = l.reduce((a, b) => (uz(b) < uz(a) ? b : a));
      expect(uz(k), id).toBeLessThan(4);
      const y = w.hizmetYeri(k % N, Math.floor(k / N), id);
      expect(w.placeService(y.i, y.j, id, y.yon), id).toBe(true);
      expect(gercekYerde(id, y.i, y.j, N), id).toBe(true);
      const b = w.buildingAt(y.i, y.j)!, n = b.w ?? 1;
      w.placePaths(Array.from({ length: n }, (_, q) => [y.i + q, y.j + n] as [number, number]));
      expect(w.serviceConnected(b), id).toBe(true);
    }
    const g = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    for (const id of yapi) expect(g.serviceCount(id), id).toBe(1);
  });

  it('Anıtkabir turist, otel ve para getirmez; 1900\'de kurulmaz', () => {
    const d = HIZMETLER.anitkabir;
    expect([d.saygi, d.turistik, d.eglence, HIZMET_FIYAT.anitkabir.turizm, gezilecek('anitkabir')]).toEqual([true, undefined, undefined, undefined, false]);
    expect([hizmetVar('anitkabir', '1900', 'ankara'), hizmetVar('birinciMeclis', '1900', 'ankara'), hizmetVar('ankaraKalesi', '1900', 'ankara')]).toEqual([false, false, true]);
  });

  it('kapatınca şehir yapıları kurulamaz, İstanbul etkilenmez', () => {
    SEHIRLER.yapilar = false;
    try { expect([hizmetVar('kadifekale', 'gunumuz', 'izmir'), hizmetVar('galata', 'gunumuz', 'istanbul')]).toEqual([false, true]); } finally { SEHIRLER.yapilar = true; }
  });

  it('ikonik yapının yeri kendi haritasına göre bulunur; İstanbul aynı kalır', () => {
    for (const id of HIZMET_SIRASI.filter((x) => HIZMETLER[x].harita?.includes('istanbul' as MapType))) {
      const g = HIZMETLER[id].gercekYer!;
      expect(gercekKare(id, 64)).toEqual(istanbulKare(g[0], g[1], 64));
    }
  });
});
