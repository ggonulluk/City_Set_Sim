import { afterEach, describe, expect, it } from 'vitest';
import type { TakipAmac } from '../src/data/takip';
import { GUN_AMAC, GUN_PLANI, KISI_GUN } from '../src/data/kisiGun';
import { buildDemoCity } from '../src/sim/demo';
import { KisiGun, planYeri, siradakiDurak } from '../src/sim/kisiGun';
import type { World } from '../src/sim/world';

const saat = (w: World, h: number) => { while (w.hour < h || w.hour > h + 0.5) w.step(); };
afterEach(() => { KISI_GUN.acik = true; });

describe('izlenen kişinin bütün günü (SORULAR 231)', () => {
  it('plan yeri ve sıradaki durak', () => {
    const p = GUN_PLANI.calisan;
    expect(planYeri(p, 'is', 8)).toBe(0);
    expect(planYeri(p, 'is', 14)).toBe(2);
    expect(planYeri(p, 'ev', 1)).toBe(4);
    expect(planYeri(p, 'okul', 12)).toBe(1); // planda yoksa saatçe yakın
    expect(siradakiDurak(p, 0, 9)).toBe(1);
    expect(siradakiDurak(p, 0, 17)).toBe(3); // öğlen kaçtı
    expect(siradakiDurak(p, 0, 23)).toBe(4); // ev atlanmaz
  });

  it('işe yürüyen kişi gün boyu izlenir, evine döner; hep aynı ev ve renk', () => {
    const w = buildDemoCity();
    saat(w, 8);
    const p = w.traffic.walkers.find((x) => x.amac === 'yayaIs' && KisiGun.olur(x))!;
    expect(p).toBeTruthy();
    const g = w.traffic.kisi = KisiGun.basla(w, w.traffic, p)!;
    const yerler: string[] = [];
    let once = p.id;
    for (let n = 0; n < 24 * 150 && !g.bitti; n++) {
      w.step();
      if (g.yaya >= 0 && g.yaya !== once) {
        once = g.yaya;
        const y = w.traffic.walkers.find((x) => x.id === g.yaya)!;
        expect(y.color).toBe(p.color);
        yerler.push(y.amac!);
      }
    }
    expect(g.bitti).toBe('gun');
    expect(g.bina).toBe(p.cikis);
    expect(yerler.length).toBeGreaterThanOrEqual(2);
    expect(g.yer).toBe(yerler.length + 1);
    expect(g.plan.slice(g.plan.length - yerler.length).map((d) => d.yer)).toEqual(yerler.map((y) => GUN_AMAC[y as TakipAmac]));
    expect(yerler.at(-1)).toBe('yayaEv');
    expect(w.hour).toBeGreaterThan(16);
  });

  it('akşam eve dönen gece uyur, sabah yola çıkar', () => {
    const w = buildDemoCity();
    saat(w, 19);
    const p = w.traffic.walkers.find((x) => x.amac === 'yayaEv' && KisiGun.olur(x))!;
    const g = w.traffic.kisi = KisiGun.basla(w, w.traffic, p)!;
    for (let n = 0; n < 600 && g.yaya >= 0; n++) w.step();
    expect(g.bitti).toBeNull();
    expect(g.cikis % 24).toBeLessThan(10);
    for (let n = 0; n < 16 * 150 && g.yaya < 0; n++) w.step();
    expect(g.yaya).toBeGreaterThanOrEqual(0);
    expect(w.hour).toBeLessThan(11);
  });

  it('bina yıkılırsa ya da yaya kaybolursa biter', () => {
    const w = buildDemoCity();
    saat(w, 8);
    const g = w.traffic.kisi = KisiGun.basla(w, w.traffic, w.traffic.walkers.find((x) => KisiGun.olur(x))!)!;
    w.traffic.walkers = w.traffic.walkers.filter((x) => x.id !== g.yaya);
    w.step();
    expect(g.bitti).toBe('yol');
  });

  it.each([0, 1, 2, 3, 4, 5])('kişinin günü takılmadan biter (%i)', (n) => {
    const w = buildDemoCity();
    saat(w, [8, 13, 16][n % 3]);
    const l = w.traffic.walkers.filter((x) => KisiGun.olur(x));
    const g = w.traffic.kisi = KisiGun.basla(w, w.traffic, l[(n * 7) % l.length])!;
    for (let q = 0; q < 50 * 150 && !g.bitti; q++) w.step();
    expect(g.bitti).toBe('gun');
  });

  it('kapalıyken seçilemez; izlemek yokken şehir aynı kalır', () => {
    const w = buildDemoCity();
    saat(w, 8);
    KISI_GUN.acik = false;
    expect(w.traffic.walkers.some((x) => KisiGun.olur(x))).toBe(false);
    expect(w.traffic.kisi).toBeNull();
  });
});
