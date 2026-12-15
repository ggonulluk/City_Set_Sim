import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { KOMSULAR, KOMSU_AYAR } from '../src/data/komsular';
import { komsuKartlari, komsuKayit, komsuSaat, komsuYukle, type KomsuDunya, type KomsuDurum } from '../src/sim/komsular';
import type { KomsuId } from '../src/data/komsular';

/** Sahte dünya: hizmet ve süs sayıları elle verilir. */
const dunya = (hizmet: Record<string, number> = {}, sus: Record<string, number> = {}, population = 0): KomsuDunya => ({
  tick: 0, population, cag: 'gunumuz', map: 'vadi',
  serviceCount: (id) => hizmet[id] ?? 0,
  susSay: (id) => sus[id] ?? 0,
});
const H = 10;

describe('isimli komşular (Yaşayan şehir B)', () => {
  it('beş komşu, her biri üç rica; okunan cümlelerde sayı yok (kayda uygun)', () => {
    expect(KOMSULAR).toHaveLength(5);
    for (const k of KOMSULAR) {
      expect(k.istekler).toHaveLength(3);
      for (const m of [k.tanisma, ...k.istekler.flatMap((x) => [x.rica, x.tesekkur])]) expect(m).not.toMatch(/\d/);
    }
  });

  it('fırın kurulunca Hasan Usta tanışır; rica beklemeden sonra gelir, yerine gelince teşekkür ve hatıra', () => {
    const w = dunya({ firin: 1 });
    const d = new Map<KomsuId, KomsuDurum>();
    expect(komsuSaat(w, d, H)?.tur).toBe('tanisma');
    expect(komsuSaat(w, d, H)).toBeNull(); // rica henüz değil
    w.tick = KOMSU_AYAR.bekle * H;
    const r = komsuSaat(w, d, H)!;
    expect(r.tur).toBe('rica');
    expect(r.metin).toBe(KOMSULAR[0].istekler[0].rica);
    expect(komsuSaat(w, d, H)).toBeNull(); // tarla yok
    (w as { serviceCount: KomsuDunya['serviceCount'] }).serviceCount = (id) => (id === 'firin' || id === 'tarla' ? 1 : 0);
    // Tarla kurulunca: önce teşekkür (fırıncı), Ali Amca tanışması sonraki saate kalır
    const t = komsuSaat(w, d, H)!;
    expect(t.tur).toBe('tesekkur');
    expect(t.komsu.id).toBe('firinci');
    expect(komsuSaat(w, d, H)?.komsu.id).toBe('ciftci');
    // Zaten karşılanmış rica sorulmaz: market ve banklar varsa Hasan Usta'nın sırası biter
    const w2 = dunya({ firin: 1, tarla: 1, market: 1 }, { bank: 3 });
    const d2 = new Map<KomsuId, KomsuDurum>([['firinci', { adim: 1, acik: 0, duyuruldu: false }]]);
    expect(komsuSaat(w2, d2, H)?.komsu.id).not.toBe('firinci');
    expect(komsuKartlari(d2).find((k) => k.id === 'firinci')?.bitti).toBe(true);
    const kart = komsuKartlari(d).find((k) => k.id === 'firinci')!;
    expect(kart.hatiralar.map((h) => h.ikon)).toEqual([KOMSULAR[0].istekler[0].hatira.ikon]);
    expect(kart.rica).toBeNull(); // yeni rica bekleme süresinde
  });

  it('kayıt: durum kayda yazılır ve geri gelir; dünya haberi komşunun sesiyle', () => {
    const w = new World(1, 24, { flat: true });
    w.serviceCount = (id) => (id === 'okul' ? 1 : 0);
    let haber: { text: string; kim?: string; soz?: string } | undefined;
    for (let k = 0; k < 2 * TICKS_PER_HOUR && !haber; k++) { w.step(); haber = w.events.news.splice(0).find((h) => h.kim); }
    expect(haber?.kim).toBe('rehber'); // Elif Öğretmen
    expect(haber?.soz).toBe(KOMSULAR[1].tanisma);
    expect(haber?.text).toContain('Elif Öğretmen');
    const geri = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(komsuKayit(geri.komsular)).toEqual(komsuKayit(w.komsular));
    expect(komsuYukle([['yok', 1, 2, 0], 'bozuk']).size).toBe(0);
  });
});
