import { describe, expect, it } from 'vitest';
import { OLAYLAR, OLAY_TURLERI, type OlayTuru } from '../src/data/olaylar';
import { olayUygun } from '../src/sim/events';
import { World, Zone } from '../src/sim/world';

const YENI: OlayTuru[] = ['cuzdan', 'kesinti', 'hirsizlik', 'kaza', 'duman', 'mesaj'];
const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const run = (w: World, sn: number) => { for (let k = 0; k < sn * 10; k++) w.step(); };

function kasaba(ekip = true) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 10), Zone.Residential);
  w.zoneTiles(row(24, 29, 10), Zone.Commercial);
  w.zoneTiles(row(34, 29, 10), Zone.Industrial);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  if (ekip) { w.placeService(8, 31, 'itfaiye'); w.placeService(10, 31, 'belediye'); w.placeService(12, 31, 'polis'); }
  w.events.sakin = 1e9; // yalnızca testin başlattığı olaylar
  return w;
}

describe('9+ ve 12+ olayları (SORULAR 164)', () => {
  it('küçük yaşta hiçbiri çıkmaz; 9-11 ikisini, 12+ hepsini görür', () => {
    const gorur = (y: 'kucuk' | 'orta' | 'buyuk') => OLAY_TURLERI.filter((t) => YENI.includes(t) && olayUygun(t, y));
    expect(gorur('kucuk')).toEqual([]);
    expect(gorur('orta')).toEqual(['cuzdan', 'kesinti']);
    expect(gorur('buyuk')).toEqual(YENI);
  });

  it('kapalı dükkân ve fabrika vergi vermez, olay bitince yine verir', () => {
    const w = kasaba(false), once = w.budgetPerDay().isyeri;
    for (const [i, tur] of [[26, 'hirsizlik'], [36, 'duman']] as const) {
      const ev = w.events.start(w.buildingAt(i, 29)!, tur);
      expect(w.budgetPerDay().isyeri).toBeLessThan(once);
      expect(w.events.karanlik.length).toBe(1);
      ev.kalan = 0.5; run(w, 2);
      expect(w.events.list).not.toContain(ev);
      expect(w.events.kapali.size + w.events.karanlik.length).toBe(0);
    }
    expect(w.budgetPerDay().isyeri).toBeCloseTo(once);
  });

  it('ekipler hırsızlığı, dumanı ve kesintiyi çözer', () => {
    const w = kasaba();
    for (const [i, tur] of [[26, 'hirsizlik'], [36, 'duman'], [18, 'kesinti']] as const) {
      const ev = w.events.start(w.buildingAt(i, 29)!, tur);
      expect(ev.durum).toBe('yolda');
      for (let s = 0; s < 120 && w.events.list.includes(ev); s++) run(w, 1);
      expect(w.events.news.map((n) => n.text)).toContain(OLAYLAR[tur].cozuldu);
    }
  });

  it('kaza trafik olan düz yolda olur, o kare yavaşlar; yol yıkılırsa olay biter', () => {
    const w = kasaba(false), b = w.buildingAt(26, 29)!, k = w.idx(26, 30);
    w.traffic.load[k] = 0;
    expect(w.events.kazaYeri(b)).toBe(-1); // araç geçmiyorsa kaza olmaz
    w.traffic.load[k] = 1;
    expect(w.events.kazaYeri(b)).toBe(k);
    const hizli = w.traffic.costOf(k);
    const ev = w.events.start(b, 'kaza');
    expect(ev.yol).toBe(k);
    expect(w.kazalar!.has(k)).toBe(true);
    expect(w.traffic.costOf(k)).toBeGreaterThan(hizli * 2);
    w.bulldoze([[26, 30]]);
    run(w, 2);
    expect(w.events.list).not.toContain(ev);
    expect(w.kazalar!.size).toBe(0);
  });

  it('metinlerde sayı ve korkutucu söz yok', () => {
    for (const t of YENI) {
      const o = OLAYLAR[t], s = [o.basladi, o.yolda, o.cozuldu, o.yardimYok].join(' ');
      expect(s).not.toMatch(/\d|yaralı|öl|silah|kan |hırsızı/i);
    }
  });
});
