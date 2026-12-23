import { describe, expect, it } from 'vitest';
import { World, Zone } from '../src/sim/world';
import { AracTuru } from '../src/data/araclar';
import { KOY, KOY_HIZMET_AD, KOY_METIN } from '../src/data/koy';
import { GIDA, HIZMET_RED } from '../src/data/hizmetler';
import { siraYolu } from '../src/render/tarimView';

const row = (i: number, j: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => [i + k, j]);

function town() {
  const w = new World(5, 64, { flat: true });
  w.placeRoads(row(4, 30, 50), 2);
  return w;
}

describe('köy ve tarım (Not 114)', () => {
  it('tarım yapısı köy olmadan kurulamaz, nedeni kayda uygun cümle', () => {
    const w = town();
    expect(w.koyVar()).toBe(false);
    expect(w.serviceWhy(10, 31, 'tarla')).toBe('koy');
    expect(w.placeService(10, 31, 'tarla')).toBe(false);
    expect(HIZMET_RED.koy).toBe(KOY_METIN.red);
    expect(KOY_METIN.red).not.toMatch(/\d/);
    // Fırın, market ve öteki hizmetler eskisi gibi her yere kurulur
    expect(w.placeService(20, 31, 'firin')).toBe(true);
  });

  it('kırsal bölgenin yanına kurulur; şehir bölgesi köy sayılmaz', () => {
    const w = town();
    w.zoneTiles(row(10, 34, 4), Zone.Residential, 0);
    expect(w.serviceWhy(10, 31, 'tarla')).toBe('koy');
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 2);
    expect(w.koyVar()).toBe(true);
    expect(w.placeService(30, 31, 'tarla')).toBe(true);
    expect(w.placeService(34, 31, 'ciftlik')).toBe(true);
    // Köyden uzak: yine olmaz
    expect(w.serviceWhy(10, 31, 'bahce')).toBe('koy');
  });

  it('köy diye planlanan yere kurulur; ad değişse, kayıttan açılsa, plan silinse de köyde kalır (Not 175)', () => {
    const w = town(), alan = Array.from({ length: 24 }, (_, k): [number, number] => [10 + k % 6, 31 + Math.floor(k / 6)]);
    const no = w.plan.yeni('', 4, 'koy');
    w.plan.boya(alan, no);
    expect(w.koyVar()).toBe(true);
    expect(w.koyAlani().length).toBe(24);
    expect(w.serviceWhy(10, 31, 'tarla')).toBe(null);
    expect(w.serviceWhy(10, 31, 'ambar')).toBe(null);
    expect(w.serviceWhy(20, 31, 'tarla')).toBe('koy'); // planın dışı
    w.plan.adDegistir(no, 'Çamlık');
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(y.placeService(10, 31, 'tarla')).toBe(true);
    y.plan.kaldir(no);
    expect(y.koyde(y.buildingAt(10, 31)!)).toBe(true);
    expect(y.serviceWhy(14, 31, 'ciftlik')).toBe('koy'); // plan gitti, yeni yapı kurulmaz
    // Kendi yazdığı adda köy geçmesi yeter; öteki türler köy değildir
    const z = town();
    z.plan.boya(alan, z.plan.yeni('Dedemin Köyü', 1));
    expect(z.serviceWhy(10, 31, 'ciftlik')).toBe(null);
    const s = town();
    s.plan.boya(alan, s.plan.yeni('', 2, 'sanayi'));
    expect(s.serviceWhy(10, 31, 'ciftlik')).toBe('koy');
  });

  it('kırsal bölgenin üstüne kurulan tarla köyde kalır (bölge silinse de)', () => {
    const w = town();
    w.zoneTiles([[20, 31], [21, 31], [20, 32], [21, 32]], Zone.Residential, 2);
    expect(w.placeService(20, 31, 'tarla')).toBe(true);
    const b = w.buildingAt(20, 31)!;
    expect(w.koyKaresi(w.idx(20, 31))).toBe(false);
    expect(w.koyde(b)).toBe(true);
  });

  it('köyün dışında kalan eski tarla yarı ürün verir', () => {
    const w = town();
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 2);
    expect(w.placeService(30, 31, 'tarla')).toBe(true);
    const b = w.buildingAt(30, 31)!;
    const tam = w.fieldYield(b);
    // Köy silinir (eski kayıtta şehrin ortasındaki tarla gibi)
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 0);
    expect(w.koyde(b)).toBe(false);
    expect(w.fieldYield(b)).toBeCloseTo(tam * KOY.disVerim);
  });

  it('köy önerisi: köy varsa köyün içi, yoksa şehrin ortasından uzak boş yol başı', () => {
    const w = town();
    w.zoneTiles(row(4, 29, 6), Zone.Residential);
    for (let k = 0; k < 200; k++) w.step();
    const yok = w.koyYeri();
    expect(yok).toBeDefined();
    expect(w.isRoad(...yok!)).toBe(true);
    w.zoneTiles(row(40, 32, 3), Zone.Residential, 2);
    const yer = w.koyYeri()!;
    expect(w.koyKaresi(w.idx(...yer))).toBe(true);
  });
});

/** Not 116: yoldan ayrılan patikanın ucunda, çevresi bölge çizilmiş itfaiye. */
function patikaKoyu(yog: 0 | 2) {
  const w = town();
  w.placePaths(Array.from({ length: 10 }, (_, k) => [40, 31 + k] as [number, number]));
  const alan: [number, number][] = [];
  for (let j = 33; j <= 44; j++) for (let i = 34; i <= 46; i++) if (i !== 40 && !(i >= 41 && i <= 42 && j >= 38 && j <= 39)) alan.push([i, j]);
  w.zoneTiles(alan, Zone.Residential, yog);
  expect(w.placeService(41, 38, 'itfaiye')).toBe(true);
  return { w, b: w.buildingAt(41, 38)! };
}

describe('köy hizmetleri (Not 116)', () => {
  it('köyün ortasındaki hizmet köy adını alır; şehirde eski adı', () => {
    const koy = patikaKoyu(2), sehir = patikaKoyu(0);
    expect(koy.w.kirsalda(41, 38, 2, 2)).toBe(true);
    expect(koy.w.koyHizmeti(koy.b)).toBe(true);
    expect(koy.w.binaAdi(koy.b)).toBe(KOY_HIZMET_AD.itfaiye);
    expect(sehir.w.koyHizmeti(sehir.b)).toBe(false);
    expect(sehir.w.binaAdi(sehir.b)).toBe('İtfaiye');
    for (const ad of Object.values(KOY_HIZMET_AD)) expect(ad).not.toMatch(/\d/);
  });

  it('şehrin kıyısındaki tek kırsal kare köy ortası sayılmaz', () => {
    const w = town();
    w.zoneTiles(row(10, 31, 8), Zone.Residential, 0);
    w.zoneTiles([[12, 33]], Zone.Residential, 2);
    expect(w.kirsalda(10, 32, 2, 2)).toBe(false);
  });

  it('köyde patika araç çıkaran hizmete yol sayılır; şehirde sayılmaz', () => {
    const koy = patikaKoyu(2), sehir = patikaKoyu(0);
    expect(koy.w.serviceConnected(koy.b)).toBe(true);
    expect(koy.w.koyPatikasi(koy.w.roadAccess(koy.b))).toBe(true);
    expect(sehir.w.serviceConnected(sehir.b)).toBe(false);
  });

  it('görev aracı köy patikasından geçer, yolda gittiğinden yavaş', () => {
    const { w, b } = patikaKoyu(2);
    const from = w.roadAccess(b), to = w.idx(20, 30);
    const path = w.traffic.route(from, to)!;
    expect(path).not.toBeNull();
    expect(path.some((k) => w.koyPatikasi(k))).toBe(true);
    expect(w.traffic.dispatch(from, to, AracTuru.Itfaiye)).toBeGreaterThan(0);
    expect(w.traffic.costOf(w.idx(40, 35))).toBeGreaterThan(w.traffic.costOf(w.idx(30, 30)) * 2);
  });
});

describe('ambar ve kış (Not 114, 3. aşama)', () => {
  /** Köy, tarlalar, fırın ve nüfus olmadan ekmek ihtiyacı: ihtiyacı elle veririz. */
  function ciftlikKoyu(ambar: boolean) {
    const w = town();
    w.zoneTiles(row(4, 34, 50), Zone.Residential, 2);
    for (const i of [6, 10, 14]) expect(w.placeService(i, 31, 'tarla')).toBe(true);
    expect(w.placeService(20, 31, 'firin')).toBe(true);
    if (ambar) expect(w.placeService(24, 31, 'ambar')).toBe(true);
    return w;
  }
  const ayaGit = (w: World, ay: number) => { while (w.ay !== ay) w.step(); };

  it('ambar yalnızca köye kurulur; nedeni kayda uygun', () => {
    const w = town();
    expect(w.serviceWhy(10, 31, 'ambar')).toBe('koyAmbar');
    expect(HIZMET_RED.koyAmbar).toBe(KOY_METIN.ambarRed);
    w.zoneTiles(row(8, 34, 6), Zone.Residential, 2);
    expect(w.placeService(10, 31, 'ambar')).toBe(true);
    for (const k of ['ambarRed', 'ambarKur', 'kisAmbar', 'kisAmbarsiz', 'kisBitti', 'ambarBitti', 'ambarDolu', 'ambarYarim', 'ambarBos'] as const) expect(KOY_METIN[k]).not.toMatch(/\d/);
  });

  it('kışın tarlalar az ürün verir', () => {
    const w = ciftlikKoyu(false);
    ayaGit(w, 5); w.step();
    const yaz = w.gida.bugday;
    ayaGit(w, KOY.kisAylar[0]); w.step();
    expect(w.kis).toBe(true);
    expect(w.gida.bugday).toBeCloseTo(yaz * KOY.kisVerim, -1);
  });

  it('ambar yazın artanı saklar, kışın eksiği verir; ambarsız köy kışın eksik kalır', () => {
    const ambarli = ciftlikKoyu(true), ambarsiz = ciftlikKoyu(false);
    // Ekmek isteyen evler: nüfus yaz üretimiyle kış üretimi arasında
    for (const w of [ambarli, ambarsiz]) {
      ayaGit(w, 7);
      w.zoneTiles(row(30, 29, 24), Zone.Residential, 0);
      w.zoneTiles(row(30, 28, 24), Zone.Residential, 0);
      for (let i = 30; i < 54; i++) for (const j of [29, 28]) {
        w.step();
        if (w.population * GIDA.kisiBasi >= w.gida.bugday * 0.6) break;
        w.placeBuilding(i, j, 3);
      }
      ayaGit(w, 8);
      expect(w.kis).toBe(false);
    }
    expect(ambarli.gida.ihtiyac).toBeGreaterThan(ambarli.gida.bugday * KOY.kisVerim);
    expect(ambarli.gida.ihtiyac).toBeLessThan(ambarli.gida.bugday);
    expect(ambarli.ambarStok).toBeGreaterThan(0);
    expect(ambarli.ambarDurum()).toBeGreaterThan(0);
    expect(ambarsiz.ambarStok).toBe(0);
    for (const w of [ambarli, ambarsiz]) { ayaGit(w, KOY.kisAylar[0]); for (let k = 0; k < 300; k++) w.step(); }
    expect(ambarli.ambarDestek).toBeGreaterThan(0);
    expect(ambarli.gida.bugday).toBeGreaterThan(ambarsiz.gida.bugday);
    expect(ambarsiz.gida.bugday).toBeLessThan(ambarsiz.gida.ihtiyac);
  }, 30000);

  it('ambardaki buğday kayda yazılır', () => {
    const w = ciftlikKoyu(true);
    ayaGit(w, 8);
    const stok = Math.round(w.ambarStok);
    expect(stok).toBeGreaterThan(0);
    const y = World.fromSave(w.toSave());
    expect(Math.round(y.ambarStok)).toBe(stok);
  });
});

describe('Köy alanı ve ekmek cümlesi', () => {
  it('köy alanı kırsal karelerin çevresini verir; ekmek cümlesi duruma göre, sayısız', () => {
    const w = town();
    expect(w.koyAlani().length).toBe(0);
    expect(w.ekmekSoz()).toBe('ekmekKoyYok');
    w.zoneTiles(row(30, 34, 4), Zone.Residential, 2);
    const alan = w.koyAlani();
    expect(alan.length).toBeGreaterThan(0);
    // Köyden uzak kare alanda değil, yol karesi de değil
    expect(alan.includes(w.idx(5, 34))).toBe(false);
    expect(alan.every((k) => !w.roads[k])).toBe(true);
    // Alandaki her kareye tarla kurulabilir (köy kuralı açısından)
    for (const k of alan) expect(w.koyYakin(k % w.size, Math.floor(k / w.size))).toBe(true);
    for (const a of ['ekmekKoyYok', 'ekmekYetiyor', 'ekmekKisAmbar', 'ekmekKis', 'ekmekKoyKucuk', 'ekmekFirin'] as const) expect(KOY_METIN[a]).not.toMatch(/\d/);
  });
});

describe('traktör ve biçerdöver (Not 114, 4. aşama)', () => {
  function koy(ders: boolean) {
    const w = town();
    w.zoneTiles(row(4, 34, 50), Zone.Residential, 2);
    for (const i of [6, 10]) expect(w.placeService(i, 31, 'tarla')).toBe(true);
    if (ders) w.akademi.add(KOY.bicerdoverDers);
    return w;
  }
  const ayaGit = (w: World, ay: number) => { while (w.ay !== ay) w.step(); };

  it('hasat ayında biçerdöver buğdayı artırır; ders yoksa artmaz', () => {
    const dersli = koy(true), derssiz = koy(false);
    for (const w of [dersli, derssiz]) { ayaGit(w, KOY.hasatAy - 1); w.step(); }
    const once = dersli.gida.bugday;
    expect(derssiz.gida.bugday).toBe(once);
    for (const w of [dersli, derssiz]) { ayaGit(w, KOY.hasatAy); w.step(); }
    expect(dersli.hasat).toBe(true);
    expect(derssiz.hasat).toBe(false);
    expect(dersli.gida.bugday).toBeCloseTo(once * KOY.hasatCarpan, -1);
    expect(derssiz.gida.bugday).toBe(once);
  });

  it('hasat başlayınca ve bitince haber; cümleler sayısız', () => {
    const w = koy(true);
    ayaGit(w, KOY.hasatAy - 1);
    w.events.news.length = 0;
    ayaGit(w, KOY.hasatAy + 1); w.step();
    const metin = w.events.news.map((n) => n.text);
    expect(metin).toContain(KOY_METIN.hasat);
    expect(metin).toContain(KOY_METIN.hasatBitti);
    for (const k of ['hasat', 'hasatBitti'] as const) expect(KOY_METIN[k]).not.toMatch(/\d/);
  }, 30000);

  it('sıra yolu tarlanın içinde kalır ve sürekli', () => {
    let onceki = siraYolu(0);
    for (let t = 0; t < 30; t += 0.05) {
      const [x, z] = siraYolu(t);
      expect(x).toBeGreaterThanOrEqual(-0.21); expect(x).toBeLessThanOrEqual(0.81);
      expect(z).toBeGreaterThanOrEqual(-0.81); expect(z).toBeLessThanOrEqual(0.6);
      expect(Math.hypot(x - onceki[0], z - onceki[1])).toBeLessThan(0.3);
      onceki = siraYolu(t);
    }
  });
});
