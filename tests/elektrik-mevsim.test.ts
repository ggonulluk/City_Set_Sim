import { afterEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { elektrikOner, elektrikPayi, elektrikYil } from '../src/sim/elektrik';
import { kaynakBilgi } from '../src/sim/kaynak';
import { ELEKTRIK_METIN, ELEKTRIK_MEVSIM } from '../src/data/elektrik';

type Ic = { updateStats: () => void; elkGecisSaat: () => void };
const say = (w: World) => (w as unknown as Ic).updateStats();
const gec = (w: World) => (w as unknown as Ic).elkGecisSaat();
const usta = () => { const w = buildDemoCity(); w.mode = 'simulasyon'; w.missions.index = 999; w.yardimSec('sim'); w.ekoBas = -1e9; return w; };
const ayYap = (w: World, ay: number) => { w.tick = ((12 + ay) * 24 + 5) * TICKS_PER_HOUR; };
/** Düz arazide yalnızca istenen kaynaklar. */
function sehir(gunes: number, ruzgar: number) {
  const w = new World(5, 64, { flat: true }); w.terrain.trees = []; w.money = 1e7; w.mode = 'simulasyon'; w.yardimSec('sim'); w.ekoBas = -1e9; w.rekor = 5000;
  w.placeRoads(Array.from({ length: 60 }, (_, i) => [i, 30] as [number, number]), 1);
  for (let k = 0; k < gunes; k++) expect(w.placeService(2 + k * 3, 31, 'gunes')).toBe(true);
  for (let k = 0; k < ruzgar; k++) expect(w.placeService(2 + k * 2, 29, 'ruzgar')).toBe(true);
  w.elkGecis = 0; return w;
}
afterEach(() => { ELEKTRIK_MEVSIM.acik = true; });

describe('elektrik mevsimi (SORULAR 293)', () => {
  it('iki kaynağın yıl ortalaması 1; birlikte kurulunca yıl düzleşir', () => {
    for (const d of [ELEKTRIK_MEVSIM.gunes, ELEKTRIK_MEVSIM.ruzgar]) { expect(d.length).toBe(12); expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(12); }
    expect(elektrikPayi('santral', 9)).toBe(1);
    const oran = (g: number, r: number) => { const y = elektrikYil(sehir(g, r)); return y.enAz / (g * 4000 + r * 1000); };
    expect(oran(2, 0)).toBeCloseTo(0.6); expect(oran(0, 8)).toBeCloseTo(0.75); expect(oran(1, 6)).toBeGreaterThan(0.95);
  });

  it('üretim aya göre değişir; basit ekonomide, öteki türlerde ve kapalıyken aynı kalır', () => {
    const w = sehir(1, 0); ayYap(w, 4); say(w); expect(w.supply.elektrik.uretim).toBeCloseTo(5400);
    ayYap(w, 9); say(w); expect(w.supply.elektrik.uretim).toBeCloseTo(2400);
    w.ekoBasit = true; say(w); expect(w.supply.elektrik.uretim).toBe(4000);
    w.ekoBasit = false; w.mode = 'serbest'; say(w); expect(w.supply.elektrik.uretim).toBe(4000);
    w.mode = 'simulasyon'; ELEKTRIK_MEVSIM.acik = false; say(w); expect(w.supply.elektrik.uretim).toBe(4000);
  });

  it('var olan şehre bir yıl önceden haber verilir; küçük şehirde hemen başlar; kayıt ve geri al korur', () => {
    const w = usta(); say(w); const once = w.supply.elektrik.uretim, metin = () => w.events.news.map((n) => n.text);
    expect(w.elkGecis).toBeNull(); gec(w); expect(metin()).toContain(ELEKTRIK_METIN.haberGecis); expect(w.elektrikUsta).toBe(false);
    say(w); expect(w.supply.elektrik.uretim).toBe(once); expect(kaynakBilgi(w, 'elektrik').yil!.kalanAy).toBe(12);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).elkGecis).toBe(w.elkGecis);
    const g = new GeriAl(); g.before(w); w.money += 1; g.commit(w); w.elkGecis! += 5; expect(g.undo(w)!.elkGecis).toBe(w.elkGecis);
    w.tick = w.elkGecis!; gec(w); expect(metin()).toContain(ELEKTRIK_METIN.haberBasladi); expect(w.elektrikUsta).toBe(true);
    const k = sehir(0, 1); k.elkGecis = null; gec(k); expect(k.elektrikUsta).toBe(true); expect(k.events.news.some((n) => n.text === ELEKTRIK_METIN.haberGecis)).toBe(false);
  });

  it('öneri en zor ayı düzeltir; kart mevsim gelmeden uyarır', () => {
    const r = sehir(0, 8), g = sehir(3, 0); expect(elektrikOner(r)).toBe('gunes'); expect(elektrikOner(g)).toBe('ruzgar');
    r.rekor = 0; expect(elektrikOner(r)).toBe('ruzgar'); r.rekor = 5000; // panel daha açılmadı
    const kart = (w: World, ay: number, t: number) => { ayYap(w, ay); say(w); w.supply.elektrik.tuketim = t; return kaynakBilgi(w, 'elektrik'); };
    expect(kart(r, 9, 7000).soz).toBe(ELEKTRIK_METIN.yazAz); expect(kart(g, 4, 9000).soz).toBe(ELEKTRIK_METIN.kisAz);
    expect(kart(g, 4, 9000).durum).toBe('yeter'); expect(kart(g, 9, 9000).durum).toBe('az');
    r.ekoBasit = true; expect(kaynakBilgi(r, 'elektrik').yil).toBeUndefined(); expect(elektrikOner(r)).toBe('ruzgar');
  });
});
