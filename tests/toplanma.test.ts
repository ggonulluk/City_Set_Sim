import { afterEach, describe, expect, it } from 'vitest';
import { DEPREM } from '../src/data/olaylar';
import { findProblem } from '../src/sim/problems';
import { HAZIRLIK, HAZIRLIK_METIN, SUSLAR, susVar, TOPLAN, TOPLAN_METIN, TOPLANMA } from '../src/data/suslar';
import { ucgen } from '../src/render/lod';
import { toplanmaTabelasi } from '../src/render/toplanma';
import { buildDemoCity } from '../src/sim/demo';
import { toplanmaAlani } from '../src/sim/toplanma';
import { GeriAl } from '../src/sim/undo';
import { yayaKonum } from '../src/sim/takip';
import { World } from '../src/sim/world';

const satir = (n: number, j: number, i0 = 10): [number, number][] => Array.from({ length: n }, (_, k) => [i0 + k, j]);
/** Düz şehir: j=20 boyunca sokak, üstünde evler (10-19), sokağın sonunda boş çayır. */
const sehir = () => {
  const w = new World(5, 64, { flat: true });
  w.terrain.trees = []; w.version.trees++; w.money = 1e6;
  w.placeRoads(satir(30, 20), 1);
  for (let i = 10; i < 20; i++) { w.zoneTiles([[i, 19]], 1); w.placeBuilding(i, 19, 1); }
  return w;
};
const kur = (w: World, i: number, j: number) => { expect(w.placeDecor([[i, j]], 'toplanma')).toBe(1); return toplanmaAlani(w, w.idx(i, j)); };
afterEach(() => { TOPLANMA.acik = TOPLAN.acik = HAZIRLIK.acik = true; });
/** n saniye oynat; haberleri topla. */
const oyna = (w: World, sn: number, her?: () => void) => { const h: string[] = []; for (let k = 0; k < sn * 10; k++) { w.step(); h.push(...w.events.news.splice(0).map((x) => x.text)); her?.(); } return h; };
const toplu = (w: World) => w.traffic.walkers.filter((p) => p.toplan !== undefined);

describe('toplanma alanı (SORULAR 270)', () => {
  it('yolun yanındaki boş çayır: yakındaki evler gelir, 5×5 karelik yer sayılır', () => {
    const w = sehir(), a = kur(w, 24, 23);
    expect(a.kareler.length).toBe(25);
    expect(a.kisi).toBe(TOPLANMA.enCok);
    expect(a.evler.length).toBe(w.buildings.size);
    expect(a.eksik).toBeNull();
  });

  it('uzaktaki ev sayılmaz; yola bağlı olmayan yere kimse gelemez', () => {
    const w = sehir();
    const uzak = kur(w, 37, 22);
    expect(uzak.evler.length).toBeLessThan(w.buildings.size);
    expect(kur(w, 24, 40).eksik).toBe('evYok');
  });

  it('bina, bölge, yol ve su yer sayılmaz: darsa söylenir; park sayılır', () => {
    const w = sehir();
    w.zoneTiles([...satir(5, 22, 22), ...satir(5, 24, 22), [22, 23], [26, 23]], 1);
    expect(kur(w, 24, 23)).toMatchObject({ eksik: 'dar' });
    expect(toplanmaAlani(w, w.idx(24, 23)).kareler.length).toBe(3);
    const v = sehir(), once = toplanmaAlani(v, v.idx(24, 22)).kareler.length;
    v.placeService(24, 21, 'park');
    expect(v.buildingAt(24, 21)?.service).toBe('park');
    expect(toplanmaAlani(v, v.idx(24, 22)).kareler.length).toBe(once);
  });

  it('fiyat, kayıt, geri alma', () => {
    const w = sehir(), g = new GeriAl();
    expect(w.decorCost([[24, 23]], 'toplanma')).toBe(SUSLAR.toplanma.fiyat);
    g.before(w); kur(w, 24, 23); g.commit(w);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(24, 23)).toBe('toplanma');
    expect(g.undo(w)!.decorAt(24, 23)).toBeNull();
  });

  it('düğme 1900 ve 1950’de yok; kapatınca hiçbir çağda yok, kurulmuş olan kalır', () => {
    expect((['1900', '1950', 'gunumuz', 'gelecek'] as const).map((c) => susVar('toplanma', 'vadi', 'orta', c))).toEqual([false, false, true, true]);
    const w = sehir(); kur(w, 24, 23);
    TOPLANMA.acik = false;
    expect(susVar('toplanma', 'vadi', 'orta', 'gunumuz')).toBe(false);
    expect(World.fromSave(w.toSave()).decorAt(24, 23)).toBe('toplanma');
  });

  it('deneme şehrinde evleri olan geniş bir alan var; model hafif', () => {
    const w = buildDemoCity(), k = [...w.decor.keys()].find((n) => w.decorAt(n % w.size, Math.floor(n / w.size)) === 'toplanma')!;
    const a = toplanmaAlani(w, k);
    expect(a.eksik).toBeNull();
    expect(a.evler.length).toBeGreaterThan(20);
    expect(ucgen(toplanmaTabelasi())).toBeLessThanOrEqual(200);
  });
});

describe('toplanma ve tatbikat (SORULAR 270, 2. adım)', () => {
  it('tatbikat: aileler yürür, açık karelerde durur, aynı yoldan eve döner', () => {
    const w = sehir(), k = w.idx(24, 23), a = kur(w, 24, 23);
    expect(w.traffic.toplanma.tatbikat(k)).toBe('basladi');
    expect(w.traffic.toplanma.tatbikat(k)).toBe('mesgul');
    let enCok = 0, duran = 0;
    const acik = new Set(a.kareler);
    const h = oyna(w, 150, () => {
      const l = toplu(w); enCok = Math.max(enCok, l.length);
      const d = l.filter((p) => p.hal === 'toplan' && p.wait > 0 && !p.doner); duran = Math.max(duran, d.length);
      for (const p of d) { const n = w.idx(Math.floor(p.yer!.x), Math.floor(p.yer!.z)); expect(acik.has(n) && n !== k).toBe(true); }
    });
    expect(enCok).toBe(w.buildings.size * TOPLAN.aile);
    expect(duran).toBe(enCok);
    expect(h.filter((x) => x === TOPLAN_METIN.tatbikat || x === TOPLAN_METIN.tatbikatBitti)).toEqual([TOPLAN_METIN.tatbikat, TOPLAN_METIN.tatbikatBitti]);
    expect(toplu(w)).toEqual([]);
    expect(w.traffic.toplanma.tatbikat(k)).toBe('bugun'); // günde bir kez
  });

  it('hiç sıçrama yok: kişi bir tikte ancak bir adım gider, dönüşte de', () => {
    const w = sehir(); kur(w, 24, 23); w.traffic.toplanma.tatbikat(w.idx(24, 23));
    const once = new Map<number, [number, number]>(); let en = 0;
    oyna(w, 150, () => {
      for (const p of toplu(w)) {
        const y = yayaKonum(w, p, { x: 0, z: 0, dx: 0, dz: 0 }), o = once.get(p.id);
        if (o) en = Math.max(en, Math.hypot(y.x - o[0], y.z - o[1]));
        once.set(p.id, [y.x, y.z]);
      }
    });
    expect(en).toBeLessThan(0.16);
  });

  it('sarsıntı: önce titreme geçer, sonra yürünür; uzun yolda kalan da geri döner', () => {
    const w = sehir(); kur(w, 24, 23); w.events.quake();
    expect(oyna(w, 3)).toContain(DEPREM.haber);
    expect(toplu(w).length).toBe(0);
    expect(oyna(w, 12)).toContain(TOPLAN_METIN.basladi);
    expect(toplu(w).length).toBeGreaterThan(0);
    w.traffic.toplanma.olay!.bit = w.tick; // yolda yakala
    oyna(w, 1);
    expect(toplu(w).every((p) => p.doner)).toBe(true);
    oyna(w, 60);
    expect(toplu(w)).toEqual([]);
  });

  it('tabela yoksa, yer darsa ya da kapalıysa eskisi gibi: yalnızca sarsıntı haberi', () => {
    const w = sehir(); w.events.quake();
    expect(w.traffic.toplanma.olay).toBeNull();
    const v = sehir(); kur(v, 24, 40); v.events.quake();
    expect(v.traffic.toplanma.olay).toBeNull();
    TOPLAN.acik = false;
    const u = sehir(); kur(u, 24, 23); u.events.quake();
    expect(u.traffic.toplanma.olay).toBeNull();
  });

  it('tabela kalkarsa dağılırlar; kayıt toplanmayı taşımaz; çok alanda da 60 kişi aşılmaz', () => {
    const w = sehir(); kur(w, 24, 23); w.traffic.toplanma.tatbikat(w.idx(24, 23)); oyna(w, 10);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).traffic.toplanma.olay).toBeNull();
    w.bulldoze([[24, 23]]); oyna(w, 1);
    expect(w.traffic.toplanma.olay).toBeNull();
    const d = buildDemoCity(); let en = 0;
    d.events.quake(); oyna(d, 100, () => { en = Math.max(en, toplu(d).length); });
    expect(en).toBeGreaterThan(20);
    expect(en).toBeLessThanOrEqual(TOPLANMA.enCok);
  });
});

describe('hazırlık (SORULAR 270, 3. adım)', () => {
  const satir = (w: World) => { w.step(); (w as unknown as { refahCache: null }).refahCache = null; return w.refah.parcalar.find((p) => p.id === 'hazirlik'); };
  it('alan evlere yetişince artı puan; tabela yoksa satır yok', () => {
    const w = sehir();
    expect(satir(w)).toBeUndefined();
    kur(w, 24, 23);
    expect(w.hazirlikPayi).toBe(1);
    expect(satir(w)).toMatchObject({ puan: HAZIRLIK.puan, ogut: HAZIRLIK_METIN.iyi });
    HAZIRLIK.acik = false;
    expect(satir(w)).toBeUndefined();
  });

  it('ilk sarsıntıda yalnızca öneri; sonrakinde bir gün eksi; küçük yaşta hiç eksi yok', () => {
    const w = sehir(); w.events.yas = 'orta'; w.events.quake();
    const oneri = (h: string[]) => h.filter((x) => x === HAZIRLIK_METIN.oneri).length;
    expect(oneri(oyna(w, 15))).toBe(1);
    expect(satir(w)).toBeUndefined();
    const y = World.fromSave(JSON.parse(JSON.stringify(w.toSave()))); y.events.yas = 'orta'; // kayıttan sonra da ilk sayılmaz
    y.events.quake();
    expect(satir(y)).toMatchObject({ puan: -HAZIRLIK.ceza, ogut: HAZIRLIK_METIN.kotu });
    expect(oneri(oyna(y, 15))).toBe(0);
    const z = World.fromSave(JSON.parse(JSON.stringify(y.toSave())));
    expect(z.hazirlikBitis).toBe(y.hazirlikBitis);
    z.tick = z.hazirlikBitis;
    expect(satir(z)).toBeUndefined();
    w.events.yas = 'kucuk'; w.events.quake();
    expect(satir(w)).toBeUndefined();
  });

  it('1900 şehrinde öneri de eksi de yok', () => {
    const w = sehir(); w.cag = '1900'; w.events.yas = 'buyuk'; w.events.quake(); w.events.quake();
    expect(w.sarsintiGordu).toBe(false);
    expect(oyna(w, 15)).not.toContain(HAZIRLIK_METIN.oneri);
    expect(satir(w)).toBeUndefined();
  });

  it('görev ilk sarsıntıdan sonra gelir, aracı açar, alan kurulunca biter', () => {
    const w = sehir(), bul = () => { const atla = new Set(['tanit-tramvay', 'tanit-otobus', 'tanit-tren', 'tanit-metro', 'tanit-katli', 'tanit-teleferik', 'tanit-gida', 'tanit-kayak', 'tanit-teknoloji', 'tanit-firlatma']); return findProblem(w, ['altyapi', 'hizmet', 'trafik', 'buyume', 'bos'] as never, atla); };
    expect(bul()?.id).not.toBe('tanit-toplanma');
    w.sarsintiGordu = true;
    const g = bul()!;
    expect(g.id).toBe('tanit-toplanma');
    expect(g.eylem).toEqual({ arac: 'sus', sus: 'toplanma' });
    expect(g.olc(w)).toBe(0);
    kur(w, 24, 23);
    expect(g.olc(w)).toBe(1);
  });
});
