import { describe, expect, it } from 'vitest';
import { BALIK_EKMEK, ISTANBUL_SUS, KESTANE, SUS_GRUPLARI, susVar } from '../src/data/suslar';
import { balikMusteri, balikTekne, balikUsta, TEKNE, yanas } from '../src/render/balikEkmek';
import { DecorView } from '../src/render/decorView';
import { ucgen } from '../src/render/lod';
import { lockMask } from '../src/render/smoothTerrain';
import { tekneKiyilari, tekneRed, tekneYeri } from '../src/sim/tekne';
import { Tile, tileAt } from '../src/sim/terrain';
import { World } from '../src/sim/world';
import { GeriAl } from '../src/sim/undo';

const kur = () => new World(42, 64, { map: 'istanbul' });
const yerler = (w: World) => { const l: [number, number][] = []; for (let j = 4; j < 60; j++) for (let i = 4; i < 60; i++) if (w.canDecor(i, j, 'balikEkmek')) l.push([i, j]); return l; };

describe('balık ekmek teknesi (SORULAR 273)', () => {
  it('yalnızca İstanbul\'da, kıyıdaki suda; kapatılınca gizli', () => {
    const w = kur(), l = yerler(w);
    expect(l.length).toBeGreaterThan(20);
    for (const [i, j] of l) { expect(tileAt(w.terrain, i, j)).toBe(Tile.Water); expect(tekneKiyilari(w, w.idx(i, j)).length).toBeGreaterThan(0); }
    expect(w.canDecor(l[0][0], l[0][1], 'bank')).toBe(false); // öbür süsler suya konmaz
    expect([susVar('balikEkmek', 'istanbul'), susVar('balikEkmek', 'vadi')]).toEqual([true, false]);
    expect(SUS_GRUPLARI.filter((g) => g.idler.some((id) => susVar(id, 'vadi'))).length).toBe(2);
    ISTANBUL_SUS.acik = false;
    expect(susVar('balikEkmek', 'istanbul')).toBe(false); // kurulmuş tekne kalır, taşınabilir
    ISTANBUL_SUS.acik = true;
    expect(BALIK_EKMEK).toEqual({ bas: KESTANE.bas, son: KESTANE.son }); // duman ortak çizilir
  });

  it('kurulur, taşınır, döner, geri alınır, kayıttan döner, yıkılır', () => {
    let w = kur();
    const l = yerler(w), a = l[0], b = l[l.length - 1], g = new GeriAl();
    g.before(w);
    expect(w.placeDecor([a], 'balikEkmek')).toBe(1);
    g.commit(w);
    expect(w.rotateAt(...a)).toBe(true);
    expect(World.fromSave(JSON.parse(JSON.stringify(w.toSave()))).decorAt(...a)).toBe('balikEkmek');
    expect(w.moveAt(...a, ...b)).toBe(true);
    expect([w.decorAt(...a), w.decorAt(...b)]).toEqual([null, 'balikEkmek']);
    expect(w.bulldozeTop([b])).toBe(1);
    expect(w.decorAt(...b)).toBeNull();
    w = g.undo(w)!;
    expect(w.decorAt(...a)).toBeNull();
  });

  it('kıyıya dokununca yanındaki suya kayar; karanın içinde kaymaz', () => {
    const w = kur(), [i, j] = yerler(w)[5], [a, b] = tekneKiyilari(w, w.idx(i, j))[0];
    const [x, y] = tekneYeri(w, i + a, j + b);
    expect(tekneRed(w, x, y)).toBeNull();
    expect(Math.hypot(x - i - a, y - j - b)).toBeLessThanOrEqual(1);
    for (let q = 6; q < 58; q++) for (let p = 6; p < 58; p++) {
      const t = tekneYeri(w, p, q);
      expect(Math.max(Math.abs(t[0] - p), Math.abs(t[1] - q))).toBeLessThanOrEqual(2);
    }
  });

  it('gemi ve vapur yoluna konmaz, yolları kesmez; arazi altından doldurulmaz', () => {
    const w = kur();
    w.gemi.guncelle(w);
    expect(w.gemi.yol).not.toBeNull();
    for (const k of w.gemi.yol!) expect(w.canDecor(k % 64, Math.floor(k / 64), 'balikEkmek')).toBe(false);
    // Olabilecek her yere tekne: gemi yolu yine bulunur ve teknelerden geçmez
    let n = 0;
    for (const p of yerler(w)) n += w.placeDecor([p], 'balikEkmek');
    expect(n).toBeGreaterThan(20);
    w.gemi.guncelle(w);
    expect(w.gemi.yol).not.toBeNull();
    expect(w.gemi.yol!.some((k) => w.tekneVar(k))).toBe(false);
    const [i, j] = [...w.decor].map((_, k) => k).filter((k) => w.tekneVar(k)).map((k) => [k % 64, Math.floor(k / 64)])[0];
    expect([w.editGuard.lockCorner(i, j), w.editGuard.lockCorner(i + 1, j + 1)]).toEqual([true, true]);
    expect(w.adaOk(i, j)).toBe(false);
    expect(lockMask(w)[w.idx(i, j)]).toBe(0); // kıyı çizgisi köşelenmez
  });

  it('vapur: tekne hattın üstüne ve iskele önüne konmaz; yeni hat teknenin çevresinden geçer', () => {
    const w = kur(), isk: [number, number][] = [];
    for (let j = 4; j < 60; j++) for (let i = 4; i < 60; i++) if (w.canIskele(i, j)) isk.push([i, j]);
    let hat: [[number, number], [number, number]] | null = null;
    for (const a of isk.slice(0, 40)) for (const b of isk) if (!hat && (w.vapurYolu(a, b)?.length ?? 0) > 8) hat = [a, b];
    expect(hat).not.toBeNull();
    const eski = w.vapurYolu(...hat!)!;
    w.money = 1e6;
    expect(w.placeVapur(...hat!)).toBe(true);
    for (const y of w.vapurYollari) for (const k of y) expect(w.canDecor(k % 64, Math.floor(k / 64), 'balikEkmek')).toBe(false);
    for (const p of yerler(w)) w.placeDecor([p], 'balikEkmek');
    const v = World.fromSave(JSON.parse(JSON.stringify(w.toSave())));
    expect(v.vapurYollari[0].length).toBe(eski.length); // kayıttan dönünce hat aynı uzunlukta
    expect(v.vapurYollari[0].some((k) => v.tekneVar(k))).toBe(false);
  });

  it('kıyıya yanaşır: gövde karaya girmez, dar suda karesinden arkaya taşmaz', () => {
    const duz = (kiyi: number) => (_x: number, z: number) => (z > kiyi ? 0.3 : -1);
    for (const kiyi of [0.6, 0.8, 1]) {
      const { s, c } = yanas(duz(kiyi), 0, 0.5, 0.5, 0, 1, true);
      expect(Math.abs(0.5 + s - kiyi)).toBeLessThan(0.05);
      expect(0.5 + c + TEKNE.yariEn).toBeLessThanOrEqual(kiyi + 0.01);
    }
    // Eğik kıyıda çizgiye paralel; müşteri karada
    const egik = (x: number, z: number) => (z > 0.8 + 0.5 * (x - 0.5) ? 0.3 : -1), y = yanas(egik, 0, 0.5, 0.5, 0, 1, true);
    expect(y.nx / y.nz).toBeCloseTo(-0.5, 0);
    for (const u of [-0.35, 0, 0.35]) for (const q of [-1, 1]) expect(egik(0.5 + y.nx * (y.c + q * 0.15) + y.nz * u, 0.5 + y.nz * (y.c + q * 0.15) - y.nx * u)).toBe(-1);
    const m = y.musteri(0.07)!;
    expect(egik(...m)).toBe(0.3);
    expect(yanas(duz(0.3), 0, 0.5, 0.5, 0, 1, false).c).toBeGreaterThanOrEqual(-0.25);
  });

  it('gündüz ustalar ve müşteriler var; gece ve yağmurda yalnızca tekne', () => {
    const w = kur(), v = new DecorView(w);
    w.placeDecor([yerler(w)[0]], 'balikEkmek');
    const m = (v as unknown as { meshes: Map<string, { visible: boolean; count: number }> }).meshes;
    v.update(0, 10, 12);
    expect([m.get('balikTekne')!.count, m.get('balikUsta')!.visible, m.get('balikMusteri')!.visible]).toEqual([1, true, true]);
    v.update(1, 10, 23);
    expect([m.get('balikTekne')!.visible, m.get('balikUsta')!.visible]).toEqual([true, false]);
    v.update(0, 10, 12, 0, 1);
    expect(m.get('balikMusteri')!.visible).toBe(false);
  });

  it('modeller hafif', () => {
    expect(ucgen(balikTekne())).toBeLessThanOrEqual(2600);
    expect(ucgen(balikUsta()) + ucgen(balikMusteri())).toBeLessThanOrEqual(1000);
  });
});
