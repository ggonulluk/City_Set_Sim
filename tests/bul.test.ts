import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { enSussuz, kurulanlar, siradaki } from '../src/sim/bul';
import { SUS_SIRASI } from '../src/data/suslar';
import { KOMSULAR } from '../src/data/komsular';

describe('kurulanı bulma (Not 92)', () => {
  const w = buildDemoCity();
  it('önce en yakını, sonra hepsini birer kez gezer ve başa döner', () => {
    const l = kurulanlar(w, 'okul');
    expect(l.length).toBeGreaterThan(1);
    const son = l[l.length - 1];
    const ilk = siradaki(w, 'okul', null, { x: son.i + 0.5, z: son.j + 0.5 })!;
    expect(ilk.b).toBe(son);
    const gez = new Set([ilk.b]); let s = ilk;
    for (let k = 1; k < l.length; k++) { s = siradaki(w, 'okul', s.b, { x: 0, z: 0 })!; gez.add(s.b); }
    expect(gez.size).toBe(l.length);
    expect(siradaki(w, 'okul', s.b, { x: 0, z: 0 })!.b).toBe(ilk.b);
  });
  it('son gösterilen yıkıldıysa en yakından başlar, hiç yoksa null', () => {
    const l = kurulanlar(w, 'park');
    expect(siradaki(w, 'park', { i: -5, j: -5 }, { x: l[0].i, z: l[0].j })!.b).toBe(l[0]);
    expect(siradaki(w, 'nukleer' as never, null, { x: 0, z: 0 })).toBeNull();
  });
  it('çiçek ricası açıkken 📍 süslenmemiş okula, ricadan önce ve sonra komşunun yerine gider', () => {
    const okul = kurulanlar(w, 'okul');
    expect(okul.length).toBeGreaterThan(0);
    const adim = KOMSULAR.find((k) => k.id === 'ogretmen')!.istekler.findIndex((x) => x.yer === 'okul');
    w.komsular.set('ogretmen', { adim, acik: 0, duyuruldu: false });
    const ev = w.komsuYeri('ogretmen');
    w.komsular.set('ogretmen', { adim, acik: 0, duyuruldu: true });
    const b = enSussuz(w, 'okul', 'cicek')!;
    expect(w.komsuYeri('ogretmen')).toEqual([b.i, b.j]);
    // o okulun çevresi çiçeklenince (başka okul varsa) sıra ötekine geçer
    if (okul.length > 1) {
      const v = SUS_SIRASI.indexOf('cicek') + 1;
      for (let d = 0; d < 7; d++) w.decor[w.idx(b.i - 3 + d, b.j - 1)] = v;
      expect(enSussuz(w, 'okul', 'cicek')).not.toBe(b);
    }
    w.komsular.set('ogretmen', { adim: adim + 1, acik: 0, duyuruldu: false });
    expect(w.komsuYeri('ogretmen')).toEqual(ev);
  });
});
