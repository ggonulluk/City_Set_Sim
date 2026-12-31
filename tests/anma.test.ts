import { afterEach, describe, expect, it } from 'vitest';
import { ANMA } from '../src/data/anma';
import { anmaAni, onemliGun, takvimAt } from '../src/data/takvim';
import { AYLAR, GUN } from '../src/data/zaman';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { BAYRAK, SERVICE_MODELS } from '../src/render/buildingView';

const KASIM = AYLAR.indexOf('Kasım');
const git = (w: World, ay: number, saat: number) => { w.tick = Math.round((ay * 24 + saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
/** Törenin başladığı tikler. */
const torenler = (w: World, tik: number) => { const n: number[] = []; for (let k = 0; k < tik; k++) { w.tick++; if (anmaAni(w.ay, w.hour, w.year, TICKS_PER_HOUR)) n.push(w.tick); } return n; };
afterEach(() => { ANMA.acik = true; });

describe('10 Kasım (SORULAR 251, 2. adım)', () => {
  it('yılda bir kez, 09.05’te başlar', () => {
    const w = new World(1, 24, { flat: true });
    const t = torenler(w, 2 * 12 * 24 * TICKS_PER_HOUR);
    expect(t.length).toBe(2);
    w.tick = t[0];
    expect(w.ay).toBe(KASIM);
    expect(w.hour).toBeGreaterThanOrEqual(ANMA.saat - 1e-6);
    expect(w.hour).toBeLessThan(ANMA.saat + 1 / 60);
  });
  it('tören tikinde kaydedilip açılan şehirde yinelenmez', () => {
    const w = new World(1, 24, { flat: true });
    git(w, KASIM, 9);
    const [t] = torenler(w, TICKS_PER_HOUR);
    w.tick = t;
    expect(torenler(World.fromSave(w.toSave()), 24 * TICKS_PER_HOUR)).toEqual([]);
  });
  it('1939’dan önce ve kapalıyken yok', () => {
    expect(takvimAt(KASIM, 9, 1938)).toBeNull();
    expect(takvimAt(KASIM, 9, 1939)?.id).toBe('anma');
    expect([onemliGun(KASIM, 1938), onemliGun(KASIM, 1939)]).toEqual([undefined, 10]);
    ANMA.acik = false;
    expect(takvimAt(KASIM, 9, 2025)).toBeNull();
    expect(onemliGun(KASIM, 2025)).toBeUndefined();
    expect(torenler(new World(1, 24, { flat: true }), 12 * 24 * TICKS_PER_HOUR)).toEqual([]);
  });
  it('haber 07.00’de gelir; süs ve havai fişek yok', () => {
    const w = new World(1, 24, { flat: true });
    git(w, KASIM, 5.5);
    const h: [number, string][] = [];
    for (let k = 0; k < 3 * TICKS_PER_HOUR; k++) { w.step(); for (const n of w.events.news.splice(0)) h.push([w.hour, n.text]); }
    const a = h.filter(([, t]) => t.includes('10 Kasım'));
    expect(a.length).toBe(1);
    expect(a[0][0]).toBeCloseTo(7, 5);
    expect([w.takvimOlay?.sus, w.takvimOlay?.fisek]).toEqual([undefined, undefined]);
  });
  it('bayraklı yapıların bezi işaretli; yarıya inince direğin üst yarısında kalır', () => {
    let n = 0;
    for (const [ad, yap] of Object.entries(SERVICE_MODELS)) {
      const g = yap(), w = g.getAttribute('glow'), p = g.getAttribute('position');
      let alt = Infinity, direk = 0;
      for (let k = 0; k < w.count; k++) if (w.getX(k) > 0.0305 && w.getX(k) < 0.0345) { alt = Math.min(alt, p.getY(k)); direk = (w.getX(k) - BAYRAK.isaret) / BAYRAK.boy; }
      if (!direk) { expect(/hizmet-(okul|belediye)|hizmet-(itfaiye|polis)$/.test(ad), ad).toBe(false); continue; }
      n++;
      expect(alt - direk * BAYRAK.in, ad).toBeGreaterThan(0.1);
    }
    expect(n).toBeGreaterThanOrEqual(8);
  });
});
