import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { RoadType } from '../src/data/yollar';
import { AKADEMI, AKADEMI_METIN } from '../src/data/akademi';
import { dersAdimBitti, dersEngel, type DersDurum } from '../src/ui/ders';
import { KOY } from '../src/data/koy';
import { KAVSAK_PARCA } from '../src/sim/kavsakParca';

describe('Ulaşım Akademisi dersi (Not 94)', () => {
  it('ders kısa, okunan cümlelerde sayı yok, son adım şehirde denenir', () => {
    const d = AKADEMI.trafik;
    expect(d.adimlar.length).toBeLessThanOrEqual(10);
    expect(d.adimlar[d.adimlar.length - 1].tur).toBe('dene');
    expect(d.adimlar.filter((a) => a.tur === 'dene').length).toBe(1);
    for (const s of [...d.adimlar.map((a) => a.metin), d.bitti, AKADEMI_METIN.kavsakYok, d.gunluk]) expect(s).not.toMatch(/\d/);
  });

  it('dene adımı yeni düzenli kavşak gelince biter, anlatım adımı kendiliğinden bitmez', () => {
    let n = 2;
    const durum: DersDurum = { sudepo: () => 0, sudepoHazir: () => true, isik: () => 0, isiksizVar: () => true, duzenli: () => n, kavsakVar: () => true, ambar: () => 0, koyHazir: () => true, agac: () => 0, cayirVar: () => true };
    const dene = AKADEMI.trafik.adimlar.find((a) => a.tur === 'dene')!;
    const anlat = AKADEMI.trafik.adimlar[0];
    expect(dersAdimBitti(dene, durum, 2)).toBe(false);
    n = 3;
    expect(dersAdimBitti(dene, durum, 2)).toBe(true);
    expect(dersAdimBitti(anlat, durum, 0)).toBe(false);
  });

  it('ders bitince hazır kavşaklar açılır, kayda geçer, ikinci kez sayılmaz', () => {
    const w = new World(1, 48, { flat: true });
    w.placeRoads([[10, 24], [11, 24]], RoadType.Sokak);
    expect(w.placeKavsakParca(KAVSAK_PARCA.Elmas, 24, 24, 0, RoadType.Cadde)).toBe(0);
    expect(w.refused).toBe('akademi');
    expect(w.akademiBitir('trafik')).toBe(true);
    expect(w.akademiBitir('trafik')).toBe(false);
    expect(w.placeKavsakParca(KAVSAK_PARCA.Elmas, 24, 24, 0, RoadType.Cadde)).toBeGreaterThan(0);
    const w2 = World.fromSave(w.toSave());
    expect(w2.akademi.has('trafik')).toBe(true);
  });
});

describe('Tarladan Sofraya dersi (Not 114, 5. aşama)', () => {
  it('kısa, sayısız; son adım ambar kurmak; köy hazır değilse Tamam ile geçilir', () => {
    const d = AKADEMI.tarim;
    expect(d.adimlar.length).toBeLessThanOrEqual(10);
    const dene = d.adimlar[d.adimlar.length - 1];
    expect(dene.tur).toBe('dene');
    for (const s of [...d.adimlar.map((a) => a.metin), d.bitti, d.gunluk, AKADEMI_METIN.koyYok, AKADEMI_METIN.tarimOner]) expect(s).not.toMatch(/\d/);
    let ambar = 1, hazir = false;
    const durum: DersDurum = { sudepo: () => 0, sudepoHazir: () => true, isik: () => 0, isiksizVar: () => true, duzenli: () => 9, kavsakVar: () => true, ambar: () => ambar, koyHazir: () => hazir, agac: () => 0, cayirVar: () => true };
    expect(dersEngel(dene, durum)).toBe(AKADEMI_METIN.koyYok);
    hazir = true;
    expect(dersEngel(dene, durum)).toBe(null);
    expect(dersAdimBitti(dene, durum, 1)).toBe(false); // kavşak sayısı ilgilendirmez
    ambar = 2;
    expect(dersAdimBitti(dene, durum, 1)).toBe(true);
  });

  it('ders biçerdöveri açar; ilk tarlada ders bir kez önerilir', () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(Array.from({ length: 40 }, (_, k) => [6 + k, 30] as [number, number]), 2);
    w.zoneTiles(Array.from({ length: 30 }, (_, k) => [6 + k, 34] as [number, number]), Zone.Residential, 2);
    expect(w.bicerdover).toBe(false);
    w.events.news.length = 0;
    expect(w.placeService(8, 31, 'tarla')).toBe(true);
    expect(w.placeService(12, 31, 'tarla')).toBe(true);
    expect(w.events.news.filter((n) => n.text === AKADEMI_METIN.tarimOner).length).toBe(1);
    expect(w.akademiBitir('tarim')).toBe(true);
    expect(KOY.bicerdoverDers).toBe('tarim');
    expect(w.bicerdover).toBe(true);
    expect(World.fromSave(w.toSave()).bicerdover).toBe(true);
  });
});

describe('su ve akıllı ışık dersleri (Not 94)', () => {
  it.each(['su', 'sinyal'] as const)('%s: kısa, sayısız, son adım denenir', (id) => {
    const d = AKADEMI[id];
    expect(d.adimlar.length).toBeLessThanOrEqual(8);
    expect(d.adimlar.map((a) => a.tur).lastIndexOf('dene')).toBe(d.adimlar.length - 1);
    for (const s of [...d.adimlar.map((a) => a.metin), d.bitti, d.gunluk, AKADEMI_METIN.sudepoYok, AKADEMI_METIN.isiksizYok]) expect(s).not.toMatch(/\d/);
  });

  it('dene adımları kendi ölçüsüyle biter; yapılamıyorsa Tamam ile geçilir', () => {
    let depo = 1, isik = 2, hazir = false;
    const durum: DersDurum = { sudepo: () => depo, sudepoHazir: () => hazir, isik: () => isik, isiksizVar: () => hazir, duzenli: () => 9, kavsakVar: () => true, ambar: () => 9, koyHazir: () => true, agac: () => 9, cayirVar: () => true };
    const su = AKADEMI.su.adimlar.at(-1)!, sinyal = AKADEMI.sinyal.adimlar.at(-1)!;
    expect(dersEngel(su, durum)).toBe(AKADEMI_METIN.sudepoYok);
    expect(dersEngel(sinyal, durum)).toBe(AKADEMI_METIN.isiksizYok);
    hazir = true;
    expect(dersEngel(su, durum)).toBe(null);
    expect(dersAdimBitti(su, durum, 1)).toBe(false);
    expect(dersAdimBitti(sinyal, durum, 2)).toBe(false);
    depo = 2; isik = 3;
    expect(dersAdimBitti(su, durum, 1)).toBe(true);
    expect(dersAdimBitti(sinyal, durum, 2)).toBe(true);
  });

  it('su ekibi sızıntının kaybını yarıya indirir; kaybı tümden silmez', () => {
    const tuketim = (ders: boolean, sizinti: number) => {
      const w = new World(5, 48, { flat: true });
      w.placeRoads(Array.from({ length: 30 }, (_, k) => [6 + k, 20] as [number, number]), 2);
      for (let k = 0; k < 20; k++) w.buildings.set(w.idx(6 + k, 21), { id: 9000 + k, i: 6 + k, j: 21, zone: Zone.Residential, level: 3, facing: 0, variant: 0, bornTick: 0 });
      if (ders) w.akademiBitir('su');
      Object.defineProperty(w, 'sizintiSayisi', { get: () => sizinti });
      w.version.buildings++;
      for (let n = 0; n < 200; n++) w.step();
      return w.supply.su.tuketim / w.population;
    };
    const temiz = tuketim(false, 0), derssiz = tuketim(false, 2), dersli = tuketim(true, 2);
    expect(temiz).toBeGreaterThan(0);
    expect(derssiz / temiz).toBeCloseTo(1.12, 2);
    expect(dersli / temiz).toBeCloseTo(1.06, 2);
  });

  it('su dersinin yeri: yola değen, boyanmamış ve yapının kurulabildiği kare', () => {
    const w = new World(5, 48, { flat: true });
    expect(w.bosHizmetYeri('yagmurdeposu', 20, 20)).toBe(null);
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [6 + k, 20] as [number, number]), 2);
    const y = w.bosHizmetYeri('yagmurdeposu', 20, 20)!;
    expect(w.canService(y[0], y[1], 'yagmurdeposu')).toBe(true);
    expect(w.placeService(y[0], y[1], 'yagmurdeposu')).toBe(true);
  });
});

describe('dene adımının yeri (SORULAR 186, 187)', () => {
  it('ambar halkası şehirdeki ambarı değil, köyde gerçekten kurulabilecek yeri gösterir', () => {
    const w = new World(5, 64, { flat: true });
    w.terrain.trees = [];
    const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
    w.placeRoads(row(5, 30, 54), RoadType.Sokak);
    w.zoneTiles(row(6, 29, 14), Zone.Residential);
    expect(w.koydeBosYer('ambar') === undefined || !w.koyVar()).toBe(true);
    w.zoneTiles([...row(44, 29, 10), ...row(44, 28, 10)], Zone.Residential, 2);
    const y = w.koydeBosYer('ambar')!;
    expect(w.koyYakin(y[0], y[1])).toBe(true);
    expect(y[0]).toBeGreaterThan(38);
    expect(w.placeService(y[0], y[1], 'ambar')).toBe(true);
    expect(w.koydeBosYer('ambar')).not.toEqual(y);
  });
});

