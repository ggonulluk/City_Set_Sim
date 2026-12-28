import { afterEach, describe, expect, it } from 'vitest';
import { MARS_TUR, altSes, marsAdimi, notaBoyu } from '../src/audio/bando';
import { BANDO, BANDO_DIZI, BANDO_METIN, MARS } from '../src/data/bando';
import { KANALLAR, KANAL_BILGI, VARSAYILAN_SES } from '../src/data/ses';
import { TAKVIM, takvimAt } from '../src/data/takvim';
import { AYLAR, GUN } from '../src/data/zaman';
import { BandoView } from '../src/render/bandoView';
import { bandoCalar, bandoGucu, bandoMeydani, bandoPay, bandoYeri, izleyiciSayisi, izleyiciler } from '../src/sim/bando';
import { buildDemoCity } from '../src/sim/demo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';

type Kare = [number, number];
const git = (w: World, ay: (typeof AYLAR)[number], saat: number) => { w.tick = Math.round((AYLAR.indexOf(ay) * 24 + saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const sehir = (meydan = true) => {
  const w = new World(1, 40, { flat: true });
  w.placeRoads(Array.from({ length: 40 }, (_, k) => [k, 20] as Kare));
  if (meydan) { w.placeDecor(Array.from({ length: 9 }, (_, k) => [10 + (k % 3), 17 + Math.floor(k / 3)] as Kare), 'meydan'); w.placeDecor([[11, 18]], 'cesme'); }
  return w;
};
const haberler = (w: World, n: number) => { const h: string[] = []; for (let k = 0; k < n * TICKS_PER_HOUR; k++) { w.step(); h.push(...w.events.news.splice(0).map((x) => x.text)); } return h; };
afterEach(() => { BANDO.acik = true; });

describe('belediye bandosu (SORULAR 252, 5. adım)', () => {
  it('19 Mayıs ve 30 Ağustos eklendi; bando dört milli bayramda, 10 Kasım ve yılbaşında yok', () => {
    expect(TAKVIM.filter((o) => o.bando).map((o) => o.kisa).sort()).toEqual(['19 Mayıs', '23 Nisan', '29 Ekim', '30 Ağustos']);
    const may = AYLAR.indexOf('Mayıs'), agu = AYLAR.indexOf('Ağustos');
    expect([takvimAt(may, 12, 1938), takvimAt(may, 12, 1939)?.id, takvimAt(agu, 12, 1925), takvimAt(agu, 12, 1926)?.id]).toEqual([null, 'genclik', null, 'zafer']);
    // Bayramın adı 1981'de değişti
    const o = TAKVIM.find((x) => x.id === 'genclik')!, w = sehir(false);
    git(w, 'Mayıs', 5);
    expect(haberler(w, 3)).toContain(o.haberBas);
    const e = new World(1, 24, { flat: true }); e.cag = '1950';
    git(e, 'Mayıs', 5);
    expect(e.year).toBeLessThan(1981);
    expect(haberler(e, 3)).toContain(o.eskiAd!.haberBas);
  });

  it('çalma saatleri; meydan yoksa ya da kapalıysa bando yok, bayram sürer', () => {
    expect([9.9, 10, 11.9, 12, 14, 16].map(bandoCalar)).toEqual([false, true, true, false, true, false]);
    const w = sehir(), bos = sehir(false);
    for (const x of [w, bos]) git(x, 'Ekim', 11);
    expect([!!bandoMeydani(w), bandoMeydani(bos), bos.takvimOlay?.id]).toEqual([true, null, 'cumhuriyet']);
    git(w, 'Kasım', 11); expect(bandoMeydani(w)).toBeNull();
    git(w, 'Haziran', 11); expect(bandoMeydani(w)).toBeNull();
    git(w, 'Ekim', 11); BANDO.acik = false;
    expect(bandoMeydani(w)).toBeNull();
    expect(w.takvimOlay?.id).toBe('cumhuriyet');
  });

  it('günde bir haber; kayıttan konser ortasında açılınca yinelenmez', () => {
    const w = sehir(); git(w, 'Ağustos', 8);
    expect(haberler(w, 9).filter((x) => x === BANDO_METIN.haber)).toHaveLength(1);
    git(w, 'Ağustos', 10.5);
    expect(haberler(World.fromSave(w.toSave()), 7)).not.toContain(BANDO_METIN.haber);
    const b = sehir(false); git(b, 'Ağustos', 8);
    expect(haberler(b, 9)).not.toContain(BANDO_METIN.haber);
  });

  it('diziliş: on kişi taşın üstünde, birbirinden ve süslerden ayrı; izleyiciler bandoya girmez', () => {
    expect(BANDO_DIZI.map(([c]) => c).sort().join()).toBe('boru,boru,boru,davul,davul,sef,trampet,trampet,trampet,zil');
    for (const w of [sehir(), buildDemoCity()]) {
      git(w, 'Nisan', 11);
      const m = bandoMeydani(w)!, y = bandoYeri(w, m), l = izleyiciler(w, m, y);
      for (const [n, a] of y.kisi.entries()) {
        const i = Math.floor(a.x), j = Math.floor(a.z);
        expect(w.groundAt(i, j)).toBe('meydan');
        if (w.decorAt(i, j)) expect(Math.hypot(a.x - i - 0.5, a.z - j - 0.5)).toBeGreaterThan(0.22);
        y.kisi.forEach((b, k) => { if (k !== n) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.12); });
        for (const q of l) expect(Math.hypot(a.x - q.x, a.z - q.z)).toBeGreaterThan(0.24);
      }
      expect(l.length).toBeGreaterThanOrEqual(8);
      expect(l.length).toBeLessThanOrEqual(BANDO.izleyici);
    }
  });

  it('deneme meydanında bando ağaçların ve çeşmenin arkasında kalmaz', () => {
    const w = buildDemoCity(); git(w, 'Nisan', 11);
    const y = bandoYeri(w, bandoMeydani(w)!);
    const ortulu = y.kisi.filter((k) => [0.3, 0.6, 0.9].some((t) => {
      const i = Math.floor(k.x + t), j = Math.floor(k.z + t);
      return ['susAgaci', 'cesme'].includes(w.decorAt(i, j) ?? '') && Math.hypot(k.x + t - i - 0.5, k.z + t - j - 0.5) < 0.42;
    }));
    expect(ortulu.length).toBeLessThanOrEqual(3);
  });

  it('görünüm: birer birer gelir, konserde izleyici çoğalır, başka gün çizilmez; dünya değişmez', () => {
    expect([bandoPay(9), bandoPay(12), bandoPay(17), izleyiciSayisi(9), izleyiciSayisi(11)]).toEqual([0, 1, 0, 0, BANDO.izleyici]);
    expect(izleyiciSayisi(13)).toBeLessThan(izleyiciSayisi(11));
    const w = sehir(), v = new BandoView(w); git(w, 'Nisan', 11);
    const once = JSON.stringify(w.toSave()), yaya = w.traffic.walkers.length;
    v.update(0.1, 10, null);
    expect(v.sayi.bando).toBe(10);
    expect(v.sayi.izleyici).toBeGreaterThan(7);
    expect([JSON.stringify(w.toSave()), w.traffic.walkers.length]).toEqual([once, yaya]);
    git(w, 'Haziran', 11); v.update(0.1, 10, null);
    expect(v.group.children.some((x) => x.visible)).toBe(false);
  });

  it('ses: uzakta duyulmaz, yaklaşınca artar; kendi kanalı var', () => {
    expect([bandoGucu(BANDO.uzak, 1), bandoGucu(0, 1)]).toEqual([0, 1]);
    expect(bandoGucu(2, 0.2)).toBeLessThan(bandoGucu(2, 0.9));
    expect(bandoGucu(9, 0.8)).toBeLessThan(bandoGucu(5, 0.8));
    expect(KANALLAR).toContain('bando');
    for (const k of KANALLAR) expect([!!KANAL_BILGI[k], VARSAYILAN_SES.kanal[k].acik]).toEqual([true, true]);
  });

  it('marş: ölçüler tam, uzunluklar dizeyi doldurur, ikinci ses hep altta ve akorun içinde', () => {
    expect([MARS.ezgi.length, MARS_TUR]).toEqual([MARS.akor.length * 4, MARS.ezgi.length + MARS.davulOlcu * 4]);
    expect(MARS.ezgi.reduce((t, _, k) => t + notaBoyu(k), 0) + MARS.ezgi.filter((n) => n < 0).length).toBe(MARS.ezgi.length);
    MARS.ezgi.forEach((n, k) => { if (n > 0) { expect(n - altSes(k)).toBeGreaterThanOrEqual(3); expect(n - altSes(k)).toBeLessThanOrEqual(8); } });
    // Her adımın zamanlaması ileri doğru ve sesler kapanıyor (sahte ses bağlamı)
    const bas: number[] = [], son: number[] = [];
    const par = () => ({ value: 0, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} });
    const dugum = () => { const d: Record<string, unknown> = { connect: (x: unknown) => x, start: (t: number) => bas.push(t), stop: (t: number) => son.push(t) }; for (const k of ['gain', 'frequency', 'Q']) d[k] = par(); return d; };
    const c = { createOscillator: dugum, createGain: dugum, createBiquadFilter: dugum, createBufferSource: dugum };
    for (let n = 0; n < MARS_TUR; n++) marsAdimi(c as never, {} as never, {} as never, n, 5 + n * MARS.adim);
    expect(son).toHaveLength(bas.length);
    expect(Math.min(...bas)).toBe(5);
    expect(bas.every((t, k) => son[k] > t)).toBe(true);
  });
});
