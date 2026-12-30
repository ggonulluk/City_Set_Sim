import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FIRTINA, FIRTINA_METIN } from '../src/data/firtina';
import { HAVA } from '../src/data/hava';
import { susVar } from '../src/data/suslar';
import { GUN } from '../src/data/zaman';
import { buildDemoCity } from '../src/sim/demo';
import { ozelGun, siradakiFirtina, type Firtina } from '../src/sim/firtina';
import { findIstek } from '../src/sim/istek';
import { ISTEK_SIRASI } from '../src/data/istekler';
import { onlemEylem, type SuYeri } from '../src/sim/suBasan';
import { GeriAl } from '../src/sim/undo';
import { TICKS_PER_HOUR, World } from '../src/sim/world';
import { firtinaHtml, firtinaVeri, sonucCumle, sonucHtml } from '../src/ui/firtinaKart';

const git = (w: World, saat: number) => { w.tick = Math.round((saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
const saatOf = (w: World) => (w.day - 1) * 24 + w.hour;
function sehir(): World {
  const w = buildDemoCity();
  w.events.yas = 'buyuk'; w.mode = 'simulasyon'; w.rekor = 1000; w.uzay.gokte = true; w.money = 50000;
  return w;
}
function hazir(w: World, once = 3): Firtina {
  for (let d = 48, n = 0; n < 400; n++) {
    git(w, d * HAVA.dilim);
    const f = siradakiFirtina(w, d)!;
    if (!f.kar && !ozelGun(w, f) && f.bas % 4 === 1) { git(w, f.bas * HAVA.dilim - once); w.step(); w.events.news.length = 0; return f; }
    d = f.son;
  }
  throw new Error('fırtına yok');
}
const kostur = (w: World, son: number) => {
  const haber: string[] = [];
  while (saatOf(w) < son - 1e-6) { w.step(); haber.push(...w.events.news.splice(0).map((n) => n.text)); }
  return haber;
};
const kare = (w: World, k: number): [number, number] => [k % w.size, Math.floor(k / w.size)];
const setKur = (w: World, y: SuYeri) => w.placeDecor(w.suOnlem(y).eksik.map((k) => kare(w, k)), 'kiyiSeti');
/** Yerin çevresindeki ağaçları kaldır. */
const agacsiz = (w: World, y: SuYeri) => {
  const t = w.terrain.trees, uz = FIRTINA.onlem.agacUzak + 1;
  for (let n = t.length - 1; n >= 0; n--) if (y.kareler.some((k) => { const [i, j] = kare(w, k); return Math.max(Math.abs(t[n].x - i), Math.abs(t[n].z - j)) <= uz + 1; })) t.splice(n, 1);
  w.version.trees++;
};
const agacla = (w: World, y: SuYeri) => {
  const [a, b] = kare(w, y.kareler[0]);
  let n = 0;
  for (let j = b - 4; j <= b + 4; j++) for (let i = a - 4; i <= a + 4; i++) if (n < FIRTINA.onlem.agac && w.inBounds(i, j)) { w.terrain.trees.push({ ...w.terrain.trees[0], x: i + 0.5, z: j + 0.5 }); n++; }
  w.version.trees++;
};
// Rüzgâr gülü arızası (295) ayrı sınanır: tests/firtina-onlem.test.ts
beforeEach(() => { FIRTINA.gul.acik = false; });
afterEach(() => { FIRTINA.onlem.acik = FIRTINA.gul.acik = true; });

describe('kıyı seti ve önlemler (SORULAR 262, 4. adım)', () => {
  it('kıyı seti yalnızca su kenarına kurulur, yolla bir arada durur; Yık yalnızca onu kaldırır', () => {
    const w = sehir(), y = w.kiyiYerleri[0], k = y.kareler.find((x) => w.kiyiKaresi(x) && !w.setler[x]) ?? w.suOnlem(y).eksik[0], [i, j] = kare(w, k);
    expect(w.canDecor(i, j, 'kiyiSeti')).toBe(true);
    const para = w.money, yol = w.roads[k];
    expect(w.placeDecor([[i, j]], 'kiyiSeti')).toBe(1);
    expect(para - w.money).toBe(25);
    expect(w.roads[k]).toBe(yol);
    expect(w.canDecor(i, j, 'kiyiSeti')).toBe(false);
    for (let q = 0; q < w.size * w.size; q++) if (!w.kiyiKaresi(q)) expect(w.canDecor(...kare(w, q), 'kiyiSeti')).toBe(false);
    const v = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect([...v.setler]).toEqual([...w.setler]);
    for (let n = 0; n < 9 && w.setler[k]; n++) w.bulldozeTop([[i, j]]);
    expect(w.setler[k]).toBe(0);
    expect(w.roads[k]).toBe(yol);
  });

  it('geri al seti kaldırır, parayı verir', () => {
    const w = sehir(), g = new GeriAl(), y = w.kiyiYerleri[0], para = w.money;
    g.before(w); expect(setKur(w, y)).toBeGreaterThan(0); g.commit(w);
    const u = g.undo(w)!;
    expect(u.money).toBe(para);
    expect(u.suOnlem(y).set).toBe(false);
  });

  it('her önlem riski bir basamak düşürür', () => {
    const w = sehir(), y = w.kiyiYerleri[0];
    agacsiz(w, y);
    for (const b of [...w.buildings.values()]) if (b.service === 'yagmurdeposu') w.bulldoze([[b.i, b.j]]);
    expect(w.suOnlem(y)).toMatchObject({ depo: false, agac: false, set: false, risk: 2 });
    setKur(w, y);
    expect(w.suOnlem(y)).toMatchObject({ set: true, risk: 1 });
    agacla(w, y);
    expect(w.suOnlem(y)).toMatchObject({ agac: true, risk: 0 });
  });

  it('risk az: su basmaz, gider yok, kart ve sonuç bunu söyler', () => {
    const w = sehir(), f = hazir(w), yerler = w.suYerleri;
    expect(yerler.length).toBeGreaterThan(0);
    for (const y of yerler) { setKur(w, y); agacla(w, y); }
    expect(yerler.every((y) => w.suOnlem(y).risk === 0)).toBe(true);
    expect(firtinaHtml(firtinaVeri(w)!)).toContain(FIRTINA_METIN.onlem.korur);
    expect(w.suKapat(yerler[0].no, true)).toBe(false);
    w.vapurDurdur(true);
    const haber = kostur(w, f.son * HAVA.dilim + 1.2), s = w.firtinaSonuc!;
    expect(haber).not.toContain(FIRTINA_METIN.su.basti);
    expect(s).toMatchObject({ yer: 0, korunan: yerler.length, kalan: 0, gider: 0 });
    expect(sonucCumle(s)).toBe(FIRTINA_METIN.onlem.korudu);
    expect(sonucHtml(s)).not.toContain('data-onlem');
  }, 30000);

  it('risk orta: su geç gelir, en çok bir araba kalır', () => {
    const w = sehir(), f = hazir(w), yerler = w.suYerleri;
    for (const y of yerler) { agacsiz(w, y); setKur(w, y); }
    const orta = yerler.filter((y) => w.suOnlem(y).risk === 1);
    expect(orta.length).toBeGreaterThan(0);
    kostur(w, f.bas * HAVA.dilim + FIRTINA.su.sonra + 0.2);
    for (const y of orta) expect(w.suda?.has(y.kareler[0]) ?? false).toBe(false);
    kostur(w, f.bas * HAVA.dilim + FIRTINA.su.sonra * FIRTINA.onlem.gec + 0.2);
    for (const y of orta) expect(w.suda!.has(y.kareler[0])).toBe(true);
    kostur(w, f.son * HAVA.dilim - 0.2);
    for (const y of orta) expect(w.suKalan.filter(([n]) => n === y.no).length).toBeLessThanOrEqual(FIRTINA.onlem.ortaKalan);
  }, 30000);

  it('yönetici görevi: eksik önlemi gösterir, iki önlemle biter; yalnızca 12+', () => {
    const w = sehir(), y = w.kiyiYerleri[0];
    for (const x of w.kiyiYerleri) agacsiz(w, x);
    for (const b of [...w.buildings.values()]) if (b.service === 'yagmurdeposu') w.bulldoze([[b.i, b.j]]);
    const g = () => findIstek(w, [...ISTEK_SIRASI.filter((x) => x !== 'yonKiyi'), 'agac']);
    const d = g()!;
    expect(d.id).toBe('istek-yonKiyi');
    expect(d.olc(w)).toBe(0);
    expect(d.eylem).toMatchObject({ arac: 'sus', sus: 'kiyiSeti' });
    setKur(w, y);
    expect(onlemEylem(w, y)).toMatchObject({ hizmet: 'yagmurdeposu' });
    agacla(w, y); w.tick += 10;
    expect(d.olc(w)).toBeGreaterThanOrEqual(d.hedef);
    w.events.yas = 'orta';
    expect(g()?.id).not.toBe('istek-yonKiyi');
    expect(susVar('kiyiSeti', 'vadi', 'orta')).toBe(false);
    expect(susVar('kiyiSeti', 'vadi', 'buyuk')).toBe(true);
  });

  it('kapatma anahtarı: önlem sayılmaz, 3. adımdaki gibi su basar, düğme ve satır yok', () => {
    const w = sehir(), f = hazir(w), yerler = w.suYerleri;
    for (const y of yerler) { setKur(w, y); agacla(w, y); }
    FIRTINA.onlem.acik = false; w.version.decor++;
    expect(susVar('kiyiSeti', 'vadi', 'buyuk')).toBe(false);
    const h = firtinaHtml(firtinaVeri(w)!);
    expect(h).not.toContain('Risk'); expect(h).not.toContain('data-onlem');
    kostur(w, f.bas * HAVA.dilim + FIRTINA.su.sonra + 0.1);
    expect([...w.suda!].sort()).toEqual(yerler.flatMap((x) => x.kareler).sort());
  });
});
