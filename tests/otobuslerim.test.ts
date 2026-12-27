import { afterEach, describe, expect, it } from 'vitest';
import { DURAK_KART_METIN } from '../src/data/durakTalep';
import { OTOBUSLERIM, OTOBUSLERIM_KART, OTOBUSLERIM_METIN } from '../src/data/otobuslerim';
import { karsilanan, onerilen, otobusBilgi } from '../src/sim/otobuslerim';
import { GeriAl } from '../src/sim/undo';
import { World, Zone } from '../src/sim/world';
import { durakCumle, durakHtml } from '../src/ui/durakKart';
import { otobusHtml } from '../src/ui/otobusKart';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
afterEach(() => { OTOBUSLERIM.acik = true; });

/** Yol boyunca 6 durak: ev, dükkân, ev, dükkân... Tek otobüs yetmez. */
function sehir() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(4, 30, 56), 2);
  for (let k = 0; k < 6; k++) {
    const x = 8 + k * 8, z = k % 2 ? Zone.Commercial : Zone.Residential;
    for (const j of [29, 31]) { w.zoneTiles(row(x - 2, j, 5), z); for (let a = -2; a <= 2; a++) w.placeBuilding(x + a, j, 3); }
  }
  w.placeService(4, 32, 'belediye');
  for (let k = 0; k < 6; k++) w.placeOtobus(8 + k * 8, 30);
  return w;
}
const kos = (w: World, tik: number) => { for (let n = 0; n < tik; n++) w.step(); };

describe('🚌 Otobüslerim (SORULAR 233)', () => {
  it('karşılanan istek otobüsle artar, uzun turda azalır; istek yoksa tam', () => {
    const t = [{ istek: 300, durak: 5, sure: 180 }], k = [1, 2, 3, 4, 5, 6].map((n) => karsilanan(t, n, 255));
    for (let n = 1; n < 6; n++) expect(k[n]).toBeGreaterThan(k[n - 1]);
    expect(k[0]).toBeGreaterThan(0.25); expect(k[0]).toBeLessThan(0.45);
    expect(k[5]).toBeGreaterThan(0.95);
    expect(karsilanan([{ ...t[0], sure: 360 }], 2, 255)).toBeLessThan(k[1]);
    expect(karsilanan([{ istek: 0, durak: 5, sure: 180 }], 1, 255)).toBe(1);
    expect(onerilen(t, 6, 255)).toBeGreaterThan(onerilen([{ ...t[0], istek: 30 }], 6, 255));
    expect(onerilen([{ ...t[0], istek: 9000 }], 6, 255)).toBe(6);
  });

  it('kendiliğinden: sayı, pay ve bütçe eskisi gibi; anahtar kapalıyken seçilmiş sayı işlemez', () => {
    const w = sehir(), t = w.traffic; w.mode = 'simulasyon'; kos(w, 900);
    expect(t.otobusSecilen).toBeNull();
    const pay = t.durakPayi, yolda = t.otobusYolda;
    expect(yolda).toBe(6);
    expect(w.budgetPerDay().otobus).toBe(0);
    expect(w.toSave()).not.toHaveProperty('otobusSayi');
    OTOBUSLERIM.acik = false;
    const e = sehir(); e.mode = 'simulasyon'; e.otobusSayi = 1; kos(e, 900);
    expect([e.traffic.durakPayi, e.traffic.otobusYolda, e.budgetPerDay().otobus]).toEqual([pay, yolda, 0]);
    expect(e.traffic.cars.map((c) => c.id)).toEqual(t.cars.map((c) => c.id)); // aynı şehir, birebir
  });

  it('az otobüs payı düşürür, kendiliğinden sayıya çıkınca bugünkü pay döner; sayı yolda tutar', () => {
    const w = sehir(), t = w.traffic; kos(w, 600);
    const tam = t.durakPayi;
    w.otobusYonet(true);
    expect(w.otobusSayi).toBe(6); // bugünkü sayıyla başlar
    kos(w, 2);
    expect(t.durakPayi).toBeCloseTo(tam);
    for (let n = 0; n < 5; n++) expect(w.otobusAyarla(-1)).toBe(true);
    expect(w.otobusAyarla(-1)).toBe(false);
    kos(w, 900);
    expect(t.otobusYolda).toBe(1);
    expect(t.durakPayi).toBeLessThan(tam * 0.85);
    expect(t.durakPayi).toBeGreaterThan(0);
    const az = otobusBilgi(w);
    expect(az.hal).toBe('az');
    expect(az.araba).toBeLessThan(t.otobusAraba(6));
    w.otobusYonet(false); kos(w, 2);
    expect(t.durakPayi).toBeCloseTo(tam);
  });

  it('gerçekten taşınan yolcu da otobüsle artar', () => {
    const binen = (n: number) => { const w = sehir(); w.otobusSayi = n; kos(w, 2300); return w.otobusDuraklari().reduce((s, d) => s + w.traffic.durakTalep.bilgi(d).binen, 0); };
    expect(binen(3)).toBeGreaterThan(binen(1) * 1.15);
  });

  it('bütçe: ilk 2 otobüs bedava, sonrası 40; serbest oyunda gider yok; aylık rapora yazılır', () => {
    const w = sehir(); w.mode = 'simulasyon'; kos(w, 300);
    const once = w.budgetPerDay().gider;
    w.otobusYonet(true);
    expect(w.budgetPerDay().otobus).toBe(160);
    expect(w.budgetPerDay().gider - once).toBeCloseTo(160);
    kos(w, 300);
    expect(w.butce.acik.k.otobus).toBeCloseTo(160 * 2 / 24);
    for (let n = 0; n < 4; n++) w.otobusAyarla(-1);
    expect(w.budgetPerDay().otobus).toBe(0);
    w.mode = 'serbest';
    expect(otobusBilgi(w).gider).toBeNull();
  });

  it('kayıtta kalır; geri al otobüs sayısını değiştirmez; belediye yıkılınca sınır düşer', () => {
    const w = sehir(); kos(w, 10); w.otobusYonet(true); w.otobusAyarla(-1);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).otobusSayi).toBe(5);
    const g = new GeriAl(); g.before(w); w.placeRoads(row(4, 40, 3), 1); g.commit(w);
    w.otobusAyarla(-1);
    expect(g.undo(w)!.otobusSayi).toBe(4);
    w.bulldoze([[4, 32]]); kos(w, 2);
    expect(otobusBilgi(w).hal).toBe('yok');
    expect(w.budgetPerDay().otobus).toBe(0);
  });

  it('kartlar: durak kartı otobüs eklenebiliyorsa yolu söyler; Otobüslerim düğmeleri ve gider', () => {
    const d = { ikon: '🚏', ad: 'Otobüs durağı', arac: '🚌', bekleyen: 30, binen: 9, evler: 90, hal: 'kalabalik' as const };
    expect(durakCumle({ ...d, otobus: { ekle: true } })).toBe(OTOBUSLERIM_METIN.durak);
    expect(durakCumle({ ...d, otobus: { ekle: false } })).toBe(DURAK_KART_METIN.kalabalik);
    expect(durakHtml(d)).not.toContain('data-otobus'); // tren, vapur ya da anahtar kapalı
    expect(durakHtml({ ...d, otobus: { ekle: true } })).toContain('data-otobus');
    const b = { ben: false, n: 4, enCok: 6, oneri: 5, belediye: 1, karsilanan: 0.8, araba: 18, gider: 80, kalabalik: 7, hal: 'kendi' as const };
    expect(otobusHtml(b).match(/ disabled/g)).toHaveLength(2);
    const h = otobusHtml({ ...b, ben: true, hal: 'az' });
    expect(h).not.toContain(' disabled');
    for (const x of ['%80', '−80', OTOBUSLERIM_METIN.hal.az, OTOBUSLERIM_KART.goster]) expect(h).toContain(x);
    expect(otobusHtml({ ...b, ben: true, n: 6 }).match(/ disabled/g)).toHaveLength(1);
    expect(otobusHtml({ ...b, gider: null, kalabalik: -1 })).not.toMatch(/🪙|data-git/);
    expect(otobusHtml({ ...b, hal: 'yok' })).not.toContain('data-oto');
  });
});
