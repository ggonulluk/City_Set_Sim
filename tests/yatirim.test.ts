import { describe, expect, it } from 'vitest';
import { CAGRILAR, MERKEZ } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import type { Yas } from '../src/data/yas';
import { YATIRIM } from '../src/data/yatirim';
import type { HizmetId } from '../src/data/hizmetler';
import { GorevMerkezi } from '../src/sim/merkez';
import { buildMerkezSehir, kopruYerleri } from '../src/sim/merkezSehir';
import { sirenSureleri } from '../src/sim/yatirim';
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
});
