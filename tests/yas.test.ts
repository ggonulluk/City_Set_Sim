import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OLAYLAR, OLAY_TURLERI, YAS_SEYREK, type OlayTuru } from '../src/data/olaylar';
import { olayUygun } from '../src/sim/events';
import { YASLAR, YAS_BASLANGIC } from '../src/data/yas';
import { buildDemoCity } from '../src/sim/demo';
import { eskiYardim, loadYas, saveYas } from '../src/ui/ayarlar';

const KUCUK: OlayTuru[] = ['ordek', 'balon', 'ucurtma', 'limonata', 'kacanTop', 'kusYuvasi', 'cicekSula'];

describe('yaş aralığı (SORULAR 164)', () => {
  it('küçük olaylar 12+ kümesinde çıkmaz, öteki kümelerde liste aynıdır', () => {
    expect(OLAY_TURLERI.filter((t) => !olayUygun(t, 'buyuk')).sort()).toEqual([...KUCUK].sort());
    for (const y of ['kucuk', 'orta'] as const) expect(OLAY_TURLERI.filter((t) => olayUygun(t, y) && !OLAYLAR[t].yaslar?.includes('buyuk') && KUCUK.includes(t)).length).toBe(KUCUK.length);
    // Her yaşta torba dönecek kadar tür kalır
    for (const y of YASLAR) expect(OLAY_TURLERI.filter((t) => OLAYLAR[t].agirlik > 0 && olayUygun(t, y)).length).toBeGreaterThan(12);
  });

  it('hayvan olayları 12+ kümesinde seyrek ama çıkar; öteki yaşta ve kapalıyken değişmez (SORULAR 260)', () => {
    const HAYVAN: OlayTuru[] = ['kedi', 'yavru', 'kayipKopek'];
    const pay = (yas: 'orta' | 'buyuk') => {
      const w = buildDemoCity(), e = w.events; let say = 0, tum = 0;
      e.yas = yas; w.tick = 750;
      for (let k = 0; k < 600; k++) {
        e.list.length = 0;
        (e as unknown as { spawn(sn: number): void }).spawn(1e9);
        for (const o of e.list) if (o.tur !== 'hasar') { tum++; if (HAYVAN.includes(o.tur)) say++; }
      }
      return say / tum;
    };
    const seyrek = pay('buyuk'), cocuk = pay('orta');
    YAS_SEYREK.acik = false;
    const eski = pay('buyuk'), cocukEski = pay('orta');
    YAS_SEYREK.acik = true;
    expect(seyrek).toBeGreaterThan(0.01);
    expect(seyrek / eski).toBeGreaterThan(0.35); expect(seyrek / eski).toBeLessThan(0.7);
    expect(cocuk).toBe(cocukEski);
  });

  it('şehirde yeni olaylar seçilen yaşa göre çıkar', () => {
    const cikan = (yas: 'kucuk' | 'buyuk') => {
      const w = buildDemoCity(), e = w.events, c = new Set<OlayTuru>();
      e.yas = yas;
      for (let k = 0; k < 400; k++) {
        e.list.length = 0;
        (e as unknown as { spawn(sn: number): void }).spawn(1e9);
        for (const o of e.list) c.add(o.tur);
      }
      return c;
    };
    const k = cikan('kucuk'), b = cikan('buyuk');
    expect(KUCUK.filter((t) => k.has(t)).length).toBeGreaterThan(2);
    expect(KUCUK.filter((t) => b.has(t))).toEqual([]);
    expect(b.size).toBeGreaterThan(8);
  }, 20000);

  describe('ayar', () => {
    beforeEach(() => {
      const m = new Map<string, string>();
      vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('eski kayıt: yaş yardıma yalnızca başlangıç değeri verir; oyuncunun eski seçimi üstündür', () => {
      expect(loadYas()).toBeNull();
      expect(eskiYardim()).toBe('arcade');
      for (const y of YASLAR) { saveYas(y); expect(eskiYardim()).toBe(YAS_BASLANGIC[y].yardim); }
      localStorage.setItem('minik-sehir:yardim', 'arcade');
      expect(loadYas()).toBe('buyuk');
      expect(eskiYardim()).toBe('arcade');
    });
  });
});
