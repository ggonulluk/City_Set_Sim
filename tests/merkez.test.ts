import { describe, expect, it } from 'vitest';
import { CAGRILAR, MERKEZ } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import { buildDemoCity } from '../src/sim/demo';
import { GorevMerkezi, karneOzet, type Sonuc } from '../src/sim/merkez';
import { buildMerkezSehir } from '../src/sim/merkezSehir';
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
    // tek işi bölüşen ekipler (yangın, sızıntı); her işe ayrı ekip: olay-yeri.test.ts
    const buyuk = () => { const g = kur(); while (g.m.cagri!.siddet !== 3 || g.m.cagri!.isler.length) g.m.yeniCagri(); return g; };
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

  it('yol kavşak kavşak çizilir: başlamadan gönderilmez, sıradaki kavşaklar komşudur', () => {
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
      }
      expect(c.rota).toEqual(c.enHizli);
      expect(c.secenek).toEqual([]);
      m.yeniCagri();
    }
  });

  it('yarım bırakılan yol: kalanı en kısa yoldan tamamlanır, seçilen kısım değişmez', () => {
    const { w, m } = kur(); let uzun = 0;
    for (let n = 0; n < 60; n++) {
      m.yeniCagri();
      const c = m.cagri!;
      m.ekipSec(c.hizmet);
      expect(m.eksik).toBe('sayi'); expect(m.gonder()).toBe(false);
      m.sayiSec(1);
      expect(m.eksik).toBe('yol'); expect(m.gonder()).toBe(false);
      for (let q = 0; q <= n % 3 && !m.yolTamam && c.secenek.length; q++) { const p = c.secenek[(n + q) % c.secenek.length]; m.nokta(p[p.length - 1]); }
      const yarim = [...c.rota!];
      expect(m.eksik).toBe(null);
      expect(m.gonder()).toBe(true);
      expect(c.rota![c.rota!.length - 1]).toBe(c.son);
      expect(m.gecerli(c.rota!)).toBe(true);
      expect(new Set(c.rota).size).toBe(c.rota!.length);
      if (yarim.every((k, q) => c.rota![q] === k)) uzun++;
    }
    expect(uzun).toBeGreaterThan(30); // ötekiler ters yöne çizilmiş, geri dönüş kısaltılmış yollar
    expect(w.merkez).toBe(m);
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

  it('vardiya: sakin ara, dört çağrı, karne; aynı tür art arda gelmez', () => {
    const w = buildMerkezSehir(); w.events.yas = 'kucuk';
    const m = w.merkez = new GorevMerkezi(w, 5), sn = (n: number) => { for (let k = 0; k < n * TPS; k++) w.step(); };
    m.vardiyaBasla();
    let once = -1;
    for (let n = 0; n < m.toplam; n++) {
      const a = m.ara!, tur = CAGRILAR[a.no].tur;
      expect(m.cagri).toBeNull();
      expect(a.no).not.toBe(once); once = a.no;
      sn(MERKEZ.ilkAra - 2);
      expect(m.cagri).toBeNull();
      sn(MERKEZ.ara[1]);
      const c = m.cagri!;
      expect(c.olay.tur).toBe(tur); // haber doğru çıktı
      m.ekipSec(c.hizmet); m.sayiSec(c.siddet); c.rota = c.enHizli; m.gonder();
      while (!c.sonuc) w.step();
      m.devam();
    }
    expect(m.karne && !m.ara && !m.cagri).toBe(true);
    expect(m.sonuclar.length).toBe(4);
    sn(60); expect(m.cagri).toBeNull();
    m.vardiyaBasla();
    expect(m.karne).toBe(false); expect(m.sonuclar).toEqual([]);
  });

  it('üst üste gelen çağrılar: bırakılan sürer, türleri ve yerleri ayrı, karne hepsini sayar', () => {
    for (const [yas, birlikte] of [['orta', 2], ['buyuk', 3]] as const) for (const seed of [2, 7]) {
      const w = buildMerkezSehir(); w.events.yas = yas;
      const m = w.merkez = new GorevMerkezi(w, seed), sn = (n: number) => { for (let k = 0; k < n * TPS; k++) w.step(); };
      const yolla = () => { const c = m.cagri!; m.ekipSec(c.hizmet); m.sayiSec(c.siddet); c.rota = c.enHizli; expect(m.gonder()).toBe(true); return c; };
      m.vardiyaBasla();
      for (let d = 0; d < m.dalgalar.length - 1; d++) {
        m.hemen(); sn(1);
        const c = yolla(); while (!c.sonuc) w.step();
        expect(m.cagrilar.length).toBe(1);
        m.devam();
      }
      expect(m.siradakiDalga).toBe(birlikte);
      m.hemen(); sn(1);
      expect(m.cagrilar.length).toBe(1);
      const ilk = m.cagri!;
      sn(MERKEZ.dalgaAra[1] * (birlikte - 1) + 1);
      expect(m.cagrilar.length).toBe(birlikte);
      expect(m.cagri).toBe(ilk); // bakılan çağrı değişmez
      expect(new Set(m.cagrilar.map((c) => c.olay.tur)).size).toBe(birlikte);
      for (const a of m.cagrilar) for (const b of m.cagrilar) if (a !== b) expect(Math.hypot(a.olay.i - b.olay.i, a.olay.j - b.olay.j)).toBeGreaterThanOrEqual(MERKEZ.uzak);
      const son = m.cagrilar[birlikte - 1], once = son.gecen;
      // Sondakinden başla: ötekilerin süresi işler, hepsi kendi ekibiyle biter
      while (m.bekleyen) { m.sec(m.cagrilar.filter((c) => c.evre === 'ekip').at(-1)!.no); yolla(); if (m.bekleyen) m.sec(m.bekleyen.no); if (!m.bekleyen && m.cagri!.evre === 'ekip') yolla(); }
      expect(son.gecen).toBe(once);
      for (let k = 0; k < 150 * TPS && m.cagrilar.some((c) => !c.sonuc); k++) w.step();
      expect(m.cagrilar.every((c) => c.sonuc!.yol && c.sonuc!.ekip)).toBe(true);
      expect(m.sonuclar.length).toBe(m.toplam);
      for (let k = 0; k < birlikte; k++) { expect(m.karne).toBe(false); m.devam(); }
      expect(m.karne).toBe(true);
      expect(w.events.list).toEqual([]);
    }
  });

  it('sırayla bakan çocuk (karar başına 20 sn) süre yıldızını kaçırmaz; ilk çağrı bitmeden dalga da bitmez', () => {
    for (const yas of ['orta', 'buyuk'] as const) {
      const w = buildMerkezSehir(); w.events.yas = yas;
      const m = w.merkez = new GorevMerkezi(w, 11), sn = (n: number) => { for (let k = 0; k < n * TPS; k++) w.step(); };
      m.vardiyaBasla();
      for (let k = 0; k < 40 && !m.karne; k++) {
        const c = m.cagri;
        if (!c) { m.hemen(); sn(1); continue; }
        if (c.evre === 'ekip') { sn(20); m.ekipSec(c.hizmet); m.sayiSec(c.siddet); c.rota = c.enHizli; m.gonder(); if (m.bekleyen) m.sec(m.bekleyen.no); }
        else if (c.sonuc) m.devam();
        else if (m.bekleyen) m.sec(m.bekleyen.no);
        else sn(5);
      }
      expect(m.karne).toBe(true);
      expect(m.sonuclar.length).toBe(m.toplam);
      expect(m.sonuclar.every((s) => s.sure)).toBe(true);
    }
  });

  it('hazır ekip: çağrı onu bekler, yolu kısaltır, hedef süre değişmez; başka türde işe yaramaz', () => {
    const w = buildMerkezSehir(); w.events.yas = 'orta';
    const m = w.merkez = new GorevMerkezi(w, 5), orta = w.idx(28, 29);
    let kazandi = 0;
    for (let n = 0; n < 6; n++) {
      m.vardiyaBasla();
      const h = OLAYLAR[CAGRILAR[m.ara!.no].tur].hizmet!;
      m.hazirSec(h); expect(m.ara!.secili).toBe(h);
      for (let k = 0; k < 60 * TPS; k++) w.step();
      expect(m.cagri).toBeNull(); // yer seçilirken çağrı gelmez
      expect(m.hazirYer(orta)).toBe(true);
      m.hemen(); w.step();
      expect(m.cagri).toBeNull(); // ekip daha yolda
      while (!m.cagri) w.step();
      expect(m.hazir!.kalan).toBeLessThanOrEqual(0);
      const c = m.cagri!, a = OLAYLAR[c.olay.tur].arac;
      expect(c.kazanc).toBeGreaterThanOrEqual(0);
      if (c.kazanc > 0) { kazandi++; expect(c.bas).toBe(orta); expect(c.hedef).toBeCloseTo(MERKEZ.dusunme.orta + MERKEZ.isBirim + w.traffic.idealSure(c.enHizli, a) + c.kazanc, 5); }
      m.yeniCagri();
      if (m.cagri!.hizmet !== h) expect(m.cagri!.kazanc).toBe(0);
    }
    expect(kazandi).toBeGreaterThan(2);
  });

  it('hazır şehir: 300-420 bina, beş ekip yola bağlı, her yaşta her türe yeterince yer', () => {
    const w = buildMerkezSehir();
    expect(w.buildings.size).toBeGreaterThan(300); expect(w.buildings.size).toBeLessThan(420);
    for (const c of CAGRILAR) expect([...w.buildings.values()].some((b) => b.service === OLAYLAR[c.tur].hizmet && w.roadAccess(b) >= 0)).toBe(true);
    for (const yas of ['kucuk', 'orta', 'buyuk'] as Yas[]) {
      w.events.yas = yas;
      const m = new GorevMerkezi(w, 1), yer = new Set<number>();
      for (let n = 0; n < 40; n++) { expect(m.yeniCagri()).toBe(true); yer.add(m.cagri!.son); }
      expect(yer.size).toBeGreaterThan(25);
    }
  });

  it('karne özeti', () => {
    const s = (yol: boolean, ekip: boolean, sure: boolean) => ({ yol, ekip, sure, yildiz: Math.max(1, +yol + +ekip + +sure) }) as Sonuc;
    expect(karneOzet([s(true, true, true), s(true, true, true)])).toMatchObject({ toplam: 6, enCok: 6, baslik: 'harika', oneri: null });
    expect(karneOzet([s(true, false, false), s(true, true, false)])).toMatchObject({ guclu: 'yol', oneri: 'sure', toplam: 3, baslik: 'baslangic' });
    expect(karneOzet([s(false, false, false)])).toMatchObject({ guclu: null, toplam: 1 });
  });
});
