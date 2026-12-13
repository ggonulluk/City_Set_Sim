import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { SAVE_VERSION } from '../src/sim/save';
import { dosyaAdi, dosyaOku, dosyaYap, DOSYA_SURUM } from '../src/ui/dosya';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function sehir() {
  const w = new World(9, 64, { flat: true });
  w.placeRoads(row(10, 30, 20), 2);
  w.zoneTiles(row(12, 29, 6), Zone.Residential);
  for (let k = 0; k < 300; k++) w.step();
  w.setAd('Çiçekli Köy');
  return w;
}

describe('şehir dosyası (Not 49)', () => {
  it('dosyaya yazılan şehir aynen geri açılır', () => {
    const w = sehir();
    const r = dosyaOku(dosyaYap(w.toSave(), w.ad));
    if ('hata' in r) throw new Error(r.hata);
    const y = World.fromSave(r.kayit);
    expect(y.ad).toBe('Çiçekli Köy');
    expect(y.buildings.size).toBe(w.buildings.size);
    expect(y.tick).toBe(w.tick);
    expect(JSON.stringify(y.toSave())).toBe(JSON.stringify(w.toSave()));
  });

  it('hata ayıklamada K ile indirilen ham kayıt da açılır', () => {
    const w = sehir();
    const r = dosyaOku(JSON.stringify(w.toSave()));
    expect('kayit' in r).toBe(true);
  });

  it('bozuk, başka oyunun ve yeni sürümün dosyası nedeniyle reddedilir', () => {
    const k = sehir().toSave();
    expect(dosyaOku('bu bir resim değil')).toEqual({ hata: 'bozuk' });
    expect(dosyaOku('{}')).toEqual({ hata: 'bozuk' });
    expect(dosyaOku(JSON.stringify({ oyun: 'baska-oyun', kayit: k }))).toEqual({ hata: 'yabanci' });
    expect(dosyaOku(JSON.stringify({ oyun: 'minik-sehir', dosya: DOSYA_SURUM + 1, kayit: k }))).toEqual({ hata: 'yeni' });
    expect(dosyaOku(JSON.stringify({ oyun: 'minik-sehir', dosya: 1, kayit: { ...k, v: SAVE_VERSION + 1 } }))).toEqual({ hata: 'yeni' });
    expect(dosyaOku(JSON.stringify({ oyun: 'minik-sehir', dosya: 1, kayit: { ...k, map: 'mars' } }))).toEqual({ hata: 'bozuk' });
    expect(dosyaOku(JSON.stringify({ oyun: 'minik-sehir', dosya: 1, kayit: { ...k, heights: 5 } }))).toEqual({ hata: 'bozuk' });
  });

  it('dosya adı Türkçe harfsiz ve güvenli', () => {
    expect(dosyaAdi('Çiçekli Köy!', 12)).toBe('minik-sehir-Cicekli-Koy-gun12.json');
    expect(dosyaAdi(undefined, 3)).toBe('minik-sehir-sehrim-gun3.json');
    expect(dosyaAdi('../../gizli', 1)).toBe('minik-sehir-gizli-gun1.json');
  });
});
