import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { EKONOMI } from '../src/data/ekonomi';
import { BUTCE_NEDEN } from '../src/data/butceRapor';
import { REFAH } from '../src/data/refah';
import { GOREVLER } from '../src/data/gorevler';
import { butceNedeni, kasabaIndirimi, vergiKalemleri } from '../src/sim/vergi';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

describe('üç kalemli vergi (Not 144)', () => {
  it('işi olmayan az verir; işçisi olmayan iş yeri az verir; dükkânsız alışveriş yok', () => {
    const V = EKONOMI.vergi;
    const yalnizEv = vergiKalemleri(100, 0, 0, 0, 1);
    expect(yalnizEv.calisan).toBeCloseTo(100 * V.issiz);
    expect(yalnizEv.isyeri + yalnizEv.alisveris).toBe(0);
    const dengeli = vergiKalemleri(100, 35, 45, 20, 1);
    expect(dengeli.calisan).toBeCloseTo(100 * V.calisan);
    expect(dengeli.isyeri).toBeCloseTo((35 * V.ticaret + 45 * V.sanayi));
    expect(dengeli.alisveris).toBeCloseTo(100 * V.alisveris); // 35 × 3 müşteri ≥ 100
    // Fabrika çok, ev az: iş yeri yalnızca dolu işin vergisini verir
    const bosFabrika = vergiKalemleri(50, 0, 100, 0, 1);
    expect(bosFabrika.isyeri).toBeCloseTo(100 * V.sanayi * 0.5);
    // Kademe üçünü birden çarpar
    expect(vergiKalemleri(100, 35, 45, 20, 1.3).toplam).toBeCloseTo(dengeli.toplam * 1.3);
    // Dengeli şehir yalnız ev şehrinden çok daha fazla verir
    expect(dengeli.toplam).toBeGreaterThan(yalnizEv.toplam * 5);
  });

  it('küçük kasaba indirimi 200 kişiye kadar yarı, 500de biter', () => {
    const I = EKONOMI.indirim;
    expect(kasabaIndirimi(0)).toBe(I.oran);
    expect(kasabaIndirimi(I.nufus)).toBe(I.oran);
    expect(kasabaIndirimi((I.nufus + I.bitis) / 2)).toBeCloseTo(I.oran / 2);
    expect(kasabaIndirimi(I.bitis)).toBe(0);
    expect(kasabaIndirimi(5000)).toBe(0);
  });

  it('neden: artıda yok; iş azsa evler iş bekler; ev azsa iş yerleri çalışan bekler; dükkân az; yoksa bakım', () => {
    expect(butceNedeni(10, 100, 0, 0, 0)).toBeNull();
    expect(butceNedeni(-10, 100, 0, 0, 30)).toBe('isBekliyor');
    expect(butceNedeni(-10, 40, 20, 80, 0)).toBe('calisanBekliyor');
    expect(butceNedeni(-10, 100, 5, 90, 10)).toBe('dukkanYok');
    expect(butceNedeni(-10, 100, 35, 50, 15)).toBe('bakimBuyuk');
    for (const s of Object.values(BUTCE_NEDEN.soz)) expect(s).not.toMatch(/\d/);
  });

  it('dünya: yalnız ev şehri eksi, neden kartta ve bir kez haberde; indirim bakımı azaltır', () => {
    const w = new World(5, 64, { flat: true });
    w.mode = 'simulasyon'; w.terrain.trees = []; w.missions.index = GOREVLER.length;
    w.placeRoads(row(10, 30, 30), 1);
    w.zoneTiles(row(10, 29, 30), Zone.Residential);
    for (let k = 0; k < 20; k++) w.placeBuilding(10 + k, 29, 1);
    for (const [i, id] of [[12, 'okul'], [16, 'polis'], [20, 'itfaiye']] as const) w.placeService(i, 31, id);
    const b = w.budgetPerDay();
    expect(b.gelir - b.gider).toBeLessThan(0);
    expect(b.neden).toBe('isBekliyor');
    expect(b.indirimOran).toBe(EKONOMI.indirim.oran);
    expect(b.gider).toBeCloseTo(b.bakim * (1 - EKONOMI.indirim.oran) + b.yol);
    w.events.news.length = 0;
    for (let h = 0; h < 30; h++) { w.tick += TICKS_PER_HOUR; (w as unknown as { economyHour(): void }).economyHour(); }
    const haber = w.events.news.filter((n) => n.soz === BUTCE_NEDEN.soz.isBekliyor);
    expect(haber.length).toBe(1);
  });

  it('serbest modda indirim yok; vergi kademesi bütçeli oyunda refahı etkiler', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    w.placeRoads(row(10, 30, 20), 1);
    w.zoneTiles(row(10, 29, 20), Zone.Residential);
    for (let k = 0; k < 10; k++) w.placeBuilding(10 + k, 29, 1);
    w.placeService(12, 31, 'okul');
    expect(w.budgetPerDay().indirim).toBe(0);
    const vergiParca = () => w.refah.parcalar.find((p) => p.id === 'vergi');
    w.tax = 2;
    expect(vergiParca()).toBeUndefined(); // serbest
    w.mode = 'simulasyon';
    w.tax = 1; expect(vergiParca()).toBeUndefined();
    w.tax = 2; expect(vergiParca()?.puan).toBe(REFAH.vergi[2]);
    w.tax = 0; expect(vergiParca()?.puan).toBe(REFAH.vergi[0]);
    expect(vergiParca()!.ogut).not.toMatch(/\d/);
  });
});
