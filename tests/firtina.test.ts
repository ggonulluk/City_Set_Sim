import { afterEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { SU } from '../src/data/su';
import { GUN, YIL } from '../src/data/zaman';
import { dilimHava, firtinaBilgi, firtinaDilimi, firtinaGucu, siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { havaTahmini } from '../src/sim/uzay';
import { firtinaHtml, firtinaVeri } from '../src/ui/firtinaKart';
import { ortamKarisim, ORTAM_YOK } from '../src/audio/ortam';
import { TICKS_PER_HOUR, World } from '../src/sim/world';

const D = 24 / HAVA.dilim;
const git = (w: World, saat: number) => { w.tick = Math.round((saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
function sehir(tohum = 5) {
  const w = new World(tohum, 48, { flat: true });
  w.mode = 'simulasyon'; w.events.yas = 'buyuk'; w.rekor = FIRTINA.nufus;
  return w;
}
const hepsi = (w: World, yil: number) => { const l: Firtina[] = []; let d = 0; for (;;) { const f = siradakiFirtina(w, d); if (!f || f.bas >= yil * YIL.gun * D) return l; l.push(f); d = f.son; git(w, d * HAVA.dilim); } };
/** Saat saat yürüt; yalnızca fırtına haberleri. */
const metinler = new Set<string>([...Object.values(FIRTINA_METIN.geliyor), ...Object.values(FIRTINA_METIN.geliyorKar), FIRTINA_METIN.basladi, FIRTINA_METIN.basladiKar, FIRTINA_METIN.bitti]);
const haberler = (w: World, bas: number, son: number) => {
  const l: { text: string; saat: number }[] = [];
  git(w, bas);
  while ((w.day - 1) * 24 + w.hour < son) { w.step(); for (const h of w.events.news.splice(0)) if (metinler.has(h.text)) l.push({ text: h.text, saat: Math.round((w.day - 1) * 24 + w.hour) }); }
  return l;
};
afterEach(() => { FIRTINA.acik = true; });

describe('12+ fırtına (SORULAR 262, 1. adım)', () => {
  it('yılda en çok iki, ilk yıl yok; hep yağışlı dilimlerde, kurak yazda yağmursuz', () => {
    let toplam = 0, kar = 0;
    for (let s = 1; s <= 40; s++) {
      const w = sehir(s), yil = new Map<number, number>();
      for (const f of hepsi(w, 6)) {
        toplam++; if (f.kar) kar++;
        const y = Math.floor(f.bas / D / YIL.gun);
        yil.set(y, (yil.get(y) ?? 0) + 1);
        expect(f.bas / D).toBeGreaterThanOrEqual(FIRTINA.gun);
        expect(f.son - f.bas).toBeGreaterThanOrEqual(FIRTINA.dilim);
        expect(f.son - f.bas).toBeLessThanOrEqual(FIRTINA.enUzun);
        for (let d = f.bas; d < f.son; d++) {
          const { ay, tur } = dilimHava(w, d);
          expect(['yagmur', 'kar']).toContain(tur);
          if (ay === SU.kurak.ay && w.kurakYilGun(Math.floor(d / D) + 1)) expect(tur).not.toBe('yagmur');
        }
      }
      for (const n of yil.values()) expect(n).toBeLessThanOrEqual(FIRTINA.yilda);
    }
    expect(toplam / 40 / 5).toBeGreaterThan(0.8);
    expect(kar).toBeGreaterThan(5);
  });

  it('görüntü yalnızca fırtına sürerken, gerçekten yağış varken güçlenir', () => {
    const w = sehir(), f = hepsi(w, 6)[0];
    for (let s = f.bas * HAVA.dilim - 12; s < f.son * HAVA.dilim + 12; s += 0.5) {
      git(w, s);
      const g = firtinaGucu(w), icinde = s > f.bas * HAVA.dilim && s < f.son * HAVA.dilim;
      expect(g > 0, `${s}`).toBe(icinde);
      expect(w.hava.firtina ?? 0).toBe(g);
    }
    git(w, f.bas * HAVA.dilim + 4);
    expect(firtinaGucu(w)).toBe(1);
    expect(w.hava.yagmur + w.hava.kar).toBeGreaterThan(0.9);
  });

  it('uyarı söz verdiği kadar önce gelir: 1, merkezle 2, uyduyla 4 dilim', () => {
    const w = sehir(), f = hepsi(w, 6)[0];
    const ilk = () => { for (let d = f.bas - 8; d <= f.bas; d++) { git(w, d * HAVA.dilim); if (firtinaBilgi(w)?.bas === f.bas) return f.bas - d; } return -1; };
    expect(ilk()).toBe(FIRTINA.onceden.yok);
    w.uzay.gokte = true;
    expect(ilk()).toBe(FIRTINA.onceden.uydu);
    git(w, (f.bas - 2) * HAVA.dilim);
    const v = firtinaVeri(w)!, t = havaTahmini(w, 4);
    expect(v.tahmin).toHaveLength(5);
    expect(t.map((x) => x.firtina)).toEqual([0, 1, 2, 3, 4].map((k) => firtinaDilimi(w, f.bas - 2 + k)));
    expect(t[2].firtina).toBe(true);
    expect(firtinaHtml(v)).toContain(FIRTINA_METIN.ogut.uydu);
    git(w, f.bas * HAVA.dilim);
    expect(firtinaBilgi(w)?.hal).toBe('suruyor');
  });

  it('yalnızca 12+, bütçeli ve büyümüş şehirde; ayar ya da anahtar kapalıyken eski hava', () => {
    const w = sehir(), f = hepsi(w, 6)[0];
    git(w, f.bas * HAVA.dilim + 4);
    expect(firtinaBilgi(w)).not.toBeNull();
    const kapat: [() => void, () => void][] = [
      [() => { w.events.yas = 'orta'; }, () => { w.events.yas = 'buyuk'; }],
      [() => { w.mode = 'serbest'; }, () => { w.mode = 'simulasyon'; }],
      [() => { w.rekor = FIRTINA.nufus - 1; }, () => { w.rekor = FIRTINA.nufus; }],
      [() => { w.havaKapali = true; }, () => { w.havaKapali = false; }],
      [() => { FIRTINA.acik = false; }, () => { FIRTINA.acik = true; }],
    ];
    for (const [k, a] of kapat) {
      k();
      expect(firtinaBilgi(w)).toBeNull();
      expect('firtina' in w.hava).toBe(false);
      expect(havaTahmini(w, 4).some((t) => t.firtina)).toBe(false);
      a();
    }
    expect(firtinaBilgi(w)).not.toBeNull();
  });

  it('üç haber: yaklaşıyor, başladı, geçti; kapalıyken hiç; meşgulken bekler', () => {
    const w = sehir(), f = hepsi(w, 6)[0], bas = (f.bas - 3) * HAVA.dilim, son = f.son * HAVA.dilim + 3;
    const l = haberler(w, bas, son);
    expect(l.map((x) => x.text)).toEqual([(f.kar ? FIRTINA_METIN.geliyorKar : FIRTINA_METIN.geliyor).yok, f.kar ? FIRTINA_METIN.basladiKar : FIRTINA_METIN.basladi, FIRTINA_METIN.bitti]);
    expect(l[0].saat).toBeLessThan(f.bas * HAVA.dilim);
    const m = sehir(); m.mesgul = true;
    expect(haberler(m, bas, son)).toEqual([]);
    FIRTINA.acik = false;
    expect(haberler(sehir(), bas, son)).toEqual([]);
  });

  it('bayram saatlerine denk gelen fırtınada uyarı sarı, ötekilerde turuncu', () => {
    let sari = 0, turuncu = 0;
    for (let s = 1; s <= 60; s++) {
      const w = sehir(s);
      for (const f of hepsi(w, 6)) { git(w, f.bas * HAVA.dilim); if (firtinaBilgi(w)!.seviye === 'sari') sari++; else turuncu++; }
    }
    expect(sari).toBeGreaterThan(0);
    expect(turuncu).toBeGreaterThan(sari);
  });

  it('hiçbir kuralı değiştirmez: para, nüfus ve kayıt aynı', () => {
    const kos = (acik: boolean) => {
      FIRTINA.acik = acik;
      const w = sehir(); w.money = 5000;
      w.placeRoads(Array.from({ length: 30 }, (_, k) => [k + 5, 20] as [number, number]));
      const f = hepsi(sehir(), 6)[0];
      haberler(w, (f.bas - 2) * HAVA.dilim, f.son * HAVA.dilim + 4);
      const k = JSON.parse(JSON.stringify(w.toSave())); delete k.gunluk; delete k.date;
      return { k, para: w.money, nufus: w.population };
    };
    expect(kos(true)).toEqual(kos(false));
  });

  it('ses: rüzgâr ve deniz artar, fırtına yokken karışım aynı', () => {
    const o = { ...ORTAM_YOK, su: 0.6, ruzgar: 0.2 }, s = { cars: 0, yakinlik: 0.5, night: false, yagmur: 1 };
    expect(ortamKarisim(o, { ...s, firtina: 0 })).toEqual(ortamKarisim(o, s));
    expect(ortamKarisim(o, { ...s, firtina: 1 }).ruzgar).toBeGreaterThan(ortamKarisim(o, s).ruzgar);
  });
});
