import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { HIZMETLER } from '../src/data/hizmetler';
import { OYLAMA, OYLAMA_METIN } from '../src/data/vatandas';
import { buildDemoCity } from '../src/sim/demo';
import { mahalleler } from '../src/sim/mahalle';
import { oylamaAlani, oylamaBaslat, oylamaSaat, oylamaYeri } from '../src/sim/vatandas';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Birbirinden uzak iki semt (aradaki orta nokta boş). */
function ikiSemt() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(2, 10, 60), 2);
  for (const i of [8, 48]) { w.zoneTiles(row(i, 9, 8), Zone.Residential); for (let k = 0; k < 8; k++) w.placeBuilding(i + k, 9, 1); }
  return w;
}
const sonuc = (w: World) => { w.oylama = oylamaBaslat(w)!; w.tick = w.oylama.bit; oylamaSaat(w); return w.oylama!; };

describe('oylama tek mahallede (SORULAR 277)', () => {
  it('yalnızca o mahallenin evleri oy verir, sıradaki oylama öteki mahallede olur', () => {
    const w = ikiSemt(), a = oylamaBaslat(w)!;
    expect(a.mahalle!.ev).toBe(8);
    expect(a.oy.reduce((x, y) => x + y, 0)).toBe(8);
    w.sonOyMahalle = a.mahalle!.no;
    for (let g = 0; g < 6; g++) { w.tick += 3600; expect(oylamaBaslat(w)!.mahalle!.no).not.toBe(a.mahalle!.no); }
  });

  it('gösterilen yer çerçevenin içinde ve gerçekten kurulur; kurulunca söz tutulur', () => {
    const w = ikiSemt(), o = sonuc(w), id = o.secenek[o.kazanan!];
    expect(oylamaAlani(w, o.mahalle!.kare).has(w.idx(...o.yer!))).toBe(true);
    expect(o.yer).toEqual(oylamaYeri(w, o.mahalle!.kare, id));
    const y = w.hizmetYeri(...o.yer!, id);
    expect(w.placeService(y.i, y.j, id, y.yon)).toBe(true);
    oylamaSaat(w);
    expect(w.oylama).toBeNull();
    expect(w.oylamaYapildi).toBe(1);
  });

  it('öteki semte kurulan sayılmaz: bir kez hatırlatılır, oylama sürer (kayıttan sonra da)', () => {
    const w0 = ikiSemt(); sonuc(w0);
    const w = World.fromSave(JSON.parse(JSON.stringify(w0.toSave()))), o = w.oylama!, id = o.secenek[o.kazanan!];
    expect(o.mahalle).toEqual(w0.oylama!.mahalle);
    const uzak = o.mahalle!.kare[0] % 64 < 32 ? 50 : 10;
    const y = w.hizmetYeri(uzak, 11, id);
    expect(w.placeService(y.i, y.j, id, y.yon), HIZMETLER[id].ad).toBe(true);
    const say = () => w.events.news.filter((n) => n.text === OYLAMA_METIN.uzak).length;
    oylamaSaat(w); oylamaSaat(w);
    expect(w.oylama).not.toBeNull();
    expect(say()).toBe(1);
    expect(w.oylamaYapildi).toBe(0);
  });

  it('plan bölgesi kendi adıyla oy verir', () => {
    const w = ikiSemt(), no = w.plan.yeni('Lale Mahallesi', 0);
    w.plan.boya([...row(48, 9, 8), ...row(48, 11, 8)], no);
    w.sonOyMahalle = oylamaBaslat(w)!.mahalle!.no;
    const adlar = new Set([oylamaBaslat(w)!.mahalle!.ad]);
    w.sonOyMahalle = oylamaBaslat(w)!.mahalle!.no;
    adlar.add(oylamaBaslat(w)!.mahalle!.ad);
    expect(adlar).toEqual(new Set(['Lale Mahallesi', '1. mahalle']));
  });

  it('eski kayıttaki mahallesiz oylama eskisi gibi biter', () => {
    const w = ikiSemt();
    OYLAMA.mahalle.acik = false;
    try { sonuc(w); } finally { OYLAMA.mahalle.acik = true; }
    expect(w.oylama!.mahalle).toBeUndefined();
    const o = w.oylama!, id = o.secenek[o.kazanan!], y = w.hizmetYeri(30, 11, id);
    expect(w.placeService(y.i, y.j, id, y.yon)).toBe(true);
    oylamaSaat(w);
    expect(w.oylamaYapildi).toBe(1);
  });

  it('deneme şehrinde her mahallede oylanacak şey var', () => {
    const w = buildDemoCity();
    expect(w.oylama?.mahalle).toBeDefined();
    const gorulen = new Set<string>(), n = mahalleler(w).length;
    for (let g = 0; g < 60; g++) { w.tick += 3600; const o = oylamaBaslat(w)!; w.sonOyMahalle = o.mahalle!.no; gorulen.add(o.mahalle!.ad); }
    expect(gorulen.size).toBeGreaterThan(n * 0.6);
  });
});
