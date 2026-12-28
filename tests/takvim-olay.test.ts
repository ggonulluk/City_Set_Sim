import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { ARMAGAN, TAKVIM, fisekAt, takvimAt, takvimSaati } from '../src/data/takvim';
import { AYLAR, GUN } from '../src/data/zaman';
import { ayYildizMi } from '../src/render/takvimView';

const ARALIK = AYLAR.indexOf('Aralık'), OCAK = AYLAR.indexOf('Ocak'), NISAN = AYLAR.indexOf('Nisan');
/** Dünyayı (ay, saat) anına götür: tik doğrudan ayarlanır (şehir Mart 07:00'de başlar). */
const git = (w: World, ay: number, saat: number) => { w.tick = Math.round(((ay * 24 + saat) - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const saatler = (w: World, n: number) => { const haber: string[] = []; for (let k = 0; k < n * TICKS_PER_HOUR; k++) { w.step(); haber.push(...w.events.news.splice(0).map((h) => h.text)); } return haber; };

describe('takvim olayları (Yaşayan şehir A)', () => {
  it('olaylar oyun takviminde: yılbaşı Aralık akşamından Ocak gecesine, 23 Nisan gündüz', () => {
    expect(takvimAt(ARALIK, 17, 2025)).toBeNull();
    expect(takvimAt(ARALIK, 19, 2025)?.id).toBe('yilbasi');
    expect(takvimAt(OCAK, 1, 2026)?.id).toBe('yilbasi');
    expect(takvimAt(OCAK, 3, 2026)).toBeNull();
    expect(takvimAt(NISAN, 12, 2025)?.id).toBe('cocukBayrami');
    expect(takvimAt(NISAN, 22, 2025)).toBeNull();
    // Çocuk Bayramı 1929'dan beri
    expect(takvimAt(NISAN, 12, 1910)).toBeNull();
    expect(takvimAt(NISAN, 12, 1930)?.id).toBe('cocukBayrami');
    // Havai fişek yalnızca gece yarısından sonra
    expect(fisekAt(ARALIK, 23, 2025)).toBe(false);
    expect(fisekAt(OCAK, 0.5, 2026)).toBe(true);
    expect(fisekAt(OCAK, 1.8, 2026)).toBe(false);
  });

  it('okunan metinler sayısız değişken içermez (kayda uygun)', () => {
    for (const o of TAKVIM) for (const m of [o.haberBas, o.eskiAd?.haberBas, o.haberBit, ...(o.anlar ?? []).map((a) => a.metin)]) {
      if (!m) continue;
      expect(m.replace(/23 Nisan|19 Mayıs|30 Ağustos|29 Ekim|10 Kasım/, '')).not.toMatch(/\d/);
    }
  });

  it('yılbaşı: süs haberi, geri sayım ve mutlu yıllar; yıl değişir', () => {
    const w = new World(1, 24, { flat: true });
    git(w, ARALIK, 16);
    const h = saatler(w, 10); // Aralık 16:00 → Ocak 02:00
    expect(h).toContain(TAKVIM[0].haberBas);
    expect(h.some((x) => x.startsWith('⏳'))).toBe(true);
    expect(h.some((x) => x.startsWith('🎆 Mutlu yıllar'))).toBe(true);
    expect(w.year).toBe(2026);
    expect(w.takvimOlay?.id).toBe('yilbasi');
  });

  it('yüklenince olayın ortasındaysa başlangıç haberi yinelenmez', () => {
    const w = new World(1, 24, { flat: true });
    git(w, NISAN, 10);
    const h = saatler(w, 3);
    expect(h.some((x) => x.includes('23 Nisan'))).toBe(false);
    expect(w.takvimOlay?.id).toBe('cocukBayrami');
  });

  it('23 Nisan: bütçeli modda ilk park bedava, ikincisi ücretli; bayram bitince haber', () => {
    const w = new World(1, 24, { flat: true });
    w.terrain.trees = [];
    w.mode = 'simulasyon';
    w.money = 5000;
    w.placeRoads(Array.from({ length: 20 }, (_, k) => [2 + k, 10] as [number, number]), 1);
    git(w, NISAN, 5); // ilk saatlik tik durumu öğrenir, 07:00'de bayram başlar
    const h = saatler(w, 3);
    expect(h.some((x) => x.includes('23 Nisan') && x.includes(ARMAGAN.haber))).toBe(true);
    expect(w.armaganVar('park')).toBe(true);
    expect(w.armaganVar('okul')).toBe(false);
    const once = w.money;
    expect(w.placeService(4, 11, 'park')).toBe(true);
    expect(w.money).toBe(once);
    expect(w.events.news.some((x) => x.text === ARMAGAN.kullanildi)).toBe(true);
    expect(w.armaganVar('park')).toBe(false);
    expect(w.placeService(6, 11, 'park')).toBe(true);
    expect(w.money).toBeLessThan(once);
    git(w, NISAN, 20);
    expect(saatler(w, 2)).toContain(TAKVIM[1].haberBit);
  });

  it('29 Ekim (SORULAR 198): 1925’ten beri, sabah haber, akşam havai fişek, armağan yok', () => {
    const EKIM = AYLAR.indexOf('Ekim'), o = TAKVIM.find((x) => x.id === 'cumhuriyet')!;
    expect([takvimAt(EKIM, 12, 1924), takvimAt(EKIM, 6, 2025), takvimAt(EKIM, 23, 2025)]).toEqual([null, null, null]);
    expect(takvimAt(EKIM, 12, 1925)).toBe(o);
    expect([19.9, 20, 21.9, 22].map((s) => fisekAt(EKIM, s, 2025))).toEqual([false, true, true, false]);
    const w = new World(1, 24, { flat: true });
    git(w, EKIM, 5);
    w.mode = 'simulasyon';
    const h = saatler(w, 19);
    for (const m of [o.haberBas, ...o.anlar!.map((a) => a.metin), o.haberBit!]) expect(h.filter((x) => x === m), m).toHaveLength(1);
    git(w, EKIM, 12);
    expect(w.armaganVar('park')).toBe(false);
  });

  it('bayrak: ay uçkurluk yanında, yıldız sağında ve ucu aya bakar', () => {
    expect([ayYildizMi(0.28, 0), ayYildizMi(0.55, 0), ayYildizMi(0.82, 0), ayYildizMi(1.2, 0), ayYildizMi(0.05, 0)]).toEqual([true, false, true, false, false]);
    expect([ayYildizMi(0.705, 0), ayYildizMi(0.935, 0)]).toEqual([true, false]);
  });

  it('serbest modda armağan yok', () => {
    const w = new World(1, 24, { flat: true });
    git(w, NISAN, 12);
    expect(w.armaganVar('park')).toBe(false);
    expect(takvimSaati(NISAN, 12)).toBe(36);
  });
});
