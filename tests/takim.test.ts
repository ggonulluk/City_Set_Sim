import { describe, expect, it } from 'vitest';
import { SPORLAR, TAKIM_ADLARI } from '../src/data/takim';
import { macHaberi, macSaat, macSonucu, takimAdi, takimBilgi, takimGelir, takimHaberi, takimSaat } from '../src/sim/takim';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

/** SORULAR 203, 1. adım: tesis + sporcu + okul + emek = şehrin takımı. */
function sehir(ev = true, okul = true) {
  const w = new World(5, 40, { flat: true });
  w.placeRoads(Array.from({ length: 40 }, (_, i): [number, number] => [i, 20]), 1);
  expect(w.placeService(20, 21, 'basketbol')).toBe(true);
  if (okul) expect(w.placeService(23, 21, 'okul')).toBe(true);
  const kare: [number, number][] = [];
  for (let i = 15; i < 26; i++) for (const j of [18, 19]) kare.push([i, j]);
  if (ev) { w.zoneTiles(kare, 1, 0); for (const [i, j] of kare) w.buildings.set(w.idx(i, j), { id: 900 + i * 40 + j, i, j, zone: 1, level: 2, facing: 0, born: 0 } as never); }
  w.version.buildings++;
  return { w, b: w.buildingAt(20, 21)! };
}
const calis = (w: World, n: number) => { const l = []; for (let k = 0; k < n; k++) l.push(...takimSaat(w)); return l; };

describe('şehrin takımları (SORULAR 203)', () => {
  it('eksik şart sırayla söylenir', () => {
    expect(takimBilgi(sehir(false).w, sehir(false).b)!.engel).toBe('sporcu');
    const a = sehir(true, false);
    expect(takimBilgi(a.w, a.b)!.engel).toBe('okul');
    const c = sehir();
    expect(takimBilgi(c.w, c.b)!.engel).toBeNull();
    expect(takimBilgi(c.w, c.w.buildingAt(23, 21))).toBeNull(); // okul spor tesisi değil
  });

  it('altı ay çalışınca bir kez kurulur; şart bozulunca emek durur ama silinmez', () => {
    const { w, b } = sehir(), saat = SPORLAR.basketbol.ay * 24;
    expect(calis(w, saat - 24)).toEqual([]);
    w.bulldoze([[23, 21]]);
    expect(calis(w, 100)).toEqual([]);
    expect(takimBilgi(w, b)!.ay).toBe(5);
    expect(w.placeService(23, 21, 'okul')).toBe(true);
    expect(calis(w, 200)).toEqual(['basketbol']);
    expect(TAKIM_ADLARI).toContain(takimBilgi(w, b)!.ad);
  });

  it('havuz takımı bir yaza sığar, kışın bekler', () => {
    expect(SPORLAR.yuzme.ay).toBeLessThanOrEqual(5);
    const { w } = sehir();
    expect(w.placeService(26, 21, 'havuz')).toBe(true);
    while (w.yazAcik) w.tick += 150;
    expect(takimBilgi(w, w.buildingAt(26, 21))!.engel).toBe('kis');
    while (!w.yazAcik) w.tick += 150;
    expect(takimBilgi(w, w.buildingAt(26, 21))!.engel).toBeNull();
  });

  it('ad listeden seçilir, başka takımınki alınmaz; kayıtta ve geri almada kalır', () => {
    const { w, b } = sehir(), g = new GeriAl();
    g.before(w);
    w.placeRoads([[5, 21]], 1);
    g.commit(w);
    calis(w, 144);
    w.takimlar.set('tenis', { saat: 144, ad: 4, haber: 0 });
    expect(takimAdi(w, 'basketbol', 4)).toBe(false);
    expect(takimAdi(w, 'basketbol', 7)).toBe(true);
    expect(takimBilgi(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))), b)!.ad).toBe('Sincaplar');
    expect(g.undo(w)!.takimlar.get('basketbol')?.ad).toBe(7);
  });

  it('haber bir kez çıkar, sakin açılışta bekler', () => {
    const { w } = sehir();
    w.takimlar.set('basketbol', { saat: 143, ad: 0, haber: 0 });
    const s = w as unknown as { takimSaatlik(): void };
    w.events.sakin = 5; s.takimSaatlik();
    expect(w.events.news).toHaveLength(0);
    w.events.sakin = 0; s.takimSaatlik(); s.takimSaatlik();
    expect(w.events.news.filter((n) => n.text.includes('basketbol takımı kuruldu'))).toHaveLength(1);
  });

  /** Günün maç saatine git ve oynat. */
  const gune = (w: World, gun: number, saat: number) => { while (w.day !== gun || Math.round(w.hour) !== saat) w.tick += 150; };
  const kurulu = () => { const x = sehir(); x.w.takimlar.set('basketbol', { saat: 144, ad: 2, haber: 0 }); return x; };

  it('iki ayda bir maç; aynı şehirde sonuç hep aynı, rastgele dizi harcanmaz', () => {
    const oyna = () => {
      const { w } = kurulu(), l: string[] = [];
      for (let g = 2; g < 30; g++) { gune(w, g, 19); for (const m of macSaat(w)) l.push(`${g}${m.sonuc}`); }
      return l;
    };
    const a = oyna();
    expect(a).toHaveLength(14);
    expect(a.every((x) => parseInt(x) % 2 === 1)).toBe(true);
    expect(oyna()).toEqual(a);
  });

  it('güçlü takım daha çok kazanır; beraberlik yalnızca futbolda', () => {
    const oran = (y: number, sonuc: string, spor: 'futbol' | 'tenis' = 'tenis') => {
      let n = 0;
      for (let a = 0; a < 40; a++) for (let b = 0; b < 100; b++) if (macSonucu(y, spor, a / 40, b / 100) === sonuc) n++;
      return n / 4000;
    };
    const l = [1, 2, 3, 4, 5].map((y) => oran(y, 'g'));
    expect(l).toEqual([...l].sort((p, q) => p - q));
    expect(l[0]).toBeGreaterThan(0.15);
    expect(l[4]).toBeLessThan(0.95);
    expect(oran(3, 'b')).toBe(0);
    expect(oran(3, 'b', 'futbol')).toBeGreaterThan(0.05);
  });

  it('yıldızın eksiği söylenir; ikinci saha bir yıldız ekler; yolu kesilen takım maça çıkmaz', () => {
    const { w, b } = kurulu(), g = takimBilgi(w, b)!;
    expect(g.eksik[0]).toBe('saglik');
    expect(g.ogut).toContain('hastane');
    expect(w.placeService(28, 21, 'basketbol')).toBe(true);
    expect(takimBilgi(w, b)!.yildiz).toBe(g.yildiz + 1);
    w.bulldoze([[20, 21], [28, 21]]);
    gune(w, 3, 19);
    expect(macSaat(w)).toEqual([]);
    expect(takimGelir(w)).toBe(0);
  });

  it('para bir kez kasaya ve Takımlar kalemine girer; serbest oyunda girmez', () => {
    for (const mode of ['simulasyon', 'serbest'] as const) {
      const { w } = kurulu(), s = w as unknown as { takimSaatlik(): void; economyHour(): void };
      w.mode = mode;
      gune(w, 3, 19);
      const once = w.money;
      s.takimSaatlik();
      const g = w.takimlar.get('basketbol')!.son![0] === 'g' ? 100 : 40;
      expect(w.money - once).toBe(mode === 'serbest' ? 0 : g);
      if (mode === 'serbest') continue;
      expect(w.butce.acik.k.takim).toBe(g);
      const b = w.budgetPerDay(), m = w.money;
      expect(b.takim).toBe(g / 2);
      s.economyHour(); // tahmin saatlik gelire ikinci kez girmez
      expect(w.money - m).toBeCloseTo((b.gelir - b.takim - b.gider) / 24, 5);
    }
  });

  it('sonuç kayıtta kalır; haber ilk maç, galibiyet ve üçüncü yenilgide', () => {
    const { w, b } = kurulu(), t = w.takimlar.get('basketbol')!;
    gune(w, 3, 19);
    const m = { spor: 'basketbol' as const, sonuc: 'k' as const, para: 40, tesis: b };
    Object.assign(t, { son: ['k'], kayip: 1 }); expect(macHaberi(w, m)).toBe(true);
    Object.assign(t, { son: ['k', 'k'], kayip: 2 }); expect(macHaberi(w, m)).toBe(false);
    Object.assign(t, { son: ['k', 'k', 'k'], kayip: 3, haber: 2 }); expect(macHaberi(w, m)).toBe(true);
    expect(takimHaberi(w, 'basketbol')).toContain('hastane');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).takimlar.get('basketbol')).toEqual(t);
  });
});
