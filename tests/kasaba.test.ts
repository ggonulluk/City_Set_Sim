import { afterEach, describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';
import { KASABA } from '../src/data/kasaba';

const AY = 24 * TICKS_PER_HOUR;
const kare = (i: number, j: number, n: number, m: number): [number, number][] => Array.from({ length: n * m }, (_, k) => [i + (k % n), j + Math.floor(k / n)]);
/** Bol arsası ve işi olan boş kasaba. */
function kur(sinir = true) {
  const w = new World(5, 64, { flat: true }); w.terrain.trees = []; w.mode = 'simulasyon'; w.yardimSec('sim'); w.events.yas = 'buyuk'; w.money = 1e6;
  if (sinir) w.gelis = { hak: 0, ay: 0, geldi: 0 };
  for (const j of [20, 27, 34]) w.placeRoads(kare(4, j, 50, 1), 1);
  w.placeRoads(kare(4, 20, 1, 15), 1);
  w.zoneTiles(kare(6, 21, 46, 6), Zone.Residential); w.zoneTiles(kare(6, 28, 23, 6), Zone.Commercial); w.zoneTiles(kare(29, 28, 23, 6), Zone.Industrial);
  return w;
}
const yuru = (w: World, tik: number) => { for (let t = 0; t < tik; t++) w.step(); return w; };
afterEach(() => { KASABA.acik = true; });

describe('kasaba dönemi (SORULAR 294)', () => {
  it('ilk kişiler hemen, sonrakiler sırayla gelir; sınırsız şehir çok daha hızlıdır', () => {
    const w = yuru(kur(), AY / 2), hizli = yuru(kur(false), AY / 2);
    expect(w.population).toBeGreaterThanOrEqual(KASABA.bas);
    expect(w.population).toBeLessThanOrEqual(KASABA.bas + (KASABA.taban + KASABA.oran * w.population) / 2 + KASABA.birik + 12);
    expect(hizli.population).toBeGreaterThan(w.population * 2);
    expect(w.gelisBilgi()!.geldi).toBeGreaterThan(0); expect(w.gelisBilgi()!.yer).toBe(true);
  });

  it('kapalıyken, Serbest Kur’da ve 5-8 yaşta şehir eskisiyle birebir aynı büyür', () => {
    const iz = (w: World) => [...yuru(w, 1200).buildings.keys()].join();
    const eski = iz(kur(false));
    KASABA.acik = false; expect(iz(kur())).toBe(eski); KASABA.acik = true;
    const k = kur(); k.events.yas = 'kucuk'; const k0 = kur(false); k0.events.yas = 'kucuk'; expect(iz(k)).toBe(iz(k0));
    const s = kur(); s.mode = 'serbest'; const s0 = kur(false); s0.mode = 'serbest'; expect(iz(s)).toBe(iz(s0));
  });

  it('arsa yetiyorken aileler yolda denir, iş yoksa asıl neden görünür', () => {
    const w = yuru(kur(), 900); w.demand = { r: 0.8, c: 0, i: 0, why: { r: ['isVar'], c: [], i: [] } };
    const bos = kare(6, 21, 46, 6).find(([i, j]) => !w.buildingAt(i, j))!;
    expect(w.bosNeden(...bos)).toBe('yolda');
    w.demand = { r: -0.4, c: 0, i: 0, why: { r: ['isYok'], c: [], i: [] } }; expect(w.bosNeden(...bos)).toBe('isYok');
  });

  it('600 kişiye bir kez ulaşınca kalkar; kayıt ve geri al korur; eski kayıtta yoktur', () => {
    const w = yuru(kur(), 900), y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.gelis!.geldi).toBe(w.gelis!.geldi); expect(y.gelis!.hak).toBeCloseTo(w.gelis!.hak, 1);
    const d = JSON.parse(JSON.stringify(w.toSave())); delete d.gelis; expect(World.fromSave(d).gelisBilgi()).toBeNull();
    const g = new GeriAl(); g.before(w); w.money -= 1; g.commit(w); const once = w.population; yuru(w, 900); const u = g.undo(w)!;
    expect(w.population).toBeGreaterThan(once); expect(u.gelis!.hak).toBeCloseTo(w.gelis!.hak + w.population - u.population);
    w.rekor = KASABA.bitis; expect(w.gelisSinirli).toBe(false);
  });

  it('kurulu serbest şehir bütçeli oyuna geçerken yavaşlamaz', () => {
    const w = kur(); w.mode = 'serbest'; yuru(w, 900); w.butceliyeGec(); expect(w.gelis).toBeNull();
    const b = kur(); b.mode = 'serbest'; b.butceliyeGec(); expect(b.gelis).not.toBeNull();
  });
});
