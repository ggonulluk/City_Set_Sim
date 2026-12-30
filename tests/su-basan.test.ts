import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { AracTuru, GOREV_ARACI } from '../src/data/araclar';
import { GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { ozelGun, siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { alcakYol, suYerleri } from '../src/sim/suBasan';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { firtinaHtml, firtinaVeri, sonucCumle, sonucHtml } from '../src/ui/firtinaKart';

const git = (w: World, saat: number) => { w.tick = Math.round((saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const saatOf = (w: World) => (w.day - 1) * 24 + w.hour;
/** Şartı sağlayan, ikinci yıldan sonraki ilk fırtına. */
function bul(w: World, ok: (f: Firtina) => boolean): Firtina {
  for (let d = 48, n = 0; n < 400; n++) { git(w, d * HAVA.dilim); const f = siradakiFirtina(w, d)!; if (ok(f)) return f; d = f.son; }
  throw new Error('fırtına yok');
}
const yagmurlu = (w: World) => (f: Firtina) => !f.kar && !ozelGun(w, f) && f.bas % 4 === 1;
function sehir(uydu = true): World {
  const w = buildDemoCity();
  w.events.yas = 'buyuk'; w.mode = 'simulasyon'; w.rekor = 1000; w.uzay.gokte = uydu; w.money = 5000;
  return w;
}
/** Haberler okunur (oyundaki gibi), her adımda `her`. */
const kostur = (w: World, son: number, her: () => void = () => {}, haber: string[] = []) => {
  while (saatOf(w) < son - 1e-6) { w.step(); her(); haber.push(...w.events.news.splice(0).map((n) => n.text)); }
  return haber;
};
const hazir = (w: World, once = 3): Firtina => { const f = bul(w, yagmurlu(w)); git(w, f.bas * HAVA.dilim - once); w.step(); w.events.news.length = 0; return f; };
// Rüzgâr gülü arızası (295) ayrı sınanır: tests/firtina-onlem.test.ts
beforeEach(() => { FIRTINA.gul.acik = false; });
afterEach(() => { FIRTINA.su.acik = FIRTINA.gul.acik = true; });

describe('fırtınada su basan yollar (SORULAR 262, 3. adım)', () => {
  it('yerler: suya yakın, alçak, işlek, birbirinden uzak; en çok iki tane', () => {
    const w = sehir(), f = hazir(w), y = w.suYerleri;
    expect(y.length).toBe(2);
    for (const { kareler } of y) {
      expect(kareler.length).toBeGreaterThanOrEqual(FIRTINA.su.enAz);
      expect(kareler.length).toBeLessThanOrEqual(FIRTINA.su.enCok);
      for (const k of kareler) { expect(alcakYol(w, k)).toBe(true); expect(w.terrain.tiles[k]).not.toBe(Tile.Water); }
    }
    expect(w.suYerleri).toEqual(y);
    expect(w.suda).toBeUndefined(); // su fırtına başladıktan sonra gelir
    kostur(w, f.bas * HAVA.dilim + FIRTINA.su.sonra + 0.1);
    expect([...w.suda!].sort()).toEqual(y.flatMap((x) => x.kareler).sort());
  });

  it('açık bırakılan yolda araba suda kalır: sonuç kartı, küçük gider, eksiye düşmez', () => {
    const w = sehir(), f = hazir(w), gelir = w.budgetPerDay().gelir;
    const haber = kostur(w, f.son * HAVA.dilim + 1.2);
    expect(haber).toContain(FIRTINA_METIN.su.basti);
    const s = w.firtinaSonuc!;
    expect(s.kalan).toBeGreaterThan(0);
    expect(s.kalan).toBeLessThanOrEqual(FIRTINA.su.kalan * FIRTINA.su.yer);
    expect(s.gider).toBeGreaterThan(0);
    expect(s.gider).toBeLessThanOrEqual(gelir * 1.3 * FIRTINA.su.gider);
    expect(haber.some((h) => h.includes(FIRTINA_METIN.su.cekici))).toBe(true);
    expect(sonucHtml(s)).toContain(FIRTINA_METIN.sonuc.kalan);
    expect(w.suda).toBeUndefined();
    kostur(w, saatOf(w) + FIRTINA.su.sonucSaat);
    expect(w.firtinaSonuc).toBeNull();
    // Boş kasa: gider yazılmaz
    const v = sehir(), g = hazir(v);
    kostur(v, g.son * HAVA.dilim + 0.2, () => { v.money = 0; });
    expect(v.firtinaSonuc!.gider).toBe(0);
    expect(v.money).toBeGreaterThanOrEqual(0);
  }, 30000);

  it('kapatılan yola yalnızca oradaki binalara gidenler ve görev araçları girer; kimse suda kalmaz', () => {
    const w = sehir(), f = hazir(w);
    for (const y of w.suYerleri) expect(w.suKapat(y.no, true)).toBe(true);
    w.vapurDurdur(true);
    const S = new Set(w.kapaliYol);
    expect(S.size).toBeGreaterThan(5);
    kostur(w, f.bas * HAVA.dilim + 1);
    let giren = 0;
    const eski = new Set<number>();
    const haber = kostur(w, f.son * HAVA.dilim - 0.2, () => {
      for (const c of w.traffic.cars) if (S.has(c.path[c.k]) && !eski.has(c.id)) {
        eski.add(c.id);
        if (!GOREV_ARACI(c.kind) && c.kind !== AracTuru.Belediye && !S.has(c.path[0]) && !S.has(c.path[c.path.length - 1])) giren++;
      }
    });
    expect(haber).toContain(FIRTINA_METIN.su.bastiKapali);
    expect(giren).toBeLessThanOrEqual(3);
    kostur(w, f.son * HAVA.dilim + 0.2);
    expect(w.firtinaSonuc).toMatchObject({ kalan: 0, gider: 0, yer: 2, kapatilan: 2 });
    expect(sonucCumle(w.firtinaSonuc!)).toBe(FIRTINA_METIN.sonuc.iyi);
    expect(w.kapaliYol).toBeUndefined(); // yol kendiliğinden açılır
  }, 30000);

  it('kapatmak hiçbir binayı yalnız bırakmaz', () => {
    const w = sehir(); hazir(w);
    const kapi = [...w.buildings.values()].map((b) => w.roadAccess(b)).filter((k) => k >= 0), a = kapi[0];
    const once = kapi.filter((k) => w.traffic.yolBul(a, k)).length;
    for (const y of w.suYerleri) w.suKapat(y.no, true);
    expect(kapi.filter((k) => w.traffic.yolBul(a, k)).length).toBe(once);
    const S = w.kapaliYol!;
    if (!S.has(a)) for (const k of kapi.filter((x, n) => n % 9 === 0 && !S.has(x))) expect((w.traffic.yolBul(a, k) ?? []).some((x) => S.has(x))).toBe(false);
  });

  it('tek kıyı yolu olan şehirde o yol seçilmez (kapanırsa yarısı yalnız kalır); ikinci yol yapılınca seçilir', () => {
    const w = new World(5, 64, { flat: true }), t = w.terrain, N = w.size;
    for (let j = 0; j <= 27; j++) for (let i = 0; i <= N; i++) t.heights[j * (N + 1) + i] = t.waterLevel - 0.7;
    for (let j = 28; j <= N; j++) for (let i = 0; i <= N; i++) t.heights[j * (N + 1) + i] = t.waterLevel + (i > 20 && i < 40 && j < 31 ? 0.2 : 0.9);
    new MapEditor(t, w.seed).retile(0, 0, N - 1, N - 1);
    w.version.terrain++;
    let y = 28;
    while (t.tiles[y * N + 30] === Tile.Water) y++;
    const yol = (i0: number, i1: number, j: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);
    w.money = 1e6;
    w.placeRoads(yol(8, 52, y), 1);
    for (const i0 of [8, 44]) { w.zoneTiles(yol(i0, i0 + 8, y + 1), Zone.Residential); for (let i = i0; i <= i0 + 8; i++) w.placeBuilding(i, y + 1, 1); }
    expect(w.buildings.size).toBeGreaterThan(10);
    expect(yol(24, 36, y).every(([i, j]) => alcakYol(w, j * N + i))).toBe(true);
    expect(suYerleri(w)).toEqual([]);
    for (const i of [18, 42]) w.placeRoads(Array.from({ length: 9 }, (_, q) => [i, y + q] as [number, number]), 1);
    w.placeRoads(yol(18, 42, y + 8), 1);
    expect(suYerleri(w).length).toBeGreaterThan(0);
  });

  it('kar fırtınası, bayram, küçük yaş, serbest oyun ve kapalı anahtarda su basmaz', () => {
    const w = sehir(), k = bul(w, (f) => f.kar);
    git(w, k.bas * HAVA.dilim + 3); w.step();
    expect(w.suda).toBeUndefined(); expect(w.suBilinen).toEqual([]);
    const o = bul(w, (f) => !f.kar && ozelGun(w, f));
    git(w, o.bas * HAVA.dilim + 3); w.step();
    expect(w.suda).toBeUndefined(); expect(w.suBilinen).toEqual([]);
    const f = bul(w, yagmurlu(w));
    git(w, f.bas * HAVA.dilim + 3); w.step();
    expect(w.suda).toBeDefined();
    w.events.yas = 'orta'; w.step(); expect(w.suda).toBeUndefined(); expect(w.firtinaSonuc).toBeNull();
    w.events.yas = 'buyuk'; w.step(); expect(w.suda).toBeDefined();
    w.mode = 'serbest'; w.step(); expect(w.suda).toBeUndefined();
    FIRTINA.su.acik = false;
    const v = sehir(), g = hazir(v);
    kostur(v, g.son * HAVA.dilim + 0.3, () => { if (v.suda || v.kapaliYol) throw new Error('su'); });
    expect(v.suBilinen).toEqual([]); expect(v.firtinaSonuc?.yer ?? 0).toBe(0);
    expect(firtinaVeri(v)?.su).toBeUndefined();
  }, 30000);

  it('uydu ve teknoloji merkezi yokken yerler ancak fırtına başlayınca bilinir', () => {
    const w = sehir(false);
    for (const [k, b] of [...w.buildings]) if (b.service === 'teknoloji') w.buildings.delete(k);
    const f = hazir(w, 2);
    expect(w.suBilinen).toEqual([]);
    git(w, f.bas * HAVA.dilim + 0.5); w.step();
    expect(w.suBilinen.length).toBe(2);
  });

  it('kart: yer başına Göster ve Kapat; karar kayıtta ve geri alda kalır', () => {
    const w = sehir(), f = hazir(w), [a, b] = w.suYerleri;
    let h = firtinaHtml(firtinaVeri(w)!);
    expect(h).toContain(`data-sugit="${a.no}"`);
    expect(h).toContain(`data-su="${a.no}" data-on="1"`);
    const g = new GeriAl();
    g.before(w); w.placeRoads([[2, 2], [3, 2]], 1); g.commit(w);
    expect(w.suKapat(a.no, true)).toBe(true);
    expect(w.suKapat(-5, true)).toBe(false);
    h = firtinaHtml(firtinaVeri(w)!);
    expect(h).toContain(`data-su="${a.no}" data-on="0"`);
    const u = g.undo(w)!;
    u.events.yas = 'buyuk'; u.step();
    expect([...u.kapaliYol!]).toEqual(a.kareler);
    kostur(w, f.bas * HAVA.dilim + 6);
    const kalan = w.suKalan.length;
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    y.events.yas = 'buyuk'; y.step();
    expect([...y.kapaliYol!]).toEqual(a.kareler);
    expect(y.suYerleri.map((x) => x.no)).toEqual([a.no, b.no]);
    expect(y.suKalan.length).toBeGreaterThanOrEqual(kalan);
    expect(w.suKapat(a.no, false)).toBe(true);
    expect(w.kapaliYol).toBeUndefined();
  }, 30000);

  it('kapalı yoldaki durak fırtına boyunca atlanır, sonra geri gelir', () => {
    const w = sehir(); hazir(w);
    const y = w.suYerleri[0], k = y.kareler[2];
    w.otobus[k] = 1; w.version.roads++; w.step();
    const var_ = () => w.otobusTurlari().some((t) => t.includes(k));
    const once = var_();
    w.suKapat(y.no, true); expect(var_()).toBe(false);
    w.suKapat(y.no, false); expect(var_()).toBe(once);
  });
});
