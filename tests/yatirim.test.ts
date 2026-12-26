import { describe, expect, it } from 'vitest';
import { CAGRILAR, MERKEZ } from '../src/data/merkez';
import { OLAYLAR } from '../src/data/olaylar';
import type { Yas } from '../src/data/yas';
import { YATIRIM } from '../src/data/yatirim';
import type { HizmetId } from '../src/data/hizmetler';
import { GorevMerkezi } from '../src/sim/merkez';
import { buildMerkezSehir } from '../src/sim/merkezSehir';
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
});
