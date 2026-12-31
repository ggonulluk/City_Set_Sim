import { describe, expect, it } from 'vitest';
import { BINALAR } from '../src/data/binalar';
import { HIZMETLER, type HizmetId } from '../src/data/hizmetler';
import { bilgiTurleri, ogeBilgileri } from '../src/sim/bilgi';
import { buildDemoCity } from '../src/sim/demo';
import { BILGI } from '../src/data/bilgi';
import { bilgiAyrinti, bilgiListe, bilgiSekme, type BilgiVeri } from '../src/ui/bilgiKart';
import { World } from '../src/sim/world';

const net = (w: World) => { const b = w.budgetPerDay(); return b.gelir - b.gider; };
const bul = (w: World, tur: string) => ogeBilgileri(w, [tur as HizmetId])[0];
/** Yolu şehir dışına çıkan küçük bütçeli şehir. */
const sehir = () => {
  const w = new World(5, 64, { flat: true }); w.rekor = 5000; w.butceliyeGec(); w.money = 1e6;
  w.placeRoads(Array.from({ length: 64 }, (_, k) => [k, 30] as [number, number]), 2);
  for (let i = 5; i < 25; i++) { w.zoneTiles([[i, 29]], i % 3 ? 1 : 2); expect(w.placeBuilding(i, 29, 2)).toBeTruthy(); }
  for (let k = 0; k < 30; k++) w.step();
  return w;
};

describe('Ne kazandırır? hesabı (SORULAR 319)', () => {
  it('söylediği fark, yapı gerçekten kurulunca bütçede olan farktır', () => {
    const w = sehir();
    let i = 27;
    for (const id of ['park', 'polis', 'heykel', 'heykel', 'sinema', 'sinema', 'otogar', 'banka'] as HizmetId[]) {
      const b = bul(w, id), once = net(w);
      expect(w.placeService(i, 31, id), id).toBeTruthy(); i += HIZMETLER[id].boyut + 1;
      expect(net(w) - once, id).toBeCloseTo(b.birDaha!, 6);
    }
    expect(bul(w, 'heykel').adet).toBe(2);
  });

  it('şehirdekilerin toplamı, yıkılınca eksilen paradır; bölgenin farkı yeni binanınkidir', () => {
    const w = sehir();
    w.placeService(30, 31, 'muze'); w.placeService(34, 31, 'muze');
    const m = bul(w, 'muze'), once = net(w);
    for (const b of [...w.buildings.values()]) if (b.service === 'muze') w.bulldoze([[b.i, b.j]]);
    expect(once - net(w)).toBeCloseTo(m.simdi!, 6);
    for (const [z, s] of [[1, 1], [2, 1], [2, 3]] as const) {
      const once2 = net(w), v = bul(w, `z${z}`).boylar![s - 1], i = 40 + z * 2 + s;
      w.zoneTiles([[i, 29]], z); expect(w.placeBuilding(i, 29, s)).toBeTruthy();
      expect(net(w) - once2).toBeCloseTo(v, 6);
    }
    expect(bul(w, 'z1').boylar).toHaveLength(BINALAR[1].length);
  });

  it('şehri değiştirmez; deneme şehrinde her tür için sonlu sayı verir', () => {
    const w = buildDemoCity(); w.mode = 'simulasyon';
    for (let k = 0; k < 20; k++) w.step();
    const once = JSON.stringify(w.toSave()), n = net(w), adet = w.buildings.size, v = JSON.stringify(w.version);
    const l = ogeBilgileri(w);
    expect(JSON.stringify(w.toSave())).toBe(once); expect(net(w)).toBe(n); expect(w.buildings.size).toBe(adet); expect(JSON.stringify(w.version)).toBe(v);
    expect(l.map((x) => x.tur)).toEqual(bilgiTurleri(w));
    for (const x of l) for (const s of [x.simdi, x.birDaha, ...(x.boylar ?? [])]) if (s !== null) expect(Number.isFinite(s), x.tur).toBe(true);
    const muze = l.find((x) => x.tur === 'muze')!;
    expect(muze.birDaha!).toBeLessThan(muze.simdi!); // azalan getiri
  });

  it('kart: listede her tür, ayrıntıda kur düğmesi; küçüklerde söz; sıralama; kapatınca sekme yok', () => {
    const w = sehir(), ad = (t: string) => ({ ikon: '·', ad: t }), v: BilgiVeri = { ogeler: ogeBilgileri(w), sozlu: false, indirim: 0, ister: { 1: [], 2: [], 3: [] } };
    const l = bilgiListe(v, ad, 'tur');
    for (const o of v.ogeler) { expect(l).toContain(`data-bt="${o.tur}"`); expect(bilgiAyrinti(v, ad, o.tur)).toMatch(/data-bkur|bkilit/); }
    const sira = [...bilgiListe(v, ad, 'kazanc').matchAll(/data-bt="(\w+)"/g)].map((m) => v.ogeler.find((o) => o.tur === m[1])!.birDaha ?? -1e9);
    expect(sira).toEqual([...sira].sort((a, b) => b - a));
    const k = { ...v, sozlu: true };
    expect(bilgiListe(k, ad, 'tur')).toContain('bakımı var'); expect(bilgiAyrinti(k, ad, 'okul')).not.toMatch(/ayda [+−]/);
    BILGI.acik = false; try { expect(bilgiSekme(0)).toBe(''); } finally { BILGI.acik = true; }
  });

  it('serbest oyunda para yok; yere bağlı ve tek yapıda sahte sayı verilmez; dış yol yoksa söylenir', () => {
    const s = new World(5, 48, { flat: true });
    expect(ogeBilgileri(s).every((x) => x.fiyat === null && x.birDaha === null && x.simdi === null)).toBe(true);
    const w = sehir();
    expect([bul(w, 'pazar').birDaha, bul(w, 'pazar').not]).toEqual([null, 'yer']);
    const k = new World(5, 48, { flat: true }); k.butceliyeGec();
    expect(bul(k, 'muze').not).toBe('yolYok'); expect(bul(k, 'muze').kilit).toBeGreaterThan(0); expect(bul(k, 'park').kilit).toBeNull();
  });
});
