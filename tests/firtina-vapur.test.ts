import { afterEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { VAPUR } from '../src/data/raylar';
import { GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile, tileAt } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { hatNokta } from '../src/sim/vapur';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { durakAnahtar, ISKELE } from '../src/sim/yolcu';
import { firtinaHtml, firtinaVeri } from '../src/ui/firtinaKart';

const git = (w: World, saat: number) => { w.tick = Math.round((saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const satir = (i0: number, i1: number, j: number) => Array.from({ length: i1 - i0 + 1 }, (_, k) => [i0 + k, j] as [number, number]);
/** Batıda evler, doğuda dükkânlar, arada köprüsüz su; `en`: suyun genişliği (uzun hatta üç vapur işler). */
function bogaz(en = 8) {
  const w = new World(5, 96, { flat: true }), t = w.terrain, N = w.size, s0 = 22;
  for (let j = 0; j <= N; j++) for (let i = s0; i < s0 + en; i++) t.heights[j * (N + 1) + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, N - 1, N - 1);
  w.version.terrain++;
  let bat = s0 + 1, dog = s0 + en - 2;
  while (tileAt(t, bat, 30) === Tile.Water) bat--;
  while (tileAt(t, dog, 30) === Tile.Water) dog++;
  w.placeRoads(satir(bat - 12, bat - 1, 30), 2); w.placeRoads(satir(dog + 1, dog + 12, 30), 2);
  expect(w.placeVapur([bat, 30], [dog, 30])).toBeTruthy();
  w.zoneTiles(satir(bat - 7, bat - 1, 29), Zone.Residential); w.zoneTiles(satir(dog + 1, dog + 7, 29), Zone.Commercial);
  for (let q = 1; q <= 7; q++) { w.placeBuilding(bat - q, 29, 3); w.placeBuilding(dog + q, 29, 3); }
  w.mode = 'simulasyon'; w.events.yas = 'buyuk'; w.rekor = FIRTINA.nufus; w.money = 1e6;
  return { w, a: durakAnahtar(bat + 30 * N, ISKELE) };
}
/** Sabah ya da öğle başlayan bir fırtına (yolcu olsun). */
function gunduz(w: World): Firtina {
  for (let d = 48; ;) { const f = siradakiFirtina(w, d)!; if (f.bas % 4 === 1 || f.bas % 4 === 2) return f; d = f.son; git(w, d * HAVA.dilim); }
}
const saatOf = (w: World) => (w.day - 1) * 24 + w.hour;
const kostur = (w: World, son: number, her: () => void = () => {}) => { while (saatOf(w) < son) { w.step(); her(); } };
afterEach(() => { FIRTINA.vapur.acik = true; });

describe('fırtınada vapur (SORULAR 262, 2. adım)', () => {
  it('vapur iskeleye varıp bekler, sonra tarifesinden sürer; hiç sıçramaz, yan yana durur', () => {
    const { w } = bogaz(60), f = gunduz(w), S = w.vapurSefer;
    expect(S.hatlar[0].sayi).toBe(3);
    git(w, f.bas * HAVA.dilim - 2);
    const son = new Map<number, [number, number, number]>();
    let sicrama = 0, kayma = 0, yan = 0;
    const tur = 2 * (S.hatlar[0].len / VAPUR.hiz + VAPUR.bekle) * 10;
    let duran = 0;
    kostur(w, f.son * HAVA.dilim + tur / TICKS_PER_HOUR + 1, () => {
      const l = S.yerler(w.tick / 10);
      for (const v of l) {
        const [x, z] = hatNokta(v.h, v.d), e = son.get(v.no), y = v.yanas ?? 0;
        if (e) { sicrama = Math.max(sicrama, Math.hypot(x - e[0], z - e[1])); kayma = Math.max(kayma, Math.abs(y - e[2])); }
        son.set(v.no, [x, z, y]);
        yan = Math.max(yan, y);
      }
      if (l.every((v) => v.iskele >= 0)) { duran++; expect(new Set(l.map((v) => `${v.iskele}.${v.yanas}`)).size).toBe(3); }
    });
    expect(sicrama).toBeLessThan(VAPUR.hiz * 0.1 + 0.01);
    expect(kayma).toBeLessThan(0.1);
    expect(yan).toBe(1);
    expect(duran).toBeGreaterThan(600);
    FIRTINA.vapur.acik = false; // sefer sürerken tarife hiç bozulmamış
    const l = S.yerler(w.tick / 10).map((v) => [v.no, v.d]);
    const { w: w2 } = bogaz(60); w2.tick = w.tick;
    expect(l).toEqual(w2.vapurSefer.yerler(w2.tick / 10).map((v) => [v.no, v.d]));
  });

  it('fırtınada içeride ve iskelede kimse kalmaz, sonra yolcular yine biner', () => {
    const { w, a } = bogaz(), f = gunduz(w), y = w.traffic.yolcular;
    git(w, f.bas * HAVA.dilim - 3);
    let once = 0, icerde = 0, bekleyen = 0, pay = 0;
    kostur(w, f.bas * HAVA.dilim, () => { once = Math.max(once, y.bekleyen(a) + y.icinde.length); pay = Math.max(pay, w.traffic.vapurShare); });
    expect(once).toBeGreaterThan(0);
    expect(pay).toBeGreaterThan(0);
    kostur(w, f.son * HAVA.dilim - 0.1, () => { if (saatOf(w) > f.bas * HAVA.dilim + 2) { icerde += y.icinde.length; bekleyen = Math.max(bekleyen, y.bekleyen(a)); } });
    expect(icerde).toBe(0);
    expect(bekleyen).toBeLessThanOrEqual(1);
    expect(w.traffic.vapurShare).toBe(0);
    expect(w.traffic.durakTalep.bilgi(a).hal).toBe('firtina');
    kostur(w, Math.ceil(f.son / 4) * 24 + 11);
    expect(w.traffic.vapurShare).toBeGreaterThan(0);
    expect(y.bugunBinen(a)).toBeGreaterThan(0);
  });

  it('önceden durdurulursa kimse ıslanmaz; durdurulmazsa refah bir gün 2 puan düşer; kayıt korur', () => {
    const dene = (durdur: boolean) => {
      const { w } = bogaz(), f = gunduz(w), haber: string[] = [];
      const topla = () => { for (const h of w.events.news.splice(0)) haber.push(h.text); };
      git(w, f.bas * HAVA.dilim - 7); w.events.news.length = 0;
      kostur(w, f.bas * HAVA.dilim - 3, topla);
      if (durdur) { expect(w.vapurDurdur(true)).toBe(true); expect(w.vapurKapali).toBe(true); }
      kostur(w, f.bas * HAVA.dilim + 1.1, topla);
      return { w, f, haber, topla };
    };
    const iyi = dene(true), kotu = dene(false), V = FIRTINA_METIN.vapur;
    expect(iyi.w.refah.parcalar.some((p) => p.id === 'firtina')).toBe(false);
    expect(iyi.haber.some((h) => h.endsWith(V.onceden))).toBe(true);
    expect(kotu.w.refah.parcalar.find((p) => p.id === 'firtina')?.puan).toBe(-FIRTINA.vapur.islak);
    expect(kotu.haber.some((h) => h.endsWith(V.kaptan))).toBe(true);
    expect(iyi.w.vapurDurdur(false)).toBe(false); // fırtına sürerken açılmaz
    // Kayıttan açınca karar ve etki durur, ikinci kez ıslanılmaz
    const r = World.fromSave(iyi.w.toSave()); r.events.yas = 'buyuk';
    expect(r.vapurDur).toBe(iyi.f.bas);
    r.step(); expect(r.vapurKapali).toBe(true); expect(r.islakBitis).toBe(0);
    const k = World.fromSave(kotu.w.toSave()); k.events.yas = 'buyuk';
    const bitis = kotu.w.islakBitis;
    k.step(); expect(k.islakBitis).toBe(bitis);
    kostur(kotu.w, (bitis / TICKS_PER_HOUR) + GUN.baslangicSaat + 1, kotu.topla);
    expect(kotu.w.refah.parcalar.some((p) => p.id === 'firtina')).toBe(false);
    expect(kotu.haber.some((h) => h.endsWith(V.acildi))).toBe(true);
    kostur(iyi.w, iyi.f.son * HAVA.dilim + 0.1);
    expect([iyi.w.vapurDur, iyi.w.vapurKapali]).toEqual([-1, false]);
  });

  it('geri al bekleyen vapuru ve kararı bozmaz', () => {
    const { w } = bogaz(), f = gunduz(w), g = new GeriAl();
    git(w, f.bas * HAVA.dilim - 5); w.step();
    w.vapurDurdur(true);
    kostur(w, f.bas * HAVA.dilim - 1);
    g.before(w); w.placeRoads(satir(4, 6, 60), 1); g.commit(w);
    const yer = (x: World) => x.vapurSefer.yerler(x.tick / 10).map((v) => [v.no, v.d, v.iskele]), once = yer(w), w2 = g.undo(w)!;
    expect(w2.vapurDur).toBe(f.bas);
    expect(yer(w2)).toEqual(once);
  });

  it('kart: durdur, başlat, fırtınada yalnızca cümle; vapuru olmayan şehirde satır yok', () => {
    const { w } = bogaz(), f = gunduz(w);
    git(w, f.bas * HAVA.dilim - 5);
    expect(firtinaHtml(firtinaVeri(w)!)).toContain('data-vapur="1"');
    w.vapurDurdur(true);
    expect(firtinaHtml(firtinaVeri(w)!)).toContain('data-vapur="0"');
    git(w, f.bas * HAVA.dilim + 1);
    expect(firtinaHtml(firtinaVeri(w)!)).not.toContain('data-vapur');
    expect(firtinaHtml(firtinaVeri(w)!)).toContain(FIRTINA_METIN.vapur.bekliyor);
    w.vapurlar = []; w.vapurYenile();
    expect(firtinaVeri(w)!.vapur).toBeUndefined();
  });

  it('kapalıyken vapur fırtınada da işler, uyarı kartında vapur satırı yok', () => {
    FIRTINA.vapur.acik = false;
    const { w, a } = bogaz(), f = gunduz(w);
    git(w, f.bas * HAVA.dilim - 1);
    let durdu = 0;
    kostur(w, f.bas * HAVA.dilim + 4, () => { if (w.vapurKapali) durdu++; });
    expect(durdu).toBe(0);
    expect(w.islakBitis).toBe(0);
    expect(w.traffic.yolcular.bugunBinen(a)).toBeGreaterThan(0);
    expect(firtinaVeri(w)!.vapur).toBeUndefined();
  });

  it('deneme şehrinde fırtına boyunca oyun akar, durak ağı ölçüsü değişmez', () => {
    const w = buildDemoCity(); w.events.yas = 'buyuk'; w.mode = 'simulasyon';
    const f = gunduz(w);
    git(w, f.bas * HAVA.dilim - 1); w.step();
    const ag = { ...w.traffic.durakAgi };
    kostur(w, f.bas * HAVA.dilim + 1);
    expect(w.vapurKapali).toBe(true);
    expect(w.traffic.durakAgi.durak).toBe(ag.durak);
  });
});
