import { afterEach, describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { KOMSU, KOMSU_METIN, OLAYLAR, OLAY_SAAT } from '../src/data/olaylar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };

function town(mode: 'serbest' | 'simulasyon' = 'serbest') {
  const w = new World(5, 64, { flat: true });
  w.mode = mode;
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}
afterEach(() => { OLAY_SAAT.acik = true; });
const metinler = (w: World) => w.events.news.map((h) => h.text);

describe('komşu olaylarında süre, hatırlatma ve ödül (Not 82)', () => {
  it('süre gerçek saniyedir: ⏩ kısaltmaz; bekleyen iş 📍 listesinde kalır, geçince haber olmaz', () => {
    OLAY_SAAT.acik = false; // gece kapanışı ayrı: tests/olay-saat.test.ts
    const w = town();
    w.hiz = 3; // ⏩: oyun 3 kat hızlı akar, aynı gerçek süre için 3 kat oyun saniyesi
    const ev = w.events.start(w.buildingAt(30, 29)!, 'yeniKomsu');
    expect(metinler(w).some((t) => t.startsWith(OLAYLAR.yeniKomsu.basladi))).toBe(true);
    run(w, (KOMSU.bekle - 5) * 3);
    expect(w.events.list.includes(ev)).toBe(true);
    expect(w.events.bekleyenler()).toContain(ev);
    run(w, 7 * 3);
    expect(w.events.list.includes(ev)).toBe(false);
    // SORULAR 157: haber değil, günlük satırı
    expect(metinler(w)).not.toContain(KOMSU_METIN.gecti);
    expect(w.iyiKomsu).toBe(0);
  });

  it('komşu haberi aralık sınırına takılmaz', () => {
    const w = town();
    w.events.start(w.buildingAt(30, 29)!, 'cicekSula');
    w.events.start(w.buildingAt(32, 29)!, 'cicekSula');
    expect(metinler(w).filter((t) => t.startsWith(OLAYLAR.cicekSula.basladi)).length).toBe(2);
  });

  it('yardım edilince çevrede bir gün mutluluk artar; bütçeli modda bağış gelir', () => {
    const w = town('simulasyon');
    const m0 = w.coverageMap('mutluluk')[w.idx(30, 29)];
    w.events.start(w.buildingAt(30, 29)!, 'alisveris');
    w.events.help(30, 29);
    run(w, 4);
    expect(w.iyiKomsu).toBe(1);
    const para = w.money; // vergi saatleri karışmasın: bağışı doğrudan dene
    w.paraIzleri.length = 0;
    const tutar = w.komsuSevinci(40, 29);
    expect(tutar).toBeGreaterThanOrEqual(KOMSU.bagisEnAz);
    expect(tutar % 10).toBe(0);
    expect(w.money).toBe(para + tutar);
    expect(w.paraIzleri).toEqual([{ i: 40, j: 29, tutar }]); // Not 145: haritada uçar
    expect(metinler(w).some((t) => t.endsWith(KOMSU_METIN.bagis))).toBe(true);
    expect(w.coverageMap('mutluluk')[w.idx(30, 29)]).toBeCloseTo(Math.min(1, m0 + KOMSU.sevincGuc), 3);
    run(w, 24 * 60); // bir oyun günü fazlasıyla geçer
    expect(w.sevincler.length).toBe(0);
    expect(w.coverageMap('mutluluk')[w.idx(30, 29)]).toBeCloseTo(m0, 3);
  });

  it('bağış şehirle büyür ama sınırı aşmaz (Not 145)', () => {
    const w = town('simulasyon');
    const kucuk = w.komsuSevinci(40, 29);
    const asil = w.budgetPerDay.bind(w);
    w.budgetPerDay = () => ({ ...asil(), vergi: 2000 });
    expect(w.komsuSevinci(40, 29)).toBe(2000 * KOMSU.bagisPay);
    expect(2000 * KOMSU.bagisPay).toBeGreaterThan(kucuk);
    w.budgetPerDay = () => ({ ...asil(), vergi: 1e6 });
    expect(w.komsuSevinci(40, 29)).toBe(KOMSU.bagisEnCok);
  });

  it('serbest modda para yok, yalnızca mutluluk', () => {
    const w = town();
    w.events.start(w.buildingAt(30, 29)!, 'alisveris');
    w.events.help(30, 29);
    run(w, 4);
    expect(metinler(w).some((t) => t.endsWith(KOMSU_METIN.sevinc))).toBe(true);
    expect(w.sevincler.length).toBe(1);
  });

  it('📍 listesi: yardım bekleyen komşu olayları ve ekip seçimi bekleyenler, az kalan önce', () => {
    const w = town();
    w.placeService(8, 31, 'polis');
    const a = w.events.start(w.buildingAt(30, 29)!, 'yeniKomsu');
    const b = w.events.start(w.buildingAt(34, 29)!, 'kedi', 12);
    const c = w.events.start(w.buildingAt(38, 29)!, 'yangin'); // itfaiye yok: çocuğun yapacağı bir şey yok
    const L = w.events.bekleyenler();
    expect(L).toEqual([b, a]);
    expect(L.includes(c)).toBe(false);
    w.events.help(30, 29);
    expect(w.events.bekleyenler()).toEqual([b]);
  });
});
