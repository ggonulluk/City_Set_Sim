import { describe, expect, it } from 'vitest';
import { TICKS_PER_HOUR, World, Zone } from '../src/sim/world';
import { katArtanlar, rozetKati, yeniRozetler } from '../src/sim/rozetler';
import { ROZETLER, ROZET_SIRASI } from '../src/data/rozetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(5, 30, 45), 2);
  w.zoneTiles(row(10, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(10 + k, 29, 1);
  for (let n = 0; n < 40; n++) w.step();
  return w;
}

describe('değer rozetleri (Not 56)', () => {
  it('her rozetin tanımı var', () => {
    for (const id of ROZET_SIRASI) expect(ROZETLER[id].ad).toBeTruthy();
  });

  it('su dostu: kuraklıkta kampanya yapılınca', () => {
    const w = town();
    expect(yeniRozetler(w, w.rozetler)).not.toContain('suDostu');
    w.suDostu = 1;
    expect(yeniRozetler(w, w.rozetler)).toContain('suDostu');
  });

  it('saatte bir kazanılır, haber verilir, kayıtta kalır, bir kez kazanılır', () => {
    const w = town();
    w.suDostu = 1;
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetler.has('suDostu')).toBe(true);
    expect(w.events.news.some((h) => h.text.includes('Su Dostu'))).toBe(true);
    expect(yeniRozetler(w, w.rozetler)).not.toContain('suDostu');
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.rozetler.has('suDostu')).toBe(true);
  });

  it('meraklı kaşif: akademi dersi bitince; 4 dersle en üst kata çıkar', () => {
    const w = town();
    expect(rozetKati(w, 'merakli')).toBe(0);
    expect((['trafik', 'su', 'tarim', 'orman', 'sinyal'] as const).map((id) => { w.akademiBitir(id); return rozetKati(w, 'merakli'); })).toEqual([1, 2, 2, 3, 3]);
  });

  it('yeşil filiz: evlerin yanı yeşillenince', () => {
    const w = town();
    expect(w.population).toBeGreaterThanOrEqual(100);
    expect(yeniRozetler(w, w.rozetler)).not.toContain('filiz');
    for (let k = 0; k < 30; k += 3) w.placeDecor([[11 + k, 27]], 'susAgaci');
    w.placeService(20, 31, 'ruzgar');
    expect(yeniRozetler(w, w.rozetler)).toContain('filiz');
  });
});

describe('rozet katları (Not 96)', () => {
  it('aynı işte ilerledikçe rozet kat kat parlar, haber ve günlük yazılır', () => {
    const w = town();
    w.iyiKomsu = 5;
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetKat.get('iyiKomsu')).toBe(1);
    w.iyiKomsu = 15;
    expect(katArtanlar(w, w.rozetKat)).toEqual([['iyiKomsu', 2]]);
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetKat.get('iyiKomsu')).toBe(2);
    expect(w.events.news.some((h) => h.text.includes('bir kat daha parladı'))).toBe(true);
    w.iyiKomsu = 30;
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetKat.get('iyiKomsu')).toBe(3);
    expect(katArtanlar(w, w.rozetKat)).toEqual([]); // en üst kat
  });

  it('ilk kazanışta hak edilen kattan başlar; kat düşmez; kayıtta kalır', () => {
    const w = town();
    w.gonullu = 8;
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetKat.get('gonullu')).toBe(2);
    w.gonullu = 0; // sayaç düşse bile
    expect(rozetKati(w, 'gonullu')).toBe(0);
    for (let n = 0; n < TICKS_PER_HOUR; n++) w.step();
    expect(w.rozetKat.get('gonullu')).toBe(2);
    const b = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(b.rozetKat.get('gonullu')).toBe(2);
    expect(b.rozetToplam).toBe(w.rozetToplam);
  });

  it('eski kayıt: rozetler 1. kat sayılır', () => {
    const w = town();
    const d = JSON.parse(JSON.stringify(w.toSave()));
    d.rozet = ['suDostu'];
    const b = World.fromSave(d);
    expect(b.rozetKat.get('suDostu')).toBe(1);
  });
});
