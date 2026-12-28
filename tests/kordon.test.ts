import { afterEach, describe, expect, it } from 'vitest';
import { KORDON } from '../src/data/kordon';
import { SUSLAR, susVar } from '../src/data/suslar';
import { DecorView } from '../src/render/decorView';
import { kordonCiz, KordonSerit } from '../src/render/kordonCizim';
import { kordonEgri, kordonPlani } from '../src/sim/kordon';
import { Tile } from '../src/sim/terrain';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

type U = [number, number];
/** İstanbul haritasında, planı kesintisiz olan bir kıyı parçası. */
let hazir: [U, U] | null = null;
function uclar(): [U, U] {
  if (hazir) return hazir;
  const w = new World(42, 64, { map: 'istanbul' }), N = w.size, l: number[] = [];
  for (let k = 0; k < N * N; k++) if (w.canDecor(k % N, Math.floor(k / N), 'kiyi')) l.push(k);
  const ij = (k: number): U => [k % N, Math.floor(k / N)];
  for (const a of l) for (const b of l) {
    const d = Math.hypot((a % N) - (b % N), Math.floor(a / N) - Math.floor(b / N));
    if (a >= b || d < 12 || d > 14) continue;
    const p = kordonPlani(w, ij(a), ij(b), false);
    if (p.hat.length > 14 && p.hat.length < 26 && p.tas.length === p.hat.length && p.sus.some(([, id]) => id === 'cicek')) return (hazir = [ij(a), ij(b)]);
  }
  throw new Error('kıyı yok');
}
const yeni = () => new World(42, 64, { map: 'istanbul' });
const adet = (w: World) => w.ground.filter(Boolean).length;

describe('kordon (SORULAR 267)', () => {
  afterEach(() => { KORDON.acik = true; });

  it('hat kıyıyı izler, kareler kenar kenara değer, suya taş konmaz', () => {
    const w = yeni(), N = w.size, [a, b] = uclar(), p = kordonPlani(w, a, b, false), l = new Set(p.hat);
    for (const k of p.hat) expect(w.terrain.tiles[k]).not.toBe(Tile.Water);
    const gor = new Set([p.hat[0]]), yol = [p.hat[0]];
    while (yol.length) { const k = yol.pop()!; for (const m of [k + 1, k - 1, k + N, k - N]) if (l.has(m) && !gor.has(m)) { gor.add(m); yol.push(m); } }
    expect(gor.size).toBe(l.size);
  });

  it('fiyat parçaların toplamıdır, para yetmezse hiçbir şey kurulmaz, geri al tek adımda kaldırır', () => {
    const w = yeni(), [a, b] = uclar(), p = kordonPlani(w, a, b, false);
    w.butceliyeGec();
    const top = p.tas.length * SUSLAR.kordon.fiyat + p.sus.reduce((n, [, id]) => n + SUSLAR[id].fiyat, 0);
    expect(w.kordonFiyat(p)).toBe(top);
    w.money = top - 1;
    expect([w.placeKordon(a, b), adet(w), w.money]).toEqual([0, 0, top - 1]);
    w.money = 5000;
    const g = new GeriAl(); g.before(w);
    expect(w.placeKordon(a, b)).toBe(p.tas.length + p.sus.length);
    g.commit(w);
    expect(w.money).toBe(5000 - top);
    const e = g.undo(w)!;
    expect([adet(e), e.decor.filter(Boolean).length, e.money]).toEqual([0, 0, 5000]);
  });

  it('ikinci kez çizmek yeni taş ve fener istemez; Sade yalnızca fener dizer', () => {
    const w = yeni(), [a, b] = uclar();
    w.placeKordon(a, b);
    const p = kordonPlani(w, a, b, false);
    expect(p.sus.filter(([, id]) => id === 'lamba' || id === 'bank')).toEqual([]);
    const s = kordonPlani(yeni(), a, b, true);
    expect(new Set(s.sus.map(([, id]) => id))).toEqual(new Set(['lamba']));
  });

  it('yol, plaj, meydan ve başka süse dokunmaz; kıyı taşının yerine geçer', () => {
    const w = yeni(), N = w.size, [a, b] = uclar(), h = kordonPlani(w, a, b, false).hat.filter((k) => w.canDecor(k % N, Math.floor(k / N), 'kiyi'));
    const ij = (k: number): U => [k % N, Math.floor(k / N)];
    w.placeDecor([ij(h[2])], 'plaj'); w.placeDecor([ij(h[5])], 'kiyi'); w.placeDecor([ij(h[7])], 'cesme'); w.placeRoads([ij(h[9])], 1);
    w.placeKordon(a, b);
    expect(w.groundAt(...ij(h[2]))).toBe('plaj');
    expect(w.groundAt(...ij(h[5]))).toBe('kordon');
    expect(w.decorAt(...ij(h[7]))).toBe('cesme');
    expect(w.isRoad(...ij(h[9]))).toBe(true);
    expect(w.groundAt(...ij(h[9]))).toBeNull();
  });

  it('kıyıdan uzakta çizilmez', () => {
    const w = new World(42, 64, { flat: true });
    expect(kordonPlani(w, [20, 20], [30, 20], false).neden).toBe('kiyida');
    expect(w.placeKordon([20, 20], [30, 20])).toBe(0);
  });

  it('kayıtta kalır; ortadan bir kare silinince eğri ikiye ayrılır, hiçbir sayı bozulmaz', () => {
    const w = yeni(), [a, b] = uclar(), N = w.size;
    w.placeKordon(a, b);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.ground).toEqual(w.ground);
    const parca = (x: World) => {
      const e = kordonEgri(x), k2 = new Map<number, number>([...e.dugum.keys()].map((k) => [k, k]));
      const kok = (k: number): number => (k2.get(k) === k ? k : kok(k2.get(k)!));
      for (const [p, q] of e.kenar) k2.set(kok(p), kok(q));
      return new Set([...e.dugum.keys()].map(kok)).size;
    };
    expect(parca(y)).toBe(1);
    const orta = kordonPlani(yeni(), a, b, false).hat, k = orta[7];
    for (const m of [k, k + 1, k - 1, k + N, k - N, k + N + 1, k + N - 1, k - N + 1, k - N - 1]) while (y.ground[m]) y.bulldozeTop([[m % N, Math.floor(m / N)]]);
    expect(parca(y)).toBeGreaterThan(1);
    for (const p of kordonEgri(y).dugum.values()) for (const v of Object.values(p)) expect(Number.isFinite(v)).toBe(true);
  });

  it('çizim: üst yüz yukarı bakar, arazinin altına girmez, kare başına üçgen sınırı aşılmaz', () => {
    const w = yeni(), [a, b] = uclar();
    w.placeKordon(a, b);
    const s = new KordonSerit(w);
    let ters = 0, alan = 0;
    const n = kordonCiz(w, s, ([p, q, r], _i, _j, yuz) => {
      if (yuz === 'duvar') return;
      const y = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
      if (y < -1e-9) ters++;
      alan += y / 2;
    });
    expect(ters).toBe(0);
    expect(n / s.egri.dugum.size).toBeLessThan(130);
    expect(alan / s.egri.dugum.size).toBeGreaterThan(0.7);
    expect(() => new DecorView(w)).not.toThrow();
  });

  it('tek kare ve küçük ada: çizim bozulmaz', () => {
    const w = yeni(), [a] = uclar();
    expect(w.placeKordon(a, a)).toBeGreaterThan(0);
    expect(kordonCiz(w, new KordonSerit(w), () => {})).toBeGreaterThan(0);
    const u = new World(42, 64, { flat: true }), N = u.size;
    for (let j = 18; j < 27; j++) for (let i = 18; i < 27; i++) if (i < 21 || i > 23 || j < 21 || j > 23) u.terrain.tiles[j * N + i] = Tile.Water;
    u.placeKordon([21, 21], [23, 23]); u.placeKordon([23, 23], [21, 21]);
    expect(kordonCiz(u, new KordonSerit(u), (v) => { for (const p of v) expect(p.every(Number.isFinite)).toBe(true); })).toBeGreaterThan(0);
  });

  it('fenere ve banka dokununca onun karesi seçilir (eğri kareden kayık olsa da)', () => {
    const w = yeni(), [a, b] = uclar(), N = w.size;
    w.placeKordon(a, b);
    const s = new KordonSerit(w);
    let n = 0;
    for (const [k, p] of s.egri.dugum) {
      const id = w.decorAt(k % N, Math.floor(k / N));
      if (id !== 'lamba' && id !== 'bank') continue;
      const o = id === 'lamba' ? KORDON.yari - 0.2 : -(KORDON.yari - 0.22);
      const x = p.x + p.nx * o, z = p.z + p.nz * o, m = w.idx(Math.floor(x), Math.floor(z)), bulunan = s.kare(x, z);
      if (bulunan === k) n++;
      else expect(m !== k && !!w.decor[m]).toBe(true); // yalnızca arkadaki süs daha yakınsa
    }
    expect(n).toBeGreaterThan(4);
  });

  it('kapatma anahtarı düğmeleri gizler, kurulu kordon kalır', () => {
    const w = yeni(), [a, b] = uclar();
    w.placeKordon(a, b);
    KORDON.acik = false;
    expect([susVar('kordon', 'istanbul'), susVar('kordonSade', 'vadi'), susVar('kiyi', 'vadi')]).toEqual([false, false, true]);
    expect(new KordonSerit(w).bos).toBe(false);
  });
});
