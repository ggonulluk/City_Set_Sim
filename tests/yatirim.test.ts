import { describe, expect, it } from 'vitest';
import { CAGRILAR, MERKEZ } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import type { Yas } from '../src/data/yas';
import { YATIRIM } from '../src/data/yatirim';
import type { HizmetId } from '../src/data/hizmetler';
import { GorevMerkezi } from '../src/sim/merkez';
import { buildMerkezSehir, genisYerleri, kopruYerleri } from '../src/sim/merkezSehir';
import { planciKati, sirenSureleri, yatirimKazanci } from '../src/sim/yatirim';
import { TICKS_PER_SECOND as TPS } from '../src/sim/world';

const EKIP: HizmetId[] = ['itfaiye', 'hastane', 'polis', 'belediye', 'barinak'];
const kur = (yas: Yas = 'orta', seed = 3) => { const w = buildMerkezSehir(); w.events.yas = yas; const m = w.merkez = new GorevMerkezi(w, seed); m.karne = true; m.yatirimAc(); return { w, m, y: m.yatirim! }; };
const noOf = (h: HizmetId) => CAGRILAR.findIndex((c) => OLAYLAR[c.tur].hizmet === h);

describe('Görev Modu yatırımı (SORULAR 229)', () => {
  it('hazır şehirde her binaya her merkezden ulaşılır', () => {
    const { w, y, m } = kur();
    for (const h of EKIP) { m.yatirimEkip(h); expect(y.sureler.every((s) => s < Infinity)).toBe(true); }
    expect(y.evler.length).toBeGreaterThan(350);
    expect(w.isRoad(23, 33)).toBe(false);
  });

  it('toplu süre hesabı tek tek rota süresiyle aynı', () => {
    const { w, y } = kur(), it = [...w.buildings.values()].find((b) => b.service === 'itfaiye')!, bas = w.roadAccess(it), arac = OLAYLAR.yangin.arac, s = sirenSureleri(w, [bas], arac);
    for (const e of y.evler.filter((_, k) => k % 7 === 0)) { const p = w.traffic.sirenRota(bas, e.yol)!; expect(s[e.yol]).toBeCloseTo(w.traffic.idealSure(p, arac), 1); }
  });

  it('yer önemli: en iyi yer şehrin çoğunu hızlandırır, zayıf yer neredeyse hiç; küçük yaşta ayrı üç yer', () => {
    const { m, y } = kur();
    for (const h of EKIP) {
      m.yatirimEkip(h);
      const s = [...y.yerler].sort((a, b) => b.kazanc - a.kazanc);
      expect(s.length).toBeGreaterThan(15);
      for (const a of s) for (const b of s) if (a !== b) expect(Math.hypot(a.i - b.i, a.j - b.j)).toBeGreaterThanOrEqual(YATIRIM.seyrek);
      m.yatirimYer(s[0]); expect(y.sonuc).toBe('iyi'); expect(y.sonra!.hizli).toBeGreaterThan(280);
      m.yatirimYer(s[s.length - 1]); expect(y.sonuc).toBe('az'); expect(y.sonra!.ortalama).toBeGreaterThan(y.once.ortalama - 1.5);
    }
    const k = kur('kucuk');
    for (const h of EKIP) {
      k.m.yatirimEkip(h);
      expect(k.y.yerler.length).toBe(3);
      expect(new Set(k.y.yerler.map((q) => { k.m.yatirimYer(q); return k.y.sonuc; }))).toEqual(new Set(['iyi', 'orta', 'az']));
      for (const a of k.y.yerler) for (const b of k.y.yerler) if (a !== b) expect(Math.hypot(a.i - b.i, a.j - b.j)).toBeGreaterThanOrEqual(YATIRIM.ara);
    }
  });

  it('kurunca ilk çağrı o ekibin; hedef ilk istasyona göre kalır, kazanç çocuğundur, araç yeni istasyona döner', () => {
    for (const yas of ['kucuk', 'orta', 'buyuk'] as const) for (const h of EKIP) {
      const { w, m, y } = kur(yas); m.yatirimEkip(h);
      const bas = m['merkezler'](h);
      m.yatirimYer([...y.yerler].sort((a, b) => b.kazanc - a.kazanc)[0]); expect(m.yatirimKur()).toBe(true);
      expect(m.yatirim).toBeNull(); expect(m.karne).toBe(false);
      expect(OLAYLAR[CAGRILAR[m.ara!.no].tur].hizmet).toBe(h);
      const ek = m.yatirimlar[0].kare; let say = 0;
      expect(m['merkezler'](h).sort()).toEqual([...bas, ek].sort());
      for (let n = 0; n < 20; n++) {
        m.yeniCagri(noOf(h));
        const c = m.cagri!; expect(c.hizmet).toBe(h);
        const arac = OLAYLAR[c.olay.tur].arac, eski = w.traffic.idealSure(w.traffic.sirenRota(bas[0], c.son)!, arac);
        expect(c.hedef).toBeCloseTo(MERKEZ.dusunme[yas] + eski + MERKEZ.isBirim, 5);
        expect(c.kazanc).toBeCloseTo(eski - w.traffic.idealSure(c.enHizli, arac), 5);
        if (c.istasyon) { say++; expect(c.bas).toBe(ek); expect(c.merkezi).toBe(ek); expect(c.kazanc).toBeGreaterThan(0); expect(m.gecerli(c.ikinci)).toBe(true); }
      }
      expect(say).toBeGreaterThanOrEqual(14); // çağrılar uzağa kaymaz
      // Kurulduktan sonraki ilk çağrı farkı gösterir
      const g = kur(yas, 7); g.m.yatirimEkip(h); g.m.yatirimYer([...g.y.yerler].sort((a, b) => b.kazanc - a.kazanc)[0]); g.m.yatirimKur(); g.m.hemen();
      for (let k = 0; k < TPS; k++) g.w.step();
      expect(g.m.cagri!.hizmet).toBe(h); expect(g.m.cagri!.istasyon).toBe(true);
    }
  });

  it('sınır: ekip başına bir, toplam üç; yalnızca karneden sonra, kendi şehrinde ve kapalıyken yok', () => {
    const { m } = kur();
    for (const h of EKIP.slice(0, YATIRIM.enCok)) { m.karne = true; m.yatirimAc(); m.yatirimEkip(h); m.yatirimYer(m.yatirim!.yerler[0]); expect(m.yatirimKur()).toBe(true); expect(m.yatirimOlur).toBe(false); }
    m.karne = true; expect(m.yatirimOlur).toBe(false); m.yatirimAc(); expect(m.yatirim).toBeNull();
    const b = kur(); b.m.yatirimEkip('polis'); b.m.yatirimYer(b.y.yerler[0]); b.m.yatirimKur(); b.m.karne = true; b.m.yatirimAc(); b.m.yatirimEkip('polis'); expect(b.m.yatirim!.hizmet).toBeNull();
    YATIRIM.acik = false;
    try { const k = kur(); expect(k.m.yatirimOlur).toBe(false); expect(k.m.yatirim).toBeNull(); } finally { YATIRIM.acik = true; }
  });

  it('yatırım yoksa çağrılar eskisiyle aynı; seçimi açıp kapatmak bir şey değiştirmez', () => {
    const iz = (ac: boolean) => {
      const w = buildMerkezSehir(); w.events.yas = 'orta'; const m = w.merkez = new GorevMerkezi(w, 9), out: number[] = [];
      m.karne = true; if (ac) { m.yatirimAc(); m.yatirimEkip('hastane'); m.yatirimYer(m.yatirim!.yerler[2]); m.yatirimEkip(null); m.yatirimKapat(); }
      m.vardiyaBasla(); m.hemen(); for (let k = 0; k < TPS; k++) w.step();
      for (let n = 0; n < 15; n++) { m.yeniCagri(); out.push(m.cagri!.olay.key, m.cagri!.siddet, m.cagri!.hedef); }
      return out;
    };
    expect(iz(true)).toEqual(iz(false));
  });

  // ---------- 2. adım: yeni köprü ----------
  const kopruKur = (yas: Yas, sira: number, seed = 3) => { const k = kur(yas, seed); k.m.yatirimKopru(); const p = [...k.y.kopruler!].sort((a, b) => b.kazanc - a.kazanc)[sira]; k.m.kopruYer(p); const sonuc = k.y.sonuc; expect(k.m.yatirimKur()).toBe(true); return { ...k, p, sonuc }; };

  it('köprü yerleri: önizleme, köprü yapılınca ölçülenle aynı; iyi ve zayıf yer ayrılır; küçük yaşta üç yer', () => {
    const { w, m, y } = kur(); m.yatirimKopru();
    const yerler = y.kopruler!;
    expect(yerler.length).toBe(4);
    expect(w.isRoad(yerler[0].i, yerler[0].j)).toBe(false); // yalnızca önizleme
    const olc = (v: typeof w, h: HizmetId) => sirenSureleri(v, m['merkezler'](h), OLAYLAR[CAGRILAR[noOf(h)].tur].arac), once = EKIP.map((h) => olc(w, h));
    for (const p of yerler) {
      const k = buildMerkezSehir(); k.placeRoads(p.kareler, 2);
      EKIP.forEach((h, q) => {
        const s = olc(k, h), n = y.evler.filter((e) => once[q][e.yol] - s[e.yol] >= YATIRIM.fark).length;
        expect(Math.abs(n - p.ekipler.find((e) => e.hizmet === h)!.evler.length)).toBeLessThanOrEqual(3);
      });
    }
    const s = [...yerler].sort((a, b) => b.kazanc - a.kazanc);
    m.kopruYer(s[0]); expect(y.sonuc).toBe('iyi'); expect(s[0].evler.length).toBeGreaterThan(200);
    m.kopruYer(s[3]); expect(y.sonuc).toBe('az');
    const a = kur('kucuk'); a.m.yatirimKopru(); expect(a.y.kopruler!.length).toBe(3);
  });

  it('köprü yapılınca ilk çağrı ondan geçer; hedef köprüsüz yola göre kalır, kazanç çocuğundur', () => {
    for (const yas of ['kucuk', 'orta', 'buyuk'] as const) for (const sira of [0, 2]) {
      const { w, m, p } = kopruKur(yas, sira), yeni = new Set(p.kareler.map(([i, j]) => w.idx(i, j)));
      expect(p.kareler.every(([i, j]) => w.roadType(i, j) === 2)).toBe(true);
      m.hemen(); for (let k = 0; k < TPS; k++) w.step();
      expect(m.cagri!.kopru).toBe(true); expect(m.cagri!.kazanc).toBeGreaterThan(0.5);
      for (let n = 0; n < 20; n++) {
        m.yeniCagri();
        const c = m.cagri!, arac = OLAYLAR[c.olay.tur].arac, bas = m['merkezler'](c.hizmet)[0], eski = w.traffic.idealSure(w.traffic.sirenRota(bas, c.son, yeni)!, arac);
        expect(c.hedef).toBeCloseTo(MERKEZ.dusunme[yas] + eski + MERKEZ.isBirim, 5);
        expect(c.kopru).toBe(c.enHizli.some((k) => yeni.has(k)));
        expect(c.yatirimSn).toBeCloseTo(eski - w.traffic.idealSure(c.enHizli, arac), 5);
        expect(m.gecerli(c.ikinci)).toBe(true);
      }
    }
  });

  it('köprü ve istasyon birlikte çalışır; yapılan yer listeden çıkar; anahtar yalnızca köprüyü kapatır', () => {
    const { w, m, p } = kopruKur('orta', 0);
    expect(kopruYerleri(w).length).toBe(3);
    m.karne = true; m.yatirimAc(); m.yatirimEkip('itfaiye'); expect(m.yatirim!.kopruler).toBeNull(); m.yatirimYer(m.yatirim!.yerler[0]); expect(m.yatirimKur()).toBe(true);
    expect(m.yatirimlar.map((x) => !!x.yol)).toEqual([true, false]);
    m.karne = true; m.yatirimAc(); m.yatirimKopru(); expect(m.yatirim!.kopruler!.some((q) => q.j === p.j)).toBe(false);
    m.yatirimEkip(null); expect(m.yatirim!.kopruler).toBeNull(); expect(m.yatirimKur()).toBe(false);
    YATIRIM.kopru = false;
    try { const k = kur(); k.m.yatirimKopru(); expect(k.y.kopruler).toBeNull(); expect(k.m.yatirimOlur).toBe(true); } finally { YATIRIM.kopru = true; }
  });

  // ---------- 3. adım: geniş yol ----------
  const genisSec = (k: ReturnType<typeof kur>, sira = 0) => { k.m.karne = true; k.m.yatirimAc(); k.m.yatirimGenis(); const y = k.m.yatirim!, p = [...y.kopruler!].sort((a, b) => b.kazanc - a.kazanc)[sira]; k.m.kopruYer(p); return { y, p }; };

  it('geniş yol yerleri: her ekibin en çok yararlandığı sokak ve zayıf bir sokak; önizleme şehri değiştirmez', () => {
    const { w, m, y } = kur(), once = w.version.roads; m.yatirimGenis();
    const yerler = y.kopruler!, hepsi = genisYerleri(w, YATIRIM.sokak);
    expect(w.version.roads).toBe(once); expect(y.genis).toBe(true); expect(y.kopruVar && y.genisVar).toBe(true);
    expect(hepsi.length).toBeGreaterThan(yerler.length);
    expect(yerler.length).toBeGreaterThanOrEqual(5); expect(yerler.length).toBeLessThanOrEqual(8);
    for (const p of yerler) expect(p.kareler.every(([i, j]) => w.roadType(i, j) === 1)).toBe(true);
    EKIP.forEach((h) => expect(Math.max(...yerler.map((p) => p.ekipler.find((e) => e.hizmet === h)!.evler.length))).toBeGreaterThan(100));
    const s = [...yerler].sort((a, b) => b.kazanc - a.kazanc);
    m.kopruYer(s[0]); expect(y.sonuc).toBe('iyi'); m.kopruYer(s[s.length - 1]); expect(y.sonuc).toBe('az');
    for (const p of yerler) for (const q of yerler) if (p !== q) expect(Math.hypot(p.i - q.i, p.j - q.j)).toBeGreaterThan(4); // simgeler üst üste binmez
    const a = kur('kucuk'); a.m.yatirimGenis(); expect(a.y.kopruler!.length).toBe(3);
  });

  it('sokak genişleyince ilk çağrı ondan geçer; hedef dar yola göre kalır, kazanç çocuğundur', () => {
    for (const yas of ['kucuk', 'orta', 'buyuk'] as const) for (const sira of [0, 1]) {
      const k = kur(yas), { p } = genisSec(k, sira), { w, m } = k; expect(m.yatirimKur()).toBe(true);
      const dar = new Set(p.kareler.map(([i, j]) => w.idx(i, j))), eskiSehir = buildMerkezSehir();
      expect(p.kareler.every(([i, j]) => w.roadType(i, j) === 2)).toBe(true);
      m.hemen(); for (let n = 0; n < TPS; n++) w.step();
      expect(m.cagri!.genis).toBe(true); expect(m.cagri!.kopru).toBe(false); expect(m.cagri!.kazanc).toBeGreaterThan(0.5);
      for (let n = 0; n < 20; n++) {
        m.yeniCagri();
        const c = m.cagri!, arac = OLAYLAR[c.olay.tur].arac, bas = m['merkezler'](c.hizmet)[0], eski = eskiSehir.traffic.idealSure(eskiSehir.traffic.sirenRota(bas, c.son)!, arac);
        expect(c.hedef).toBeCloseTo(MERKEZ.dusunme[yas] + eski + MERKEZ.isBirim, 5); // genişlemeden önceki şehirle aynı
        expect(c.genis).toBe(c.enHizli.filter((q) => dar.has(q)).length > 2);
        expect(c.yatirimSn).toBeCloseTo(eski - w.traffic.idealSure(c.enHizli, arac), 5);
        expect(m.gecerli(c.ikinci)).toBe(true);
      }
    }
  });

  it('köprüye çıkan sokak önerilir; üç yatırım birlikte çalışır; anahtar yalnızca geniş yolu kapatır', () => {
    for (const yas of ['kucuk', 'orta'] as const) {
      const k = kopruKur(yas, 0); k.m.karne = true; k.m.yatirimAc(); k.m.yatirimGenis();
      const d = k.m.yatirim!.kopruler!.filter((q) => q.devam); expect(d.length).toBe(1); expect(d[0].kareler.every(([, j]) => j === k.p.j)).toBe(true);
      k.m.kopruYer(d[0]); expect(k.m.yatirimKur()).toBe(true);
      k.m.karne = true; k.m.yatirimAc(); k.m.yatirimEkip('itfaiye'); k.m.yatirimYer(k.m.yatirim!.yerler[0]); expect(k.m.yatirimKur()).toBe(true);
      expect(k.m.yatirimlar.map((x) => (x.yol ? 'k' : x.genis ? 'g' : 'i')).join('')).toBe('kgi');
      for (let n = 0; n < 15; n++) { expect(k.m.yeniCagri()).toBe(true); expect(k.m.cagri!.kazanc).toBeGreaterThanOrEqual(-1e-6); }
    }
    YATIRIM.genis = false;
    try { const k = kur(); k.m.yatirimGenis(); expect(k.y.kopruler).toBeNull(); k.m.yatirimKopru(); expect(k.y.kopruler!.length).toBe(4); } finally { YATIRIM.genis = true; }
  });

  // ---------- 4. adım: cihazda kalma ve rozet ----------
  /** Üç türü de yap; dönen kayıt cihaza yazılanın aynısı. */
  const ucKur = (sira: number) => {
    const k = kur('orta'), { m } = k, sec = (l: { kazanc: number }[]) => [...l].sort((a, b) => b.kazanc - a.kazanc)[sira ? l.length - 1 : 0];
    m.yatirimKopru(); m.kopruYer(sec(m.yatirim!.kopruler!) as never); expect(m.yatirimKur()).toBe(true);
    m.karne = true; m.yatirimAc(); m.yatirimGenis(); m.kopruYer(sec(m.yatirim!.kopruler!) as never); expect(m.yatirimKur()).toBe(true);
    m.karne = true; m.yatirimAc(); m.yatirimEkip('itfaiye'); m.yatirimYer(sec(m.yatirim!.yerler) as never); expect(m.yatirimKur()).toBe(true);
    return { ...k, kayit: JSON.parse(JSON.stringify(m.yatirimlar)) as unknown };
  };
  const yukle = (kayit: unknown) => { const w = buildMerkezSehir(); w.events.yas = 'orta'; const m = w.merkez = new GorevMerkezi(w, 3); m.yatirimYukle(kayit); return { w, m }; };

  it('saklanan yatırımlar yeni açılan şehirde aynı yere kurulur: yollar, kavşaklar, istasyonlar ve süreler aynı', () => {
    for (const sira of [0, 1]) {
      const a = ucKur(sira), b = yukle(a.kayit);
      expect(b.m.yatirimlar).toEqual(a.m.yatirimlar);
      expect([...b.w.roads]).toEqual([...a.w.roads]);
      expect([...b.w.junctions]).toEqual([...a.w.junctions]);
      for (const h of EKIP) expect(b.m['merkezler'](h).sort()).toEqual(a.m['merkezler'](h).sort());
      b.m.vardiyaBasla(); expect(b.m.bastanOlur).toBe(true); b.m.karne = true; expect(b.m.yatirimOlur).toBe(false);
      b.m.yeniCagri(noOf('itfaiye')); expect(b.m.cagri!.hizmet).toBe('itfaiye'); expect(b.m.gecerli(b.m.cagri!.enHizli)).toBe(true);
    }
  });

  it('bozuk, uymayan ya da kapatılmış kayıt oyunu bozmaz; sınırlar geçerli', () => {
    const bos = buildMerkezSehir(), { kayit } = ucKur(0), l = kayit as object[];
    for (const k of [null, 5, 'x', {}, [null], [{}], [{ yol: [1, 2] }], [{ genis: [] }], [{ hizmet: 'itfaiye', yer: [28, 29] }], [{ hizmet: 'park', yer: [5, 5] }], [{ hizmet: 'polis', yer: [-3, 900] }], [{ hizmet: 'polis', yer: ['a', 1] }]]) {
      const { w, m } = yukle(k); expect(m.yatirimlar).toEqual([]); expect([...w.roads]).toEqual([...bos.roads]); expect(w.buildings.size).toBe(bos.buildings.size);
    }
    expect(yukle([l[2], l[2], ...l]).m.yatirimlar.length).toBe(3); // aynı ekip ikinci kez kurulmaz
    YATIRIM.kopru = false; try { expect(yukle(l).m.yatirimlar.some((x) => x.yol)).toBe(false); } finally { YATIRIM.kopru = true; }
  });

  it('baştan başlat: yalnızca yatırım varken; soru açıkken çağrı bekler; kapalıyken düğme yok', () => {
    const a = kur(); a.m.yatirimKapat(); a.m.bastanAc(true); expect(a.m.bastanSor).toBe(false); expect(a.m.bastanOlur).toBe(false);
    const { w, m } = yukle(ucKur(0).kayit); m.vardiyaBasla(); m.bastanAc(true); expect(m.bastanSor).toBe(true); m.hemen();
    for (let k = 0; k < TPS * 3; k++) w.step();
    expect(m.cagri).toBeNull(); m.bastanAc(false); for (let k = 0; k < TPS; k++) w.step(); expect(m.cagri).not.toBeNull(); expect(m.bastanOlur).toBe(false);
    YATIRIM.kalici = false; try { m.karne = true; expect(m.bastanOlur).toBe(false); } finally { YATIRIM.kalici = true; }
  });

  it('rozet iyi yeri ödüllendirir: zayıf üç yatırım hiçbir vardiyada yetmez, iyi üçü sık sık yeter', () => {
    const oran = (sira: number) => { const { m } = ucKur(sira); let n = 0; for (let v = 0; v < 60; v++) { const s = []; for (let k = 0; k < m.toplam; k++) { m.yeniCagri(); s.push({ yatirimSn: m.cagri!.yatirimSn }); } if (planciKati(yatirimKazanci(s)) > 0) n++; } return n / 60; };
    expect(oran(1)).toBe(0); expect(oran(0)).toBeGreaterThan(0.3);
    expect(YATIRIM.rozet.map((e) => planciKati(e))).toEqual([1, 2, 3]); expect(planciKati(YATIRIM.rozet[0] - 1)).toBe(0);
  });
});
