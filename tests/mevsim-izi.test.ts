import { describe, expect, it } from 'vitest';
import { MEVSIM_IZI, mevsimIzi } from '../src/data/mevsim';
import { OLAYLAR, YAPRAK_OLAY } from '../src/data/olaylar';
import { buildDemoCity } from '../src/sim/demo';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { AZAMI, FIGUR, kardanAdamModel, tirmikliModel, yaprakModel } from '../src/render/mevsimIzView';
import { ortaAyrinti, walkerModel } from '../src/render/figures';
import { ucgen } from '../src/render/lod';

const zaman = (w: World, ay: number, saat = 12) => { w.tick = ((ay * 24 + saat) - 7) * TICKS_PER_HOUR; };
const sehir = () => {
  const w = buildDemoCity(); w.events.list.length = 0; w.events.news.length = 0;
  return { w, park: [...w.buildings.values()].find((b) => b.service === 'park')! };
};

describe('mevsim izleri (SORULAR 208)', () => {
  it('kardan adam kışın, yığın sonbaharda; ikisi birden görünmez, yaz ve bahar boş', () => {
    expect(mevsimIzi(10, 12)).toEqual({ kardan: 1, yaprak: 0 });
    expect(mevsimIzi(8, 12)).toEqual({ kardan: 0, yaprak: 1 });
    for (const ay of [0, 1, 2, 3, 4, 5]) expect(mevsimIzi(ay, 12)).toEqual({ kardan: 0, yaprak: 0 });
    for (let a = 0; a < 12; a++) for (let s = 0; s < 24; s++) { const z = mevsimIzi(a, s); expect(Math.min(z.kardan, z.yaprak)).toBe(0); }
  });

  it('sonbaharda Gönüllü günü yaprak toplar; park o sonbahar temiz kalır, kayıtta ve geri alda da', () => {
    const { w, park } = sehir(), k = w.idx(park.i, park.j);
    zaman(w, 8);
    const g = new GeriAl(); g.before(w); g.commit(w);
    const ev = w.events.start(park, 'parkTemizlik');
    expect(ev.yaprak).toBe(true);
    expect(w.events.news.at(-1)!.text).toContain(YAPRAK_OLAY.basladi);
    expect(w.events.help(park.i, park.j)).toBe(YAPRAK_OLAY.yolda);
    expect(ev.kalan).toBe(MEVSIM_IZI.sure);
    const once = w.gonullu;
    for (let t = 0; t < 400 && w.events.list.includes(ev); t++) w.events.step(0.1);
    expect(w.gonullu).toBe(once + 1);
    expect(w.yaprakBoyu(k)).toBe(0);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).yaprakBoyu(k)).toBe(0);
    expect(g.undo(w)!.yaprakBoyu(k)).toBe(0);
    // Aynı park temizken gelen olay yine çöp toplamadır
    expect(w.events.start(park, 'parkTemizlik').yaprak).toBeUndefined();
    // Ertesi sonbahar yığın geri gelir
    zaman(w, 20); expect(w.yaprakBoyu(k)).toBe(1);
  });

  it('öteki mevsimlerde Gönüllü günü değişmedi', () => {
    const { w, park } = sehir();
    zaman(w, 2);
    expect(w.events.start(park, 'parkTemizlik').yaprak).toBeUndefined();
    expect(w.events.help(park.i, park.j)).toBe(OLAYLAR.parkTemizlik.yolda);
  });

  it('modeller üçgen bütçesinde', () => {
    const t = [kardanAdamModel(), yaprakModel(), ortaAyrinti(walkerModel), tirmikliModel()].map(ucgen);
    expect(t[0] * AZAMI + t[2] * FIGUR, String(t)).toBeLessThan(40_000);
    for (const [k, n] of [[0, AZAMI], [1, AZAMI], [2, FIGUR], [3, FIGUR]]) expect(t[k] * n, `${k}: ${t}`).toBeLessThan(20_000);
  });
});
