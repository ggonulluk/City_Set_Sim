import { describe, expect, it } from 'vitest';
import { CAGRILAR, MERKEZ } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import { buildDemoCity } from '../src/sim/demo';
import { GorevMerkezi } from '../src/sim/merkez';
import { TICKS_PER_SECOND as TPS } from '../src/sim/world';
import type { Yas } from '../src/data/yas';

const kur = (yas: Yas = 'orta', seed = 3) => {
  const w = buildDemoCity();
  w.events.yas = yas;
  const m = w.merkez = new GorevMerkezi(w, seed);
  expect(m.yeniCagri()).toBe(true);
  return { w, m, adim: (sn: number) => { for (let k = 0; k < sn * TPS; k++) w.step(); } };
};

/** Çağrıyı baştan sona oyna. */
function oyna(g: ReturnType<typeof kur>, sec: { yol: 'hizli' | 'ikinci'; fark?: number; bekle?: number }) {
  const { m, w } = g, c = m.cagri!;
  g.adim(sec.bekle ?? 0);
  expect(m.ekipSec(c.hizmet)).toBe(true);
  m.sayiSec(c.siddet + (sec.fark ?? 0));
  c.rota = sec.yol === 'hizli' ? c.enHizli : c.ikinci;
  expect(m.gonder()).toBe(true);
  for (let k = 0; k < TPS * 200 && c.evre !== 'bitti'; k++) w.step();
  return c.sonuc!;
}

describe('Görev Merkezi (SORULAR 160)', () => {
  it('her çağrı türünün üç büyüklüğü, ekibi ve şehirde merkezi var', () => {
    const w = buildDemoCity(), h = new Set([...w.buildings.values()].map((b) => b.service));
    for (const c of CAGRILAR) { expect(new Set(c.ihbar).size).toBe(3); expect(h.has(OLAYLAR[c.tur].hizmet)).toBe(true); expect(OLAYLAR[c.tur].komsu).toBeFalsy(); }
  });

  it('çağrı yerinde iki yol gerçekten başka ve farkı anlamlı', () => {
    const { w, m } = kur();
    for (let n = 0; n < 12; n++) {
      const c = m.cagri!, a = OLAYLAR[c.olay.tur].arac, t = w.traffic;
      expect(m.gecerli(c.enHizli) && m.gecerli(c.ikinci)).toBe(true);
      expect(t.idealSure(c.ikinci, a) / t.idealSure(c.enHizli, a)).toBeGreaterThanOrEqual(MERKEZ.enAzFark);
      expect(w.events.list).toEqual([c.olay]);
      const once = c.siddet;
      expect(m.yeniCagri()).toBe(true);
      expect(m.cagri!.siddet).not.toBe(once);
    }
  });

  it('çağrı kendiliğinden bitmez, ekip kendiliğinden gitmez, başka olay çıkmaz', () => {
    const g = kur();
    g.adim(200);
    expect(g.m.cagri!.evre).toBe('ekip');
    expect(g.w.events.list).toEqual([g.m.cagri!.olay]);
    expect(g.w.traffic.cars.some((c) => c.task !== undefined)).toBe(false);
  });

  it('doğru yol, tam ekip ve çabuk karar: üç yıldız', () => {
    const s = oyna(kur(), { yol: 'hizli', bekle: 10 });
    expect(s).toMatchObject({ yol: true, ekip: true, sure: true, yildiz: 3 });
  });

  it('geç karar yalnızca süre yıldızını götürür; görev yine biter', () => {
    const s = oyna(kur(), { yol: 'hizli', bekle: 90 });
    expect(s).toMatchObject({ yol: true, ekip: true, sure: false, yildiz: 2 });
  });

  it('yavaş yol, yanlış sayı ve geç karar: en az bir yıldız', () => {
    const g = kur();
    const s = oyna(g, { yol: 'ikinci', fark: g.m.cagri!.siddet === 3 ? -1 : 1, bekle: 90 });
    expect(s).toMatchObject({ yol: false, ekip: false, sure: false, yildiz: 1 });
  });

  it('süre baskısı: çabuk da olsa az ekip ve yavaş yol büyük işi geciktirir', () => {
    const g = kur(); while (g.m.cagri!.siddet !== 3) g.m.yeniCagri();
    expect(oyna(g, { yol: 'ikinci', fark: -2, bekle: 12 })).toMatchObject({ yol: false, ekip: false, sure: false, yildiz: 1 });
  });

  it('küçük yaşta da her tür çağrı bulunur', () => {
    const { m } = kur('kucuk'), t = new Set<string>();
    for (let n = 0; n < 15; n++) { t.add(m.cagri!.olay.tur); m.yeniCagri(); }
    expect(t.size).toBe(CAGRILAR.length);
  });

  it('az ekip işi uzatır, destek kısaltır, fazlası hızlandırmaz', () => {
    const buyuk = () => { const g = kur(); while (g.m.cagri!.siddet !== 3) g.m.yeniCagri(); return g; };
    const tam = oyna(buyuk(), { yol: 'hizli' }), az = oyna(buyuk(), { yol: 'hizli', fark: -2 });
    expect(az.sureSn).toBeGreaterThan(tam.sureSn + 20);
    const g = buyuk(), c = g.m.cagri!;
    g.m.ekipSec(c.hizmet); g.m.sayiSec(1); c.rota = c.enHizli; g.m.gonder();
    while (c.evre !== 'is') g.w.step();
    expect(g.m.destek() && g.m.destek()).toBe(true);
    expect(g.m.destek()).toBe(false); // gerekenden çoğu çağrılmaz
    while (!c.sonuc) g.w.step();
    expect(c.sonuc!.sureSn).toBeLessThan(az.sureSn);
    expect(c.sonuc!.ekip).toBe(false); // ilk karar yıldızı belirler
    const k = kur(); while (k.m.cagri!.siddet !== 1) k.m.yeniCagri();
    const f = kur(); while (f.m.cagri!.siddet !== 1) f.m.yeniCagri();
    expect(oyna(f, { yol: 'hizli', fark: 2 }).sureSn).toBeCloseTo(oyna(k, { yol: 'hizli' }).sureSn, 0);
  });

  it('yol kavşak kavşak çizilir: oyun tamamlamaz, sıradaki kavşaklar komşudur', () => {
    const { m } = kur();
    for (let n = 0; n < 8; n++) {
      const c = m.cagri!;
      m.ekipSec(c.hizmet); m.sayiSec(1);
      expect(c.rota).toEqual([c.bas]);
      expect(m.gonder()).toBe(false);
      let adim = 0;
      // En hızlı yolun kavşaklarına sırayla dokun: yol tam o olur
      while (!m.yolTamam && adim++ < 40) {
        const uz = c.secenek.find((p) => p.every((k) => c.enHizli.includes(k)))!;
        expect(uz).toBeTruthy();
        for (const p of c.secenek) expect(m.gecerli(p)).toBe(true);
        expect(m.nokta(uz[uz.length - 1])).toBe('ok');
        if (!m.yolTamam) expect(m.gonder()).toBe(false);
      }
      expect(c.rota).toEqual(c.enHizli);
      expect(c.secenek).toEqual([]);
      m.yeniCagri();
    }
  });

  it('geri, baştan, çizilmiş yola dokunma ve geçersiz yer', () => {
    const { w, m } = kur(), c = m.cagri!;
    m.ekipSec(c.hizmet);
    const son = (p: number[]) => p[p.length - 1], bir = son(c.secenek[0]);
    m.nokta(bir); const ilk = [...c.rota!];
    m.nokta(son(c.secenek[0]));
    expect(c.rota!.length).toBeGreaterThan(ilk.length);
    m.geri(); expect(c.rota).toEqual(ilk);
    m.nokta(son(c.secenek[0])); m.nokta(bir); expect(c.rota).toEqual(ilk); // çizilmiş yola dokunmak kısaltır
    m.bastan(); expect(c.rota).toEqual([c.bas]);
    const bos = w.roads.findIndex((r, k) => !r && !w.koyPatikasi(k));
    expect(m.nokta(bos)).toBe('yok');
    // Uzağa dokunuş: en kısa yoldan, kurallara uygun, ilmeksiz
    expect(m.nokta(c.son)).toBe('ok');
    expect(m.yolTamam && m.gecerli(c.rota!)).toBe(true);
    expect(new Set(c.rota).size).toBe(c.rota!.length);
  });

  it('küçük yaşta yol seçilmeden gönderilmez; yanlış ekip kabul edilmez', () => {
    const { m } = kur('kucuk'), c = m.cagri!;
    expect(m.ekipSec(c.hizmet === 'polis' ? 'itfaiye' : 'polis')).toBe(false);
    m.ekipSec(c.hizmet); m.sayiSec(2);
    expect(m.gonder()).toBe(false);
    m.yolSec(0);
    expect(m.gonder()).toBe(true);
  });

  it('kayda girmez: moddaki şehir kaydedilse de olaylar normal sürer', () => {
    const { w } = kur();
    expect(Object.keys(w.toSave())).not.toContain('merkez');
    expect(Object.keys(w.toSave())).not.toContain('cagri');
  });
});
