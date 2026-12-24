import { describe, expect, it } from 'vitest';
import { SPORLAR, TAKIM_ADLARI } from '../src/data/takim';
import { takimAdi, takimBilgi, takimSaat } from '../src/sim/takim';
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
    w.takimlar.set('tenis', { saat: 144, ad: 4, haber: false });
    expect(takimAdi(w, 'basketbol', 4)).toBe(false);
    expect(takimAdi(w, 'basketbol', 7)).toBe(true);
    expect(takimBilgi(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))), b)!.ad).toBe('Sincaplar');
    expect(g.undo(w)!.takimlar.get('basketbol')?.ad).toBe(7);
  });

  it('haber bir kez çıkar, sakin açılışta bekler', () => {
    const { w } = sehir();
    w.takimlar.set('basketbol', { saat: 143, ad: 0, haber: false });
    const s = w as unknown as { takimSaatlik(): void };
    w.events.sakin = 5; s.takimSaatlik();
    expect(w.events.news).toHaveLength(0);
    w.events.sakin = 0; s.takimSaatlik(); s.takimSaatlik();
    expect(w.events.news.filter((n) => n.text.includes('basketbol takımı kuruldu'))).toHaveLength(1);
  });
});
