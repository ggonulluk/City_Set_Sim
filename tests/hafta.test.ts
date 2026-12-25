import { afterEach, describe, expect, it, vi } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { ekle, gunAnahtari, haftaOzeti, kayitYukle, kurulan, pazartesi, sayim } from '../src/sim/hafta';
import { HAFTA_METIN, hizmetAdi, hizmetKonusu, KONULAR } from '../src/data/hafta';
import { HIZMETLER, type HizmetId } from '../src/data/hizmetler';
import { HaftaDepo } from '../src/ui/haftaDepo';

const CUMA = new Date(2026, 11, 25, 15); // 25 Aralık 2026

describe('ebeveyn özeti (SORULAR 212)', () => {
  it('kurulanı sayar, geri alınca düşer; yıkmak ve taşımak sayılmaz', () => {
    let w = new World(1, 32, { flat: true });
    const g = new GeriAl(), gelen: [unknown, number, string?][] = [];
    g.say = (f, yon, gun) => { gelen.push([f, yon, gun]); return '2026-12-25'; };
    const yap = (is: () => void): void => { g.before(w); is(); g.commit(w); };
    yap(() => w.placeRoads([[4, 5], [5, 5], [6, 5], [7, 5]]));
    expect(gelen.pop()).toEqual([{ yol: 1 }, 1, undefined]);
    yap(() => expect(w.placeService(5, 6, 'park')).toBe(true));
    expect(gelen.pop()).toEqual([{ park: 1 }, 1, undefined]);
    yap(() => w.zoneTiles([[4, 4], [5, 4]], Zone.Residential));
    expect(gelen.pop()).toEqual([{ konut: 1 }, 1, undefined]);
    w = g.undo(w)!;
    expect(gelen.pop()).toEqual([{ konut: 1 }, -1, '2026-12-25']);
    yap(() => w.bulldozeTop([[5, 6]]));
    expect(gelen).toEqual([]);
  });

  it('dinleyici yokken geri al eskisi gibi çalışır', () => {
    const w = new World(1, 32, { flat: true }), g = new GeriAl();
    g.before(w); w.placeRoads([[4, 5], [5, 5]]); g.commit(w);
    expect(g.undo(w)!.isRoad(4, 5)).toBe(false);
  });

  it('şehir kendi kendine büyürken sayım değişmez', () => {
    const w = new World(1, 32, { flat: true });
    w.placeRoads(Array.from({ length: 20 }, (_, k) => [4 + k, 5] as [number, number]));
    w.zoneTiles(Array.from({ length: 20 }, (_, k) => [4 + k, 6] as [number, number]), Zone.Residential);
    const once = sayim(w);
    for (let k = 0; k < 150 * 24; k++) w.step();
    expect(kurulan(once, sayim(w))).toEqual({});
  });

  it('hafta pazartesi başlar, dört haftadan eski ve gelecekteki gün silinir', () => {
    expect(gunAnahtari(pazartesi(CUMA))).toBe('2026-12-21');
    expect(gunAnahtari(pazartesi(new Date(2026, 11, 27)))).toBe('2026-12-21');
    const d = { sn: 60, k: {} };
    const y = ekle({ '2026-11-29': d, '2026-11-30': d, '2027-01-05': d }, { '2026-12-25': d }, CUMA);
    expect(Object.keys(y).sort()).toEqual(['2026-11-30', '2026-12-25']);
    expect(ekle({ '2026-12-25': { sn: 5, k: { park: 1 } } }, { '2026-12-25': { sn: 0, k: { park: -2 } } }, CUMA)).toEqual({ '2026-12-25': { sn: 5, k: {} } });
  });

  it('özet: günler, süre, konular', () => {
    const kayit = {
      '2026-12-22': { sn: 1500, k: { yol: 12, park: 1, agac: 18, ayasofya: 1 } },
      '2026-12-25': { sn: 2400, k: { yol: 1, vergi: 2 } },
      '2026-12-16': { sn: 600, k: {} },
    };
    const o = haftaOzeti(kayit, CUMA, 0);
    expect([o.gun, o.toplamDk, o.onceki]).toEqual([2, 65, true]);
    expect(o.dakika).toEqual([0, 25, 0, 0, 40, 0, 0]);
    expect(Object.fromEntries(o.konular.map((k) => [k.id, k.satir]))).toEqual({ ulasim: '13 kez yol çizdi', gezme: '1 Ayasofya', doga: '18 ağaç, 1 park', para: '2 kez vergiyi değiştirdi' });
    expect(haftaOzeti(kayit, CUMA, 1)).toMatchObject({ gun: 1, konular: [], onceki: false });
    expect([HAFTA_METIN.sure(0), HAFTA_METIN.sure(60), HAFTA_METIN.sure(130)]).toEqual(['1 dakikadan az', '1 saat', '2 saat 10 dakika']);
  });

  it('yolun ve binanın düzelttiği toprak “araziyi şekillendirdi” sayılmaz', () => {
    expect(kurulan({ yol: 0, arazi: 4 }, { yol: 6, arazi: 5 })).toEqual({ yol: 1 });
    expect(kurulan({ arazi: 4 }, { arazi: 9 })).toEqual({ arazi: 1 });
  });

  it('bir dakikadan kısa açılan gün sayılmaz, ama boş hafta da denmez', () => {
    expect(haftaOzeti({ '2026-12-22': { sn: 1500, k: {} }, '2026-12-25': { sn: 20, k: {} } }, CUMA, 0).gun).toBe(1);
    expect(haftaOzeti({ '2026-12-25': { sn: 20, k: { yol: 1 } } }, CUMA, 0)).toMatchObject({ gun: 1, toplamDk: 0 });
  });

  it('bozuk kayıt oyunu bozmaz; her hizmetin konusu ve adı var', () => {
    expect(kayitYukle('x')).toEqual({});
    expect(kayitYukle({ a: 1, '2026-12-25': { sn: 'x', k: { park: 2, yok: 3, okul: '<b>' } }, '2026-12-24': null })).toEqual({ '2026-12-25': { sn: 0, k: { park: 2 } } });
    for (const id of Object.keys(HIZMETLER) as HizmetId[]) { expect(KONULAR[hizmetKonusu(id)]).toBeTruthy(); expect(hizmetAdi(id).length).toBeGreaterThan(1); }
  });

  describe('cihaz kaydı', () => {
    afterEach(() => vi.unstubAllGlobals());
    it('dokunulmayan süre sayılmaz; iki sekme birbirini silmez; silinince boşalır', () => {
      const m = new Map<string, string>();
      vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) });
      const a = new HaftaDepo(), b = new HaftaDepo(), g = gunAnahtari(new Date());
      a.sure(5, 0); // hiç dokunulmadı
      a.dokun(10);
      a.sure(4, 12); a.sure(4, 100); a.sure(4, 500);
      const gun = a.say({ park: 2 });
      b.say({ okul: 1 });
      a.yaz(); b.yaz(); a.yaz();
      expect(a.oku()).toEqual({ [g]: { sn: 8, k: { park: 2, okul: 1 } } });
      a.say({ park: 1 }, -1, gun); a.yaz();
      expect(a.oku()[g].k.park).toBe(1);
      a.sil();
      expect(m.size).toBe(0);
    });
  });
});
