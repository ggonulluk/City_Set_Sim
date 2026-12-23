import { describe, expect, it } from 'vitest';
import { buildDemoCity } from '../src/sim/demo';
import { World } from '../src/sim/world';
import { GOREVLER } from '../src/data/gorevler';
import { ISTEK, ISTEK_SIRASI, type IstekId } from '../src/data/istekler';
import { findIstek } from '../src/sim/istek';

const yalniz = (w: World, id: IstekId) => { // id dışındakileri geldi say; sona başka biri kalsın
  const g = findIstek(w, ISTEK_SIRASI.filter((x) => x !== id));
  return g?.durum?.id === id ? g : null;
};
const ilerlet = (w: World) => { w.tick += 10; }; // kart ölçümü saniyede bir yenilenir
const kaydet = (w: World) => World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
const daire = ([ci, cj]: [number, number], r: number) => {
  const out: [number, number][] = [];
  for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) if (Math.hypot(i - ci, j - cj) <= r) out.push([i, j]);
  return out;
};

describe('istek görevleri (SORULAR 157, 2. adım)', () => {
  it('boş haritada olmayacak istek gelmez', () => {
    const w = new World(1, 40, { flat: true });
    for (const id of ISTEK_SIRASI) if (id !== 'plan') expect(yalniz(w, id), id).toBeNull();
    expect(yalniz(w, 'plan')).not.toBeNull();
  });

  it('ağaç ve park süsü yalnızca 📍 yerinde sayılır', () => {
    const w = buildDemoCity();
    for (const [id, sus, r] of [['agac', 'susAgaci', ISTEK.agacYaricap], ['park', 'cicek', ISTEK.parkYaricap]] as const) {
      const g = yalniz(w, id)!;
      expect(g, id).not.toBeNull();
      expect(g.olc(w)).toBe(0);
      for (let k = 0; k < 4; k++) w.placeDecor(daire(g.yer!, r), sus); // aynı yere dokundukça çoğalır
      ilerlet(w);
      expect(g.olc(w), id).toBeGreaterThanOrEqual(g.hedef);
    }
  });

  it('plan: yeni bölge açılınca biter', () => {
    const w = buildDemoCity(), g = yalniz(w, 'plan')!;
    expect(g.olc(w)).toBe(0);
    expect(w.plan.yeni('Deneme', 1)).toBeGreaterThan(0);
    ilerlet(w);
    expect(g.olc(w)).toBe(1);
  });

  it('bisiklet: park ile okul bağlanınca biter', () => {
    const w = new World(1, 40, { flat: true });
    w.placeRoads(Array.from({ length: 20 }, (_, k) => [10 + k, 20] as [number, number]), 1);
    expect(w.placeService(12, 21, 'park')).toBeTruthy();
    expect(w.placeService(24, 21, 'okul')).toBeTruthy();
    const g = yalniz(w, 'bisiklet')!;
    expect(g).not.toBeNull();
    w.placeBikes(Array.from({ length: 6 }, (_, k) => [12 + k, 20] as [number, number]));
    ilerlet(w); expect(g.olc(w)).toBe(0); // yarım yol yetmez
    w.placeBikes(Array.from({ length: 16 }, (_, k) => [12 + k, 20] as [number, number]));
    ilerlet(w); expect(g.olc(w)).toBe(1);
    expect(yalniz(w, 'bisiklet')).toBeNull(); // bağlı olan yeniden istenmez
  });

  it('köprü: önerilen türle yeniden çizince biter; komşu yardımı sayılır', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    const g = yalniz(w, 'kopru')!;
    expect(g).not.toBeNull();
    w.missions.problem = g;
    const e = g.eylem!, [i, j] = g.yer!;
    const su = [...w.kopruAciklik([[i, j]], e.yol!, e.kopru)].map(([k]) => [k % w.size, Math.floor(k / w.size)] as [number, number]);
    expect(w.placeRoads(su, e.yol!, e.kopru)).toBeGreaterThan(0);
    ilerlet(w); expect(g.olc(w)).toBe(1);
  });

  it('otobüs: işaret gelince biter, başka isteğin işareti saymaz', () => {
    const w = buildDemoCity();
    let g = yalniz(w, 'otobus');
    for (let k = 0; k < 3000 && !g; k++) { w.step(); g = yalniz(w, 'otobus'); }
    w.missions.problem = g;
    w.missions.isaret('kopru'); ilerlet(w); expect(g!.olc(w)).toBe(0);
    w.missions.isaret('otobus'); ilerlet(w); expect(g!.olc(w)).toBe(1);
  }, 20000);

  it('örnek mahalle: yalnızca tek eksiği olan mahalle istenir', () => {
    const w = buildDemoCity();
    for (let k = 0; k < 600; k++) w.step();
    const g = yalniz(w, 'ornek');
    if (!g) return; // demo şehrinde böyle mahalle olmayabilir
    expect(g.olc(w)).toBe(g.hedef - 1);
  }, 20000);

  it('sorun ve istek dönüşümlü gelir, aynı istek tur bitmeden tekrarlanmaz', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    const dizi: string[] = [];
    for (let k = 0; k < 20000 && dizi.length < 10; k++) {
      w.step();
      if (w.missions.gecilebilir()) { dizi.push(w.missions.problem!.id); w.missions.gec(); (w.missions as unknown as { mola: number }).mola = 0; }
    }
    expect(dizi.length).toBe(10);
    const istekler = dizi.filter((d) => d.startsWith('istek-'));
    expect(dizi[0].startsWith('istek-')).toBe(false);
    expect(istekler.length).toBeGreaterThanOrEqual(4);
    expect(new Set(istekler).size).toBe(istekler.length);
    for (let k = 1; k < dizi.length; k++) expect(dizi[k].startsWith('istek-') && dizi[k - 1].startsWith('istek-')).toBe(false);
  }, 30000);

  it('kayıt ve geri al ilerlemeyi korur', () => {
    const w = buildDemoCity();
    w.missions.index = GOREVLER.length;
    w.missions.problem = yalniz(w, 'agac');
    const yer = w.missions.problem!.yer!;
    w.placeDecor(w.decorTiles(daire(yer, 5), 'susAgaci').slice(0, 2), 'susAgaci');
    ilerlet(w);
    const once = w.missions.problem!.olc(w);
    expect(once).toBeGreaterThan(0);
    const e = kaydet(w);
    for (let k = 0; k < 20; k++) e.step();
    expect(e.missions.problem?.id).toBe('istek-agac');
    expect(e.missions.problem!.yer).toEqual(yer);
    expect(e.missions.problem!.olc(e)).toBe(once);
    w.missions.gec();
    const s = kaydet(w);
    expect(s.missions.istekler).toEqual(['agac']);
    expect(s.missions.istekSira).toBe(false);
  });
});
