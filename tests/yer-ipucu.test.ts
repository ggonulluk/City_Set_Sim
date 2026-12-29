import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { buildDemoCity } from '../src/sim/demo';
import { gercekKareler, IPUCU_PAY, YerTarama, yeriSecici } from '../src/sim/yerIpucu';
import { gercekYerde, HIZMET_SIRASI, HIZMETLER, type HizmetId } from '../src/data/hizmetler';

const tara = (w: World, id: HizmetId) => { const t = new YerTarama(w, id); t.ilerle(); return t.kareler; };

describe('kurulacak yer ipucu (Not 131)', () => {
  it('parlayan kareler, dokununca kurulan karelerin tam kendisi', () => {
    const w = buildDemoCity();
    let dolu = 0;
    for (const id of HIZMET_SIRASI.filter(yeriSecici)) {
      const beklenen = [...Array(w.size * w.size).keys()].filter((k) => !w.hizmetYeri(k % w.size, Math.floor(k / w.size), id).why);
      expect(tara(w, id), id).toEqual(beklenen.length > w.size * w.size * IPUCU_PAY ? [] : beklenen);
      if (beklenen.length) dolu++;
    }
    expect(dolu).toBeGreaterThan(3);
  });
  it('hemen her yere kurulan yapıda ipucu yok', () => {
    for (const id of ['okul', 'park', 'restoran', 'tenis'] as const) expect(yeriSecici(id), id).toBe(false);
    for (const id of ['liman', 'balikci', 'baraj', 'maden', 'kayak', 'havalimani', 'kizkulesi', 'dolmabahce'] as const) expect(yeriSecici(id), id).toBe(true);
  });
  it('satır satır tarama tek seferde taramayla aynı', () => {
    const w = new World(42, 64, { map: 'istanbul' }), t = new YerTarama(w, 'liman');
    let n = 0; while (!t.ilerle(12)) n++;
    expect(n).toBeGreaterThan(3);
    expect(t.kareler).toEqual(tara(w, 'liman'));
    expect(t.kareler.length).toBeGreaterThan(0);
  });
  it('gerçek yer ipucu Boğaz’ın öbür yakasını göstermez', () => {
    const w = new World(42, 64, { map: 'istanbul' });
    // Boğaz: iki sarayın alanı ayrı yakalarda, hiçbir kare ortak değil
    const a = new Set(gercekKareler(w, 'dolmabahce')), b = gercekKareler(w, 'beylerbeyi');
    expect(a.size).toBeGreaterThan(2);
    expect(b.filter((k) => a.has(k))).toEqual([]);
  });
  it.each([64, 128])('İstanbul (%i): sekiz ikonik yapının gerçek yeri gösterilir ve oraya kurulunca "doğru yer" olur', (N) => {
    for (const id of HIZMET_SIRASI.filter((x) => HIZMETLER[x].gercekYer && HIZMETLER[x].harita!.includes('istanbul'))) {
      const w = new World(42, N, { map: 'istanbul' });
      w.mode = 'serbest';
      const l = gercekKareler(w, id);
      expect(l.length, id).toBeGreaterThan(0);
      const y = w.hizmetYeri(l[0] % N, Math.floor(l[0] / N), id);
      expect(w.placeService(y.i, y.j, id, y.yon), id).toBeTruthy();
      expect(gercekYerde(id, y.i, y.j, N), id).toBe(true);
      expect(gercekKareler(w, id), `${id} kurulduktan sonra`).toEqual([]); // tek yapı: ikinci ipucu gereksiz
    }
  });
});
