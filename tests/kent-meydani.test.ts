import { afterEach, describe, expect, it } from 'vitest';
import { KENT_MEYDANI, KENT_MEYDANI_METIN } from '../src/data/kentMeydani';
import { ISTEK_METIN, ISTEK_SIRASI } from '../src/data/istekler';
import { AYLAR, GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { findIstek } from '../src/sim/istek';
import { anmaKisi, duranlar, kentMeydani, meydanYeri } from '../src/sim/kentMeydani';
import { MeydanView } from '../src/render/meydanView';
import { TICKS_PER_HOUR, World } from '../src/sim/world';

type Kare = [number, number];
const alan = (i0: number, j0: number, n: number, m = n): Kare[] => Array.from({ length: n * m }, (_, k) => [i0 + (k % n), j0 + Math.floor(k / n)] as Kare);
const sehir = () => { const w = new World(1, 40, { flat: true }); w.placeRoads(Array.from({ length: 40 }, (_, k) => [k, 20] as Kare)); return w; };
const istek = (w: World) => { const g = findIstek(w, ISTEK_SIRASI.filter((x) => x !== 'meydan')); return g?.durum?.id === 'meydan' ? g : null; };
afterEach(() => { KENT_MEYDANI.acik = true; });

describe('kent meydanı (SORULAR 252, 4. adım)', () => {
  it('3×3 taş, simge ve yol birlikte gerekir', () => {
    const w = sehir();
    w.placeDecor(alan(10, 17, 3), 'meydan'); // yola bitişik
    expect([w.meydanlar[0].puan, kentMeydani(w)]).toEqual([2, null]);
    w.placeDecor([[11, 18]], 'cesme');
    expect(kentMeydani(w)?.orta).toEqual([11.5, 18.5]);
    w.ground[w.idx(10, 17)] = 0; w.version.decor++; // bir taş eksilince bozulur
    expect(kentMeydani(w)).toBeNull();
    // İnce uzun taş yol meydan değildir
    const u = sehir(); u.placeDecor(alan(5, 18, 20, 2), 'meydan'); u.placeDecor([[8, 18]], 'cesme');
    expect(u.meydanlar[0].alan).toBe(false);
    // Yoldan uzak meydan patikayla bağlanır
    const p = sehir(); p.placeDecor(alan(10, 13, 3), 'meydan'); p.placeDecor([[11, 14]], 'cesme');
    expect(kentMeydani(p)).toBeNull();
    p.placePaths([[11, 16], [11, 17], [11, 18], [11, 19]]);
    expect(kentMeydani(p)).not.toBeNull();
  });

  it('heykel, anıt ve saat kulesi yanında durunca simge sayılır; başka yapı sayılmaz', () => {
    for (const [id, olur] of [['heykel', true], ['saat', true], ['park', false]] as const) {
      const w = sehir(); w.mode = 'serbest'; w.rekor = 1e6;
      w.placeDecor(alan(10, 17, 3), 'meydan');
      expect(w.placeService(13, 19, id), id).toBeTruthy();
      expect(!!kentMeydani(w), id).toBe(olur);
    }
  });

  it('görev: 300 nüfustan sonra gelir, her koşulda ilerler, sonraki işi söyler', () => {
    const w = buildDemoCity();
    expect(w.population).toBeGreaterThan(KENT_MEYDANI.nufus);
    expect(kentMeydani(w)).not.toBeNull(); // demo şehrinin meydanı var
    expect(istek(w)).toBeNull(); // olan şehirden istenmez
    for (let k = 0; k < w.ground.length; k++) if (w.groundAt(k % w.size, Math.floor(k / w.size)) === 'meydan') w.ground[k] = 0;
    w.version.decor++;
    const g = istek(w)!, [ci, cj] = g.yer!;
    expect(meydanYeri(w)).toEqual([ci, cj]);
    const bak = () => { w.tick += 10; return [g.olc(w), g.neden, g.eylem?.sus ?? g.eylem?.arac]; };
    expect(bak()).toEqual([0, ISTEK_METIN.meydan.neden, 'meydan']);
    expect(w.placeDecor(alan(ci - 1, cj - 1, 3), 'meydan')).toBe(9); // önerilen yer uygun ve yola bitişik
    expect(bak()).toEqual([2, KENT_MEYDANI_METIN.simge, 'cesme']);
    expect(w.placeDecor([[ci, cj]], 'cesme')).toBe(1);
    expect(bak()[0]).toBe(g.hedef);
    expect(istek(w)).toBeNull();
    // Küçük kasabaya gelmez, kapalıyken yok
    const kucuk = new World(1, 40, { flat: true });
    expect(istek(kucuk)).toBeNull();
    KENT_MEYDANI.acik = false;
    expect([kentMeydani(w), istek(w)]).toEqual([null, null]);
  });

  it('tamamlanınca bir kez haber; kayıttan açılınca yinelenmez', () => {
    const say = (w: World, s: number) => { let n = 0; for (let k = 0; k < s * TICKS_PER_HOUR; k++) { w.step(); for (const h of w.events.news.splice(0)) if (h.text === KENT_MEYDANI_METIN.haber) n++; } return n; };
    const w = sehir();
    expect(say(w, 2)).toBe(0);
    w.placeDecor(alan(10, 17, 3), 'meydan'); w.placeDecor([[11, 18]], 'cesme');
    expect(say(w, 6)).toBe(1);
    expect(say(World.fromSave(w.toSave()), 4)).toBe(0);
  });

  it('10 Kasım sabahı meydanda duranlar: birer birer gelir, taşın üstünde durur, dağılır', () => {
    const { gel, git, kisi } = KENT_MEYDANI.anma;
    expect([anmaKisi(gel[0]), anmaKisi(9.05), anmaKisi(git[1]), anmaKisi(15), anmaKisi(2)]).toEqual([0, kisi, 0, 0, 0]);
    for (const w of [buildDemoCity(), (() => { const x = sehir(); x.placeDecor(alan(10, 17, 3), 'meydan'); x.placeDecor([[11, 18]], 'cesme'); return x; })()]) {
      const l = duranlar(w, kentMeydani(w)!, kisi);
      expect(l.length).toBeGreaterThanOrEqual(12);
      for (const y of l) expect(w.groundAt(Math.floor(y.x), Math.floor(y.z))).toBe('meydan');
      for (const a of l) for (const b of l) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.08);
      const v = new MeydanView(w), git2 = (ay: number, saat: number) => { w.tick = Math.round((ay * 24 + saat - GUN.baslangicSaat) * TICKS_PER_HOUR); v.update(10); return v.sayi; };
      expect(git2(AYLAR.indexOf('Kasım'), 9.1)).toBe(l.length);
      expect(git2(AYLAR.indexOf('Kasım'), 14)).toBe(0);
      expect(git2(AYLAR.indexOf('Ekim'), 9.1)).toBe(0);
    }
  });
});
