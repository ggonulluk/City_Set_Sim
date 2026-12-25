import { describe, expect, it } from 'vitest';
import { YONET } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import type { Yas } from '../src/data/yas';
import { buildDemoCity } from '../src/sim/demo';
import { SehirYonetim } from '../src/sim/yonetim';
import { TICKS_PER_SECOND as TPS } from '../src/sim/world';

const kur = (yas: Yas = 'orta', seed = 3) => {
  const w = buildDemoCity();
  for (const e of [...w.events.list]) w.events.cikar(e);
  w.events.yas = yas; w.events.sakin = 0; w.events.news.length = 0;
  const y = w.yonetim = new SehirYonetim(w, seed, true);
  const adim = (sn: number) => { for (let k = 0; k < sn * TPS; k++) w.step(); };
  for (let k = 0; k < 200 && !y.cagri; k++) adim(1);
  expect(y.cagri).toBeTruthy();
  return { w, y, c: y.cagri!, adim };
};
/** Kart açık, üç yıldızlık seçimlerle gönder. */
const gonder = ({ y, c }: ReturnType<typeof kur>) => {
  expect(y.ac()).toBe(true);
  expect(y.ekipSec(c.hizmet)).toBe(true);
  y.sayiSec(c.siddet); c.rota = c.enHizli;
  expect(y.gonder()).toBe(true);
};

describe('Ekipleri ben yöneteyim (Görev Merkezi 4. adım)', () => {
  it('ilk çağrı kısa sürede gelir, haberi verilir, simgesi 🚨; ekip hemen gitmez, süre işlemez', () => {
    const { w, y, c, adim } = kur();
    expect(YONET.turler).toContain(c.olay.tur);
    expect(w.events.news.some((n) => n.text.includes('sen yönet'))).toBe(true);
    expect(w.events.status(c.olay)).toBe('🚨');
    expect(w.events.bekleyenler()[0]).toBe(c.olay);
    expect(w.events.waitingAt(c.olay.i, c.olay.j)).toBeNull();
    adim(20);
    expect(y.cagri).toBe(c); expect(c.gecen).toBe(0);
    expect(w.traffic.cars.some((x) => x.task === c.olay.id)).toBe(false);
  });

  it('yönetilemeyen ekip olayının yerine de çağrı gelir; komşu olayı ve kayıp kedi kendi kalır', () => {
    const w = buildDemoCity(); w.events.yas = 'orta'; w.events.sakin = 0;
    const y = w.yonetim = new SehirYonetim(w, 3), b = [...w.buildings.values()][0]!;
    y.kalan = 0;
    const komsu = (Object.keys(OLAYLAR) as (keyof typeof OLAYLAR)[]).find((t) => OLAYLAR[t].komsu)!;
    expect(y.al('kedi', b)).toBe(false); expect(y.al(komsu, b)).toBe(false); expect(y.cagri).toBeNull();
    expect(y.al('ordek', b)).toBe(true); expect(YONET.turler).toContain(y.cagri!.olay.tur);
  });

  it('bakılmayan çağrıda ekip kendisi gider ve iş biter', () => {
    const { w, y, c, adim } = kur(), once = w.events.cozulen;
    adim(YONET.sabir + 3);
    expect(y.cagri).toBeNull(); expect(c.olay.yonet).toBeUndefined();
    expect(c.olay.durum).toBe('yolda');
    for (let k = 0; k < 120 && w.events.list.includes(c.olay); k++) adim(1);
    expect(w.events.list).not.toContain(c.olay);
    expect(w.events.cozulen).toBeGreaterThan(once);
  });

  it('kart açıkken çağrı bekler, süre işler', () => {
    const { y, c, adim } = kur();
    y.ac(); adim(YONET.sabir * 2);
    expect(y.cagri).toBe(c); expect(c.gecen).toBeGreaterThan(YONET.sabir);
  });

  it('gönderilen ekip işi bitirir; üç yıldız mahalleyi sevindirir, sonra uzun ara var', () => {
    const g = kur(), { w, y, c, adim } = g, once = w.events.cozulen, sevinc = w.sevincler.length;
    gonder(g);
    for (let k = 0; k < 200 && c.evre !== 'bitti'; k++) adim(1);
    expect(c.sonuc!.yildiz).toBe(3);
    expect(w.events.cozulen).toBeGreaterThan(once); expect(w.sevincler.length).toBe(sevinc + 1);
    expect(w.events.news.some((n) => n.text === OLAYLAR[c.olay.tur].cozuldu && n.i === c.olay.i && n.j === c.olay.j)).toBe(false); // sonuç kartta
    adim(30);
    expect(y.cagri).toBe(c); // sonuç okunana kadar durur
    y.devam();
    expect(y.cagri).toBeNull(); expect(y.kalan).toBeGreaterThanOrEqual(YONET.ara[0]);
    adim(20);
    expect(y.sahneler).toHaveLength(0);
  });

  it('kart kapatılırsa iş sürer, bitince haber verir', () => {
    const g = kur(), { w, y, c, adim } = g;
    gonder(g); y.acik = false;
    for (let k = 0; k < 200 && y.cagri; k++) adim(1);
    expect(c.sonuc).toBeTruthy(); expect(w.events.list).not.toContain(c.olay);
    expect(w.events.news.some((n) => n.i === c.olay.i && n.j === c.olay.j && n.text === OLAYLAR[c.olay.tur].cozuldu)).toBe(true);
  });

  it('⏩ sabrı kısaltmaz; meşgulken ve sakin açılışta çağrı gelmez', () => {
    const { w, y, c, adim } = kur();
    w.hiz = 3; adim(YONET.sabir * 2);
    expect(y.cagri).toBe(c);
    adim(YONET.sabir * 1.2);
    expect(y.cagri).toBeNull();
    y.kalan = 0; y.mesgul = true; adim(120);
    expect(y.cagri).toBeNull();
    const v = buildDemoCity(); v.events.sakin = 60; const s = v.yonetim = new SehirYonetim(v, 3, true);
    for (let k = 0; k < 50 * TPS; k++) v.step();
    expect(s.cagri).toBeNull();
  });

  it('bina ya da yol yıkılırsa ve seçenek kapanırsa çağrı askıda kalmaz', () => {
    for (const ne of ['bina', 'yol', 'yolda', 'kapat', 'kapatYolda'] as const) {
      const g = kur(), { w, y, c, adim } = g, N = w.size;
      if (ne === 'yolda' || ne === 'kapatYolda') gonder(g);
      if (ne === 'bina') w.bulldoze([[c.olay.i, c.olay.j]]);
      else if (ne === 'yol' || ne === 'yolda') w.bulldoze([[c.son % N, Math.floor(c.son / N)]]);
      else { y.kapat(); w.yonetim = null; }
      adim(90);
      expect(y.cagri, ne).toBeNull();
      expect(w.events.list.some((e) => e.yonet), ne).toBe(false);
      if (ne !== 'yol' && ne !== 'kapat') expect(w.events.list, ne).not.toContain(c.olay);
    }
  });

  it('beklerken yol değişirse açılışta yollar yeniden bulunur', () => {
    const { w, y, c } = kur(), N = w.size, orta = c.enHizli[Math.floor(c.enHizli.length / 2)];
    w.bulldoze([[orta % N, Math.floor(orta / N)]]);
    if (y.ac()) { expect(c.enHizli).not.toContain(orta); expect(y.gecerli(c.enHizli)).toBe(true); expect(c.rota).toEqual([c.bas]); } else expect(c.olay.yonet).toBeUndefined();
  });

  it.each(['kucuk', 'orta', 'buyuk'] as Yas[])('%s: olağan olayların bir bölümü çağrı olur, ötekiler sürer; seçenek yokken hiç yok', (yas) => {
    const say = (acik: boolean) => {
      const w = buildDemoCity(); w.events.yas = yas; w.events.sakin = 0;
      const y = acik ? (w.yonetim = new SehirYonetim(w, 5)) : null;
      const cagri = new Set<number>(), hepsi = new Set<number>();
      for (let k = 0; k < 24 * 60 * TPS; k++) { w.step(); if (k % 10) continue; for (const e of w.events.list) { if (!OLAYLAR[e.tur].komsu) hepsi.add(e.id); if (e.yonet) cagri.add(e.id); } }
      return { cagri: cagri.size, hepsi: hepsi.size, y };
    };
    const a = say(true), b = say(false);
    expect(b.cagri).toBe(0);
    expect(a.cagri).toBeGreaterThanOrEqual(2); expect(a.cagri).toBeLessThanOrEqual(8);
  }, 120000);
});
