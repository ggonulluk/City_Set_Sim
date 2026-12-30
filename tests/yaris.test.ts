import { describe, expect, it } from 'vitest';
import { YARIS, YARIS_METIN } from '../src/data/karne';
import { ayniYaris, karsilastir, yarisKayit, yarisOku, yarisYaz, yarisYukle, type YarisDosyasi } from '../src/sim/yaris';
import type { KarneYil } from '../src/sim/karne';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';
import { dosyaOku } from '../src/ui/dosya';
import { yarisDavetHtml, yarisHtml, yarisSoz } from '../src/ui/yarisKart';

const yil = (d: Partial<KarneYil> = {}): KarneYil => ({ refah: 50, mahalle: 50, trafik: 50, nufus: 1500, kasa: 100, son: 1500, ...d });
const dosya = (d: Partial<YarisDosyasi> = {}): YarisDosyasi => ({ harita: 'vadi', seed: 42, size: 64, sure: 4, ad: 'Çiçekli', farkli: false, yillar: [yil(), yil()], ...d });
const usta = () => { const w = new World(42, 64, { flat: true }); w.mode = 'simulasyon'; w.yardimSec('sim'); w.yaris = { sure: 2, farkli: false, rakip: null }; return w; };
const saatler = (w: World, n: number) => { for (let i = 0; i < n; i++) { w.tick += 150; (w as unknown as { economyHour(): void }).economyHour(); } };

describe('karne yarışı (SORULAR 305)', () => {
  it('dosya aynen geri okunur; fazladan yıl yazılmaz', () => {
    expect(yarisOku(yarisYaz(dosya()))).toEqual(dosya());
    expect((yarisOku(yarisYaz(dosya({ sure: 2, yillar: [yil(), yil(), yil()] }))) as YarisDosyasi).yillar).toHaveLength(2);
  });

  it('bozuk, yabancı ve oynanmış dosya reddedilir; şehir dosyası sanılmaz', () => {
    const o = JSON.parse(yarisYaz(dosya())), de = (d: object) => yarisOku(JSON.stringify({ ...o, ...d }));
    for (const m of ['', 'resim', 'null', '[]', '{}', '5', 'x'.repeat(200_000)]) expect(yarisOku(m)).toBe('bozuk');
    for (const d of [{ oyun: 'baska' }, { harita: 'yok' }, { harita: 'ozel' }, { harita: 'constructor' }, { seed: -1 }, { seed: 1.5 }, { seed: 'a' }, { size: 5000 }, { sure: 3 }, { harita: 'izmir', size: 64 }]) expect(de(d)).toBe('bozuk');
    expect(de({ yaris: 2 })).toBe('yeni');
    expect((de({ y: [[1, 2], 'x', [NaN, 1, 1, 1, 1, 1]] }) as YarisDosyasi).yillar).toEqual([]);
    expect('hata' in dosyaOku(yarisYaz(dosya()))).toBe(true);
  });

  it('dosyadaki ad ekrana kod olarak girmez', () => {
    const d = yarisOku(JSON.stringify({ ...JSON.parse(yarisYaz(dosya())), ad: '<img src=x>' })) as YarisDosyasi;
    expect(yarisDavetHtml(d)).not.toContain('<img');
    expect(yarisHtml({ sure: 4, farkli: false, rakip: { ad: d.ad, farkli: false, yillar: d.yillar } }, [yil()])).not.toContain('<img');
  });

  it('yalnızca ikisinin de bitirdiği yıllar karşılaştırılır', () => {
    expect(karsilastir([], [yil()], 4)).toBeNull();
    const k = karsilastir([yil({ mahalle: 90 }), yil({ refah: 0 })], [yil()], 4)!;
    expect(k.n).toBe(1); expect(k.benTop).toBeGreaterThan(k.oTop); expect(k.neden).toBe('mahalle');
    expect(karsilastir([yil(), yil(), yil({ refah: 100 })], [yil(), yil(), yil()], 2)!.neden).toBeNull();
    const g = karsilastir([yil()], [yil({ trafik: 100 })], 4)!; expect(g.neden).toBe('trafik');
  });

  it('cümle duruma uyar', () => {
    const y = (o: KarneYil[]) => ({ sure: 2, farkli: false, rakip: { ad: '', farkli: false, yillar: o } }), iyi = yil({ refah: 90 });
    expect(yarisSoz(y([]), [yil()])).toBeNull();
    expect(yarisSoz(y([yil()]), [iyi])).toBe(YARIS_METIN.onde);
    expect(yarisSoz(y([iyi]), [yil()])).toBe(YARIS_METIN.geride);
    expect(yarisSoz(y([yil(), yil()]), [iyi, iyi])).toBe(YARIS_METIN.kazandi);
    expect(yarisSoz(y([yil(), yil()]), [yil(), yil()])).toBe(YARIS_METIN.esit);
  });

  it('süre dolunca yarış bitti denir, sonra sürer; başka tür ve basit ekonomi işaretlenir', () => {
    const w = usta(); saatler(w, 24 * 25);
    expect(w.karne.yillar).toHaveLength(2);
    expect(w.events.news.filter((n) => n.text === YARIS_METIN.bitti)).toHaveLength(1);
    w.serbesteGec(); expect(w.yaris!.farkli).toBe(false); // yarış bittikten sonrası serbest
    for (const f of [(x: World) => x.serbesteGec(), (x: World) => x.yardimSec('arcade'), (x: World) => x.ekonomiSec(true)]) { const x = usta(); f(x); expect(x.yaris!.farkli).toBe(true); }
    const s = usta(); s.yardimSec('sim'); expect(s.yaris!.farkli).toBe(false);
  });

  it('kayda yazılır, geri alma yarışı silmez, yarışsız kayıt değişmez', () => {
    const w = usta(); w.yaris!.rakip = { ad: 'Ada', farkli: true, yillar: [yil()] };
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).yaris).toEqual(w.yaris);
    expect(yarisYukle(yarisKayit(w.yaris!))).toEqual(w.yaris);
    for (const b of [undefined, null, 4, [], [3, 0, null]]) expect(yarisYukle(b)).toBeNull();
    const g = new GeriAl(); g.before(w); w.placeRoads([[10, 10], [11, 10]], 1); g.commit(w);
    expect(g.undo(w)!.yaris).toBe(w.yaris);
    w.yaris = null; expect('yaris' in w.toSave()).toBe(false);
    expect(ayniYaris(w, dosya())).toBe(false);
  });

  it('aynı dosyadan açılan iki şehir aynı haritayla başlar', () => {
    const a = new World(42, 64, { map: 'vadi' }), b = new World(42, 64, { map: 'vadi' });
    expect(a.terrain.tiles.every((t, k) => t === b.terrain.tiles[k])).toBe(true);
    a.yaris = { sure: 4, farkli: false, rakip: null };
    expect(ayniYaris(a, dosya())).toBe(true);
    expect(ayniYaris(a, dosya({ sure: 2 }))).toBe(false);
    expect(YARIS.sureler).toContain(YARIS.sure);
  });
});
