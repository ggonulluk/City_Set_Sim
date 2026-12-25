import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { OLAYLAR } from '../src/data/olaylar';
import { AracTuru } from '../src/data/araclar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town(stations: boolean) {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  if (stations) { w.placeService(8, 31, 'itfaiye'); w.placeService(10, 31, 'hastane'); w.placeService(12, 31, 'polis'); }
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };

describe('olaylar', () => {
  it('itfaiye aracı trafikte gider, yangını söndürür ve geri döner', () => {
    const w = town(true);
    const b = w.buildingAt(40, 29)!;
    const ev = w.events.start(b, 'yangin');
    expect(ev.durum).toBe('yolda');
    expect(w.traffic.cars.some((c) => c.kind === AracTuru.Itfaiye && c.task === ev.id)).toBe(true);
    let arrived = false;
    for (let s = 0; s < 120 && w.events.list.length; s++) { run(w, 1); if (ev.durum === 'mudahale') arrived = true; }
    expect(arrived).toBe(true);
    expect(w.events.list.length).toBe(0);
    expect(w.events.cozulen).toBe(1);
    expect(w.events.news.map((n) => n.text)).toContain(OLAYLAR.yangin.cozuldu);
    run(w, 1.5); // görevliler araca binmiş, araç kaldırımdan ayrılıyor (SORULAR 221)
    expect(w.traffic.cars.some((c) => c.kind === AracTuru.Itfaiye && c.task === undefined)).toBe(true); // dönüş
  });

  it('istasyon yoksa olay bekler, kendiliğinden geçer; dokununca ipucu verir', () => {
    const w = town(false);
    const b = w.buildingAt(30, 29)!;
    const ev = w.events.start(b, 'kedi');
    expect(ev.durum).toBe('bekliyor');
    expect(w.events.help(30, 29)).toBe(OLAYLAR.kedi.yardimYok);
    run(w, OLAYLAR.kedi.kendiliginden - 5);
    expect(w.events.list).toContain(ev);
    run(w, 8);
    expect(w.events.list).not.toContain(ev);
    expect(w.events.cozulen).toBe(0); // ekip gelmedi, haber yok
  });

  it('çocuk yardım edince müdahale kısalır', () => {
    const time = (help: boolean) => {
      const w = town(true);
      const ev = w.events.start(w.buildingAt(20, 29)!, 'hastalik');
      let s = 0;
      for (; s < 200 && w.events.list.length; s++) { if (help && ev.durum === 'mudahale') w.events.help(20, 29); run(w, 1); }
      return s;
    };
    expect(time(true)).toBeLessThan(time(false));
  });

  it('olaylar kendiliğinden çıkar, sayısı sınırlı kalır, binası yıkılınca biter', () => {
    const w = town(true);
    let seen = 0, max = 0;
    for (let s = 0; s < 1500; s++) {
      run(w, 1); seen = Math.max(seen, w.events.nextIdForTest); max = Math.max(max, w.events.list.length);
      // Komşu olayları çocuğun dokunmasını bekler (Not 82): çocuk gibi dokunup yardım et
      for (const e of [...w.events.list]) if (OLAYLAR[e.tur].komsu) w.events.help(e.key % w.size, Math.floor(e.key / w.size));
    }
    expect(seen).toBeGreaterThan(1);
    expect(max).toBeLessThanOrEqual(2);
    const ev = w.events.start(w.buildingAt(25, 29)!, 'yangin');
    w.bulldoze([[25, 29]]);
    run(w, 2);
    expect(w.events.list).not.toContain(ev);
  });

  it('arızalı su kulesi üretmez; belediyenin tamir ekibi gelip onarır', () => {
    const w = town(true);
    w.placeService(16, 31, 'sukulesi');
    w.placeService(18, 31, 'belediye');
    run(w, 3);
    expect(w.supply.su.uretim).toBe(1200);
    const ev = w.events.start(w.buildingAt(16, 31)!, 'ariza');
    expect(w.traffic.cars.some((c) => c.kind === AracTuru.Tamir && c.task === ev.id)).toBe(true);
    run(w, 3);
    expect(w.supply.su.uretim).toBe(0);
    for (let s = 0; s < 120 && w.events.list.includes(ev); s++) run(w, 1);
    expect(w.events.list).not.toContain(ev);
    run(w, 3);
    expect(w.supply.su.uretim).toBe(1200);
  });

  it('hafif deprem: sarsıntı, haber ve birkaç binada hasar kontrolü; kimse zarar görmez', () => {
    const w = town(true);
    const before = w.buildings.size;
    w.events.quake();
    expect(w.events.shake).toBeGreaterThan(0);
    expect(w.events.news.some((n) => n.text.includes('sarsıntı'))).toBe(true);
    expect(w.events.list.filter((e) => e.tur === 'hasar').length).toBe(4);
    run(w, 120);
    expect(w.events.list.filter((e) => e.tur === 'hasar').length).toBe(0);
    expect(w.events.shake).toBe(0);
    expect(w.buildings.size).toBeGreaterThanOrEqual(before); // bina yıkılmaz
  });

  it('olay çıkınca kendini anlatır: ne oldu, ekip yolda mı (Not 28)', () => {
    const a = town(true), b = town(false);
    const ea = a.events.start(a.buildingAt(40, 29)!, 'kedi');
    const eb = b.events.start(b.buildingAt(40, 29)!, 'kedi');
    expect(a.events.news.at(-1)!.text).toContain(OLAYLAR.kedi.yolda);
    expect(b.events.news.at(-1)!.text).toContain(OLAYLAR.kedi.yardimYok);
    expect(a.events.status(ea)).toBe('🚓');
    expect(b.events.status(eb)).toBe('👮');
    // Aynı türün ikinci olayı hemen haber olmaz (kalabalık yapmasın)
    const n = a.events.news.length;
    a.events.start(a.buildingAt(30, 29)!, 'kedi');
    expect(a.events.news.length).toBe(n);
  });

  it('ekip seçimi: yanlışta ipucu, doğruda ekip hızlı gider; seçilmezse kendiliğinden (Not 16)', () => {
    const w = town(true);
    const ev = w.events.start(w.buildingAt(40, 29)!, 'balon', 12);
    expect(ev.durum).toBe('bekliyor');
    expect(w.events.waitingAt(40, 29)).toBe(ev);
    expect(w.events.status(ev)).toBe('❓'); // cevabı ele vermez
    const wrong = w.events.choose(ev, 'polis');
    expect(wrong.ok).toBe(false);
    expect(wrong.text).toContain('İtfaiye');
    expect(ev.durum).toBe('bekliyor');
    const right = w.events.choose(ev, 'itfaiye');
    expect(right.ok).toBe(true);
    expect(ev.durum).toBe('yolda');
    expect(ev.yardim).toBe(true);
    // Seçilmeyen olay: bekleme bitince ekip kendiliğinden çıkar
    const ev2 = w.events.start(w.buildingAt(30, 29)!, 'ordek', 3);
    run(w, 2);
    expect(ev2.durum).toBe('bekliyor');
    run(w, 3);
    expect(ev2.durum).not.toBe('bekliyor');
  });

  it('yeni senaryolar doğru ekibi ister (Not 12)', () => {
    expect(OLAYLAR.ordek.hizmet).toBe('polis');
    expect(OLAYLAR.valiz.hizmet).toBe('polis');
    expect(OLAYLAR.balon.hizmet).toBe('itfaiye');
  });
});
