import { describe, expect, it } from 'vitest';
import { World, Zone, type Building } from '../src/sim/world';
import { KARGO } from '../src/data/kargo';
import { ihtiyacAt } from '../src/sim/ihtiyac';
import { nedenAt } from '../src/sim/neden';
import { IHTIYACLAR } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Kargo yönetimi (Not 37, basit hali): depo + kamyonet sayısı, paket bekleyenler. */
function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(4, 30, 56), 2);
  return w;
}
let id = 1000;
function dukkan(w: World, i: number, j: number, level: 1 | 2 | 3 = 3): number {
  const b: Building = { id: id++, i, j, zone: Zone.Commercial as 2, level, facing: 0, variant: 0, bornTick: 0 };
  const k = w.idx(i, j);
  w.buildings.set(k, b);
  return k;
}
function depo(w: World, i: number): number {
  expect(w.placeService(i, 31, 'kargo')).toBe(true);
  const k = [...w.buildings].find(([, b]) => b.service === 'kargo' && b.i === i)![0];
  return k;
}

describe('kargo yönetimi (Not 37)', () => {
  it('depo yoksa paket isteyen herkes uzak sayılır ve bekler', () => {
    const w = town();
    const a = dukkan(w, 10, 29);
    w.kargoHesap();
    expect(w.kargo.uzak).toBe(1);
    expect(w.paketBekleyen.has(a)).toBe(true);
    expect(w.kargo.istek).toBe(KARGO.istek.ticaret[2]);
  });

  it('kapasite kamyonet × kamyonetBasi; önce yakındakiler alır, kamyonet eklenince hepsi alır', () => {
    const w = town();
    const d = depo(w, 10);
    const n = Math.ceil((KARGO.baslangic * KARGO.kamyonetBasi) / KARGO.istek.ticaret[2]) + 1; // bir fazlası
    const keys = Array.from({ length: n }, (_, k) => dukkan(w, 12 + k, 29));
    w.kargoHesap();
    const s = w.kargo.depolar.get(d)!;
    expect(s.kapasite).toBe(KARGO.baslangic * KARGO.kamyonetBasi);
    expect(s.bekleyen).toBeGreaterThan(0);
    expect(w.paketBekleyen.has(keys[0])).toBe(false); // en yakın
    expect(w.paketBekleyen.has(keys[n - 1])).toBe(true); // en uzak
    expect(w.kargo.teslim).toBeLessThanOrEqual(s.kapasite);
    expect(w.kamyonetAyarla(d, 1)).toBe(true);
    expect(w.kamyonetOf(d)).toBe(KARGO.baslangic + 1);
    expect(w.paketBekleyen.size).toBe(0);
  });

  it('en yakın depoya gider; yarıçap dışı uzak', () => {
    const w = town();
    const d1 = depo(w, 6), d2 = depo(w, 50);
    dukkan(w, 48, 29);
    const uzak = dukkan(w, 30, 10);
    w.kargoHesap();
    expect(w.kargo.depolar.get(d2)!.istek).toBe(KARGO.istek.ticaret[2]);
    expect(w.kargo.depolar.get(d1)!.istek).toBe(0);
    expect(w.kargo.uzak).toBe(1);
    expect(w.paketBekleyen.has(uzak)).toBe(true);
  });

  it('öğüt nedene göre: uzaksa depo kur, kamyonet azsa ekle, depo doluysa bir depo daha (SORULAR 189)', () => {
    const w = town(), d = depo(w, 10);
    dukkan(w, 40, 29);
    const cok = Math.ceil(KARGO.enCok * KARGO.kamyonetBasi / KARGO.istek.ticaret[2]) + 1;
    for (let k = 0; k < cok; k++) dukkan(w, 4 + (k % 12), 24 + Math.floor(k / 12));
    w.kargoHesap();
    const ne = (i: number, j: number) => { const x = ihtiyacAt(w, i, j); return x?.tur === 'ihtiyac' ? x.ne : null; };
    expect(ne(40, 29)).toBe('paketUzak');
    expect(nedenAt(w, 40, 29)!.halka!.r).toBe(KARGO.yaricap);
    const az = [...w.paketBekleyen].filter((k) => k !== w.idx(40, 29)).map((k) => w.buildings.get(k)!);
    expect(az.length).toBeGreaterThan(1);
    for (const b of az) expect(ne(b.i, b.j)).toBe('paketAz');
    expect(nedenAt(w, az[0].i, az[0].j)!.halka).toBeNull();
    // Öğüt işe yarar: kamyonet ekledikçe bekleyen azalır, Sim'deki engel de hemen kalkar
    w.blocked.set(w.idx(az[0].i, az[0].j), 'paket');
    while (w.kamyonetAyarla(d, 1));
    const son = [...w.paketBekleyen].filter((k) => k !== w.idx(40, 29)).map((k) => w.buildings.get(k)!);
    expect(son.length).toBeLessThan(az.length);
    for (const b of son) expect(ne(b.i, b.j)).toBe('paketDolu');
    for (const [k, x] of w.blocked) if (x === 'paket') expect(w.paketBekleyen.has(k)).toBe(true);
    expect(ne(40, 29)).toBe('paketUzak');
  });

  it('kamyonet sayısı sınırlar içinde kalır; kargo olmayan binada değişmez', () => {
    const w = town();
    const d = depo(w, 10);
    for (let k = 0; k < 10; k++) w.kamyonetAyarla(d, 1);
    expect(w.kamyonetOf(d)).toBe(KARGO.enCok);
    expect(w.kamyonetAyarla(d, 1)).toBe(false);
    for (let k = 0; k < 10; k++) w.kamyonetAyarla(d, -1);
    expect(w.kamyonetOf(d)).toBe(KARGO.enAz);
    expect(w.kamyonetAyarla(dukkan(w, 20, 29), 1)).toBe(false);
  });

  it('paket yalnızca Sim yardımında 3. seviye dükkânı bekletir', () => {
    const w = town();
    const k = dukkan(w, 10, 29, 2);
    w.kargoHesap();
    expect(w.paketBekleyen.has(k)).toBe(true);
    const b = w.buildings.get(k)!;
    w.zincirZor = false;
    expect(w.missingNeed(b)).not.toBe('paket');
    w.zincirZor = true;
    expect(IHTIYACLAR[Zone.Commercial][3]).toContain('paket');
    // Diğer ihtiyaçlar karşılanmış sayılsın: yalnızca paket kalınca 'paket' döner
    const eski = IHTIYACLAR[Zone.Commercial][3];
    (IHTIYACLAR[Zone.Commercial] as Record<number, readonly string[]>)[3] = ['paket'];
    try { expect(w.missingNeed(b)).toBe('paket'); } finally { (IHTIYACLAR[Zone.Commercial] as Record<number, readonly string[]>)[3] = eski; }
  });

  it('kayıt kamyonet sayısını korur; bütçede bakım ve gelir', () => {
    const w = town();
    const d = depo(w, 10);
    dukkan(w, 12, 29);
    w.mode = 'simulasyon';
    w.kargoHesap();
    const once = w.budgetPerDay();
    expect(once.kargo).toBe(KARGO.istek.ticaret[2] * KARGO.paketGelir);
    w.kamyonetAyarla(d, 2);
    const sonra = w.budgetPerDay();
    expect(sonra.bakim - once.bakim).toBe(2 * KARGO.kamyonetBakim);
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.kamyonetOf(d)).toBe(KARGO.baslangic + 2);
  });

  it('halkaya kenarı değen depo yetişir, bir kare ötesi yetişmez (SORULAR 298)', () => {
    const w = town(), d = depo(w, 10); // 10-11. sütun
    const sinir = dukkan(w, 25, 31), oteki = dukkan(w, 26, 31); // kenara 13,5 ve 14,5
    w.kargoHesap();
    expect(w.paketBekleyen.has(sinir)).toBe(false); expect(w.paketBekleyen.has(oteki)).toBe(true);
    expect(w.kargo.depolar.get(d)!.istek).toBe(KARGO.istek.ticaret[2]);
    expect(ihtiyacAt(w, 26, 31)).toMatchObject({ ne: 'paketUzak' });
  });

  it('en yakın depo doluysa menzildeki boş depo getirir; ikisi de doluysa kamyonet eklenebilecek depo gösterilir', () => {
    const w = town(), d1 = depo(w, 20), d2 = depo(w, 30);
    w.kamyonetAyarla(d1, -1);
    const n = Math.floor(KARGO.kamyonetBasi / KARGO.istek.ticaret[2]) + 3, keys = Array.from({ length: n }, (_, k) => dukkan(w, 16 + k, 29));
    w.kargoHesap();
    expect(w.paketBekleyen.size).toBe(0); expect(w.kargo.teslim).toBe(w.kargo.istek);
    expect([d1, d2].reduce((s, k) => s + w.kargo.depolar.get(k)!.istek, 0)).toBe(w.kargo.istek);
    w.kamyonetAyarla(d2, -1);
    for (let q = 0; q < 6; q++) w.kamyonetAyarla(d1, 1); // yakın olan en çokta, öbürü bire düşük
    for (let j = 24; j < 29; j++) for (let k = 0; k < 12; k++) keys.push(dukkan(w, 14 + k, j));
    w.kargoHesap();
    const b = keys.find((k) => w.paketBekleyen.has(k) && w.paketNeden(k) === 'paketAz')!;
    expect(b).toBeDefined(); expect(w.idx(w.paketDepoOf(b)!.i, w.paketDepoOf(b)!.j)).toBe(d2);
  });
});
