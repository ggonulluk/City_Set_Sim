import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { KEDI, KEDI_BULAN, KEDI_METIN, KEDI_OLAY, KOMSU_METIN, OLAYLAR } from '../src/data/olaylar';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };
function town(polis = true) {
  const w = new World(5, 64, { flat: true });

  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  if (polis) w.placeService(8, 31, 'polis');
  w.mode = 'simulasyon'; // para gelmediği de denetlensin
  return w;
}
const kedi = (w: World) => w.events.start(w.buildingAt(30, 29)!, 'kedi', 12);
const metin = (w: World) => w.events.news.map((n) => n.text);

describe('kayıp kedi: pati izleri (SORULAR 208, 2. adım)', () => {
  it('iz evden kediye kaldırımdan gider; dokununca parlar, ekip kartı açılmaz', () => {
    const w = town(), ev = kedi(w);
    expect(ev.iz).toBeTruthy();
    for (const k of ev.iz!.kareler) expect(w.traffic.yurunur(k)).toBe(true);
    const [x, z] = ev.iz!.yol.at(-1)!;
    expect(Math.abs(x - 30.5) + Math.abs(z - 29.5)).toBeGreaterThanOrEqual(KEDI.enYakin - 1);
    expect(metin(w).at(-1)).toBe(`${KEDI_OLAY.basladi} ${KEDI_OLAY.yardimYok}`);
    expect(w.events.waitingAt(30, 29)).toBeNull();
    expect(w.events.bekleyenler()).toContain(ev);
    expect(w.events.kediBul(ev.id)).toBeNull(); // izler açılmadan bulunmaz
    expect(w.events.help(30, 29)).toBe(KEDI_METIN.ara);
    expect(ev.ara).toBe(true);
    run(w, 10);
    const kalan = ev.bekle!;
    w.events.help(30, 29); // yeniden dokunmak süreyi uzatmaz
    expect(ev.bekle).toBe(kalan);
  });

  it('çocuk bulunca kedi eve döner: mahalle sevinir, para gelmez, polis çıkmaz', () => {
    const w = town(), ev = kedi(w);
    w.events.help(30, 29);
    expect(w.events.kediBul(ev.id)).toBe(KEDI_METIN.bulundu);
    expect(w.events.kediBul(ev.id)).toBeNull();
    run(w, KEDI.donus + 1);
    expect(w.events.list).not.toContain(ev);
    expect(metin(w)).toContain(`${KEDI_BULAN.cozuldu} ${KOMSU_METIN.sevinc}`);
    expect(w.sevincler.length).toBe(1);
    expect(w.paraIzleri.length).toBe(0);
    expect(w.traffic.cars.some((c) => c.task !== undefined)).toBe(false);
  });

  it('çocuk ilgilenmezse ya da bulamazsa polis bugünkü gibi arar', () => {
    const w = town(), ev = kedi(w);
    run(w, KEDI.bekle + 3);
    expect(ev.durum).toBe('yolda');
    const w2 = town(), e2 = kedi(w2);
    w2.hiz = 3;
    w2.events.help(30, 29);
    run(w2, KEDI.ara * 3 - 6);
    expect(e2.ara).toBe(true); // ⏩ arama süresini kısaltmaz
    run(w2, 9);
    expect(e2.ara).toBe(false);
    expect(e2.durum).toBe('yolda');
    run(w2, 120);
    expect(metin(w2)).toContain(OLAYLAR.kedi.cozuldu);
  });

  it('karakol yokken de çocuk bulabilir', () => {
    const w = town(false), ev = kedi(w);
    w.events.help(30, 29);
    expect(w.events.kediBul(ev.id)).toBe(KEDI_METIN.bulundu);
  });

  it('izin yolu yıkılınca kedi ulaşılır bir yere geçer; yer yoksa olay polise kalır', () => {
    const w = town(), ev = kedi(w);
    w.events.help(30, 29);
    const [x] = ev.iz!.yol.at(-1)!, yon = Math.sign(x - 30.5);
    w.bulldoze([[30 + yon * 3, 30]]);
    run(w, 2);
    expect(ev.iz).toBeTruthy();
    for (const k of ev.iz!.kareler) expect(w.traffic.yurunur(k)).toBe(true);
    w.bulldoze([[30 - yon * 3, 30]]);
    run(w, 2);
    expect(ev.iz).toBeUndefined();
    expect(ev.ara).toBe(false);
  });
});
