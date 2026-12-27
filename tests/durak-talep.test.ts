import { afterEach, describe, expect, it } from 'vitest';
import { DURAK_KART_METIN, DURAK_TALEP } from '../src/data/durakTalep';
import { OTOBUS } from '../src/data/otobus';
import { World, Zone } from '../src/sim/world';
import { durakHtml } from '../src/ui/durakKart';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
afterEach(() => { DURAK_TALEP.acik = true; });

/** Solda evler, sağda dükkânlar, ikisinde de otobüs durağı. */
function kasaba(evSeviye: 1 | 2 | 3 = 3, belediye = true) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(13, 29, 7), Zone.Residential); w.zoneTiles(row(35, 29, 7), Zone.Commercial);
  for (let k = 0; k < 7; k++) { w.placeBuilding(13 + k, 29, evSeviye); w.placeBuilding(35 + k, 29, 3); }
  if (belediye) w.placeService(27, 31, 'belediye');
  w.placeOtobus(16, 30); w.placeOtobus(38, 30);
  return { w, ev: w.idx(16, 30), is: w.idx(38, 30), T: w.traffic.durakTalep };
}
const kos = (w: World, saat: number) => { for (let n = 0; n < saat * 150; n++) w.step(); };

describe('gerçek durak talebi (SORULAR 233)', () => {
  it('istek yakındaki evlerden gelir: evlerin payı günde bir kez gider ve bir kez döner', () => {
    const { w, ev, is, T } = kasaba(); w.step();
    expect(T.bilgi(ev).evler).toBe(7 * 30);
    expect(T.gunluk(ev)).toBeCloseTo(7 * 30 * OTOBUS.pay);
    expect(T.gunluk(is)).toBeCloseTo(T.gunluk(ev)); // dönenler iş yanındaki duraktan biner
    const az = kasaba(1); az.w.step();
    expect(az.T.gunluk(az.ev)).toBeLessThan(T.gunluk(ev) / 5);
  });

  it('sabah evlerin, akşam iş yerlerinin durağı bekler; binenler günlük isteği geçmez', () => {
    const { w, ev, is, T } = kasaba(); // 07.00
    kos(w, 3);
    const sabah = T.bilgi(ev).binen + T.bekleyen(ev);
    expect(sabah).toBeGreaterThan(5);
    expect(T.bekleyen(is)).toBeLessThan(1);
    kos(w, 9);
    expect(T.bilgi(is).binen + T.bekleyen(is)).toBeGreaterThan(5);
    kos(w, 4.5);
    expect(T.bilgi(ev).binen).toBeLessThanOrEqual(Math.ceil(T.gunluk(ev)) + 2);
  });

  it('otobüs gelmezse sıra uzar ve durak kalabalık sayılır; gece boşalır', () => {
    const { w, ev, T } = kasaba();
    w.step();
    const git = w.traffic as unknown as { otobusCikar(): void }; git.otobusCikar = () => {};
    w.traffic.cars.length = 0;
    const n = DURAK_TALEP.sigan[0] * DURAK_TALEP.kalabalik; let enCok = 0, hal = '';
    for (let k = 0; k < 5 * 150; k++) { w.step(); const b = T.bilgi(ev); if (b.bekleyen > enCok) { enCok = b.bekleyen; hal = b.hal; } }
    expect(enCok).toBeGreaterThan(8);
    expect(hal).toBe(enCok >= n ? 'kalabalik' : 'sakin');
    w.tick = Math.round(16.2 * 150); kos(w, 0.5); // 23.12
    expect(T.bilgi(ev).hal).toBe('gece');
    expect(T.bekleyen(ev)).toBe(0);
  });

  it('sahnede en çok 8 kişi; kart görünenden az yazmaz; trafik payı değişmez', () => {
    const { w, ev, T } = kasaba(), pay = w.traffic.durakPayi;
    for (let k = 0; k < 1500; k++) {
      w.step();
      const g = w.traffic.yolcular.bekleyen(ev);
      expect(g).toBeLessThanOrEqual(DURAK_TALEP.figur);
      expect(T.bilgi(ev).bekleyen).toBeGreaterThanOrEqual(g);
    }
    const acik = w.traffic.durakPayi;
    DURAK_TALEP.acik = false;
    const e = kasaba(); kos(e.w, 10);
    expect(e.w.traffic.durakPayi).toBe(acik);
    expect(acik).toBeGreaterThanOrEqual(pay);
  });

  it('kapalıyken eski durum: hesap yok, en çok 4 kişi bekler', () => {
    DURAK_TALEP.acik = false;
    const { w, ev, T } = kasaba(); let enCok = 0;
    for (let k = 0; k < 1500; k++) { w.step(); enCok = Math.max(enCok, w.traffic.yolcular.bekleyen(ev)); }
    expect(T.bekleyen(ev)).toBe(0);
    expect(enCok).toBeGreaterThan(0);
    expect(enCok).toBeLessThanOrEqual(OTOBUS.bekleyenAzami);
  });

  it('yakınında ev ve iş olmayan durak: yolcu yok', () => {
    const { w, T } = kasaba();
    w.placeOtobus(46, 30); w.step();
    expect(T.bilgi(w.idx(46, 30)).hal).toBe('yolcuYok');
    expect(T.gunluk(w.idx(16, 30))).toBeGreaterThan(0);
  });

  it('kart: üç sayı ve durum cümlesi', () => {
    const h = durakHtml({ ikon: '🚏', ad: 'Otobüs durağı', arac: '🚌', bekleyen: 26, binen: 140, evler: 1254, hal: 'kalabalik' });
    for (const x of ['26 kişi', '140 kişi', '1.254 kişi', DURAK_KART_METIN.kalabalik, 'knot az']) expect(h).toContain(x);
  });
});
