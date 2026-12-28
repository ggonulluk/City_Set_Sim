import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { World, Zone, TICKS_PER_HOUR } from '../src/sim/world';
import { GUN } from '../src/data/zaman';
import { OLAYLAR } from '../src/data/olaylar';
import { OYLAMA, OYLAMA_METIN } from '../src/data/vatandas';
import { gorunenOy, kalemOf, oylamaBaslat, oylamaSaat, oyVer, vergiNereye } from '../src/sim/vatandas';
import { trafikKurallari, yeniRozetler } from '../src/sim/rozetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };
const saat = (w: World, gun: number, s: number) => { w.tick = Math.round(((gun - 1) * 24 + s - GUN.baslangicSaat) * TICKS_PER_HOUR); };

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}

describe('kütüphane ve gönüllü günü (Not 56)', () => {
  it('kütüphane eğitim ve mutluluk verir', () => {
    const w = town();
    expect(w.placeService(20, 31, 'kutuphane')).toBe(true);
    expect(w.coverageAt(20, 29, 'egitim')).toBeGreaterThan(0);
    expect(w.coverageAt(20, 29, 'mutluluk')).toBeGreaterThan(0);
  });

  it('parkta gönüllü günü: dokununca temizlenir, sayaç ve rozet', () => {
    const w = town();
    w.placeService(10, 31, 'park');
    w.placeService(20, 31, 'kutuphane');
    for (let n = 0; n < 3; n++) {
      const tur = n === 1 ? 'kitapGunu' : 'parkTemizlik';
      const b = w.buildingAt(tur === 'kitapGunu' ? 20 : 10, 31)!;
      const ev = w.events.start(b, tur);
      expect(w.events.help(b.i, b.j)).toBe(OLAYLAR[tur].yolda);
      for (let s = 0; s < 20 && w.events.list.some((e) => e.id === ev.id); s++) run(w, 1);
    }
    expect(w.gonullu).toBe(3);
    expect(w.iyiKomsu).toBe(0);
    expect(w.events.news.some((h) => h.text.startsWith(OLAYLAR.parkTemizlik.cozuldu))).toBe(true);
    expect(yeniRozetler(w, w.rozetler)).toContain('gonullu');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).gonullu).toBe(3);
  });

  it('gönüllü olayı yalnızca kendi yapısında çıkar', () => {
    const w = town();
    w.placeService(10, 31, 'park');
    OLAYLAR.parkTemizlik.agirlik = 1000; // yalnızca bu tür seçilsin
    try {
      for (let k = 0; k < 600 && !w.events.list.length; k++) w.step();
      for (const ev of w.events.list.filter((e) => e.tur === 'parkTemizlik')) expect(w.buildings.get(ev.key)?.service).toBe('park');
    } finally { OLAYLAR.parkTemizlik.agirlik = 0.25; }
  });
});

describe('bütün şehir oylaması (Not 56; mahalle kuralı kapalı)', () => {
  beforeEach(() => { OYLAMA.mahalle.acik = false; });
  afterEach(() => { OYLAMA.mahalle.acik = true; });
  it('her ev bir oy verir; oylar yavaş gelir, çocuğun bir oyu var', () => {
    const w = town();
    const o = oylamaBaslat(w)!;
    expect(o.secenek.length).toBe(OYLAMA.secenek);
    expect(o.oy.reduce((a, b) => a + b, 0)).toBe(30);
    expect(gorunenOy(o, o.bas).every((x) => x === 0)).toBe(true);
    expect(gorunenOy(o, o.bit).reduce((a, b) => a + b, 0)).toBe(30);
    w.oylama = o;
    expect(oyVer(w, 1)).toBe(true);
    expect(oyVer(w, 2)).toBe(false); // bir kez
    expect(gorunenOy(o, o.bas)[1]).toBe(1);
  });

  it('yakınında olan yapıyı daha az ister', () => {
    const w = town();
    const a = oylamaBaslat(w)!;
    const id = a.secenek[0];
    // Her evin yanına ilk seçenekten kur (kapsam ya da yakınlık dolar)
    for (let x = 12; x < 48; x += 4) w.placeService(x, 27, id);
    const b = oylamaBaslat(w)!;
    expect(b.secenek[0]).toBe(id);
    expect(b.oy[0]).toBeLessThan(a.oy[0] + 1);
  });

  it('saat 10\'da başlar, sonuçlanır; kazanan kurulunca teşekkür ve sayaç', () => {
    const w = town();
    saat(w, 2, OYLAMA.basSaat);
    w.population = 120;
    oylamaSaat(w);
    expect(w.oylama).not.toBeNull();
    expect(w.events.news.at(-1)!.text).toBe(OYLAMA_METIN.basladi);
    w.tick = w.oylama!.bit;
    oylamaSaat(w);
    const o = w.oylama!;
    expect(o.kazanan).toBeDefined();
    expect(o.yer).toBeDefined();
    const id = o.secenek[o.kazanan!];
    // Kayıttan dönüş
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.oylama?.kazanan).toBe(o.kazanan);
    expect(w.placeService(40, 31, id) || w.placeService(30, 31, id)).toBe(true);
    oylamaSaat(w);
    expect(w.oylama).toBeNull();
    expect(w.oylamaYapildi).toBe(1);
    expect(w.sonrakiOylama).toBeGreaterThan(w.tick);
  });

  it('kurulmazsa süre dolunca nazikçe kapanır', () => {
    const w = town();
    w.oylama = oylamaBaslat(w)!;
    w.tick = w.oylama.bit;
    oylamaSaat(w);
    w.tick = w.oylama!.sonTik!;
    oylamaSaat(w);
    expect(w.oylama).toBeNull();
    expect(w.events.news.at(-1)!.text).toBe(OYLAMA_METIN.gecti);
    expect(w.oylamaYapildi).toBe(0);
  });
});

describe('vergim nereye gidiyor (Not 56)', () => {
  it('kalemler: paylar toplamı 1, büyükten küçüğe', () => {
    const w = town();
    w.placeService(10, 31, 'okul');
    w.placeService(20, 31, 'park');
    w.placeService(30, 31, 'hastane');
    const v = vergiNereye(w);
    expect(v.reduce((s, x) => s + x.pay, 0)).toBeCloseTo(1);
    expect(v.map((x) => x.kalem)).toEqual(expect.arrayContaining(['egitim', 'park', 'saglik', 'yol']));
    for (let k = 1; k < v.length; k++) expect(v[k - 1].tutar).toBeGreaterThanOrEqual(v[k].tutar);
    expect(kalemOf('kutuphane')).toBe('egitim');
    expect(kalemOf('sukulesi')).toBe('altyapi');
    expect(kalemOf('itfaiye')).toBe('guvenlik');
    expect(kalemOf('barinak')).toBe('doga');
  });
});

describe('kurallara uyan şehir rozeti (Not 56)', () => {
  it('yaya geçidi ve ışıklı kavşak sayılır', () => {
    const w = town();
    w.placeRoads([[20, 20], [20, 21], [20, 22], [20, 23], [20, 24], [20, 25], [20, 26], [20, 27], [20, 28], [20, 29]], 1);
    w.placeRoads([[30, 24], ...row(21, 24, 9)], 1);
    expect(w.setJunctions([[20, 30], [20, 24]], 1)).toBeGreaterThan(0);
    expect(trafikKurallari(w).isik).toBeGreaterThanOrEqual(1);
    const once = trafikKurallari(w).gecit;
    w.placeDecor([[12, 30], [24, 30], [34, 30], [44, 30]], 'gecit');
    expect(trafikKurallari(w).gecit).toBeGreaterThan(once);
  });
});
