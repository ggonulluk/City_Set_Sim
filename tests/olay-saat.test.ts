import { afterEach, describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { KOMSU, OLAY_SAAT, OLAY_TEKRAR, OLAY_TURLERI, OLAYLAR, olaySaati, saatte, type OlayTuru } from '../src/data/olaylar';

const GUNDUZ = OLAY_TURLERI.filter((t) => olaySaati(t, 12) && !olaySaati(t, 2.5)), GECE = OLAY_TURLERI.filter((t) => olaySaati(t, 2.5) && !olaySaati(t, 12));

/** Belirli saatte (saat ilerlemeden) çıkan olayların türleri. */
function cikan(saat: number, n: number, yas: 'orta' | 'buyuk' = 'orta', w = buildDemoCity()): OlayTuru[] {
  w.events.yas = yas; w.events.sakin = 0;
  w.tick = Math.round(((saat - 7 + 24) % 24) * 150) + 3600;
  w.events.list.length = 0;
  const out: OlayTuru[] = [];
  for (let k = 0; k < 60000 && out.length < n; k++) {
    w.events.step(0.5);
    for (const e of w.events.list) if (e.tur !== 'hasar') out.push(e.tur);
    w.events.list.length = 0; w.events.news.length = 0;
  }
  return out;
}

describe('olayların saati (SORULAR 259)', () => {
  afterEach(() => { OLAY_SAAT.acik = true; });

  it('saat aralığı gece yarısını aşar', () => {
    expect([20, 23, 0, 5.9].every((s) => saatte([20, 6], s))).toBe(true);
    expect([6, 12, 19.9].some((s) => saatte([20, 6], s))).toBe(false);
    expect(GUNDUZ).toEqual(expect.arrayContaining(['resimSergisi', 'cuzdan', 'limonata']));
    expect(GECE.sort()).toEqual(['hirsizlik', 'kesinti']);
  });

  it('gece 2.30’da gündüz olayı, öğlen gece olayı çıkmaz; kapatılınca eskisi gibi hepsi çıkar', () => {
    const gece = cikan(2.5, 60, 'buyuk'), oglen = cikan(12, 60, 'buyuk');
    expect(gece.length).toBe(60); expect(oglen.length).toBe(60);
    expect(gece.filter((t) => GUNDUZ.includes(t))).toEqual([]);
    expect(oglen.filter((t) => GECE.includes(t))).toEqual([]);
    expect(gece).toContain('hirsizlik'); expect(oglen).toContain('cuzdan');
    OLAY_SAAT.acik = false;
    expect(cikan(2.5, 60, 'buyuk').some((t) => GUNDUZ.includes(t))).toBe(true);
  });

  it('küçük yaşta gece de en az dört tür var; gecenin torbası gündüzün olaylarını sıfırlamaz', () => {
    expect(new Set(cikan(2.5, 40)).size).toBeGreaterThan(3);
    const w = buildDemoCity();
    const ev = w.events as unknown as { sonTurler: OlayTuru[] };
    ev.sonTurler = ['resimSergisi', 'cuzdan', 'limonata', 'valiz', 'ordek'];
    cikan(2.5, 25, 'orta', w);
    expect(ev.sonTurler).toEqual(expect.arrayContaining(['resimSergisi', 'cuzdan', 'limonata', 'valiz', 'ordek']));
    expect(OLAY_TEKRAR).toBeGreaterThan(0);
  });

  it('bekleyen gündüz olayı gece olunca cezasız kapanır, ama çocuğa en az bir dakika tanınır', () => {
    const w = buildDemoCity(); w.events.sakin = 1e9; w.hiz = 1; w.events.list.length = 0;
    const okul = [...w.buildings.values()].find((b) => b.service === 'okul')!, kur = (saat: number) => { w.tick = Math.round(((saat - 7 + 24) % 24) * 150) + 3600; w.events.list.length = 0; return w.events.start(okul, 'resimSergisi'); };
    const adim = (sn: number) => { for (let k = 0; k < sn * 10; k++) w.events.step(0.1); };
    kur(21); adim(100); expect(w.events.list.length).toBe(1); // gece başlamadı
    kur(23); adim(OLAY_SAAT.enAz - 5); expect(w.events.list.length).toBe(1);
    w.events.news.length = 0; adim(10); expect(w.events.list.length).toBe(0); expect(w.events.news).toEqual([]);
    OLAY_SAAT.acik = false; kur(23); adim(100); expect(w.events.list.length).toBe(1);
    expect(KOMSU.bekle).toBeGreaterThan(OLAY_SAAT.enAz); expect(OLAYLAR.resimSergisi.komsu).toBe(true);
  });
});
