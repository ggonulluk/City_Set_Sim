import { describe, expect, it } from 'vitest';
import { TICKS_PER_SECOND, World } from '../src/sim/world';
import { GOREVLER, MOLA } from '../src/data/gorevler';
import { YETERLI } from '../src/data/hizmetler';
import { findProblem } from '../src/sim/problems';
import { buildDemoCity } from '../src/sim/demo';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const seconds = (w: World, s: number) => { for (let k = 0; k < TICKS_PER_SECOND * s; k++) w.step(); };

/** Görev zinciri bitmiş, susuz küçük mahalle. */
function thirsty() {
  const w = new World(5, 64, { flat: true });
  w.missions.index = GOREVLER.length;
  w.placeRoads(row(10, 30, 30), 1);
  w.zoneTiles([...row(10, 29, 30), ...row(10, 31, 30)], 1);
  for (let k = 0; k < 2000 && w.population < 40; k++) w.step();
  return w;
}

describe('sorun görevleri (Not 21)', () => {
  it('zincir bitince şehrin sorunu görev olur; çözülünce sıradaki gelir', () => {
    const w = thirsty();
    expect(w.population).toBeGreaterThanOrEqual(20);
    seconds(w, 4);
    const p = w.missions.problem!;
    expect(p.tur).toBe('su');
    expect(w.missions.view(w)!.toplam).toBe(0);
    w.placeService(12, 33, 'sukulesi');
    w.placeService(16, 33, 'sukulesi');
    seconds(w, 2);
    expect(w.missions.solved).toBe(1);
    expect(w.events.news.some((n) => n.text.includes('Görev tamam'))).toBe(true);
    seconds(w, MOLA.arcade + 2);
    expect(w.missions.problem).not.toBeNull();
    expect(w.missions.problem!.tur).not.toBe('su'); // üst üste aynı tür gelmez
  });

  it('hizmet bekleyen binalar için yerini gösteren görev', () => {
    const w = buildDemoCity();
    const p = findProblem(w, ['su'], new Set());
    expect(p).not.toBeNull();
    const all = ['su', 'elektrik', 'hizmet', 'trafik', 'butce', 'tanitim', 'buyume'];
    expect(all).toContain(p!.tur);
    if (p!.tur === 'hizmet') expect(p!.yer).toBeDefined();
  });

  it('yeni açılan özellik bir kez tanıtılır; kayıtta kalır', () => {
    const w = new World(5, 64, { flat: true });
    w.missions.index = GOREVLER.length;
    w.rekor = 150; // tramvay açıldı
    const intros = new Set<string>();
    const p = findProblem(w, ['buyume'], intros);
    expect(p!.id).toBe('tanit-tramvay');
    w.missions.intros.add('tanit-tramvay');
    expect(findProblem(w, ['buyume'], w.missions.intros)!.id).not.toBe('tanit-tramvay');
    const back = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(back.missions.intros.has('tanit-tramvay')).toBe(true);
  });

  it('sorun yoksa büyüme görevi; sorun çıkınca ona geçer', () => {
    const w = new World(5, 64, { flat: true });
    w.missions.index = GOREVLER.length;
    const p = findProblem(w, [], new Set());
    expect(p!.tur).toBe('buyume');
    expect(p!.hedef).toBeGreaterThanOrEqual(50);
  });

  /** İki uzak mahallede okul bekleyen evler (liste elle: büyümeyi beklemeden). */
  function okulBekleyen() {
    const w = new World(5, 128, { flat: true });
    const koy = (i: number, j: number) => {
      const k = w.idx(i, j);
      w.zones[k] = 1;
      w.buildings.set(k, { id: 100000 + k, i, j, zone: 1, level: 1, facing: 0, variant: 0, bornTick: -1e6 });
      w.version.buildings++;
    };
    const bekle = () => { w.blocked.clear(); for (const [k, b] of w.buildings) if (b.zone && w.coverageAt(b.i, b.j, 'egitim') < YETERLI) w.blocked.set(k, 'egitim'); w.version.needs++; };
    w.placeRoads(row(0, 30, 128), 1);
    for (let i = 0; i < 5; i++) koy(10 + i, 29);
    for (let i = 0; i < 3; i++) koy(100 + i, 29);
    koy(50, 29);
    bekle();
    return { w, koy, bekle, gorev: () => findProblem(w, [], new Set(['x']))! };
  }

  it('SORULAR 154: gösterilen yere okul kurulunca sayaç artar, yer sıradaki mahalleye geçer', () => {
    const { w, bekle, gorev } = okulBekleyen();
    const p = gorev();
    expect(p.id).toBe('sorun-egitim');
    expect(p.yer![0]).toBeLessThan(20); // en kalabalık mahalle, ortadaki tek ev değil
    expect(w.placeService(p.yer![0], 31, 'okul')).toBe(true);
    bekle();
    expect(p.olc(w)).toBe(5);
    expect(p.yer![0]).toBeGreaterThan(90);
  });

  it('SORULAR 154: sonradan bekleyen yeni evler sayacı geri almaz', () => {
    const { w, koy, bekle, gorev } = okulBekleyen();
    const p = gorev();
    w.placeService(12, 31, 'okul');
    for (let i = 0; i < 6; i++) koy(70 + i, 29);
    bekle();
    expect(p.olc(w)).toBe(5);
  });
});
