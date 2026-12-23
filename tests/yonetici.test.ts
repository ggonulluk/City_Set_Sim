import { describe, expect, it } from 'vitest';
import { GOREVLER } from '../src/data/gorevler';
import { ISTEK_METIN, ISTEK_SIRASI, YON, YONETICI, type IstekId } from '../src/data/istekler';
import { buildDemoCity } from '../src/sim/demo';
import { ayArtida, findIstek } from '../src/sim/istek';
import { GeriAl } from '../src/sim/undo';
import { World } from '../src/sim/world';

const sehir = (yas: 'kucuk' | 'orta' | 'buyuk' = 'buyuk') => {
  const w = buildDemoCity();
  w.butceliyeGec(); w.events.yas = yas; w.events.sakin = 1e9; w.missions.index = GOREVLER.length;
  return w;
};
const yalniz = (w: World, id: IstekId) => {
  const g = findIstek(w, ISTEK_SIRASI.filter((x) => x !== id));
  return g?.durum?.id === id ? g : null;
};
const skor = (w: World, v: number) => Object.defineProperty(w.traffic, 'score', { get: () => v, configurable: true });
const ayDon = (w: World, k: Record<string, number>) => { // bir ay kapandı
  const b = w.butce; b.gecmis.push({ ay: b.acik.ay, k }); b.acik = { ay: (b.acik.ay + 1) % 12, k: {} }; w.tick += 10;
};
const saatGec = (w: World) => { w.tick += 150; };

describe('12+ yönetici görevleri (SORULAR 164, 3. adım)', () => {
  it('yalnızca 12+ görür; küçük kasabaya gelmez', () => {
    for (const yas of ['kucuk', 'orta', 'buyuk'] as const) {
      const w = sehir(yas); skor(w, 0.7);
      for (const id of YONETICI) expect(!!yalniz(w, id), `${yas} ${id}`).toBe(yas === 'buyuk');
    }
    const bos = new World(1, 40, { flat: true }); bos.events.yas = 'buyuk';
    for (const id of YONETICI) expect(yalniz(bos, id)).toBeNull();
    for (const id of YONETICI) expect(ISTEK_METIN[id].metin + ISTEK_METIN[id].neden).not.toMatch(/\d/);
  });

  it('bütçe: üst üste artı ay sayılır, eksi ay baştan başlatır; yapı, kredi ve destek sayılmaz', () => {
    expect(ayArtida({ ay: 0, k: { calisan: 100, yol: 50, yapim: 9000 } })).toBe(true);
    expect(ayArtida({ ay: 0, k: { calisan: 100, yol: 150, kredi: 5000, destek: 300 } })).toBe(false);
    const w = sehir(), g = yalniz(w, 'yonButce')!;
    expect(g.eylem).toBeUndefined();
    expect(g.olc(w)).toBe(0);
    ayDon(w, { calisan: 100 }); expect(g.olc(w)).toBe(1);
    w.tick += 10; expect(g.olc(w)).toBe(1); // aynı ay iki kez sayılmaz
    ayDon(w, { yol: 100 }); expect(g.olc(w)).toBe(0);
    for (let k = 0; k < YON.ay; k++) { ayDon(w, { calisan: 100 }); g.olc(w); }
    w.tick += 10; expect(g.olc(w)).toBe(g.hedef);
  });

  it('trafik: akıcı saat ilerletir, sıkışık saat bir geri götürür', () => {
    const w = sehir(); skor(w, 0.7);
    const g = yalniz(w, 'yonTrafik')!;
    for (let k = 0; k < 5; k++) { saatGec(w); g.olc(w); }
    expect(g.durum!.n).toBe(5);
    skor(w, 0.3); saatGec(w); g.olc(w); expect(g.durum!.n).toBe(4);
    skor(w, 0.7); for (let k = 0; k < 20; k++) { saatGec(w); g.olc(w); }
    expect(g.durum!.n).toBe(g.hedef);
    skor(w, 0.3); expect(yalniz(w, 'yonTrafik')).toBeNull(); // çok sıkışık şehre gelmez
  });

  it('durak: ölçü danışmandaki pay, 📍 en çok eve yarayacak yer', () => {
    const w = sehir(), g = yalniz(w, 'yonDurak')!;
    expect(g.yuzde).toBe(true);
    expect(g.olc(w)).toBe(Math.floor(w.traffic.durakAgi.oran * 100));
    expect(g.yer).toEqual([w.traffic.durakAgi.uzak!.i, w.traffic.durakAgi.uzak!.j]);
  });

  it('su biterse o öne geçer, görev sonra kaldığı yerden sürer', () => {
    const w = sehir(), m = w.missions; skor(w, 0.7);
    m.problem = yalniz(w, 'yonTrafik'); m.problem!.durum!.n = 9;
    const su = { id: 'sorun-su', tur: 'su', ikon: '', metin: '', hedef: 1, odul: 0, olc: () => 1 } as never;
    const istek = (s: readonly string[], e?: never) => findIstek(w, s, e);
    for (let k = 0; k < 9 && m.problem?.tur !== 'su'; k++) m.check(w, 1, () => su, istek as never);
    expect(m.problem!.tur).toBe('su');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).missions.istekYarim?.n).toBe(9); // beklerken de kayda girer
    m.check(w, 1, () => su, istek as never); // su çözüldü
    for (let k = 0; k < 400 && m.problem?.tur !== 'istek'; k++) m.check(w, 1, () => su, istek as never);
    expect(m.problem!.durum!.id).toBe('yonTrafik');
    expect(m.problem!.durum!.n).toBeGreaterThanOrEqual(9);
  });

  it('eski bir adımı geri almak biriken süreyi silmez', () => {
    const w = sehir(); skor(w, 0.7);
    w.missions.problem = yalniz(w, 'yonTrafik');
    const g = new GeriAl();
    g.before(w); g.commit(w);
    w.missions.problem!.durum!.n = 12;
    expect(g.undo(w)!.missions.istekYarim).toMatchObject({ id: 'yonTrafik', n: 12 });
  });
});
