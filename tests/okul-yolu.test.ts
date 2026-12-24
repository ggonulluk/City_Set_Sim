import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { AracTuru } from '../src/data/araclar';
import { OKUL_YOLU, OKUL_YOLU_METIN } from '../src/data/okulYolu';
import { bolgeBilgi } from '../src/sim/planBilgi';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Yol boyunca n ev ve (istenirse) okul; plan bütün şeridi kaplar. */
function sehir(n: number, { plan = true, okul = true } = {}) {
  const w = new World(5, 64, { flat: true } as never);
  w.missions.index = 999;
  w.placeRoads(row(4, 30, 56), 2);
  const no = plan ? w.plan.yeni('', 0, 'okul') : 0;
  if (no) for (let j = 28; j <= 33; j++) w.plan.boya(row(4, j, 56), no);
  const kur = (i: number, j: number, z: 1 | 2 | 3, level: 1 | 2 | 3 = 1) => {
    w.zoneTiles([[i, j]], z);
    w.buildings.set(w.idx(i, j), { id: 1000 + w.idx(i, j), i, j, zone: z, level, facing: w.roadFacing(i, j), variant: 0, bornTick: 0 });
    w.version.buildings++;
  };
  if (okul) expect(w.placeService(6, 31, 'okul')).toBe(true);
  for (let k = 0; k < n; k++) kur(6 + k, 29, 1);
  return { w, no, kur };
}

describe('yürünen okul (Okul mahallesi planı)', () => {
  it('okul ve yürüme mesafesinde sekiz evle olur; uzak ev, okulsuz ya da fabrikalı mahalle sayılmaz', () => {
    const a = sehir(OKUL_YOLU.enAz - 1);
    a.kur(56, 29, 1); // aynı bölgede ama okula çok uzak
    expect(bolgeBilgi(a.w, a.no).okul).toEqual({ okul: true, ev: OKUL_YOLU.enAz - 1, fabrika: false, oldu: false });
    a.kur(14, 29, 1);
    expect(bolgeBilgi(a.w, a.no).okul!.oldu).toBe(true);
    expect(a.w.okulYolu.okullar.size).toBe(1);
    a.kur(20, 29, 3);
    expect(a.w.okulYolu.okullar.size).toBe(0);
    const b = sehir(12, { okul: false });
    expect(bolgeBilgi(b.w, b.no).okul).toEqual({ okul: false, ev: 0, fabrika: false, oldu: false });
    expect(sehir(12, { plan: false }).w.okulYolu.durum.size).toBe(0);
  });

  /** Sabah boyunca (7.2 - 8.9) çıkan servis ve okula yürüyen çocuk sayısı. */
  const sabah = (w: World) => {
    w.tick = 30;
    const servis = new Set<number>(), cocuk = new Set<number>();
    for (let t = 0; t < 250; t++) {
      w.step();
      for (const c of w.traffic.cars) if (c.kind === AracTuru.Servis) servis.add(c.id);
      for (const p of w.traffic.walkers) if (p.cocuk) cocuk.add(p.id);
    }
    return [servis.size, cocuk.size];
  };
  const buyuk = (plan: boolean) => { const s = sehir(0, { plan }); for (let k = 0; k < 20; k++) s.kur(6 + k, 29, 1, 3); return s; };

  it('servis çıkmaz, yürüyen çocuk çoğalır; plan silinince servis döner', () => {
    const [s0, c0] = sabah(buyuk(false).w), p = buyuk(true), [s1, c1] = sabah(p.w);
    expect(s0).toBeGreaterThan(0);
    expect(s1).toBe(0);
    expect(c1).toBeGreaterThan(c0);
    const q = buyuk(true);
    q.w.plan.kaldir(q.no);
    expect(sabah(q.w)[0]).toBeGreaterThan(0);
  }, 20000);

  it('öteki okulun servisi sürer, yaz tatilinde yürüyen çocuk olmaz', () => {
    const a = buyuk(true);
    expect(a.w.placeService(50, 31, 'okul')).toBe(true);
    for (let j = 26; j <= 36; j++) a.w.plan.sil(row(40, j, 20));
    expect(a.w.okulYolu.okullar.size).toBe(1);
    expect(sabah(a.w)[0]).toBeGreaterThan(0);
    const y = buyuk(true);
    y.w.cagGun = y.w.day - 4;
    expect(sabah(y.w)).toEqual([0, 0]);
  }, 20000);

  it('ad değişse, kayıttan açılsa da sürer; bir kez haber verilir', () => {
    const { w, no } = sehir(10);
    w.plan.adDegistir(no, 'Papatya');
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.okulYolu.durum.get(no)!.oldu).toBe(true);
    let n = 0;
    for (let t = 0; t < 500; t++) { y.step(); n += y.events.news.splice(0).filter((h) => h.text === OKUL_YOLU_METIN.oldu).length; }
    expect([n, y.plan.bolge(no)!.org]).toEqual([1, true]);
    const p = (ad: string) => y.plan.okulBolgesi(y.plan.yeni(ad, 0));
    expect([p('Yeni Okul'), p('Merkez okulu'), p('Gül')]).toEqual([true, false, false]);
  });

  it('iki bölge aynı anda tamamlanırsa haberler ayrı saatlerde gelir', () => {
    const { w, kur } = sehir(10);
    const s = w.plan.yeni('', 2, 'sanayi');
    w.plan.boya(row(40, 29, 12), s);
    for (let k = 0; k < 6; k++) kur(40 + k, 29, 3);
    const saat: number[] = [];
    for (let t = 0; t < 500; t++) { w.step(); const l = w.events.news.splice(0).filter((h) => h.text === OKUL_YOLU_METIN.oldu || h.text.startsWith('Sanayi bölgen')); if (l.length) { expect(l.length).toBe(1); saat.push(t); } }
    expect(saat.length).toBe(2);
  });
});
