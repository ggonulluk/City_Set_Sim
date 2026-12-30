import { afterEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_KART, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { ozelGun, siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { firtinaHtml, firtinaVeri, sonucCumle, sonucHtml } from '../src/ui/firtinaKart';

const git = (w: World, saat: number) => { w.tick = Math.round((saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const saatOf = (w: World) => (w.day - 1) * 24 + w.hour;
const kostur = (w: World, son: number) => { while (saatOf(w) < son - 1e-6) { w.step(); w.events.news.length = 0; } };
/** Fırtınadan `once` saat öncesi. */
function hazir(once: number, uydu = true): { w: World; f: Firtina } {
  const w = buildDemoCity();
  w.events.yas = 'buyuk'; w.mode = 'simulasyon'; w.rekor = 1000; w.uzay.gokte = uydu; w.money = 5000;
  if (!uydu) for (const [k, b] of w.buildings) if (b.service === 'teknoloji') w.buildings.delete(k);
  for (let d = 48; ;) {
    git(w, d * HAVA.dilim); const f = siradakiFirtina(w, d)!;
    if (!f.kar && !ozelGun(w, f) && f.bas % 4 === 1) { git(w, f.bas * HAVA.dilim - once); w.step(); w.events.news.length = 0; return { w, f }; }
    d = f.son;
  }
}
afterEach(() => { FIRTINA.kum.acik = true; });

describe('kum torbası (SORULAR 295)', () => {
  it('erken haberle iki yol da yetişir; yol açık kalır, su basmaz, araba kalmaz', () => {
    const { w, f } = hazir(20), [a, b] = w.suYerleri, para = w.money;
    expect(w.kumDiz(a.no)).toBe('tamam'); expect(w.kumDiz(b.no)).toBe('sirada'); expect(w.kumDiz(a.no)).toBeNull();
    expect(para - w.money).toBe((a.kareler.length + b.kareler.length) * FIRTINA.kum.fiyat);
    expect(w.suKapat(a.no, true)).toBe(false);
    kostur(w, f.bas * HAVA.dilim + 5); expect(w.suda).toBeUndefined(); expect(w.kapaliYol).toBeUndefined();
    kostur(w, f.son * HAVA.dilim + 0.5);
    const s = w.firtinaSonuc!; expect(s.kum).toBe(2); expect(s.kalan).toBe(0); expect(s.gider).toBe(0);
    expect(sonucCumle({ ...s, vapur: undefined })).toBe(FIRTINA_METIN.kum.korudu); expect(sonucHtml(s)).toContain(FIRTINA_KART.sonuc.kum);
    expect(w.suKum.size).toBe(0);
  });

  it('vakit azsa tek yol yetişir, daha da azsa hiçbiri; haber yoksa yer de bilinmez', () => {
    const { w } = hazir(6), [a, b] = w.suYerleri;
    expect(w.kumDiz(a.no)).toBe('tamam'); expect(w.kumBilgi(b)!.hal).toBe('gec'); expect(w.kumDiz(b.no)).toBeNull();
    const h = firtinaHtml(firtinaVeri(w)!); expect(h).toContain(FIRTINA_KART.kumHal(4)); expect(h).toContain(FIRTINA_KART.kumGec);
    const g = hazir(3).w; expect(g.kumDiz(g.suYerleri[0].no)).toBeNull();
    const y = hazir(5, false).w; expect(y.suBilinen.length).toBe(0); expect(y.kumDiz(y.suYerleri[0].no)).toBeNull();
  });

  it('para yetmezse ve kapalıyken dizilmez; kayıt ve geri al korur', () => {
    const { w } = hazir(20), a = w.suYerleri[0];
    w.money = 10; expect(w.kumDiz(a.no)).toBe('para'); expect(w.suKum.size).toBe(0); w.money = 5000;
    FIRTINA.kum.acik = false; expect(w.kumDiz(a.no)).toBeNull(); expect(firtinaHtml(firtinaVeri(w)!)).not.toContain('data-kum'); FIRTINA.kum.acik = true;
    const g = new GeriAl(); g.before(w); w.money -= 1; g.commit(w); w.suKapat(a.no, true); w.kumDiz(a.no); expect(w.suKapali.size).toBe(0);
    expect([...World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).suKum]).toEqual([...w.suKum]);
    expect([...g.undo(w)!.suKum]).toEqual([...w.suKum]);
    expect(FIRTINA_METIN.kum.basladi).toBeTruthy();
  });
});
