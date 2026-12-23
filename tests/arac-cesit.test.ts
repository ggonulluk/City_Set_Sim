import { describe, expect, it } from 'vitest';
import { YUK, YUK_ARACI } from '../src/data/araclar';
import { geziYeri, varisAmaci } from '../src/data/takip';
import { buildDemoCity } from '../src/sim/demo';
import { GUN } from '../src/data/zaman';
import { TICKS_PER_HOUR, type World } from '../src/sim/world';
import { CAR_COLORS } from '../src/render/carView';
import { takipKart } from '../src/sim/takip';

const saat = (w: World, ay: number, h: number) => {
  w.tick = Math.round(((24 + h) - GUN.baslangicSaat) * TICKS_PER_HOUR); w.cagGun = w.day - ay;
  w.traffic.cars.length = 0; w.traffic.walkers.length = 0;
};
/** n tik ilerler, bu arada yola çıkan yayaları toplar. */
function yayalar(w: World, n: number) {
  const m = new Map<number, World['traffic']['walkers'][number]>();
  for (let t = 0; t < n; t++) { w.step(); for (const p of w.traffic.walkers) m.set(p.id, p); }
  return [...m.values()];
}

describe('araç ve yaya çeşidi (SORULAR 128)', () => {
  it('kalabalık şehirde yük araçları payını aşmaz, otomobiller çoğunlukta', () => {
    const w = buildDemoCity();
    saat(w, 0, 14);
    let oto = 0, hepsi = 0, yuk = 0;
    for (let t = 0; t < 1500; t++) {
      w.step();
      if (t < 600 || t % 10) continue;
      const c = w.traffic.cars;
      hepsi += c.length; oto += c.filter((x) => x.kind === 0).length; yuk += c.filter((x) => YUK_ARACI(x.kind)).length;
    }
    expect(oto / hepsi).toBeGreaterThan(0.5);
    expect(yuk).toBeGreaterThan(0);
    expect(yuk / hepsi).toBeLessThan(YUK.tavanPayi * 2 + 0.05);
  }, 20000);

  it('sabah çocuklar okula yürür, yaz tatilinde yürümez ve servis çıkmaz', () => {
    const w = buildDemoCity();
    saat(w, 0, 7.2);
    const c = yayalar(w, 200).filter((p) => p.cocuk);
    expect(c.length).toBeGreaterThan(3);
    expect(c.every((p) => p.amac === 'yayaOkul')).toBe(true);
    const y = buildDemoCity();
    saat(y, 4, 7.2);
    expect(yayalar(y, 200).some((p) => p.cocuk)).toBe(false);
    expect(y.traffic.cars.some((x) => x.amac === 'servisSabah')).toBe(false);
  }, 20000);

  it('öğleden sonra yürüyerek ve arabayla gezmeye gidilir', () => {
    const w = buildDemoCity();
    saat(w, 0, 13);
    let araba = false;
    const y = new Set<string | undefined>();
    for (let t = 0; t < 500; t++) { w.step(); araba ||= w.traffic.cars.some((c) => c.amac === 'gezi'); for (const p of w.traffic.walkers) y.add(p.amac); }
    expect(araba).toBe(true);
    expect(y.has('yayaGezi')).toBe(true);
  }, 20000);

  it('kart gidilen yeri doğru söyler: saray gezi, market alışveriş, cami başka yer', () => {
    expect(geziYeri('topkapi') && geziYeri('muze') && geziYeri('park')).toBe(true);
    expect(varisAmaci('market', true)).toBe('yayaDukkan');
    expect(varisAmaci(undefined, false)).toBe('alisveris');
    expect(varisAmaci('cami', false)).toBe('biryer');
    expect(takipKart('yaya', null, 'yayaOkul', 0, false).ad).toBe('Öğrenci');
  });

  it('otomobil renkleri geniş ve birbirinden ayrı', () => {
    expect(new Set(CAR_COLORS.map((c) => c.getHexString())).size).toBe(16);
  });
});
