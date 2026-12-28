import { afterEach, describe, expect, it } from 'vitest';
import { HIZMET_FIYAT, kilitNufus } from '../src/data/ekonomi';
import { HIZMETLER, hizmetAd, hizmetVar, SAGLIK_OCAGI, YETERLI } from '../src/data/hizmetler';
import { IHTIYAC_ACIKLAMA } from '../src/data/ihtiyac';
import { SORUN } from '../src/data/gorevler';
import { CAG_SOZ } from '../src/data/sehirHaber';
import { nedenAt, yeterliYaricap } from '../src/sim/neden';
import { EKIP_METIN, OLAYLAR } from '../src/data/olaylar';
import { World, Zone } from '../src/sim/world';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

/** Sağlık dışında her şeyi olan sokak; ev (22, 29). */
function sokak(seviye: 1 | 2, ...saglik: ('saglikOcagi' | 'hastane')[]) {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = [];
  w.placeRoads(row(4, 30, 50), 2);
  w.zoneTiles([[22, 29]], Zone.Residential);
  w.placeBuilding(22, 29, seviye);
  [[18, 31, 'okul'], [26, 31, 'polis'], [28, 31, 'itfaiye'], [20, 31, 'park'], [30, 31, 'sukulesi'], [31, 31, 'ruzgar']].forEach(([i, j, id]) => expect(w.placeService(i as number, j as number, id as never)).toBe(true));
  saglik.forEach((id, k) => expect(w.placeService(23 + k, 31, id)).toBe(true));
  w.step();
  return { w, b: w.buildingAt(22, 29)! };
}

afterEach(() => { SAGLIK_OCAGI.acik = SAGLIK_OCAGI.ambulans = true; });

describe('sağlık ocağı (SORULAR 253)', () => {
  it('ilk şehirde kurulabilir: baştan açık ve hastaneden çok ucuz', () => {
    expect(kilitNufus('hizmet', 'saglikOcagi')).toBe(0);
    expect(HIZMET_FIYAT.saglikOcagi.fiyat).toBeLessThan(HIZMET_FIYAT.okul.fiyat);
    expect(HIZMET_FIYAT.saglikOcagi.fiyat * 4).toBeLessThan(HIZMET_FIYAT.hastane.fiyat);
  });

  it('küçük eve ocak yeter, hastane de yeter; hiçbiri yoksa ev sağlık bekler', () => {
    expect(sokak(1).w.missingNeed(sokak(1).b)).toBe('saglik');
    for (const id of ['saglikOcagi', 'hastane'] as const) { const { w, b } = sokak(1, id); expect(w.missingNeed(b), id).toBeNull(); }
  });

  it('apartman olmak için hastane gerekir', () => {
    const o = sokak(2, 'saglikOcagi');
    expect(o.w.missingNeed(o.b)).toBe('hastane');
    const h = sokak(2, 'hastane');
    expect(['hastane', 'saglik']).not.toContain(h.w.missingNeed(h.b));
  });

  it('halka önerilen yapının menzilidir', () => {
    const { w } = sokak(1);
    for (let k = 0; k < 300; k++) w.step();
    expect(nedenAt(w, 22, 29)!.halka!.r).toBe(yeterliYaricap('saglik'));
    expect(yeterliYaricap('saglik')).toBeLessThan(yeterliYaricap('hastane'));
    const [r, p] = HIZMETLER.saglikOcagi.kapsam.saglik!;
    expect(p * (1 - (yeterliYaricap('saglik') / r) ** 2 * 0.7)).toBeGreaterThanOrEqual(YETERLI - 1e-9);
  });

  it('eski çağlarda adı Dispanser, sözleri de öyle', () => {
    expect(hizmetAd('saglikOcagi', '1900')).toBe('Dispanser');
    expect(hizmetAd('saglikOcagi', '1950')).toBe('Dispanser');
    expect(CAG_SOZ).toContain(IHTIYAC_ACIKLAMA.saglik.split('sağlık ocağı').join('dispanser'));
    expect(CAG_SOZ).toContain(SORUN.bekleyenSoz.saglik.split('sağlık ocağı').join('dispanser'));
  });

  it('kapalıyken eski kural: ocak kurulamaz, küçük ev de hastane ister', () => {
    SAGLIK_OCAGI.acik = false;
    expect(hizmetVar('saglikOcagi', 'gunumuz')).toBe(false);
    const { w, b } = sokak(1);
    expect(w.placeService(24, 31, 'saglikOcagi')).toBe(false);
    expect(w.missingNeed(b)).toBe('hastane');
    const h = sokak(1, 'hastane');
    expect(h.w.missingNeed(h.b)).toBeNull();
  });

  describe('ambulans', () => {
    const hasta = (w: World, b: { i: number; j: number }) => w.events.start(w.buildingAt(b.i, b.j)!, 'hastalik');
    const cikis = (w: World, k?: number) => (k === undefined ? null : w.buildings.get(k)!.service);

    it('hastane yokken ocaktan çıkar, komşu iyileşir', () => {
      const { w, b } = sokak(1, 'saglikOcagi'), ev = hasta(w, b);
      expect(ev.durum).toBe('yolda');
      expect(cikis(w, ev.istasyon)).toBe('saglikOcagi');
      for (let k = 0; k < 4000 && w.events.list.includes(ev); k++) w.step();
      expect(w.events.list).not.toContain(ev);
      expect(w.events.cozulen).toBeGreaterThan(0);
    });

    it('ikisi de varsa yakın olandan çıkar', () => {
      const { w, b } = sokak(1, 'saglikOcagi');
      expect(w.placeService(40, 31, 'hastane')).toBe(true);
      expect(cikis(w, hasta(w, b).istasyon)).toBe('saglikOcagi');
      const h = sokak(1, 'hastane');
      expect(h.w.placeService(45, 31, 'saglikOcagi')).toBe(true);
      expect(cikis(h.w, hasta(h.w, h.b).istasyon)).toBe('hastane');
    });

    it('hiçbiri yoksa ocak önerir; eski çağda dispanser der', () => {
      const { w, b } = sokak(1), ev = hasta(w, b);
      expect(ev.durum).toBe('bekliyor');
      expect(w.events.status(ev)).toBe('🩺');
      expect(w.events.help(b.i, b.j)).toBe(OLAYLAR.hastalik.yardimYok);
      w.cag = '1900';
      expect(w.events.help(b.i, b.j)).toBe('Dispanser yok. Dispanser kurarsan ambulans gelir 🚑');
      expect(CAG_SOZ).toContain('Dispanser yok. Dispanser kurarsan ambulans gelir 🚑');
    });

    it('kapalıyken yalnızca hastaneden çıkar, eski cümleyi söyler', () => {
      SAGLIK_OCAGI.ambulans = false;
      const { w, b } = sokak(1, 'saglikOcagi'), ev = hasta(w, b);
      expect(ev.durum).toBe('bekliyor');
      expect(w.events.status(ev)).toBe('🏥');
      expect(w.events.help(b.i, b.j)).toBe(EKIP_METIN.hastaneYok);
    });

    it('köyde patikanın ucundaki ocaktan da gelir', () => {
      const w = new World(5, 64, { flat: true });
      w.terrain.trees = [];
      w.placeRoads(row(4, 30, 50), 1);
      const kir: [number, number][] = [];
      for (let j = 17; j < 30; j++) for (let i = 16; i < 30; i++) if (i !== 22 && !(i === 23 && j === 22)) kir.push([i, j]);
      w.zoneTiles(kir, Zone.Residential, 2);
      w.placePaths(Array.from({ length: 9 }, (_, k) => [22, 29 - k] as [number, number]));
      expect(w.placeService(23, 22, 'saglikOcagi')).toBe(true);
      w.placeBuilding(18, 29, 1);
      w.step();
      const ev = hasta(w, { i: 18, j: 29 });
      expect(cikis(w, ev.istasyon)).toBe('saglikOcagi');
      expect(ev.durum).toBe('yolda');
    });
  });
});
