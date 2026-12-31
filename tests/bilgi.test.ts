import { describe, expect, it } from 'vitest';
import { BINALAR } from '../src/data/binalar';
import { HIZMETLER, type HizmetId } from '../src/data/hizmetler';
import { bilgiTurleri, ogeBilgileri } from '../src/sim/bilgi';
import { buildDemoCity } from '../src/sim/demo';
import { BILGI } from '../src/data/bilgi';
import { bilgiAyrinti, bilgiListe, bilgiSekme, type BilgiVeri } from '../src/ui/bilgiKart';
import { BILGI_BOLUM } from '../src/data/bilgi';
import { EKONOMI } from '../src/data/ekonomi';
import { SUSLAR } from '../src/data/suslar';
import { digerBilgileri, yolGideri } from '../src/sim/bilgiDiger';
import { digerAyrinti, digerListe } from '../src/ui/bilgiKart';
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

describe('Ne kazandırır? yollar, raylar, peyzaj (SORULAR 319, 3. adım)', () => {
  const diger = (w: World, b: 'yol' | 'ray' | 'peyzaj', id: string) => digerBilgileri(w, b).find((o) => o.id === id)!;

  it('yazan fiyat ve bakım, gerçekten kurulunca ödenen ve bütçede çıkandır', () => {
    for (const usta of [false, true]) {
      const w = sehir();
      if (usta) { w.yardimSec('sim'); w.events.yas = 'buyuk'; w.ekoBas = -1e9; }
      for (const [r, j] of [[1, 10], [2, 14], [3, 18]] as const) {
        const o = diger(w, 'yol', `yol${r}`), para = w.money, once = net(w);
        expect(w.placeRoads([[5, j], [6, j], [7, j], [8, j]], r)).toBe(4);
        expect(para - w.money).toBe(4 * o.fiyat!); expect(once - net(w)).toBeCloseTo(4 * o.bakim!, 6);
        expect(diger(w, 'yol', `yol${r}`).adet).toBe(o.adet! + 4);
      }
      const g = yolGideri(w); expect(g.adet).toBe(64 + 12); expect(g.toplam).toBeCloseTo(g.adet * g.kare, 6);
    }
    const w = sehir();
    let para = w.money;
    const p = diger(w, 'yol', 'patika'); w.placePaths([[5, 40], [6, 40], [7, 40]]); expect(para - w.money).toBe(3 * p.fiyat!);
    para = w.money;
    const r = diger(w, 'ray', 'ray1'); expect(w.placeRails([[10, 50], [11, 50], [12, 50], [13, 50]], 1)).toBeGreaterThan(0); expect(para - w.money).toBe(4 * r.fiyat!);
    para = w.money;
    const c = diger(w, 'peyzaj', 'sus-cesme'); expect(w.placeDecor([[20, 45]], 'cesme')).toBe(1); expect(para - w.money).toBe(c.fiyat);
    expect(diger(w, 'peyzaj', 'sus-cesme').adet).toBe(1);
  });

  it('şehri değiştirmez; bütün düğmeler listede, kartta kur düğmesi var, adlar boş değil', () => {
    const w = buildDemoCity(); w.mode = 'simulasyon';
    const once = JSON.stringify(w.toSave()), n = net(w), v = { ...w.version };
    const hepsi = (['yol', 'ray', 'peyzaj'] as const).flatMap((b) => { const l = digerBilgileri(w, b), h = digerListe(l, b, false); for (const o of l) expect(h).toContain(`data-bd="${o.id}"`); return l; });
    expect(JSON.stringify(w.toSave())).toBe(once); expect(net(w)).toBe(n); expect(w.version).toEqual(v);
    expect(new Set(hepsi.map((o) => o.id)).size).toBe(hepsi.length);
    for (const o of hepsi) {
      const k = digerAyrinti(o, false, yolGideri(w));
      expect(k, o.id).toMatch(/data-bkurd|bkilit/); expect(k, o.id).not.toMatch(/undefined|NaN/); expect(o.ad && o.ipucu, o.id).toBeTruthy();
    }
    for (const r of Object.keys(EKONOMI.yol)) expect(hepsi.some((o) => o.id === `yol${r}`), r).toBe(true);
    for (const r of Object.keys(EKONOMI.kavsak)) expect(hepsi.some((o) => o.id === `kavsak${r}`), r).toBe(true);
    for (const o of hepsi) if (o.sus) expect(o.fiyat).toBe(SUSLAR[o.sus].fiyat);
  });

  it('serbestte para yok, küçüklerde bakım sözle, kapatınca bölüm düğmeleri yok', () => {
    const s = new World(5, 48, { flat: true });
    expect(digerBilgileri(s, 'yol').every((o) => o.fiyat === null && o.bakim === null && !o.ek.length)).toBe(true);
    expect(digerListe(digerBilgileri(s, 'yol'), 'yol', false)).not.toContain('🪙');
    const w = sehir();
    expect(digerListe(digerBilgileri(w, 'yol'), 'yol', true)).not.toContain('−0,5');
    expect(digerListe(digerBilgileri(w, 'yol'), 'yol', false)).toContain('−0,5');
    BILGI_BOLUM.diger = false; try { expect(digerListe([], 'yol', false)).not.toContain('data-bbolum'); } finally { BILGI_BOLUM.diger = true; }
  });
});
