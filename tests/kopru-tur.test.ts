import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { ASMA_ISIK, KOPRU_TUR, KopruTur, asmaIsikRengi, kopruUyar } from '../src/data/kopruler';
import { EKONOMI } from '../src/data/ekonomi';
import { aciklikBicim, asmaIsiklari, asmaKareleri, kopruAcikliklari } from '../src/render/kopru';

const row = (i0: number, i1: number, j: number): [number, number][] => Array.from({ length: i1 - i0 + 1 }, (_, d) => [i0 + d, j] as [number, number]);

/** İki nehir: dar (kareler 19-20) ve geniş (kareler 34-38). */
function nehirli(cag: 'gunumuz' | '1900' = 'gunumuz') {
  const w = new World(3, 64, { flat: true });
  w.cag = cag;
  const t = w.terrain, S = t.size + 1;
  for (let j = 0; j <= 64; j++) {
    for (let i = 20; i <= 20; i++) t.heights[j * S + i] = t.waterLevel - 0.6;
    for (let i = 35; i <= 38; i++) t.heights[j * S + i] = t.waterLevel - 0.6;
  }
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  w.version.terrain++;
  return w;
}

describe('köprü türleri (Not 125)', () => {
  it('açıklık ve çağ kuralı', () => {
    expect(kopruUyar(KopruTur.Asma, 3, 'gunumuz')).toBe('kisa');
    expect(kopruUyar(KopruTur.Asma, 4, 'gunumuz')).toBeNull();
    expect(kopruUyar(KopruTur.Kemerli, 4, 'gunumuz')).toBe('uzun');
    expect(kopruUyar(KopruTur.Kafes, 7, 'gunumuz')).toBe('uzun');
    expect(kopruUyar(KopruTur.Acilir, 1, 'gunumuz')).toBe('kisa');
    expect(kopruUyar(KopruTur.Duz, 5, '1900')).toBe('cag');
    expect(kopruUyar(KopruTur.Kendi, 30, '1900')).toBeNull();
  });

  it('nehir genişliği doğru ölçülür', () => {
    const w = nehirli();
    expect(w.terrain.tiles[w.idx(20, 10)]).toBe(Tile.Water);
    expect(w.terrain.tiles[w.idx(38, 10)]).toBe(Tile.Water);
    expect([...w.kopruAciklik(row(15, 27, 10), 1).values()]).toEqual([2, 2]);
    expect(Math.max(...w.kopruAciklik(row(30, 45, 10), 1).values())).toBe(5);
  });

  it('uymayan köprü yapılmaz, nedeni söylenir; uyan yapılır ve türü yazılır', () => {
    const w = nehirli();
    w.mode = 'serbest';
    expect(w.placeRoads(row(15, 27, 10), 1, KopruTur.Asma)).toBe(0);
    expect(w.kopruRed).toBe('kisa');
    expect(w.isRoad(15, 10)).toBe(false);
    expect(w.placeRoads(row(30, 45, 12), 1, KopruTur.Kemerli)).toBe(0);
    expect(w.kopruRed).toBe('uzun');
    expect(w.placeRoads(row(30, 45, 14), 1, KopruTur.Asma)).toBeGreaterThan(0);
    expect(w.kopruRed).toBeNull();
    expect(w.kopruTur[w.idx(37, 14)]).toBe(KopruTur.Asma);
    expect(w.kopruTur[w.idx(31, 14)]).toBe(0); // kara karesi türsüz
  });

  it('fiyat çarpanı; var olan köprünün türü değiştirilebilir', () => {
    const w = nehirli();
    const kopru = row(19, 20, 16);
    const duz = w.roadCost(kopru, 1, KopruTur.Duz);
    expect(duz).toBe(2 * EKONOMI.yol[1] * EKONOMI.kopruCarpani);
    expect(w.roadCost(kopru, 1, KopruTur.Acilir)).toBe(Math.round(duz * KOPRU_TUR[KopruTur.Acilir].carpan));
    w.mode = 'serbest';
    expect(w.placeRoads(row(17, 24, 16), 1, KopruTur.Duz), String(w.kopruRed) + [...w.kopruAciklik(row(17, 24, 16), 1, 1).values()]).toBe(8);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Duz);
    // Aynı yolun üstüne başka türle çizmek yalnızca köprüyü değiştirir
    expect(w.placeRoads(row(17, 24, 16), 1, KopruTur.Kemerli)).toBe(2);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Kemerli);
    // Kendiliğinden ile çizmek var olan türü bozmaz
    expect(w.placeRoads(row(17, 24, 16), 1, 0)).toBe(0);
    expect(w.kopruTur[w.idx(20, 16)]).toBe(KopruTur.Kemerli);
  });

  it('1900’de asma ve düz köprü yok', () => {
    const w = nehirli('1900');
    w.mode = 'serbest';
    expect(w.placeRoads(row(30, 45, 10), 1, KopruTur.Asma)).toBe(0);
    expect(w.kopruRed).toBe('cag');
    expect(w.placeRoads(row(30, 45, 10), 1, KopruTur.Acilir)).toBeGreaterThan(0);
  });

  it('kayıtta saklanır, eski kayıt kendiliğinden kalır', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 14), 1, KopruTur.Fenerli);
    const d = w.toSave();
    expect(d.kopru).toBeTruthy();
    const y = World.fromSave(d);
    expect(y.kopruTur[y.idx(36, 14)]).toBe(KopruTur.Fenerli);
    const eski = { ...d }; delete eski.kopru;
    expect(World.fromSave(eski).kopruTur.some((x) => x)).toBe(false);
  });

  it('görünüm seçilen türe uyar (asma uzun açıklığı fenerli seçilirse fenerli)', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 14), 1, KopruTur.Fenerli);
    w.placeRoads(row(30, 45, 20), 1);
    const ac = kopruAcikliklari(w);
    const a14 = ac.find((a) => a.j === 14)!, a20 = ac.find((a) => a.j === 20)!;
    expect(aciklikBicim(w, a14)).toBe('fenerli');
    expect(aciklikBicim(w, a20)).toBe('asma');
  });
});

describe('köprü görünümleri (Not 125, 2. adım)', () => {
  it('kemerli, açılır, kafes kendi biçimiyle çizilir; açılırın kalkan bölümü ortada', async () => {
    const { ayaksiz, kopruYapilari } = await import('../src/render/kopru');
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(16, 23, 30), 1, KopruTur.Kemerli);
    w.placeRoads(row(30, 45, 34), 1, KopruTur.Acilir);
    w.placeRoads(row(30, 45, 38), 1, KopruTur.Kafes);
    const ac = kopruAcikliklari(w);
    const b = (j: number) => aciklikBicim(w, ac.find((a) => a.j === j)!);
    expect([b(30), b(34), b(38)]).toEqual(['kemerli', 'acilir', 'kafes']);
    expect(ayaksiz('kemerli') && ayaksiz('acilir') && !ayaksiz('kafes')).toBe(true);
    // Her biçim üçgen üretir, bütçe içinde kalır (açıklık başına)
    for (const j of [30, 38]) {
      const pos: number[] = [], col: number[] = [];
      kopruYapilari(w, ac.filter((a) => a.j === j), pos, col);
      const ucgen = pos.length / 9;
      expect(ucgen).toBeGreaterThan(20);
      expect(ucgen).toBeLessThan(6000);
    }
  });
});

describe('açılır köprü kalkar (Not 125, 3. adım)', () => {
  it('kalkan bölüm ortada: çift açıklıkta iki, tekte bir kare', async () => {
    const { acilirBolum } = await import('../src/sim/acilirKopru');
    expect(acilirBolum(5)).toEqual([2, 3]);
    expect(acilirBolum(4)).toEqual([1, 3]);
    expect(acilirBolum(2)).toEqual([0, 2]);
  });

  it('dönemde kapanır, uyarıdan sonra kanat kalkar, açık bekler, iner ve açılır', async () => {
    const { AcilirKopruler } = await import('../src/sim/acilirKopru');
    const { ACILIR } = await import('../src/data/kopruler');
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 34), 1, KopruTur.Acilir);
    w.acilir.yenile();
    const a = w.acilir.acikliklar[0];
    expect(a.uzunluk).toBe(5);
    expect(a.orta).toEqual([w.idx(36, 34)]);
    // Dönemin başına git
    const TPH = 150;
    let t = 0;
    while (!AcilirKopruler.donguAcik(t, a.no, TPH)) t++;
    const k = a.orta[0];
    w.acilir.adim(t, TPH, new Set());
    expect(w.acilir.kapali(k)).toBe(true);
    expect(w.acilir.lift(a.no)).toBe(0);
    for (let n = 0; n < ACILIR.uyariTik + ACILIR.kalkTik + 2; n++) w.acilir.adim(++t, TPH, new Set());
    expect(w.acilir.lift(a.no)).toBe(1);
    expect(w.acilir.yelkenli(a.no)).toBeGreaterThanOrEqual(0);
    for (let n = 0; n < ACILIR.acikTik + ACILIR.kalkTik + 5; n++) w.acilir.adim(++t, TPH, new Set());
    expect(w.acilir.lift(a.no)).toBe(0);
    expect(w.acilir.kapali(k)).toBe(false);
  });

  it('gemi yaklaşınca dönem dışında da açılır', async () => {
    const { AcilirKopruler } = await import('../src/sim/acilirKopru');
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 34), 1, KopruTur.Acilir);
    w.acilir.yenile();
    const a = w.acilir.acikliklar[0];
    let t = 0;
    while (AcilirKopruler.donguAcik(t, a.no, 150)) t++;
    w.acilir.adim(t, 150, new Set());
    expect(w.acilir.kapali(a.orta[0])).toBe(false);
    w.acilir.adim(t + 1, 150, new Set([w.idx(36, 31)]));
    expect(w.acilir.kapali(a.orta[0])).toBe(true);
    expect(w.acilir.yelkenli(a.no)).toBe(-1); // gemi açtıysa yelkenli yok
  });

  it('kanat kalkıkken araç köprüye girmez, kapanınca geçer', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 34), 1, KopruTur.Acilir);
    w.acilir.yenile();
    const k = w.acilir.acikliklar[0].orta[0];
    // kapalı: traffic kapali fonksiyonunu kullanıyor mu
    expect(w.traffic['w'].acilir.kapali(k)).toBe(false);
    let n = 0;
    while (!w.acilir.kapali(k) && n++ < 2000) { w.step(); }
    expect(w.acilir.kapali(k)).toBe(true);
  });
  it('açılır köprü ile üst geçit ve ray birbirini engeller', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 40), 1, KopruTur.Acilir);
    // üst geçit açılır köprünün üstünden geçemez
    const col = (i: number, j0: number, j1: number): [number, number][] => Array.from({ length: j1 - j0 + 1 }, (_, d) => [i, j0 + d] as [number, number]);
    expect(w.viaductOk(col(36, 37, 43))).toBe(false);
    // düz köprünün üstünden geçebilir
    w.placeRoads(row(30, 45, 50), 1, KopruTur.Duz);
    expect(w.viaductOk(col(36, 47, 53))).toBe(true);
    // üst geçidin altına açılır köprü yapılamaz
    expect(w.placeViaduct(col(36, 47, 53))).toBeGreaterThan(0);
    expect(w.placeRoads(row(30, 45, 50), 1, KopruTur.Acilir)).toBe(0);
    expect(w.kopruRed).toBe('gecit');
  });
});

describe('asma köprü ışıkları (Not 123)', () => {
  it('ışıklar yalnızca asma köprünün askılarında; asma karelerinde lamba direği yok', () => {
    const w = nehirli();
    w.mode = 'serbest';
    w.placeRoads(row(30, 45, 14), 1, KopruTur.Fenerli);
    expect(asmaIsiklari(w).length).toBe(0);
    w.placeRoads(row(30, 45, 24), 1, KopruTur.Asma);
    const v = asmaIsiklari(w);
    expect(v.length % 5).toBe(0);
    expect(v.length / 5).toBeGreaterThan(10);
    for (let k = 0; k < v.length; k += 5) { expect(v[k + 3]).toBeGreaterThan(0); expect(v[k + 3]).toBeLessThan(1); expect(Math.floor(v[k + 2])).toBe(24); }
    const kare = asmaKareleri(w);
    expect(kare.has(w.idx(36, 24))).toBe(true);
    expect(kare.has(w.idx(36, 14))).toBe(false);
  });

  it('renk tohumlu ve yavaşça değişir; geçiş 0..1', () => {
    expect(asmaIsikRengi(0.3, 7, 3, 10)).toEqual(asmaIsikRengi(0.3, 7, 3, 10));
    const n = ASMA_ISIK.renkler.length;
    const goruldu = new Set<number>();
    for (let t = 0; t < 60; t += 0.5) {
      const [a, b, f] = asmaIsikRengi(0.5, 7, 3, t);
      expect(a).toBeGreaterThanOrEqual(0); expect(a).toBeLessThan(n);
      expect(b).toBe((a + 1) % n);
      expect(f).toBeGreaterThanOrEqual(0); expect(f).toBeLessThanOrEqual(1);
      goruldu.add(a);
    }
    expect(goruldu.size).toBe(n); // bir dakikada her renk görülür
    // komşu ışıklar aynı anda farklı yerde (dalga)
    expect(asmaIsikRengi(0, 7, 3, 5)).not.toEqual(asmaIsikRengi(0.5, 7, 3, 5));
  });
});
