import { afterEach, describe, expect, it } from 'vitest';
import { MAHYA, MAHYA_CAMI, MAHYA_HARF, MAHYA_METIN, MAHYA_RESIM, MAHYA_YAZI } from '../src/data/mahya';
import type { HizmetId } from '../src/data/hizmetler';
import { GUN } from '../src/data/zaman';
import { mahyaAt, mahyaCamileri, mahyaGucu, mahyaNoktalari, ramazan, takvimGunu } from '../src/sim/mahya';
import { MahyaView } from '../src/render/mahyaView';
import { SERVICE_MODELS } from '../src/render/buildingView';
import { TICKS_PER_HOUR, World } from '../src/sim/world';

const git = (w: World, ay: number, saat: number, yil = 0) => { w.tick = Math.round(((yil * 12 + ay) * 24 + saat - GUN.baslangicSaat) * TICKS_PER_HOUR); };
/** Yol boyunca camiler (İstanbul haritası). */
function sehir(map: 'istanbul' | 'vadi' = 'istanbul', yol = true, idler: HizmetId[] = ['sultanahmet', 'suleymaniye', 'ayasofya']) {
  const w = new World(5, 64, { flat: true, map });
  w.mode = 'serbest';
  if (yol) w.placeRoads(Array.from({ length: 64 }, (_, k) => [k, 22] as [number, number]));
  idler.forEach((id, k) => w.placeService(10 + k * 4, 20, id));
  return w;
}
const haberler = (w: World, saat: number) => {
  const l: number[] = [];
  for (let n = 0; n < saat * TICKS_PER_HOUR; n++) { w.step(); for (const h of w.events.news.splice(0)) if (h.text === MAHYA_METIN.haber) l.push(w.hour); }
  return l;
};
afterEach(() => { MAHYA.acik = true; });

describe('Ramazan mahyaları (SORULAR 251, 3. adım)', () => {
  it('Ramazan başları gerçek takvime en çok 1 gün uzak', () => {
    const f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { month: 'numeric', day: 'numeric', timeZone: 'UTC' });
    let n = 0;
    for (let g = Date.UTC(1925, 0, 1) / 864e5; g < Date.UTC(2075, 0, 1) / 864e5; g++) {
      if (ramazan(g) === null || ramazan(g - 1) !== null) continue;
      n++;
      const yakin = [-1, 0, 1].some((d) => { const p = Object.fromEntries(f.formatToParts(new Date((g + d) * 864e5)).map((x) => [x.type, x.value])); return p.month === '9' && p.day === '1'; });
      expect(yakin, new Date(g * 864e5).toISOString()).toBe(true);
    }
    expect(n).toBeGreaterThan(150);
  });

  it('her Ramazan yaklaşık bir gece yanar; son gece ELVEDA, gündüz sönük', () => {
    const say = new Map<number, { isik: number; elveda: number; son: boolean }>();
    for (let yil = 1951; yil < 1984; yil++) for (let a = 0; a < 12; a++) for (let s = 0; s < 24; s += 0.25) {
      const ay = (a + 10) % 12, an = mahyaAt(ay, s, yil); // Ocak’tan Aralık’a
      if (s >= MAHYA.son && s <= MAHYA.yak) expect(an).toBeNull();
      if (!an) continue;
      const k = say.get(an.no) ?? { isik: 0, elveda: 0, son: false };
      k.isik += 0.25; if (an.elveda) k.elveda += 0.25; k.son = an.elveda;
      say.set(an.no, k);
    }
    const l = [...say.values()].slice(1, -1);
    expect(l.length).toBeGreaterThan(30);
    for (const k of l) { expect(k.isik).toBeGreaterThan(7); expect(k.isik).toBeLessThan(10.5); expect(k.elveda).toBeCloseTo(MAHYA.elveda, 5); expect(k.son).toBe(true); }
    expect(mahyaGucu(0)).toBe(1);
    expect(takvimGunu(9, 24, 2024)).toBe(takvimGunu(10, 0, 2025)); // yıl geçişi
  });

  it('yazılar her oyun saatinde değişir, bütün harfler var; 1929’dan önce resim', () => {
    for (const y of MAHYA_YAZI) for (const h of y) expect(MAHYA_HARF[h], h).toBeTruthy();
    const an = { elveda: false, resim: false }, ad = (s: number, a = an) => JSON.stringify(mahyaNoktalari(a, s));
    expect(new Set([0, 1, 2].map((s) => ad(s))).size).toBe(3);
    expect(ad(3)).toBe(ad(0));
    expect(ad(0, { ...an, elveda: true })).toBe(ad(7, { ...an, elveda: true }));
    for (const s of [0, 1, 2]) expect(mahyaNoktalari(an, s).en).toBeLessThanOrEqual(35);
    for (const r of MAHYA_RESIM) expect(new Set(r.map((x) => x.length)).size).toBe(1);
    const yil = [1928, 1929].map((y) => { for (let a = 0; a < 12; a++) for (let s = 0; s < 24; s++) { const m = mahyaAt(a, s, y); if (m) return m.resim; } return null; });
    expect(yil).toEqual([true, false]);
  });

  it('ip minarelerin üstünde: modelde o noktada gövde var', () => {
    for (const [id, c] of Object.entries(MAHYA_CAMI)) {
      const p = SERVICE_MODELS[`hizmet-${id}`]().getAttribute('position');
      for (const yan of [-1, 1]) {
        let ust = 0;
        for (let k = 0; k < p.count; k++) if (Math.hypot(p.getX(k) - yan * c.x, p.getZ(k) - c.z) < 0.06) ust = Math.max(ust, p.getY(k));
        expect(ust, `${id} ${yan}`).toBeGreaterThan(c.y);
      }
    }
  });

  it('yalnızca İstanbul’da, yola bağlı camide yanar; elektrik kesilince söner', () => {
    expect(mahyaCamileri(sehir()).length).toBe(3);
    expect(mahyaCamileri(sehir('istanbul', false)).length).toBe(0);
    expect(mahyaCamileri(sehir('vadi')).length).toBe(0);
    const w = sehir();
    w.events.karanlik.push([11, 21, 2] as never);
    expect(mahyaCamileri(w).length).toBe(2);
  });

  it('görüntü: gece yanar, gündüz ve kapalıyken yok; arkadan bakınca yazı döner', () => {
    const w = sehir(), v = new MahyaView(w);
    git(w, 0, 21); // Mart 2025: Ramazan
    v.update(Math.PI / 4, true);
    const n = v.sayi, x = () => { const m = (v.group.children[0] as unknown as { instanceMatrix: { array: Float32Array } }).instanceMatrix.array; return [m[12], m[14]]; }, on = x();
    expect(n).toBeGreaterThan(200);
    v.update(Math.PI * 1.25, true);
    expect(v.sayi).toBe(n);
    expect(x()).not.toEqual(on);
    v.update(Math.PI / 4, false); expect(v.sayi).toBe(0);
    git(w, 0, 14); v.update(Math.PI / 4, true); expect(v.sayi).toBe(0);
    git(w, 4, 21); v.update(Math.PI / 4, true); expect(v.sayi).toBe(0);
    git(w, 0, 21); MAHYA.acik = false; v.update(Math.PI / 4, true); expect(v.sayi).toBe(0);
  });

  it('haber Ramazan’da bir kez; kayıttan açılınca yinelenmez; kapalıyken ve camisiz yok', () => {
    const w = sehir();
    git(w, 0, 18);
    expect(haberler(w, 14).length).toBe(1);
    const k = sehir(); git(k, 0, 21);
    expect(haberler(World.fromSave(k.toSave()), 12)).toEqual([]);
    const bos = sehir('istanbul', true, []); git(bos, 0, 18); expect(haberler(bos, 14)).toEqual([]);
    MAHYA.acik = false;
    const kapali = sehir(); git(kapali, 0, 18); expect(haberler(kapali, 14)).toEqual([]);
  });
});
