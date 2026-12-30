import { afterEach, describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { cekim, cekimNeden, hizmetIsleri, turistYeri } from '../src/sim/cekim';
import { turizm } from '../src/sim/refah';
import { AGIRLAMA, CEKIM, IS_PAYI } from '../src/data/cekim';
import { TESVIK } from '../src/data/ekonomiUsta';
import { HIZMETLER } from '../src/data/hizmetler';
import { ekonomiHtml } from '../src/ui/ekonomiKart';

const usta = () => { const w = buildDemoCity(); w.mode = 'simulasyon'; w.missions.index = 999; w.yardimSec('sim'); w.ekoBas = -1e9; return w; };
const say = (w: World) => (w as unknown as { updateStats: () => void }).updateStats();
afterEach(() => { CEKIM.acik = AGIRLAMA.acik = IS_PAYI.acik = true; });

describe('şehrin çekiciliği (SORULAR 289)', () => {
  it('refah, kaynak ve vergi yüzdeyle etkiler; küçük şehirde ve kapalıyken yok', () => {
    expect(cekim(50, 1, 1, 1, 2000, 1).toplam).toBe(0);
    expect(cekim(30, 1, 1, 1, 2000, 1).refah).toBeCloseTo(-0.08);
    expect(cekim(90, 1, 1, 1, 2000, 1).refah).toBe(CEKIM.refah.enCok);
    expect(cekim(50, 0, 1, 1, 2000, 1).kaynak).toBe(CEKIM.kaynak);
    expect(cekim(50, 1, 0, 1, 2000, 1).hizmet).toBe(CEKIM.okulSaglik);
    expect(cekim(50, 1, 1, 2, 2000, 1).vergi).toBeLessThan(0);
    expect(cekim(10, 0, 1, 2, CEKIM.bas, 1).toplam).toBeCloseTo(0);
    expect(cekim(10, 0, 1, 2, 2000, 0).toplam).toBeCloseTo(0);
    CEKIM.acik = false; expect(cekim(10, 0, 1, 2, 2000, 1).toplam).toBeCloseTo(0);
  });

  it('ev isteği: yüksek vergi büyük şehirde belirgin azaltır, nedeni söylenir; basit ekonomide eskisi gibi', () => {
    const w = usta(), K = CEKIM.kaynak, H = CEKIM.okulSaglik;
    CEKIM.kaynak = CEKIM.okulSaglik = 0; say(w); say(w); // demo şehirde elektrik az: yalnızca vergiye bakılır
    const once = w.demand.r; w.tax = 2; say(w);
    expect(once - w.demand.r).toBeGreaterThan(0.15 + 0.3); // eskiden yalnızca 0,15
    CEKIM.kaynak = K; CEKIM.okulSaglik = H;
    w.tax = 1; for (const b of [...w.buildings.entries()]) if (b[1].service === 'sukulesi' || b[1].service === 'aritma' || b[1].service === 'baraj') w.buildings.delete(b[0]);
    say(w); say(w); expect(w.demand.why!.r).toContain('kaynakAz'); expect(w.demand.why!.r).not.toContain('isVar');
    w.ekoBasit = true; say(w); expect(w.cekim.toplam).toBe(0); expect(w.demand.why!.r).not.toContain('kaynakAz');
  });

  it('dönem ve teşvik iş yerlerini şehrin büyüklüğüyle orantılı etkiler', () => {
    const w = usta(), t = (n: number) => { w.population = n; return (w as unknown as { tesvikIstek: (z: number) => number }).tesvikIstek(2); };
    expect(t(100)).toBe(TESVIK.istek); expect(t(4000) - TESVIK.istek).toBeCloseTo((t(2000) - TESVIK.istek) * 2); expect(t(2000)).toBeGreaterThan(0.9);
    CEKIM.acik = false; expect(t(4000)).toBe(TESVIK.istek);
    CEKIM.acik = true; w.ekoBasit = true; expect(t(4000)).toBe(TESVIK.istek);
  });

  it('turist sayısı şehrin ağırlayabildiği kadar; kapatınca ve öteki türlerde eski gelir', () => {
    const w = usta(); say(w);
    w.population = 200; const az = turizm(w); expect(az.sinir).toBe(true); expect(az.turist).toBeLessThanOrEqual(Math.ceil(turistYeri(200, 1)));
    AGIRLAMA.acik = false; const eski = turizm(w); expect(eski.sinir).toBe(false); expect(eski.gelir).toBeGreaterThan(az.gelir * 3);
    AGIRLAMA.acik = true; w.ekoBasit = true; expect(turizm(w)).toEqual(eski);
  });

  it('pazar yığmak iş yaratmaz; boş otel az kişi çalıştırır; kapatınca hepsi tam', () => {
    const w = new World(5, 96, { flat: true }); w.terrain.trees = []; w.money = 1e7;
    w.placeRoads(Array.from({ length: 96 }, (_, i) => [i, 40] as [number, number]), 2);
    let n = 0; for (let i = 0; i < 94 && n < 20; i += 3) if (w.placeService(i, 41, 'pazar')) n++;
    expect(w.placeService(90, 38, 'otel')).toBe(true); expect(w.placeService(92, 39, 'okul') || w.placeService(92, 38, 'okul')).toBe(true);
    const top = (g: number) => [...hizmetIsleri(w, 500, g)].filter(([b]) => b.service === 'pazar').reduce((a, [, x]) => a + x, 0);
    expect(n).toBeGreaterThan(10); expect(top(1)).toBeLessThan(10); expect(top(0)).toBe(n * HIZMETLER.pazar.calisan);
    const is = hizmetIsleri(w, 500, 1), bul = (id: string) => [...is].find(([b]) => b.service === id)![1];
    expect(bul('otel')).toBe(3); expect(bul('okul')).toBe(HIZMETLER.okul.calisan);
    IS_PAYI.acik = false; expect(top(1)).toBe(n * HIZMETLER.pazar.calisan);
  });

  it('insanlar gelmek istemiyorsa "ev boya" denmez; kart nedenleri gösterir', () => {
    expect(cekimNeden('calisanBekliyor', -0.1)).toBe('cekim'); expect(cekimNeden('calisanBekliyor', 0)).toBe('calisanBekliyor'); expect(cekimNeden(null, -0.1)).toBeNull();
    const e = { basit: false, durum: 'olagan' as const, ogut: 'iyi' as const, seri: [0, 0], guc: 1, vergi: 1, devlet: 1, oteki: 1, yedekAy: 3 };
    expect(ekonomiHtml(e, false)).not.toContain('taşınmak');
    expect(ekonomiHtml({ ...e, cekim: { refah: -0.08, kaynak: 0, hizmet: 0, vergi: 0.02, toplam: -0.06 } }, false)).toContain('😕');
  });
});
