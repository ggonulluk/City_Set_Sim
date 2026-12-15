import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { KOMSU, OLAYLAR } from '../src/data/olaylar';
import { dogaOrani } from '../src/sim/refah';
import { yeniRozetler } from '../src/sim/rozetler';
import { hizmetAd } from '../src/data/hizmetler';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);
const run = (w: World, sec: number) => { for (let k = 0; k < sec * 10; k++) w.step(); };

function town() {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(8, 30, 40), 2);
  w.zoneTiles(row(14, 29, 30), Zone.Residential);
  for (let k = 0; k < 30; k++) w.placeBuilding(14 + k, 29, 1);
  return w;
}

describe('hayvan barınağı (Not 56)', () => {
  it('veteriner yavruya gider; üç yavru kurtarılınca Hayvan Dostu rozeti', () => {
    const w = town();
    expect(w.placeService(8, 31, 'barinak')).toBe(true);
    for (let n = 0; n < 3; n++) {
      const ev = w.events.start(w.buildingAt(30 + n, 29)!, 'yavru');
      expect(ev.durum).toBe('yolda');
      for (let s = 0; s < 150 && w.events.list.some((e) => e.id === ev.id); s++) run(w, 1);
    }
    expect(w.hayvanDostu).toBe(3);
    expect(w.events.news.map((h) => h.text)).toContain(OLAYLAR.yavru.cozuldu);
    expect(yeniRozetler(w, w.rozetler)).toContain('hayvanDostu');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).hayvanDostu).toBe(3);
  });

  it('barınak yoksa ipucu barınağı söyler; ekip seçiminde veteriner doğru', () => {
    const w = town();
    const ev = w.events.start(w.buildingAt(30, 29)!, 'yavru', 12);
    expect(w.events.help(30, 29)).toBe(OLAYLAR.yavru.yardimYok);
    w.placeService(8, 31, 'barinak');
    expect(w.events.choose(ev, 'polis').ok).toBe(false);
    expect(w.events.choose(ev, 'barinak').ok).toBe(true);
  });
});

describe('geri dönüşüm (Not 56)', () => {
  it('merkezin yakınındaki evler doğa puanının geri dönüşüm payına sayılır', () => {
    const w = town();
    expect(dogaOrani(w).geri).toBe(0);
    expect(w.placeService(20, 31, 'geridonusum')).toBe(true);
    const d = dogaOrani(w);
    expect(d.geri).toBeGreaterThan(0.6);
    expect(d.toplam).toBeGreaterThanOrEqual(0.2 * d.geri);
  });

  it('1900 ve 1950de adı Eskici', () => {
    expect(hizmetAd('geridonusum', '1900')).toBe('Eskici');
    expect(hizmetAd('geridonusum', 'gunumuz')).toBe('Geri dönüşüm merkezi');
  });
});

describe('komşu olayları (Not 56)', () => {
  it('ekip gitmez; çocuk dokununca çözülür ve sayılır', () => {
    const w = town();
    w.placeService(8, 31, 'belediye');
    const ev = w.events.start(w.buildingAt(30, 29)!, 'alisveris', 12);
    expect(w.events.waitingAt(30, 29)).toBeNull(); // ekip kartı açılmaz
    run(w, 15);
    expect(ev.durum).toBe('bekliyor'); // ekip gönderilmedi
    expect(w.events.help(30, 29)).toBe(OLAYLAR.alisveris.yolda);
    run(w, 4);
    expect(w.events.list.includes(ev)).toBe(false);
    expect(w.iyiKomsu).toBe(1);
    expect(w.events.news.some((h) => h.text.startsWith(OLAYLAR.alisveris.cozuldu))).toBe(true);
  });

  it('dokunulmazsa geçer (Not 82: süre KOMSU.bekle); beş yardım İyi Komşu rozeti', () => {
    const w = town();
    w.events.start(w.buildingAt(31, 29)!, 'cicekSula');
    run(w, KOMSU.bekle + 2);
    expect(w.events.list.length).toBe(0);
    expect(w.iyiKomsu).toBe(0);
    w.iyiKomsu = 5;
    expect(yeniRozetler(w, w.rozetler)).toContain('iyiKomsu');
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).iyiKomsu).toBe(5);
  });
});

describe('herkes için şehir (Not 56, erişilebilirlik)', () => {
  it('bank, gölge ve yaya geçidi üçü de yakınsa ev sayılır', async () => {
    const { erisimOrani } = await import('../src/sim/refah');
    const w = town();
    expect(erisimOrani(w)).toBe(0);
    w.placeDecor([[20, 28]], 'bank');
    w.placeDecor([[21, 28]], 'susAgaci');
    expect(erisimOrani(w)).toBe(0); // geçit yok
    expect(w.placeDecor([[20, 30]], 'gecit')).toBeGreaterThan(0);
    const e = erisimOrani(w);
    expect(e).toBeGreaterThan(0);
    expect(e).toBeLessThan(0.5);
    expect(w.refah.erisim).toBeCloseTo(e);
  });
});
