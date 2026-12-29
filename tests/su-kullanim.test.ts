import { afterEach, describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { SU } from '../src/data/su';
import { KOMSULAR } from '../src/data/komsular';
import { hesaplaRefah } from '../src/sim/refah';
import { SU_YONETIM, SU_YONETIM_METIN } from '../src/data/suYonetim';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const stats = (w: World) => (w as unknown as { updateStats: () => void }).updateStats();
/** Kolay modda (Serbest Kur) `ev` evli şehir: bir su kulesi, bir yağmur suyu deposu. */
function sehir(ev: number): World {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 50), 2); w.placeRoads(row(8, 34, 50), 2);
  w.placeService(8, 31, 'sukulesi'); w.placeService(9, 31, 'yagmurdeposu');
  let k = 0;
  for (const j of [29, 33, 35, 31]) for (let i = 12; i < 56 && k < ev; i++, k++) { w.zoneTiles([[i, j]], Zone.Residential); w.placeBuilding(i, j, 3); }
  Object.defineProperty(w, 'hava', { get: () => ({ tur: 'acik' }), configurable: true });
  Object.defineProperty(w, 'kurak', { get: () => false, configurable: true });
  stats(w);
  return w;
}
const B = SU.baraj, K = B.kullanim;
afterEach(() => { K.acik = true; });

describe('kolay modlarda baraj kullanıma göre boşalır (SORULAR 274, 4. adım)', () => {
  it('küçük şehir yavaş, kalabalık şehir hızlı boşaltır; iki uçta sınır var', () => {
    const [az, orta, cok] = [2, 48, 160].map((n) => sehir(n));
    expect(az.barajDegisim()).toBeCloseTo(B.normal * K.en, 6);
    expect(orta.suKullanim).toBeGreaterThan(K.en); expect(orta.suKullanim).toBeLessThan(K.cok);
    expect(cok.barajDegisim()).toBeCloseTo(B.normal * K.cok, 6);
  });

  it('yeni su kaynağı boşalmayı yavaşlatır; barajın o anki doluluğu oranı değiştirmez', () => {
    const w = sehir(60), once = w.suKullanim;
    w.baraj = 0.1; stats(w);
    expect(w.suKullanim).toBe(once);
    w.placeService(10, 31, 'sukulesi'); stats(w);
    expect(w.suKullanim).toBeLessThan(once);
  });

  it('kampanya iki kez sayılmaz, yağmurda dolma değişmez', () => {
    const w = sehir(60), d = w.barajDegisim(), oran = w.suKullanim;
    w.suKampanya(); stats(w);
    expect(w.kampanya).toBe(true);
    expect(w.suKullanim).toBeCloseTo(oran, 6);
    expect(w.barajDegisim()).toBeCloseTo(d * B.kampanya, 6);
    const dol = (n: number) => { const v = sehir(n); Object.defineProperty(v, 'hava', { get: () => ({ tur: 'yagmur' }), configurable: true }); return v.barajDegisim(); };
    expect(dol(160)).toBe(dol(2));
  });

  it('kapatınca her şehirde eski hız', () => {
    K.acik = false;
    for (const n of [2, 160]) expect(sehir(n).barajDegisim()).toBe(B.normal);
  });

  it('Usta Başkan bu çarpanı kullanmaz', () => {
    const w = sehir(160);
    w.butceliyeGec(); w.yardimSec('sim'); w.suGecis = 0; stats(w);
    expect(w.suUsta).toBe(true); expect(w.suKullanim).toBe(1);
    // Üç kuleden sonra refah kartı da dördüncü kuleyi önermez
    const ogut = () => hesaplaRefah(w).parcalar.find((p) => p.id === 'altyapi')!.ogut;
    expect(ogut()).toContain('Su kulesi');
    w.money = 1e6; w.rekor = 5000; w.placeService(10, 31, 'sukulesi'); w.placeService(11, 31, 'sukulesi'); stats(w);
    expect(w.serviceCount('sukulesi')).toBe(3);
    expect(ogut()).toBe(SU_YONETIM_METIN.altyapi);
  });

  it('komşunun su kulesi ricası yer altı suyu sınırını aşmaz', () => {
    for (const k of KOMSULAR) for (const x of k.istekler) if ('hizmet' in x.kosul && x.kosul.hizmet === 'sukulesi') expect(x.kosul.adet).toBeLessThanOrEqual(SU_YONETIM.kuyu);
  });
});
