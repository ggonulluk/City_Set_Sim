import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { MapEditor } from '../src/sim/mapEdit';
import { Tile } from '../src/sim/terrain';
import { AracTuru } from '../src/data/araclar';
import { Ray } from '../src/data/raylar';
import motor from '../src/audio/sound.ts?raw';
import { kornaAyar, kusOtus, ORTAM, ORTAM_YOK, ortamKarisim, ortamOlc, sirenleri } from '../src/audio/ortam';

/** Not 67: ortam sesi baktığın yere göre. Batı yarısı deniz, doğuda bir orman parçası. */
function dunya() {
  const w = new World(5, 64, { flat: true });
  const t = w.terrain, S = t.size + 1;
  for (let j = 0; j <= 64; j++) for (let i = 0; i <= 24; i++) t.heights[j * S + i] = t.waterLevel - 0.7;
  new MapEditor(t, w.seed).retile(0, 0, 63, 63);
  for (let j = 40; j < 56; j++) for (let i = 44; i < 60; i++) t.tiles[j * 64 + i] = Tile.Forest;
  return w;
}

describe('ortam sesi', () => {
  it('denize bakınca su, ormana bakınca doğa baskın', () => {
    const w = dunya();
    const deniz = ortamOlc(w, 10, 32, 8, 0);
    expect(deniz.su).toBeGreaterThan(0.9);
    const orman = ortamOlc(w, 52, 48, 6, 0);
    expect(orman.su).toBe(0);
    expect(orman.doga).toBeGreaterThan(0.8);
    const kara = ortamOlc(w, 36, 12, 6, 0);
    expect(kara.su + kara.doga).toBeLessThan(0.1);
  });

  it('uzaklaşınca rüzgâr artar', () => {
    const w = dunya();
    expect(ortamOlc(w, 36, 12, 6, 0).ruzgar).toBe(0);
    expect(ortamOlc(w, 36, 12, 6, 1).ruzgar).toBe(1);
  });

  it('vapur iskelesi görülen alandaysa vapur sesi', () => {
    const w = dunya();
    w.vapurlar.push([w.idx(25, 20), w.idx(25, 40)]);
    expect(ortamOlc(w, 26, 20, 8, 0).vapur).toBeGreaterThan(0.8);
    expect(ortamOlc(w, 55, 5, 8, 0).vapur).toBe(0);
  });

  it('en çok üç sürekli katman tam duyulur', () => {
    const k = ortamKarisim({ su: 1, doga: 1, ray: 0, takirti: 0, vapur: 0, ruzgar: 1, cocuk: 0, okul: 0 }, { cars: 150, yakinlik: 1, night: false });
    const tam = Object.entries(k).filter(([id, v]) => v >= ORTAM.tavan[id as keyof typeof ORTAM.tavan] * 0.9);
    expect(tam.length).toBe(ORTAM.enCok);
    // Sessiz yerde yalnızca trafik
    const bos = ortamKarisim(ORTAM_YOK, { cars: 0, yakinlik: 1, night: false });
    expect(bos.hum + bos.deniz + bos.ruzgar + bos.yaprak).toBe(0);
  });

  it('büyük haritada az örnekle ölçer', () => {
    const w = new World(5, 128, { flat: true });
    const t0 = performance.now();
    for (let n = 0; n < 50; n++) ortamOlc(w, 64, 64, 60, 1);
    expect((performance.now() - t0) / 50).toBeLessThan(2);
  });
});

describe('ortam sesi uzaklık', () => {
  it('çok uzaktan tren duyulmaz', () => {
    const w = dunya();
    w.vapurlar.push([w.idx(25, 20), w.idx(25, 40)]);
    expect(ortamOlc(w, 26, 20, 8, 1).vapur).toBeLessThan(0.5);
    expect(ortamOlc(w, 26, 20, 8, 1).ray).toBe(0);
  });
});

describe('çocuk sesi (Not 98)', () => {
  const kasaba = () => {
    const w = new World(5, 64, { flat: true });
    w.placeRoads(Array.from({ length: 30 }, (_, k) => [20 + k, 30] as [number, number]), 2);
    expect(w.placeService(30, 31, 'okul')).toBe(true);
    return w;
  };
  const saat = (w: World, ay: number, h: number) => { w.tick = ((ay * 24 + h) - 7) * 150; };
  it('okul açıkken ve yakından bakınca cıvıltı; gece, uzaktan ve yaz tatilinde yok', () => {
    const w = kasaba();
    saat(w, 1, 10); // Nisan, sabah
    expect(w.hour).toBeCloseTo(10);
    const yakin = ortamOlc(w, 31, 32, 6, 0);
    expect(yakin.cocuk).toBeGreaterThan(0.6);
    expect(yakin.okul).toBeGreaterThan(0.6);
    expect(ortamOlc(w, 31, 32, 6, 0.8).cocuk).toBe(0);
    expect(ortamOlc(w, 5, 5, 6, 0).cocuk).toBe(0);
    saat(w, 1, 22);
    expect(ortamOlc(w, 31, 32, 6, 0).cocuk).toBe(0);
    saat(w, 4, 10); // Temmuz: tatil
    expect(ortamOlc(w, 31, 32, 6, 0).cocuk).toBe(0);
    expect(ortamOlc(w, 31, 32, 6, 0).okul).toBe(0);
    expect(ortamKarisim({ ...ORTAM_YOK, cocuk: 1 }, { cars: 0, yakinlik: 1, night: true }).cocuk).toBe(0);
  });
  it('oyun alanı süsü yazın da öğleden sonra cıvıldar', () => {
    const w = new World(5, 64, { flat: true });
    w.placeDecor([[30, 30]], 'oyun');
    saat(w, 4, 15);
    expect(ortamOlc(w, 30.5, 30.5, 6, 0).cocuk).toBeGreaterThan(0.8);
  });
});

describe('kuş ve korna (SORULAR 182, 183)', () => {
  it('ötüş telefon zili gibi değil: aralar eşit, perdeler aynı olmaz', () => {
    let s = 7;
    const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 200; k++) {
      const l = kusOtus(rand);
      for (let i = 1; i < l.length; i++) {
        expect(Math.abs(l[i].f - l[i - 1].f) / l[i].f).toBeGreaterThan(0.1);
        expect(l[i].t).toBeGreaterThan(l[i - 1].t + l[i - 1].sure);
      }
      if (l.length > 2) expect(Math.abs(l[2].t - 2 * l[1].t)).toBeGreaterThan(1e-4);
    }
  });

  it('ağustos böceği yalnızca yaz gecesi, yeşilde daha çok', () => {
    const b = (ay: number, night: boolean, doga = 1) => ortamKarisim({ ...ORTAM_YOK, doga }, { cars: 0, yakinlik: 1, night, ay }).bocek;
    expect(b(4, true)).toBeGreaterThan(b(4, true, 0));
    expect(b(4, true, 0)).toBeGreaterThan(0);
    expect(b(4, false)).toBe(0);
    for (const kis of [9, 10, 11]) expect(b(kis, true)).toBe(0);
  });

  it('yağmur sesi yalnızca yağmurda; o sırada böcek susar, çocuk sesi kısılır (Not 50)', () => {
    const k = (yagmur: number, night = false) => ortamKarisim({ ...ORTAM_YOK, doga: 0.5, cocuk: 1 }, { cars: 0, yakinlik: 1, night, ay: 4, yagmur });
    expect(k(0).yagmur).toBe(0);
    expect(k(1).yagmur).toBeGreaterThan(k(0.35).yagmur);
    expect(k(1).cocuk).toBeLessThan(k(0).cocuk * 0.5);
    expect(k(1, true).bocek).toBe(0);
  });

  it('korna yalnızca sıkışık yola yakından bakınca; sıkıştıkça güçlü, gece seyrek', () => {
    expect(kornaAyar(1, 0, false)).toBeNull();
    expect(kornaAyar(0.05, 1, false)).toBeNull();
    const az = kornaAyar(0.3, 1, false)!, cok = kornaAyar(1, 1, false)!;
    expect(cok.guc).toBeGreaterThan(az.guc);
    expect(cok.ara).toBeLessThan(az.ara);
    expect(kornaAyar(1, 1, true)!.ara).toBeGreaterThan(cok.ara);
  });
});

describe('gerçek kayıtlar (SORULAR 299)', () => {
  it('siren: her tür bir kez; görevsiz araç ve tamir ekibi çalmaz; 1900de çan', () => {
    const w = dunya(), ekle = (kind: number, task?: number) => w.traffic.cars.push({ kind, task } as never);
    ekle(AracTuru.Polis); ekle(AracTuru.Tamir, 1);
    expect(sirenleri(w)).toEqual([]);
    ekle(AracTuru.Polis, 2); ekle(AracTuru.Itfaiye, 3); ekle(AracTuru.Itfaiye, 4);
    expect(sirenleri(w)).toEqual(['itfaiye', 'polis']);
    w.cag = '1900';
    expect(sirenleri(w)).toEqual(['zil']);
  });
  it('takırtı: giden trende tam, tramvayda hafif, duranda yok', () => {
    const w = dunya(), tak = (kind: number, wait: number) => {
      w.railNet.trains.length = 0; w.railNet.trains.push({ kind, wait } as never);
      w.railNet.pose = (() => [40, 20, 0]) as never;
      return ortamOlc(w, 40, 20, 8, 0).takirti;
    };
    expect(tak(Ray.Tren, 0)).toBeCloseTo(1); expect(tak(Ray.Tramvay, 0)).toBeCloseTo(ORTAM.tramvayPay); expect(tak(Ray.Tren, 2)).toBe(0);
  });
  it('koddaki her kayıt dosyası depoda var, fazlası yok, kaynağı yazılı', () => {
    const dosya = Object.keys(import.meta.glob('../public/ses/*.mp3', { query: '?url' })).map((f) => f.split('/').pop()!.replace('.mp3', '')).sort();
    const kod = [...motor.split('const KAYIT = {')[1].split('} as const')[0].matchAll(/: '([\w-]+)'/g)].map((m) => m[1]);
    expect([...kod, 'cocuk-bahce'].sort()).toEqual(dosya);
    const kaynak = Object.values(import.meta.glob('../public/ses/KAYNAKLAR.md', { query: '?raw', import: 'default', eager: true }))[0] as string;
    for (const f of dosya) expect(kaynak).toContain(f);
  });
});
