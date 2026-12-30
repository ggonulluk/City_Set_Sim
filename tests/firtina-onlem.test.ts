import { afterEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_KART, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { ozelGun, siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { kaynakBilgi } from '../src/sim/kaynak';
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
afterEach(() => { FIRTINA.kum.acik = FIRTINA.gul.acik = true; });

describe('kum torbası (SORULAR 295)', () => {
  it('erken haberle iki yol da yetişir; yol açık kalır, su basmaz, araba kalmaz', () => {
    FIRTINA.gul.acik = false;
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

/** Tam `n` rüzgâr gülü olan şehir. */
function guller(once: number, n: number, uydu = true) {
  const r = hazir(once, uydu), w = r.w, var_ = [...w.buildings].filter(([, b]) => b.service === 'ruzgar').map(([k]) => k);
  for (const k of var_.slice(n)) w.buildings.delete(k);
  for (let j = 1, k = var_.length; j < w.size - 1 && k < n; j++) for (let i = 1; i < w.size - 1 && k < n; i++) { w.money = 1e5; if (w.placeService(i, j, 'ruzgar')) k++; }
  w.money = 5000; w.step(); expect(w.gulBilgi()!.hepsi).toBe(n); return r;
}
const pencere = (w: World, tik: number) => { for (let q = 0; q < tik; q++) { w.step(); w.events.news.length = 0; } };

describe('rüzgâr güllerini durdurmak (SORULAR 295)', () => {
  it('erken haberle hepsi son anda durur, hiçbiri arızalanmaz; fırtına geçince yeniden üretir', () => {
    const { w, f } = guller(20, 5), bas = f.bas * HAVA.dilim; w.vapurDurdur(true);
    expect(w.gulDurdur(true)).toBe(true); kostur(w, bas - 11); expect(w.gulBagli.size).toBe(0); // son ana kadar çalışır
    kostur(w, bas - 1); expect(w.gulBagli.size).toBe(5); expect(w.gulKayip).toBeGreaterThan(0);
    kostur(w, bas + 3); expect(w.gulAriza.size).toBe(0);
    kostur(w, f.son * HAVA.dilim + 1.5); expect(w.gulBagli.size).toBe(0); expect(w.gulKayip).toBe(0);
    expect(w.firtinaSonuc!.gul).toEqual({ bagli: 5, ariza: 0, onarim: 0 });
  }, 20000);

  it('durdurulmazsa üçte biri arızalanır, küçük onarım gideri yazılır, sonra düzelir', () => {
    const { w, f } = guller(3, 6), bas = f.bas * HAVA.dilim; w.gulBilgi();
    kostur(w, bas - 1); (w as unknown as { firtinaSon: object }).firtinaSon = { bas: f.bas, n: 1 };
    kostur(w, bas + 2); expect(w.gulAriza.size).toBe(2);
    const bozuk = [...w.gulAriza.keys()][0]; expect(w.gulOnarim(bozuk)).toBe(0); // fırtına sürerken onarım başlamaz (SORULAR 300)
    kostur(w, f.son * HAVA.dilim + 1.5); const s = w.firtinaSonuc!;
    expect(s.gul!.ariza).toBe(2); expect(s.gul!.onarim).toBeGreaterThan(0); expect(s.gul!.onarim).toBeLessThanOrEqual(300);
    expect(sonucCumle({ ...s, kalan: 0 })).toBe(FIRTINA_METIN.gul.kirildi); expect(sonucHtml(s)).toContain(FIRTINA_KART.sonuc.ariza);
    kostur(w, f.son * HAVA.dilim + FIRTINA.gul.tamir / 2); expect(w.gulOnarim(bozuk)).toBeCloseTo(0.5, 1);
    kostur(w, f.son * HAVA.dilim + FIRTINA.gul.tamir + 2); expect(w.gulAriza.size).toBe(0); expect(w.gulOnarim(bozuk)).toBeNull();
  }, 20000);

  it('az vakitte yalnızca bir kısmı yetişir; merkez ve uydu daha çok gül kazandırır', () => {
    const yetisen = (once: number, uydu: boolean) => guller(once, 10, uydu).w.gulBilgi()!.yetisir;
    expect(yetisen(6, false)).toBe(2); expect(yetisen(12, true)).toBe(5); expect(yetisen(23, true)).toBe(10);
    expect(firtinaHtml(firtinaVeri(guller(6, 5, false).w)!)).toContain('2 / 5');
  }, 20000);

  it('elektrik yalnızca bu yüzden azsa yeni kaynak önerilmez', () => {
    const { w } = guller(20, 5); w.gulKayip = 3000; w.supply.elektrik = { uretim: 1000, tuketim: 3500 };
    const k = kaynakBilgi(w, 'elektrik'); expect(k.soz).toBe(FIRTINA_METIN.gul.elektrik); expect(k.eylem).toBeUndefined();
    w.supply.elektrik.tuketim = 5000; expect(kaynakBilgi(w, 'elektrik').soz).not.toBe(FIRTINA_METIN.gul.elektrik);
  });

  it('kapalıyken hiçbir gül etkilenmez; vazgeçilir; kayıt ve geri al korur', () => {
    const { w, f } = guller(5, 5), bas = f.bas * HAVA.dilim;
    w.gulDurdur(true); pencere(w, 500); expect(w.gulBagli.size).toBeGreaterThan(0);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); expect([...y.gulBagli]).toEqual([...w.gulBagli]); expect(y.gulIstek).toBe(true);
    const g = new GeriAl(); g.before(w); w.money -= 1; g.commit(w); expect([...g.undo(w)!.gulBagli]).toEqual([...w.gulBagli]);
    expect(w.gulDurdur(false)).toBe(true); expect(w.gulBagli.size).toBe(0);
    FIRTINA.gul.acik = false; expect(w.gulBilgi()).toBeNull(); kostur(w, bas + 3); expect(w.gulAriza.size).toBe(0); expect(w.gulKayip).toBe(0);
  }, 20000);
});
